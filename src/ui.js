// Shared controls. Data from the project is always inserted as text.
const glyphs={
 exchange:'M3 7h17l-4-4m4 14H3l4 4M20 7l-4 4M3 17l4-4',
 plane:'M22 2c-1-1-3 0-4 1l-5 5-9-2-2 2 7 4-4 5-3-1-1 1 4 3 2 3 1-1-1-3 5-4 4 7 2-2-2-9 5-5q2-2 1-4Z',
 pulse:'M2 12h5l3-8 4 16 3-8h5M3 4h3m-1.5-1.5v3',
 ledger:'M4 3h16v18H4z M4 9h16M10 9v12 M4 15h16 M7 6h3',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-10 10 0 20 10-10 0-20',
 casework:'M5 5h14v16H5z M9 2h6v5H9z M8 12h8 M8 16h5',
 overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 assurance:'M4 4h7l2 2h7v14H4zM8 12l3 3 5-5',
 key:'M14 14a6 6 0 1 0-4-4l-8 8v4h5v-3h3v-2l4-3M17 7h.1',
 lab:'M8 2h8M10 2v7l-7 11q0 2 2 2h14q2 0 2-2L14 9V2M7 14h10M10 18h.1m4-2h.1',
 shared:'M8 9V4h7v5M3 13h7v7H3zM14 13h7v7h-7zM6 13v-2h12v2M12 9v2',
 shield:'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z M8 12l3 3 5-6',
 factory:'M3 21V10l6-3v5l6-4v4l4-2V3h2v18z M7 16h1m3 0h1m3 0h1',
 right:'M4 12h16m-6-6 6 6-6 6',chev:'M9 6l6 6-6 6',
 user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 3h.01',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M18.4 18.4 20 20M4 20l1.6-1.6M18.4 5.6 20 4',
 demo:'M4 6l8-4 8 4v11l-8 5-8-5z M4 6l8 5 8-5m-8 5v11M8 4l8 5',
 upload:'M3 15v5h18v-5M12 15V3m-5 5 5-5 5 5',down:'M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5',
 scope:'M2 8V3h5m10 0h5v5m0 8v5h-5M7 21H2v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 assess:'M5 4h4M15 4h4v17H5V4M9 2h6v4H9zM8 11l2 2 5-4m-7 8h7',
 plan:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
 evidence:'M2 6h8l2 2h10v12H2z M2 11h20',rehearse:'M4 10V4m0 6h6M4 10a9 9 0 1 1 1 8M12 7v5l4 2',
 reports:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6',
 check:'M4 12l5 5 11-11',plus:'M12 4v16M4 12h16',back:'M20 12H4m6 6-6-6 6-6',
 filter:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z'
};
const ico=(key,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${glyphs[key]}"/></svg>`;
const logo=`<svg aria-hidden="true" width="38" height="40" viewBox="0 0 38 40"><path fill="currentColor" d="M19 0 37 10v20L19 40 1 30V10Z"/><path d="M8 14.5 19 8l9.7 5.6M8 25l11 6.5L30 25v-5" fill="none" stroke="var(--paper)" stroke-width="2.8"/><path d="m10.5 18 6 5.6L28 13" fill="none" stroke="var(--paper)" stroke-width="3.5"/></svg>`;
const btn=(act,label,id='',cls='',icon='')=>`<button type="button" data-act="${act}" data-id="${esc(id)}" class="${cls}">${icon?ico(icon):''}${esc(label)}</button>`;
const badge=(label,cls='')=>`<span class="badge ${cls}">${esc(label)}</span>`;
function field(key,label,v='',type='text',extra=''){
  return `<label>${esc(label)}${type==='area'?`<textarea rows="3" name="${key}" maxlength="12000" ${extra}>${esc(v)}</textarea>`:`<input name="${key}" type="${type}" value="${esc(v)}" maxlength="800" ${extra}>`}</label>`;
}
function select(key,label,v,choices,extra=''){
  return `<label>${esc(label)}<select name="${key}" ${extra}>${choices.map(item=>{
    const [val,txt]=Array.isArray(item)?item:[item,item];
    return `<option value="${esc(val)}" ${v===val?'selected':''}>${esc(txt)}</option>`;
  }).join('')}</select></label>`;
}
const tick=(name,label,on=false,v='yes',extra='')=>`<label class="row tick"><input type="checkbox" name="${name}" value="${esc(v)}" ${on?'checked':''} ${extra}>${esc(label)}</label>`;
const submit=(label='Save changes')=>`<div class="row"><button class="primary" type="submit">${esc(label)}</button>${btn('dismiss','Cancel','','link')}</div>`;
function form(id,body,submitLabel){return `<form class="stack guard" data-pb="${id}">${body}<div class="error bad" role="alert"></div>${submit(submitLabel)}</form>`}
const dialog=$('#modal');
let tid, edition='', pending=null;
function toast(message){clearTimeout(tid);$('#toast').textContent=message;tid=setTimeout(()=>$('#toast').textContent='',4800)}
function modal(title,bodyHTML){
  formDirty=false;$('#dialogTitle').textContent=title;$('#modalBody').innerHTML=bodyHTML;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  ($('#modalBody [autofocus]')||$('#modalBody input:not([type=hidden]):not([type=checkbox]),#modalBody select,#modalBody textarea')||$('#modal button')).focus({preventScroll:true});
}
function closeModal(){formDirty=false;dialog.close();$('#modalBody').replaceChildren()}
function permitLeave(){return !formDirty||confirm('Discard the changes in this form?')}
dialog.addEventListener('cancel',e=>{e.preventDefault();if(permitLeave())closeModal()});
document.addEventListener('input',e=>{if(e.target.closest('form.guard'))formDirty=true});
window.addEventListener('beforeunload',e=>{if(dirty)saveLocal();if(dirty||formDirty){e.preventDefault();e.returnValue=true}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)saveLocal()});
function refreshSave(){
  if($('#savestate'))$('#savestate').innerHTML=`<span class="dot ${saveError?'failed':''}"></span>${esc(state)}`;
  if($('#savewarning'))$('#savewarning').innerHTML=saveError?`<div class="notice row bad" role="alert">${esc(saveError)} ${btn('backup','Backup JSON')}${btn('retry','Retry save')}</div>`:'';
}
const navTitles={overview:'Overview',scope:'Scope',assess:'Assess',plan:'Action plan',assurance:'Risks & docs',evidence:'Evidence',rehearse:'Rehearse',reports:'Reports',exchange:'Exchange'};
function masthead(){
  const dark=document.documentElement.dataset.theme==='dark';
  return `<header class="top"><div class="shell row between">
    <div class="row"><button type="button" class="brand" data-act="home" aria-label="ProofBench projects">${logo}<span>Proof<span>Bench</span></span></button><span class="version">v${VERSION}</span></div>
    <div class="row tools">${P&&!home?`<span class="small row" id="savestate" role="status"></span>${btn('home','Projects','','plain','evidence')}`:`<span class="local row small">${ico('lock',16)} Local only</span>`}
    <button data-act="help" class="plain" aria-label="Help">${ico('help')}<span>Help</span></button>
    <button data-act="theme" class="icon" aria-label="Switch to ${dark?'light':'dark'} theme" title="Switch theme">${ico(dark?'sun':'moon')}</button></div></div></header>`;
}
let startSet='base';
const sectorCards=[
 ['aero','plane','Aerospace quality','First article inspection and deviations'],
 ['med','pulse','Medical devices','Design changes, risk and complaints'],
 ['cmmc','shield','CMMC readiness','Information and contract boundaries'],
 ['ot','factory','Industrial cybersecurity','Remote maintenance and plant controls'],
 ['soc1','ledger','SOC 1 preparation','Controls relevant to financial reporting'],
 ['soc3','globe','SOC 3 preparation','General-use reporting and public claims']
];
function cautionText(keys){
  const notes=[];
  if(keys.includes('cmmc'))notes.push('Use public or fictional examples only. Keep FCI, CUI and sensitive metadata out of ProofBench and its exports.');
  if(keys.includes('med'))notes.push('Use de-identified examples. Omit patient and device identifiers.');
  if(keys.includes('ot')||keys.includes('aero'))notes.push('Keep restricted drawings, credentials and plant details in authorized systems.');
  return notes.join(' ');
}
function setCaution(selector,els){
  const box=$(selector),note=cautionText(Object.keys(paths).filter(k=>els[k]?.checked));
  box.textContent=note;box.hidden=!note;
}
function landing(){
  const saved=listProjects();
  return `<main class="launch shell" id="main" tabindex="-1">
    ${trouble?`<div class="notice bad">${esc(trouble)}</div>`:''}
    ${P?`<div class="notice row between"><div><b>${P.demo?'Fictional · ':''}${esc(P.name)}</b> · ${esc(state)}</div><div class="row">${btn('resume','Resume','','primary','right')}${btn('backup','Backup JSON')}</div></div>`:''}
    <div class="hero">
      <section><div class="eyebrow kicker">${P?'Fresh start':'New assessment'}</div>
      <h1>What have you been<br class="headlinebreak"> asked to demonstrate?</h1>
      <p class="intro">Choose a starting point. Combine paths during setup.</p>
      <div class="starter-tabs row" aria-label="Starting points">${[['base','Core assessments · 4'],['sectors','Industry & reporting · 6']].map(([id,title])=>`<button data-act="startTab" data-id="${id}" aria-pressed="${startSet===id}">${title}</button>`).join('')}</div>
      <div class="choices ${startSet==='sectors'?'sector-cards':''}">
      ${(startSet==='sectors'?sectorCards:[['soc','shield','A customer wants a SOC 2 report','Service controls and trust services categories'],['quality','factory','A buyer wants proof of quality','ISO 9001 · Manufacturing and suppliers'],['isms','key','We need to manage information security','ISO/IEC 27001 · Risk and control decisions'],['lab','lab','We need to demonstrate lab competence','ISO/IEC 17025 · Testing and calibration']]).map(([k,i,t,s])=>`<button class="choice" data-act="new" data-id="${k}"><span class="glyph">${ico(i,27)}</span><span><strong>${t}</strong><small>${s}</small></span>${ico('right',22)}</button>`).join('')}
      </div>
      <div class="row alternatives">${startSet==='sectors'?btn('demoAll','Try all 10 paths','','link','demo'):btn('demo','Try a fictional example','','link','demo')}<span></span>${btn('import','Import project','','link','upload')}</div></section>
      <figure><div class="blueprint">${instrumentDrawing()}</div>
      <figcaption><span>FIG. 01</span><span>Industrial sensor</span><span>EXPLODED VIEW</span></figcaption></figure>
    </div>
    ${saved.length?`<section class="stack recent"><h2>Local projects</h2>${saved.map(r=>`<div class="row between"><div><b>${esc(r.name)}</b> ${r.demo?badge('Fictional','warn'):''}<div class="small muted">${esc(r.id)} · ${esc(String(r.updated).slice(0,16).replace('T',' '))} UTC · ${esc(r.key.slice(-6))}</div></div>${r.legacy?btn('legacy','Copy from v'+r.legacy,r.key):btn('open','Open',r.key)}</div>`).join('')}</section>`:''}
    </main>`;
}
function footer(){
  return `<footer class="shell row between"><div class="row"><span class="garage">GREEN SHOE GARAGE</span> <span class="sep">/</span> <span>Know what to do. Know how to do it. Prove you did it.</span></div>${btn('sources','Sources & limits','','link')}</footer>`;
}
function board(){
  const issues=scopeIssues(),open=P.findings.filter(f=>!f.closed&&inScope(f)),a=activePractices(),unknown=a.filter(p=>p.answer==='Unknown');
  const due=a.filter(p=>statusFor(p).recurring||statusFor(p).overdue);
  const next=issues.length&&!P.scope.request?['scope','Confirm the request']:open.length?['rehearse','Review findings']:due.length?['plan','Review due work']:unknown.length?['assess','Check unknowns']:['evidence','Review evidence'];
  return `<main id="main" tabindex="-1" class="shell workspace">
    <div id="savewarning"></div>
    <section class="row between project"><div class="row"><h1>${esc(P.name)}</h1>${P.demo?badge('Fictional example','warn'):''}${badge((P.paths.length>2?P.paths.length+' frameworks':P.paths.map(k=>paths[k]).join(' + '))+(P.scope.type?' · '+P.scope.type:''))}</div>
    <div class="row">${btn('history','History','','plain','rehearse')}${btn('backup','Backup','','','down')}</div></section>
    <nav class="row tabs" aria-label="Project">${Object.entries(navTitles).map(([key,label])=>`<button data-act="go" data-id="${key}" ${key===page?'aria-current="page"':''}>${ico(key)}${label}</button>`).join('')}</nav>
    <div class="row statusbar between"><div class="row">${btn('go',issues.length+' scope issue'+(issues.length===1?'':'s'),'scope','link '+(issues.length?'warn':''))}${btn('unknown',unknown.length+'/'+a.length+' unknown','','link')}${btn('findings',open.length+' open finding'+(open.length===1?'':'s'),'rehearse','link '+(open.length?'bad':''))}${btn('due',due.length+' due','','link '+(due.length?'warn':''))}</div>${btn(next[0]==='rehearse'?'findings':'go','Next · '+next[1],next[0],'link','right')}</div>
    ${cautionText(P.paths)?`<div class="notice small sector-warning">${esc(cautionText(P.paths))}</div>`:''}
    <div id="view" tabindex="-1">${({overview:overviewView,assurance:assuranceView,scope:scopeView,assess:()=>workView(false),plan:()=>workView(true),evidence:evidenceView,rehearse:rehearseView,reports:reportsView,exchange:exchangeView})[page]()}</div>
  </main>`;
}
function render(){
  clearTimeout(tid);$('#toast').textContent='';
  const prev=document.activeElement,action=prev?.dataset?.act,id=prev?.dataset?.id;
  $('#app').innerHTML=masthead()+(home?landing():board())+footer();refreshSave();
  if(action&&!dialog.open)Array.from(document.querySelectorAll('#app [data-act]')).find(b=>b.dataset.act===action&&b.dataset.id===id)?.focus({preventScroll:true});
}
function go(k){
  if(!permitLeave())return;formDirty=false;
  if(k!==page&&['assess','plan'].includes(k))clearFilters();
  page=k;home=false;render();$('#view').focus({preventScroll:true});window.scrollTo(0,0);
}
function helpView(){
  modal('Using ProofBench',`<div class="stack"><p>Start with the customer’s words. Confirm the service or product boundary and record open decisions in Scope.</p>
    <ol><li>In Assess, answer a question and assign the next check. A draft procedure alone proves nothing.</li>
    <li>Use Overview to compare frameworks and share work. In Risks & docs, rate risks and route documents for review. Use Action plan for owners, due dates and repeat reviews. Keep supporting registers in Evidence.</li>
    <li>Use Evidence to schedule collections and inspect coverage. Record a reference once. Link each use separately and inspect the original before deciding.</li>
    <li>In Rehearse, choose a real event and the procedure in force. Record exceptions, corrective work and a later sample.</li>
    <li>Use the registers and sector walkthroughs in Overview where available. Exchange previews selected action and test CSVs locally. Keep restricted data out.</li>
    <li>Use Reports to preview exactly what you intend to share. Keep full backups private.</li></ol>
    <div class="notice">No account or network is needed. Names are self-reported. ProofBench cannot authenticate signatures, inspect originals or issue an audit opinion.</div>
    <p>Answers autosave on selection. Submit edit forms to apply changes. This browser can clear or restrict local storage, especially in private sessions or for local files. It is neither a secure vault nor a tamper-proof log. Use one tab per project. Export a private JSON backup and restore via Projects → Import project.</p>
    <p>Fresh Start creates a separate assessment. The fictional example stays separate from your work.</p>
    <div class="row">${btn('sources','Sources & limits')}${P?btn('backup','Download private backup'):''}</div></div>`);
}
function sourcesView(){
  modal('Sources & coverage',`<div class="stack"><p>Bundled content ${CONTENT.version}${P?' · Project '+esc(P.contentVersion):''} · Internal readiness exercises. Each project keeps its selected edition. Copies from earlier releases can adopt updated exercises in Scope. Check changes with your CPA, customer or certification body before adopting new criteria. Links open externally only when selected.</p>${CONTENT.sources.map(s=>`<article><a href="${esc(s.url)}" rel="noreferrer noopener" target="_blank">${esc(s.title)} ↗</a><p>${esc(s.edition)} · Checked ${esc(s.verified)}</p><p class="muted small">${esc(s.limits)}</p></article>`).join('')}</div>`);
}
function historyView(){
  modal('Project history',`<div class="stack"><p class="muted">Local timestamps in UTC. Previous values are retained with edits. This log can be altered outside ProofBench.</p>${P.history.slice().reverse().map(h=>`<article><b>${esc(h.description)}</b><p class="small muted">${esc(h.at)}</p>${h.before?`<details><summary>Previous values</summary><pre>${esc(JSON.stringify(h.before,null,2))}</pre></details>`:''}</article>`).join('')}</div>`);
}
