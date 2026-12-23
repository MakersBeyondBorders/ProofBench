// Reuse the description of a method, never another assessment's conclusion.
// These are topic suggestions, not an assertion of equivalence between standards.
const overlapTopics=[
  ['Change or release approval',['release','quality-release','isms-release','lab-report','aero-release','med-release','ot-release','soc1-release']],
  ['Supplier oversight',['vendors','supplier','isms-vendors','lab-supplier','aero-supplier','med-supplier','ot-vendors','cmmc-vendors','soc1-vendors','soc3-vendors']],
  ['Training and authorization',['onboarding','training','isms-training','lab-training','cmmc-training','aero-training']],
  ['Roles and accountability',['governance','qms-leadership','isms-leadership','lab-impartiality']],
  ['Risk decisions',['risk','qms-risk','isms-risk','med-risk','ot-risk']],
  ['Management review',['monitoring','qms-review','isms-review','lab-review']],
  ['Internal audit',['monitoring','qms-audit','isms-audit','lab-audit']],
  ['Access removal',['departure','isms-departure']],
  ['Access review',['access-review','isms-access','cmmc-access','ot-access','soc1-access']],
  ['Restoration',['restore','isms-restore','ot-restore']],
  ['Incident response',['incident','isms-incident','ot-incident','cmmc-incident','soc3-incident']],
  ['Scope and interfaces',['qms-scope','isms-scope','lab-scope']],
  ['Control of technical records',['drawing','isms-documents','lab-method']],
  ['Instrument calibration',['calibration','lab-calibration','aero-calibration']],
  ['Report traceability',['soc-output','inspection','lab-data']],
  ['Confidential information',['soc-classify','isms-assets','lab-confidentiality']],
  ['Corrective action',['corrective','isms-corrective','lab-corrective','aero-corrective','med-corrective']],
  ['Scope of service commitments',['soc3-boundary','soc1-scope','governance','isms-scope']],
  ['Design configuration',['qms-design','med-design','aero-drawing']],
  ['Release test evidence',['release','soc1-testing','soc3-testing','med-verification','aero-first']]
];
let sharedId='',sharedEdit='';
function scopedMembers(a){return a.practices.map(practice).filter(p=>selectedPractice(P,p))}
function sharedGroups(){return P.activities.filter(a=>scopedMembers(a).length>=1)}
function relevantActivities(p){return P.activities.filter(a=>a.practices.includes(p.id))}
function suggestedTopics(){
  return overlapTopics.map(([name,ids],i)=>({name,i,practices:ids.filter(id=>practice(id)&&selectedPractice(P,practice(id))&&!isExcluded(practice(id)))}))
    .filter(a=>new Set(scopedMembers(a).map(p=>p.path)).size>1&&!P.activities.some(x=>a.practices.every(id=>x.practices.includes(id))));
}
function sharedView(){
  const groups=sharedGroups(),x=byId(groups,sharedId)||groups[0],suggestions=suggestedTopics();
  sharedId=x?.id||'';
  if(P.paths.length<2)return `<article class="panel stack"><h3>Compare work across frameworks</h3><p>Add another framework to compare related practices. Existing work for inactive paths remains in the project.</p><div>${btn('scope','Edit request & dates','','primary')}</div></article>`;
  return `<div class="row between"><p>Describe a common method once. Decide what it proves for each requirement.</p>
    <div class="row">${groups.length?btn('shareCSV','Mapping CSV','','','down'):''}${btn('sharedNew','New shared practice','','primary','plus')}</div></div>
    <div class="split"><aside class="stack">
      ${groups.length?`<div class="register">${groups.map(g=>`<button data-act="sharedPick" data-id="${esc(g.id)}" aria-pressed="${g===x}"><span>${esc(g.name)}<small>${esc(scopedMembers(g).map(p=>paths[p.path]).join(' · '))}</small></span>${badge('r'+g.rev)}</button>`).join('')}</div>`:''}
      <section class="panel stack"><h3>Suggested overlaps</h3><p class="small muted">Start with a topic, then confirm which practices really use the same method. These suggestions do not imply equivalent requirements.</p>
      <div class="stack thin">${suggestions.map(t=>btn('sharedSuggest',t.name,t.i,'','plus')).join('')||'<small>No further topic suggestions for this scope.</small>'}</div></section>
    </aside>
    ${x?sharedDetail(x):`<article class="panel stack"><h3>Link a real process</h3><p>Choose a suggestion or start from scratch. For example, one training register might support laboratory authorization and a manufacturing qualification check. Those decisions remain independent.</p><div>${btn('sharedNew','Select practices')}</div></article>`}</div>`;
}
function sharedDetail(x){
  const members=scopedMembers(x),ev=P.evidence.filter(e=>P.uses.some(u=>u.evidenceId===e.id&&members.some(p=>p.id===u.practiceId)));
  return `<section class="panel stack" id="detail" tabindex="-1"><div class="row between"><div class="eyebrow">${esc(x.id)} · r${x.rev}</div>${btn('sharedEdit','Edit method',x.id)}</div>
    <h3>${esc(x.name)}</h3><p>${esc(x.method)}</p>
    <div class="row">${badge(x.owner||'Owner open')}${badge(x.frequency||'Interval open')}</div>
    <div class="row between"><h3>Independent checks</h3>${btn('sharedLink','Reuse evidence',x.id,'primary','plus')}</div>
    ${members.map(p=>{
      const uses=useList(p.id);
      return `<article class="path-summary stack thin">
        <div class="row between"><b>${paths[p.path]} · ${esc(p.title)}</b>${btn('jump','Assess',p.id,'link','right')}</div>
        <p>${esc(p.rule)}</p><div class="row">${badge('Implementation · '+p.answer)}${badge('Evidence · '+statusFor(p).evidence)}${badge('Test · '+p.test)}</div>
        ${uses.map(u=>`<div class="row between"><span class="small">${esc(u.evidenceId)} · ${esc(isStale(u)?'Reconsider':u.decision)}</span>${btn('review','Review use',u.id,'link')}</div>`).join('')}
      </article>`;
    }).join('')}
    ${members.length<x.practices.length?badge((x.practices.length-members.length)+' inactive links preserved','warn'):''}
    <div><b>${ev.length} distinct evidence record${ev.length===1?'':'s'}</b><div class="row">${ev.map(e=>btn('evidenceGo',e.title,e.id,'link')).join('')}</div></div>
  </section>`;
}
function sharedForm(item,edit=false){
  sharedEdit=edit?item.id:'';
  modal(edit?'Revise shared practice':'Create shared practice',form('activity',`
    ${field('name','Common practice',item.name,'text','required')}
    ${field('method','What actually happens?',item.method,'area','required placeholder="Describe the people, steps and record used across the selected practices."')}
    <div class="grid">${field('owner','Process owner',item.owner)}${field('frequency','When or how often',item.frequency)}</div>
    <b>Link at least two frameworks</b>${practicePicker(item.practices)}
    <small class="muted">The method appears beside each linked practice. Its own rule, answer and decision remain separate. Changing the method or its links flags affected tests and evidence for a new review. Earlier work stays in History.</small>`,edit?'Save revision':'Link practices'));
}
function activityLink(id){
  const x=byId(P.activities,id),members=scopedMembers(x).filter(p=>!isExcluded(p)),available=P.evidence.filter(e=>!isExpired(e)&&members.some(p=>!useList(p.id).some(u=>u.evidenceId===e.id)));
  if(!members.length)return modal('No applicable practices','<p>Review the scope and exclusions before linking evidence.</p>');
  if(!available.length)return modal('Add a fresh record',`<div class="stack"><p>No unexpired inventory entry has an unlinked use here. Add a record, then choose Reuse across practices.</p>${btn('addInventory','Add evidence','','primary')}</div>`);
  sharedEdit=id;
  modal('Reuse an inventory record',form('sharedLink',`<p>Select one record. Each linked practice gets a separate decision. Existing decisions stay intact.</p>
    ${select('evidenceId','Record','',available.map(e=>[e.id,e.title+' · '+e.id]))}
    <div class="notice" id="newTargets"></div>`,'Create pending uses'));
  const menu=$('#modal select');
  menu.onchange=()=>$('#newTargets').textContent='New uses · '+members.filter(p=>!useList(p.id).some(u=>u.evidenceId===menu.value)).map(p=>paths[p.path]+' / '+p.title).join(' · ');
  menu.onchange();
}
function activityCSV(){
  const rows=[['project','activity_id','revision','shared_practice','process_owner','method','frequency','framework','practice_id','requirement','implementation','test','evidence_id','use_id','decision','reviewer','checked']];
  for(const x of sharedGroups())for(const p of scopedMembers(x)){
    const uses=useList(p.id);
    for(const u of uses.length?uses:[null])rows.push([(P.demo?'FICTIONAL · ':'')+P.id,x.id,x.rev,x.name,x.owner,x.method,x.frequency,paths[p.path],p.id,p.title,p.answer,p.test,u?.evidenceId,u?.id,u?(isStale(u)?'Reconsider':u.decision):'Missing',u?.reviewer,u?.date]);
  }
  download((P.demo?'FICTIONAL-':'')+P.id+'-shared-practices.csv','\ufeff'+csv(rows),'text/csv');
  toast('Mapping requested. Keep this internal CSV private.');
}
function demoShared(q){
  if(q.paths.includes('quality')&&q.paths.includes('soc'))q.activities.push({id:'COMMON-01',name:'Review release records',method:'Match the production build with its test log before authorizing a deployment or a shipment. Confirm the separate buyer release authority on the traveler.',practices:['release','quality-release'],owner:'Quality lead',frequency:'Every release',rev:1});
}
const sharedCommands={
  sharedNew:()=>sharedForm({}),sharedEdit:id=>sharedForm(byId(P.activities,id),true),
  sharedSuggest:i=>sharedForm(suggestedTopics().find(t=>t.i===Number(i))),
  sharedPick(id){sharedId=id;overviewMode='shared';page='overview';render();bringDetail()},
  sharedLink:activityLink,shareCSV:activityCSV
};
const sharedTransactions={
  sharedLink(f){
    const x=byId(P.activities,sharedEdit),e=byId(P.evidence,f.evidenceId);
    const links=newLinks(e,scopedMembers(x).filter(p=>!isExcluded(p)).map(p=>p.id));
    requirePB(links.length,'Choose another record.');P.uses.push(...links);
    closeModal();commit('Linked '+e.id+' to '+links.length+' practices · '+x.id);bringDetail();
  },
  activity(f,fd){
    const prior=byId(P.activities,sharedEdit),ids=fd.getAll('practiceIds');
    requirePB(new Set(ids.map(id=>practice(id).path)).size>=2,'Select practices under at least two active frameworks.');
    const inactive=prior?.practices.filter(id=>!selectedPractice(P,practice(id)))||[];
    const x={id:prior?.id||uid('SHARED'),rev:(prior?.rev||0)+1,name:f.name,method:f.method,owner:f.owner,frequency:f.frequency,practices:[...ids,...inactive]};
    const changed=prior&&(x.method!==prior.method||x.frequency!==prior.frequency||[...x.practices].sort().join()!==[...prior.practices].sort().join());
    const affected=changed?Array.from(new Set([...x.practices,...prior.practices])).map(practice):[];
    const before=prior?{activity:prior,practices:clone(affected)}:null;
    for(const p of affected){p.rev++;p.test='Untested'}
    if(prior)P.activities[P.activities.indexOf(prior)]=x;else P.activities.push(x);
    sharedId=x.id;closeModal();commit('Shared practice '+x.id+' r'+x.rev,before);bringDetail();
  }
};
