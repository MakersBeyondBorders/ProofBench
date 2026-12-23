// Evidence collection and descriptive coverage. No source documents are retrieved.
function isExpired(e){return !!e?.expires&&e.expires<today()}
function reviewDue(e){return !!e.review&&e.review<=today()}
function evidenceAlerts(e){return isExpired(e)||reviewDue(e)}
function collectionActive(c){return c.practices.some(id=>selectedPractice(P,practice(id)))}
function collectionDue(c){return collectionActive(c)&&!c.paused&&c.next&&c.next<=today()}
function collectionAlerts(){return P.collections.filter(collectionDue).length+P.evidence.filter(evidenceAlerts).length}
function seedCollections(q){
  if(!q.demo)return;
  q.collections.push({id:'COL-TEST',name:'Release test records',owner:'Quality lead',next:'2026-12-20',days:30,
    practices:q.paths.includes('soc')?['release','quality-release']:['quality-release'],notes:'Collect the release list and reconcile each test reference.',paused:false,log:[]});
}
function evidenceProblems(e){
  const alerts=[],uses=P.uses.filter(u=>u.evidenceId===e.id&&inScope(u));
  if(isExpired(e))alerts.push('Expired '+e.expires);
  if(reviewDue(e))alerts.push('Review due '+e.review);
  if(!e.scope.trim())alerts.push('Describe the boundary');
  if(!e.owner.trim())alerts.push('Assign an owner');
  if(!uses.length)alerts.push('No active practice linked');
  if(uses.some(isStale))alerts.push('Reconsider an earlier use');
  if(uses.some(u=>u.decision==='Pending'))alerts.push('Decision pending');
  if(uses.some(u=>u.decision==='Insufficient'))alerts.push('Insufficient for at least one use');
  if(e.collected<e.end)alerts.push('Collection predates coverage end');
  return alerts;
}
function practicePicker(selected=[],name='practiceIds',options=activePractices()){
  return `<div class="picklist">${P.paths.map(k=>{
    const list=options.filter(p=>p.path===k);
    return list.length?`<h4>${paths[k]}</h4>${list.map(p=>tick(name,p.title,selected.includes(p.id),p.id)).join('')}`:'';
  }).join('')}</div>`;
}
function collectView(mode){
  inventoryPage=mode;
  if(page!=='evidence')go('evidence');else render();
}
function inventoryTabs(){
  const modes=[['inventory','Inventory · '+P.evidence.length],['collections','Schedule · '+P.collections.filter(collectionDue).length+' due'],['coverage','Coverage'],['registers','Supporting registers · '+P.records.length]];
  return `<div class="row">${modes.map(([id,title])=>btn('inventory',title,id,inventoryPage===id?'selected':'')).join('')}</div>`;
}
function scopeCoverage(p){
  const s=P.scope;
  if(s.type!=='Type II'||!s.start||!s.end||p.path!=='soc')return null;
  const valid=useList(p.id).filter(u=>u.decision==='Sufficient'&&!isStale(u));
  const first=Date.parse(s.start),last=Date.parse(s.end),day=86400000;
  const intervals=valid.map(u=>[Math.max(Date.parse(u.start),first),Math.min(Date.parse(u.end),last)]).filter(([start,end])=>end>=start).sort((a,b)=>a[0]-b[0]);
  let cursor=first,days=0,firstGap='';
  for(const [a,b] of intervals){
    if(a>cursor&&!firstGap)firstGap=new Date(cursor).toISOString().slice(0,10);
    if(b>=cursor)days+=1+(b-Math.max(cursor,a))/day;
    cursor=Math.max(cursor,b+day);
  }
  if(cursor<=last&&!firstGap)firstGap=new Date(cursor).toISOString().slice(0,10);
  return {days,total:1+(last-first)/day,firstGap};
}
function coverageView(){
  const keys=['Sufficient','Pending','Insufficient','Reconsider','Missing'],all=activePractices().filter(p=>!isExcluded(p));
  const flagged=P.evidence.filter(e=>evidenceProblems(e).length);
  return `<div class="stack">
    <article class="panel stack"><div class="row between"><h3>Evidence by framework</h3>${btn('coverageCSV','Coverage CSV','','','down')}</div>
      <p class="muted small">Each applicable practice counts once. Open a segment to inspect the matching practices. A revised or expired record takes precedence over earlier decisions.</p>
      ${P.paths.map(k=>{
        const a=all.filter(p=>p.path===k),counts=keys.map(key=>a.filter(p=>statusFor(p).evidence===key).length);
        return `<section class="stack thin"><div class="row between"><b>${paths[k]}</b><small>${counts[0]} / ${a.length} sufficient</small></div>
          <div class="coverage-bar" aria-hidden="true">${counts.map((n,i)=>n?`<span class="cov-${i}" style="flex:${n}"></span>`:'').join('')}</div>
          <div class="row">${keys.map((key,i)=>`<button class="link" data-act="statusDrill" data-id="${k}" data-sub="${key}"><i class="dot cov-${i}"></i>${key} · ${counts[i]}</button>`).join('')}</div></section>`;
      }).join('')}
    </article>
    ${P.scope.type==='Type II'&&P.scope.start&&P.scope.end?`<section class="panel stack"><h3>SOC 2 period coverage</h3>
      <p class="small muted">Union of dates on current Sufficient uses, clipped to the selected period. A gap is a prompt to check the agreed frequency. Event-driven controls may have only one applicable day. Date coverage alone cannot establish effective operation.</p>
      ${all.filter(p=>p.path==='soc').map(p=>{const c=scopeCoverage(p);return `<div class="row between">${btn('jump',p.title,p.id,'link')}<small>${c.days}/${c.total} days${c.firstGap?' · first uncovered '+c.firstGap:''}</small></div>`}).join('')}</section>`:''}
    <article class="panel stack"><h3>Record checks · ${flagged.length}/${P.evidence.length} need attention</h3>
      ${flagged.map(e=>`<div class="row between"><span>${esc(e.title)}<small class="muted block">${esc(evidenceProblems(e).join(' · '))}</small></span>${btn('evidenceGo','Inspect',e.id)}</div>`).join('')||'<p class="muted">No flagged records. Inspect original material before relying on it.</p>'}
    </article>
  </div>`;
}
function scheduleView(){
  const alerts=P.evidence.filter(evidenceAlerts),list=P.collections.filter(collectionActive).sort((a,b)=>(a.next||'z').localeCompare(b.next||'z'));
  return `<div class="stack">
    <section class="panel stack"><div class="row between"><h3>Collection schedule</h3>${btn('schedule','Schedule collection','','primary','plus')}</div>
      <p class="small muted">Connect a dated inventory record when you collect it. Each new use starts pending. Due dates appear here and on Overview when you open the project.</p>
      ${list.map(c=>`<article class="path-summary stack thin"><div class="row between"><b>${esc(c.name)}</b>${badge(c.paused?'Paused':!c.next?'Complete':(collectionDue(c)?'Due · ':'Next · ')+c.next,collectionDue(c)?'warn':'')}</div>
        <small>${esc(c.owner)} · ${c.days?'Every '+c.days+' days':'One time'} · ${esc(c.practices.map(id=>practice(id).title).join(' / '))}</small>
        ${c.notes?`<p class="small muted">${esc(c.notes)}</p>`:''}
        <div class="row">${c.next&&!c.paused?btn('collect','Record collection',c.id):''}${btn('schedule','Edit schedule',c.id,'link')}</div>
        ${c.log.length?`<details><summary>Previous collections · ${c.log.length}</summary>${c.log.slice().reverse().map(h=>`<div>${btn('evidenceGo',byId(P.evidence,h.evidenceId).title,h.evidenceId,'link')} · Logged ${esc(h.at.slice(0,10))} for ${esc(h.due)}</div>`).join('')}</details>`:''}</article>`).join('')||'<p>Set a first due date, owner and affected practices. Your team decides the interval.</p>'}
    </section>
    <section class="panel stack"><h3>Expirations & reviews · ${alerts.length}</h3>
      ${alerts.map(e=>`<div class="row between"><span>${esc(e.title)} · ${esc(isExpired(e)?'Expired '+e.expires:'Review due '+e.review)}</span>${btn('evidenceGo','Open record',e.id)}</div>`).join('')||'<p class="muted">No expired records or overdue reviews.</p>'}</section>
  </div>`;
}
let scheduleId='',bulkId='';
function scheduleForm(id){
  scheduleId=id;
  const c=byId(P.collections,id)||{};
  modal('Collection schedule',form('schedule',`
    ${field('name','What should be collected?',c.name,'text','required')}
    <div class="grid">${field('owner','Owner',c.owner,'text','required')}${field('next','Next due',c.next,'date','required')}
    ${field('days','Interval in days · 0 for one time',c.days??30,'number','required min="0" max="3660" step="1"')}${tick('paused','Pause collection',c.paused)}</div>
    <b>Practices that need this record</b>${practicePicker(c.practices)}
    ${field('notes','Collection instructions',c.notes,'area')}
    <small>Existing links stay in place. Practices outside the current scope are retained.</small>`,'Save schedule'));
}
function advanceDate(date,days){
  const next=new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10);
  requirePB(validDate(next),'That interval goes beyond the supported date range.');return next;
}
function collectionForm(id){
  scheduleId=id;
  const c=byId(P.collections,id),eligible=P.evidence.filter(e=>!isExpired(e)&&!c.log.some(h=>h.evidenceId===e.id));
  let following='';
  try{following=c.days?advanceDate(c.next,c.days):''}catch{return modal('Adjust the schedule','<p>Choose an earlier due date or a shorter interval before logging another collection.</p>')}
  const instructions=`<div class="notice">${esc(c.name)} · due ${esc(c.next)}<p>${c.days?'Next collection after this one · '+following:'One-time collection'}</p></div>`;
  if(!eligible.length)return modal('Collect a new record',instructions+`<p style="margin:1em 0">Add an unexpired inventory entry for this occurrence. Return to Schedule to record it.</p>${btn('addInventory','Add evidence')}`);
  modal('Record collection',form('collect',instructions+select('evidenceId','Collected record','',eligible.map(e=>[e.id,e.title+' · '+e.start]))+`<p>Use a distinct record per occurrence. New links will be pending for the active practices. Previous decisions stay independent.</p>`,'Confirm collection'));
}
function bulkForm(id,ids=[]){
  bulkId=id;const e=byId(P.evidence,id);
  const choices=activePractices().filter(p=>!isExcluded(p)&&!useList(p.id).some(u=>u.evidenceId===id));
  modal('Reuse evidence',choices.length?form('bulk',`<p>${esc(e.title)} · ${esc(e.start)} to ${esc(e.end)}</p><p>Every new use starts Pending. Inspect each original before deciding.</p>${practicePicker(ids,'practiceIds',choices)}`,'Create pending uses'):`<p>All active, applicable practices are already linked.</p>`);
}
function evidenceGo(id){
  inventoryPage='inventory';evidenceId=id;
  if(page!=='evidence')go('evidence');else render();bringDetail();
}
const collectionCommands={
  coverageList:()=>collectView('coverage'),collectionList:()=>collectView('collections'),evidenceGo,
  schedule:scheduleForm,collect:collectionForm,bulk:id=>bulkForm(id),addInventory(){closeModal();collectView('inventory');evidenceForm()},
  statusDrill(k,b){filteredPath(k,{applicable:'yes',evidence:b.dataset.sub})},
  coverageCSV(){
    const rows=[['project','framework','practice_id','title','evidence_status','uses','sufficient_days','period_days','first_gap','generated']];
    for(const p of activePractices().filter(p=>!isExcluded(p))){
      const c=scopeCoverage(p);rows.push([(P.demo?'FICTIONAL · ':'')+P.id,paths[p.path],p.id,p.title,statusFor(p).evidence,useList(p.id).length,c?.days??'',c?.total??'',c?.firstGap??'',today()]);
    }
    download((P.demo?'FICTIONAL-':'')+P.id+'-coverage.csv','\ufeff'+csv(rows),'text/csv');toast('Coverage CSV requested. Keep this file private.');
  }
};
const collectionTransactions={
  schedule(f,fd){
    const prior=byId(P.collections,scheduleId),practices=fd.getAll('practiceIds');
    requirePB(practices.length,'Choose a practice.');
    const inactive=prior?.practices.filter(id=>!selectedPractice(P,practice(id)))||[];
    const c={id:scheduleId||uid('COL'),name:f.name,owner:f.owner,next:f.next,notes:f.notes,days:Number(f.days),paused:!!f.paused,practices:[...practices,...inactive],log:prior?.log||[]};
    requirePB(Number.isInteger(c.days)&&c.days>=0&&c.days<=3660,'Check the collection interval.');
    if(c.days)advanceDate(c.next,c.days);
    if(prior)P.collections[P.collections.indexOf(prior)]=c;else P.collections.push(c);
    closeModal();commit('Scheduled evidence · '+c.name,prior);
  },
  collect(f){
    const c=byId(P.collections,scheduleId),e=byId(P.evidence,f.evidenceId),old=clone(c);
    requirePB(c.next&&!c.paused&&e&&!isExpired(e)&&!c.log.some(h=>h.evidenceId===e.id),'Choose an unused, unexpired record.');
    const next=c.days?advanceDate(c.next,c.days):'',links=newLinks(e,c.practices.filter(id=>selectedPractice(P,practice(id))&&!isExcluded(practice(id))));
    c.log.push({evidenceId:e.id,at:now(),due:c.next});c.next=next;P.uses.push(...links);
    closeModal();commit('Collected '+e.id+' · '+links.length+' pending uses',old);toast('Collection logged. '+links.length+' new uses to review.');
  },
  bulk(f,fd){
    const e=byId(P.evidence,bulkId),links=newLinks(e,fd.getAll('practiceIds'));
    requirePB(links.length,'Select at least one new use.');
    P.uses.push(...links);closeModal();commit('Created '+links.length+' pending uses for '+bulkId);
    evidenceGo(bulkId);
  }
};
