// Risk and document work share the project register and revision identifiers.
function initAssurance(q) {
  q.policies ??= [];
  q.documentReviews ??= [];
  return q;
}
let asState;
function resetAssurance() {
  asState={area:'risks',risk:'',metric:'residual',cell:'',riskFilter:'',doc:'',target:'',docFilter:'',compare:''};
}
resetAssurance();
const asStrategies=['Reduce','Avoid','Transfer','Retain'];
const asLikelihood=['Rare','Unlikely','Possible','Likely','Almost certain'];
const asImpact=['Minor','Limited','Material','Major','Severe'];
const asOutcome=['Accepted','More treatment needed'];
const asDocActions=['Submitted','Approved','Changes requested','Reaffirmed'];
const asBand=n=>n>=17?'Critical':n>=10?'High':n>=5?'Moderate':n?'Low':'Unrated';
const asTone=n=>n>=10?'bad':n>=5?'warn':n?'good':'muted';
const asScore=(r,metric='residual')=>{
  const a=r.assessment;
  return !a?0:metric==='inherent'?a.likelihood*a.impact:a.remainingLikelihood*a.remainingImpact;
};
const asNumber=n=>n?asBand(n)+' · '+n:'Unrated';
const asRecords=()=>P.records.filter(r=>r.kind==='Risk'&&inScope(r));
function asRiskState(r) {
  const a=r.assessment,d=a?.decisions.at(-1);
  if(!a)return 'Unrated';
  if(!d)return 'Open';
  if(d.rev!==a.rev||!asDecisionCurrent(d,r.practiceId))return 'Reconsider';
  if(d.next<=today())return 'Review due';
  return d.result==='Accepted'?'Accepted':'Treatment needed';
}
function assuranceRiskLabel(r) {
  return asRiskState(r)+(r.assessment?' · residual '+asScore(r)+'/25 · '+r.assessment.strategy+' · '+r.assessment.plan:'');
}
function asRiskDue(r) {
  return ['Accepted','Review due'].includes(asRiskState(r))?r.assessment.decisions.at(-1).next:r.due;
}
function asRiskPending(r){return asRiskState(r)!=='Accepted'}
function asDecisionCurrent(e,id) {return e.scopeRev===P.scopeRev&&e.practiceRev===practice(id).rev}
function asDocKey(d){return d.family?'policy-'+d.family:'procedure-'+d.practiceId}
const asDocById=(q,id)=>byId(q.procedures,id)||byId(q.policies,id);
function asReviewLog(d){return P.documentReviews.filter(x=>x.documentId===d.id)}
function asDocStatus(d) {
  const e=asReviewLog(d).at(-1);
  if(!e)return d.status==='Reviewed'?'Reviewed only':'Draft';
  if(!asDecisionCurrent(e,d.practiceId))return 'Reconsider';
  if(e.action==='Submitted')return e.next<=today()?'Decision due':'In review';
  if(e.action==='Changes requested')return e.next<=today()?'Rework due':'Changes requested';
  if(e.next<=today())return 'Review due';
  return d.effective>today()?'Scheduled':'Approved';
}
function asGroups(){
  const groups=new Map();
  for(const d of [...P.procedures,...P.policies].filter(inScope)){
    const key=asDocKey(d);
    if(!groups.has(key))groups.set(key,{key,docs:[]});
    groups.get(key).docs.push(d);
  }
  return [...groups.values()].map(g=>{
    g.docs.sort((a,b)=>b.revision-a.revision);
    g.latest=g.docs[0];
    g.live=g.docs.find(d=>d.effective&&d.effective<=today()&&asReviewLog(d).some(x=>x.action==='Approved'));
    g.state=asDocStatus(g.latest);
    g.pending=!['Approved','Scheduled'].includes(g.state);
    g.due=['Review due','Decision due','Rework due','Reconsider'].includes(g.state)||!!(g.live&&['Review due','Reconsider'].includes(asDocStatus(g.live)));
    return g;
  }).sort((a,b)=>Number(b.due)-Number(a.due)||Number(b.pending)-Number(a.pending)||a.latest.title.localeCompare(b.latest.title));
}
function assuranceSummary(){
  const risks=asRecords(),docs=asGroups();
  return {openRisks:risks.filter(asRiskPending).length,highRisks:risks.filter(r=>asScore(r)>=10).length,
    dueDocs:docs.filter(g=>g.due).length,pendingDocs:docs.filter(g=>g.pending).length};
}
function seedAssurance(q) {
  initAssurance(q);
  if(!q.demo)return;
  for(const r of q.records.filter(r=>r.kind==='Risk')){
    const vendor=r.id==='RISK-03';
    r.assessment={rev:1,likelihood:vendor?4:3,impact:vendor?4:5,remainingLikelihood:vendor?3:2,remainingImpact:vendor?4:3,
      strategy:'Reduce',responsible:r.owner,plan:vendor?'Hold the revised lot until the supplier confirms its stackup and the first unit passes inspection.':'Run a recovery drill against an independent backup. Compare recovered readings to the reference series.',
      basis:vendor?'An order hold is in place. The updated supplier approval is missing.':'An alternate copy exists. A full recovery exercise is still outstanding.',decisions:[]};
  }
  const p=byId(q.practices,'inspection');
  if(!p||q.policies.length)return;
  const base={id:'POL-INSPECT-1',family:'INSPECT',practiceId:p.id,revision:1,title:'Final inspection policy',author:'Quality lead',date:'2026-05-01',reviewer:'',effective:'',status:'Draft',
    text:'Record each board serial and reading on the lot traveler.\nHold any unit outside the drawing limits.',rule:p.rule,change:'Pilot draft'};
  const updated={...base,id:'POL-INSPECT-2',revision:2,date:'2026-05-08',change:'Add traceability for the test setup.',
    text:'Record each board serial, reading, meter ID and calibration reference on the lot traveler.\nHold any unit outside the drawing limits.'};
  q.policies.push(base,updated);
  q.documentReviews.push({id:'DEC-FIXTURE',documentId:updated.id,sourceId:updated.id,action:'Submitted',at:'2026-05-08T14:00:00.000Z',
    by:'Quality lead',assigned:'Operations lead',note:'Confirm the instrument reference is retrievable for each serial.',next:'2026-05-15',practiceRev:p.rev,scopeRev:q.scopeRev});
}
// Validate links and workflow transitions on restore and before applying edits.
function validateAssurance(q) {
  const ok=requirePB;
  const strings=(r,keys)=>keys.split(' ').every(k=>typeof r[k]==='string');
  const filled=(r,keys)=>strings(r,keys)&&keys.split(' ').every(k=>r[k].trim());
  const positive=n=>Number.isSafeInteger(n)&&n>=1;
  const rating=n=>positive(n)&&n<=5;
  const stamp=(e,p)=>validStamp(e.at)&&validDate(e.next)&&e.next&&positive(e.scopeRev)&&e.scopeRev<=q.scopeRev&&positive(e.practiceRev)&&e.practiceRev<=p.rev;
  const ids=new Set(q.procedures.map(x=>x.id)), extra=id=>validId(id)&&!ids.has(id)&&ids.add(id);
  for(const r of q.records) {
    if(r.assessment===undefined)continue;
    const a=r.assessment;
    ok(r.kind==='Risk'&&a&&positive(a.rev)&&[a.likelihood,a.impact,a.remainingLikelihood,a.remainingImpact].every(rating)
      &&asStrategies.includes(a.strategy)&&filled(a,'responsible plan basis')&&r.owner.trim()&&r.due&&r.due>=r.date&&Array.isArray(a.decisions)&&a.decisions.length<=20000,'Check risk ratings, owner, treatment and dates.');
    for(const d of a.decisions) {
      const p=byId(q.practices,d.practiceId);
      ok(extra(d.id)&&p&&stamp(d,p)&&filled(d,'reviewer note')&&asOutcome.includes(d.result)&&positive(d.rev)&&d.rev<=a.rev&&d.next>d.at.slice(0,10)
        &&rating(d.likelihood)&&rating(d.impact),'Invalid risk decision or date.');
      if(d.rev===a.rev)ok(d.practiceId===r.practiceId&&d.likelihood===a.remainingLikelihood&&d.impact===a.remainingImpact,'Risk decision does not match its assessment.');
    }
  }
  ok(Array.isArray(q.policies)&&q.policies.length<=20000&&Array.isArray(q.documentReviews)&&q.documentReviews.length<=20000,'Missing or oversized document register.');
  for(const d of q.procedures){
    ok(d.family===undefined&&['author','change'].every(k=>d[k]===undefined||typeof d[k]==='string'),'Invalid procedure metadata.');
  }
  const families=new Map();
  for(const d of q.policies){
    ok(extra(d.id)&&validId(d.family)&&byId(q.practices,d.practiceId)&&filled(d,'title author text rule change')&&validDate(d.date)&&d.date&&positive(d.revision)&&strings(d,'reviewer effective')
      &&['Draft','Reviewed'].includes(d.status)&&validDate(d.effective)&&(d.status==='Reviewed'?(d.effective&&d.reviewer.trim()):(!d.effective&&!d.reviewer)),'Check policy identifiers, text and dates.');
    const prev=families.get(d.family);
    ok(prev?prev.practiceId===d.practiceId&&prev.revision+1===d.revision:d.revision===1,'Invalid policy revision sequence.');
    families.set(d.family,d);
  }
  const log=new Map();
  for(const e of q.documentReviews) {
    const d=asDocById(q,e.documentId),s=asDocById(q,e.sourceId);
    ok(d&&s&&extra(e.id)&&asDocActions.includes(e.action)&&stamp(e,byId(q.practices,d.practiceId))&&filled(e,'by assigned note'),'Invalid document review or reference.');
    const prev=log.get(s.id);
    const day=e.at.slice(0,10);
    if(e.action==='Approved'||e.action==='Changes requested'){
      ok(prev?.action==='Submitted'&&prev.scopeRev===e.scopeRev&&prev.practiceRev===e.practiceRev&&prev.assigned===e.assigned,'Submit this version against the current practice and scope first.');
    }
    if(e.action==='Approved'){
      ok(!log.has(d.id)&&asDocKey(d)===asDocKey(s)&&d.revision===s.revision+1&&d.text===s.text&&!asHasPlaceholders(s)&&d.author===s.author&&d.title===s.title&&d.rule===s.rule&&d.reviewer===e.by&&d.status==='Reviewed'&&d.effective>=day&&d.date===day&&e.next>d.effective,'Approved issue must match the submitted revision, reviewer and effective dates.');
      log.set(s.id,e);
    }else{
      ok(s.id===d.id,'Mismatched document decision.');
      if(e.action==='Submitted')ok(e.next>=day&&(!prev||prev.action==='Submitted'||prev.action==='Changes requested'),'Invalid review submission.');
      if(e.action==='Changes requested')ok(e.next>=day,'Check the rework date.');
      if(e.action==='Reaffirmed')ok(['Approved','Reaffirmed'].includes(prev?.action)&&e.next>day&&e.next>d.effective,'Review an approved issue and choose a later deadline.');
    }
    log.set(d.id,e);
  }
  for(const d of q.policies){
    if(d.status==='Reviewed')ok(q.documentReviews.some(e=>e.documentId===d.id&&e.action==='Approved'),'A reviewed policy requires an approved issue.');
  }
  return q;
}
function asSave(patch,description,before,state) {
  const candidate={...P,...patch};
  validateProject(candidate);
  Object.assign(P,patch);
  Object.assign(asState,state);
  closeModal();
  commit(description,before);
  asPosition();
}
function asPosition(){
  const d=$('#asDetail');
  if(!d)return;
  d.focus({preventScroll:true});
  if(window.matchMedia('(max-width:800px)').matches||d.getBoundingClientRect().top<0)d.scrollIntoView({block:'start'});
}
function openAssurance(area,id=''){
  resetAssurance();
  asState.area=area;
  if(area==='risks')asState.risk=id;
  else asState.target=id;
  go('assurance');
  if(id)asPosition();
}
function assuranceView(){
  const docs=asState.area==='documents';
  return `<section class="stack as-work"><div class="row between"><h2>${docs?'Document control':'Risk register'}</h2>
    <div class="row">${docs?btn('asGenerate','Generate policy',asState.target,'primary','plus'):btn('asEditRisk','Add risk','','primary','plus')}
    ${btn('asExport',docs?'Register CSV':'Risk CSV','','','down')}</div></div>
    <div class="row">${btn('asRisk','Risks · '+asRecords().length,'',docs?'':'selected')}${btn('asDocs','Documents · '+asGroups().length,'',docs?'selected':'')}
    <span class="small muted">${docs?'Policies and procedures in scope':'Risks in scope · 5 × 5 planning scale'}</span></div>
    ${docs?asDocuments():asRisks()}</section>`;
}
function asMatch(r){
  return !asState.cell||asState.cell===(asState.metric==='inherent'?r.assessment?.likelihood+'-'+r.assessment?.impact:r.assessment?.remainingLikelihood+'-'+r.assessment?.remainingImpact);
}
function asMatrix(risks){
  const initial=asState.metric==='inherent';
  let cells='<span class="as-axis">L / I</span>';
  for(let i=1;i<=5;i++)cells+=`<span class="as-axis">${i}</span>`;
  for(let l=5;l>=1;l--){
    cells+=`<span class="as-axis">${l}</span>`;
    for(let i=1;i<=5;i++) {
      const count=risks.filter(r=>r.assessment&&(initial?r.assessment.likelihood===l&&r.assessment.impact===i:r.assessment.remainingLikelihood===l&&r.assessment.remainingImpact===i)).length;
      const id=l+'-'+i, title=asLikelihood[l-1]+' likelihood, '+asImpact[i-1].toLowerCase()+' impact. '+asBand(l*i)+' score '+l*i+'. '+count+' risks.';
      cells+=`<button type="button" class="as-cell as-${asBand(l*i)}" data-act="asCell" data-id="${id}" aria-label="${esc(title)}" title="${esc(title)}" aria-pressed="${id===asState.cell}" ${count?'':'disabled'}><span>${l*i}</span>${count?`<b>${count}</b>`:''}</button>`;
    }
  }
  return `<div class="panel stack as-matrix"><div class="row between"><h3>Exposure</h3><div class="row">${btn('asMetric','Inherent','inherent',initial?'selected':'')}${btn('asMetric','Residual','residual',initial?'':'selected')}</div></div>
   <div class="as-plot" role="group" aria-label="Likelihood by impact. Select a populated cell to filter.">${cells}</div>
   <p class="small muted">Likelihood ↑ × impact →. The dot counts risks at each score. Choose a populated cell to filter.</p>
   <div class="as-legend small"><span>1–4 Low</span><span>5–9 Moderate</span><span>10–16 High</span><span>17–25 Critical</span></div>
   <details><summary>How to score</summary><p class="small">Rate exposure before controls, then the exposure left with controls in place. Use your own evidence and time horizon. This planning scale is illustrative.</p><div class="grid small"><div><b>Likelihood</b><ol>${asLikelihood.map(s=>`<li>${s}</li>`).join('')}</ol></div><div><b>Impact</b><ol>${asImpact.map(s=>`<li>${s}</li>`).join('')}</ol></div></div></details></div>`;
}
function asRisks() {
  const risks=asRecords().sort((a,b)=>Number(asRiskPending(b))-Number(asRiskPending(a))||asScore(b)-asScore(a)||(asRiskDue(a)||'z').localeCompare(asRiskDue(b)||'z'));
  const visible=risks.filter(r=>asMatch(r)&&(!asState.riskFilter||(asState.riskFilter==='open'?asRiskPending(r):asScore(r)>=10)));
  const r=byId(visible,asState.risk)||visible[0];
  asState.risk=r?.id||'';
  const count=risks.filter(asRiskPending).length,unrated=risks.filter(r=>!r.assessment).length;
  return `<div class="row between"><div class="row">
    ${[['','All · '+risks.length],['open','Open · '+count],['high','High or critical · '+risks.filter(r=>asScore(r)>=10).length]].map(([v,t])=>btn('asRiskFilter',t,v,!asState.cell&&asState.riskFilter===v?'selected':'')).join('')}
    ${asState.cell?btn('asRiskFilter','Clear cell '+asState.cell.replace('-',' × '),'','link'):''}</div>
    <span class="small muted">${unrated} unrated · Priority uses residual scores</span></div>
    <div class="split"><aside class="stack">
      <div class="register">${visible.map(x=>`<button type="button" data-act="asRiskSelect" data-id="${esc(x.id)}" aria-pressed="${x===r}"><span>${esc(x.title)}<small>${esc(asRiskState(x))} · ${esc(x.owner||'Unassigned')}</small></span>${badge(asNumber(asScore(x)),asTone(asScore(x)))}</button>`).join('')}</div>
      ${asMatrix(risks)}
    </aside><article class="panel stack" id="asDetail" tabindex="-1">${r?asRiskDetail(r):`<h3>${risks.length?'No risks match':'What might prevent delivery?'}</h3><p>${risks.length?'Clear the filter to see the complete register.':'Identify a specific failure, who it would affect and which practice can reduce it. Then compare the initial exposure to what remains.'}</p><div>${risks.length?btn('asRiskFilter','Show all'):btn('asEditRisk','Record a risk')}</div>`}</article></div>`;
}
function asRiskDetail(r){
  const a=r.assessment,state=asRiskState(r),p=practice(r.practiceId);
  const rating=(label,l,i)=>`<div class="notice"><b>${label}</b><h2 class="${asTone(l*i)}">${asNumber(l*i)}</h2><p>${l} · ${asLikelihood[l-1]} × ${i} · ${asImpact[i-1]}</p></div>`;
  const date=asRiskDue(r);
  return `<div class="row between"><span class="eyebrow">${esc(r.id)} · ${esc(r.date)}</span>${badge(state,state==='Accepted'?'good':'warn')}</div>
    <h2>${esc(r.title)}</h2><p>${esc(r.notes||'Describe the impact and controls in the treatment plan.')}</p>
    ${a?`<div class="grid">${rating('Inherent',a.likelihood,a.impact)}${rating('Residual',a.remainingLikelihood,a.remainingImpact)}</div>
      <p><b>Current safeguards and assessment basis</b><br>${esc(a.basis)}</p>
      <div><h3>${esc(a.strategy)} · ${esc(a.responsible)}</h3><p>${esc(a.plan)}</p></div>`:'<p class="notice">This earlier risk record still needs ratings and a treatment plan.</p>'}
    <div class="row">${badge('Risk owner · '+(r.owner||'Unassigned'))}${badge((state==='Accepted'||state==='Review due'?'Next review · ':'Treatment due · ')+(date||'Unset'),date&&date<=today()?'warn':'')}</div>
    <div class="row">${btn('asEditRisk',a?'Edit treatment':'Assess risk',r.id,a?'':'primary')}${a?btn('asDecision','Record decision',r.id,'primary'):''}
    ${btn('jump',p.title,p.id,'link','assess')}</div>
    ${a?`<h3>Decision history</h3>${a.decisions.slice().reverse().map(d=>`<article class="as-log"><b>${esc(d.result)} · ${esc(d.reviewer)}</b><p>${esc(d.note)}</p><p class="small muted">${esc(d.at.slice(0,10))} · Exposure ${d.likelihood*d.impact}/25 · Revisit ${esc(d.next)} · Risk r${d.rev} · Scope r${d.scopeRev} · Practice ${esc(d.practiceId)} r${d.practiceRev}</p></article>`).join('')||'<p class="muted">No acceptance decision yet. A reduction in score alone does not establish acceptance.</p>'}`:''}`;
}
function asRiskForm(id){
  const r=byId(P.records,id)||{},a=r.assessment||{};
  const score=(name,label,options)=>select(name,label,String(a[name]||''),[['','Choose a rating'],...options.map((x,i)=>[String(i+1),(i+1)+' · '+x])],'required');
  modal(id?'Assess risk':'Record a risk',form('asRiskEdit',`<input type="hidden" name="id" value="${esc(id)}">
    ${field('title','Risk title',r.title,'text','required')}
    ${select('practiceId','Related practice',r.practiceId,pOptions(),'required')}
    ${field('notes','Failure and potential consequence',r.notes,'area','required')}
    <div class="grid">${field('owner','Risk owner',r.owner,'text','required')}${field('date','Date identified',r.date||today(),'date','required')}</div>
    <h3>Inherent risk</h3>
    <div class="grid">${score('likelihood','Likelihood before controls',asLikelihood)}${score('impact','Impact before controls',asImpact)}</div>
    ${field('basis','Current safeguards, evidence and assessment horizon',a.basis,'area','required')}
    <h3>Residual risk</h3><p class="small muted">Rate exposure with safeguards already in place. Exclude proposed changes.</p>
    <div class="grid">${score('remainingLikelihood','Remaining likelihood',asLikelihood)}${score('remainingImpact','Remaining impact',asImpact)}</div>
    <p id="asScorePreview" class="notice" role="status"></p>
    ${select('strategy','Treatment',a.strategy,asStrategies)}
    ${field('plan','Next action and how to verify the result',a.plan,'area','required')}
    <div class="grid">${field('responsible','Treatment owner',a.responsible||r.owner,'text','required')}${field('due','Treatment due',r.due,'date','required')}</div>
    ${a.decisions?.length?'<p class="small warn">Saving a new assessment requires a new decision. Earlier decisions stay in the history.</p>':''}`,'Save assessment'));
  const f=$('#modal form[data-pb=asRiskEdit]');
  const update=()=>{const value=k=>Number(f.elements[k].value);$('#asScorePreview').textContent='Inherent '+asNumber(value('likelihood')*value('impact'))+' → residual '+asNumber(value('remainingLikelihood')*value('remainingImpact'))};
  f.addEventListener('change',update);update();
}
function asDecisionForm(id){
  const r=byId(P.records,id);
  modal('Residual risk decision',form('asDecide',`<input type="hidden" name="id" value="${esc(id)}">
    <h3>${esc(r.title)}</h3><p>${esc(r.assessment.basis)}</p>
    <div class="notice"><b>Residual exposure · ${asNumber(asScore(r))}/25</b><p>${esc(r.assessment.plan)}</p></div>
    ${select('result','Decision','',[['','Choose a decision'],...asOutcome],'required')}
    ${field('reviewer','Authorized decision maker','','text','required')}
    ${field('note','Decision basis and conditions','','area','required')}
    ${field('next','Revisit on','','date','required')}
    ${tick('confirmed','I confirm this decision was made by a person with authority for this risk.',false,'yes','required')}
    <p class="small muted">Recorded today in UTC with a self-reported name. ProofBench cannot authenticate signatures.</p>`,'Record decision'));
}
function asEditRiskSave(f){
  requirePB(f.due>=f.date,'Treatment cannot be due before the risk was identified.');
  const prior=byId(P.records,f.id),id=prior?.id||uid('RISK'),a=prior?.assessment;
  const r={id,kind:'Risk',title:f.title,practiceId:f.practiceId,date:f.date,owner:f.owner,due:f.due,notes:f.notes,
    assessment:{rev:(a?.rev||0)+1,likelihood:+f.likelihood,impact:+f.impact,remainingLikelihood:+f.remainingLikelihood,remainingImpact:+f.remainingImpact,
      strategy:f.strategy,basis:f.basis,plan:f.plan,responsible:f.responsible,decisions:a?.decisions||[]}};
  const records=prior?P.records.map(x=>x.id===id?r:x):[...P.records,r];
  asSave({records},'Risk assessment · '+id,prior,{risk:id,cell:'',riskFilter:''});
}
function asDecisionSave(f){
  requirePB(f.confirmed&&f.next>today(),'Confirm authority and choose a future review date.');
  const prior=byId(P.records,f.id),a=prior.assessment;
  const decision={id:uid('DEC'),at:now(),result:f.result,reviewer:f.reviewer,note:f.note,next:f.next,scopeRev:P.scopeRev,rev:a.rev,
    practiceId:prior.practiceId,practiceRev:practice(prior.practiceId).rev,likelihood:a.remainingLikelihood,impact:a.remainingImpact};
  const r={...prior,assessment:{...a,decisions:[...a.decisions,decision]}};
  asSave({records:P.records.map(x=>x.id===f.id?r:x)},'Risk decision · '+r.id+' · '+f.result,null,{risk:r.id,riskFilter:'',cell:''});
}
function asRefresh(changes,focus=false){
  Object.assign(asState,changes);render();if(focus)asPosition();
}
const assuranceCommands={
  asRisk:id=>openAssurance('risks',id),asDocs:id=>openAssurance('documents',id),
  asRiskFilter:id=>asRefresh({riskFilter:id,risk:'',cell:''}),
  asMetric:id=>asRefresh({metric:id,cell:''}),
  asCell:id=>asRefresh({cell:id===asState.cell?'':id,riskFilter:'',risk:''},true),
  asRiskSelect:id=>asRefresh({risk:id},true),
  asEditRisk:asRiskForm, asDecision:asDecisionForm,
  asExport:()=>asExport(),
  asGenerate:id=>asChooseSource(id),asDocEdit:id=>asDocumentForm('',asDocById(P,id)),
  asFilter:id=>asRefresh({docFilter:id,doc:'',compare:''}),
  asSelect:id=>asRefresh({doc:id,compare:''},true),
  asCompare:id=>asCompareView(id),
  asReview:id=>asReviewForm(id),
  asDownload:id=>asDownload(id)
};
const assuranceTransactions={
  asRiskEdit:asEditRiskSave,asDecide:asDecisionSave,
  asPolicy:f=>asDocumentForm(f.practiceId),
  asWrite:f=>asWriteDocument(f),
  asRecordReview:f=>asRecordReview(f)
};

// Document register. Approval issues a new immutable revision and keeps the
// submitted draft unchanged, including any earlier links to an audit run.
function asDocuments(){
  const p=practice(asState.target),groups=asGroups().filter(g=>!p||g.latest.practiceId===p.id);
  const visible=groups.filter(g=>!asState.docFilter||g[asState.docFilter]);
  const g=visible.find(x=>x.key===asState.doc)||visible[0];
  asState.doc=g?.key||'';
  const filters=[['','All · '+groups.length],['pending','Pending · '+groups.filter(g=>g.pending).length],['due','Due or changed · '+groups.filter(g=>g.due).length]];
  return `<div class="row between"><div class="row">${filters.map(([k,t])=>btn('asFilter',t,k,k===asState.docFilter?'selected':'')).join('')}</div>${p?btn('asDocs','Clear practice · '+p.title,'','link'):''}</div>
    <div class="split"><aside class="register">${visible.map(x=>`<button type="button" data-act="asSelect" data-id="${esc(x.key)}" aria-pressed="${g===x}">
      <span>${esc(x.latest.title)}<small>${x.latest.family?'Policy':'Procedure'} · r${x.latest.revision} · ${esc(paths[practice(x.latest.practiceId).path])}</small></span>
      ${badge(x.state,x.due?'bad':x.pending?'warn':'good')}</button>`).join('')||'<p class="small muted">No titles in this view.</p>'}</aside>
      <article class="panel stack" id="asDetail" tabindex="-1">${g?asDocDetail(g):`<h3>${groups.length?'No matching documents':'Start from an assessed practice'}</h3><p>${groups.length?'Remove the filter to see all titles.':'Generate an editable policy from a practice or draft a procedure from its assessment. Submit each revision for a documented human decision.'}</p><div class="row">${groups.length?btn('asFilter','Clear filter'):btn('asGenerate','Generate policy',p?.id||'')}${p?btn('jump','Open practice',p.id,'link'):''}</div>`}</article>
    </div>`;
}
function asDocDetail(g){
  const d=g.latest,p=practice(d.practiceId),e=asReviewLog(d).at(-1);
  const reviewLabel=!e?'Submit for review':e.action==='Submitted'?(g.state==='Reconsider'?'Resubmit':'Record decision'):e.action==='Changes requested'?'Resubmit':'Record periodic review';
  const log=P.documentReviews.filter(x=>g.docs.some(y=>y.id===x.documentId)).slice().reverse();
  const first=g.docs.find(x=>x.text!==d.text||x.rule!==d.rule||x.title!==d.title)||g.docs[1];
  const hint=e?.action==='Submitted'?'Assigned to '+e.assigned+' · Decision by '+e.next:e?.action==='Changes requested'?'Rework due '+e.next:e?'Effective '+d.effective+' · Review '+e.next:d.status==='Reviewed'?'Existing human review · '+'Effective '+d.effective+'. No approval recorded here.':'Draft awaiting submission';
  return `<div class="row between"><span class="eyebrow">${d.family?'Policy':'Procedure'} · r${d.revision} · ${esc(d.id)}</span>${badge(g.state,g.due?'bad':g.pending?'warn':'good')}</div>
    <div><h2>${esc(d.title)}</h2><p class="small muted">${esc(d.date)} · ${esc(d.author||d.reviewer||'Author unrecorded')} · ${esc(hint)}</p></div>
    ${g.live&&g.live!==d?`<div class="notice">Prior effective issue r${g.live.revision} · ${esc(asDocStatus(g.live))} · Review ${esc(asReviewLog(g.live).at(-1).next)} ${btn('asDownload','Download issue',g.live.id,'link')}</div>`:''}
    ${g.live&&g.live!==d&&['Review due','Reconsider'].includes(asDocStatus(g.live))?btn('asReview','Review effective issue · r'+g.live.revision,g.live.id):''}
    ${g.state==='Reconsider'?'<div class="notice warn">The practice or scope changed. Revisit this revision against current answers before relying on it.</div>':''}
    <div class="row">${btn('asReview',reviewLabel,d.id,'primary')}${btn('asDocEdit','New revision',d.id)}${btn('asDownload','Private text',d.id,'link','down')}</div>
    ${e?`<div class="notice"><b>${esc(e.action)} · ${esc(e.by)}</b><p>${esc(e.note)}</p></div>`:''}
    <div class="as-content">${esc(d.text)}</div>
    <div><b>Acceptance rule</b><p>${esc(d.rule)}</p></div>
    ${btn('jump','Open practice · '+p.title,p.id,'link','assess')}
    <details ${g.docs.length>1?'open':''}><summary>Compare revisions · ${g.docs.length}</summary>
      ${first?`<div class="grid"><div>${select('compareFrom','Earlier issue',first.id,g.docs.slice(1).map(x=>[x.id,'r'+x.revision+' · '+x.date]))}</div><div>${select('compareTo','Later issue',d.id,g.docs.slice(0,-1).map(x=>[x.id,'r'+x.revision+' · '+x.date]))}</div></div>
        <div class="row">${btn('asCompare','Compare',g.key)}<small class="muted">Includes title, body and rule</small></div><div id="asDiff" role="status">${asDiff(first,d)}</div>`:'<p>Create another revision to see changes.</p>'}
    </details>
    <details><summary>Revision archive</summary>${g.docs.map(x=>`<div class="as-log row between"><div><b>r${x.revision} · ${esc(x.date)} · ${esc(x.status)}</b><p class="small">${esc(x.change||x.title)}</p></div>${btn('asDownload','Private text',x.id,'link','down')}</div>`).join('')}</details>
    <details><summary>Human decisions · ${log.length}</summary>${log.map(x=>`<div class="as-log"><b>${esc(x.action)} · ${esc(x.by)} · r${asDocById(P,x.documentId).revision}</b><p>${esc(x.note)}</p><p class="small muted">${esc(x.at)} · Follow up ${esc(x.next)} · Scope r${x.scopeRev} · Practice r${x.practiceRev}</p></div>`).join('')||'<p>No decisions in this register yet.</p>'}</details>
    <p class="small muted">Approval records a human decision. The practice answer, evidence and test outcome are unchanged.</p>`;
}
// A bounded line diff avoids quadratic memory use for large pasted documents.
function asDiff(from,to){
  const lines=d=>[d.title,...d.text.split('\n'),...d.rule.split('\n')];
  const a=lines(from),b=lines(to),head=`<p class="small muted">r${from.revision} → r${to.revision} · ${esc(to.change||'No change note')}</p>`;
  if(from.title===to.title&&from.text===to.text&&from.rule===to.rule)return head+'<p>No text changes. Check review and issue details.</p>';
  if(a.length*b.length>220000)return head+`<div class="grid"><div class="as-content"><b>Earlier</b>\n${esc(a.join('\n'))}</div><div class="as-content"><b>Later</b>\n${esc(b.join('\n'))}</div></div>`;
  const dp=Array.from({length:a.length+1},()=>new Uint32Array(b.length+1));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const result=[];
  for(let i=0,j=0;i<a.length||j<b.length;){
    if(i<a.length&&a[i]===b[j]){i++;j++}
    else if(j>=b.length||(i<a.length&&dp[i+1][j]>=dp[i][j+1])){
      result.push(`<div class="as-removed"><b>Removed · line ${i+1}</b><p>${esc(a[i++]||'[blank line]')}</p></div>`);
    }else result.push(`<div class="as-added"><b>Added · line ${j+1}</b><p>${esc(b[j++]||'[blank line]')}</p></div>`);
  }
  return head+result.join('');
}
function asCompareView(key){
  const g=asGroups().find(x=>x.key===key),a=byId(g.docs,$('[name=compareFrom]').value),b=byId(g.docs,$('[name=compareTo]').value);
  $('#asDiff').innerHTML=a.revision<b.revision?asDiff(a,b):'<p class="warn">Pick an earlier revision on the left and a later revision on the right.</p>';
}
function asChooseSource(id){
  const valid=pOptions().filter(([k])=>practice(k).answer!=='Not applicable');
  if(!valid.length){modal('Generate policy','<p>Reconsider any excluded practices before generating a policy. No applicable practice is in scope.</p>');return}
  modal('Generate policy',form('asPolicy',`<p>Build a private, editable draft from the current owner, commitments, recorded practice and acceptance rule. Confirm decisions before approval.</p>${select('practiceId','Practice',id,valid,'required')}`,'Prepare draft'));
}
function asPolicyText(p){
  const boundary=P.boundaries?.[p.path]?.boundary||P.scope.commitments;
  return `Scope
${P.name} · ${paths[p.path]}
${boundary||'[Confirm scope]'}

Purpose
${p.risk}

Responsibility
${p.owner||'[Assign owner]'} · ${p.frequency||'[Confirm frequency]'}

Method
${p.procedure||'[Confirm steps] '+p.how}

Records
${p.save}

Check
${p.check}

Exceptions
${p.action||'Record exceptions, assign a corrective action and retest before closure.'}${p.due?' Target '+p.due+'.':''}`;
}
function asDocumentForm(practiceId,prior){
  const p=practice(prior?.practiceId||practiceId);
  modal(prior?'Prepare a new revision':'Review policy draft',form('asWrite',`
    <input type="hidden" name="practiceId" value="${esc(p.id)}"><input type="hidden" name="prior" value="${esc(prior?.id||'')}">
    <div class="notice"><b>${esc(p.title)} · ${esc(p.answer)}</b><p>${p.answer==='Yes'?'Verify the wording against current work.':'Document the intended approach and confirm outstanding implementation separately.'} Replace bracketed decisions before approval.</p></div>
    ${field('title','Document title',prior?.title||p.title+' policy','text','required')}
    ${field('author','Author or accountable role',prior?.author||p.owner,'text','required')}
    ${field('text','Body',prior?.text||asPolicyText(p),'area','required style="height:260px"')}
    ${field('rule','Acceptance rule',prior?.rule||p.rule,'area','required')}
    ${field('change','Reason for revision',prior?'':'Initial draft from practice '+p.id+' r'+p.rev,'text','required')}
    <p class="small muted">This creates a new draft. Existing approved issues remain in history. No implementation answer or evidence decision changes.</p>`,'Save draft'));
}
function asWriteDocument(f){
  const previous=asDocById(P,f.prior);
  const d={id:uid(previous&&!previous.family?'PR':'POL'),practiceId:f.practiceId,revision:previous?previous.revision+1:1,
    title:f.title,text:f.text,rule:f.rule,author:f.author,change:f.change,status:'Draft',reviewer:'',effective:'',date:today()};
  if(!previous||previous.family)d.family=previous?.family||uid('FAM');
  const key=d.family?'policies':'procedures';
  asSave({[key]:[...P[key],d]},'Saved draft · '+d.id,null,{doc:asDocKey(d),docFilter:'',target:''});
}
function asReviewForm(id){
  const d=asDocById(P,id),last=asReviewLog(d).at(-1);
  const mode=last&&['Approved','Reaffirmed'].includes(last.action)?'renew':
    last?.action==='Submitted'&&asDecisionCurrent(last,d.practiceId)?'decide':'send';
  const title={renew:'Periodic review',decide:'Review this revision',send:'Submit for human review'}[mode];
  modal(title,form('asRecordReview',`<input type="hidden" name="id" value="${esc(id)}">
    <input type="hidden" name="mode" value="${mode}">
    <div class="notice"><b>${esc(d.title)} · r${d.revision}</b><p>${mode==='send'?'This records a local assignment. No message is sent.':mode==='decide'?'Approval issues a new reviewed copy of this exact text. Earlier drafts remain intact.':'Confirm continued use of this text. If it needs changes, cancel and create a new revision.'}</p></div>
    <details><summary>Read this version</summary><div class="as-content">${esc(d.text)}</div><p>${esc(d.rule)}</p></details>
    ${mode==='decide'?select('action','Review decision','',[['','Choose a decision'],'Approved','Changes requested'],'required'):''}
    ${field('by',mode==='send'?'Submitted by':'Reviewer',mode==='send'?d.author||'':last?.assigned||'','text','required')}
    ${mode==='send'?field('assigned','Assigned reviewer','','text','required'):''}
    ${field('note',mode==='send'?'What should the reviewer check?':'Decision and supporting rationale','','area','required')}
    ${mode==='decide'?field('effective','Effective date for approval',today(),'date'):''}
    ${field('next',mode==='send'?'Review decision due':mode==='decide'?'Next review or rework due':'Next review due','','date','required')}
    ${mode!=='send'?tick('confirmed','I confirm a human reviewed this issue and made this decision.',false,'yes','required'):''}
    <p class="muted small">Names are self-reported and recorded with today’s UTC timestamp. No authenticated signature is created.</p>`,mode==='send'?'Submit revision':'Record review'));
  if(mode==='decide'){
    const sel=$('#modal [name=action]'),eff=$('#modal [name=effective]');
    sel.onchange=()=>{eff.disabled=sel.value!=='Approved';eff.parentElement.hidden=eff.disabled};
    sel.onchange();
  }
}
function asHasPlaceholders(d){
  return /\[(Confirm|Assign|Choose|Set|Decision)\b/i.test(d.title+' '+d.text+' '+d.rule);
}
function asRecordReview(f){
  const s=asDocById(P,f.id),last=asReviewLog(s).at(-1);
  const action=f.mode==='send'?'Submitted':f.mode==='renew'?'Reaffirmed':f.action;
  requirePB(action==='Submitted'||f.confirmed,'A human decision is required.');
  requirePB(f.next>=today(),'Use today or a future review deadline.');
  const patch={}; let d=s;
  if(action==='Approved'){
    requirePB(f.effective&&f.effective>=today()&&f.next>f.effective,'Use today or later for the effective date and schedule a later review.');
    requirePB(!asHasPlaceholders(s),'Resolve bracketed decisions in a new draft before approving.');
    d={...s,id:uid(s.family?'POL':'PR'),revision:s.revision+1,status:'Reviewed',date:today(),reviewer:f.by,effective:f.effective,change:'Approved issue of r'+s.revision};
    const key=s.family?'policies':'procedures';patch[key]=[...P[key],d];
  }
  if(action==='Reaffirmed')requirePB(f.next>today()&&f.next>s.effective,'Set a future review after the effective date.');
  const event={id:uid('REV'),action,at:now(),by:f.by,note:f.note,next:f.next,assigned:f.assigned||last.assigned,
    documentId:d.id,sourceId:s.id,scopeRev:P.scopeRev,practiceRev:practice(d.practiceId).rev};
  patch.documentReviews=[...P.documentReviews,event];
  asSave(patch,action+' · '+d.id,null,{doc:asDocKey(d),docFilter:''});
}
function asDownload(id){
  const d=asDocById(P,id),last=asReviewLog(d).at(-1),g=asGroups().find(x=>x.key===asDocKey(d));
  const successor=P.documentReviews.find(e=>e.action==='Approved'&&e.sourceId===d.id);
  const status=successor?'Issued as '+successor.documentId:asDocStatus(d);
  const current=d===g.live?'Effective issue':d===g.latest?'Latest revision':'Historical revision';
  const text=[P.demo?'FICTIONAL EXAMPLE':'PRIVATE', 'ProofBench '+VERSION+' · Internal readiness material · '+today(),P.name+' · '+P.id,
    paths[practice(d.practiceId).path]+' · '+d.practiceId,'Scope r'+P.scopeRev+' · Content '+P.contentVersion,
    d.title+' · r'+d.revision+' · '+d.id,current+' · '+status,'Issued or drafted '+d.date,
    'Author · '+(d.author||'Unrecorded'),'Effective · '+(d.effective||'Undecided'),successor?'Approved for issue by '+successor.by+' on '+successor.at:last?'Latest decision · '+last.action+' by '+last.by+' on '+last.at+' · Follow up '+last.next:'No decision in this register',
    '',d.text,'','Acceptance rule',d.rule,'','Self-reported names. Approval cannot establish implementation.'].join('\n');
  download((P.demo?'FICTIONAL-':'')+d.id+'.txt',text);toast('Private document download requested.');
}
function asExport(){
  const risk=asState.area==='risks';
  const heading=['handling','project','app_version','content_version','exported','scope_revision','framework','practice','id','title'];
  const base=x=>[P.demo?'FICTIONAL · Internal readiness':'Internal readiness',P.id,VERSION,P.contentVersion,today(),P.scopeRev,paths[practice(x.practiceId).path],x.practiceId,x.id,x.title];
  const rows=risk?[[...heading,'owner','status','inherent','residual','treatment','action','responsible','due','decided_by','decision_date','next_review'],...asRecords().map(r=>{
    const a=r.assessment,d=a?.decisions.at(-1);return [...base(r),r.owner,asRiskState(r),asScore(r,'inherent')||'',asScore(r)||'',a?.strategy,a?.plan,a?.responsible,r.due,d?.reviewer,d?.at,d?.next];
  })]:[[...heading,'type','revision','status','effective_issue','author','reviewer','follow_up'],...asGroups().map(g=>{
    const d=g.latest,e=asReviewLog(d).at(-1);return [...base(d),d.family?'Policy':'Procedure',d.revision,g.state,g.live?.id,d.author,e?.action==='Submitted'?e.assigned:e?.by||d.reviewer,e?.next];
  })];
  download((P.demo?'FICTIONAL-':'')+P.id+(risk?'-risks':'-documents')+'.csv','\ufeff'+csv(rows),'text/csv');
  toast('Private register requested. Includes all in-scope entries.');
}
