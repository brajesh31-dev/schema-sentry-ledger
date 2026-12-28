import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  FIELDS,ROW_CODES,SCHEMA_CODES,validateCatalogue,validateTable,analyze,filterRows,
  chooseRow,initialState,repair,undo
} from '../site/model.mjs';

const raw=JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url)));
const scenarios=validateCatalogue(raw);
const get=id=>scenarios.find(s=>s.id===id);
const absent=Symbol('absent');

test('three exact baseline receipts and explicit cell/schema issue locations',()=>{
  const mixed=analyze(get('mixed')),drift=analyze(get('drift')),clean=analyze(get('clean'));
  assert.deepEqual([mixed.total,mixed.rowIssues,mixed.schemaIssues,mixed.flagged,mixed.clear],
    [7,7,0,6,2]);
  assert.deepEqual(mixed.rows.flatMap(r=>r.issues.map(i=>[i.row,i.column,i.code])),[
    [1,'quantity','type'],[2,'quantity','range'],
    [3,'label','required'],[3,'condition','enum'],[4,'id','duplicate'],
    [5,'id','duplicate'],[6,'quantity','required']
  ]);
  assert.deepEqual([drift.total,drift.rowIssues,drift.schemaIssues,drift.flagged,drift.clear],
    [5,3,2,3,1]);
  assert.deepEqual(drift.schema,[
    {code:'missing-column',column:'condition'},{code:'unexpected-column',column:'shelf'}
  ]);
  assert.deepEqual(drift.rows.flatMap(r=>r.issues.map(i=>[i.row,i.column,i.code])),[
    [1,'kind','enum'],[2,'quantity','range'],[3,'id','format']
  ]);
  assert.deepEqual([clean.total,clean.flagged,clean.clear],[0,0,4]);
});

test('8,400 independent value-class combinations with exact duplicate group behavior',()=>{
  // Explicit oracle classes: no model validator logic reused.
  const ids=[
    ['A-901',null],['A-900','duplicate'],[null,'required'],[' ','required'],
    [33,'type'],['T-12','format'],[absent,'required']
  ];
  const labels=[['Tile',null],[' ','required'],[null,'required'],[8,'type'],[absent,'required']];
  const kinds=[['tile',null],['','required'],['paper','enum'],[false,'type'],[absent,'required']];
  const quantities=[
    [1,null],[99,null],[0,'range'],[100,'range'],[1.5,'type'],
    ['7','type'],[null,'required'],[absent,'required']
  ];
  const conditions=[
    ['ready',null],['hold',null],['archived','enum'],[null,'required'],
    [true,'type'],[absent,'required']
  ];
  const clean={id:'A-900',label:'Reference',kind:'tile',quantity:1,condition:'ready'};
  let checks=0;
  for (const a of ids) for (const b of labels) for (const c of kinds) {
    for (const d of quantities) for (const e of conditions) {
      const picks=[a,b,c,d,e];
      const row=Object.fromEntries(FIELDS.flatMap((f,i)=>picks[i][0]===absent?[]:[[f,picks[i][0]]]));
      const expected=FIELDS.flatMap((f,i)=>picks[i][1]?[[f,picks[i][1]]]:[]);
      const result=analyze({columns:FIELDS,rows:[row,clean]});
      assert.deepEqual(result.rows[0].issues.map(i=>[i.column,i.code]),expected);
      assert.deepEqual(result.rows[1].issues.map(i=>[i.column,i.code]),
        a[1]==='duplicate'?[['id','duplicate']]:[]);
      assert.equal(result.total,expected.length+(a[1]==='duplicate'?1:0));
      checks++;
    }
  }
  assert.equal(checks,8400);
});

test('all 64 declared-column subsets: missing/unexpected headers not repeated cell defects',()=>{
  const keys=['id','label','kind','quantity','condition','shelf'];
  const full={id:'A-900',label:'Card',kind:'card',quantity:7,condition:'ready',shelf:'S1'};
  for (let bits=0;bits<64;bits++) {
    const columns=keys.filter((_,i)=>bits&(1<<i));
    const row=Object.fromEntries(columns.map(k=>[k,full[k]]));
    const result=analyze({columns,rows:[row]});
    const expected=keys.slice(0,5).filter((_,i)=>!(bits&(1<<i)))
      .map(column=>({code:'missing-column',column}));
    if (bits&32) expected.push({code:'unexpected-column',column:'shelf'});
    assert.deepEqual(result.schema,expected);
    assert.equal(result.rowIssues,0);
    assert.equal(result.total,expected.length);
    assert.equal(result.clear,1);
  }
});

test('64 repair subsets across both flawed specimens, known independent deltas',()=>{
  const scenariosAndDeltas=[
    ['mixed',7,0,[1,1,2,2,1],[0,0,0,0,0]],
    ['drift',3,2,[0,0,1,1,1],[1,1,0,0,0]]
  ];
  let cases=0;
  for (const [id,rowStart,schemaStart,rowDeltas,schemaDeltas] of scenariosAndDeltas) {
    const s=get(id);
    for (let mask=0;mask<32;mask++) {
      let state=initialState(s),rowWant=rowStart,schemaWant=schemaStart;
      for (let i=0;i<5;i++) if(mask&(1<<i)) {
        state=repair(state,s,s.repairs[i].id);
        rowWant-=rowDeltas[i];
        schemaWant-=schemaDeltas[i];
      }
      const report=analyze(state.table);
      assert.equal(report.rowIssues,rowWant);
      assert.equal(report.schemaIssues,schemaWant);
      assert.equal(report.total,rowWant+schemaWant);
      let restored=state;
      while(restored.history.length) restored=undo(restored);
      assert.deepEqual(restored,initialState(s));
      cases++;
    }
  }
  assert.equal(cases,64);
});

test('all 63 row status/code filter combinations independent expected indices',()=>{
  const expected={
    mixed:[[],['type'],['range'],['required','enum'],['duplicate'],['duplicate'],['required'],[]],
    drift:[[],['enum'],['range'],['format']],
    clean:[[],[],[],[]]
  };
  let checks=0;
  for (const s of scenarios) {
    for (const status of ['all','flagged','clear']) {
      for (const code of ['all',...ROW_CODES]) {
        const want=expected[s.id].flatMap((codes,i)=>{
          const statusOK=status==='all'||(status==='clear')===(codes.length===0);
          return statusOK&&(code==='all'||codes.includes(code))?[i]:[];
        });
        assert.deepEqual(filterRows(analyze(s),{status,code}).map(r=>r.index),want);
        checks++;
      }
    }
  }
  assert.equal(checks,63);
});

test('repair/undo exact ID uniqueness and selection without state mutation',()=>{
  const s=get('mixed'),start=initialState(s);
  const next=repair(start,s,'repeat-id');
  assert.equal(next.table.rows[5].id,'A-106');
  assert.equal(analyze(next.table).counts.duplicate,0);
  assert.equal(start.table.rows[5].id,'A-105');
  assert.equal(chooseRow(filterRows(analyze(start.table),{code:'duplicate'}),4),4);
  assert.equal(chooseRow(filterRows(analyze(next.table),{code:'duplicate'}),4),null);
  assert.deepEqual(undo(next),start);
  assert.throws(()=>repair(next,s,'repeat-id'),/already/);
  assert.throws(()=>repair(start,s,'unknown'),/Unknown/);
});

test('invalid structure and filters rejected, no coercion or missing-column multiplication',()=>{
  assert.throws(()=>validateTable({columns:['id','id'],rows:[]}));
  assert.throws(()=>validateTable({columns:['id'],rows:[{id:'A-101',label:'unexpected'}]}));
  assert.throws(()=>validateTable({columns:['id'],rows:[{id:{}}]}));
  assert.throws(()=>validateCatalogue({scenarios:[]}));
  assert.throws(()=>filterRows(analyze(get('mixed')),{code:'missing-column'}));
  assert.throws(()=>filterRows(analyze(get('mixed')),{status:'unknown'}));
  assert.deepEqual(Object.keys(analyze(get('mixed')).counts),[...ROW_CODES,...SCHEMA_CODES]);
});

test('exact canonical, CSP and content-hash references',()=>{
  const read=p=>fs.readFileSync(new URL('../site/'+p,import.meta.url));
  const html=read('index.html').toString(),app=read('app.mjs').toString();
  const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex').slice(0,12);
  const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1);
  assert.equal(links[0][1],'https://brajesh31-dev.github.io/schema-sentry-ledger/');
  assert.match(html,/default-src 'none'/);
  for (const p of ['style.css','sentry.svg','app.mjs']) assert.ok(html.includes('./'+p+'?v='+hash(p)));
  for (const p of ['model.mjs','catalogue.json']) assert.ok(app.includes('./'+p+'?v='+hash(p)));
});
