export const FIELDS = ['id','label','kind','quantity','condition'];
export const ROW_CODES = ['required','type','format','range','enum','duplicate'];
export const SCHEMA_CODES = ['missing-column','unexpected-column'];
export const LABELS = {
  id:'Artifact ID',label:'Label',kind:'Kind',quantity:'Quantity',condition:'Condition',
  required:'Required value missing',type:'Wrong type',format:'Wrong ID format',
  range:'Out of range',enum:'Value outside enum',duplicate:'Duplicate valid ID',
  'missing-column':'Expected column absent','unexpected-column':'Unexpected column'
};
const KINDS=['tile','card','spool','sample'];
const CONDITIONS=['ready','hold'];
const own=(o,k)=>Object.hasOwn(o,k);
const scalar=v=>v===null||typeof v==='boolean'||
  (typeof v==='number'&&Number.isFinite(v))||(typeof v==='string'&&v.length<=80);

export function validateTable(table) {
  if (!table||!Array.isArray(table.columns)||table.columns.length>8||
      !Array.isArray(table.rows)||table.rows.length>12) {
    throw new Error('Invalid bounded table.');
  }
  if (table.columns.some(c=>typeof c!=='string'||!/^([a-z][a-z-]{0,19})$/.test(c)||
      ['constructor','prototype'].includes(c))||
      new Set(table.columns).size!==table.columns.length) {
    throw new Error('Invalid or duplicate column name.');
  }
  for (const row of table.rows) {
    if (!row||Object.getPrototypeOf(row)!==Object.prototype||
        Object.keys(row).some(k=>!table.columns.includes(k)||!scalar(row[k]))) {
      throw new Error('Invalid row structure.');
    }
  }
  return table;
}

function valueIssue(field,value,exists=true) {
  if (!exists||value===null||(typeof value==='string'&&!value.trim())) return 'required';
  if (field==='quantity') {
    if (typeof value!=='number'||!Number.isInteger(value)) return 'type';
    return value<1||value>99?'range':null;
  }
  if (typeof value!=='string') return 'type';
  if (field==='id'&&!/^A-[0-9]{3}$/.test(value)) return 'format';
  if (field==='kind'&&!KINDS.includes(value)) return 'enum';
  if (field==='condition'&&!CONDITIONS.includes(value)) return 'enum';
  return null;
}

export function analyze(table) {
  validateTable(table);
  const missing=FIELDS.filter(f=>!table.columns.includes(f));
  const unexpected=table.columns.filter(f=>!FIELDS.includes(f));
  const schema=[
    ...missing.map(column=>({code:'missing-column',column})),
    ...unexpected.map(column=>({code:'unexpected-column',column}))
  ];
  const seen=new Map();
  if (table.columns.includes('id')) {
    for (const row of table.rows) {
      if (!valueIssue('id',row.id,own(row,'id'))) {
        seen.set(row.id,(seen.get(row.id)||0)+1);
      }
    }
  }
  const rows=table.rows.map((row,index)=>{
    const issues=[];
    for (const column of FIELDS) {
      if (!table.columns.includes(column)) continue;
      const code=valueIssue(column,row[column],own(row,column));
      if (code) issues.push({row:index,column,code});
      else if (column==='id'&&seen.get(row.id)>1) {
        issues.push({row:index,column,code:'duplicate'});
      }
    }
    return {index,issues};
  });
  const counts=Object.fromEntries([...ROW_CODES,...SCHEMA_CODES].map(c=>[c,0]));
  for (const issue of schema) counts[issue.code]++;
  for (const row of rows) for (const issue of row.issues) counts[issue.code]++;
  const rowIssues=rows.reduce((sum,row)=>sum+row.issues.length,0);
  const flagged=rows.filter(row=>row.issues.length).length;
  return {
    schema,rows,counts,rowIssues,schemaIssues:schema.length,total:rowIssues+schema.length,
    flagged,clear:rows.length-flagged
  };
}

export function filterRows(report,{status='all',code='all'}={}) {
  if (!['all','flagged','clear'].includes(status)||!['all',...ROW_CODES].includes(code)) {
    throw new Error('Unknown row filter.');
  }
  return report.rows.filter(row=>{
    if (status==='flagged'&&!row.issues.length) return false;
    if (status==='clear'&&row.issues.length) return false;
    return code==='all'||row.issues.some(i=>i.code===code);
  });
}

export function chooseRow(visible,index) {
  return visible.some(r=>r.index===index)?index:visible[0]?.index??null;
}

const copyTable=table=>({columns:[...table.columns],rows:table.rows.map(r=>({...r}))});

function repairTable(table,repair) {
  const next=copyTable(table);
  if (repair.changes) {
    if (!Array.isArray(repair.changes)||!repair.changes.length||repair.changes.length>12) {
      throw new Error('Invalid correction patch.');
    }
    for (const change of repair.changes) {
      if (!Number.isInteger(change.row)||change.row<0||change.row>=next.rows.length||
          !FIELDS.includes(change.column)||!next.columns.includes(change.column)||
          valueIssue(change.column,change.value)) throw new Error('Invalid correction cell.');
      next.rows[change.row][change.column]=change.value;
    }
  } else if (repair.add) {
    const {column,values}=repair.add;
    if (!FIELDS.includes(column)||next.columns.includes(column)||!Array.isArray(values)||
        values.length!==next.rows.length||values.some(v=>valueIssue(column,v))) {
      throw new Error('Invalid restoring column patch.');
    }
    next.columns.push(column);
    next.rows.forEach((row,i)=>{row[column]=values[i];});
  } else if (repair.remove) {
    if (FIELDS.includes(repair.remove)||!next.columns.includes(repair.remove)) {
      throw new Error('Invalid unexpected column removal.');
    }
    next.columns=next.columns.filter(c=>c!==repair.remove);
    next.rows.forEach(row=>{delete row[repair.remove];});
  } else throw new Error('Unknown correction patch.');
  return validateTable(next);
}

export function validateCatalogue(data) {
  if (!data||!Array.isArray(data.scenarios)||data.scenarios.length!==3) {
    throw new Error('Invalid practice catalogue.');
  }
  const ids=new Set();
  for (const scenario of data.scenarios) {
    if (!scenario||typeof scenario.id!=='string'||ids.has(scenario.id)||
        typeof scenario.name!=='string'||!Array.isArray(scenario.repairs)||scenario.repairs.length>8) {
      throw new Error('Malformed practice scenario.');
    }
    ids.add(scenario.id);
    validateTable(scenario);
    const repairs=new Set();
    for (const r of scenario.repairs) {
      if (!r||typeof r.id!=='string'||repairs.has(r.id)||typeof r.name!=='string'||
          ['changes','add','remove'].filter(k=>own(r,k)).length!==1) {
        throw new Error('Invalid correction definition.');
      }
      repairTable(scenario,r);
      repairs.add(r.id);
    }
  }
  return data.scenarios;
}

export function initialState(scenario) {
  return {table:copyTable(scenario),applied:[],history:[]};
}

export function repair(state,scenario,id) {
  if (state.applied.includes(id)) throw new Error('Correction already applied.');
  const patch=scenario.repairs.find(r=>r.id===id);
  if (!patch) throw new Error('Unknown correction.');
  const next=repairTable(state.table,patch);
  return {
    table:next,applied:[...state.applied,id],
    history:[...state.history,{table:copyTable(state.table),applied:[...state.applied]}]
  };
}

export function undo(state) {
  if (!state.history.length) return state;
  const prev=state.history.at(-1);
  return {table:copyTable(prev.table),applied:[...prev.applied],history:state.history.slice(0,-1)};
}
