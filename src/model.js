// Schema 3. The v1 starter is kept verbatim so old project guidance can remain pinned.
const LEGACY_CONTENT=CONTENT.version;
const BASE_IDS=new Set(CONTENT.practices.map(d=>d.id));
CONTENT.practices.push(...EXT.practices);
CONTENT.sources.push(...EXT.sources);
const V2_CONTENT=EXT.version;
const V2_PATHS=['soc','quality','isms','lab'];
const V2_IDS=new Set(CONTENT.practices.map(d=>d.id));
CONTENT.practices.push(...SECTORS.practices);
CONTENT.sources.push(...SECTORS.sources);
CONTENT.version='2026.12.23-r3';
const coverageNotes={...EXT.covers,...SECTORS.covers};
CONTENT.sources.find(s=>s.id==='tsc').limits='Selected Security and optional category exercises. Pinned version 1 projects cover selected Security topics only. Timing rules are local illustrations.';
const releaseLabels=paths;
const pathNames={soc:'Service controls',quality:'Quality management',isms:'Information security',lab:'Laboratory competence',aero:'First article and release',med:'US device quality',cmmc:'Contract readiness',ot:'Remote maintenance',soc1:'Financial reporting controls',soc3:'General-use reporting'};
const pathEdition={...SECTORS.editions,soc:'2017 TSC · 2022 points of focus / 2018 DC · 2022 guidance',quality:'ISO 9001:2026',isms:'ISO/IEC 27001:2022 · Amd 1:2024',lab:'ISO/IEC 17025:2017'};
const pathIcons={soc:'shield',quality:'factory',isms:'key',lab:'lab',aero:'plane',med:'pulse',cmmc:'shield',ot:'factory',soc1:'ledger',soc3:'globe'};
function selectedPractice(q,d){
  return q.paths.includes(d.path)&&(!d.category||q.scope.categories.includes(d.category));
}
function allowedDefinition(q,d){
  return q.contentVersion===CONTENT.version||(q.contentVersion===V2_CONTENT?V2_IDS:BASE_IDS).has(d.id);
}
function availableDefs(q){
  return CONTENT.practices.filter(d=>selectedPractice(q,d)&&allowedDefinition(q,d));
}
function initExtras(q){
  q.savedFilters=[];q.collections=[];q.activities=[];
  q.boundaries=Object.fromEntries(Object.keys(paths).map(k=>[k,{owner:'',boundary:'',target:''}]));
  q.evidence.forEach(e=>e.expires='');
  initAssurance(q);initSimulator(q);initEdition3(q);
  return q;
}
function initEdition3(q){
  initExchange(q);initRegisters(q);q.cases=[];
}
function openV2(raw){
  const q=clone(raw);
  requirePB(q?.version==='2.0.0'&&[LEGACY_CONTENT,V2_CONTENT].includes(q.contentVersion),'Unsupported version 2 catalog.');
  requirePB(q.paths.every(k=>V2_PATHS.includes(k))&&Object.keys(q.boundaries).every(k=>V2_PATHS.includes(k)),'Unexpected v2 framework.');
  for(const k of Object.keys(paths))if(!V2_PATHS.includes(k))q.boundaries[k]={boundary:'',owner:'',target:''};
  initEdition3(q);q.version=VERSION;
  q.history.push({at:now(),description:'Copied from v2.0.0 · Original content retained'});
  return validateProject(q);
}
function openLegacy(raw){
  const q=clone(raw);
  requirePB(q?.version==='1.0.0'&&q.contentVersion===LEGACY_CONTENT,'Unsupported legacy edition. Keep the original backup.');
  requirePB(q.paths.every(k=>['soc','quality'].includes(k))&&q.practices.every(d=>BASE_IDS.has(d.id)||d.source==='Customer'),'Unexpected module in version 1.');
  q.version=VERSION;
  initExtras(q);
  q.history.push({at:now(),description:'Copied from v1.0.0 · Original content retained'});
  return validateProject(q);
}
function activePaths(q){return q.contentVersion===LEGACY_CONTENT?['soc','quality']:q.contentVersion===V2_CONTENT?V2_PATHS:Object.keys(paths)}
function projectDescription(q,k){
  if(q.contentVersion===LEGACY_CONTENT)return k==='soc'?CONTENT.socIntro:CONTENT.qualityIntro;
  if(k==='soc')return CONTENT.socIntro.split('This starter')[0]+EXT.covers.soc;
  if(k==='quality')return 'Trace a buyer order from drawing through shipment. '+EXT.covers.quality;
  return (EXT.intros[k]||SECTORS.intros[k])+' '+coverageNotes[k];
}
function linkedRule(q,id){
  const type=Object.keys(simPractices).find(k=>simPractices[k].includes(id));
  return type?simLatest(q,type):null;
}
function validateExtras(q){
  const ok=requirePB;
  const known=new Set(q.practices.map(p=>p.id)),eids=new Set(q.evidence.map(e=>e.id));
  const list=(a,limit=20000)=>{
    ok(Array.isArray(a)&&a.length<=limit&&a.every(x=>validId(x.id))&&new Set(a.map(x=>x.id)).size===a.length,'Invalid or duplicate item.');
  };
  const strings=(o,fields)=>ok(fields.every(k=>typeof o[k]==='string'),'An expected text field is missing.');
  const members=(x,min=1)=>ok(Array.isArray(x)&&x.length>=min&&new Set(x).size===x.length&&x.every(k=>known.has(k)),'Check linked practice IDs.');
  list(q.savedFilters,200);
  const fields=['query','practice','owner','path','answer','evidence','test','due','priority','sort','exception','urgent','applicable','category','attention'];
  for(const f of q.savedFilters){
    ok(typeof f.name==='string'&&f.name.trim()&&f.values&&!Array.isArray(f.values)&&typeof f.values==='object');
    ok(Object.entries(f.values).every(([k,v])=>fields.includes(k)&&typeof v==='string'),'Invalid filter.');
    ok(!f.values.practice||known.has(f.values.practice));ok(!f.values.path||Object.hasOwn(paths,f.values.path));
  }
  for(const k of Object.keys(paths)){const v=q.boundaries[k];strings(v,['owner','boundary']);ok(validDate(v.target))}
  ok(q.paths.every(k=>activePaths(q).includes(k)));
  ok(q.practices.every(d=>activePaths(q).includes(d.path)&&(allowedDefinition(q,d)||d.source==='Customer')),'Check the pinned catalog and practices.');
  for(const e of q.evidence)ok(validDate(e.expires)&&(!e.expires||e.expires>=e.start),'Check the evidence expiration date.');
  list(q.collections);
  for(const c of q.collections){
    members(c.practices);strings(c,['name','owner','next','notes']);
    ok(c.name.trim()&&c.owner.trim()&&validDate(c.next)&&Number.isInteger(c.days)&&c.days>=0&&c.days<=3660&&typeof c.paused==='boolean'&&Array.isArray(c.log));
    ok(c.next||(!c.days&&c.log.length));
    for(const h of c.log)ok(eids.has(h.evidenceId)&&validStamp(h.at)&&validDate(h.due)&&h.due,'Broken collection history.');
  }
  list(q.activities);
  for(const x of q.activities){
    members(x.practices,2);strings(x,['name','owner','method','frequency']);
    ok(x.name.trim()&&x.method.trim()&&Number.isSafeInteger(x.rev)&&x.rev>=1);
    ok(new Set(x.practices.map(k=>byId(q.practices,k).path)).size>=2,'A shared practice must span two frameworks.');
  }
  validateAssurance(q);validateSimulator(q);validateRegisters(q);validateExchange(q);validateCases(q);
  for(const u of q.uses)if(u.ruleId!==undefined&&u.ruleId!==''){
    const rule=byId(q.simulator.policies,u.ruleId);
    ok(rule&&simPractices[rule.type].includes(u.practiceId),'Unknown rule for this evidence review.');
  }
}
function copyLegacySlot(key){
  try{
    requirePB(key.startsWith(OLD_PREFIX)||key.startsWith(V2_PREFIX));
    const q=(key.startsWith(OLD_PREFIX)?openLegacy:openV2)(JSON.parse(readLocal(key)));
    previewRestore(q);
  }catch(e){toast('Could not copy that project. '+e.message)}
}
function previewRestore(q,el){
  pending=q;
  const pinned=q.contentVersion!==CONTENT.version;
  const info=`<div class="notice">${q.demo?'Fictional · ':''}${esc(q.name)} · ${esc(q.id)}
    <p>${q.practices.length} practices · ${q.evidence.length} record${q.evidence.length===1?'':'s'} · ${q.uses.length} use${q.uses.length===1?'':'s'} · ${q.runs.length} run${q.runs.length===1?'':'s'} · ${q.history.length} history entries</p>
    <p>${q.collections.length} collections · ${q.activities.length} shared practices · ${q.procedures.length+q.policies.length} document entries</p>
    <p>Content ${esc(q.contentVersion)} · Private notes included</p></div>
    ${pinned?'<p>Version '+(q.contentVersion===LEGACY_CONTENT?'1':'2')+' guidance will stay pinned. To expand it later, review the additions in Scope. The original file and stored copies stay intact.</p>':''}
    ${btn('restore','Restore as new copy','','primary')}`;
  if(el)el.innerHTML=info;else modal('Copy an earlier project',`<div class="stack">${info}</div>`);
}
function upgradeDialog(){
  const extra=availableDefs({...P,contentVersion:CONTENT.version}).filter(d=>!practice(d.id));
  modal('Review content update',`<div class="stack"><p>Change the selected content from ${esc(P.contentVersion)} to ${esc(CONTENT.version)} in this copy. Your answers and original references stay intact. Added practices start as Unknown. Recheck uses and events against the new scope revision.</p>
    <p>The expanded catalog lets you add ${Object.keys(paths).filter(k=>!activePaths(P).includes(k)).map(k=>paths[k]).join(', ')} through Edit request & dates. No other path will be selected automatically.</p>
    <details open><summary>${extra.length} new exercises for this scope</summary><ul>${extra.map(d=>`<li>${esc(paths[d.path])} · ${esc(d.title)}</li>`).join('')}</ul></details>
    <div class="row">${btn('upgrade','Adopt expanded content','','primary')}${btn('dismiss','Keep current content')}</div></div>`);
}
function upgradeContent(){
  requirePB(P.contentVersion!==CONTENT.version);
  const previous={scopeRev:P.scopeRev,contentVersion:P.contentVersion};
  P.contentVersion=CONTENT.version;P.scopeRev++;
  P.practices.push(...availableDefs(P).filter(d=>!practice(d.id)).map(starter));
  closeModal();commit('Adopted expanded content '+CONTENT.version,previous);
}
function coverageByPractice(p,q=P){
  const uses=q.uses.filter(u=>u.practiceId===p.id);
  if(!uses.length)return 'Missing';
  if(uses.some(u=>isStale(u)))return 'Reconsider';
  if(uses.some(u=>u.decision==='Insufficient'))return 'Insufficient';
  if(uses.some(u=>u.decision==='Pending'))return 'Pending';
  return 'Sufficient';
}
function newLinks(e,ids){
  return ids.filter(id=>!useList(id).some(u=>u.evidenceId===e.id)).map(id=>({
    id:uid('USE'),evidenceId:e.id,practiceId:id,decision:'Pending',reviewer:'',rationale:'',
    start:e.start,end:e.end,date:now(),scopeRev:P.scopeRev,evidenceRev:e.rev,practiceRev:practice(id).rev,ruleId:linkedRule(P,id)?.id||''
  }));
}
