// Rehearsal engine. Dates are compared as instants. Never depend on the host time zone.
const rhFields = ['id','type','name','at','tested','passed','approved','author','approver','idp','repo','vpn','ref'];
const rhKinds = {release:'Release approval',departure:'Contractor departure',restore:'Service restoration',calibration:'Instrument calibration',interview:'Mock interview'};
const rhChecks = {
  tested:['Passing test before deployment','Buyer term · TEST-01'],
  approved:['Approval before production','Company policy · REL-01'],
  separate:['Reviewer independent of author','Company policy · REL-02'],
  idp:['Identity provider removed within 24 hours','Company policy · EXIT-01'],
  repo:['Repository removed within 24 hours','Company policy · EXIT-01'],
  vpn:['VPN removed within 24 hours','Company policy · EXIT-01']
};
function rhTime(value, anchor='') {
  if (typeof value !== 'string') return NaN;
  let stamp=value.trim();
  if (/^\d\d:\d\d(?::\d\d)?$/.test(stamp) && Number.isFinite(rhTime(anchor))) {
    stamp=new Date(rhTime(anchor)).toISOString().slice(0,10)+'T'+stamp+'Z';
  }
  const pieces=/^(\d{4}-\d\d-\d\d)[T ]([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/i.exec(stamp);
  if (!pieces || pieces[3]==='-00:00') return NaN;
  const date=Date.parse(pieces[1]+'T00:00Z');
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0,10)!==pieces[1]) return NaN;
  return Date.parse(stamp.replace(/[ t]/,'T').toUpperCase());
}
function rhDay(stamp) {
  const t=rhTime(stamp);
  return Number.isFinite(t) ? new Date(t).toISOString().slice(0,10) : '';
}
function rhSpan(ms) {
  const seconds=Math.abs(ms)/1000;
  let n=seconds, unit='second';
  if (seconds>=3600 && seconds%3600===0) { n=seconds/3600; unit='hour'; }
  else if (seconds>=60 && seconds%60===0) { n=seconds/60; unit='minute'; }
  return n+' '+unit+(n===1?'':'s');
}
function rhEvaluate(row,policy=null) {
  if(policy||!['release','departure'].includes(row.type))return simEvaluate(row,policy);
  const results=[];
  const add=(key,ok,detail)=>{
    const [rule,source]=rhChecks[key];
    results.push({key,rule,source,status:ok===null?'Insufficient evidence':ok?'Met':'Exception',detail});
  };
  const at=rhTime(row.at);
  const missing='Check the event timestamp and obtain a dated record.';
  if (row.type==='release') {
    const testDelta=at-rhTime(row.tested,row.at);
    const approvalDelta=at-rhTime(row.approved,row.at);
    const timing=delta=>delta===0?'Same instant as deployment. Strictly earlier required.':
      rhSpan(delta)+(delta>0?' before deployment':' late');
    if (row.passed==='Fail') add('tested',false,'The recorded test failed. Find a passing run for this build.');
    else if (row.passed!=='Pass' || !Number.isFinite(testDelta)) add('tested',null,'A passing result and both timestamps are needed.');
    else add('tested',testDelta>0,timing(testDelta));
    if (!Number.isFinite(approvalDelta)) add('approved',null,'Approval timing is unknown. '+missing);
    else add('approved',approvalDelta>0,timing(approvalDelta));
    const normalize=value=>(value||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
    const author=normalize(row.author), approver=normalize(row.approver);
    if (!author || !approver) add('separate',null,'Identify both people before checking independence.');
    else add('separate',author!==approver,author===approver?'The author also approved this release.':'Distinct labels. Confirm identities independently.');
  } else if (row.type==='departure') {
    for (const key of ['idp','repo','vpn']) {
      const delta=rhTime(row[key])-at;
      const limit=86400000;
      if (!Number.isFinite(delta)) add(key,null,'Historical removal time unavailable. '+missing);
      else if (delta<0) add(key,null,'Removal predates departure. Verify the assignment and chronology.');
      else add(key,delta<=limit,rhSpan(delta)+' after departure'+(delta>limit?' · '+rhSpan(delta-limit)+' late':' · on time'));
    }
  } else throw Error('Unknown event type.');
  return results;
}

// Only dated events within the chosen UTC window are counted as the population.
function rhWindow(p) {
  const s=p.scope;
  if (s.type==='Type I') return {start:'',end:s.asOf||''};
  return {start:s.start||'',end:s.end||''};
}
function rhInside(p,event) {
  const {start,end}=rhWindow(p), date=rhDay(event.at);
  return !!date && (!start || date>=start) && (!end || date<=end);
}
function rhSame(a,b) {
  return !!a && !!b && [...rhFields,...simExtra[a.type]].every(k=>a[k]===b[k]);
}
function rhCurrent(p,run) {
  return (simLatest(p,run.event.type)?.id||'')===(run.policyId||'') && run.scopeRev===p.scopeRev && p.practices.some(x=>x.id===run.practiceId && selectedPractice(p,x) && x.rev===run.practiceRev) &&
    (!run.evidenceId || p.evidence.some(ev=>ev.id===run.evidenceId && ev.rev===run.evidenceRev && !isExpired(ev))) &&
    rhSame(p.events.find(ev=>ev.id===run.event.id),run.event);
}
function rhCoverage(p,type) {
  const records=p.events.filter(e=>e.type===type&&simVisible(p,e));
  const dated=records.filter(e=>!!rhDay(e.at));
  const population=dated.filter(e=>rhInside(p,e));
  const runs=p.runs.filter(r=>r.event.type===type && rhInside(p,r.event) && rhCurrent(p,r));
  const selected=new Set(runs.map(r=>r.event.id)).size;
  const days=runs.map(r=>rhDay(r.event.at)).sort();
  const gaps=population.length-selected;
  const {start,end}=rhWindow(p);
  const notes=[];
  if (p.scope.type==='Type I') notes.push('Events through the as-of date provide context only.');
  else if (!start || !end) notes.push('The review window is incomplete.');
  if (!population.length) notes.push('No eligible events. Were there none, or is the register incomplete?');
  else if (gaps) notes.push('Review the unsampled events and the dates between samples.');
  if (start && end && start<=end && days.length) {
    const day=86400000, unique=[...new Set(days)], first=Date.parse(start), last=Date.parse(end);
    let cursor=first, longest=0, left=first;
    for (const t of [...unique.map(date=>Date.parse(date)),last+day]) {
      if (t-cursor>longest) { longest=t-cursor; left=cursor; }
      cursor=t+day;
    }
    if (longest>0) {
      const iso=t=>new Date(t).toISOString().slice(0,10);
      notes.push('Sample dates cover '+unique.length+' of '+((last-first)/day+1)+' calendar days. Longest span without a sample — '+
        iso(left)+(longest>day?' to '+iso(left+longest-day):'')+'. Check expected activity before interpreting gaps.');
    }
  }
  if (runs.some(r=>r.results.some(k=>k.status==='Insufficient evidence'))) notes.push('Some selected records lack evidence.');
  notes.push('Population reflects local entries only. Count current samples once per event. A sample cannot establish performance across a period.');
  return {population:population.length,selected,first:days[0]||'',last:days.at(-1)||'',outside:dated.length-population.length,
    undated:records.length-dated.length,gaps,limitation:notes.join(' ')};
}
function rhValidId(id) { return validId(id); }
function rhRequire(test,reason) { if (!test) throw Error(reason); }
function rhStrings(record,keys) {
  rhRequire(record && keys.every(k=>typeof record[k]==='string' && record[k].length<=30000 && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(record[k])), 'Invalid or missing rehearsal fields.');
}
function rhValidateEvent(e) {
  rhStrings(e,rhFields);
  rhRequire(rhValidId(e.id),'Use an event ID starting with a letter or digit. Up to 80 letters, numbers, hyphens and underscores are allowed.');
  rhRequire(Object.hasOwn(rhKinds,e.type),'Choose an exercise.');
  rhRequire(e.name.trim(),'Give this event a name.');
  rhRequire(['Pass','Fail','Unknown',''].includes(e.passed),'Use Pass, Fail or Unknown for the test result.');
  simEventValid(e);
  const unrelated=e.type==='release'?['idp','repo','vpn']:['tested','approved','approver','author','passed',...(e.type==='departure'?[]:['idp','repo','vpn'])];
  rhRequire(!unrelated.some(k=>e[k]),'Remove fields belonging to the other event type.');
  for (const key of ['at','tested','approved','idp','repo','vpn']) {
    if (!e[key]) continue;
    const anchor=['tested','approved'].includes(key)?e.at:'';
    rhRequire(Number.isFinite(rhTime(e[key],anchor)), 'Check '+key+'. Use a real ISO date and time with Z or a UTC offset. Leave missing times blank.');
  }
}
function rhMatch(type,practiceId) {
  return type==='interview'||!!simPractices[type]?.includes(practiceId);
}
function rhCanClose(p,f) {
  const original=p.runs.find(r=>r.id===f.runId);
  return p.runs.some(r=>r.retestId===f.id && r.event.id!==original.event.id &&
    rhTime(r.event.at)>rhTime(original.event.at) && r.results.some(x=>x.key===f.key && x.status==='Met'));
}
function rhLatestSupports(p,f) {
  const latest=p.runs.filter(r=>r.retestId===f.id).at(-1);
  return !!latest&&rhCurrent(p,latest)&&latest.results.some(x=>x.key===f.key&&x.status==='Met');
}
function validateRehearse(p) {
  const ids=new Set();
  for (const items of [p.events,p.runs,p.findings]) {
    rhRequire(Array.isArray(items),'Rehearsal list missing.');
    for (const item of items) {
      rhRequire(item && rhValidId(item.id) && !ids.has(item.id),'Invalid or duplicate rehearsal ID.');
      ids.add(item.id);
    }
  }
  p.events.forEach(rhValidateEvent);
  const events=new Map(p.events.map(e=>[e.id,e])), practices=new Set(p.practices.map(a=>a.id));
  const runs=new Map(), findings=new Map(p.findings.map(f=>[f.id,f]));
  const pending=new Set();
  for (const run of p.runs) {
    rhStrings(run,['practiceId','procedureId','evidenceId','reviewer','notes','at','retestId']);
    rhValidateEvent(run.event);
    const event=events.get(run.event.id);
    rhRequire(event && event.type===run.event.type && Number.isFinite(rhTime(run.at)) && run.reviewer.trim(),'Check the saved event, reviewer and completion time.');
    rhRequire(practices.has(run.practiceId) && rhMatch(event.type,run.practiceId),'Run has an unknown practice.');
    rhRequire(Number.isInteger(run.practiceRev) && run.practiceRev>=1 && run.practiceRev<=p.practices.find(pr=>pr.id===run.practiceId).rev,'Check practice revision.');
    rhRequire(!run.procedureId || p.procedures.some(proc=>proc.id===run.procedureId && proc.practiceId===run.practiceId),'Run has a broken procedure link.');
    rhRequire(Number.isInteger(run.scopeRev) && run.scopeRev>=1 && run.scopeRev<=p.scopeRev,'Invalid scope revision.');
    rhRequire(Number.isInteger(run.evidenceRev) && (run.evidenceId ?
      p.evidence.some(ev=>ev.id===run.evidenceId && run.evidenceRev>=1 && run.evidenceRev<=ev.rev):
      run.evidenceRev===0 && run.event.ref.trim()),'A run needs a valid evidence link or source reference.');
    if(run.event.type==='interview')rhRequire(run.event.interviewFor===run.practiceId&&event.interviewFor===run.practiceId,'An interview changed practices.');
    const policy=run.policyId?byId(p.simulator.policies,run.policyId):null;
    rhRequire(run.policyId?policy&&policy.type===run.event.type&&policy.revision===run.policyRevision:!run.policyRevision,'Invalid rule revision link.');
    const expected=rhEvaluate(run.event,policy);
    rhRequire(Array.isArray(run.results) && run.results.length===expected.length &&
      expected.every((row,i)=>Object.keys(row).every(k=>run.results[i]?.[k]===row[k])),'A saved result disagrees with the event. Restore the original backup.');
    if (run.retestId) {
      const f=findings.get(run.retestId), original=runs.get(f?.runId);
      rhRequire(original && original.practiceId===run.practiceId && original.event.type===run.event.type && original.event.id!==run.event.id &&
        rhTime(original.event.at)<rhTime(run.event.at),'Follow-up must link to a prior finding and use a different, later event.');
    }
    runs.set(run.id,run);
    for (const check of expected) if (check.status!=='Met') pending.add(run.id+'/'+check.key);
  }
  for (const f of p.findings) {
    rhStrings(f,['runId','key','practiceId','cause','correction','prevention','owner','due','followup']);
    rhRequire(runs.get(f.runId)?.practiceId===f.practiceId && pending.delete(f.runId+'/'+f.key),'A finding is missing its original result or duplicates another finding.');
    rhRequire(!f.due || rhDay(f.due+'T00:00Z')===f.due,'Invalid corrective action date.');
    rhRequire(typeof f.closed==='boolean' && (!f.closed || rhCanClose(p,f)),'No successful later check supports closing this finding.');
    rhRequire(!f.closed || [f.cause,f.correction,f.prevention,f.owner,f.due,f.followup].every(x=>x.trim()),'Complete the corrective action before closure.');
  }
  rhRequire(!pending.size,'Some exceptions or evidence gaps have no follow-up record.');
}
function rhAddRun(p,event,values) {
  const ev=p.evidence.find(e=>e.id===values.evidenceId), policy=simLatest(p,event.type);
  const run={id:uid('RUN'),event:clone(event),at:now(),scopeRev:p.scopeRev,practiceId:values.practiceId,
    procedureId:values.procedureId||'',practiceRev:p.practices.find(pr=>pr.id===values.practiceId).rev,
    evidenceId:ev?.id||'',evidenceRev:ev?.rev||0,
    reviewer:values.reviewer,notes:values.notes||'',retestId:values.retestId||'',policyId:policy?.id||'',policyRevision:policy?.revision||0,results:rhEvaluate(event,policy)};
  p.runs.push(run);
  for (const check of run.results) if (check.status!=='Met') {
    p.findings.push({id:uid('F'),runId:run.id,key:check.key,practiceId:run.practiceId,
      cause:'',correction:'',prevention:'',owner:'',due:'',followup:'',closed:false});
  }
  return run;
}
function rhBlank(type) {
  const evt=Object.fromEntries(rhFields.map(k=>[k,'']));
  return {...evt,...simDefaults(type),id:uid('EVENT'),type,passed:type==='release'?'Unknown':''};
}
function seedRehearse(p) {
  if (!p.demo) return;
  if (p.paths.includes('soc') || p.paths.includes('quality')) {
    const practiceId=p.paths.includes('soc')?'release':'quality-release';
    const base={...rhBlank('release'),id:'REL-247',name:'Release 2.4.7',at:'2026-05-12T10:42Z',
      tested:'2026-05-12T10:30Z',passed:'Pass',approved:'2026-05-12T11:17Z',
      author:'A. Cole',approver:'J. Wu',ref:'Fictional release log 2.4.7'};
    const fixed={...base,id:'REL-248',name:'Release 2.4.8',at:'2026-05-19T10:42Z',tested:'2026-05-19T10:30Z',
      approved:'2026-05-19T10:35Z',ref:'Fictional release log 2.4.8'};
    p.events.push(base,fixed);
    const review={practiceId,procedureId:p.procedures.find(x=>x.id==='PR-REL' && x.practiceId===practiceId)?.id||'',reviewer:'S. Patel'};
    rhAddRun(p,base,{...review,evidenceId:'EV-247'});
    const finding=p.findings.at(-1);
    Object.assign(finding,{cause:'Approval was advisory in the deployment workflow.',correction:'Paused production access and reviewed the deployed build.',
      prevention:'Require an independent approval before enabling the production job.',owner:'Delivery lead',due:'2026-05-20',
      followup:'Check the approval timestamp on the next production release.',closed:true});
    rhAddRun(p,fixed,{...review,retestId:finding.id});
  }
  if (p.paths.includes('soc')) {
    const departure={...rhBlank('departure'),id:'EXIT-09',name:'Contractor departure',at:'2026-05-14T09:00Z',idp:'2026-05-14T10:00Z',
      repo:'2026-05-15T12:00Z',ref:'Fictional exit ticket 09'};
    p.events.push(departure);
    const run=rhAddRun(p,departure,{practiceId:'departure',procedureId:p.procedures.find(x=>x.id==='PR-DEP')?.id||'',reviewer:'S. Patel'});
    for (const f of p.findings.filter(f=>f.runId===run.id)) {
      Object.assign(f,{owner:'Access lead',due:'2026-05-22',
        cause:f.key==='repo'?'The repository owner received the request a day late.':'Historical VPN log still needed.',
        correction:f.key==='repo'?'Verified removal at 27 hours.':'Request the historical log and verify current access.',
        prevention:'Assign an owner to every system on the exit ticket.',followup:'Inspect dated removal logs for the next departure.'});
    }
  }
}

// Import is additive. Validate the complete set again immediately before commit.
function rhParseRecords(p,text) {
  const [header,...rows]=parseCSV(text.replace(/^\uFEFF/,''));
  rhRequire(header && header.length===rhFields.length && header.every((key,i)=>key.trim()===rhFields[i]),'Use the exact header and column order in the events template.');
  const ids=new Set([...p.events,...p.runs,...p.findings].map(e=>e.id));
  const result=[];
  rows.forEach((row,i)=>{
    if (row.length===1 && !row[0].trim()) return;
    try {
      rhRequire(row.length===rhFields.length,'Unexpected number of columns.');
      const event=Object.fromEntries(rhFields.map((field,j)=>[field,row[j].trim()]));
      rhValidateEvent(event);
      rhRequire(!row.some(x=>/[<>]|[\u202a-\u202e\u2066-\u2069]/.test(x)),'Remove markup or unsafe control characters.');
      rhRequire(!ids.has(event.id),'Duplicate ID. Use a different event ID.');
      rhRequire(['release','departure'].includes(event.type)&&simKinds(p).includes(event.type),'This CSV accepts releases and departures only in compatible paths.');
      ids.add(event.id);
      result.push(event);
    } catch(err) { throw Error('Event row '+(i+2)+'. '+err.message); }
  });
  rhRequire(result.length>0 && result.length<=500,'Use 1 to 500 events per import.');
  return result;
}
let rhState={mode:'events',id:'',draft:null,retestId:'',import:null};
function resetRehearse() { rhState={mode:'events',id:'',draft:null,retestId:'',import:null}; }
function openRehearsal(findingId='') {
  if (!permitLeave()) return;
  formDirty=false;
  resetRehearse();
  rhState.mode='findings';
  rhState.id=findingId;
  go('rehearse');
}
function rhSelect(mode,id='',draft=null,retestId='') {
  rhState={mode,id,draft,retestId,import:null};
}
function rhBtn(act,label,id='',cls='') {
  const pressed=cls.includes('selected')?' aria-pressed="true"':'';
  return `<button type="button" class="${cls}" data-rh="${act}" data-rh-id="${esc(id)}"${pressed}>${label}</button>`;
}
function rhInput(key,label,value,kind='text',extra='') {
  return `<label>${label}<input name="${key}" type="${kind}" value="${esc(value)}" maxlength="5000" autocomplete="off" ${extra}></label>`;
}
function rhOptions(values,chosen='') {
  return values.map(([key,title])=>`<option value="${esc(key)}" ${key===chosen?'selected':''}>${esc(title)}</option>`).join('');
}
function rhFindingLabel(f) { return rhRun(f.runId).results.find(x=>x.key===f.key).rule; }
function rhStatusClass(status) { return status==='Met'?'good':status==='Exception'?'bad':'warn'; }
function rhRun(id) { return P.runs.find(run=>run.id===id); }
function rhFinding(id) { return P.findings.find(f=>f.id===id); }
function rhTimeline(event) {
  const release=event.type==='release';
  const labels={
    release:{tested:'Test',at:'Deploy',approved:'Approval'},
    departure:{at:'Departure',idp:'Identity',repo:'Repository',vpn:'VPN'},
    calibration:{at:'Measurement'},restore:{at:'Interruption',restored:'Restoration'},interview:{at:'Interview'}
  }[event.type];
  const markers=Object.entries(labels).map(([k,label])=>({k,label,time:rhTime(event[k],k==='at'||!release?'':event.at)}));
  markers.sort((a,b)=>(Number.isFinite(a.time)?a.time:Infinity)-(Number.isFinite(b.time)?b.time:Infinity));
  return `<div class="rh-timeline">${markers.map(({label,time,k})=>{
    const valid=Number.isFinite(time), stamp=valid?new Date(time).toISOString():'';
    return `<div class="${k==='at'?'rh-anchor':''}"><strong>${label}</strong>${valid?
      `<span>${stamp.slice(11,stamp.endsWith(':00.000Z')?16:19)} UTC</span><small>${stamp.slice(0,10)}</small>`:
      `<span class="warn">${event[k]?'Invalid':'No record'}</span>`}</div>`;
  }).join('')}</div>`;
}
function rhResults(results) {
  return `<div class="rh-results">${results.map(check=>`<div>
    <div><strong>${esc(check.rule)}</strong><div class="small muted">${esc(check.source)}</div></div>
    <div><strong class="${rhStatusClass(check.status)}">${esc(check.status)}</strong><div class="small">${esc(check.detail)}</div></div>
  </div>`).join('')}</div>`;
}
function rhPreview(event,results=rhEvaluate(event,simLatest(P,event.type))) {
  const dated=rhDay(event.at);
  return `${rhTimeline(event)}${rhResults(results)}
    ${!rhInside(P,event)?`<div class="notice warn">${dated?'Outside this review window.':'Missing or invalid event date.'} Excluded from current sample counts.</div>`:''}`;
}
function rhCoverageView(type) {
  const c=rhCoverage(P,type), window=rhWindow(P);
  return `<details class="rh-coverage"><summary>${rhKinds[type]} · ${c.selected}/${c.population} sampled · ${c.gaps} unsampled</summary>
    <div class="small">Window (UTC) · ${esc(window.start||'Open')} to ${esc(window.end||'open')}<br>
    Sample span · ${c.first?esc(c.first+' to '+c.last):'None'}<br>
    ${c.outside} outside window · ${c.undated} undated</div>
    <p class="small muted">${esc(c.limitation)}</p>
  </details>`;
}
function rhProcOptions(practices,chosen='') {
  const options=P.procedures.filter(x=>practices.some(p=>p.id===x.practiceId));
  return rhOptions([['','Exercise only · no revision'],...options.map(x=>[x.id,x.id+' · r'+x.revision+' · '+x.status])],chosen);
}
function rhProcedure(procId,event) {
  const proc=P.procedures.find(x=>x.id===procId);
  if (!proc) return 'Select a saved procedure to compare its text with the exercise. No revision selected.';
  const warning=proc.status!=='Reviewed' || !proc.effective || proc.effective>rhDay(event.at);
  return `${warning?'<strong class="warn">Draft or effective date unconfirmed for this event. Context only.</strong> ':''}
    ${esc(proc.title+' · '+(proc.effective?'Effective '+proc.effective:'Undated'))}<br>${esc(proc.rule||'No acceptance rule')}<details><summary>View revision ${proc.revision}</summary>
      <div class="rh-copy">${esc(proc.text)}</div></details>`;
}
function rhRetestLabel(f) {
  const run=rhRun(f.runId);
  return `<strong>Follow-up for ${esc(f.id)}</strong><br>${esc(rhFindingLabel(f))} · ${esc(run.event.name)} · ${esc(run.results.find(x=>x.key===f.key).detail)}`;
}
function rhEditor(event) {
  const rel=event.type==='release', draft=!!rhState.draft;
  const target=rhFinding(rhState.retestId);
  const prior=P.runs.filter(x=>x.event.id===event.id&&inScope(x)&&(!target||target.practiceId===x.practiceId)).at(-1);
  const ts=(key,label)=>rhInput(key,label,event[key],'text','placeholder="2026-05-12T10:42Z" spellcheck="false"');
  const tracker=target?rhRun(target.runId).practiceId:event.interviewFor||prior?.practiceId;
  const practices=activePractices().filter(x=>rhMatch(event.type,x.id)&&(!event.interviewFor||event.interviewFor===x.id)&&(!target||tracker===x.id));
  practices.sort((a,b)=>Number(P.paths.includes(b.path))-Number(P.paths.includes(a.path)));
  return `<form id="rh-event" class="stack guard">
    <div class="row between"><div><div class="eyebrow">${rhKinds[event.type]} · ${esc(event.id)}</div>
      <h3>${draft?'New event':esc(event.name)}</h3></div>
      ${prior?rhBtn('runs','Last snapshot',prior.id):''}</div>
    ${target?`<div class="notice small">${rhRetestLabel(target)}</div>`:''}
    <div class="muted small">${simPolicyHint(event.type,simLatest(P,event.type))}</div>
    <div id="rh-checks" aria-live="polite">${rhPreview(event)}</div>
    <details class="rh-fields" ${draft?'open':''}><summary>Edit event, timestamps &amp; source</summary>
      <div class="grid">
        ${rhInput('name','Event name',event.name)}
        ${ts('at',({release:'Production deployment',departure:'Departure',calibration:'Test timestamp',restore:'Interruption began',interview:'Interview timestamp'})[event.type])}
        <div class="full muted small">Use UTC (2026-05-12T10:42Z) or an explicit offset (2026-05-12T06:42-04:00). Leave unknowns blank. ${rel?'For test and approval, HH:MM uses the deployment’s UTC date.':''}</div>
        ${rel?`${ts('tested','Test completed')}
          <label>Test result<select name="passed">${rhOptions([['Unknown','Unknown'],['Pass','Pass'],['Fail','Fail']],event.passed)}</select></label>
          ${ts('approved','Approval time')}${rhInput('author','Change author',event.author)}${rhInput('approver','Approved by',event.approver)}`:
          event.type==='departure'?ts('idp','Identity provider removed')+ts('repo','Repository removed')+ts('vpn','VPN removed'):simExerciseFields(event)}
        ${rhInput('ref','Source reference (private)',event.ref)}
      </div>
      <div class="row"><button type="submit" value="save">${draft?'Add to population':'Update event'}</button><small>Only the event fields above are saved.</small></div>
    </details>
    <div class="grid">
      <label>Practice<select name="practiceId">${rhOptions(practices.map(x=>[x.id,x.title]),tracker)}</select></label>
      <label>Procedure revision<select name="procedureId">${rhProcOptions(practices,prior?.procedureId)}</select></label>
      <div id="rh-proc" class="full small muted">${rhProcedure(prior?.procedureId,event)}</div>
      <label>Evidence<select name="evidenceId">${rhOptions([['','Use event source reference'],...P.evidence.map(x=>[x.id,x.title+' · '+x.id])],prior?.evidenceId)}</select></label>
      ${rhInput('reviewer','Reviewer label',P.demo?'Demo reviewer':'')}
      <label class="full">Review notes (private)<textarea name="notes" maxlength="5000" rows="2"></textarea></label>
    </div>
    <div class="small muted">Recording saves this event and a dated snapshot. Inspect the original records yourself. Names are self-reported. Results apply only to the displayed exercise. The selected procedure supplies context.</div>
    <div role="alert" class="bad" id="rh-error"></div>
    <div class="row"><button type="submit" value="record" class="primary">${target?'Record retest':'Record run'}</button>${draft||target?rhBtn('events','Cancel'):''}</div>
  </form>`;
}

function rhSnapshot(run) {
  const event=run.event, f=rhFinding(run.retestId);
  const proc=P.procedures.find(x=>x.id===run.procedureId);
  const earlier=P.runs.slice(0,P.runs.indexOf(run)).filter(r=>r.event.id===event.id).at(-1);
  const differences=earlier?[...rhFields,...simExtra[event.type]].filter(k=>event[k]!==earlier.event[k]):[];
  return `<div class="stack">
    <div class="row between"><div><div class="eyebrow">Snapshot · ${esc(run.id)}</div>
    <h3>${esc(event.name)}</h3></div>${rhBtn('events','Open event',event.id)}</div>
    ${f?`<div class="notice small">${rhRetestLabel(f)}<br>${rhBtn('findings','View original and retests',f.id,'link')}</div>`:''}
    ${!rhCurrent(P,run)?'<div class="notice warn">The event, practice, linked evidence or scope has changed, evidence expired or a new rule applies. Review the original snapshot below and record a fresh test.</div>':''}
    ${earlier?`<div class="small">Compared with ${rhBtn('runs',esc(earlier.id),earlier.id,'link')} · ${differences.length?'Changed fields — '+differences.join(', '):'Unchanged event inputs'}</div>`:''}
    <div class="muted small">${esc(simRuleLabel(run))} · ${esc(run.practiceId)} r${run.practiceRev} · Scope r${run.scopeRev} · ${esc(run.reviewer)} · ${esc(run.at)}</div>
    ${rhPreview(event,run.results)}
    <div class="row">${P.findings.filter(x=>x.runId===run.id).map(x=>rhBtn('findings',esc((x.closed?'Closed':'Open')+' · '+rhFindingLabel(x)),x.id)).join('')}</div>
    <details class="rh-fields"><summary>Source, procedure &amp; private notes</summary>
      ${run.policyId?`<p>Private rule source · ${esc(byId(P.simulator.policies,run.policyId).reference)}</p>`:''}
      ${simPrivateFields(event)}
      <p>${esc(event.ref||'No event reference')} · ${run.evidenceId?esc(run.evidenceId)+' r'+run.evidenceRev:'No inventory item'}</p>
      ${event.type==='release'?`<p>Author · ${esc(event.author||'Unknown')}<br>Approver · ${esc(event.approver||'Unknown')}<br>Test · ${esc(event.passed||'Unknown')}</p>`:''}
      <p>${esc(proc?proc.title+' r'+proc.revision+' · '+proc.id:'No procedure revision')}</p>
      ${proc?rhProcedure(proc.id,event):''}
      <p class="rh-copy">${esc(run.notes||'No notes')}</p>
    </details>
  </div>`;
}
function rhAction(f) {
  const run=rhRun(f.runId), result=run.results.find(x=>x.key===f.key);
  const tests=P.runs.filter(r=>r.retestId===f.id);
  const later=P.events.filter(e=>e.type===run.event.type && (!e.interviewFor||e.interviewFor===f.practiceId) && e.id!==run.event.id && rhTime(e.at)>rhTime(run.event.at));
  const canClose=f.closed||rhLatestSupports(P,f);
  const notes=(key,title)=>`<label>${title}<textarea name="${key}" maxlength="5000" rows="2">${esc(f[key])}</textarea></label>`;
  return `<div class="stack">
    <div class="row between"><div><div class="eyebrow">${esc(f.id)} · ${f.closed?'Closed':'Open'}</div>
      <h3>${esc(result.rule)}</h3></div>${rhBtn('runs','Original snapshot',run.id)}</div>
    <div class="notice">
      <strong>${esc(run.event.name)} · ${esc(rhDay(run.event.at))}</strong>
      <div class="small muted">${esc(simRuleLabel(run))} · ${esc(result.source)}</div>
      <p class="${rhStatusClass(result.status)}"><strong>${esc(result.status)}</strong> · ${esc(result.detail)}</p>
      ${tests.map(t=>{
        const check=t.results.find(x=>x.key===f.key);
        return `<div class="rh-retest">${rhBtn('runs',esc('Retest · '+t.event.name),t.id,'link')} · ${esc(rhDay(t.event.at))}
          <div class="${rhStatusClass(check.status)}"><strong>${esc(check.status)}</strong> · ${esc(check.detail)}</div>
          ${!rhCurrent(P,t)?'<span class="warn">Historical inputs. Review current applicability.</span>':''}
          ${!rhInside(P,t.event)?'<span class="warn">Outside the review window.</span>':''}</div>`;
      }).join('')}
    </div>
    <form id="rh-action" class="guard stack">
      <div class="grid">
        ${rhInput('owner','Action owner',f.owner)}${rhInput('due','Due date',f.due,'date')}
        ${notes('cause','Cause')}${notes('correction','Immediate correction')}
        ${notes('prevention','Preventive action')}${notes('followup','Follow-up test')}
      </div>
      ${canClose?`<label>Status<select name="status">${rhOptions([['open','Open'],['closed','Closed after a successful retest']],f.closed?'closed':'open')}</select></label>`:
        '<div class="small muted">To close, document the action and ensure the latest retest uses current inputs and succeeds on a different, later event. The original result stays on file.</div>'}
      <div role="alert" class="bad" id="rh-error"></div>
      <div><button class="primary">Save action</button></div>
    </form>
    <h3>Retest this finding</h3>
    ${rhDay(run.event.at)?`<div class="row">${later.map(e=>rhBtn('retest',esc(e.name+' · '+rhDay(e.at)),e.id)).join('')}
      ${rhBtn('retest','Add later event')}</div>`:
      '<p class="warn">The original event is undated. Establish its date from the source and record a new run before comparing timing.</p>'}
  </div>`;
}
function rhIndexRow(mode,x,selected) {
  let title,info,status,tone='';
  if (mode==='events') {
    title=x.name;
    info=rhKinds[x.type]+' · '+(rhDay(x.at)||'Undated');
    const sampled=P.runs.some(run=>run.event.id===x.id && rhCurrent(P,run));
    status=!rhDay(x.at)?'Date needed':!rhInside(P,x)?'Outside window':sampled?'Sampled':'Unsampled';
    tone=sampled&&rhInside(P,x)?'muted':'warn';
  } else if (mode==='findings') {
    const run=rhRun(x.runId);
    title=rhFindingLabel(x);
    info=run.event.name+' · '+(x.owner||'Unassigned')+(x.due?' · '+x.due:'');
    status=x.closed?'Closed':x.due&&x.due<today()?'Open · overdue':'Open'; tone=x.closed?'good':'warn';
  } else {
    title=x.event.name;
    info=(x.retestId?'Retest':'Run')+' · '+rhDay(x.at)+' · '+x.id;
    const count=x.results.filter(t=>t.status==='Met').length;
    status=count+'/'+x.results.length+' rules met'+(rhCurrent(P,x)?'':' · Prior inputs');
    tone=count===x.results.length?'good':'warn';
  }
  return rhBtn(mode,`<strong>${esc(title)}</strong><span class="small muted">${esc(info)}</span><span class="small ${tone}">${esc(status)}</span>`,x.id,'rh-item'+(selected?' selected':''));
}
function rehearseView() {
  const mode=rhState.mode, kinds=simKinds(P);
  const events=P.events.filter(e=>simVisible(P,e)), runs=P.runs.filter(inScope),findings=P.findings.filter(inScope);
  const list=mode==='events'?events:mode==='runs'?[...runs].reverse():[...findings].sort((a,b)=>Number(a.closed)-Number(b.closed));
  const chosen=rhState.draft||list.find(x=>x.id===rhState.id)||list[0];
  if(mode!=='samples'&&mode!=='rules')rhState.id=chosen?.id||'';
  const open=findings.filter(x=>!x.closed).length;
  const importable=kinds.some(k=>['release','departure'].includes(k));
  const action=rhBtn('scenarios','Add event','','primary')+rhBtn('new','Mock interview','interview')+(importable?rhBtn('import','Import events'):'');
  const empty=mode==='events'?'Choose Add event to record a dated example, or ask a practice owner for a walkthrough.':
    mode==='runs'?'Choose an event and record a run to create a dated snapshot.':'Exceptions and evidence gaps appear here after a run.';
  const top=`<div class="stack rh-page">
    <div class="row between"><h2>Rehearse the audit</h2><div class="row">${action}</div></div>
    <div class="row rh-tabs">${[['events','Events · '+events.length],['findings','Findings · '+open+'/'+findings.length+' open'],['runs','Runs · '+runs.length],['samples','Sampling'],['rules','Rules']].map(([key,label])=>rhBtn(key,label,'',mode===key?'selected':'')).join('')}</div>`;
  if(mode==='rules')return top+simRulePanel()+'</div>';
  if(mode==='samples')return top+simSamplePanel()+'</div>';
  const body=!chosen?`<p>${empty}</p>${mode==='events'?'':rhBtn('events','Choose an event')}`:
    mode==='events'?rhEditor(chosen):mode==='runs'?rhSnapshot(chosen):rhAction(chosen);
  return `${top}
    ${P.runs.length>runs.length?'<small class="muted">Earlier runs outside the current scope are preserved. Re-enable their path in Scope to review them.</small>':''}
    <div class="split">
      <aside class="stack">
        <div class="rh-index">${list.map(x=>rhIndexRow(mode,x,chosen===x)).join('')}</div>
        <div class="panel stack"><h3>Sample coverage</h3>${kinds.map(rhCoverageView).join('')}
          ${!events.length?'<small>Zero events. Is the register complete?</small>':''}</div>
      </aside>
      <section class="panel" id="rh-detail" tabindex="-1">${body}</section>
    </div>
  </div>`;
}

function rhFormEvent(form) {
  const original=rhState.draft||P.events.find(e=>e.id===rhState.id);
  const fields=new FormData(form), event={...original};
  for (const k of [...rhFields,...simExtra[event.type]]) if (fields.has(k)) event[k]=fields.get(k).trim();
  if(event.type==='interview')event.interviewFor=fields.get('practiceId')||'';
  return event;
}
function rhFocus() {
  const panel=document.getElementById('rh-detail');
  if (!panel) return;
  panel.focus({preventScroll:true});
  if (window.matchMedia('(max-width: 850px)').matches||panel.getBoundingClientRect().top<0) panel.scrollIntoView({block:'start'});
}
function rhSaveEvent(form,record) {
  const values=Object.fromEntries(new FormData(form));
  const event=rhFormEvent(form);
  safeValue(values);
  rhValidateEvent(event);
  const prior=P.events.find(e=>e.id===event.id), retestId=rhState.retestId;
  if (!record && form.dataset.reviewChanges==='yes' && !confirm('Update only the event fields and discard the unsaved review fields? Choose Cancel to record a run instead.')) return;
  const state={...P,events:prior?P.events.map(e=>e.id===event.id?event:e):[...P.events,event],runs:[...P.runs],findings:[...P.findings]};
  let nextId=event.id;
  if (record) {
    rhRequire(P.runs.length<20000 && P.findings.length+rhEvaluate(event,simLatest(P,event.type)).filter(t=>t.status!=='Met').length<=20000,'This project has reached its rehearsal limit. Start a new project for additional runs.');
    rhRequire(activePractices().some(x=>x.id===values.practiceId),'Choose an active practice.');
    const reviewer=values.reviewer.trim();
    rhRequire(reviewer,'Enter a reviewer label for the snapshot.');
    rhRequire(event.ref.trim()||values.evidenceId,'Link inventory evidence or enter a traceable reference under Edit event.');
    if (retestId) {
      const f=rhFinding(retestId), original=rhRun(f.runId);
      rhRequire(original.practiceId===values.practiceId,'Use the original practice for this retest.');
      rhRequire(event.id!==original.event.id && rhTime(event.at)>rhTime(original.event.at),'Select a different event with a timestamp later than the original.');
    }
    const run=rhAddRun(state,event,{...values,reviewer,retestId});
    nextId=run.id;
  }
  validateRehearse(state);
  rhRequire(state.events.length<=20000,'This project has reached the event limit.');
  P.events=state.events;
  P.runs=state.runs;
  P.findings=state.findings;
  rhSelect(record?'runs':'events',nextId,null,record?'':retestId);
  formDirty=false;
  commit((record?'Recorded '+(retestId?'retest ':'run ')+nextId+' for ':prior?'Updated event ':'Added event ')+event.id,prior);
  rhFocus();
}
function rhSaveAction(form) {
  const current=rhFinding(rhState.id), changes=Object.fromEntries(new FormData(form));
  safeValue(changes);
  const updated={...current,closed:changes.status==='closed'};
  if(updated.closed&&!current.closed)rhRequire(rhLatestSupports(P,current),'Check a later event using the current inputs before closing.');
  for (const k of ['cause','correction','prevention','owner','due','followup']) {
    updated[k]=changes[k].trim();
    if (updated.closed) rhRequire(updated[k],'Complete all action fields before closing this finding.');
  }
  const findings=P.findings.map(f=>f===current?updated:f);
  validateRehearse({...P,findings});
  P.findings=findings;
  formDirty=false;
  commit((updated.closed?'Confirmed closure of ':'Updated action for ')+updated.id,current);
  toast('Action updated.');
  rhFocus();
}
function rhImportDialog() {
  rhState.import=null;
  modal('Import events',`<div class="stack">
    <p>Import up to 500 events as a CSV (UTF-8). Existing IDs are protected. Events are added to the population without creating results.</p>
    <div>${rhBtn('template','Download events template')}</div>
    <div class="small">Give every row a unique ID, type <b>release</b>${simKinds(P).includes('departure')?' or <b>departure</b>':''} and a name. Use Add event for the other scenarios.
      Use <b>at</b> for deployment or departure. Enter ISO timestamps with a time zone, e.g. 2026-05-12T10:42Z. Leave missing dates and unused columns empty.</div>
    <div class="small">For releases use <b>tested</b>, <b>passed</b> (Pass, Fail or Unknown), <b>approved</b>, <b>author</b> and <b>approver</b>.
    ${simKinds(P).includes('departure')?'For departures use <b>idp</b>, <b>repo</b> and <b>vpn</b> for removal times.':''} Put private source references in <b>ref</b>.</div>
    <label>Events CSV<input id="rh-file" type="file" accept=".csv,text/csv"></label>
    <div id="rh-import-preview" aria-live="polite"></div>
  </div>`);
}
async function rhChooseFile(input) {
  const output=document.getElementById('rh-import-preview');
  const file=input.files[0], p=P;
  rhState.import=null;
  output.textContent='';
  if (!file) return;
  try {
    rhRequire(file.size<=1000000,'The file is larger than 1 MB.');
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
    if (input.files[0]!==file || !output.isConnected || P!==p) return;
    const incoming=rhParseRecords(P,text);
    rhState.import={text,project:P.id};
    output.innerHTML=`<div class="stack">
      <strong>${incoming.length} new · ${incoming.filter(e=>rhInside(P,e)).length} within the current window</strong>
      <div class="rh-index">${incoming.map(e=>`<div class="small">${esc(e.id+' · '+e.name+' · '+e.type+' · '+(e.at||'Undated'))}</div>`).join('')}</div>
      <div>${rhBtn('confirm','Add '+incoming.length+' events','','primary')}</div></div>`;
  } catch (err) { output.textContent='No events added. '+err.message; }
}
function rhConfirmImport() {
  const data=rhState.import;
  rhRequire(data && data.project===P.id,'The project changed. Preview this CSV again.');
  const added=rhParseRecords(P,data.text);
  if (!permitLeave()) return;
  formDirty=false;
  const events=[...P.events,...added];
  rhRequire(events.length<=20000,'Too many events. Split the project before importing.');
  validateRehearse({...P,events});
  P.events=events;
  rhSelect('events',added[0].id);
  closeModal();commit('Imported '+added.length+' events from CSV');
  rhFocus();
}
function rhInit() {
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-rh]');
    if (!button) return;
    const {rh:action,rhId:id}=button.dataset;
    try {
      if (action==='template') return download('events.csv',rhFields.join(',')+'\r\n','text/csv');
      if (action==='confirm') return rhConfirmImport();
      if (!permitLeave()) return;
      formDirty=false;
      if (action==='import') { render(); return rhImportDialog(); }
      if (action==='scenarios') {render();return simScenarioPicker()}
      if (action==='new') {if(dialog.open)closeModal();rhSelect('events','',rhBlank(id));}
      else if (action==='retest') {
        const f=rhFinding(rhState.id), original=rhRun(f.runId);
        const draft=id?null:rhBlank(original.event.type);
        if(draft?.type==='interview')draft.interviewFor=f.practiceId;
        rhSelect('events',id,draft,f.id);
      } else rhSelect(action,id);
      render();
  
      if (id || action==='retest') rhFocus();
    } catch(err) { toast(err.message); }
  });
  document.addEventListener('input',e=>{
    const form=e.target.closest('#rh-event');
    if (!form) return;
    const event=rhFormEvent(form);
    if ([...rhFields,...simExtra[event.type]].includes(e.target.name)) document.getElementById('rh-checks').innerHTML=rhPreview(event);
    else form.dataset.reviewChanges='yes';
    if (e.target.name==='procedureId') {
      const proc=P.procedures.find(x=>x.id===e.target.value);
      if (proc) form.elements.practiceId.value=proc.practiceId;
    }
    if (e.target.name==='practiceId') {
      const proc=P.procedures.find(x=>x.id===form.elements.procedureId.value);
      if (proc && proc.practiceId!==e.target.value) form.elements.procedureId.value='';
    }
    if (['at','practiceId','procedureId'].includes(e.target.name)) document.getElementById('rh-proc').innerHTML=rhProcedure(form.elements.procedureId.value,event);
  });
  document.addEventListener('change',e=>{if (e.target.id==='rh-file') rhChooseFile(e.target);});
  document.addEventListener('submit',e=>{
    const form=e.target;
    if (!['rh-event','rh-action'].includes(form.id)) return;
    e.preventDefault();
    try {
      if (form.id==='rh-action') rhSaveAction(form);
      else rhSaveEvent(form,e.submitter?.value==='record');
    } catch(err) {
      const output=document.getElementById('rh-error');
      if (!output) {toast(err.message);return;}
      output.textContent=err.message;
      if (form.id==='rh-event') form.querySelector('.rh-fields').open=true;
      output.scrollIntoView({block:'nearest'});
    }
  });
}
if (typeof document!=='undefined') rhInit();
