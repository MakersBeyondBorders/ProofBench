// Deliberately build an export document from a positive field list. Never clone the app DOM,
// put the project in a data attribute, or depend on CSS to hide non-shared information.
const reportFields = [
  ['name', 'Project / service name'],
  ['titles', 'Evidence titles'],
  ['labels', 'Event names'],
  ['customer', 'Buyer requirements and source text'],
  ['reasons', 'Exclusion reasons'],
  ['actions', 'Cause, corrections and follow-up text'],
  ['review', 'Evidence review rationales'],
  ['people', 'Owner and reviewer names'],
  ['refs', 'Evidence source references']
];
let reportState;
function resetReports() {
  reportState = {
    mode:'packet', paper:'Letter', fields:new Set(), records:new Map(), runs:new Map(),
    project:'', edited:'', path:''
  };
}
resetReports();

function packetIncludes(x){
  return inScope(x)&&(!reportState.path||practice(x.practiceId).path===reportState.path);
}
function reportEligible(e) {
  const linked=[...P.uses,...P.runs].filter(x=>x.evidenceId===e.id);
  return (!reportState.path&&!linked.length)||linked.some(packetIncludes);
}
function reportChoices() {
  const r = reportState;
  const items = P.evidence.filter(reportEligible).filter(e => r.records.get(e.id) ?? e.sensitivity !== 'Sensitive');
  const allowed = new Set(items.map(e => e.id));
  const omitted = new Set(P.runs.filter(x =>
    !packetIncludes(x) || r.runs.get(x.id) === false || (x.evidenceId && !allowed.has(x.evidenceId))
  ).map(x => x.id));
  // Selecting a later retest must never bring a withheld original back into the packet.
  const dependent = new Map();
  const parent = new Map(P.findings.map(f => [f.id, f.runId]));
  for (const run of P.runs) {
    if (!run.retestId) continue;
    const original = parent.get(run.retestId);
    if (!dependent.has(original)) dependent.set(original, []);
    dependent.get(original).push(run.id);
  }
  for (const id of omitted) for (const child of dependent.get(id) || []) omitted.add(child);
  const runs = P.runs.filter(x => !omitted.has(x.id));
  const findings = P.findings.filter(x => !omitted.has(x.runId));
  const uses = P.uses.filter(x => packetIncludes(x)&&allowed.has(x.evidenceId));
  const hidden = P.findings.length - findings.length;
  const partial = !!r.path || uses.length!==P.uses.length || omitted.size > 0 || items.length !== P.evidence.length;
  const counts = `${items.length}/${P.evidence.length} evidence record${P.evidence.length===1?'':'s'} · ${runs.length}/${P.runs.length} rehearsal${P.runs.length===1?'':'s'} · ${hidden} finding${hidden===1?'':'s'} withheld`;
  return {items, runs, findings, uses, hidden, partial, counts, omitted};
}

function reportPeriod(start,end) {
  if (!start && !end) return 'Not specified';
  if (start === end) return start;
  return (start || 'Start unknown') + ' to ' + (end || 'end unknown');
}
function reportScope(selected=P.paths) {
  const soc=selected.includes('soc'),s=P.scope,legacy=P.contentVersion===LEGACY_CONTENT;
  const labels=selected.map(k=>k!=='soc'?pathEdition[k]:'SOC 2 '+(legacy?'Security':s.categories.join(', '))+' · '+(s.type==='Unsure'?'type undecided':s.type));
  const limits=selected.map(k=>legacy?projectDescription(P,k):coverageNotes[k]);
  if(legacy&&soc&&s.categories.length>1)limits.push('Outside the pinned starter — '+s.categories.slice(1).join(', ')+'.');
  const dates = soc && s.type === 'Type I' ? 'As of ' + (s.asOf || 'date undecided')
    : soc && s.type === 'Type II' ? reportPeriod(s.start,s.end) : 'No period selected';
  return {paths:labels.join(' / '), dates, limits:limits.join(' ')};
}
function reportFrameworks(){
  return reportTable(['Framework / boundary','Answered / total','Applicable practices','Owner / target'],[32,15,32,21],P.paths.map(k=>{
    const s=pathStats(k),b=P.boundaries[k],n=s.a.length;
    return [reportCell(paths[k],b.boundary||'Confirm boundary'),esc(s.answered+'/'+s.all.length),
      reportCell(s.implemented+'/'+n+' implemented',s.adequate+'/'+n+' sufficient evidence · '+s.met+'/'+n+' manual tests met · '+s.open+' open findings'),
      reportCell(b.owner||'Unassigned',b.target||'Date open')];
  }));
}
function reportHead(title, name, selected=P.paths) {
  const s = reportScope(selected), unresolved = scopeIssues().length;
  return `<header>
    <div class="brand"><span>Green Shoe Garage  /  ProofBench v${esc(VERSION)}</span><span>Internal readiness material</span></div>
    ${P.demo ? '<div class="fiction">Fictional example · demonstration data only</div>' : ''}
    <h1>${esc(title)}</h1>
    <div class="project">${name ? esc(P.name)+' · ' : ''}${esc(P.id)}</div>
    <div class="meta">
      <div><span class="eyebrow">Scope · revision ${esc(P.scopeRev)}</span>${esc(s.paths)}</div>
      <div><span class="eyebrow">Assessment target</span>${esc(s.dates)}</div>
      <div><span class="eyebrow">Customer deadline</span>${esc(P.scope.deadline || 'Unconfirmed')}</div>
    </div>
    <p class="quiet">Prepared ${esc(today())} · Content ${esc(P.contentVersion)} · ${unresolved} open project scope question${unresolved===1?'':'s'}</p>
  </header>
  <p class="quiet">${esc(s.limits)}</p>`;
}
function reportSection(n, title) {
  return `<h2><span>${String(n).padStart(2,'0')}</span>${esc(title)}</h2>`;
}
// Only pass pre-escaped cell contents to this layout helper.
function reportTable(labels,widths,rows,empty) {
  if (!rows.length) return `<p class="quiet">${esc(empty)}</p>`;
  return `<table><colgroup>${widths.map(n=>`<col style="width:${n}%">`).join('')}</colgroup>
    <thead><tr>${labels.map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(cells=>`<tr>${cells.map((x,i)=>`<td data-label="${esc(labels[i])}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function reportCell(main, detail, warning=false) {
  return `<span${warning?' class="warn"':''}>${esc(main)}</span>${detail?`<small>${esc(detail)}</small>`:''}`;
}
function reportTasks() {
  const rank = {High:0,Medium:1,Low:2};
  return activePractices().map(p=>({p,s:statusFor(p)})).sort((a,b)=>
    rank[a.s.priority]-rank[b.s.priority] || Number(b.s.exception)-Number(a.s.exception) || Number(b.s.overdue)-Number(a.s.overdue) ||
    (a.p.due||'9999').localeCompare(b.p.due||'9999') || a.p.id.localeCompare(b.p.id));
}
function reportSummary() {
  const practices = activePractices();
  const active = practices.filter(x=>x.answer!=='Not applicable');
  const open = P.findings.filter(inScope).filter(f=>!f.closed);
  const measure = (n,d) => `${n}/${d}`;
  return `<p>${measure(active.filter(x=>x.answer==='Yes').length,active.length)} applicable practices marked Yes ·
    ${measure(active.filter(x=>!x.answer || x.answer==='Unknown').length,active.length)} unknown ·
    ${measure(practices.length-active.length,practices.length)} excluded ·
    ${measure(active.filter(x=>statusFor(x).evidence==='Missing').length,active.length)} missing evidence · ${measure(open.length,P.findings.filter(inScope).length)} rehearsal findings open.</p>`;
}
function reportBrief() {
  const tasks = reportTasks(), issues = scopeIssues();
  const work = tasks.filter(({p})=>p.answer!=='Not applicable');
  const top = work.filter(({s})=>s.priority==='High'||s.overdue||s.recurring);
  const first = top[0] || work[0];
  const selected = top.length ? top.slice(0,6) : work.slice(0,3);
  const open = P.findings.filter(inScope).filter(x=>!x.closed);
  const riskRows = P.records.filter(inScope).filter(x=>/risk/i.test(x.kind));
  const scope = P.scope;
  let body = reportHead('Management brief',true) + reportSummary();
  body += `<div class="callout"><span class="eyebrow">Decision needed</span>${first
    ? `<b>${esc(first.p.title)}</b> · ${esc(first.s.action)}<br>${esc(first.p.owner || 'Assign an owner')} · ${esc(first.p.due || 'Set a deadline')} · ${esc(first.s.why)}`
    : 'Review the scope and exclusions before assigning work.'}</div>`;
  body += reportSection(1,'Scope and assumptions');
  body += `<p><b>Request.</b> ${esc(scope.request || 'Ask the buyer to confirm the exact request.')}</p>
    <p><b>Assumptions.</b> ${esc(scope.assumptions || 'None recorded. Confirm the boundaries before relying on this assessment.')}</p>`;
  if (scope.commitments) body += `<p><b>${P.paths.includes('soc')?'Service commitments':'Products and buyer terms'}.</b> ${esc(scope.commitments)}</p>`;
  if (issues.length) body += `<ul class="entries">${issues.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
  if (scope.questions && !issues.includes(scope.questions)) body += `<p>${esc(scope.questions)}</p>`;
  body += reportFrameworks();
  const registers=[...registerSummary(),...caseSummary()];
  if(registers.length)body += `<p>${esc(registers.join(' · '))}</p>`;
  const summary=assuranceSummary();
  body += reportSection(2,'Unresolved risks and corrective work');
  body += `<p>${summary.openRisks} risks awaiting action or acceptance · ${summary.highRisks} with a residual score of at least 10/25 · ${summary.dueDocs} document reviews due · ${summary.pendingDocs} documents pending · ${collectionAlerts()} collection or evidence alerts.</p>`;
  body += reportTable(['Finding / practice','Correction and follow-up','Owner / due'],[26,49,25],open.map(f=>{
    const result = P.runs.find(r=>r.id===f.runId)?.results.find(t=>t.key===f.key);
    return [reportCell(f.id,f.practiceId+' · '+(result?.status||'Open'),true),
      reportCell(result?.rule||'Review result', [f.correction || 'Correction needed',f.followup || 'Plan a retest'].join(' · ')),
      reportCell(f.owner||'Unassigned',f.due||'Date needed')];
  }), 'No open rehearsal findings recorded. Review event coverage before drawing conclusions.');
  if (riskRows.length) body += reportTable(['Risk register','Practice','Owner / review'],[52,22,26],
    riskRows.map(x=>[reportCell(x.title,x.id+' · '+assuranceRiskLabel(x)),esc(x.practiceId||'Project'),reportCell(x.assessment?.responsible||x.owner||'Unassigned',asRiskDue(x)||'Date needed')]));
  body += reportSection(3,'Priorities and dates');
  body += `<p>${top.length}/${work.length} applicable practices are high priority, overdue or due for review. ${work.filter(({s})=>s.overdue).length} overdue. Showing ${selected.length} of ${work.length} applicable tasks. See the action plan for all tasks.</p>`;
  body += reportTable(['Priority / practice','Decision and next action','Owner / dates'],[29,45,26],
    selected.map(({p,s})=>[
      reportCell(p.title, [p.id,s.priority,s.overdue?'Overdue':'',s.recurring?'Review due':''].filter(Boolean).join(' · '),s.overdue),
      reportCell(s.action,s.why),
      reportCell(p.owner||'Unassigned', 'Due '+(p.due||'TBD')+' · Review '+(p.next||'TBD'))]),
    'No applicable work. Reconsider scope and exclusions.');
  const exclusions = tasks.filter(({p})=>p.answer==='Not applicable');
  if (exclusions.length) {
    body += reportSection(4,'Exclusions for confirmation');
    body += reportTable(['Practice','Reason'],[35,65],exclusions.map(({p})=>[reportCell(p.title,p.id),esc(p.reason||'Missing reason')]));
  }
  return body;
}

function reportPacket() {
  const {items, runs, findings, uses, hidden, partial, counts} = reportChoices();
  const share = key => reportState.fields.has(key);
  const included=reportState.path?[reportState.path]:P.paths;
  const practices = activePractices().filter(p=>included.includes(p.path));
  const customerAliases=new Map(P.practices.filter(p=>p.source==='Customer').map((p,i)=>[p.id,'Buyer item '+(i+1)]));
  const displayId=id=>share('customer')?id:(customerAliases.get(id)||id);
  const shown = new Set(practices.map(p=>p.id));
  const visibleOpen = findings.filter(f=>!f.closed).length;
  const available = Array.from(new Set(uses.map(u=>u.practiceId))).filter(id=>shown.has(id));
  const body = [reportHead('Review packet',share('name'),included)];
  const add = html => body.push(html);
  add(`<div class="callout ${partial?'caution':''}"><span class="eyebrow">${partial?'Partial packet · records withheld':'Selected fields only'}</span>
    ${esc(counts)}<br>${visibleOpen}/${findings.length} included findings open · ${available.length}/${practices.length} active register entries with a shared evidence link.</div>`);
  if(reportState.path)add('<p class="quiet">Limited to one framework. Omission counts refer to the entire project. Only included rehearsal results are listed. Check the complete event population separately.</p>');
  const excluded = reportFields.filter(([key])=>!share(key)).map(([,title])=>title.toLowerCase());
  add(`<p class="quiet">Omitted — ${esc(['private notes','location fields','original files','procedure text',...excluded].join(', '))}. ${P.uses.length-uses.length} review decision${P.uses.length-uses.length===1?'':'s'} withheld. Entries outside this mapping — ${P.practices.filter(p=>!shown.has(p.id)).length}. Earlier runs and reviews retain their original IDs.</p>`);
  add(reportSection(1,'Event population and sampling'));
  const kinds = reportState.path?[]:simKinds(P).filter(k=>k!=='interview'||P.events.some(e=>e.type===k&&simVisible(P,e)));
  if(!kinds.length)add(`<p class="quiet">${reportState.path?'Population totals are project-wide and are omitted from single-framework packets.':'No event population recorded. Confirm completeness.'}</p>`);
  for (const kind of kinds) {
    // Count the population, but never leak the dates or outcomes of withheld samples.
    const c = rhCoverage({...P,runs},kind);
    add(`<div class="entry"><b>${esc(rhKinds[kind])} · ${c.selected}/${c.population} current events sampled</b>
      <p>Sample dates in UTC — ${esc(reportPeriod(c.first,c.last))} · ${c.gaps} unsampled · ${c.outside} outside the window · ${c.undated} undated</p>
      <p class="quiet">${esc(c.limitation)}</p></div>`);
  }
  add(reportSection(2,'Rehearsal results'));
  add('<p class="quiet">Checks use illustrative rules or local revisions. Interviews reflect reviewer judgment. Check the actual procedure revision and original logs before relying on any result.</p>');
  if (!runs.length) add('<p>No rehearsal results included.</p>');
  for (const run of runs) {
    const proc = P.procedures.find(p=>p.id===run.procedureId);
    const current = rhCurrent(P,run), inWindow = rhInside(P,run.event);
    const evidence = run.evidenceId ? run.evidenceId+' r'+run.evidenceRev : 'Event reference only';
    const testName = [rhKinds[run.event.type], share('labels') && run.event.name,run.id,
      run.retestId && 'Retest of '+run.retestId].filter(Boolean).join(' · ');
    const when = rhDay(run.event.at);
    const notes = ['Practice '+displayId(run.practiceId)+' r'+run.practiceRev,simRuleLabel(run), proc?proc.id+' r'+proc.revision+' ('+proc.status+')':'No procedure attached', evidence,
      'Scope r'+run.scopeRev, 'Recorded '+rhDay(run.at), share('people') && run.reviewer].filter(Boolean).join(' · ');
    const flags = [proc&&(proc.status!=='Reviewed'||!proc.effective||proc.effective>when)&&'Draft or date not confirmed. For context only.',!current && 'Earlier snapshot. Review changed inputs.', !inWindow && (when?'Outside the current window.':'Missing event date.')].filter(Boolean).join(' ');
    add(`<div class="entry"><b>${esc(testName)} · ${esc(when||'Undated')}</b><p class="quiet">${esc(notes)}</p>
      ${flags?`<p class="warn">${esc(flags)}</p>`:''}
      ${reportTable(['Rule / source','Result','Observation'],[39,24,37],run.results.map(t=>[
        reportCell(t.rule,t.source),reportCell(t.status,'',t.status!=='Met'),esc(t.detail)
      ]))}</div>`);
  }
  add(reportSection(3,'Findings and retests'));
  if (!findings.length) add('<p>No findings included.</p>');
  if (hidden) add(`<p class="warn">${hidden} finding${hidden===1?'':'s'} withheld. Review the omissions with the sender.</p>`);
  for (const f of findings) {
    const t = runs.find(r=>r.id===f.runId).results.find(t=>t.key===f.key);
    const later = runs.filter(r=>r.retestId===f.id);
    const comparison = later.map(r=>r.id+' · '+r.results.find(k=>k.key===f.key).status);
    const state = f.closed ? 'Recorded closed' : 'Open';
    const line = [f.id,f.runId,displayId(f.practiceId), share('people') && (f.owner || 'Unassigned'),'Due '+(f.due||'date needed')].filter(Boolean);
    add(`<div class="entry">
      <b>${esc(line.join(' · '))}</b><p>${esc(t.rule)} — ${esc(t.status)} · <strong class="${f.closed?'':'warn'}">${state}</strong></p>
      <p>Retest — ${esc(comparison.join(' / ') || 'None included')}</p>
      ${share('actions') ? [['Cause',f.cause],['Immediate correction',f.correction],['Prevention',f.prevention],['Follow-up',f.followup]]
        .map(([label,value])=>`<p>${label} — ${esc(value||'Not recorded')}</p>`).join('') : ''}
    </div>`);
  }
  add(reportSection(4,'Evidence index'));
  add('<p class="quiet">References describe material in a separate repository. A link alone cannot establish sufficiency or historical timing.</p>');
  add(reportTable(['Record / revision','Coverage','Collected / review'],[42,33,25],
    items.map(x=>[reportCell(x.id+' r'+x.rev,[share('titles')&&x.title,share('refs')&&x.source,share('people')&&x.owner].filter(Boolean).join(' · ')),
      esc(reportPeriod(x.start,x.end)),reportCell(x.collected||'Unknown',[x.review&&'Review '+x.review,x.expires&&(isExpired(x)?'Expired ':'Expires ')+x.expires].filter(Boolean).join(' · '),isExpired(x))]),'No evidence included.'));
  add(reportSection(5,'Decisions by use'));
  add(reportTable(['Use / evidence','Practice and period','Decision'],[28,34,38],
    uses.map(u=>{
      const stale = isStale(u);
      return [reportCell(u.id,u.evidenceId+' r'+u.evidenceRev),
        reportCell(displayId(u.practiceId)+' r'+u.practiceRev+(shown.has(u.practiceId)?'':' · inactive'), reportPeriod(u.start,u.end)),
        reportCell(stale?'Reconsider · previously '+u.decision:u.decision,
          [validDate(u.date.slice(0,10)) && u.date.slice(0,10),share('people')&&u.reviewer,share('review')&&u.rationale].filter(Boolean).join(' · '),
          stale||u.decision!=='Sufficient')];
    }),'No evidence reviews included.'));
  add(reportSection(6,'Practice and requirement mapping'));
  add('<p class="quiet">Implementation answers and manual test results are self-reported. Each evidence use has its own decision. Suggested exercises do not establish implementation.</p>');
  add(reportTable(['Practice / obligation','Implementation / manual test','Evidence uses'],[44,30,26],
    practices.map(p=>{
      const builtIn = CONTENT.practices.find(d=>d.id===p.id && d.path===p.path && p.source!=='Customer');
      const title = builtIn?.title || (share('customer')?p.title:'Buyer requirement');
      const source = builtIn ? [paths[p.path],p.path==='soc'?(builtIn.category||'Security'):'',builtIn.ref].filter(Boolean).join(' · ')
        : paths[p.path]+' · Buyer term'+(share('customer')?' · '+p.ref+' · '+p.question:'');
      const decisions = uses.filter(u=>u.practiceId===p.id).map(u=>u.id);
      return [reportCell(title,[displayId(p.id)+' r'+p.rev,source].filter(Boolean).join(' · ')),
        reportCell(p.answer||'Unknown',[p.test||'Untested',p.answer==='Not applicable'&&share('reasons')&&p.reason].filter(Boolean).join(' · '),
          ['No','Unknown','Partly'].includes(p.answer)),esc(decisions.join(', ')||'None included')];
    }),'No active practices.'));
  const shared=reportState.path?[]:sharedGroups().filter(x=>new Set(scopedMembers(x).map(p=>p.path)).size>1);
  if(shared.length){
    add(reportSection(7,'Shared work across frameworks'));
    add('<p>Each row links practices to the same method. Each practice requires its own assessment. Method text and private notes are omitted.</p>');
    add(reportTable(['Method / revision','Linked practices'],[29,71],shared.map(x=>[
      esc(x.id+' r'+x.rev),esc(scopedMembers(x).map(p=>paths[p.path]+' · '+displayId(p.id)).join(' / '))])));
  }
  add(`<p class="quiet">${esc(included.map(k=>pathEdition[k]).join(' · '))}</p>`);
  return body.join('');
}

function reportDocument() {
  const packet = reportState.mode==='packet';
  const name = packet?'Review packet':'Management brief';
  const paper = reportState.paper==='A4'?'A4':'Letter';
  const css = document.getElementById('report-css').textContent.split('/* DOCUMENT */').pop();
  const footer = [P.demo?'Fictional example':'',P.id,name,today(),'ProofBench v'+VERSION,'Internal readiness material'].filter(Boolean).join(' · ');
  return `<!doctype html>
<html class="pb-paper" lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>${esc(footer)}</title>
<style>${css}
@page {
  size: ${paper} portrait; margin: 15mm 16mm 18mm;
  @bottom-left { content: "${P.demo?'Fictional example  /  ':''}ProofBench  /  ${name}  /  Internal readiness"; font: 8pt sans-serif; color: #455c55; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 8pt monospace; color: #455c55; }
}
</style></head><body>
${packet?reportPacket():reportBrief()}
<p class="quiet">Names are self-reported. ProofBench cannot authenticate signatures. This internal record offers no assurance opinion or certification.</p>
<div class="foot">${esc(footer)}</div>
</body></html>`;
}


// The CSV and backup are separate internal exports. Keep them out of the packet pipeline.
function reportPlanCSV() {
  const sc = reportScope();
  const header = ['material','project_id','project','scope','target','customer_deadline','scope_revision','generated','app_version','content_version',
    'kind','practice_id','title','source','reference','implementation','evidence_status','manual_test','priority','reason','next_action','owner',
    'due','dependencies','effort','next_review','collect_over_time','evidence_ids','run_id','finding_id','finding_state','retest_ids'];
  const base = [(P.demo?'FICTIONAL EXAMPLE / ':'')+'Internal readiness material',P.id,P.name,sc.paths,sc.dates,P.scope.deadline,P.scopeRev,today(),VERSION,P.contentVersion];
  const rows = [header];
  for (const {p,s} of reportTasks()) {
    rows.push([...base,'Practice',p.id,p.title,p.source,[paths[p.path],p.category,p.ref].filter(Boolean).join(' · '),p.answer,s.evidence,p.test,s.priority,s.why,s.action,p.owner,
      p.due,p.dependencies,p.effort,p.next,p.accumulate?'Yes':'No',useList(p.id).map(u=>u.evidenceId).join(' | '),'','','','']);
  }
  for (const f of P.findings.filter(inScope)) {
    const run = P.runs.find(x=>x.id===f.runId);
    const t = run.results.find(x=>x.key===f.key);
    const next = [f.correction,f.prevention,f.followup].filter(Boolean).join(' / ');
    rows.push([...base,'Finding',f.practiceId,t.rule,t.source,run.procedureId,'','','',f.closed?'Low':'High',t.status+' · '+t.detail,
      next || (f.closed?'Review retest':'Investigate, correct and retest'),f.owner,f.due,'','','','',run.evidenceId,run.id,f.id,
      f.closed?'Closed':'Open',P.runs.filter(r=>r.retestId===f.id).map(r=>r.id).join(' | ')]);
  }
  return '\ufeff'+csv(rows);
}

function reportCheck(kind,key,title,checked,disabled=false) {
  return `<label><input type="checkbox" data-rpt-${kind}="${esc(key)}" ${checked?'checked':''} ${disabled?'disabled':''}><span>${esc(title)}</span></label>`;
}
function reportSelection() {
  const c = reportChoices();
  const fields = reportFields.map(([key,label])=>reportCheck('field',key,label,reportState.fields.has(key))).join('');
  const evidence = P.evidence.filter(reportEligible).map(e=>reportCheck('record',e.id,[e.id,e.sensitivity,e.title].join(' · '),
    reportState.records.get(e.id) ?? e.sensitivity!=='Sensitive')).join('');
  const runs = P.runs.filter(packetIncludes).map(r=>reportCheck('run',r.id,[r.id,r.event.name,rhDay(r.event.at)].filter(Boolean).join(' · '),
    !c.omitted.has(r.id), c.omitted.has(r.id) && reportState.runs.get(r.id)!==false)).join('');
  return `<div class="pb-choices">
    ${P.paths.length>1?`<label for="rpt-path">Frameworks in this packet<select id="rpt-path"><option value="">All active frameworks</option>${P.paths.map(k=>`<option value="${k}" ${reportState.path===k?'selected':''}>${esc(paths[k])} only</option>`).join('')}</select></label>
      <p class="small muted">Changing the selection clears optional fields and sensitive record permissions. The private brief, CSV and backup cover the project.</p>`:''}
    <p>Share IDs, scope, dates, answers, review decisions, rules and results. Inactive practices and their reviews stay out. Check the preview before sharing.</p>
    <details><summary>Optional fields · <span id="rpt-field-count">${reportState.fields.size}</span> selected</summary>
      <p class="small muted">Text and references can identify people or reveal file paths. Private notes and location fields always stay out of the packet.</p>
      <div class="pb-options">${fields}</div>
    </details>
    ${evidence?`<details><summary>Choose evidence · ${P.evidence.filter(reportEligible).length} record${P.evidence.filter(reportEligible).length===1?'':'s'}</summary>
      <p class="small muted">Sensitive items start unchecked. Withholding a record also hides its reviews, linked runs, findings and retests.</p>
      <div class="pb-options">${evidence}</div></details>`:''}
    ${runs?`<details><summary>Choose rehearsals and findings · ${P.runs.filter(packetIncludes).length} run${P.runs.filter(packetIncludes).length===1?'':'s'}</summary>
      <p class="small muted">Each run includes its findings. A disabled run needs its evidence or the original run to be selected first.</p>
      <div class="pb-options">${runs}</div></details>`:''}
    <div class="row between"><span class="pb-count small" id="rpt-counts" role="status">${esc((c.partial?'Partial packet · ':'')+c.counts)}</span>
      <button type="button" class="link" data-rpt="reset">Reset selection</button></div>
    </div>`;
}
function reportsView() {
  if (reportState.project!==P.id || reportState.edited!==P.updated) {
    resetReports();
    reportState.project=P.id;
    reportState.edited=P.updated;
  }
  const packet = reportState.mode==='packet';
  return `<div class="pb-output stack">
    <div class="row between"><h2>Reports &amp; exports</h2>
      <div class="row">
        <button type="button" data-rpt="packet" aria-pressed="${packet}" class="${packet?'selected':''}">Review packet</button>
        <button type="button" data-rpt="brief" aria-pressed="${!packet}" class="${!packet?'selected':''}">Management brief</button>
      </div>
    </div>
    <section class="panel">
      <h3>${packet?'Choose what to share':'For internal use'}</h3>
      ${packet?reportSelection():'<p>This brief includes your request, assumptions, framework boundaries, risks, unresolved questions, owners and actions. Use the review packet to control what others see.</p>'}
      <div class="pb-commands">
        <button type="button" class="primary" data-rpt="save">Download ${packet?'packet':'brief'} HTML</button>
        <button type="button" data-rpt="print">Print / Save PDF</button>
        <label for="rpt-size">Paper</label>
        <select id="rpt-size"><option ${reportState.paper==='Letter'?'selected':''}>Letter</option><option ${reportState.paper==='A4'?'selected':''}>A4</option></select>
      </div>
      <p class="muted small">The HTML file contains the preview below. For PDF, turn off browser headers and footers to keep local paths out of the document.</p>
      <iframe id="rpt-view" title="${packet?'Review packet':'Management brief'} preview" sandbox="allow-same-origin allow-modals" srcdoc="${esc(reportDocument())}"></iframe>
    </section>
    <section class="panel stack">
      <h3>Private exports</h3>
      <p>These files ignore packet selections. Keep them inside your company.</p>
      <div class="grid">
        <div><button type="button" data-rpt="csv">Action plan CSV</button>
        <p class="small muted">All active practices, owners, dates, next steps and rehearsal findings, including corrective work.</p></div>
        <div><button type="button" data-rpt="backup">Project backup JSON</button>
        <p class="small muted">Full project and history, including sensitive notes and references. Original documents stay in your repository.</p></div>
      </div>
    </section>
  </div>`;
}
function refreshReportSelection() {
  const frame = document.getElementById('rpt-view');
  if (!frame) return;
  if (reportState.mode==='packet') {
    const c = reportChoices();
    document.getElementById('rpt-counts').textContent=(c.partial?'Partial packet · ':'')+c.counts;
    document.getElementById('rpt-field-count').textContent=reportState.fields.size;
    for (const box of document.querySelectorAll('[data-rpt-run]')) {
      const id = box.dataset.rptRun;
      box.checked=!c.omitted.has(id);
      box.disabled=!box.checked && reportState.runs.get(id)!==false;
    }
  }
  frame.srcdoc = reportDocument();
}
document.addEventListener('change', event=>{
  const box = event.target;
  if (!box.closest('.pb-output')) return;
  const d = box.dataset;
  if(box.id==='rpt-path'){
    const r=reportState;
    if(box.value&&!P.paths.includes(box.value))return;
    r.path=box.value;r.fields.clear();
    r.records=new Map([...r.records].filter(([,value])=>!value));
    r.runs=new Map([...r.runs].filter(([,value])=>!value));
    render();document.getElementById('rpt-path')?.focus({preventScroll:true});return;
  }
  if (d.rptField) {
    if (box.checked) reportState.fields.add(d.rptField);
    else reportState.fields.delete(d.rptField);
  } else if (d.rptRecord) reportState.records.set(d.rptRecord,box.checked);
  else if (d.rptRun) reportState.runs.set(d.rptRun,box.checked);
  else if (box.id==='rpt-size') reportState.paper=box.value;
  else return;
  refreshReportSelection();
});
document.addEventListener('click', event=>{
  const button = event.target.closest('[data-rpt]');
  if (!button || !P) return;
  const action = button.dataset.rpt;
  const frame = document.getElementById('rpt-view');
  const prefix = (P.demo?'FICTIONAL-':'')+'ProofBench-'+P.id+'-'+today()+'-';
  if (action==='csv') {
    download(prefix+'actions.csv',reportPlanCSV(),'text/csv');
    toast('Action plan download requested. Keep this file private.');
  } else if (action==='backup') backup();
  else if (action==='save') {
    download(prefix+reportState.mode+(reportState.mode==='packet'&&reportState.path?'-'+reportState.path:'')+'.html',frame.srcdoc,'text/html');
    toast('HTML download requested. Check the exported fields before sharing.');
  } else if (action==='print') {
    try {
      const loaded = frame.contentDocument;
      const approved = new DOMParser().parseFromString(frame.srcdoc,'text/html');
      if (!loaded?.querySelector('.foot') || !loaded.body.isEqualNode(approved.body)) throw Error();
      frame.contentWindow.print();
    } catch { toast('If the preview cannot print, download the HTML and print from your browser.'); }
  } else if (['packet','brief','reset'].includes(action)) {
    if (action==='reset') {
      reportState.fields.clear(); reportState.runs.clear(); reportState.records.clear();
    } else reportState.mode=action;
    render();
    document.querySelector('[data-rpt="'+action+'"]')?.focus({preventScroll:true});
  }
});
