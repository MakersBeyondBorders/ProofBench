// Setup uses one form for three short steps. Only the final submit creates a slot.
let wizardStep=0, overviewMode='progress';
const buyerPath=()=>P.paths.includes('quality')?'quality':P.paths[0];
function resetOverview(){overviewMode='progress';sharedId=sharedEdit=''}
function startDialog(path){
  edition=path;
  const cards=Object.keys(paths).map(k=>`<section class="pickbox">${tick(k,paths[k],k===path)}<span class="muted small">${esc(pathNames[k])}</span></section>`).join('');
  modal('New assessment',`<form class="stack guard" data-pb="new">
    <div class="steps">${['Request','Frameworks','Review'].map((s,i)=>`<b>${i+1} · ${s}</b>`).join('')}</div>
    <section id="w1" class="stack">
      ${cautionText([path])?`<div class="notice small">${esc(cautionText([path]))}</div>`:''}
      <div class="row">${ico(pathIcons[path],24)}<h3>${paths[path]} · ${pathNames[path]}</h3></div>
      ${field('name',({soc:'Service name',quality:'Product or process',lab:'Laboratory or test service',isms:'Organization or business unit'})[path]||'Project name or neutral alias','','text','autofocus required')}
      ${field('request','Customer request or internal objective','','area','placeholder="Enter what you need to demonstrate, in your own words."')}
      ${field('deadline','Customer deadline (optional)','','date')}
    </section>
    <section id="w2" class="stack" hidden><h3>Which assessments belong together?</h3>
      <div class="grid wizard-paths">${cards}</div><div id="wizardCaution" class="notice small" hidden></div><p class="small muted">Shared evidence keeps separate decisions for each practice. You can adjust scope later.</p>
      <section id="wizardSOC" class="stack">${select('type','Requested SOC 2 report','Unsure',[['Unsure','I’m unsure'],['Type I','Type I · as of a date'],['Type II','Type II · over a period']])}
        <div id="wAsOf">${field('asOf','As-of date','','date')}</div>
        <div id="wPeriod" class="grid">${field('start','Period start','','date')}${field('end','Period end','','date')}</div>
        <div><b>Requested categories</b><div class="row">${CONTENT.categories.map((c,i)=>tick('categories',c.name,!i,c.name,i?'':'disabled')).join('')}</div></div>
      </section>
    </section>
    <section id="w3" class="stack" hidden></section>
    <div role="alert" class="error bad"></div>
    <div class="row between"><div>${btn('wizBack','Back','','plain','back')}${btn('dismiss','Cancel','','link')}</div><button class="primary" type="submit" id="wizardNext">Continue</button></div>
  </form>`);
  $('#modal form').onchange=wizardDates;wizardDates();wizardPage(1);
}
function wizardDates(){
  const el=$('#modal form').elements;
  setCaution('#wizardCaution',el);
  $('#wizardSOC').hidden=!el.soc.checked;
  $('#wAsOf').hidden=el.type.value!=='Type I';
  $('#wPeriod').hidden=el.type.value!=='Type II';
}
function wizardPage(n){
  wizardStep=n;$('#modal .error').textContent='';
  for(let i=1;i<=3;i++){
    $('#w'+i).hidden=n!==i;
    document.querySelectorAll('#modal .steps b')[i-1].classList.toggle('current',n===i);
  }
  $('[data-act=wizBack]').hidden=n===1;
  $('#wizardNext').textContent=n===3?'Create assessment':'Continue';
  dialog.scrollTop=0;
  (n===3?$('#wizardNext'):$('#w'+n+' input')).focus({preventScroll:true});
}
function finishWizard(f,fd){
  if(wizardStep===1)return wizardPage(2);
  const keys=Object.keys(paths).filter(k=>f[k]);
  requirePB(keys.length,'Choose at least one framework.');
  const cat=['Security',...fd.getAll('categories')],q=newProject(f.name,keys,f.type,f.request,false,cat);
  const s=q.scope;s.deadline=f.deadline;
  if(s.type==='Type I')s.asOf=f.asOf;
  if(s.type==='Type II'){s.start=f.start;s.end=f.end;requirePB(!s.start||!s.end||s.start<=s.end,'The end must follow or equal the start.')}
  if(wizardStep===2){
    $('#w3').innerHTML=`<h3>${esc(q.name)}</h3><p>${esc(s.request||'Customer request still open')}</p>
    <div class="notice"><b>${q.practices.length} practices · ${keys.length} framework${keys.length===1?'':'s'}</b>
    <p>${esc(s.type?'SOC 2 · '+s.type+' · '+cat.join(', ')+' · ':'')}Deadline ${esc(s.deadline||'open')}</p></div>
    ${keys.map(k=>`<div><b>${paths[k]} · ${q.practices.filter(p=>p.path===k).length} practices</b><p class="small muted">${esc(projectDescription(q,k))}</p></div>`).join('')}
    <p>${s.type==='Unsure'?'Your next step is to clarify the request. A customer question will be ready to copy.':'Next, define each boundary and review your first practice.'}</p>
    <small class="muted">This creates a separate local project. No answers, evidence or conclusions are assumed.</small>`;
    return wizardPage(3);
  }
  validateProject(q);closeModal();activate(q);
}
function pathStats(k){
  const all=activePractices().filter(p=>p.path===k),a=all.filter(p=>!isExcluded(p));
  return {all,a,answered:all.filter(p=>p.answer!=='Unknown').length,implemented:a.filter(p=>p.answer==='Yes').length,
    adequate:a.filter(p=>statusFor(p).evidence==='Sufficient').length,missing:a.filter(p=>statusFor(p).evidence==='Missing').length,
    unknown:a.filter(p=>p.answer==='Unknown').length,met:a.filter(p=>p.test==='Met').length,open:P.findings.filter(f=>!f.closed&&inScope(f)&&practice(f.practiceId).path===k).length};
}
function progressLine(label,n,total,action,id,sub=''){
  return `<button class="progress-row" data-act="${action}" data-id="${esc(id)}" data-sub="${esc(sub)}">
    <span>${esc(label)}</span><progress aria-label="${esc(label)}" max="${Math.max(1,total)}" value="${n}"></progress>
    <b>${n}/${total}</b>${ico('chev',15)}</button>`;
}
function nextActions(){
  const issues=scopeIssues(),a=activePractices(),summary=assuranceSummary();
  const actions=[],findings=P.findings.filter(f=>inScope(f)&&!f.closed).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));
  const gap=a.find(p=>p.answer==='No'||p.answer==='Partly'),unknown=a.find(p=>p.answer==='Unknown');
  const due=a.filter(p=>statusFor(p).overdue||statusFor(p).recurring);
  const collect=collectionAlerts();
  if(issues.length)actions.push(['go','scope','Clarify scope',issues[0]]);
  if(findings.length)actions.push(['finding',findings[0].id,'Follow up on '+findings.length+' open finding'+(findings.length===1?'':'s'),practice(findings[0].practiceId).title+' · '+(findings[0].owner||'Assign owner')+' · '+(findings[0].due||'Set a date')]);
  if(due.length)actions.push(['due','','Review '+due.length+' due practices','Check deadlines and scheduled reviews.']);
  if(summary.highRisks)actions.push(['riskList','','Review risk treatments',summary.highRisks+' high risk rating'+(summary.highRisks===1?'':'s')+' to examine.']);
  if(collect)actions.push(['collectionList','','Check the evidence queue',collect+' evidence alert'+(collect===1?'':'s')+' for collection, review or expiration.']);
  if(summary.pendingDocs||summary.dueDocs)actions.push(['docList','','Review documents',summary.pendingDocs+' pending · '+summary.dueDocs+' due']);
  if(casePaths().length){
    const open=activeCases().filter(x=>caseStatus(x)!=='Reviewed').length;
    actions.push(['overviewTab','cases',open?'Review '+open+' open walkthrough'+(open===1?'':'s'):'Trace a sample through the process','Inspect a record at each step and assign follow-up.']);
  }
  if(P.paths.some(k=>['isms','lab'].includes(k)))actions.push(['overviewTab','registers','Review specialist registers',registerSummary().join(' · ')||'Record applicability or compare laboratory results.']);
  if(gap)actions.push(['jump',gap.id,gap.title,statusFor(gap).action]);
  if(unknown)actions.push(['jump',unknown.id,'Next question · '+unknown.title,unknown.question]);
  if(!actions.length)actions.push(['go','reports','Inspect the review packet','Check any unknowns or exclusions before sharing.']);
  return actions;
}
function overviewView(){
  const a=activePractices(),s=assuranceSummary(),open=P.findings.filter(f=>inScope(f)&&!f.closed),x=a.filter(p=>!isExcluded(p)),due=collectionAlerts();
  const todo=nextActions(),done=a.filter(p=>p.answer!=='Unknown').length;
  return `<div class="stack">
    <div class="row between"><h2>Assessment overview</h2><div class="row">
    ${btn('overviewTab','Progress','progress',overviewMode==='progress'?'selected':'')}
    ${btn('overviewTab','Shared practices','shared',overviewMode==='shared'?'selected':'','shared')}
    ${P.paths.some(k=>['lab','isms'].includes(k))?btn('overviewTab','Registers','registers',overviewMode==='registers'?'selected':'','ledger'):''}
    ${casePaths().length?btn('overviewTab','Walkthroughs','cases',overviewMode==='cases'?'selected':'','casework'):''}</div></div>
    ${overviewMode==='registers'?registersView():overviewMode==='cases'?casesView():overviewMode==='shared'?sharedView():`
    <div class="ov-grid">
      <section class="stack panel"><div class="row between"><h3>Progress by framework</h3>${btn('go','Edit scope','scope','link','scope')}</div>
        <p class="small muted">${done} of ${a.length} questions answered, including ${a.length-x.length} exclusions. Evidence and test counts use applicable practices.</p>
        ${P.paths.map(k=>{
          const t=pathStats(k),m=P.boundaries[k];
          return `<article class="path-summary"><div class="row between"><h3>${ico(pathIcons[k],20)} ${paths[k]}</h3>${btn('pathView','Open register',k,'link','right')}</div>
          <p class="small muted">${esc([m.owner,m.target,m.boundary].filter(Boolean).join(' · ')||pathNames[k])}</p>
          ${progressLine('Answered',t.answered,t.all.length,'progressFilter',k,'answered')}
          ${progressLine('Implemented',t.implemented,t.a.length,'progressFilter',k,'implemented')}
          ${progressLine('Evidence sufficient',t.adequate,t.a.length,'progressFilter',k,'adequate')}
          ${progressLine('Manual tests met',t.met,t.a.length,'progressFilter',k,'met')}
          </article>`;
        }).join('')}
        <p class="small muted">Each bar counts recorded decisions. An answered question may identify a gap. No score predicts an audit result.</p>
      </section>
      <aside class="stack">
        <section class="panel stack"><div class="row between"><h3>Next actions</h3>${badge('Due '+(P.scope.deadline||'date open'))}</div>
          <div class="action-queue">${todo.map(([act,id,title,why],i)=>`<button data-act="${act}" data-id="${esc(id)}"><em>${i+1}</em><span>${esc(title)}<small>${esc(why)}</small></span>${ico('chev')}</button>`).join('')}</div></section>
        <section class="panel stack"><h3>Work to review</h3><div class="stats mini">
          ${[['riskList',s.openRisks,'Open risks'],['docList',s.dueDocs,'Documents due'],['collectionList',due,'Evidence alerts'],['findings',open.length,'Open findings']].map(([act,n,label])=>`<button data-act="${act}" data-id=""><b>${n}</b>${label}</button>`).join('')}</div>
          <div class="row">${btn('coverageList','Evidence coverage','','link')}${btn('go','Preview packet','reports','link')}</div>
        </section>
      </aside>
    </div>`}
  </div>`;
}
function filteredPath(k,more={}){
  page='assess';clearFilters();filters={path:k,...more};render();window.scrollTo(0,0);
}
function boundariesDialog(){
  const fields=P.paths.map(k=>{
    const m=P.boundaries[k];
    return `<article class="stack"><h3>${paths[k]}</h3><p class="small muted">${esc(pathEdition[k])}</p>
      ${field(k+'-boundary','Sites, services, products or methods in scope',m.boundary,'area')}
      <div class="grid">${field(k+'-owner','Lead',m.owner)}${field(k+'-target','Internal review target',m.target,'date')}</div></article>`;
  }).join('');
  modal('Framework boundaries',form('boundaries',fields+'<small>Changing these details creates a new scope revision. Recheck earlier evidence and samples.</small>','Save boundaries'));
}
function savedDialog(){
  modal('Saved filters',`<div class="stack">${Object.values(filters).some(Boolean)?form('saveFilter',field('name','Name this view','','text','required')+'<p class="small muted">Saves the current matching rules. New and updated practices will be included when they match.</p>','Save current filters'):'<p>Set filters or choose a count to save a view.</p>'}
    ${P.savedFilters.map(f=>`<div class="row between">${btn('loadFilter',f.name,f.id,'link','filter')}${btn('removeFilter','Remove',f.id)}</div>`).join('')}</div>`);
}
const overviewCommands={
  wizBack:()=>wizardPage(Math.max(1,wizardStep-1)),overviewTab:k=>{overviewMode=k;render()},
  riskList:()=>openAssurance('risks'),docList:()=>openAssurance('documents'),
  pathView:k=>filteredPath(k),
  progressFilter(k,b){
    const m={answered:{attention:'answered'},implemented:{answer:'Yes'},adequate:{evidence:'Sufficient',applicable:'yes'},met:{test:'Met',applicable:'yes'}};
    filteredPath(k,m[b.dataset.sub]);
  },
  boundaries:boundariesDialog,saved:savedDialog,
  loadFilter(id){filters=clone(byId(P.savedFilters,id).values);focused='';closeModal();render()},
  removeFilter(id){if(confirm('Remove this saved filter? Assessment data stays intact.')){const old=byId(P.savedFilters,id);P.savedFilters=P.savedFilters.filter(f=>f!==old);closeModal();commit('Removed saved filter',old)}}
};
const overviewTransactions={
  boundaries(f){
    const prior=clone(P.boundaries),next=clone(prior);
    for(const k of P.paths)for(const key of ['boundary','owner','target'])next[k][key]=f[k+'-'+key];
    closeModal();if(JSON.stringify(prior)===JSON.stringify(next))return;
    P.boundaries=next;P.scopeRev++;commit('Edited framework boundaries',{boundaries:prior,scopeRev:P.scopeRev-1});
  },
  saveFilter(f){
    requirePB(!P.savedFilters.some(x=>x.name.toLowerCase()===f.name.toLowerCase()),'Choose a distinct name.');
    requirePB(P.savedFilters.length<200,'Remove an unused saved filter first.');
    P.savedFilters.push({id:uid('VIEW'),name:f.name,values:clone(filters)});closeModal();commit('Saved register filter · '+f.name);
  }
};
