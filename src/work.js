// One working register drives guided interviews and the prioritized plan.
let focused='',filters={},guided=false,editingId='',docId='',answerChoice='';
function clearFilters(){filters={};focused='';guided=false}
function resetWork(){clearFilters();resetEvidence()}
const pOptions=()=>activePractices().map(p=>[p.id,p.title+' · '+p.id]);
const rank={High:0,Medium:1,Low:2};
function filtered(plan){
  const f=filters;
  const list=activePractices().filter(p=>{
    const s=statusFor(p);
    return (!f.attention||p.answer!=='Unknown')&&(!f.category||p.path==='soc'&&(p.category||'Security')===f.category)&&(!f.applicable||!isExcluded(p))&&(!f.practice||p.id===f.practice)&&(!f.answer||p.answer===f.answer)&&(!f.owner||(p.owner||'Unassigned')===f.owner)&&
      (!f.evidence||s.evidence===f.evidence)&&(!f.exception||s.exception)&&(!f.due||p.due===f.due)&&(!f.path||p.path===f.path)&&
      (!f.test||p.test===f.test)&&(!f.urgent||s.overdue||s.recurring)&&(!f.priority||s.priority===f.priority)&&
      (!f.query||[p.title,p.id,p.question,p.group,p.ref,p.owner].join(' ').toLowerCase().includes(f.query.toLowerCase()));
  });
  if((plan&&!f.sort)||f.sort==='Priority')list.sort((a,b)=>{
    const x=statusFor(a),y=statusFor(b);
    return Number(y.exception)-Number(x.exception)||Number(y.recurring)-Number(x.recurring)||rank[x.priority]-rank[y.priority]||(a.due||'z').localeCompare(b.due||'z');
  });
  if(f.sort==='Due date')list.sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));
  if(f.sort==='Title')list.sort((a,b)=>a.title.localeCompare(b.title));
  return list;
}
function filterDialog(){
  const all=activePractices(),sel=(key,label,items)=>select(key,label,filters[key]||'',[['','Any'],...items]);
  modal('Filter the register',form('filters',`<div class="grid">
    ${field('query','Search words',filters.query||'')}
    ${sel('owner','Owner',[...new Set(all.map(p=>p.owner||'Unassigned'))])}
    ${sel('practice','Requirement',pOptions())}
    ${sel('path','Path',P.paths.map(k=>[k,paths[k]]))}
    ${P.paths.includes('soc')?sel('category','SOC 2 category',P.scope.categories):''}${sel('answer','Implementation',answers)}
    ${sel('evidence','Evidence',['Missing','Pending','Reconsider','Sufficient','Insufficient'])}
    ${sel('test','Manual test',outcomes)}
    ${field('due','Exact due date',filters.due||'','date')}
    ${sel('priority','Priority',['High','Medium','Low'])}
    ${select('sort','Sort by',filters.sort||'',[['','Default'],'Priority','Due date','Title'])}
    ${tick('exception','Open exception or finding',filters.exception)}
    ${tick('urgent','Overdue or review due',filters.urgent)}
  </div>${btn('clear','Clear filters','','link')}`,'Show results'));
}
const isExcluded=p=>p.answer==='Not applicable';
function metrics(list){
  const a=list.filter(p=>!isExcluded(p)),n=a.length;
  const groups=[['Implemented',a.filter(p=>p.answer==='Yes').length,n,'answer','Yes'],['Missing evidence',a.filter(p=>statusFor(p).evidence==='Missing').length,n,'evidence','Missing'],['Manual tests met',a.filter(p=>p.test==='Met').length,n,'test','Met'],['Exceptions / gaps',list.filter(p=>statusFor(p).exception).length,list.length,'exception','yes'],['Excluded',list.length-n,list.length,'answer','Not applicable']];
  return `<div class="stats">${groups.map(([label,count,den,k,v])=>`<button data-act="metric" data-id="${k}" data-value="${v}" class="${filters[k]===v?'selected':''}"><b>${count}<small>/${den}</small></b>${label}</button>`).join('')}</div>`;
}
function workView(plan){
  const all=activePractices(),list=filtered(plan),p=byId(list,focused)||list[0],filteredCount=Object.values(filters).filter(Boolean).length;
  focused=p?.id||'';
  return `<div class="stack">
    <div class="row between"><h2>${plan?'Action plan':'Assess practices'}</h2><div class="row">
      ${plan?btn('planCSV','Action plan CSV','','','down'):btn('guided',guided?'Show register':'Guided questions','','','assess')}
      ${btn('requirement','Buyer requirement','','','plus')}${btn('requirements','Import CSV','','link')}</div></div>
    ${metrics(all)}
    ${plan&&P.findings.some(f=>inScope(f))?`<div class="notice row between">${P.findings.filter(f=>!f.closed&&inScope(f)).length}/${P.findings.filter(f=>inScope(f)).length} corrective actions open. Review dates and record follow-up tests.${btn('findings','Open findings')}</div>`:''}
    <div class="row between"><div class="row">${btn('filters','Filters'+(filteredCount?' · '+filteredCount:''),'','','filter')}${btn('saved','Saved views · '+P.savedFilters.length,'','plain')}${filteredCount?btn('clear','Reset','','link'):''}<span class="muted small">${list.length} of ${all.length} practices${plan?' · '+esc(filters.sort||'Priority'):''}</span></div>
      ${p?`<div class="row">${btn('prev','Previous','','plain','back')}<small class="muted">${list.indexOf(p)+1} / ${list.length}</small>${btn('next','Next','','plain','right')}</div>`:''}
    </div>
    ${!p?`<div class="notice">No practices match these filters. ${btn('clear','Show all')}</div>`:`<div class="${guided?'guided':'split'}">${guided?'':`<aside class="register" aria-label="Practice list">${list.map(a=>workRow(a,plan)).join('')}</aside>`}
      <section class="panel stack" id="detail" tabindex="-1">${workDetail(p,plan)}</section></div>`}
    </div>`;
}
function workRow(p,plan){
  const s=statusFor(p),flag=s.exception?'Open finding':s.recurring?'Review due':s.overdue?'Overdue':plan?s.priority:p.answer;
  const detail=plan?(p.owner||'Unassigned')+' · '+(p.due||'No due date'):p.ref+' · '+s.evidence;
  return `<button data-act="practice" data-id="${esc(p.id)}" aria-pressed="${focused===p.id}"><span>${esc(p.title)}<small>${esc(detail)}</small></span>${badge(flag,s.exception||s.overdue?'bad':flag==='High'||flag==='Partly'||flag==='No'||s.recurring?'warn':flag==='Yes'?'good':'muted')}</button>`;
}
function workDetail(p,plan){
  const s=statusFor(p),uses=useList(p.id),docs=P.procedures.filter(d=>d.practiceId===p.id),findings=P.findings.filter(f=>f.practiceId===p.id);
  const work=`<div class="notice stack"><div class="row between"><h3>${esc(s.priority)} priority</h3>${btn('action','Edit action',p.id,'primary')}</div>
    <div><b>${esc(s.action)}</b><p class="muted small">${esc(s.why)}</p></div>
    <div class="row small">${badge(p.owner||'Unassigned')}${badge('Due · '+(p.due||'Unset'),s.overdue?'bad':'')}${badge('Review · '+(p.next||'Unset'),s.recurring?'warn':'')}${p.effort?badge(p.effort):''}</div>
    ${p.dependencies?`<small>Depends on ${esc(p.dependencies)}</small>`:''}
    ${findings.map(f=>btn('finding',(f.closed?'Closed':'Open')+' · '+f.id+' · '+(f.owner||'Unassigned'),f.id)).join('')}</div>`;
  const guide={
    'Yes':'Check a real event. Link the record that shows who did what and when.',
    'Partly':'Which step is missing? Assign the next action and set a deadline.',
    'No':'Start with a small repeatable procedure. Ask the suggested owner to try it.',
    'Unknown':'Ask '+p.suggested+' to walk through a recent example.',
    'Not applicable':'Excluded from applicable counts. Choose another answer to bring it back into scope.'
  };
  return `<div class="row between"><span class="eyebrow">${esc(paths[p.path])}${p.path==='soc'?' · '+esc(p.category||'Security'):''} / ${esc(p.group)}</span><small class="muted mono">${esc(p.id)} · r${p.rev}</small></div>
    ${P.exchange.updates.some(r=>r.practiceId===p.id)?`<div class="row">${badge('BenchBoss task · '+exCurrent(p).status)}${btn('go','Handoff history','exchange','link','exchange')}</div>`:''}
    ${activeCases().filter(c=>c.steps.some(s=>s.practiceId===p.id)).map(c=>btn('caseJump','Walkthrough · '+c.label,c.id,'link','casework')).join('')}
    ${relevantActivities(p).map(x=>`<div class="notice"><b>${esc(x.name)} · r${x.rev}</b><p>${esc(x.method)}</p>${btn('sharedPick','Shared practice',x.id,'link','shared')}</div>`).join('')}
    ${plan?work:''}
    <div><h2 class="question">${esc(p.question)}</h2><p class="muted small">${esc(p.risk)}</p></div>
    <div class="row answers" role="group" aria-label="Current practice">${answers.map(a=>`<button data-act="answer" data-id="${a}" aria-pressed="${a===p.answer}">${a===p.answer?ico('check',15):''}${a}</button>`).join('')}</div>
    <p>${esc(guide[p.answer])}${isExcluded(p)?' '+esc(p.reason):''}</p>
    <div class="row">${btn('editpractice','Practice & test',p.id)}${btn('link','Link evidence',p.id,'','plus')}${btn('draft','Draft procedure',p.id,'link')}${btn('asDocs','Document control',p.id,'link')}</div>
    <div class="row small">${badge('Evidence · '+s.evidence,s.evidence==='Sufficient'?'good':'warn')}${badge('Manual test · '+p.test,p.test==='Exception'?'bad':'')}${badge('Findings · '+findings.filter(f=>!f.closed).length+' open')}</div>
    ${uses.map(u=>`<div class="row between small"><span>${esc(byId(P.evidence,u.evidenceId).title)} · ${esc(isStale(u)?'Reconsider':u.decision)}</span>${btn('review','Review use',u.id,'link')}</div>`).join('')}
    ${plan?'':work}
    <details ${guided?'open':''}><summary>How to put this into practice</summary><div class="stack">
    ${[['Implementation',p.procedure||p.how],['Low-cost option',p.cheap],['Suggested owner',p.suggested],['What to save',p.save],['Weak evidence',p.weak],['How to check',p.check],['Acceptance rule',p.rule],['Frequency',p.frequency],['Source',p.source==='Customer'?'Customer term · '+p.ref:p.edition+' · '+p.ref],['Coverage',p.limits],['Private notes',p.notes]].filter(x=>x[1]).map(([label,text])=>`<div><b>${label}</b><p>${esc(text)}</p></div>`).join('')}</div></details>
    <details><summary>Procedure revisions · ${docs.length}</summary><div class="stack">${docs.slice().reverse().map(d=>`<div><b>r${d.revision} · ${esc(d.status)} · ${esc(d.date)}</b><p>${esc(d.reviewer||'No reviewer')} · Effective ${esc(d.effective||'undecided')}</p><pre>${esc(d.text)}</pre>${btn('revise','Revise or review',d.id)}</div>`).join('')||'<p>Draft a procedure using your recorded answers. Human review is separate from implementation.</p>'}</div></details>
    ${guided?btn('next','Next question','','primary','right'):''}`;
}
function updatePractice(p,patch,label){
  const prior=clone(p);
  if(['rule','procedure','frequency','question','ref'].some(k=>k in patch&&patch[k]!==p[k])){p.rev++;if(!('test' in patch)||patch.test===prior.test)patch.test='Untested'}
  Object.assign(p,patch);closeModal();commit(label+' · '+p.title,prior);bringDetail();
}
function actionEdit(id){
  const p=practice(id),s=statusFor(p);editingId=id;
  modal('Plan · '+p.title,form('action',`<div class="notice">${esc(s.why)}<p>${esc(s.action)}</p></div>
    ${field('action','Next action (blank uses the recommendation)',p.action,'area')}
    <div class="grid">${field('owner','Owner',p.owner,'text','placeholder="'+esc(p.suggested)+'"')}
    ${field('due','Due date',p.due,'date')}${field('effort','Effort estimate',p.effort,'text','placeholder="e.g. 2 hours"')}${field('next','Next review',p.next,'date')}
    ${select('priority','Priority override',p.priority,[['','Automatic'],'High','Medium','Low'])}${field('dependencies','Depends on',p.dependencies)}</div>
    <p class="small muted">When you complete a review, set the next date. A blank target date leaves the action unscheduled.</p>`,'Save action'));
}
function practiceEdit(id){
  const p=practice(id);editingId=id;
  modal(p.title,form('editpractice',`<p class="small muted">${esc(p.limits)} Editing the rule, procedure or frequency flags previous decisions for reconsideration.</p>
    ${p.source==='Customer'?field('question','Buyer requirement',p.question,'area','required')+field('ref','Contract or buyer source',p.ref,'text','required'):''}
    ${field('procedure','Actual procedure',p.procedure,'area','placeholder="'+esc(p.how)+'"')}
    ${field('frequency','Frequency',p.frequency,'text','required')}
    ${field('rule','Acceptance rule',p.rule,'area','required')}
    ${select('test','Manual test outcome',p.test,outcomes)}
    ${field('notes','Private notes and test basis',p.notes,'area')}
    <p class="small muted">Changing a rule resets an unchanged manual result. Record a new result after checking the revised rule.</p>`,'Save practice'));
}
function procedureDialog(id,prior){
  const p=practice(id);docId=id;
  const title=prior?.title||({departure:'Access removal',release:'Release approval','quality-release':'Release approval'}[id]||p.title);
  const prompts=id==='departure'?'List assigned accounts. Compare departure and each removal time. Ask the owner to investigate missing logs.':id==='release'||id==='quality-release'?'Identify the release and required tests. Compare result, reviewer and authorization to the release time. Hold exceptions for a decision.':p.check;
  const text=prior?.text||`${title} — ${P.name}
Scope · ${P.scope.commitments||'[Decision needed]'}
Current answer · ${p.answer}
Owner · ${p.owner||'[Assign an owner]'}
Trigger · ${p.frequency||'[Choose when to act]'}
Method · ${p.procedure||'[Confirm actual steps] '+p.how}
Check · ${prompts}
Rule to confirm · ${p.rule}
Records · ${p.save}
Correction deadline · ${p.due||'[Set deadline or escalation rule]'}`;
  modal(title,form('procedure',`<p class="notice">Each save creates a new revision. A draft is a proposal. Confirm the text and effective date with a human reviewer. Names are self-reported.</p>
    ${field('title','Procedure title',title,'text','required')}
    ${field('text','Procedure',text,'area','required style="min-height:250px"')}
    ${field('rule','Acceptance rule for this revision',prior?.rule||p.rule,'area','required')}
    <div class="grid">${field('effective','Effective date','','date')}${field('reviewer','Human reviewer')}</div>
    ${tick('reviewed','I confirm human review of this revision today')}
    ${tick('adopt','Apply this reviewed method and rule to the practice now')}
    <p class="small muted">Applying a revision resets the manual test and flags previous evidence uses. A saved draft or unadopted revision leaves the active practice unchanged.</p>
    <p class="small muted">Leave unchecked to save a draft. Reviews are recorded today. Earlier effective dates may describe an existing procedure and do not establish a historical approval.</p>`,'Save new revision'));
}
const requirementHeader=['id','requirement','source','rule','owner','due'];
const requirementExample=[requirementHeader,['B91','Test each release before shipment','Fictional order B-91','Match the build ID and verify a passing test before dispatch.','Quality lead','2027-01-15']];
function customPractice(f){
  const id='REQ-'+f.id;
  requirePB(f.requirement.length<=2000&&f.rule.length<=12000&&f.owner.length<=800&&f.source.length<=800,'Shorten buyer text, rule, owner or source before importing.');
  requirePB(validId(id)&&!!f.id&&f.requirement&&f.source&&f.rule&&validDate(f.due),'Check the requirement ID, text, buyer source, rule and date.');
  requirePB(!practice(id),'Duplicate customer requirement '+id+'.');
  return {...starter({id,path:f.path||buyerPath(),title:f.requirement,group:'Buyer terms',source:'Customer',ref:f.source,question:f.requirement,
    edition:'Buyer terms as entered',verified:'Unverified',limits:'User-entered term. Confirm applicability, revision and acceptance with the buyer.',
    risk:'An unsupported claim can lead to rejection by the buyer.',owner:'Contract owner',how:'Agree on a repeatable check for the order and identify who can release it.',
    save:'Order reference, dated check, item identifier and decision.',weak:'An unsigned checklist with no order or test identifier.',cheap:'Add a sign-off column to the existing lot log.',
    check:'Select one order and trace its result to the stated acceptance rule.',frequency:'Each applicable order',rule:f.rule,accumulate:false}),owner:f.owner,due:f.due};
}
function parseRequirements(text){
  const [header,...rows]=parseCSV(text);requirePB(JSON.stringify(header)===JSON.stringify(requirementHeader),'Use the exact columns in the example CSV.');
  const items=rows.map(row=>customPractice(Object.fromEntries(header.map((k,i)=>[k,row[i]]))));
  requirePB(new Set(items.map(p=>p.id)).size===items.length,'Duplicate requirement IDs in CSV.');return items;
}
function addRequirements(items){
  P.practices.push(...items);closeModal();clearFilters();page='assess';focused=items[0].id;
  commit('Added buyer requirements · '+items.map(p=>p.id).join(', '));bringDetail();
}
function bringDetail(){
  const d=$('#detail');if(!d)return;
  const el=$('.register [aria-pressed=true]');if(el)el.parentElement.scrollTop=Math.max(0,el.offsetTop-70);
  if(window.innerWidth<801)d.scrollIntoView({block:'start'});
}
function switchItem(offset){
  const list=filtered(page==='plan'),i=list.findIndex(p=>p.id===focused);
  focused=list[(i+offset+list.length)%list.length]?.id;render();bringDetail();$('#detail')?.focus({preventScroll:true});
}
const workCommands={
 filters:filterDialog,clear(){clearFilters();closeModal();render()},
 guided(){guided=!guided;render()},practice(id){focused=id;render();bringDetail()},
 prev:()=>switchItem(-1),next:()=>switchItem(1),
 metric(id,b){filters={[id]:b.dataset.value};if(['answer','test','evidence'].includes(id)&&b.dataset.value!=='Not applicable')filters.applicable='yes';focused='';render()},
 unknown(){page='assess';clearFilters();filters.answer='Unknown';render()},
 due(){page='plan';clearFilters();filters.urgent='yes';render()},
 answer(value){
   const p=practice(focused);if(p.answer===value&&value!=='Not applicable')return;
   if(value==='Not applicable'){editingId=p.id;modal('Explain this exclusion',form('exclude',field('reason','Why is this outside the agreed scope?',p.reason,'area','required'),'Exclude practice'));return}
   updatePractice(p,{answer:value,reason:''},'Answer changed to '+value);
 },
 action:actionEdit,editpractice:practiceEdit,draft:id=>procedureDialog(id),revise(id){const r=byId(P.procedures,id);procedureDialog(r.practiceId,r)},
 finding:openRehearsal,
 requirement(){modal('Add buyer requirement',form('requirement',`<p>Record a buyer term for the selected framework. Confirm the current order or contract first.</p>
  ${select('path','Framework',buyerPath(),P.paths.map(k=>[k,paths[k]]))}${field('id','Unique ID',uid('B').slice(2,8),'text','pattern="[a-zA-Z0-9_\\-]{1,70}" required')}
  ${field('requirement','Requirement','','area','required')}${field('source','Order, contract or buyer source','','text','required')}${field('rule','Acceptance rule','','area','required')}
  <div class="grid">${field('owner','Owner')}${field('due','Due date','','date')}</div>`,'Add requirement'))},
 addcsv(){const path=$('#modal [name=importPath]').value;pending.forEach(p=>p.path=path);addRequirements(pending);pending=null},template(){download('requirements.csv',csv(requirementExample),'text/csv')},
 planCSV(){download((P.demo?'FICTIONAL-':'')+P.id+'-action-plan.csv',reportPlanCSV(),'text/csv')}
};
const workTransactions={
 filters(f){filters=f;focused='';closeModal();render()},
 exclude(f){updatePractice(practice(editingId),{answer:'Not applicable',reason:f.reason},'Excluded with reason')},
 action:f=>updatePractice(practice(editingId),f,'Updated next action'),
 editpractice(f){if(f.question)f.title=f.question;updatePractice(practice(editingId),f,'Edited practice and test')},
 procedure(f){
   requirePB(!f.reviewed||(f.reviewer&&f.effective&&!/\[(Decision|Assign|Confirm|Set|Choose)/i.test(f.text)),'Before recording human review, resolve bracketed decisions and enter a reviewer and effective date.');
   const revision=P.procedures.filter(d=>d.practiceId===docId).length+1;
   const {reviewed,adopt,...rest}=f;
   requirePB(!adopt||(reviewed&&f.effective<=today()),'Review this revision first and wait until its effective date to apply it.');
   const p=practice(docId),prior=clone(p);
   if(adopt){p.rev++;p.rule=f.rule;p.procedure=f.text;p.test='Untested'}
   P.procedures.push({id:uid('PR'),practiceId:docId,...rest,date:today(),revision,status:reviewed?'Reviewed':'Draft'});
   closeModal();commit((adopt?'Applied':'Saved')+' procedure · '+f.title+' r'+revision,adopt?prior:null);toast('Revision '+revision+(adopt?' applied. Recheck evidence and test again.':' saved. Implementation unchanged.'));
 },
 requirement(f){addRequirements([customPractice(f)])}
};
