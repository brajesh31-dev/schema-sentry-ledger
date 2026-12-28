import {
  FIELDS,ROW_CODES,SCHEMA_CODES,LABELS,validateCatalogue,analyze,filterRows,
  chooseRow,initialState,repair,undo
} from './model.mjs?v=41ce86bed52a';

const $=id=>document.getElementById(id);
let scenarios=[],state,report,visible=[],selected=0;

function node(tag,text,className) {
  const el=document.createElement(tag);
  if (text!==undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}

function option(parent,value,text) {
  const o=node('option',text);
  o.value=value;
  parent.append(o);
}

function scenario() {
  return scenarios.find(s=>s.id===$('scenario').value);
}

function rowName(index) {
  return 'Row '+String(index+1).padStart(2,'0');
}

function valueText(row,column) {
  if (!state.table.columns.includes(column)) return 'Declared column absent';
  if (!Object.hasOwn(row,column)) return 'Cell absent';
  const v=row[column];
  if (v===null) return 'null';
  if (typeof v==='string') return JSON.stringify(v);
  return String(v);
}

function receipt() {
  for (const [id,value] of [
    ['total',report.total],['row-issues',report.rowIssues],
    ['schema-issues',report.schemaIssues],['flagged',report.flagged],['clear-count',report.clear]
  ]) $(id).textContent=value;
  $('live').textContent=report.total+' total entries; '+report.flagged+' of '+
    report.rows.length+' rows flagged; '+report.schemaIssues+' header entries.';
}

function repairOptions() {
  const prior=$('repair').value;
  const choices=scenario().repairs.filter(r=>!state.applied.includes(r.id));
  $('repair').replaceChildren();
  if (!choices.length) option($('repair'),'','No remaining correction');
  for (const patch of choices) option($('repair'),patch.id,patch.name);
  if (choices.some(r=>r.id===prior)) $('repair').value=prior;
  $('repair').disabled=!choices.length;
  $('apply').disabled=!choices.length;
  $('undo').disabled=!state.history.length;
  $('repair-status').textContent=state.applied.length+' of '+scenario().repairs.length+
    ' authored corrections applied. Reset restores the original specimen.';
}

function renderHeaders() {
  const holder=$('headers');
  holder.replaceChildren();
  const grid=node('div',undefined,'header-grid');
  const columns=[...FIELDS,...state.table.columns.filter(c=>!FIELDS.includes(c))];
  for (const column of columns) {
    const issue=report.schema.find(i=>i.column===column);
    const chip=node('span',(LABELS[column]||column)+' · '+
      (issue?LABELS[issue.code]:'Present'),'header-chip'+(issue?' drift':''));
    chip.dataset.header=column;
    if (issue) chip.dataset.issue=issue.code;
    grid.append(chip);
  }
  holder.append(grid);
  const notes=$('schema-notes');
  notes.replaceChildren();
  if (!report.schema.length) notes.append(node('p','No header drift detected against this contract.'));
  else for (const issue of report.schema) {
    notes.append(node('p',issue.code.toUpperCase()+': '+issue.column+' — '+LABELS[issue.code]));
  }
}

function renderCodes() {
  const holder=$('codes');
  holder.replaceChildren();
  for (const code of [...ROW_CODES,...SCHEMA_CODES]) {
    const row=node('div',undefined,'code-count');
    const n=node('strong',String(report.counts[code]));
    n.dataset.codeCount=code;
    row.append(node('span',code.toUpperCase()+' · '+LABELS[code]),n);
    holder.append(row);
  }
}

function renderTable() {
  const holder=$('table');
  holder.replaceChildren();
  $('empty').hidden=visible.length!==0;
  $('visible-count').textContent=visible.length+' of '+report.rows.length+' rows visible; totals above stay global.';
  if (!visible.length) return;
  const columns=[...FIELDS,...state.table.columns.filter(c=>!FIELDS.includes(c))];
  const gridClass=columns.length>5?' with-extra':'';
  const table=node('table',undefined,'ledger-table');
  table.setAttribute('aria-label','Fictional artifact table and cell validation codes');
  table.setAttribute('role','table');
  const head=node('thead');
  const hr=node('tr',undefined,'ledger-header'+gridClass);
  hr.setAttribute('role','row');
  for (const name of ['Row',...columns.map(c=>LABELS[c]||c)]) {
    const th=node('th',name);
    th.scope='col';
    th.setAttribute('role','columnheader');
    hr.append(th);
  }
  head.append(hr);
  table.append(head);
  const body=node('tbody');
  for (const item of visible) {
    const row=state.table.rows[item.index];
    const tr=node('tr',undefined,'ledger-row'+gridClass);
    tr.dataset.row=String(item.index);
    tr.setAttribute('role','row');
    const td=node('td');
    td.setAttribute('role','cell');
    const b=node('button',rowName(item.index));
    b.type='button';
    b.dataset.selectRow=String(item.index);
    b.setAttribute('aria-label','Select '+rowName(item.index));
    b.setAttribute('aria-pressed',String(item.index===selected));
    b.addEventListener('click',()=>{
      selected=item.index;
      renderTable();
      renderDetail();
      [...document.querySelectorAll('[data-select-row]')].find(
        el=>el.dataset.selectRow===String(item.index))?.focus();
    });
    td.append(b,node('small',item.issues.length+' issue(s)'));
    tr.append(td);
    for (const column of columns) {
      const issue=item.issues.find(i=>i.column===column);
      const absent=!state.table.columns.includes(column);
      const cell=node('td',undefined,issue?'cell-flag':absent?'cell-absent':'');
      cell.setAttribute('role','cell');
      cell.dataset.cell=String(item.index)+'|'+column;
      if (issue) cell.dataset.cellCode=issue.code;
      cell.append(node('span',LABELS[column]||column,'cell-label'));
      cell.append(node('span',valueText(row,column),'cell-value'));
      if (issue) cell.append(node('span',issue.code.toUpperCase(),'cell-code'));
      tr.append(cell);
    }
    body.append(tr);
  }
  table.append(body);
  holder.append(table);
}

function renderDetail() {
  const holder=$('detail');
  holder.replaceChildren();
  const item=report.rows.find(r=>r.index===selected);
  if (!item) {
    $('detail-title').textContent='No selected row.';
    holder.append(node('p','No row matches the current filters.'));
    return;
  }
  $('detail-title').textContent=rowName(item.index);
  if (!item.issues.length) holder.append(node('p','No row-level issue under this contract.'));
  for (const issue of item.issues) {
    const trace=node('div',undefined,'trace-item');
    trace.dataset.traceCode=issue.code;
    trace.append(node('b',issue.code.toUpperCase()+' · '+LABELS[issue.column]));
    trace.append(node('span',LABELS[issue.code]+'; displayed value: '+
      valueText(state.table.rows[item.index],issue.column)));
    if (issue.code==='duplicate') {
      const value=state.table.rows[item.index].id;
      const matches=state.table.rows.flatMap((r,i)=>r.id===value?[rowName(i)]:[]);
      trace.append(node('p','Repeated valid ID in '+matches.join(', ')+'.'));
    }
    holder.append(trace);
  }
  if (report.schemaIssues) holder.append(node('p',
    'Header-level issues are separate and remain in the global receipt.'));
}

function applyFilters() {
  visible=filterRows(report,{status:$('status').value,code:$('code').value});
  selected=chooseRow(visible,selected);
  renderTable();
  renderDetail();
}

function render() {
  report=analyze(state.table);
  receipt();
  repairOptions();
  renderHeaders();
  renderCodes();
  applyFilters();
}

function resetFilters() {
  $('status').value='all';
  $('code').value='all';
  applyFilters();
}

function reset() {
  state=initialState(scenario());
  selected=0;
  $('status').value='all';
  $('code').value='all';
  $('error').hidden=true;
  render();
}

function doRepair() {
  $('error').hidden=true;
  try {
    state=repair(state,scenario(),$('repair').value);
    render();
    if ($('apply').disabled) $('undo').focus();
  } catch(error) {
    $('error').textContent=error.message;
    $('error').hidden=false;
  }
}

async function load() {
  $('loading').hidden=false;
  $('load-error').hidden=true;
  $('lab').hidden=true;
  try {
    const response=await fetch('./catalogue.json?v=fe3a1b63f102');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    scenarios=validateCatalogue(await response.json());
    $('scenario').replaceChildren();
    for (const s of scenarios) option($('scenario'),s.id,s.name);
    $('code').replaceChildren();
    option($('code'),'all','All row codes');
    for (const c of ROW_CODES) option($('code'),c,LABELS[c]);
    reset();
    $('lab').hidden=false;
  } catch {
    $('load-error').hidden=false;
  } finally {
    $('loading').hidden=true;
  }
}

$('retry').addEventListener('click',load);
$('scenario').addEventListener('change',reset);
$('reset').addEventListener('click',reset);
$('apply').addEventListener('click',doRepair);
$('undo').addEventListener('click',()=>{
  state=undo(state);
  $('error').hidden=true;
  render();
  if ($('undo').disabled) $('reset').focus();
});
$('status').addEventListener('change',applyFilters);
$('code').addEventListener('change',applyFilters);
$('clear-filters').addEventListener('click',resetFilters);
load();
