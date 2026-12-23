/* Node 22+, run from anywhere. Test deterministic policy and sampling logic. */
'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInNewContext(require('./engine.cjs').scripts()+'\n('+exercise.toString()+')();',{console,assert,crypto:globalThis.crypto});
function exercise(){
  const test=(label,fn)=>{fn();console.log('PASS',label)};
  const q=makeDemo();
  const rule=(type,revision,fields)=>({type,revision,id:uid('RULE'),at:now(),reference:'Local procedure',reviewer:'Reviewer',...fields});
  const states=(e,r)=>rhEvaluate(e,r).map(x=>x.status).join('/');
  const fails=(project,change)=>{const p=clone(project);change(p);assert.throws(()=>parseBackup(backupText(p)))};
  test('A rule revision keeps the original result and supersedes earlier samples',()=>{
    const p=clone(q),e=p.events[1],policy=rule('release',1,{testMinutes:12,approvalMinutes:10});
    p.simulator.policies.push(policy);
    assert.equal(rhCoverage(p,'release').selected,0);
    assert.equal(states(e,policy),'Met/Exception/Met');
    assert.equal(p.runs[1].results[1].status,'Met');
    assert.equal(states({...e,approved:'10:32'},policy),'Met/Met/Met');
    const run=rhAddRun(p,e,{practiceId:'release',reviewer:'Operator'});
    assert.equal(run.policyId,policy.id);assert.equal(run.results[1].status,'Exception');
    assert.equal(rhCoverage(p,'release').selected,1);
    p.simulator.policies.push(rule('release',2,{testMinutes:12,approvalMinutes:5}));
    assert.equal(rhCoverage(p,'release').selected,0);
    assert.equal(parseBackup(backupText(p)).runs.at(-1).results[1].status,'Exception');
    fails(p,p=>p.simulator.policies[0].approvalMinutes=1);
    fails(p,p=>p.runs.at(-1).policyId='missing');
    fails(p,p=>p.simulator.policies[1].revision=1);
    fails(p,p=>p.simulator.policies[0].approvalMinutes=-3);
  });
  test('Policy boundary cases for access and recovery, including unknown and negative intervals',()=>{
    const r=rule('departure',1,{hours:27}),e=q.events[2];
    assert.equal(states(e,r),'Met/Met/Insufficient evidence');
    const outage={...rhBlank('restore'),at:'2026-05-12T06:00-04:00',restored:'2026-05-12T14:00Z',integrity:'Yes'};
    assert.equal(states(outage),'Met/Met');
    assert.equal(states(outage,rule('restore',1,{minutes:239})),'Exception/Met');
    assert.equal(states({...outage,restored:'2026-05-12T09:30Z',integrity:'Unknown'}),'Insufficient evidence/Insufficient evidence');
  });
  test('Calibration checks require an identified instrument, inclusive window and independent suitability',()=>{
    const e={...rhBlank('calibration'),at:'2026-05-12T14:00Z',calibrated:'2026-01-01',expires:'2026-05-12',instrument:'DMM-8',suitable:'No'};
    assert.equal(states(e),'Met/Exception');
    assert.equal(states(e,rule('calibration',1,{days:1})),'Exception/Exception');
    assert.equal(states({...e,instrument:'',suitable:'Unknown'}),'Insufficient evidence/Insufficient evidence');
    assert.equal(states({...e,calibrated:'2026-05-15',expires:'2026-06-01'}),'Exception/Exception');
  });
  test('Mock interview needs a consistent practice, evidence and reviewer reasoning',()=>{
    const p=clone(q);
    const e={...rhBlank('interview'),name:'Walkthrough',at:'2026-05-12T14:00Z',interviewFor:'governance',answer:'Policy on file',basis:'Missing approval',role:'Manager',assessment:'Contradicted',ref:'Order 10'};
    p.events.push(e);
    const run=rhAddRun(p,e,{practiceId:'governance',reviewer:'Alice'});
    assert.equal(run.results[0].status,'Exception');
    assert.equal(p.findings.at(-1).runId,run.id);
    assert.equal(parseBackup(backupText(p)).events.at(-1).answer,e.answer);
    assert.equal(states({...e,basis:''}),'Insufficient evidence');
    assert.throws(()=>rhValidateEvent({...e,basis:''}));
    fails(p,p=>p.events.at(-1).interviewFor='inspection');
    fails(p,p=>p.runs.at(-1).practiceId='other');
    assert(!JSON.stringify(run.results).includes(e.answer));
  });
  test('Sampling methods, saved dates, exclusion of out-of-period events and stale runs',()=>{
    const p=clone(q),release=p.events[0];
    for(let i=1;i<=6;i++) p.events.push({...release,id:'REL-'+i,at:'2026-06-0'+i+'T12:00Z'});
    p.events.push({...release,id:'REL-out',at:'2026-07-31T12:00Z'});
    const draw=(how,size,only)=>simDraft(p,'release',how,size,only);
    assert.equal(draw('spread',5,false).population,8);
    assert.equal(draw('recent',1,false).rows[0].id,'REL-6');
    assert.equal(draw('exceptions',1,false).rows[0].id,'REL-247');
    assert.equal(draw('spread',200,true).rows.length,6);
    assert.equal(draw('spread',200,false).rows.length,8);
    assert.deepEqual(draw('spread',3,false),draw('spread',3,false));
    assert.equal(rhCoverage(p,'release').selected,2);
    p.events[0].at='2026-06-12T10:42Z';
    assert.equal(draw('spread',200,true).rows.length,7);
    assert.equal(parseBackup(backupText(p)).simulator.samples[0].rows[0].at,'2026-05-12T10:42Z');
    fails(p,p=>p.simulator.samples[0].rows[0].id='unknown');
    fails(p,p=>p.simulator.samples[0].rows[0].at='2025-02-01T01:00Z');
  });
  test('All modules work independently, with exercises matching each project',()=>{
    for(const [path,key,id] of [['lab','calibration','lab-calibration'],['isms','restore','isms-restore'],['quality','calibration','calibration'],['soc','restore','restore']]){
      const p=newProject('Single path',[path]),e={...rhBlank(key),name:'Example',at:'2026-02-02T12:00Z',ref:'Reference'};
      assert(simKinds(p).includes(key),path+' needs '+key);
      p.events.push(e);
      rhAddRun(p,e,{reviewer:'Reviewer',practiceId:id});
      const restored=parseBackup(backupText(p));
      assert.equal(restored.findings.length,2);
      assert.equal(rhCoverage(restored,key).selected,1);
    }
  });
  test('Expired evidence and a disabled SOC category leave historical results outside current counts',()=>{
    const demo=clone(q);
    demo.evidence[0].expires='2001-01-01';
    assert.equal(rhCoverage(demo,'release').selected,1);
    const p=newProject('Categories',['soc'],'Unsure','',false,['Security','Availability']);
    const interview={...rhBlank('interview'),interviewFor:'soc-recovery',name:'Discussion',at:'2026-01-01T10:00Z',ref:'Note'};
    p.events.push(interview);
    rhAddRun(p,interview,{practiceId:'soc-recovery',reviewer:'Reviewer'});
    assert.equal(rhCoverage(p,'interview').selected,1);
    p.scope.categories=['Security'];
    assert.equal(rhCoverage(p,'interview').population,0);
    assert.equal(simDraft(p,'interview','spread',1,false).rows.length,0);
    assert(!rhCurrent(p,p.runs[0]));
    assert.equal(parseBackup(backupText(p)).runs.length,1);
  });
}

