// Manual, private file exchange. No third-party API, upload or automatic verification.
// A handoff ID identifies the frozen local values used for three-way comparisons.
const exBoss=['material','project_id','handoff_id','action_id','task','owner','due','status'];
const exArrow=['material','test_id','performed_at','method','revision','instrument','serial_or_lot','result','reference','owner'];
const exStatus=['Open','In progress','Blocked','Done'];
const exResults=['Pass','Fail','Inconclusive'];
const exFields=['task','owner','due','status'];
const exMaterial=q=>q.demo?'FICTIONAL':'PRIVATE';
const exEligible=()=>activePractices().filter(p=>!isExcluded(p));
let exStaged=null;
function initExchange(q){q.exchange={batches:[],updates:[],tests:[]};return q}
function resetExchange(){exStaged=null}
function exText(x,max=800){return typeof x==='string'&&x.length<=max&&!!x.trim()&&!/[<>]|[\u202a-\u202e\u2066-\u2069]/.test(x)}
function exTaskOK(x){
  return typeof x.task==='string'&&!!x.task.trim()&&x.task.length<=12000&&typeof x.owner==='string'&&x.owner.length<=800&&validDate(x.due)&&exStatus.includes(x.status);
}
function exTestOK(t){
  return validId(t.code)&&Number.isFinite(rhTime(t.performed))&&validDate(rhDay(t.performed))&&exResults.includes(t.result)&&
    ['method','revision','instrument','lot','reference','owner'].every(k=>exText(t[k]));
}
function validateExchange(q){
  const x=q.exchange,ok=requirePB,ids=new Set(),codes=new Set(),eids=new Set(),returned=new Set(),batches=new Map();
  const list=a=>Array.isArray(a)&&a.length<=20000;
  const unique=(set,id)=>validId(id)&&!set.has(id)&&set.add(id);
  const item=r=>unique(ids,r.id)&&validStamp(r.at);
  const known=new Map(q.practices.map(p=>[p.id,p]));
  ok(x&&list(x.batches)&&list(x.updates)&&list(x.tests),'Invalid exchange history.');
  for(const b of x.batches){
    ok(item(b)&&Number.isInteger(b.scopeRev)&&b.scopeRev>0&&b.scopeRev<=q.scopeRev&&list(b.rows)&&b.rows.length&&b.rows.length<=500,'Invalid action handoff.');
    const seen=new Set();
    for(const r of b.rows){
      ok(unique(seen,r.practiceId)&&known.has(r.practiceId)&&Number.isInteger(r.rev)&&r.rev>0&&r.rev<=known.get(r.practiceId).rev&&exTaskOK(r),'Check handed-off action IDs and dates.');
    }
    batches.set(b.id,seen);
  }
  for(const r of x.updates){
    const key=r.batchId+' '+r.practiceId;
    ok(item(r)&&batches.get(r.batchId)?.has(r.practiceId)&&!returned.has(key)&&exTaskOK(r.before)&&exTaskOK(r.incoming)&&exTaskOK(r.applied)&&
       ['merge','local','returned'].includes(r.choice),'Invalid or duplicate returned action.');
    returned.add(key);
  }
  const pair=new Set(x.tests.length?q.uses.map(u=>u.evidenceId+' '+u.practiceId):[]);
  for(const t of x.tests){
    ok(item(t)&&exTestOK(t)&&rhTime(t.performed)<=rhTime(t.at)&&unique(codes,t.code.toLowerCase())&&unique(eids,t.evidenceId)&&byId(q.evidence,t.evidenceId)&&
      list(t.practiceIds)&&t.practiceIds.length>0&&new Set(t.practiceIds).size===t.practiceIds.length&&
      t.practiceIds.every(id=>known.has(id)&&pair.has(t.evidenceId+' '+id)),'Missing test reference, duplicate test ID or invalid evidence link.');
  }
}
function exCurrent(p){
  const last=P.exchange.updates.findLast(r=>r.practiceId===p.id);
  const task=statusFor(p).action;
  return {task,owner:p.owner,due:p.due,status:last?.applied.task===task?last.applied.status:'Open'};
}
function exPresent(x){return [x.owner||'Unassigned',x.due||'No due date',x.status].join(' · ')}
function exFile(label){return (P.demo?'FICTIONAL-':'PRIVATE-')+P.id+'-'+label+'.csv'}
function exCommit(q,text,before){
  // A rejected preview must never leave a half-applied batch in memory.
  requirePB(q.history.length<20000,'Project history is full. Back up this project before starting another.');
  validateProject(q);
  requirePB(new Blob([backupText(q),JSON.stringify(before||{})]).size<11800000,'This update would exceed backup limits. Choose fewer rows.');
  if(lastRaw!==null){
    const raw=readLocal(slot);
    requirePB(raw===lastRaw,'The stored copy changed or cannot be read. Back up your work before reopening the project.');
  }
  P=q;exStaged=null;closeModal();commit(text,before);
}
function exExportDialog(){
  const a=exEligible();
  if(!a.length)return modal('No applicable actions','<p>Check the active practices and exclusions before exporting.</p>');
  modal('Choose actions for BenchBoss',form('exExport',`
    <p>Select the exact rows to copy. The CSV contains the material label, project and handoff IDs, action ID, task, owner, due date and status. Task text can include private information.</p>
    <p class="small muted">A new handoff supersedes earlier returns for the same actions. The private project backup retains every snapshot.</p>
    <label>Find an action<input id="exSearch" type="search" placeholder="Framework, task, ID or owner"></label>
    <div class="picklist" style="max-height:42vh">${a.map(p=>{
      const r=exCurrent(p);
      return `<label><input type="checkbox" name="chosen" value="${esc(p.id)}"><span><b>${esc(paths[p.path])} · ${esc(p.id)}</b><br>${esc(r.task)}<br><small class="muted">${esc(exPresent(r))}</small></span></label>`;
    }).join('')}</div>
    <div class="small" id="exCount" role="status"></div>`,'Save handoff & download'));
  const sync=()=>{
    const query=$('#exSearch').value.toLowerCase().trim(),items=[...dialog.querySelectorAll('.picklist label')];
    let selected=0,hidden=0;
    for(const label of items){
      label.hidden=!label.textContent.toLowerCase().includes(query);
      if(label.querySelector('input').checked){selected++;if(label.hidden)hidden++}
    }
    $('#exCount').textContent=selected+' selected · '+hidden+' selected outside this search · '+items.filter(i=>!i.hidden).length+' shown';
  };
  $('#modal form').oninput=sync;sync();
}
function exBody(b){
  return '\ufeff'+csv([exBoss,...b.rows.map(r=>[exMaterial(P),P.id,b.id,r.practiceId,...exFields.map(k=>r[k])])]);
}
function exDownload(b){download(exFile('BenchBoss-'+b.id),exBody(b),'text/csv')}
function exExport(f,fd){
  const ids=fd.getAll('chosen');
  requirePB(ids.length&&ids.length<=500&&new Set(ids).size===ids.length,'Select 1–500 distinct actions.');
  const rows=ids.map(id=>{
    const p=practice(id);
    requirePB(p&&selectedPractice(P,p)&&!isExcluded(p),'A selected action has left the current scope.');
    return {practiceId:id,rev:p.rev,...exCurrent(p)};
  });
  requirePB(rows.every(r=>exTaskOK(r)),'Keep tasks under 12,000 characters and owners under 800.');
  const b={id:uid('BATCH'),at:now(),scopeRev:P.scopeRev,rows};
  requirePB(new Blob([exBody(b)]).size<=1000000,'Choose fewer tasks to keep this handoff under 1 MB.');
  const q=clone(P);q.exchange.batches.push(b);
  exCommit(q,'Prepared BenchBoss handoff '+b.id+' · '+rows.length+' actions');
  exDownload(b);toast('CSV requested. Keep the handoff and its project backup private.');
}
// Only the local snapshot is authoritative for the baseline. Never trust a supplied baseline.
function exReadBoss(row){
  const [,project,batchId,practiceId,task,owner,due,status]=row;
  requirePB(project===P.id,'Project ID differs. Return the file to its original project.');
  const b=byId(P.exchange.batches,batchId);
  const base=b?.rows.find(x=>x.practiceId===practiceId),p=practice(practiceId);
  requirePB(base&&p,'Action or handoff ID is unknown. Use the original export.');
  const restore=(s,old)=>s==="'"+old&&csv([[old]])===csv([[s]])?old:s;
  const incoming={task:restore(task,base.task),owner:restore(owner,base.owner),due,status};
  requirePB(exTaskOK(incoming),'A task needs text, a valid status and a blank or YYYY-MM-DD due date. Check field lengths.');
  const before=exCurrent(p),reason=
    !selectedPractice(P,p)||isExcluded(p)?'Outside the applicable scope':
    P.exchange.updates.some(u=>u.batchId===batchId&&u.practiceId===practiceId)?'Return already applied':
    P.exchange.batches.findLast(x=>x.rows.some(v=>v.practiceId===practiceId))!==b?'Superseded handoff':
    b.scopeRev!==P.scopeRev||base.rev!==p.rev?'Scope or practice changed. Export again.':'';
  const changed=exFields.filter(k=>incoming[k]!==base[k]&&incoming[k]!==before[k]);
  // A task edit can make an otherwise clean status update refer to the wrong work.
  const conflicts=changed.filter(k=>base[k]!==before[k]||
    (k==='status'&&base.task!==before.task&&incoming.task!==before.task));
  return {practiceId,batchId,base,before,incoming,conflicts,changed,reason:reason||(!changed.length?'No returned changes':'')};
}
function exReadArrow(row){
  const [,code,performed,method,revision,instrument,lot,result,reference,owner]=row;
  const t={code,performed,method,revision,instrument,lot,result,reference,owner};
  requirePB(exTestOK(t),'Use a short test ID, dated time with zone, Pass, Fail or Inconclusive, and all descriptive fields. Avoid markup.');
  requirePB(rhTime(performed)<=Date.now(),'A test time cannot be in the future.');
  const duplicate=P.exchange.tests.find(r=>r.code.toLowerCase()===code.toLowerCase());
  return {t,reason:duplicate?'Already imported as '+duplicate.evidenceId+'. Review changes in Evidence.':''};
}
function exRead(kind,text){
  const [header,...rows]=parseCSV(text);
  requirePB(JSON.stringify(header)===JSON.stringify(kind==='boss'?exBoss:exArrow),'Column names or order differ. Use the ProofBench CSV template.');
  const seen=new Set();
  return rows.map((row,i)=>{
    try{
      requirePB(row[0]===exMaterial(P),'Use '+exMaterial(P)+' in the material column. Keep fictional and private work separate.');
      const entry=kind==='boss'?exReadBoss(row):exReadArrow(row);
      const key=kind==='boss'?entry.practiceId:entry.t.code.toLowerCase();
      requirePB(!seen.has(key),'Duplicate ID in this file. Choose one row per ID.');seen.add(key);
      return entry;
    }catch(err){throw Error('Row '+(i+2)+' · '+err.message)}
  });
}

function exDiff(base,before,incoming,k){
  const read=v=>esc(v||'Blank');
  return `<div><b>${esc(k[0].toUpperCase()+k.slice(1))}</b>
    ${before[k]!==base[k]?`<p class="muted small">Exported · ${read(base[k])}</p>`:''}
    <p>Local · ${read(before[k])}</p><p>Returned · ${read(incoming[k])}</p></div>`;
}
function exBossPreview(r,i){
  const clash=r.conflicts.length>0;
  return `<article class="stack thin notice">
    <b>${esc(r.practiceId)} · ${esc(practice(r.practiceId).title)}</b>
    <small>${esc(r.batchId)}</small>
    ${r.reason?`<span class="muted">${esc(r.reason)}</span>`:`
      ${clash?`<b class="warn">Local conflict · ${esc(r.conflicts.join(', '))}</b>`:''}
      ${!r.changed.includes('task')&&r.before.task!==r.incoming.task?exDiff(r.base,r.before,r.incoming,'task'):''}
      ${!r.changed.includes('task')&&r.before.task===r.incoming.task?`<p>${esc(r.before.task)}</p>`:''}
      ${r.changed.map(k=>exDiff(r.base,r.before,r.incoming,k)).join('')}
      ${r.incoming.status==='Done'?'<span class="warn">Done still requires a separate follow-up test.</span>':''}
      ${select('row'+i,'Decision for '+r.practiceId,'skip',[['skip','Skip this row'],...(clash?
        [...(r.changed.length>r.conflicts.length?[['local','Keep local conflicts and apply the rest']]:[]),['returned','Replace conflicting fields and apply changes']]:
        [['merge','Apply returned changes']])])}`}
  </article>`;
}
function exArrowPreview({t,reason},i){
  return `<div class="notice">${reason?`<b>${esc(t.code)}</b><p class="warn">${esc(reason)}</p>`:`
    ${tick('testRows','Import '+t.code,false,String(i))}
    <p>${esc(t.performed)} · ${badge(t.result,t.result==='Pass'?'':'warn')}</p>
    <p>${esc(t.method)} · revision ${esc(t.revision)} · ${esc(t.instrument)}</p>
    <p>Serial or lot · ${esc(t.lot)}</p><p>Reference · ${esc(t.reference)} · ${esc(t.owner)}</p>`}
  </div>`;
}
function exPreview(kind,rows){
  const boss=kind==='boss',count=rows.filter(r=>!r.reason).length;
  const info=`<h3>${count} of ${rows.length} available</h3>${rows.map(boss?exBossPreview:exArrowPreview).join('')}`;
  if(!count)return info;
  const tail=boss?'':`<h3>Link the selected tests</h3>
    <p>Each selected record will be linked to every checked practice. Import separate groups if different tests need different links.</p>
    ${practicePicker([],'practiceIds',exEligible())}`;
  return form('exApply',info+tail+tick('approve',boss?'Apply only the decisions above. I checked dates, blanks and conflicts.':'I verified the identifiers and may store these references here.',false),
    boss?'Apply selected updates':'Create sensitive evidence');
}
function exImportDialog(kind){
  const boss=kind==='boss',context=P;
  exStaged=null;
  modal(boss?'Review returned actions':'Review Arrowhead references',`<div class="stack">
    <p>${boss?'Use a file prepared from a handoff in this project. Keep all IDs intact. Local edits are preserved unless you explicitly replace a conflict. A returned blank can clear an assignment or date.':'Choose a ProofBench CSV with one row per test. Use only approved metadata. Keep raw reports in the original repository. Every new evidence use starts Pending.'}</p>
    <details><summary>Expected columns and values</summary><p class="small mono">${(boss?exBoss:exArrow).join(', ')}</p>
    <p>Material · ${exMaterial(P)}. ${boss?'Status · Open, In progress, Blocked or Done. Use YYYY-MM-DD for due dates.':'Result · Pass, Fail or Inconclusive. Include the time zone, for example 2026-05-12T10:30Z.'}</p></details>
    <label>UTF-8 CSV · 1 MB, up to 500 rows<input id="exInput" type="file" accept=".csv,text/csv"></label>
    <div class="stack" id="exPreview" role="status"></div></div>`);
  const input=$('#exInput'),out=$('#exPreview');
  let seq=0;
  input.onchange=async()=>{
    const turn=++seq,file=input.files[0];
    exStaged=null;formDirty=false;out.textContent='';if(!file)return;
    try{
      requirePB(file.size<=1000000,'This file exceeds 1 MB. Split it into smaller groups.');
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if(turn!==seq||P!==context||!input.isConnected)return;
      const rows=exRead(kind,text);
      out.innerHTML=exPreview(kind,rows);
      exStaged={kind,rows,project:P,updated:P.updated};
    }catch(err){if(turn===seq&&input.isConnected)out.innerHTML=`<p class="bad">${esc(err.message)}</p>`}
  };
}
function exApply(f,fd){
  requirePB(exStaged&&exStaged.project===P&&exStaged.updated===P.updated,'The project changed. Open a fresh preview.');
  requirePB(f.approve,'Check the confirmation box after reviewing this selection.');
  const {kind,rows}=exStaged,q=clone(P),at=now();
  if(kind==='boss'){
    const prior=[];
    rows.forEach((r,i)=>{
      const choice=f['row'+i];
      if(r.reason||!choice||choice==='skip')return;
      const p=byId(q.practices,r.practiceId),applied={...r.before};
      requirePB(r.conflicts.length?['local','returned'].includes(choice):choice==='merge','Choose how to handle the conflict.');
      const changed=r.changed.filter(k=>choice!=='local'||!r.conflicts.includes(k));
      requirePB(changed.length&&JSON.stringify(exCurrent(p))===JSON.stringify(r.before),'The action changed. Check a fresh preview.');
      prior.push({practiceId:p.id,owner:p.owner,due:p.due,action:p.action,status:r.before.status});
      for(const k of changed){
        applied[k]=r.incoming[k];
        if(k!=='status')p[k==='task'?'action':k]=applied[k];
      }
      // Assigning an owner can change the wording of an automatically suggested action.
      applied.task=statusFor(p).action;
      q.exchange.updates.push({id:uid('RETURN'),at,batchId:r.batchId,practiceId:p.id,choice,before:r.before,incoming:r.incoming,applied});
    });
    requirePB(prior.length,'Choose a returned change to apply.');
    exCommit(q,'Applied BenchBoss action updates · '+prior.length,prior);
    toast('Updated '+prior.length+' actions. Tests and findings are unchanged.');
  }else{
    const selected=fd.getAll('testRows'),ids=fd.getAll('practiceIds');
    requirePB(selected.length&&ids.length,'Choose at least one test and one practice.');
    requirePB(ids.every(id=>exEligible().some(p=>p.id===id)),'A practice is no longer applicable.');
    requirePB(q.uses.length+ids.length*selected.length<=20000,'Choose a smaller set of tests and practices.');
    for(const i of selected){
      const row=rows[i];requirePB(row&&!row.reason,'Choose an available test.');
      const t=row.t,day=rhDay(t.performed);
      // The source identifier stays private. The inventory gets a fresh neutral ID.
      const e={id:uid('EV'),rev:1,title:'Arrowhead · '+t.code,source:t.reference,scope:'Serial or lot · '+t.lot,
        start:day,end:day,collected:today(),owner:t.owner,sensitivity:'Sensitive',review:'',expires:'',
        notes:['Test · '+t.code,'Performed · '+t.performed,'Method · '+t.method+' · revision '+t.revision,
          'Instrument · '+t.instrument,'Reported result · '+t.result,'Inspect the original before making any decision.'].join('\n')};
      q.evidence.push(e);q.uses.push(...newLinks(e,ids));
      q.exchange.tests.push({...t,id:uid('SOURCE'),at,evidenceId:e.id,practiceIds:ids});
    }
    exCommit(q,'Imported Arrowhead references · '+selected.length+' records · '+ids.length*selected.length+' pending uses');
    toast('Added '+selected.length+' sensitive records. Review each pending use in Evidence.');
  }
}
function exActivity(){
  const x=P.exchange;
  const list=[
    ...x.batches.map(b=>({at:b.at,title:'BenchBoss handoff · '+b.rows.length+' actions',body:()=>`
      <div class="row">${badge(b.id)}${btn('exRepeat','Download original CSV',b.id,'link','down')}</div>
      <p class="muted small">This file contains the original values. New handoffs supersede earlier rows for the same action.</p>
      ${b.rows.map(r=>`<article><b>${esc(r.practiceId)} · ${esc(r.task)}</b><p class="small">${esc(exPresent(r))}</p></article>`).join('')}`})),
    ...x.updates.map(r=>({at:r.at,title:'BenchBoss return · '+r.practiceId+' · '+r.applied.status,body:()=>`
      <p>${esc(r.batchId)} · ${esc(({merge:'Applied changes',local:'Kept local conflicts',returned:'Accepted returned conflicts'})[r.choice])}</p>
      ${[['Before',r.before],['Returned',r.incoming],['Applied',r.applied]].map(([name,v])=>`<article><b>${name}</b><p>${esc(v.task)}</p><p class="small">${esc(exPresent(v))}</p></article>`).join('')}
      <div>${inScope(r)?btn('jump','Review practice',r.practiceId,'link','right'):badge('Inactive practice')}</div>`})),
    ...x.tests.map(t=>({at:t.at,title:'Arrowhead · '+t.code+' · '+t.result,body:()=>`
      <p>${esc(t.performed)} · ${esc(t.method)} · revision ${esc(t.revision)} · ${esc(t.instrument)}</p>
      <p>Original reference · ${esc(t.reference)} · ${esc(t.owner)} · ${esc(t.lot)}</p>
      <p>${esc(t.practiceIds.join(' / '))}</p><div>${btn('evidenceGo','Inspect evidence',t.evidenceId,'link','right')}</div>`}))
  ].sort((a,b)=>b.at.localeCompare(a.at));
  return `<div class="panel stack"><div class="row between"><h3>Private handoff history</h3>
    <span class="small muted">${x.batches.length} handoffs · ${x.updates.length} action updates · ${x.tests.length} test records</span></div>
    ${list.length?list.map(x=>`<details><summary>${esc(x.title)} <span class="muted small">· ${esc(x.at.slice(0,16).replace('T',' '))} UTC</span></summary>
      <div class="stack thin">${x.body()}</div></details>`).join(''):'<p class="muted">Prepared exports and accepted returns appear here. Skipping a row leaves your project unchanged.</p>'}</div>`;
}
function exchangeView(){
  return `<div class="stack">
    <div class="row between"><h2>File exchange</h2>${badge('Local CSV · '+exMaterial(P))}</div>
    <p>Move selected work by file. Use the ProofBench column layouts and map them manually in the other tool. Nothing is sent automatically.</p>
    <div class="grid">
      <article class="panel stack">
        <span class="eyebrow">${ico('plan')} Actions out and back</span>
        <h3>BenchBoss</h3>
        <p>Export selected action plan rows. Keep the handoff IDs when you map task changes back. Review conflicts before replacing local edits.</p>
        <div class="row">${btn('exStart','Choose actions','','primary','down')}${btn('exImport','Review returns','boss','','upload')}</div>
        <p class="muted small">Done records a task update. Practice answers, evidence, findings and tests stay independent.</p>
      </article>
      <article class="panel stack">
        <span class="eyebrow">${ico('evidence')} Test references in</span>
        <h3>Arrowhead</h3>
        <p>Prepare one row per test. Select practices and create a single sensitive reference for each test with separate pending reviews.</p>
        <div class="row">${btn('exImport','Review tests','arrow','primary','upload')}${btn('exTemplate','Download template','','','down')}</div>
        <p class="muted small">Use a method revision, instrument, serial or lot, timestamp and source reference. Keep original reports in their repository.</p>
      </article>
    </div>
    <div class="notice small">Keep these files and backups private. Check permission to store and share even metadata. Leave out secrets, controlled information, patient details and raw documents. Export a backup after preparing a handoff so another copy can recognize the return.</div>
    ${exActivity()}
  </div>`;
}
const exchangeCommands={
  exStart:exExportDialog,exImport:exImportDialog,
  exRepeat:id=>exDownload(byId(P.exchange.batches,id)),
  exTemplate(){
    const rows=[exArrow];
    if(P.demo)rows.push(['FICTIONAL','AH-054','2026-05-12T10:30Z','Output voltage','3','DMM-04','L-0512','Pass','Tests / AH-054','Lab lead']);
    download(exFile('Arrowhead-template'),'\ufeff'+csv(rows),'text/csv');
  }
};
const exchangeTransactions={exExport,exApply};

