// Private, path-specific records. Assessment answers and evidence reviews stay independent.
const rgTitles={isms:'Statement of Applicability',lab:'Site comparisons'};
const rgChoices=['Include','Exclude','Undecided'];
const rgProgress=['Unknown','Planned','Partial','Implemented','Outside scope'];
const rgLabels={title:'Control',source:'Source and version',choice:'Applicability',basis:'Reason',owner:'Owner',progress:'Implementation',supplier:'Outsourced activity and retained duties',riskBasis:'Related risk or obligation',riskId:'Risk identifier',riskTitle:'Linked risk',riskRev:'Risk revision',riskDecision:'Risk decision',evidenceId:'Evidence identifier',evidenceTitle:'Evidence',evidenceRev:'Evidence revision',scopeRev:'Scope revision',vendors:'Scope vendor statement'};
let rgState;
function resetRegisters(){rgState={path:'',isms:'',lab:'',edit:''}}
resetRegisters();
function initRegisters(q){q.registers={controls:[],studies:[]};return q}
function rgRisk(q,id){
  const risk=byId(q.records,id);
  return {riskId:id,riskTitle:risk?.title||'',riskRev:risk?.assessment?.rev||0,riskDecision:risk?.assessment?.decisions.at(-1)?.id||''};
}
function rgEvidence(q,id){
  const e=byId(q.evidence,id);
  return {evidenceId:id,evidenceTitle:e?.title||'',evidenceRev:e?.rev||0};
}
function rgContext(q,riskId='',evidenceId=''){
  return {...rgRisk(q,riskId),...rgEvidence(q,evidenceId),scopeRev:q.scopeRev,vendors:q.scope.vendors};
}
function rgDrift(v){
  const changed=[],live=rgContext(P,v.riskId,v.evidenceId);
  if(v.scopeRev!==live.scopeRev)changed.push('Assessment scope changed');
  if(v.vendors!==live.vendors)changed.push('Vendor statement changed');
  if(v.riskTitle!==live.riskTitle||v.riskRev!==live.riskRev||v.riskDecision!==live.riskDecision)changed.push('Risk or treatment changed');
  if(v.evidenceRev!==live.evidenceRev||v.evidenceTitle!==live.evidenceTitle)changed.push('Evidence changed');
  if(v.evidenceId&&isExpired(byId(P.evidence,v.evidenceId)))changed.push('Evidence expired');
  return changed;
}
function rgControlState(c){
  const v=c.versions.at(-1),r=v.review;
  if(rgDrift(v).length)return 'Reconsider';
  if(!r)return 'Needs review';
  if(r.decision==='Changes requested')return 'Revise';
  return r.next<=today()?'Review due':'Reviewed';
}
// Compare fixed-point decimal values exactly, including the inclusive limit.
function rgNumber(s){
  requirePB(typeof s==='string'&&/^[+-]?\d{1,12}(?:\.\d{1,9})?$/.test(s),'Enter a decimal with at most 12 whole digits and 9 decimal places. Use a period, with no exponent or unit.');
  const [a,b='']=s.replace(/^[+-]/,'').split('.');
  return (s.startsWith('-')?-1n:1n)*BigInt(a+b.padEnd(9,'0'));
}
function rgOffset(value,target){
  const d=rgNumber(value)-rgNumber(target);
  return d<0n?-d:d;
}
function rgDecimal(d){
  const digits=d.toString().padStart(10,'0');
  return (digits.slice(0,-9)+'.'+digits.slice(-9)).replace(/\.?0+$/,'');
}
function rgFail(s,r){return r.values.some(x=>rgOffset(x,r.target)>rgNumber(s.limit))}
function rgStudyState(s){
  const r=s.rounds.at(-1),last=s.reviews.at(-1);
  if(rgFail(s,r))return !r.action?'Action needed':r.action.due<today()?'Retest overdue':'Retest needed';
  if(!last)return 'Review result';
  return last.scopeRev===P.scopeRev?'Closed':'Reconsider';
}
function validateRegisters(q){
  const ok=requirePB,g=q.registers,used=new Set();
  const words=(x,keys)=>keys.split(' ').every(k=>typeof x[k]==='string'&&!!x[k].trim());
  const list=(x,min=0)=>Array.isArray(x)&&x.length>=min&&x.length<=10000;
  const day=t=>validDate(t)&&t;
  const rev=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max;
  const norm=x=>x.trim().toLowerCase();
  const logical=(e,k)=>{
    ok(validId(e.id)&&!used.has(e.id)&&words(e,'code')&&e.code.length<=80,'Check the register ID and reference.');
    const key=k+' '+norm(e.code);
    ok(!used.has(key),'Use a unique reference for each entry.');used.add(e.id);used.add(key);
  };
  ok(g&&list(g.controls)&&list(g.studies),'Invalid specialist registers.');
  ok(!g.controls.length||byId(q.practices,'isms-soa'),'Missing security management practice.');
  ok(!g.studies.length||byId(q.practices,'lab-competence'),'Missing laboratory practice.');
  for(const c of g.controls){
    logical(c,'control');
    ok(list(c.versions,1),'A control must include a revision.');
    for(const [i,v] of c.versions.entries()){
      ok(v.rev===i+1&&validStamp(v.at)&&rev(v.scopeRev,q.scopeRev)&&words(v,'title source owner basis riskBasis change supplier')&&typeof v.vendors==='string','Check the control revision, source, risk, owner and reason.');
      ok(rgChoices.includes(v.choice)&&rgProgress.includes(v.progress)&&(v.choice==='Exclude')===(v.progress==='Outside scope'),'Use Outside scope only for an excluded control. Choose an implementation state for all other entries.');
      ok(['riskId','riskTitle','riskDecision','evidenceId','evidenceTitle'].every(key=>typeof v[key]==='string'),'Invalid register link.');
      const risk=byId(q.records,v.riskId),e=byId(q.evidence,v.evidenceId);
      const prior=c.versions[i-1];
      if(prior)ok(v.at>=(prior.review?.at||prior.at)&&v.scopeRev>=prior.scopeRev,'Check control revision chronology.');
      ok(v.riskId?risk?.kind==='Risk'&&v.riskTitle.trim()&&Number.isSafeInteger(v.riskRev)&&v.riskRev>=0&&v.riskRev<=(risk.assessment?.rev||0)&&(!v.riskDecision||risk.assessment?.decisions.some(d=>d.id===v.riskDecision&&d.rev<=v.riskRev)):!v.riskTitle&&v.riskRev===0&&!v.riskDecision,'Broken linked risk or decision.');
      ok(v.evidenceId?e&&v.evidenceTitle.trim()&&rev(v.evidenceRev,e.rev):!v.evidenceTitle&&v.evidenceRev===0,'Broken evidence reference.');
      const review=v.review;
      if(review!==null){
        ok(review&&validStamp(review.at)&&review.at>=v.at&&words(review,'reviewer note')&&day(review.next)&&review.next>review.at.slice(0,10)&&['Reviewed','Changes requested'].includes(review.decision),'A review needs a reviewer, note and future check date.');
        ok(review.decision!=='Reviewed'||v.choice!=='Undecided','Resolve applicability before recording a completed review.');
      }
    }
  }
  for(const s of g.studies){
    logical(s,'study');
    ok(words(s,'name method units rule owner')&&rgNumber(s.limit)>=0n,'Check the comparison details and enter a nonnegative absolute limit.');
    ok(list(s.sites,2)&&s.sites.length<=40&&s.sites.every(v=>typeof v==='string'&&v.trim()&&v.length<=800)&&new Set(s.sites.map(norm)).size===s.sites.length,'Enter 2–40 distinct site labels.');
    ok(list(s.rounds,1)&&list(s.reviews),'Include an initial observation.');
    const refs=new Set();
    for(const [i,r] of s.rounds.entries()){
      ok(validStamp(r.at)&&day(r.date)&&r.date<=r.at.slice(0,10)&&rev(r.scopeRev,q.scopeRev)&&words(r,'reference')&&!refs.has(norm(r.reference)),'Use a distinct record reference and an observation date no later than entry.');
      refs.add(norm(r.reference));
      ok(!i||(s.rounds[i-1].action&&r.date>s.rounds[i-1].date&&r.at>=s.rounds[i-1].action.at&&r.scopeRev>=s.rounds[i-1].scopeRev),'A retest needs a corrective action and a later observation date.');
      ok(Array.isArray(r.values)&&r.values.length===s.sites.length,'Enter one result for each site.');
      rgNumber(r.target);r.values.forEach(rgNumber);
      const a=r.action;
      if(a!==null)ok(a&&rgFail(s,r)&&validStamp(a.at)&&a.at>=r.at&&day(a.due)&&a.due>=r.date&&words(a,'cause correction prevention check owner'),'A corrective action needs a variance, complete details and a deadline on or after the observation.');
    }
    for(const [i,d] of s.reviews.entries()){
      const last=s.rounds.at(-1);
      ok(!rgFail(s,last)&&validStamp(d.at)&&d.at>=last.at&&rev(d.scopeRev,q.scopeRev)&&d.scopeRev>=last.scopeRev&&(!i||(s.reviews[i-1].scopeRev<d.scopeRev&&s.reviews[i-1].at<=d.at))&&words(d,'reviewer note'),'Closure needs a current in-limit comparison, reviewer and rationale.');
    }
  }
}
function seedRegisters(q){
  if(!q.demo)return;
  if(!q.registers)initRegisters(q);
  if(q.paths.includes('isms')&&!q.registers.controls.length){
    const risk=q.records.find(r=>r.kind==='Risk'&&r.id!=='RISK-03');
    const v={rev:1,at:'2026-12-15T12:00:00.000Z',review:null,title:'Restore hosted readings',source:'Fictional continuity plan r3',choice:'Include',basis:'A lost reading can affect the customer’s response.',riskBasis:'A service interruption could hide trends.',owner:'Service lead',progress:'Planned',supplier:'The provider stores backups. We test restoration and reconcile the restored data.',change:'First review of supplier responsibilities.',...rgContext(q,risk?.id||'')};
    q.registers.controls.push({id:'SOA-DEMO',code:'REC-04',versions:[v]});
  }
  if(q.paths.includes('lab')&&!q.registers.studies.length){
    q.registers.studies.push({id:'STUDY-DEMO',code:'VOLT-06',name:'Bench supply check',method:'Fixture method V-11 r2',units:'V',owner:'Technical lead',rule:'Fictional plan COMP-06, common 5 V signal',limit:'0.010',sites:['Assembly','Calibration'],reviews:[],rounds:[{at:'2026-05-21T15:00:00.000Z',scopeRev:q.scopeRev,date:'2026-05-21',target:'5.000',reference:'Fictional round R-01',values:['5.005','5.018'],action:null}]});
  }
}
function registerSummary(){
  const {controls,studies}=P.registers,lines=[];
  if(P.paths.includes('isms'))lines.push(controls.length+(controls.length===1?' applicability entry · ':' applicability entries · ')+controls.filter(x=>rgControlState(x)!=='Reviewed').length+' awaiting review or revision');
  if(P.paths.includes('lab'))lines.push(studies.length+(studies.length===1?' site comparison · ':' site comparisons · ')+studies.filter(x=>rgStudyState(x)!=='Closed').length+' open');
  return lines;
}


function rgPath(){return P.paths.includes(rgState.path)?rgState.path:P.paths.includes('isms')?'isms':'lab'}
function rgItems(path=rgPath()){return path==='isms'?P.registers.controls:P.registers.studies}
function rgViewDetails(entries){
  return `<dl class="rg-fields">${entries.map(([key,val])=>`<div><dt>${esc(key)}</dt><dd>${esc(val||'None recorded')}</dd></div>`).join('')}</dl>`;
}
function rgSnapshot(v){
  const r=v.review;
  const fields=['source','owner','choice','progress','basis','riskBasis','supplier','vendors'];
  return `<div class="stack">
    ${rgViewDetails(fields.map(k=>[rgLabels[k],v[k]]).concat([
      ['Risk at revision',v.riskId?v.riskTitle+' · '+v.riskId+' r'+v.riskRev+(v.riskDecision?' · '+v.riskDecision:''):'No internal link'],
      ['Evidence at revision',v.evidenceId?v.evidenceTitle+' · '+v.evidenceId+' r'+v.evidenceRev:'No record linked']]))}
    <p class="muted small">${esc(v.at)} · Scope r${v.scopeRev} · ${esc(v.change)}</p>
    ${r?`<section class="notice"><b>${esc(r.decision)} · ${esc(r.reviewer)}</b><p>${esc(r.note)}</p><p class="small">${esc(r.at)} · Review again ${esc(r.next)}</p></section>`:''}
  </div>`;
}
function rgChanges(v,prior){
  if(!prior)return '';
  const keys=Object.keys(rgLabels).filter(k=>v[k]!==prior[k]);
  return `<section class="stack"><h4>What changed since r${prior.rev}</h4><div class="rg-diff">
    ${keys.map(k=>`<p><b>${esc(rgLabels[k])}</b><br><del>${esc(prior[k]||'—')}</del> → <ins>${esc(v[k]||'—')}</ins></p>`).join('')||'<p>No register fields changed. See the revision reason.</p>'}
  </div></section>`;
}
function rgControlDetail(c){
  const v=c.versions.at(-1),state=rgControlState(c),changed=rgDrift(v);
  const risk=byId(P.records,v.riskId),e=byId(P.evidence,v.evidenceId);
  return `<div class="row between"><span class="eyebrow">${esc(c.code)} · r${v.rev}</span>${badge(state,state==='Reviewed'?'good':'warn')}</div>
    <h3>${esc(v.title)}</h3>
    ${changed.length?`<div class="notice warn">${esc(changed.join(' · '))}. Review the current context and save a new revision.</div>`:''}
    <div class="row">${!v.review&&!changed.length?btn('rgReview','Record review',c.id,'primary','check'):''}${btn('rgRevise','New revision',c.id)}${btn('jump','Assess applicability','isms-soa','link','right')}</div>
    ${rgChanges(v,c.versions.at(-2))}
    ${rgSnapshot(v)}
    ${risk||e?`<section class="stack"><h4>Linked records today</h4>
      ${risk?`<div class="notice">${esc(risk.title)} · ${esc(assuranceRiskLabel(risk))}
        ${inScope(risk)?btn('rgRisk','Inspect risk',risk.id,'link'):badge('Inactive path')}</div>`:''}
      ${e?`<div>${btn('evidenceGo',e.title+' · r'+e.rev,e.id,'link','right')}${isExpired(e)?badge('Expired','bad'):''}</div>`:''}
    </section>`:''}
    ${c.versions.length>1?`<h4>Earlier decisions</h4>${c.versions.slice(0,-1).reverse().map(old=>`<details><summary>r${old.rev} · ${esc(old.title)} · ${esc(old.review?.decision||'Unreviewed')}</summary>${rgSnapshot(old)}</details>`).join('')}`:''}`;
}
function rgRoundDetail(s,r){
  const a=r.action;
  return `<div class="stack"><p class="small muted">${esc(r.reference)} · Scope r${r.scopeRev} · Entered ${esc(r.at)}</p>
    <p>Assigned value <b>${esc(r.target)} ${esc(s.units)}</b> · Maximum absolute difference ≤ ${esc(s.limit)} ${esc(s.units)}</p>
    <div class="rg-cells">${r.values.map((x,i)=>{
      const d=rgOffset(x,r.target),outside=d>rgNumber(s.limit);
      return `<div class="rg-site"><strong>${esc(s.sites[i])}</strong>
        <span><small>Result</small><b>${esc(x)}</b></span>
        <span><small>Absolute difference</small><b>${rgDecimal(d)}</b></span>
        <span>${outside?badge('Outside limit','bad'):badge('Within limit','good')}</span></div>`;
    }).join('')}</div>
    ${a?`<h4>Corrective action</h4>${rgViewDetails([['Cause and affected work',a.cause],['Immediate correction',a.correction],['Prevention',a.prevention],['Follow-up check',a.check],['Responsible',a.owner],['Retest due',a.due]])}<p class="small muted">Recorded ${esc(a.at)}</p>`:''}
  </div>`;
}
function rgStudyDetail(s){
  const r=s.rounds.at(-1),state=rgStudyState(s),last=s.reviews.at(-1);
  return `<div class="row between"><span class="eyebrow">${esc(s.code)} · ${esc(s.method)}</span>${badge(state,state==='Closed'?'good':'warn')}</div>
    <h3>${esc(s.name)}</h3><p>${esc(s.rule)} · ${esc(s.owner)}</p>
    <div class="row">${rgFail(s,r)?(r.action?btn('rgRetest','Record retest',s.id,'primary','plus'):btn('rgAction','Plan corrective action',s.id,'primary')):state==='Closed'?'':btn('rgClose',last?'Recheck closure':'Review & close',s.id,'primary','check')}${btn('jump','Assess result validity','lab-competence','link','right')}</div>
    ${r.scopeRev!==P.scopeRev?'<div class="notice warn">Scope changed. Confirm these sites, methods, conditions and results still apply before relying on this comparison.</div>':''}
    <h4>Round ${s.rounds.length} · ${esc(r.date)}</h4>${rgRoundDetail(s,r)}
    ${s.reviews.slice().reverse().map(d=>`<div class="notice"><b>Closure · Scope r${d.scopeRev} · ${esc(d.reviewer)}</b><p>${esc(d.note)}</p><p class="muted small">${esc(d.at)}</p></div>`).join('')}
    ${s.rounds.length>1?`<h4>Previous rounds</h4>${s.rounds.slice(0,-1).map((old,i)=>`<details><summary>Round ${i+1} · ${esc(old.date)} · Outside limit</summary>${rgRoundDetail(s,old)}</details>`).join('')}`:''}`;
}
function registersView(){
  const k=rgPath(),security=k==='isms',items=rgItems(k),x=byId(items,rgState[k])||items[0];
  const options=Object.keys(rgTitles).filter(p=>P.paths.includes(p));
  if(!options.length)return '<p>Select information security or laboratory competence in Scope to start a register.</p>';
  return `<div class="stack">
    <div class="row">${options.map(p=>btn('rgTab',rgTitles[p],p,p===k?'selected':'',pathIcons[p])).join('')}</div>
    <section class="panel stack"><div class="row between rg-head"><div class="rg-title">
    <div class="eyebrow">${esc(paths[k])} · Internal records</div><h3>${rgTitles[k]}</h3>
    <p class="small muted">${esc(registerSummary()[options.indexOf(k)])}</p></div>
    <div class="row">${items.length?btn('rgCSV','Private CSV',k,'','down'):''}${security?btn('rgRevise','Add control','','primary','plus'):btn('rgStudy','New comparison','','primary','plus')}</div></div>
    <p>${security?'Enter your own controls. Compare your risk treatment decisions and supplier responsibilities with the full licensed reference set. Review each inclusion or exclusion. These entries do not change assessment answers or evidence decisions.':'Compare results for the same item, method and unit against a documented absolute limit. Check the scheme rules and uncertainty separately. This arithmetic cannot determine proficiency or establish accreditation.'}</p></section>
    ${x?`<div class="split"><aside class="register">${items.map(item=>{
      const label=security?item.versions.at(-1).title:item.name,state=security?rgControlState(item):rgStudyState(item);
      return `<button class="rg-control" data-act="rgPick" data-id="${esc(item.id)}" aria-pressed="${item===x}"><span>${esc(label)}<small>${esc(item.code)} · ${security?'r'+item.versions.length:item.sites.length+' sites'}</small></span>${badge(state,['Reviewed','Closed'].includes(state)?'good':'warn')}</button>`;
    }).join('')}</aside><section id="detail" tabindex="-1" class="panel stack rg-detail">${security?rgControlDetail(x):rgStudyDetail(x)}</section></div>`:
    `<section class="panel"><h3>${security?'Start with one risk':'Follow a result across sites'}</h3><p>${security?'Describe one safeguard in your own words. Link a risk and an inventory record if available, then ask a reviewer to challenge your assumptions.':'Identify the source of the assigned value and decision rule. For example, compare readings from two sites using a common reference signal.'}</p></section>`}
  </div>`;
}


function rgRequired(key,label,value='',type='text',extra=''){
  return field(key,label,value,type,'required '+extra);
}
function rgControlForm(id){
  rgState.edit=id;
  const c=byId(P.registers.controls,id),v=c?.versions.at(-1)||{};
  const risks=P.records.filter(r=>r.kind==='Risk'&&(inScope(r)||v.riskId===r.id));
  const link=r=>[r.id,r.title+' · '+r.id];
  modal(c?'Revise applicability':'Add control',form('rgControl',`
    <p>Use the identifier and wording from your own register. Keep licensed text and sensitive material in the source repository.</p>
    ${c?badge(c.code+' · New revision '+(v.rev+1)):rgRequired('code','Control reference','','text','placeholder="Example · REC-04"')}
    ${rgRequired('title','Control in your own words',v.title)}
    <div class="grid">${rgRequired('source','Source and version',v.source)}${rgRequired('owner','Control owner',v.owner)}
    ${select('choice','Applicability',v.choice||'Undecided',rgChoices)}
    ${select('progress','Implementation',v.progress||'Unknown',rgProgress)}</div>
    ${rgRequired('basis','Why include or exclude this control?',v.basis,'area')}
    ${select('riskId','Linked risk',v.riskId||'',[['','No internal link'],...risks.map(link)])}
    ${rgRequired('riskBasis','Risk, treatment or other obligation',v.riskBasis,'area')}
    ${rgRequired('supplier','Outsourced activity and retained duties',v.supplier,'area','placeholder="Describe responsibilities, or state that the activity is internal."')}
    ${select('evidenceId','Evidence reference',v.evidenceId||'',[['','No record linked'],...P.evidence.map(e=>[e.id,e.title+' · '+e.id+(isExpired(e)?' · expired':'')])])}
    ${rgRequired('change','Reason for this revision',c?'':'Initial entry')}
    <p class="small muted">A new revision retains earlier decisions. Linking evidence here does not mark it sufficient. Check actual implementation in Assess.</p>`,'Save revision'));
  const choice=$('#modal [name=choice]'),progress=$('#modal [name=progress]');
  choice.onchange=()=>{if(choice.value==='Exclude')progress.value='Outside scope';else if(progress.value==='Outside scope')progress.value='Unknown'};
}
function rgReviewForm(id){
  rgState.edit=id;
  const c=byId(P.registers.controls,id),v=c.versions.at(-1);
  modal('Review applicability',form('rgReview',`
    <p>${esc(c.code)} · r${v.rev} · ${esc(v.choice)} · ${esc(v.title)}</p><p class="notice">${esc(v.basis)}</p>
    ${select('decision','Decision','',v.choice==='Undecided'?['Changes requested']:['Reviewed','Changes requested'])}
    ${rgRequired('reviewer','Reviewer')}
    ${rgRequired('note','Review findings and required follow-up','','area')}
    ${rgRequired('next','Next review','','date')}
    <p class="small muted">A review records the decision on this revision. Revisit changes in risks, supplier terms, scope and evidence separately.</p>`,'Record review'));
}
function rgReadRound(f,s){
  let sites=s?.sites,values=[];
  if(s)values=sites.map((_,i)=>f['site'+i]);
  else{
    sites=[];
    for(const line of f.results.split(/\r?\n/).filter(x=>x.trim())){
      const fields=line.split('|').map(x=>x.trim());
      requirePB(fields.length===2&&fields[0]&&fields[1],'Use one site label and its decimal result per line, separated by |.');
      sites.push(fields[0]);values.push(fields[1]);
    }
    requirePB(sites.length>=2&&sites.length<=40&&new Set(sites.map(x=>x.toLowerCase())).size===sites.length,'Enter 2–40 distinct site labels.');
  }
  requirePB(rgNumber(s?s.limit:f.limit)>=0n,'The maximum absolute difference cannot be negative.');
  rgNumber(f.target);values.forEach(rgNumber);
  return {sites,values};
}
function rgStudyForm(id=''){
  rgState.edit=id;
  const s=byId(P.registers.studies,id);
  modal(s?'Record retest':'New site comparison',form('rgRound',`
    ${s?`<p class="notice">${esc(s.name)} · ${esc(s.method)} · ${esc(s.units)} · Limit ${esc(s.limit)}<br>${esc(s.rule)}</p><p>Use the same sites, method, unit and limit for the follow-up. A different design needs its own comparison.</p>`:
       `<div class="grid">${rgRequired('code','Comparison reference')}${rgRequired('owner','Responsible lead')}</div>
       ${rgRequired('name','Item and quantity being compared')}
       <div class="grid">${rgRequired('method','Common method and revision')}${rgRequired('units','Common unit','','text','placeholder="V"')}</div>
       ${rgRequired('rule','Plan or scheme reference and criterion')}
       ${rgRequired('limit','Maximum absolute difference, inclusive','','text','inputmode="decimal" placeholder="0.010"')}`}
    <div class="grid">${rgRequired('date','Round date',today(),'date','max="'+today()+'"')}
    ${rgRequired('target','Assigned value','','text','inputmode="decimal" placeholder="5.000"')}</div>
    ${rgRequired('reference','Round record and assigned value source')}
    ${s?`<div class="grid">${s.sites.map((site,i)=>rgRequired('site'+i,site+' · '+s.units,'','text','inputmode="decimal"')).join('')}</div>`:
      rgRequired('results','Site | result · one pair per line, 2–40 sites','','area','placeholder="North | 5.005&#10;South | 5.018"')}
    <div class="notice" role="status" id="rgPreview"></div>
    ${tick('confirmed','I checked the source, common method, units and applicability of this limit.',false,'yes','required')}
    <p class="small muted">Use plain decimal numbers. A difference exactly at the limit is included. Saving retains this round and its criterion. Correct data entry errors in a new comparison with a cross-reference.</p>`,s?'Save retest':'Save comparison'));
  const el=$('#modal form');
  function preview(){
    const f=Object.fromEntries(new FormData(el));
    try{
      const {sites,values}=rgReadRound(f,s),limit=rgNumber(s?s.limit:f.limit);
      $('#rgPreview').textContent=values.map((v,i)=>{
        const d=rgOffset(v,f.target);
        return sites[i]+' · '+rgDecimal(d)+' '+(s?s.units:f.units)+' difference · '+(d>limit?'Outside limit':'Within limit');
      }).join('\n');
    }catch{$('#rgPreview').textContent='Enter the limit, assigned value and readings to preview each absolute difference.'}
  }
  el.oninput=preview;preview();
}
function rgActionForm(id){
  rgState.edit=id;
  const s=byId(P.registers.studies,id),r=s.rounds.at(-1);
  modal('Corrective action',form('rgAction',`
    <p>${esc(s.name)} · ${esc(r.reference)} · Round ${s.rounds.length}</p>
    ${rgRequired('cause','Investigated cause and impact on other results','','area')}
    ${rgRequired('correction','Immediate correction and affected reports','','area')}
    ${rgRequired('prevention','Prevent recurrence','','area')}
    ${rgRequired('check','How will you verify the correction?','','area')}
    <div class="grid">${rgRequired('owner','Action owner',s.owner)}${rgRequired('due','Retest due','','date')}</div>
    <p>Retest the same sites after correction. The original values remain in the record.</p>`,'Save action'));
}
function rgCloseForm(id){
  rgState.edit=id;
  const s=byId(P.registers.studies,id);
  modal('Review comparison',form('rgClose',`
    <p>${esc(s.name)} · ${esc(s.rounds.at(-1).reference)} · Round ${s.rounds.length}</p>
    ${rgRequired('reviewer','Technical reviewer')}
    ${rgRequired('note','Source checks, uncertainties, actions and basis for closure','','area')}
    ${tick('confirmed','I reviewed the original results, current scope, criterion and any corrective actions.',false,'yes','required')}
    <p class="small muted">This closes an internal comparison. It makes no finding of competence or accreditation.</p>`,'Record closure'));
}
function rgData(){
  const {controls,studies}=P.registers;
  const project=(P.demo?'FICTIONAL · ':'')+P.id;
  if(rgPath()==='isms'){
    const rows=[['project','id','reference','revision','entered','current_status',...Object.values(rgLabels),'change','reviewer','decision','review_at','review_note','next']];
    for(const c of controls)for(const v of c.versions)rows.push([project,c.id,c.code,v.rev,v.at,v===c.versions.at(-1)?rgControlState(c):'Earlier revision',...Object.keys(rgLabels).map(k=>v[k]),v.change,v.review?.reviewer,v.review?.decision,v.review?.at,v.review?.note,v.review?.next]);
    return rows;
  }
  const rows=[['project','id','reference','item','method','unit','lead','criterion','limit','round','date','record','scope_revision','entered','assigned','site','result','absolute_difference','within_limit','cause','correction','prevention','check','owner','due','action_at','study_status','review_history']];
  for(const s of studies)for(const [i,r] of s.rounds.entries()){
    const a=r.action;
    r.values.forEach((x,j)=>{
      const d=rgOffset(x,r.target);
      rows.push([project,s.id,s.code,s.name,s.method,s.units,s.owner,s.rule,s.limit,i+1,r.date,r.reference,r.scopeRev,r.at,r.target,s.sites[j],x,rgDecimal(d),d<=rgNumber(s.limit)?'Yes':'No',a?.cause,a?.correction,a?.prevention,a?.check,a?.owner,a?.due,a?.at,rgStudyState(s),s.reviews.map(h=>[h.at,h.reviewer,'Scope r'+h.scopeRev,h.note].join(' · ')).join('\n')]);
    });
  }
  return rows;
}
function rgPosition(){
  bringDetail();$('#detail')?.focus({preventScroll:true});
}
function rgSave(value,description){
  const path=rgPath(),key=path==='isms'?'controls':'studies',items=rgItems(path);
  const next=byId(items,value.id)?items.map(item=>item.id===value.id?value:item):[...items,value];
  const registers={...P.registers,[key]:next};
  validateProject({...P,registers});
  P.registers=registers;rgState[path]=value.id;closeModal();commit(description+' · '+value.code);rgPosition();
}
const registerCommands={
  rgTab(k){rgState.path=k;render()},
  rgPick(id){rgState[rgPath()]=id;render();rgPosition()},
  rgRisk:id=>openAssurance('risks',id),
  rgRevise:rgControlForm,rgReview:rgReviewForm,rgStudy:()=>rgStudyForm(),rgRetest:rgStudyForm,rgAction:rgActionForm,rgClose:rgCloseForm,
  rgCSV(){
    const file=rgPath()==='isms'?'applicability':'site-comparisons';
    download((P.demo?'FICTIONAL-':'')+P.id+'-'+file+'.csv','\ufeff'+csv(rgData()),'text/csv');
    toast('Private CSV requested. Includes earlier records and review notes.');
  }
};
const registerTransactions={
  rgControl(f){
    const prior=byId(P.registers.controls,rgState.edit);
    const c=prior?clone(prior):{id:uid('SOA'),code:f.code,versions:[]};
    const {code,...fields}=f;
    const evidence=byId(P.evidence,f.evidenceId);
    requirePB(!evidence||!isExpired(evidence),'Choose a current evidence reference or leave the link unset.');
    c.versions.push({...fields,...rgContext(P,f.riskId,f.evidenceId),rev:c.versions.length+1,at:now(),review:null});
    rgSave(c,'Applicability r'+c.versions.length);
  },
  rgReview(f){
    const c=clone(byId(P.registers.controls,rgState.edit)),v=c.versions.at(-1);
    requirePB(!v.review&&!rgDrift(v).length,'Save a current revision first.');
    v.review={...f,at:now()};rgSave(c,'Applicability · '+f.decision);
  },
  rgRound(f){
    const prior=byId(P.registers.studies,rgState.edit);
    const {sites,values}=rgReadRound(f,prior);
    const {code,name,owner,method,units,limit,rule,target,date,reference}=f;
    const s=prior?clone(prior):{id:uid('STUDY'),code,name,owner,method,units,limit,rule,sites,reviews:[],rounds:[]};
    requirePB(f.confirmed==='yes','Confirm methods, units and limits first.');
    s.rounds.push({date,reference,target,values,scopeRev:P.scopeRev,at:now(),action:null});
    rgSave(s,'Comparison round '+s.rounds.length);
  },
  rgAction(f){
    const s=clone(byId(P.registers.studies,rgState.edit)),r=s.rounds.at(-1);
    requirePB(!r.action,'The action is already recorded.');
    r.action={...f,at:now()};rgSave(s,'Comparison action');
  },
  rgClose(f){
    const s=clone(byId(P.registers.studies,rgState.edit));
    requirePB(f.confirmed==='yes','Confirm the review first.');
    s.reviews.push({at:now(),scopeRev:P.scopeRev,reviewer:f.reviewer,note:f.note});
    rgSave(s,'Comparison closed');
  }
};

