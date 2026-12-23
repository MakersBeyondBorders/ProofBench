// Interview, applicability, scope revisions and project imports.
function interviewText(){
  const s=P.scope;
  return `For ${P.name}, could you confirm the service and system boundary, the Trust Services categories you need, and whether you expect a SOC 2 Type I or Type II report? Which as-of date or review period should it cover, and when do you need the report?${s.deadline?' We have noted '+s.deadline+' as the current deadline.':''}`;
}
function outlineFor(q){
  return [q.name,...Object.entries(scopeFields).map(([k,label])=>label+'\n'+(q.scope[k]||'[Decision needed]'))].join('\n\n');
}
function scopeView(){
  const s=P.scope, soc=P.paths.includes('soc'),quality=P.paths.includes('quality'),issues=scopeIssues();
  const ask=soc&&s.type==='Unsure';
  return `<div class="stack">
    <div class="row between"><h2>Define the scope</h2><div class="row">${btn('scope','Edit request & dates')}${btn('go','Assess practices','assess','primary','assess')}</div></div>
    ${P.contentVersion!==CONTENT.version?`<div class="notice row between">Version ${P.contentVersion===LEGACY_CONTENT?'1':'2'} content pinned · earlier guidance preserved.${btn('reviewUpdate','Review additions')}</div>`:''}
    ${ask?`<div class="panel stack"><div class="row between"><h3>Clarify the request first</h3>${btn('copy','Copy question','customer','primary')}</div><p id="customer">${esc(interviewText())}</p><span class="muted small">Send this yourself if useful. ProofBench sends nothing.</span></div>`:''}
    <div class="grid">
      <section class="panel stack"><div class="eyebrow">Request · Revision ${P.scopeRev}</div><h3>${esc(s.request||'Capture the customer’s exact wording')}</h3>
      <div class="row">${badge('Customer deadline · '+(s.deadline||'Open'))}${soc?badge(s.type==='Type I'?'As of '+(s.asOf||'open'):s.type==='Type II'?(s.start||'Start?')+' – '+(s.end||'End?'):'Report type open'):''}</div>
      ${s.assumptions?`<p>${esc(s.assumptions)}</p>`:''}
      <div class="row">${btn('boundaries','Framework boundaries')}${btn('requirement','Add buyer requirement','','','plus')}${btn('requirements','Import CSV','','link','upload')}</div></section>
      <section class="panel stack"><div class="eyebrow">Decisions to make</div>${issues.length?`<ul>${issues.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>No open scope questions recorded. Check the assumptions before sharing.</p>'}
      ${soc?`<div><b>Requested categories</b><p>${esc(s.categories.join(', '))}</p></div>`:''}
      <div class="row">${btn('boundary',soc?'Define system boundaries':'Describe the process','','','scope')}${btn('outline','Outline & questions')}</div></section>
    </div>
    <section class="panel stack"><div class="row between"><h3>Assessment coverage</h3>${btn('sources','Sources & limits','','link')}</div>
    ${P.paths.map(k=>`<article><div class="row between"><b>${paths[k]}</b><span class="small muted">${esc(pathEdition[k])}</span></div><p>${esc(projectDescription(P,k))}</p><p class="muted small">${esc(P.boundaries[k].boundary||'Boundary open')}</p></article>`).join('')}
    <details><summary>${soc?'System description':'Process outline'} and review questions</summary><pre>${esc(s.outline||outlineFor(P))}</pre><pre>${esc(s.cpa||scopeQuestions())}</pre>${btn('outline','Edit outline')}</details></section>
    </div>`;
}
function scopeQuestions(){return [...(P.paths.includes('soc')?CONTENT.questions:[]),...(P.paths.includes('quality')?CONTENT.qualityQuestions:[]),...P.paths.flatMap(k=>EXT.questions[k]||SECTORS.questions[k]||[])].join('\n\n')}
function editScope(){
  const s=P.scope;
  modal('Request & dates',form('scope',`
    <div class="notice small" id="scopeCaution" hidden></div>
    ${field('name','Service, product or project',P.name,'text','required')}
    ${field('request','Customer request',s.request,'area')}
    <div class="row">${activePaths(P).map(k=>tick(k,paths[k],P.paths.includes(k))).join('')}</div>
    <div id="socFields" class="stack">${select('type','Report type',s.type||'Unsure',types)}
    <div id="oneDate">${field('asOf','As-of date',s.asOf,'date')}</div>
    <div id="period" class="grid">${field('start','Period start',s.start,'date')}${field('end','Period end',s.end,'date')}</div>
    <details><summary>Requested categories</summary><p class="small muted">${P.contentVersion===LEGACY_CONTENT?'Upgrade the content to include additional exercises.':'Each additional category adds its own practices. All paths have partial coverage.'}</p>
    ${CONTENT.categories.map((c,i)=>`<div style="margin-top:12px">${tick('categories',c.name,s.categories.includes(c.name)||!i,c.name,i?'':'disabled')}<p class="small muted">${esc(c.description)}</p></div>`).join('')}</details></div>
    ${field('deadline','Customer deadline',s.deadline,'date')}
    ${field('assumptions','Assumptions',s.assumptions,'area')}
    ${field('questions','Unresolved decisions (clear once settled)',s.questions,'area')}
    <p class="notice">Changing scope flags earlier evidence decisions for review. Removing a path hides its practices and keeps earlier work and history.</p>`,'Save scope'));
  function showFields(){
    setCaution('#scopeCaution',$('#modal form').elements);
    $('#socFields').hidden=!$('#modal [name=soc]').checked;
    $('#oneDate').hidden=$('#modal [name=type]').value!=='Type I';
    $('#period').hidden=$('#modal [name=type]').value!=='Type II';
  }
  $('#modal form').onchange=showFields;showFields();
}
function saveScope(f,fd){
  const chosen=Object.keys(paths).filter(k=>f[k]),soc=!!f.soc;
  requirePB(chosen.length,'Choose at least one path.');
  const s={...P.scope};
  for(const k of ['deadline','request','assumptions','questions'])s[k]=f[k];
  s.type=soc?f.type:'';s.start=s.type==='Type II'?f.start:'';s.end=s.type==='Type II'?f.end:'';s.asOf=s.type==='Type I'?f.asOf:'';
  requirePB(!s.start||!s.end||s.start<=s.end,'The end must be on or after the start.');
  s.categories=soc?['Security',...fd.getAll('categories')]:[];
  const extra=availableDefs({...P,paths:chosen,scope:s}).filter(d=>!practice(d.id)).map(starter);
  reviseScope(s,chosen,f.name,extra);
}
function reviseScope(s,chosen=P.paths,name=P.name,extra=[]){
  const old={scope:P.scope,paths:P.paths,name:P.name,scopeRev:P.scopeRev};
  closeModal();
  if(JSON.stringify(s)===JSON.stringify(P.scope)&&chosen.join()===P.paths.join()&&P.name===name)return;
  P.scope=s;P.paths=chosen;P.name=name;P.scopeRev++;P.practices.push(...extra);
  resetWork();resetRehearse();resetSimulator();resetAssurance();resetReports();resetOverview();resetRegisters();resetExchange();resetCases();commit('Scope revision '+P.scopeRev,old);
}
function boundaries(){
  modal('Define the boundary',form('boundary',`<p class="muted">Describe what belongs in this assessment and where responsibilities change hands. Explain exclusions in your own words.</p>
    ${Object.entries(scopeFields).map(([k,label])=>field(k,label,P.scope[k],'area')).join('')}
    <p class="small muted">If you already saved an outline, refresh it separately to preserve your edits.</p>`,'Save boundary'));
}
function editOutline(){
  modal('Description & professional review',form('outline',`
    <div class="row between"><span class="small muted">Check this draft against current boundaries.</span>${btn('regenerate','Rebuild from scope')}</div>
    ${field('outline','Editable outline',P.scope.outline||outlineFor(P),'area','style="height:260px"')}
    ${field('cpa',P.paths.some(k=>k.startsWith('soc'))?'Questions for CPA or buyer':P.paths.includes('lab')?'Questions for the buyer or accreditation body':'Questions for buyer or certification body',P.scope.cpa||scopeQuestions(),'area','style="height:190px"')}`,'Save outline'));
}
function importDialog(kind){
  const json=kind==='project';pending=null;
  modal(json?'Restore a project':'Import buyer requirements',`<div class="stack">
    <p>${json?'Choose a private ProofBench JSON backup. Restore opens an independent copy and leaves existing work intact.':'Use UTF-8 CSV. Each row needs a unique external ID, requirement, source and acceptance rule. Owner and deadline may be blank.'}</p>
    ${json?'':select('importPath','Framework',buyerPath(),P.paths.map(k=>[k,paths[k]]))+btn('template','Download example CSV','','','down')}
    <label>${json?'Project backup':'Requirements CSV'}<input type="file" id="inputFile" accept="${json?'.json':'.csv'}"></label>
    <div id="preview" class="stack" role="status"></div></div>`);
  $('#inputFile').onchange=async e=>{
    const input=e.target,file=input.files[0],out=$('#preview');pending=null;out.textContent='';out.classList.remove('bad');if(!file)return;
    try{
      requirePB(file.size<=(json?12000000:1000000),'File too large. Use a smaller project or CSV.');
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(!input.isConnected||input.files[0]!==file)return;
      if(json){
        const q=parseBackup(text);
        previewRestore(q,out);
      }else{
        const items=parseRequirements(text);pending=items;
        out.innerHTML=`<p>Add ${items.length} customer requirements</p>${items.map(p=>`<div>${esc(p.id)} · ${esc(p.title)}<p class="small muted">${esc(p.ref)} · ${esc(p.rule)}</p></div>`).join('')}${btn('addcsv','Add requirements','','primary')}`;
      }
    }catch(err){out.textContent=err.message+' No changes made.';out.classList.add('bad')}
  };
}
