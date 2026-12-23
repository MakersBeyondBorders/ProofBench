// Structured exercises. Rule values are data only. Never interpret an imported expression.
const simPractices={
  release:['release','quality-release','isms-release'],
  departure:['departure','isms-departure'],
  restore:['restore','soc-recovery','isms-restore','ot-restore'],
  calibration:['calibration','lab-calibration','aero-calibration']
};
const simExtra={
  release:[],departure:[],
  restore:['restored','integrity'],
  calibration:['instrument','calibrated','expires','suitable'],
  interview:['interviewFor','role','prompt','answer','basis','assessment']
};
const simPrompts={
  routine:'Walk me through the last time you did this. Which dated record ties the work to a decision?',
  change:'What changed since your last review? Show how the current version reached the person doing the work.',
  exception:'Describe the most recent exception. How was it escalated, corrected and checked again?',
  ownership:'Who may authorize an exception? Show one authorization and how the limits of that authority were checked.',
  sample:'How did you establish that your list of events was complete? Reconcile a recent sample to a second source.'
};
const simPrograms={
  release:{testMinutes:[0,10080,'Minimum test lead (minutes)'],approvalMinutes:[0,10080,'Minimum approval lead (minutes)']},
  departure:{hours:[24,720,'Access removal deadline (hours)']},
  restore:{minutes:[240,43200,'Recovery deadline (minutes)']},
  calibration:{days:[0,3650,'Minimum days left on certificate']}
};
const simHelp={
  release:'Testing and approval must precede deployment. Zero minutes still requires an earlier instant. The reviewer must differ from the author.',
  departure:'The deadline includes the final instant. All three systems are assumed assigned. A screenshot today cannot establish an earlier removal time.',
  restore:'Measure elapsed time from an interruption to a usable restoration. Check the recovered data separately against the original.',
  calibration:'Compare the measurement date in UTC to the inclusive calibration window. Confirm instrument suitability separately against the original certificate.',
  interview:'Ask the selected practice owner to explain a real event. Inspect a dated source before recording your judgment. Names and answers stay private.'
};
const simMethods={spread:'Spread across the ordered list',recent:'Most recent first',exceptions:'Prior exceptions and evidence gaps first'};
function initSimulator(q) { q.simulator={policies:[],samples:[]};return q; }
function resetSimulator() { /* This module keeps its state in the project and rhState. */ }
function seedSimulator(q) {
  if(!q.demo)return;
  if(!q.simulator)initSimulator(q);
  if(q.events.some(e=>e.type==='release'&&rhInside(q,e))) {
    const plan=simDraft(q,'release','spread',2,false);
    q.simulator.samples.push({...plan,id:uid('SAMPLE'),date:now(),scopeRev:q.scopeRev,rationale:'Fictional comparison of an exception and a later deployment.'});
  }
}
function simKinds(q) {
  return Object.keys(rhKinds).filter(type=>type==='interview'||q.practices.some(p=>selectedPractice(q,p)&&rhMatch(type,p.id)));
}
function simVisible(q,e){
  return e.type==='interview'?q.practices.some(p=>p.id===e.interviewFor&&selectedPractice(q,p)):simKinds(q).includes(e.type);
}
function simLatest(q,type){return q.simulator?.policies.filter(p=>p.type===type).at(-1)||null}
function simRuleLabel(run){
  if(run.event.type==='interview')return 'Reviewer judgment';
  return run.policyId?'Local rule revision '+run.policyRevision:'Illustrative rules';
}
function simPolicyHint(type,p){
  if(type==='interview')return simHelp.interview;
  const label=p?'Local rule revision '+p.revision:'Illustrative rules · fictional exercise';
  return `<strong>${label}</strong> · ${simHelp[type]}${p?`<p>Private source · ${esc(p.reference)}</p>`:''}`;
}
function simEventValid(e){
  rhStrings(e,simExtra[e.type]);
  if(e.type==='restore'){
    rhRequire(!e.restored||Number.isFinite(rhTime(e.restored)),'Enter a recovery timestamp with Z or a UTC offset.');
    rhRequire(['Yes','No','Unknown'].includes(e.integrity),'Check the recovered data answer.');
  }else if(e.type==='calibration'){
    rhRequire(validDate(e.calibrated)&&validDate(e.expires)&&(!e.calibrated||!e.expires||e.calibrated<=e.expires),'Check the calibration dates.');
    rhRequire(['Yes','No','Unknown'].includes(e.suitable),'Check the instrument suitability answer.');
  }else if(e.type==='interview'){
    rhRequire(rhValidId(e.interviewFor)&&Object.hasOwn(simPrompts,e.prompt)&&['Supported','Contradicted','Unclear'].includes(e.assessment),'Check the selected practice, interview question and assessment.');
    if(e.assessment!=='Unclear')rhRequire(e.answer.trim()&&e.basis.trim()&&e.role.trim(),'Record the role, response and basis for your assessment. Leave the answer unclear if evidence is missing.');
  }
}
function simValidatePolicy(p){
  rhStrings(p,['id','type','at','reference','reviewer']);
  rhRequire(Object.hasOwn(simPrograms,p.type)&&Number.isFinite(rhTime(p.at))&&p.reference.trim()&&p.reviewer.trim(),'Enter a policy reference and the reviewer label.');
  for(const [k,[,max]] of Object.entries(simPrograms[p.type])){
    rhRequire(Number.isSafeInteger(p[k])&&p[k]>=(['hours','minutes'].includes(k)?1:0)&&p[k]<=max,'Check the permitted rule limits.');
  }
}
function validateSimulator(q){
  const data=q.simulator;
  rhRequire(data&&Array.isArray(data.policies)&&Array.isArray(data.samples)&&data.policies.length<=2000&&data.samples.length<=2000,'Missing or oversized simulator data.');
  const events=new Map(q.events.map(e=>[e.id,e])), ids=new Set(), versions=new Map();
  for(const e of q.events)if(e.type==='interview')rhRequire(q.practices.some(p=>p.id===e.interviewFor),'An interview has a broken practice link.');
  for(const x of [...data.policies,...data.samples]){
    rhRequire(rhValidId(x.id)&&!ids.has(x.id),'Duplicate or invalid simulator ID.');ids.add(x.id);
  }
  for(const p of data.policies){
    simValidatePolicy(p);
    versions.set(p.type,(versions.get(p.type)||0)+1);
    rhRequire(p.revision===versions.get(p.type),'Invalid rule revision sequence.');
  }
  for(const s of data.samples){
    rhStrings(s,['type','date','rationale','method','start','end']);
    rhRequire(Object.hasOwn(rhKinds,s.type)&&Object.hasOwn(simMethods,s.method)&&Number.isFinite(rhTime(s.date))&&s.rationale.trim(),'Check the sample method, date and purpose.');
    rhRequire(validDate(s.start)&&validDate(s.end)&&(!s.start||!s.end||s.start<=s.end)&&typeof s.onlyNew==='boolean'&&Number.isSafeInteger(s.scopeRev)&&s.scopeRev>0&&s.scopeRev<=q.scopeRev,'Check sample boundaries.');
    rhRequire(Number.isSafeInteger(s.population)&&s.population>=1&&s.population<=q.events.length&&Number.isSafeInteger(s.eligible)&&s.eligible<=s.population&&Array.isArray(s.rows)&&s.rows.length>=1&&s.rows.length<=Math.min(500,s.eligible),'Invalid sample counts.');
    const used=new Set();
    for(const r of s.rows){
      rhRequire(events.get(r.id)?.type===s.type&&!used.has(r.id)&&rhInside({scope:s},{at:r.at}),'Broken, duplicate or out-of-window sample entry.');
      used.add(r.id);
    }
  }
}
// Results are deliberately free of user-entered labels, text and repository references.
function simEvaluate(e,policy){
  const checks=[];
  const source=policy?'Local policy · r'+policy.revision:e.type==='interview'?'Mock interview · self-reported':'Fictional company policy';
  const add=(key,rule,ok,detail)=>checks.push({key,rule,source,status:ok===null?'Insufficient evidence':ok?'Met':'Exception',detail});
  const at=rhTime(e.at);
  function manual(key,title,value){
    const result=value==='Yes'?true:value==='No'?false:null;
    add(key,title,result,result===null?'Inspect the original and record a decision.':result?'Confirmed by the reviewer.':'The reviewer reported a discrepancy.');
  }
  if(e.type==='release'){
    const original=rhEvaluate(e);
    for(const [key,minutes,stamp,label] of [['tested',policy.testMinutes,e.tested,'Passing test'],['approved',policy.approvalMinutes,e.approved,'Approval']]){
      const first=original.find(t=>t.key===key);
      const rule=label+(minutes?' at least '+minutes+' min before deployment':' strictly before deployment');
      const delta=at-rhTime(stamp,e.at);
      const short=first.status==='Met'&&delta<minutes*60000;
      add(key,rule,first.status==='Insufficient evidence'?null:first.status==='Met'&&!short,first.detail+(short?' · lead short by '+rhSpan(minutes*60000-delta):''));
    }
    checks.push({...original[2],source});
  }else if(e.type==='departure'){
    for(const [key,label] of [['idp','Identity provider'],['repo','Repository'],['vpn','VPN']]){
      const delta=rhTime(e[key])-at,limit=policy.hours*3600000;
      const ok=!Number.isFinite(delta)||delta<0?null:delta<=limit;
      add(key,label+' removed within '+policy.hours+' h',ok,ok===null?'Confirm the historical removal time and chronology.':rhSpan(delta)+' after departure'+(ok?' · on time':' · '+rhSpan(delta-limit)+' late'));
    }
  }else if(e.type==='restore'){
    const minutes=policy?.minutes??simPrograms.restore.minutes[0], duration=rhTime(e.restored)-at;
    const valid=Number.isFinite(duration)&&duration>=0;
    add('recovery','Usable restoration within '+minutes+' min',valid?duration<=minutes*60000:null,valid?rhSpan(duration)+' elapsed'+(duration>minutes*60000?' · '+rhSpan(duration-minutes*60000)+' late':''):'Confirm both timestamps and their order.');
    manual('integrity','Recovered data reconciled with source',e.integrity);
  }else if(e.type==='calibration'){
    const days=policy?.days??simPrograms.calibration.days[0],day=rhDay(e.at);
    const left=(Date.parse(e.expires)-Date.parse(day))/86400000;
    const valid=!!e.instrument.trim()&&!!day&&e.calibrated&&e.expires&&e.calibrated<=e.expires;
    const label='In calibration on test date'+(days?' with ≥ '+days+' days remaining':'');
    add('window',label,valid?day>=e.calibrated&&left>=days:null,!valid?'Check instrument identity, test date and certificate dates.':day<e.calibrated?'Test predates calibration.':left<0?'Certificate expired '+(-left)+' day(s) before test.':left+' day(s) remaining on the test date.');
    manual('suitable','Instrument suitable for the measurement',e.suitable);
  }else if(e.type==='interview'){
    const answer=!!e.role.trim()&&!!e.answer.trim()&&!!e.basis.trim()&&Number.isFinite(at);
    const result=answer&&e.assessment!=='Unclear'?e.assessment==='Supported':null;
    add('testimony','Explanation corroborated by a dated record',result,result===null?'Obtain a dated example and document the review.':result?'The reviewer reported corroborating evidence.':'The reviewer reported a contradiction.');
  }
  return checks;
}
function simDefaults(type){
  const row=Object.fromEntries(simExtra[type].map(k=>[k,'']));
  if(type==='restore')row.integrity='Unknown';
  if(type==='calibration')row.suitable='Unknown';
  if(type==='interview'){row.prompt='routine';row.assessment='Unclear'}
  return row;
}
// Draw a reproducible subset. Saving a selection never turns it into a completed test.
function simDraft(q,type,method,size,onlyNew){
  const byDate=(a,b)=>rhTime(a.at)-rhTime(b.at)||(a.id<b.id?-1:a.id>b.id?1:0);
  const population=q.events.filter(e=>e.type===type&&simVisible(q,e)&&rhInside(q,e)).sort(byDate);
  const tested=new Set(q.runs.filter(r=>r.event.type===type&&rhCurrent(q,r)).map(r=>r.event.id));
  const flagged=new Set(q.runs.filter(r=>r.event.type===type&&q.practices.some(p=>p.id===r.practiceId&&selectedPractice(q,p))&&r.results.some(x=>x.status!=='Met')).map(r=>r.event.id));
  const pool=population.filter(e=>!onlyNew||!tested.has(e.id));
  const n=Math.min(size,pool.length);
  let rows=[];
  if(method==='spread'){
    // One point at the center of each equally sized block of the ordered list.
    rows=Array.from({length:n},(_,i)=>pool[Math.floor((i+.5)*pool.length/n)]);
  }else{
    pool.reverse();
    if(method==='exceptions')pool.sort((a,b)=>Number(flagged.has(b.id))-Number(flagged.has(a.id)));
    rows=pool.slice(0,n);
  }
  return {type,method,onlyNew,...rhWindow(q),population:population.length,eligible:pool.length,rows:rows.map(e=>({id:e.id,at:e.at}))};
}


// Simulator-specific controls. All dates are explicit UTC instants except certificate dates.
function simScenarioPicker(){
  const pick={release:'Compare test and approval records to deployment.',departure:'Check individual account removal times against departure.',restore:'Measure recovery time and verify data integrity.',calibration:'Trace a measurement to an instrument and certificate.',interview:'Ask an owner for an example and corroborate the response.'};
  modal('Choose an exercise',`<div class="stack">${simKinds(P).map(type=>rhBtn('new',`<span><strong>${rhKinds[type]}</strong><small class="muted">${pick[type]}</small></span>`,type,'sim-pick')).join('')}</div>`);
}
function simRulePanel(){
  const kinds=simKinds(P).filter(k=>k!=='interview');
  if(!kinds.length)return '<p>Interviews use reviewer judgment.</p>';
  const type=kinds.includes(rhState.id)?rhState.id:kinds[0];
  const policies=P.simulator.policies.filter(v=>v.type===type).reverse(),last=policies[0];
  const controls=Object.entries(simPrograms[type]).map(([k,[initial,upper,title]])=>rhInput(k,title,last?.[k]??initial,'number',`min="${['hours','minutes'].includes(k)?1:0}" max="${upper}" step="1" required`)).join('');
  const list=policies.map(r=>`<article class="sim-card"><strong>r${r.revision} · ${esc(r.reference)}</strong>
    <p class="small muted">${esc(r.reviewer)} · ${esc(r.at)}</p>
    ${Object.entries(simPrograms[type]).map(([k,[,,label]])=>`<p>${label} · ${r[k]}</p>`).join('')}</article>`).join('');
  return `<div class="row">${kinds.map(k=>rhBtn('rules',rhKinds[k],k,k===type?'selected':'')).join('')}</div>
    <div class="grid"><form id="sim-policy" class="panel stack guard">
      <h3>${rhKinds[type]}</h3><p>${simHelp[type]}</p>
      <input type="hidden" name="type" value="${type}">
      ${controls}
      ${rhInput('reference','Policy or buyer reference (private)','','text','required')}
      ${rhInput('reviewer','Reviewed by (self-reported)','','text','required')}
      <p class="notice small">A saved rule applies to all new ${rhKinds[type].toLowerCase()} runs in this project, even for earlier events. Compare dates and requirements yourself. Older results stay in history and leave current sample counts.</p>
      <div class="bad" role="alert" id="sim-error"></div>
      <div><button type="submit" class="primary">Save rule revision ${policies.length+1}</button></div>
    </form>
    <aside class="panel stack"><h3>Rule history</h3>${last?`<p>Revision ${last.revision} is active. To reuse earlier settings, record a new revision.</p>`:'<p>The illustrative rule is active. Confirm values against your company’s procedure before changing them.</p>'}
    ${list}<div class="sim-card"><strong>Illustrative defaults</strong>${Object.values(simPrograms[type]).map(([value,,label])=>`<p>${label} · ${value}</p>`).join('')}</div>
    <p class="small muted">Changing a rule flags prior samples and evidence uses for the linked practices. Review the practice and approved procedure separately. Each run records the revision actually used.</p></aside></div>`;
}
function simSavePolicy(form){
  const f=Object.fromEntries(new FormData(form));safeValue(f);
  rhRequire(simKinds(P).includes(f.type)&&Object.hasOwn(simPrograms,f.type),'Select an available exercise.');
  const p={id:uid('RULE'),type:f.type,reference:f.reference.trim(),reviewer:f.reviewer.trim(),at:now(),revision:(simLatest(P,f.type)?.revision||0)+1};
  for(const key of Object.keys(simPrograms[f.type]))p[key]=f[key]?Number(f[key]):NaN;
  simValidatePolicy(p);
  const simulator={...P.simulator,policies:[...P.simulator.policies,p]};
  validateSimulator({...P,simulator});
  P.simulator=simulator;rhSelect('rules',p.type);formDirty=false;
  commit('Applied '+rhKinds[p.type]+' rule revision '+p.revision);toast('Rule saved. Review earlier samples and evidence uses.');
}
function simRows(list,saved=false){
  return list.map(r=>{
    const e=byId(P.events,r.id);
    const current=P.runs.filter(x=>x.event.id===r.id&&rhInside(P,x.event)&&rhCurrent(P,x)).at(-1);
    const changed=e.at!==r.at;
    return `<div class="sim-sample"><div><strong>${esc(e.name)}</strong><div class="small muted">${esc(r.id)} · ${esc(r.at)}</div>
    ${changed?'<small class="warn">Timestamp changed since selection</small>':''}</div>
    ${saved?rhBtn(current?'runs':'events',current?'Review run':'Test event',current?.id||r.id):`<small>${current?'Current run':'Untested'}</small>`}</div>`;
  }).join('');
}
function simSampleDraft(form){
  const f=Object.fromEntries(new FormData(form));safeValue(f);
  const n=Number(f.count);
  rhRequire(Number.isSafeInteger(n)&&n>0&&n<=500,'Choose a sample size from 1 through 500.');
  rhRequire(simKinds(P).includes(f.type)&&Object.hasOwn(simMethods,f.method),'Choose a valid exercise and selection method.');
  return {...simDraft(P,f.type,f.method,n,!!f.onlyNew),rationale:f.rationale.trim()};
}
function simPreviewHTML(sample){
  return `<p><b>${sample.rows.length} selected</b> · ${sample.eligible} eligible · ${sample.population} in window</p>
      ${sample.rows.length?`<div class="sim-list">${simRows(sample.rows)}</div>`:`<p class="warn">${sample.population?'All eligible events already have a current run.':'No events in the selected window. Check your population and dates.'}</p>`}
      <p class="small muted">${sample.method==='spread'?'One entry from the middle of each equal segment of the ordered list.':sample.method==='recent'?'Latest timestamps first.':'Events with any prior gap or exception first, then newest first.'} Selection is limited to the available rows.</p>`;
}
function simShowPreview(){
  const form=document.getElementById('sim-sample');if(!form)return;
  const preview=form.querySelector('.sim-preview');
  try{preview.innerHTML=simPreviewHTML(simSampleDraft(form))}catch(err){preview.textContent=err.message}
}
function simSamplePanel(){
  const types=simKinds(P),plans=P.simulator.samples.filter(s=>types.includes(s.type)&&s.rows.every(r=>simVisible(P,byId(P.events,r.id)))).reverse();
  const chosen=types.find(k=>k===rhState.id)||types.find(t=>P.events.some(e=>e.type===t))||types[0];
  const window=rhWindow(P);
  return `<div class="grid">
    <form id="sim-sample" class="panel guard stack">
      <h3>Select a sample</h3>
      <p>UTC window · ${esc(window.start||'Open')} to ${esc(window.end||'open')}. Undated and out-of-period events are excluded.</p>
      <div class="grid">
        <label>Exercise<select name="type">${rhOptions(types.map(t=>[t,rhKinds[t]]),chosen)}</select></label>
        ${rhInput('count','Requested count',3,'number','min="1" max="500" step="1" required')}
      </div>
      <label>Method<select name="method">${rhOptions(Object.entries(simMethods))}</select></label>
      <label class="row"><input name="onlyNew" type="checkbox">Only events without current runs</label>
      <div class="sim-preview stack notice" aria-live="polite">${simPreviewHTML(simDraft(P,chosen,'spread',3,false))}</div>
      ${rhInput('rationale','Purpose and limitations (private)','','text','required placeholder="Why these events? What is outside the sample?"')}
      <div class="bad" id="sim-error" role="alert"></div><div><button type="submit" class="primary">Save selection</button></div>
      <small>Saving a selection does not test events. These methods are deterministic planning aids and provide no statistical assurance.</small>
    </form>
    <aside class="panel stack"><h3>Saved samples</h3>
      ${plans.length?plans.map((s,i)=>{
        const tested=s.rows.filter(row=>P.runs.some(run=>run.event.id===row.id&&rhInside(P,run.event)&&rhCurrent(P,run))).length;
        return `<details ${i?'':'open'}><summary>${rhKinds[s.type]} · ${tested}/${s.rows.length} with current runs</summary>
        <div class="stack"><p>${esc(s.rationale)}</p>
        <small>${esc(s.id)} · ${esc(s.date)} · Scope r${s.scopeRev}<br>${simMethods[s.method]} · ${s.eligible} eligible of ${s.population} · ${s.onlyNew?'Untested only':'All in window'}<br>${esc(s.start||'Open')} to ${esc(s.end||'open')}</small>
        ${s.scopeRev!==P.scopeRev?'<p class="warn">Earlier scope. Reconsider this selection before relying on it.</p>':''}
        <div class="sim-list">${simRows(s.rows,true)}</div></div></details>`;
      }).join(''):'<p>Save a selection from your event list. Return here to open each selected event and track progress.</p>'}
      <small class="muted">Verify the population against its source. Deliberately selected events cannot establish untested outcomes. Sample entries retain the dates used for selection.</small></aside>
    </div>`;
}
function simSaveSample(form){
  const count=form.elements.count.value;
  const plan={...simSampleDraft(form),id:uid('SAMPLE'),scopeRev:P.scopeRev,date:now()};
  rhRequire(plan.rows.length,'No eligible events. Review the window and selection filters.');
  const simulator={...P.simulator,samples:[...P.simulator.samples,plan]};
  validateSimulator({...P,simulator});P.simulator=simulator;formDirty=false;
  rhSelect('samples',plan.type);commit('Saved a sample of '+plan.rows.length+' events · '+plan.id);
  const controls=document.getElementById('sim-sample').elements;
  controls.method.value=plan.method;controls.count.value=count;controls.onlyNew.checked=plan.onlyNew;
  simShowPreview();toast('Selection saved. Review each event under Saved samples.');
}
function simExerciseFields(e){
  const ts=(key,label)=>rhInput(key,label,e[key],'text','placeholder="2026-05-12T10:42Z" spellcheck="false"');
  const yn=(key,label)=>`<label>${label}<select name="${key}">${rhOptions(['Unknown','Yes','No'].map(k=>[k,k]),e[key])}</select></label>`;
  if(e.type==='restore')return ts('restored','Service restored')+yn('integrity','Data matched a trusted source?');
  if(e.type==='calibration')return rhInput('instrument','Instrument ID',e.instrument)+rhInput('calibrated','Calibrated on',e.calibrated,'date')+rhInput('expires','Last valid date',e.expires,'date')+yn('suitable','Range and uncertainty suitable?');
  return `${rhInput('role','Interviewee role (private)',e.role)}
    <label>Prompt<select name="prompt">${rhOptions([['routine','Routine work'],['change','Change'],['exception','Exception'],['ownership','Authorization'],['sample','Sampling']],e.prompt)}</select></label>
    <div id="sim-question" class="notice full">${esc(simPrompts[e.prompt])}</div>
    <label class="full">Response (private)<textarea maxlength="5000" name="answer" rows="3">${esc(e.answer)}</textarea></label>
    <label class="full">How did you corroborate or challenge this account? (private)<textarea maxlength="5000" name="basis" rows="3">${esc(e.basis)}</textarea></label>
    <label class="full">Reviewer assessment<select name="assessment">${rhOptions([['Unclear','Insufficient evidence'],['Supported','Supported by the original record'],['Contradicted','Contradicted by the original record']],e.assessment)}</select></label>`;
}
function simPrivateFields(event){
  if(event.type==='interview')return `<p>${esc(event.role)} · ${esc(simPrompts[event.prompt])}</p><p class="rh-copy">${esc(event.answer)}</p><p class="rh-copy">${esc(event.basis)}</p>`;
  if(event.type==='calibration')return `<p>${esc(event.instrument)} · ${esc(event.calibrated||'Unknown')} to ${esc(event.expires||'unknown')} · Suitability ${esc(event.suitable)}</p>`;
  if(event.type==='restore')return `<p>Integrity check · ${esc(event.integrity)}</p>`;
  return '';
}
if(typeof document!=='undefined'){
  document.addEventListener('input',e=>{
    if(e.target.closest('#sim-sample')&&e.target.name!=='rationale')simShowPreview();
    if(e.target.closest('#rh-event')&&e.target.name==='prompt')document.getElementById('sim-question').textContent=simPrompts[e.target.value];
  });
  document.addEventListener('submit',e=>{
    const action=e.target.id==='sim-sample'?simSaveSample:e.target.id==='sim-policy'?simSavePolicy:null;
    if(!action)return;
    e.preventDefault();
    try{action(e.target)}catch(err){document.getElementById('sim-error').textContent=err.message}
  });
}

