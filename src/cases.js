// Private, revisioned walkthroughs. Checking an example never updates an implementation or manual result.
const caseGuides={
  aero:['First article to dispatch',[
    ['drawing','Identify the design revision in force when the sample was built.'],
    ['supplier','Match the outside process to the order and approved source.'],
    ['first','Follow the selected characteristic to its recorded result and instrument.'],
    ['disposition','Reconcile deviations, affected units and the authority for each disposition. If there were none, check the discrepancy log.'],
    ['release','Check the dispatch record against required customer approvals and outstanding holds.']]],
  med:['Design change to postmarket review',[
    ['risk','Locate the risk decision and the safeguard affected by the change.'],
    ['change','Check who assessed the change and its implications for existing units.'],
    ['verification','Compare the approved verification plan with the actual revision tested.'],
    ['release','Find the release decision, its scope and its supporting review.'],
    ['complaint','Trace the complaint review or the documented search for related complaints. Escalate reportability questions immediately through the approved process.']]],
  cmmc:['Contract boundary review',[
    ['scope','With a fictional example, identify who confirms the contract requirement.'],
    ['boundary','Identify which role confirms the information boundary. Keep the real diagram in the authorized environment.'],
    ['assets','Check who reconciles the inventory to the agreed boundary.'],
    ['vendors','Identify the reviewer of external service responsibilities and flow-downs.'],
    ['assessment','Locate the responsible team for confirming the assessment route. Do not enter any actual contract, asset or system identifiers.']]],
  ot:['Remote maintenance closeout',[
    ['vendors','Confirm the service provider and the authorized purpose against the work order.'],
    ['risk','Check the plant owner’s operating limits, stop conditions and change decision.'],
    ['access','Compare the authorized window and role with the access record.'],
    ['session','Reconcile the maintenance summary with the approved scope.'],
    ['closure','Verify access ended and operations accepted the handover. Leave live systems untouched.']]],
  soc1:['Transaction to reconciliation',[
    ['objectives','Review the financial reporting objective with the CPA.'],
    ['transaction','Trace one authorized item from receipt to the downstream record.'],
    ['vendors','Identify who performed outsourced steps, or confirm the documented absence of outsourcing.'],
    ['reconcile','Match the item to the control total, reconciliation and reviewer.'],
    ['exception','Inspect how differences were resolved or how the reviewer confirmed none arose.']]],
  soc3:['General-use reporting review',[
    ['scope','Confirm the intended audience and engagement with the CPA.'],
    ['boundary','Identify which service, locations and period the communication would cover.'],
    ['commitments','Match each proposed claim to a documented service commitment.'],
    ['testing','Locate the evidence review and unresolved exceptions behind each claim.'],
    ['release','Identify who checks the final wording and distribution authority. No public report is generated here.']]]
};
const casePaths=()=>P.paths.filter(k=>Object.hasOwn(caseGuides,k));
const activeCases=()=>P.cases.filter(c=>P.paths.includes(c.path));
let caseFocus='',caseDraft=null;
function resetCases(){caseFocus='';caseDraft=null}
function caseState(c,s){
  const p=practice(s.practiceId),e=byId(P.evidence,s.evidenceId);
  if(c.scopeRev!==P.scopeRev||p.rev!==s.practiceRev||isExcluded(p))return 'Recheck';
  if(e&&(isExpired(e)||e.rev!==s.evidenceRev))return 'Recheck';
  if(s.result!=='Observed')return s.result;
  const u=useList(p.id).find(u=>u.evidenceId===s.evidenceId);
  return !u||isStale(u)?'Recheck':u.decision==='Sufficient'?'Reviewed':u.decision==='Insufficient'?'Insufficient':'Evidence pending';
}
function caseStatus(c){
  const list=c.steps.map(s=>caseState(c,s));
  return ['Gap','Recheck','Insufficient','Unknown','Evidence pending'].find(x=>list.includes(x))||'Reviewed';
}
function caseSummary(){
  return casePaths().map(k=>{
    const list=activeCases().filter(c=>c.path===k);
    return list.length?paths[k]+' · '+list.filter(c=>caseStatus(c)==='Reviewed').length+'/'+list.length+' walkthroughs reviewed':'';
  }).filter(Boolean);
}
function validateCases(q){
  const ok=requirePB,ids=new Set(),validText=v=>typeof v==='string'&&v.trim();
  ok(Array.isArray(q.cases)&&q.cases.length<=10000,'Missing or oversized walkthrough register.');
  for(const c of q.cases){
    ok(validId(c.id)&&!ids.has(c.id)&&Object.hasOwn(caseGuides,c.path)&&Number.isSafeInteger(c.rev)&&c.rev>0,'Unknown or duplicate walkthrough.');ids.add(c.id);
    ok(validText(c.label)&&validText(c.owner)&&validDate(c.date)&&c.date&&validStamp(c.at)&&c.date<=c.at.slice(0,10)&&validDate(c.due)&&typeof c.action==='string'&&Number.isSafeInteger(c.scopeRev)&&c.scopeRev>0&&c.scopeRev<=q.scopeRev,'Check the walkthrough owner, dates and scope.');
    const template=caseGuides[c.path][1];
    ok(Array.isArray(c.steps)&&c.steps.length===template.length,'Incomplete walkthrough.');
    c.steps.forEach((s,i)=>{
      const p=byId(q.practices,s.practiceId);
      ok(p&&p.id===c.path+'-'+template[i][0]&&Number.isSafeInteger(s.practiceRev)&&s.practiceRev>0&&s.practiceRev<=p.rev&&typeof s.evidenceId==='string'&&typeof s.note==='string'&&['Unknown','Observed','Gap'].includes(s.result),'Check the walkthrough practice and observation.');
      const e=byId(q.evidence,s.evidenceId);
      ok(s.evidenceId?e&&Number.isSafeInteger(s.evidenceRev)&&s.evidenceRev>=1&&s.evidenceRev<=e.rev&&q.uses.some(u=>u.evidenceId===e.id&&u.practiceId===s.practiceId):s.evidenceRev===0,'Missing walkthrough evidence link.');
      ok(s.result!=='Observed'||e,'Each observed step needs a dated record.');
      ok(s.result==='Unknown'||s.note.trim(),'Describe what you found for each observed step or gap.');
      if(s.result==='Gap')ok(c.due&&c.action.trim(),'Record a follow-up action and due date for the gap.');
    });
  }
}
function caseForm(path,id=''){
  const prior=byId(P.cases,id),c=prior||{},[title,guide]=caseGuides[path];
  caseDraft={id,path};
  const body=guide.map(([key,hint],i)=>{
    const p=practice(path+'-'+key),s=c.steps?.[i],old=s&&caseState(c,s)==='Recheck';
    const records=P.evidence.filter(e=>!isExpired(e)).map(e=>[e.id,e.title+' · '+e.id]);
    return `<section class="case-step stack thin"><div class="row"><span class="tag-number">${i+1}</span><b>${esc(p.title)}</b></div><p>${esc(hint)}</p>
      ${old?'<small class="warn">A linked input changed. Recheck this step before deciding again.</small>':''}
      <div class="grid">${select('result'+i,'Observation',old?'Unknown':s?.result||'Unknown',['Unknown','Observed','Gap'])}
      ${select('record'+i,'Inventory reference',s?.evidenceId||'',[['','No record'],...records])}</div>
      ${field('note'+i,'Observation or gap · private',s?.note||'')}</section>`;
  }).join('');
  modal(prior?'Review walkthrough':'New walkthrough',form('walk',`<div><span class="eyebrow">${esc(paths[path])}</span><h3>${esc(title)}</h3></div>
    ${cautionText([path])?`<div class="notice small">${esc(cautionText([path]))}</div>`:''}
    <p>Use a neutral sample label. An observed step needs an inventory record and a note. You can save an incomplete review and return later.</p>
    ${field('label','Sample label',c.label,'text','required')}
    <div class="grid">${field('date','Sample date',c.date||today(),'date',`required max="${today()}"`)}${field('owner','Review owner',c.owner,'text','required')}</div>
    ${body}
    <h3>Follow-up</h3>${field('action','Next action or resolution',c.action,'area')}${field('due','Due date',c.due,'date')}
    <p class="small muted">A gap requires an action and date. New evidence links start Pending. Earlier versions stay in History. This review leaves practice answers and test results unchanged.</p>`,prior?'Save new revision':'Save walkthrough'));
}
function caseDetail(c){
  return `<section class="panel stack case-detail" id="detail" tabindex="-1"><div class="row between"><span class="eyebrow">${esc(paths[c.path])} · r${c.rev}</span>${btn('caseEdit','Review again',c.id)}</div>
    <div><h3>${esc(c.label)}</h3><p>${esc(c.owner)} · ${esc(c.date)}</p></div>
    ${c.action?`<div class="notice"><strong>Follow-up${c.due?' · '+esc(c.due):''}</strong><p>${esc(c.action)}</p></div>`:''}
    ${c.steps.map((s,i)=>{
      const u=useList(s.practiceId).find(u=>u.evidenceId===s.evidenceId),state=caseState(c,s);
      return `<article class="case-step stack thin"><div class="row between"><b>${i+1}. ${esc(practice(s.practiceId).title)}</b>${badge(state,state==='Reviewed'?'good':state==='Gap'?'bad':'warn')}</div>
        <p>${esc(caseGuides[c.path][1][i][1])}</p>
        <small>${esc(s.result)} · ${esc(s.note||'No observation yet')}</small>
        <div class="row">${btn('jump','Assess practice',s.practiceId,'link')}${u?btn('review','Review '+u.evidenceId,u.id,'link'):btn('addInventory','Add evidence','','link')}</div></article>`;
    }).join('')}
    <small class="muted">Reviewed means each step has an observation and a current sufficient use. It gives no assurance about a population. This walkthrough and its notes stay out of review packets.</small></section>`;
}
function casesView(){
  const list=activeCases(),current=byId(list,caseFocus)||list.at(-1);
  return `<div class="stack">
    <div class="row between"><div><h3>Trace one example</h3><p>Follow the same sample across records. Record any gaps before concluding the review.</p></div>${list.length?btn('caseCSV','Walkthrough CSV','','','down'):''}</div>
    <div class="split">
      <aside class="stack"><div class="panel stack case-list"><h3>Start a walkthrough</h3>
      ${casePaths().map(k=>`<button data-act="caseNew" data-id="${k}">${ico(pathIcons[k])}<span>${esc(paths[k])}<small class="muted block">${esc(caseGuides[k][0])}</small></span></button>`).join('')}</div>
      <div class="register">${list.slice().reverse().map(c=>`<button data-act="caseOpen" data-id="${esc(c.id)}" aria-pressed="${c===current}"><span>${esc(c.label)}<small>${esc(paths[c.path])} · ${esc(c.date)}</small></span>${badge(caseStatus(c))}</button>`).join('')}</div></aside>
      ${current?caseDetail(current):`<article class="panel stack"><h3>Prepare your sample</h3><p>Choose one dated example. Add neutral references in Evidence before marking steps Observed. Select a walkthrough to record what you know now.</p><div>${btn('addInventory','Add evidence','','primary')}</div></article>`}
    </div></div>`;
}
const caseCommands={
  caseNew:k=>caseForm(k),caseEdit:id=>caseForm(byId(P.cases,id).path,id),
  caseJump(id){page='overview';overviewMode='cases';caseFocus=id;render();bringDetail()},
  caseOpen(id){caseFocus=id;render();bringDetail()},
  caseCSV(){
    const rows=[['material','project','framework','walkthrough','revision','sample','date','owner','practice','record','observation','state','note','action','due']];
    for(const c of activeCases())for(const s of c.steps)rows.push([P.demo?'FICTIONAL':'PRIVATE',P.id,paths[c.path],c.id,c.rev,c.label,c.date,c.owner,s.practiceId,s.evidenceId,s.result,caseState(c,s),s.note,c.action,c.due]);
    download((P.demo?'FICTIONAL-':'PRIVATE-')+P.id+'-walkthroughs.csv','\ufeff'+csv(rows),'text/csv');
  }
};
const caseTransactions={
  walk(f){
    const {id,path}=caseDraft,old=byId(P.cases,id),links=[];
    const steps=caseGuides[path][1].map(([key],i)=>{
      const p=practice(path+'-'+key),e=byId(P.evidence,f['record'+i]),result=f['result'+i];
      requirePB(!e||(!isExpired(e)&&!isExcluded(p)),'Step '+(i+1)+' needs a current record and an applicable practice.');
      if(e)links.push(...newLinks(e,[p.id]));
      return {practiceId:p.id,practiceRev:p.rev,result,evidenceId:e?.id||'',evidenceRev:e?.rev||0,note:f['note'+i]};
    });
    const c={...f,id:old?.id||uid('WALK'),path,rev:(old?.rev||0)+1,at:now(),scopeRev:P.scopeRev,steps};
    for(const k of Object.keys(c))if(/^(?:record|note|result)\d+$/.test(k))delete c[k];
    const next={...P,cases:old?P.cases.map(x=>x===old?c:x):[...P.cases,c],uses:[...P.uses,...links]};
    validateProject(next);
    P.cases=next.cases;P.uses=next.uses;caseFocus=c.id;closeModal();commit('Recorded walkthrough '+c.id+' r'+c.rev,old);bringDetail();
  }
};
