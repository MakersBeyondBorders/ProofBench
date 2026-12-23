// Project model and local persistence. Storage slots are separate from project identities.
const VERSION='3.0.0', PREFIX='proofbench.v3.', OLD_PREFIX='proofbench.v1.', V2_PREFIX='proofbench.v2.', CURRENT='pb.v3.current', THEME='pb.theme';
const answers=['Yes','Partly','No','Unknown','Not applicable'], outcomes=['Untested','Met','Exception','Insufficient evidence'];
const paths={soc:'SOC 2',quality:'ISO 9001',isms:'ISO/IEC 27001',lab:'ISO/IEC 17025',aero:'Aerospace quality',med:'Medical devices',cmmc:'CMMC',ot:'Industrial cybersecurity',soc1:'SOC 1',soc3:'SOC 3'}, types=['Unsure','Type I','Type II'];
const scopeFields={commitments:'Service commitments or buyer promises',people:'People and their responsibilities',processes:'Processes within the boundary',infrastructure:'Infrastructure and equipment',software:'Software and repositories',data:'Data flows and retention',locations:'Physical locations',vendors:'Vendors and outsourced work',customers:'Responsibilities retained by customers'};
const $=s=>document.querySelector(s), now=()=>new Date().toISOString(), today=()=>now().slice(0,10);
const uid=prefix=>prefix+'-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
const clone=x=>JSON.parse(JSON.stringify(x));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=(arr,id)=>arr.find(x=>x.id===id), practice=id=>byId(P.practices,id);
let P=null, slot='', lastRaw=null, state='Local only', saveError='', page='scope', home=true, trouble='', dirty=false, formDirty=false;
function starter(d){
  return {...clone(d),suggested:d.owner,owner:'',answer:'Unknown',reason:'',procedure:'',due:'',next:'',dependencies:'',effort:'',priority:'',action:'',notes:'',test:'Untested',rev:1};
}
function newProject(name,chosen,type='Unsure',request='',demo=false,categories=['Security']){
  const date=now(),soc=chosen.includes('soc');
  const q={id:uid('PB'),name,demo,version:VERSION,contentVersion:CONTENT.version,created:date,updated:date,
    paths:chosen,scopeRev:1,scope:{request,type:soc?type:'',start:'',end:'',asOf:'',deadline:'',questions:'',assumptions:'',categories:soc?categories:[],...Object.fromEntries(Object.keys(scopeFields).map(k=>[k,''])),outline:'',cpa:''},
    practices:[],evidence:[],uses:[],records:[],procedures:[],events:[],runs:[],findings:[],history:[]};
  q.practices=availableDefs(q).map(starter);
  return initExtras(q);
}
const activePractices=()=>P.practices.filter(p=>selectedPractice(P,p));
function scopeIssues(){
  const s=P.scope,issues=[];
  if(!s.request)issues.push('Confirm the exact customer request.');
  if(!s.deadline)issues.push('Confirm the customer deadline.');
  if(P.paths.includes('soc')){
    if(s.type==='Unsure')issues.push('Confirm the report type and period with the customer.');
    if(s.type==='Type I'&&!s.asOf)issues.push('Select the as-of date.');
    if(s.type==='Type II'&&(!s.start||!s.end))issues.push('Agree on both period boundaries with the CPA.');
    if(P.contentVersion===LEGACY_CONTENT&&s.categories.length>1)issues.push('Beyond starter coverage — '+s.categories.slice(1).join(', ')+'. Review with the CPA.');
    const gaps=Object.keys(scopeFields).filter(k=>!s[k]);
    if(gaps.length)issues.push(`Define ${gaps.length} remaining system boundaries.`);
  }else if(!s.commitments)issues.push('Identify the work, commitments and customer terms in scope.');
  if(P.paths.length>1)for(const k of P.paths)if(!P.boundaries[k].boundary)issues.push('Confirm what the '+paths[k]+' assessment covers.');
  if(s.questions)issues.push(s.questions);
  return issues;
}
const inScope=x=>selectedPractice(P,practice(x.practiceId));
const useList=id=>P.uses.filter(u=>u.practiceId===id);
function isStale(u){
  return (u.ruleId||'')!==(linkedRule(P,u.practiceId)?.id||'')||u.scopeRev!==P.scopeRev||u.practiceRev!==practice(u.practiceId).rev||u.evidenceRev!==byId(P.evidence,u.evidenceId).rev||isExpired(byId(P.evidence,u.evidenceId));
}
function statusFor(p){
  const overdue=!!p.due&&p.due<today(), recurring=!!p.next&&p.next<=today();
  const evidence=coverageByPractice(p);
  const exception=p.test==='Exception'||P.findings.some(f=>f.practiceId===p.id&&!f.closed);
  let [priority,why,action]=exception?['High','An exception remains open','Investigate the failure and record a follow-up test']:
    overdue?['High','The target date has passed','Confirm progress and agree on a new target']:
    p.answer==='No'?['High','The practice is missing',p.how]:
    recurring?['High','Scheduled review is due','Test a new sample and set the next review date']:
    p.answer==='Partly'?['High','Implementation is incomplete',p.how]:
    p.answer==='Unknown'?['Medium','No decision yet','Confirm the practice with '+(p.owner||p.suggested)]:
    evidence==='Missing'?['Medium','No evidence linked','Collect — '+p.save]:
    evidence!=='Sufficient'?['Medium','Evidence needs review','Inspect the source and record a decision for this use']:
    p.test!=='Met'?['Medium','Check the outcome',p.check]:['Low','Review on the agreed schedule','Schedule the next check'];
  if(p.accumulate&&evidence!=='Sufficient'){why+=' · Allow time to collect samples';if(p.answer==='Yes'&&P.scope.type==='Type II')priority='High'}
  if(p.answer==='Not applicable'&&!exception){priority='Low';why='Excluded — '+p.reason;action='Reconfirm the exclusion if scope changes'}
  return {evidence,priority:p.priority||priority,why:(p.priority?'Manual priority · ':'')+why,action:p.action||action,overdue,recurring,exception};
}
function download(filename,text,mime='text/plain'){
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function csv(rows){
  return rows.map(row=>row.map(x=>{
    let s=String(x??''); if(/^[\s\u0000-\u001f\ufeff]*[=+\-@＝＋－＠]|^[\r\n\t]/u.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n')+'\r\n';
}
function parseCSV(text){
  if(text.length>1000000)throw Error('CSV exceeds 1 MB.');
  text=text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n');
  const rows=[]; let row=[],v='',quoted=false,ended=false;
  for(let i=0;i<=text.length;i++){
    const c=text[i]??'\n';
    if(quoted){
      if(c==='"'){if(text[i+1]==='"'){v+='"';i++}else{quoted=false;ended=true}}
      else v+=c;
    }else if(c===','||c==='\n'){
      safeValue(v);row.push(v.trim());v='';ended=false;
      if(c==='\n'){if(row.length>1||row[0])rows.push(row);row=[]}
    }else if(c==='"'&&!v&&!ended)quoted=true;
    else if(c==='"'||ended)throw Error('Malformed CSV quotation.');
    else v+=c;
  }
  if(quoted||rows.length<2||rows.length>501||rows.some(r=>r.length!==rows[0].length))throw Error('Use a header and 1–500 complete CSV rows. Check quotes and column counts.');
  return rows;
}
// Defensive JSON import. Every link must resolve locally before a preview can be accepted.
function requirePB(ok,message='Malformed project. Open a complete ProofBench backup.'){if(!ok)throw Error(message)}
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(x)&&!Object.hasOwn(Object.prototype,x);
const validStamp=x=>typeof x==='string'&&!!x&&validDate(x.slice(0,10))&&(x.length===10||Number.isFinite(rhTime(x)));
const validDate=x=>typeof x==='string'&&(!x||(/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x));
function safeValue(x,depth=0){
  requirePB(depth<18);
  if(typeof x==='string')requirePB(x.length<=80000&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]|<\s*\/?\s*(script|iframe|img|svg|object|embed|style|link|meta|base|form|input|video|audio|body)\b|(?:javascript|vbscript)\s*:|data\s*:\s*text\/html/i.test(x),'Unsafe markup, control characters or oversized text. Use short plain text.');
  if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
    requirePB(!['__proto__','prototype','constructor'].includes(k)&&/^[\w-]{1,80}$/.test(k),'Invalid data key.');
    safeValue(v,depth+1);
  }
}
function validateProject(q){
  safeValue(q);
  const ok=requirePB,positive=x=>Number.isSafeInteger(x)&&x>=1;
  const strings=(o,keys)=>{for(const k of keys.split(' '))ok(typeof o[k]==='string','Invalid or missing field — '+k)};
  const dates=(o,keys)=>{for(const k of keys.split(' '))ok(validDate(o[k]),'Invalid date — '+k)};
  ok(q&&q.version===VERSION&&[CONTENT.version,V2_CONTENT,LEGACY_CONTENT].includes(q.contentVersion),'This build cannot migrate the supplied app or content edition. Keep the original backup.');
  ok(validId(q.id)&&typeof q.demo==='boolean'&&positive(q.scopeRev));strings(q,'name created updated');ok(q.name.trim()&&validStamp(q.created)&&validStamp(q.updated));
  ok(Array.isArray(q.paths)&&q.paths.length&&new Set(q.paths).size===q.paths.length&&q.paths.every(k=>Object.hasOwn(paths,k)));
  const s=q.scope;strings(s,'request type questions assumptions outline cpa '+Object.keys(scopeFields).join(' '));dates(s,'start end asOf deadline');
  ok(Array.isArray(s.categories)&&s.categories.every(x=>CONTENT.categories.some(c=>c.name===x))&&(!q.paths.includes('soc')||(types.includes(s.type)&&s.categories[0]==='Security')));
  ok(!s.end||!s.start||s.start<=s.end);
  ok(q.paths.includes('soc')||(!s.type&&!s.categories.length));
  ok(s.type==='Type II'||(!s.start&&!s.end));
  ok(s.type==='Type I'||!s.asOf);
  ok(new Set(s.categories).size===s.categories.length);
  for(const key of ['practices','events','runs','findings','procedures','records','uses','evidence','history']){
    const arr=q[key];ok(Array.isArray(arr)&&arr.length<=20000);
    if(key==='history'){arr.forEach(h=>{strings(h,'at description');ok(validStamp(h.at))});continue}
    ok(arr.every(x=>validId(x.id))&&new Set(arr.map(x=>x.id)).size===arr.length,'Duplicate or invalid ID in '+key+'.');
  }
  const lookup=id=>byId(q.practices,id);
  for(const d of availableDefs(q))ok(lookup(d.id),'A starter practice is missing.');
  for(const p of q.practices){
    strings(p,'path title group question risk how owner suggested save weak check cheap rule frequency source ref edition verified limits answer reason procedure dependencies effort priority action notes test');dates(p,'due next');
    ok(Object.hasOwn(paths,p.path)&&p.title&&p.rule&&answers.includes(p.answer)&&outcomes.includes(p.test)&&['','High','Medium','Low'].includes(p.priority)&&typeof p.accumulate==='boolean'&&positive(p.rev));
    ok(p.answer!=='Not applicable'||p.reason.trim(),'Excluded items need a reason.');
    const d=byId(CONTENT.practices,p.id);
    ok(d?d.category===p.category&&['path','source','ref','edition','verified','limits','title','question','group','how','risk','save','check','weak','cheap','accumulate'].every(k=>d[k]===p[k])&&p.suggested===d.owner:!p.category&&p.source==='Customer'&&/^REQ-[a-zA-Z0-9_-]{1,76}$/.test(p.id)&&p.ref.trim(),'Unknown or altered starter reference.');
  }
  for(const e of q.evidence){
    strings(e,'title source scope owner sensitivity notes');dates(e,'start end collected review');
    ok(e.title&&e.source&&e.collected&&e.start&&e.end>=e.start&&positive(e.rev)&&['Internal','Public','Sensitive'].includes(e.sensitivity));
  }
  const pairs=new Set();
  for(const u of q.uses){
    strings(u,'evidenceId practiceId reviewer decision rationale date');dates(u,'start end');
    const pair=u.evidenceId+' '+u.practiceId;
    ok(lookup(u.practiceId)&&byId(q.evidence,u.evidenceId)&&!pairs.has(pair),'Duplicate or broken evidence link.');pairs.add(pair);
    ok(u.start&&u.end>=u.start&&[u.scopeRev,u.evidenceRev,u.practiceRev].every(positive)&&['Pending','Sufficient','Insufficient'].includes(u.decision));
    ok(u.decision==='Pending'||(u.reviewer.trim()&&u.rationale.trim()));
    const e=byId(q.evidence,u.evidenceId);
    ok(validStamp(u.date)&&u.scopeRev<=q.scopeRev&&u.practiceRev<=lookup(u.practiceId).rev&&u.evidenceRev<=e.rev,'Invalid review date or revision.');
    ok(u.decision!=='Sufficient'||u.evidenceRev!==e.rev||(u.start>=e.start&&u.end<=e.end),'Evidence use exceeds its coverage.');
  }
  for(const r of q.records){strings(r,'kind title owner notes practiceId');dates(r,'date due');ok(lookup(r.practiceId)&&r.title.trim()&&r.date);
    ok(['Risk','Vendor','Training','Equipment','Test report'].includes(r.kind),'Unknown register.');
    ok(r.kind==='Test report'?byId(q.records,r.equipmentId)?.kind==='Equipment':!r.equipmentId,'Broken instrument link.');
    ok(r.kind!=='Equipment'||!r.due||r.date<=r.due,'Invalid calibration interval.');
  }
  const editions=new Set();
  for(const r of q.procedures){
    strings(r,'practiceId title text reviewer date status rule');dates(r,'effective');
    ok(validStamp(r.date)&&r.title.trim()&&r.text.trim()&&r.rule.trim()&&!editions.has(r.practiceId+' '+r.revision),'Invalid or duplicate procedure revision.');
    editions.add(r.practiceId+' '+r.revision);
    ok(lookup(r.practiceId)&&positive(r.revision)&&['Draft','Reviewed'].includes(r.status)&&(r.status==='Draft'||(r.reviewer.trim()&&r.effective)));
  }
  validateExtras(q);validateRehearse(q);return q;
}
function backupText(project){return JSON.stringify({format:'ProofBench',schema:3,project},null,2)}
function parseBackup(text){
  requirePB(text.length<=12000000,'Backup exceeds 12 MB.');
  let data;try{data=JSON.parse(text)}catch{throw Error('This file is not valid JSON. Choose a complete project backup.')}
  requirePB(data?.format==='ProofBench'&&[1,2,3].includes(data.schema),'Expected a ProofBench schema 1, 2 or 3 backup.');
  return data.schema===1?openLegacy(data.project):data.schema===2?openV2(data.project):validateProject(data.project);
}
function backup(){
  if(!P)return;
  download((P.demo?'FICTIONAL-':'')+P.id+'-'+today()+'.json',backupText(P),'application/json');
  toast('Backup requested. Keep this private file somewhere safe.');
}
function readLocal(key){try{return localStorage.getItem(key)}catch{trouble='Browser storage is unavailable. Work in memory and download a backup before closing.';return null}}
function saveLocal(){
  try{
    if(localStorage.getItem(slot)!==lastRaw)throw Error('Another tab changed this copy. Export a backup and reopen the saved copy.');
    validateProject(P);const raw=JSON.stringify(P);localStorage.setItem(slot,raw);
    lastRaw=raw;localStorage.setItem(CURRENT,slot);
    state='Saved locally';dirty=false;saveError='';
  }catch(e){
    state='Save failed';dirty=true;
    saveError=e.message.startsWith('Another tab')?e.message:'Changes are in memory only. Download a private backup now, then check browser storage permissions and free space.';
  }
  refreshSave();
}
function commit(description,before){
  formDirty=false;
  P.updated=now();P.history.push({at:P.updated,description,...(before?{before:clone(before)}:{})});
  dirty=true;state='Saving…';render();
  // Yield to paint the state before synchronous local storage.
  const dest=slot;setTimeout(()=>{if(slot===dest&&dirty)saveLocal()},35);
}
function guardSwitch(){
  if(dirty)saveLocal();
  return !dirty||confirm('You have unsaved work. Switching will discard it. Cancel to download a backup first. Discard and continue?');
}
function activate(project,key='',raw=null){
  if(P&&!guardSwitch())return;
  P=project;slot=key||PREFIX+uid('local');lastRaw=raw;dirty=false;saveError='';home=false;formDirty=false;
  resetWork();resetRehearse();resetSimulator();resetAssurance();resetReports();resetOverview();resetRegisters();resetExchange();resetCases();closeModal();
  const due=activePractices().filter(p=>statusFor(p).recurring);if(due.length)filters.urgent='yes';
  page=due.length?'plan':(P.scope.type==='Unsure'?'scope':'overview');
  if(!key){commit(P.history.length?'Opened as an independent copy':'Created assessment')}
  else {state='Saved locally';try{localStorage.setItem(CURRENT,slot)}catch{trouble='Could not remember this selection.'}render()}
  window.scrollTo(0,0);
}
function openProject(key){
  try{const raw=readLocal(key);requirePB(raw&&key.startsWith(PREFIX));activate(validateProject(JSON.parse(raw)),key,raw)}
  catch(e){trouble='Could not open that local copy. It was left intact. '+e.message;home=true;render()}
}
function listProjects(){
  const list=[];
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);if(!key?.startsWith(PREFIX)&&!key?.startsWith(OLD_PREFIX)&&!key?.startsWith(V2_PREFIX))continue;
      try{const p=JSON.parse(localStorage.getItem(key));list.push({key,legacy:key.startsWith(OLD_PREFIX)?1:key.startsWith(V2_PREFIX)?2:0,name:p.name,demo:p.demo,updated:p.updated,id:p.id})}
      catch{trouble='A damaged local entry was left intact. Import a trusted backup.'}
    }
  }catch{trouble='No local storage. Use a private backup to keep your work.'}
  return list.sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
}
