// Inventory records are independent of the decisions made about each use.
const kinds=['Risk','Vendor','Training','Equipment','Test report'];
let evidenceId='',recordId='',inventoryPage='inventory',useTarget='',requestedPractice='',recordKind='';
function resetEvidence(){evidenceId=recordId=useTarget=requestedPractice='';inventoryPage='inventory'}
function evidenceView(){
  if(['coverage','collections'].includes(inventoryPage))return `<div class="stack"><div class="row between"><h2>Evidence & records</h2>${btn('addInventory','Add evidence','','','plus')}</div>${inventoryTabs()}${inventoryPage==='coverage'?coverageView():scheduleView()}</div>`;
  const registers=inventoryPage==='registers';
  const list=registers?P.records:P.evidence;
  const chosen=byId(list,registers?recordId:evidenceId)||list[0];
  if(registers)recordId=chosen?.id||'';else evidenceId=chosen?.id||'';
  const reconsider=P.uses.filter(isStale).length, due=P.evidence.filter(e=>e.review&&e.review<=today()).length;
  return `<div class="stack"><div class="row between"><h2>Evidence & records</h2>
    ${registers?btn('newrecord','Add register entry','','primary','plus'):btn('newevidence','Add evidence','','primary','plus')}</div>
    ${inventoryTabs()}<span class="muted small">${reconsider}/${P.uses.length} uses need reconsideration · ${due} reviews due · ${P.evidence.filter(isExpired).length} expired</span>
    ${registers?`<div class="row">${kinds.map(k=>btn('newrecord',k,k,'','plus')).join('')}</div>`:`<p class="muted">Keep originals in your repository. A descriptive reference is never fetched. Inspect the original before recording a decision for each use.</p>`}
    ${chosen?`<div class="split"><aside class="register">${list.map(x=>{
      const uses=P.uses.filter(u=>u.evidenceId===x.id);
      return `<button data-act="pickrecord" data-id="${esc(x.id)}" aria-pressed="${x===chosen}"><span>${esc(x.title)}<small>${esc(x.id)} · ${esc(registers?x.kind:x.sensitivity)}</small></span>${registers?badge(x.due&&x.due<today()?'Past due':x.date,x.due&&x.due<today()?'warn':'muted'):isExpired(x)?badge('Expired','bad'):uses.some(isStale)?badge('Reconsider','warn'):x.review&&x.review<=today()?badge('Review due','warn'):badge(uses.length+' uses')}</button>`;
    }).join('')}</aside>
    <section class="panel stack" id="detail" tabindex="-1">${registers?recordDetail(chosen):evidenceDetail(chosen)}</section></div>`:
    `<div class="panel stack"><h3>${registers?'Keep supporting records together':'Start with one dated record'}</h3><p>${registers?'Select a register above. To trace a test, record the equipment and its calibration window first, then add a test report.':'Name a test log, ticket or other source. You can reuse that single record across different practices without sharing conclusions.'}</p></div>`}
  </div>`;
}
function evidenceDetail(e){
  const uses=P.uses.filter(u=>u.evidenceId===e.id);
  return `<div class="row between"><span class="eyebrow">${esc(e.id)} · r${e.rev} · ${esc(e.sensitivity)}</span>${btn('editevidence','Edit reference',e.id)}</div>
    <h3>${esc(e.title)}</h3><p>${esc(e.scope)}</p><p class="muted">${esc(e.source)}</p>
    <div class="row small">${badge(e.start+' – '+e.end)}${badge('Collected '+e.collected)}${badge(e.owner||'Unassigned')}${e.review?badge('Review '+e.review,e.review<=today()?'warn':''):''}</div>
    ${e.expires?badge('Valid through '+e.expires,isExpired(e)?'bad':''):''}
    ${evidenceProblems(e).length?`<p class="small warn">${esc(evidenceProblems(e).join(' · '))}</p>`:''}
    ${e.notes?`<details><summary>Private notes</summary><p>${esc(e.notes)}</p></details>`:''}
    <div class="row between"><h3>Decisions by use</h3><div class="row">${btn('bulk','Reuse across practices',e.id)}${btn('use','Link practice',e.id,'primary','plus')}</div></div>
    ${uses.map(u=>{
      const p=practice(u.practiceId);
      return `<article class="notice stack"><div class="row between"><b>${esc(p.title)}</b>${badge(isStale(u)?'Reconsider · '+u.decision:u.decision,isStale(u)||u.decision!=='Sufficient'?'warn':'good')}</div>
      <div><span class="small">${esc(u.id)} · ${esc(paths[p.path])} · ${esc(u.start)} – ${esc(u.end)}</span>
      <p>${esc(u.rationale||'Awaiting inspection')}</p><p class="small muted">${esc(u.reviewer||'Unassigned')} · ${esc(u.date)} · Evidence r${u.evidenceRev} · Practice r${u.practiceRev} · Scope r${u.scopeRev}</p></div>
      <div class="row">${selectedPractice(P,p)?btn('review','Review use',u.id)+btn('jump','Open practice',p.id,'link'):badge('Inactive path')}</div></article>`;
    }).join('')||'<p class="muted">No links yet. Choose the practice this record supports.</p>'}`;
}
function evidenceForm(id='',target=''){
  editingId=id;requestedPractice=target;const e=byId(P.evidence,id)||{};
  modal(id?'Revise evidence':'Add evidence',form('evidence',`
    <p class="small muted">${id?'A revision preserves the earlier record and flags every use for reconsideration.':'Describe an existing record. Never paste secrets or an original document.'}</p>
    ${field('title','Title',e.title,'text','required')}
    ${field('source','Source reference (private by default)',e.source,'text','required placeholder="Repository or ticket reference"')}
    ${field('scope','Scope',e.scope||P.name,'text','required')}
    <div class="grid">${field('start','Event date or coverage start',e.start,'date','required')}${field('end','Coverage end (blank for one day)',e.end,'date')}
    ${field('collected','Collected',e.collected||today(),'date','required')}${field('review','Review again',e.review,'date')}
    ${field('owner','Owner',e.owner,'text','required')}${select('sensitivity','Sensitivity',e.sensitivity||'Internal',['Public','Internal','Sensitive'])}</div>
    ${field('expires','Valid through (optional)',e.expires,'date')}${field('notes','Private notes',e.notes,'area')}`,target?'Save & review use':'Save reference'));
}
function chooseEvidence(id){
  if(!P.evidence.length)return evidenceForm('',id);
  modal('Evidence for '+practice(id).title,`<div class="stack">
    ${btn('newevidence','Add new evidence',id,'primary','plus')}
    ${P.evidence.map(e=>{
      const u=useList(id).find(u=>u.evidenceId===e.id);
      return `<div class="row between"><span>${esc(e.title)} · ${esc(e.start)}</span>${u?btn('review','Review existing use',u.id):btn('pair','Use this record',e.id)}</div>`;
    }).join('')}</div>`);
  requestedPractice=id;
}
function useForm(eid,pid='',uid=''){
  useTarget=uid;
  const e=byId(P.evidence,eid),u=byId(P.uses,uid)||{},p=practice(pid);
  const avail=p?[[pid,p.title]]:pOptions().filter(([id])=>!useList(id).some(x=>x.evidenceId===eid));
  if(!avail.length){closeModal();toast('Every active practice already has a use. Edit its decision instead.');return}
  modal('Review evidence use',form('use',`
    <input type="hidden" name="evidenceId" value="${esc(eid)}">
    <p><b>${esc(e.title)}</b> · ${esc(e.start)} – ${esc(e.end)}</p>
    ${select('practiceId','Practice',pid,avail)}
    <div id="useRule" class="notice"></div>
    <div class="grid">${field('start','Applies from',u.start||e.start,'date','required')}${field('end','Applies through',u.end||e.end,'date','required')}
    ${field('reviewer','Reviewer',u.reviewer)}${select('decision','Evidence decision',uid&&isStale(u)?'Pending':u.decision||'Pending',['Pending','Sufficient','Insufficient'])}</div>
    ${field('rationale','Rationale for this use',u.rationale,'area')}
    <p class="small muted">Sufficient means the material supports a decision, including a finding of failure. Check the original, scope and dates yourself. A name cannot authenticate a signature.</p>`,'Save decision'));
  const sel=$('#modal [name=practiceId]');sel.onchange=()=>{
    const policy=linkedRule(P,sel.value);
    const text=policy?(' · '+rhKinds[policy.type]+' rule r'+policy.revision+' · '+policy.reference+' · '+Object.entries(simPrograms[policy.type]).map(([k,details])=>details[2]+' '+policy[k]).join(' · ')):'';
    $('#useRule').textContent=practice(sel.value).rule+text;
  };sel.onchange();
}
function traceStatus(r){
  const eq=byId(P.records,r.equipmentId);
  if(!eq||!eq.date||!eq.due||!r.date)return 'Insufficient evidence';
  return eq.date<=r.date&&r.date<=eq.due?'Within calibration dates':'Outside calibration dates';
}
function recordDetail(r){
  const eq=byId(P.records,r.equipmentId);
  return `<div class="row between"><div class="eyebrow">${esc(r.kind)} · ${esc(r.id)}</div>${r.kind==='Risk'?btn('asRisk','Risk assessment',r.id):btn('editrecord','Edit entry',r.id)}</div>
    <h3>${esc(r.title)}</h3>
    <div class="row">${badge(r.owner||'Unassigned')}${badge(r.date)}${r.due?badge((r.kind==='Equipment'?'Valid through ':'Review ')+r.due,r.due<today()?'warn':''):''}</div>
    <p>${esc(r.notes)}</p>
    ${eq?`<div class="notice stack"><h3 class="${traceStatus(r).startsWith('Within')?'good':'warn'}">${traceStatus(r)}</h3><p>Test on ${esc(r.date)} · ${esc(eq.title)} · calibrated ${esc(eq.date)} through ${esc(eq.due||'unknown')} inclusive.</p><small>Check the certificate, range, uncertainty and any out-of-tolerance findings separately.</small><div>${btn('pickrecord','Trace to instrument',eq.id)}</div></div>`:''}
    ${r.kind==='Equipment'?P.records.filter(x=>x.equipmentId===r.id).map(x=>btn('pickrecord',x.title+' · '+traceStatus(x),x.id)).join(''):''}
    ${inScope(r)?btn('jump','Practice · '+practice(r.practiceId).title,r.practiceId):badge('Inactive path')}`;
}
function recordForm(kind,id=''){
  if(kind==='Risk'&&id)return openAssurance('risks',id);
  if(!kind){modal('Add register entry',`<div class="stack">${kinds.map(k=>btn('newrecord',k,k)).join('')}</div>`);return}
  const r=byId(P.records,id)||{},eq=P.records.filter(x=>x.kind==='Equipment');
  if(kind==='Test report'&&!eq.length){modal('Trace a test report',`<div class="stack"><p>Record the instrument and its calibration dates first.</p>${btn('newrecord','Add equipment','Equipment','primary')}</div>`);return}
  recordKind=kind;editingId=id;
  const options=pOptions();if(r.practiceId&&!options.some(([p])=>p===r.practiceId))options.unshift([r.practiceId,practice(r.practiceId).title]);
  const defaults={Equipment:['calibration','lab-calibration','aero-calibration'],'Test report':['inspection','lab-report','aero-first','med-verification','soc1-testing','soc3-testing'],Training:['training','lab-training','isms-training','onboarding','cmmc-training','aero-training'],Risk:['risk','isms-risk','qms-risk','lab-impartiality','med-risk','ot-risk'],Vendor:['vendors','supplier','isms-vendors','lab-supplier','aero-supplier','med-supplier','ot-vendors','cmmc-vendors','soc1-vendors','soc3-vendors']};
  const suggested=defaults[kind].find(k=>options.some(([id])=>k===id));
  modal((id?'Edit ':'Add ')+kind.toLowerCase(),form('record',`
    ${field('title',kind==='Equipment'?'Instrument name and ID':'Title or reference',r.title,'text','required')}
    ${select('practiceId','Related practice',r.practiceId||suggested,options)}
    ${kind==='Test report'?select('equipmentId','Instrument used',r.equipmentId,eq.map(x=>[x.id,x.title+' · '+x.id])):''}
    <div class="grid">${field('date',kind==='Equipment'?'Calibration date':kind==='Test report'?'Test date':'Record date',r.date,'date','required')}
    ${field('due',kind==='Equipment'?'Last valid date':'Review or due date',r.due,'date')}</div>
    ${field('owner','Owner',r.owner,'text','required')}${field('notes','Record, decision or supporting reference',r.notes,'area')}`,'Save entry'));
}
const evidenceCommands={
 inventory(id){inventoryPage=id;render()},
 pickrecord(id){if(inventoryPage==='inventory')evidenceId=id;else recordId=id;render();bringDetail()},
 link:chooseEvidence,newevidence:id=>evidenceForm('',id),editevidence:id=>evidenceForm(id),
 pair:id=>useForm(id,requestedPractice),use:id=>useForm(id),
 review(id){const u=byId(P.uses,id);useForm(u.evidenceId,u.practiceId,id)},
 jump(id){clearFilters();focused=id;page='assess';render();bringDetail()},
 newrecord:k=>recordForm(k),editrecord:id=>recordForm(byId(P.records,id).kind,id)
};
const evidenceTransactions={
 evidence(f){
   f.end=f.end||f.start;
   requirePB(f.start<=f.end,'Check the coverage dates.');
   requirePB(!f.expires||f.expires>=f.start,'Validity must reach the event or coverage start.');
   const prior=byId(P.evidence,editingId),e={...f,id:editingId||uid('EV'),rev:(prior?.rev||0)+1};
   if(prior)P.evidence[P.evidence.indexOf(prior)]=e;else P.evidence.push(e);
   evidenceId=e.id;closeModal();commit('Saved evidence '+e.id+' r'+e.rev,prior);
   if(requestedPractice)useForm(e.id,requestedPractice);else bringDetail();
 },
 use(f){
   requirePB(f.start<=f.end,'Check the applicable period.');
   requirePB(f.decision==='Pending'||f.reviewer&&f.rationale,'A decision needs both reviewer and rationale.');
   const e=byId(P.evidence,f.evidenceId);
   requirePB(f.decision!=='Sufficient'||!isExpired(e),'This reference has expired. Review and revise its validity or obtain a new record.');
   requirePB(f.decision!=='Sufficient'||(f.start>=e.start&&f.end<=e.end),'A sufficient decision must fall within the evidence dates. Narrow the use or mark it insufficient.');
   const prior=byId(P.uses,useTarget);
   requirePB(!useList(f.practiceId).some(u=>u.evidenceId===e.id&&u.id!==useTarget),'This link already exists. Review the existing decision.');
   const u={...f,id:useTarget||uid('USE'),date:now(),ruleId:linkedRule(P,f.practiceId)?.id||'',scopeRev:P.scopeRev,practiceRev:practice(f.practiceId).rev,evidenceRev:e.rev};
   if(prior)P.uses[P.uses.indexOf(prior)]=u;else P.uses.push(u);
   closeModal();commit('Evidence use '+u.id+' · '+u.decision,prior);bringDetail();
 },
 record(f){
   requirePB(recordKind!=='Equipment'||!f.due||f.due>=f.date,'The validity window cannot end before calibration.');
   const prior=byId(P.records,editingId),r={...f,id:editingId||uid('REG'),kind:recordKind};
   if(prior)P.records[P.records.indexOf(prior)]=r;else P.records.push(r);
   recordId=r.id;closeModal();commit('Saved '+r.kind+' · '+r.title,prior);bringDetail();
 }
};
