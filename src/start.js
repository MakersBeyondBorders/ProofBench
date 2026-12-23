// Route only ProofBench actions. Rehearsals and reports use separate delegated events.
const commands={
 startTab(id){startSet=id;render()},
 theme(){
   const value=document.documentElement.dataset.theme==='dark'?'light':'dark';
   document.documentElement.dataset.theme=value;
   try{localStorage.setItem(THEME,value)}catch{}
   const theme=$('[data-act=theme]');theme.innerHTML=ico(value==='dark'?'sun':'moon');
   theme.setAttribute('aria-label','Switch to '+(value==='dark'?'light':'dark')+' theme');
 },
 help:helpView, sources:sourcesView, history:historyView, dismiss:()=>{if(permitLeave())closeModal()},
 home:()=>{if(permitLeave()){formDirty=false;home=true;render();window.scrollTo(0,0)}},
 resume:()=>{home=false;render()}, open:openProject, go, new:startDialog,
 demo:()=>activate(makeDemo()),demoAll:()=>activate(makePortfolio()), backup, retry:saveLocal,
 import:()=>importDialog('project'),requirements:()=>importDialog('requirements'),
 restore:()=>{const q=pending;pending=null;closeModal();activate(q)},
 legacy:copyLegacySlot,reviewUpdate:upgradeDialog,upgrade:upgradeContent,scope:editScope,boundary:boundaries,outline:editOutline,
 regenerate:()=>{if(confirm('Replace the editable outline with the current scope details?')){$('[name=outline]').value=outlineFor(P);formDirty=true}},
 async copy(id){
   const el=document.getElementById(id);
   try{await navigator.clipboard.writeText(el.textContent);toast('Question copied.')}
   catch{const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);toast('Text selected. Use Copy in your browser.')}
 },
 findings:()=>openRehearsal(),
 ...registerCommands,...exchangeCommands,...caseCommands,...workCommands,...evidenceCommands,...assuranceCommands,...overviewCommands,...collectionCommands,...sharedCommands
};
const transactions={
 new:finishWizard,
 scope:saveScope,boundary:f=>reviseScope({...P.scope,...f}),outline:f=>reviseScope({...P.scope,...f}),
 ...registerTransactions,...exchangeTransactions,...caseTransactions,...workTransactions,...evidenceTransactions,...assuranceTransactions,...overviewTransactions,...collectionTransactions,...sharedTransactions
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b)return;
  const {act,id}=b.dataset;
  if(formDirty&&!dialog.open&&!['go','home','theme','backup','retry'].includes(act)){
    if(!permitLeave())return;formDirty=false;render();
  }
  commands[act](id,b);
});
document.addEventListener('submit',e=>{
  const key=e.target.dataset.pb;if(!key)return;e.preventDefault();
  const form=e.target;
  try{
    const fd=new FormData(form), values=Object.fromEntries([...fd].map(([k,v])=>[k,v.trim()]));
    safeValue(values);
    for(const el of form.elements)if(el.type==='date'&&!validDate(el.value))throw Error('Use a valid date with a four-digit year.');
    for(const el of form.elements)if(el.required&&!el.disabled&&el.name&&!values[el.name])throw Error('Complete every required field with more than spaces.');
    transactions[key](values,fd);
  }catch(err){const out=form.querySelector('.error');if(!out){toast(err.message);return}out.textContent=err.message;out.scrollIntoView({block:'nearest'})}
});
document.documentElement.dataset.theme=readLocal(THEME)==='dark'?'dark':'light';
const previousKey=readLocal(CURRENT);
if(previousKey?.startsWith(PREFIX))openProject(previousKey);else render();
