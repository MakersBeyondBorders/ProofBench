/* Run with Node 22+ from any directory. No third party modules. */
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const inputs=require('./engine.cjs').scripts();
const context=vm.createContext({assert,crypto:globalThis.crypto,console});
vm.runInContext(inputs+'\n('+testRehearsal.toString()+')();',context);
function testRehearsal(){
  const test=(label,fn)=>{fn();console.log('PASS',label)};
  const q=makeDemo(), [first,fixed,exit]=q.events;
  const assess=(event,changes={})=>rhEvaluate({...event,...changes});
  const statuses=(event,changes={})=>assess(event,changes).map(c=>c.status).join(' / ');
  const change=(mutate)=>{const project=clone(q);mutate(project);return project};
  test('Release 2.4.7 has three separate checks and two sources',()=>{
    const checks=assess(first);
    assert.equal(checks[0].detail,'12 minutes before deployment');
    assert.equal(checks[1].detail,'35 minutes late');
    assert.equal(statuses(first),'Met / Exception / Met');
    assert.match(checks[0].source,/Buyer/); assert.match(checks[1].source,/Company/);
  });
  test('Missing approval, corrected approval, self-approval and missing identity',()=>{
    assert.equal(statuses(first,{approved:''}),'Met / Insufficient evidence / Met');
    assert.equal(statuses(first,{approved:'10:35'}),'Met / Met / Met');
    assert.equal(statuses(first,{approved:'10:35',approver:'  a.   COLE '}),'Met / Met / Exception');
    assert.equal(statuses(first,{approved:'10:35',approver:''}),'Met / Met / Insufficient evidence');
  });
  test('Strict earlier-than comparison, including equal UTC instants in different offsets',()=>{
    assert.equal(statuses(first,{approved:first.at,tested:first.at}),'Exception / Exception / Met');
    assert.equal(statuses(first,{approved:'2026-05-12T06:42-04:00',tested:'2026-05-12T16:12+05:30'}),'Exception / Exception / Met');
    assert.equal(statuses(first,{approved:'2026-05-12T06:41:59.999-04:00'}),'Met / Met / Met');
    assert.equal(assess(first,{approved:'2026-05-12T07:17-04:00'})[1].detail,'35 minutes late');
    assert.equal(rhDay('2026-05-13T00:05+01:00'),'2026-05-12');
  });
  test('Missing deployment, missing test or failed test cannot imply success',()=>{
    assert.equal(statuses(first,{at:''}),'Insufficient evidence / Insufficient evidence / Met');
    assert.equal(statuses(first,{tested:''}),'Insufficient evidence / Exception / Met');
    assert.equal(statuses(first,{passed:'Fail'}),'Exception / Exception / Met');
    assert.equal(statuses(first,{passed:'Unknown'}),'Insufficient evidence / Exception / Met');
  });
  test('Contractor exit at 1h, 27h and missing, with inclusive 24h and offset boundaries',()=>{
    const checks=assess(exit);
    assert.equal(statuses(exit),'Met / Exception / Insufficient evidence');
    assert.equal(checks[0].detail,'1 hour after departure · on time');
    assert.equal(checks[1].detail,'27 hours after departure · 3 hours late');
    assert.equal(statuses(exit,{repo:'2026-05-15T05:00-04:00',vpn:'2026-05-15T09:00:01Z'}),'Met / Met / Exception');
    assert.equal(statuses(exit,{idp:'2026-05-14T08:00Z'}),'Insufficient evidence / Exception / Insufficient evidence');
  });
  test('Invalid dates, missing time zones, missing IDs and invalid links rejected',()=>{
    for (const bad of ['2026-02-29T10:00Z','2026-11-31T10:00Z','2026-05-12T10:35','2026-05-12T24:10Z','2026-05-12T10:35+15:00']){
      assert.throws(()=>rhValidateEvent({...first,approved:bad}));
    }
    for (const mutate of [
      p=>p.events.push(p.events[0]),p=>p.events.shift(),p=>p.runs[0].procedureId='unknown',
      p=>p.runs[0].practiceId='departure',p=>p.runs[0].evidenceId='broken',
      p=>p.runs[0].results[0].detail='forged',p=>p.runs[1].retestId='broken',
      p=>p.findings.pop(),p=>p.findings[1].closed=true,p=>p.findings[0].runId='unknown',
      p=>p.events[0].id='constructor',p=>p.events[0].id='',p=>p.events[0].id='a'.repeat(81),
      p=>p.runs[1].event.at=first.at,p=>p.findings[1].due='2026-13-45'
    ]) assert.throws(()=>validateRehearse(change(mutate)));
  });
  test('Later successful sample linked to preserved original exception across JSON round trip',()=>{
    const loaded=parseBackup(backupText(q));
    const original=loaded.findings.find(f=>f.key==='approved');
    assert.ok(original.closed && rhCanClose(loaded,original));
    assert.equal(loaded.runs[0].results[1].status,'Exception');
    assert.equal(loaded.runs[1].retestId,original.id);
    assert.equal(loaded.runs[1].event.id,fixed.id);
    assert.equal(statuses(fixed),'Met / Met / Met');
    loaded.events[0].approved='10:35';
    assert.equal(loaded.runs[0].event.approved,'2026-05-12T11:17Z');
    assert.equal(loaded.runs[0].results[1].detail,'35 minutes late');
    assert.ok(!rhCurrent(loaded,loaded.runs[0]));
    validateProject(loaded);
  });
  test('Zero events and incomplete windows are review questions, not success',()=>{
    const p=newProject('No events',['soc'],'Type II');
    assert.match(rhCoverage(p,'release').limitation,/No eligible events/);
    assert.match(rhCoverage(p,'release').limitation,/incomplete/);
    assert.equal(rhCoverage(p,'release').selected,0);
    assert.equal(rhCoverage(p,'release').population,0);
  });
  test('Out-of-period and undated records excluded, sample gaps and stale inputs surfaced',()=>{
    assert.match(rhCoverage(q,'release').limitation,/2 of 91 calendar days/);
    assert.match(rhCoverage(q,'release').limitation,/2026-05-20 to 2026-06-30/);
    const p=change(p=>{p.scope.start=p.scope.end='2026-05-12';});
    p.events.push({...first,id:'unknown',at:''},{...first,id:'extra'});
    const c=rhCoverage(p,'release');
    assert.equal(c.population,2);assert.equal(c.selected,1);assert.equal(c.gaps,1);
    assert.equal(c.first,c.last);assert.equal(c.first,'2026-05-12');
    assert.equal(c.outside,1);assert.equal(c.undated,1);
    const practice=p.practices.find(x=>x.id==='release');
    practice.rev++;
    assert.equal(rhCoverage(p,'release').selected,0);
    practice.rev--;
    p.evidence[0].rev++;
    assert.equal(rhCoverage(p,'release').selected,0);
    p.scopeRev++;
    assert.equal(rhCoverage(p,'departure').selected,0);
  });
  test('CSV round trip, mixed offsets and quotes, duplicate and unsafe rows rejected atomically',()=>{
    const event={...first,id:'EX-7',name:'abc, "123"',approved:'2026-05-12T06:35-04:00'};
    const data=records=>csv([rhFields,...records.map(e=>rhFields.map(k=>e[k]))]);
    const imported=rhParseRecords(q,data([event]));
    assert.equal(imported.length,1);assert.equal(imported[0].name,event.name);
    assert.equal(statuses(imported[0]),'Met / Met / Met');
    const before=JSON.stringify(q);
    for (const bad of [[first],[event,event],[event,{...event,id:'EV-X',name:'<script>bad</script>'}],
      [{...event,id:'a'.repeat(81)}],[{...event,at:'not an ISO date'}],[{...event,id:'EV.8'}],[{...event,vpn:event.at}]]) {
      assert.throws(()=>rhParseRecords(q,data(bad)));
    }
    assert.equal(JSON.stringify(q),before);
  });
  test('Supplier-only path records releases against quality-release without SOC content',()=>{
    const p=newProject('Example',['quality']);
    const event={...first};
    p.events.push(event);
    rhAddRun(p,event,{practiceId:'quality-release',reviewer:'Reviewer'});
    validateProject(p);
    assert.equal(p.findings.length,1);assert.equal(p.findings[0].practiceId,'quality-release');
    assert.ok(!p.paths.includes('soc'));
  });
  test('A failed follow-up keeps original gap and creates its own open finding',()=>{
    const p=clone(q), f=p.findings.find(f=>f.key==='repo');
    const sample={...exit,id:'EXIT-10',at:'2026-05-21T09:00Z',idp:'2026-05-21T09:05Z',repo:'2026-05-22T15:00Z',vpn:'2026-05-21T11:00Z'};
    p.events.push(sample);
    rhAddRun(p,sample,{practiceId:'departure',reviewer:'Reviewer',retestId:f.id});
    validateProject(p);
    assert.equal(rhCanClose(p,f),false);assert.equal(p.findings.length,q.findings.length+1);
  });
}
