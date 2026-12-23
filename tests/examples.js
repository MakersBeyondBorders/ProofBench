/* Create or check the explicitly fictional interchange examples. Node 22+ */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'), create=process.argv.includes('--create');
const sources=require('./engine.cjs').scripts();
vm.runInNewContext(sources+'\n('+check.toString()+')()', {assert,fs,path,create,root,console,crypto:globalThis.crypto});
function check(){
  const file=(name,text)=>{
    if(create) fs.writeFileSync(path.join(root,name),text);
    return fs.readFileSync(path.join(root,name),'utf8');
  };
  for(const quality of [false,true]){
    const project=makeDemo(quality);
    const name=quality?'supplier-quality':'mixed';
    const raw=file('examples/FICTIONAL-'+name+'.json',backupText(project));
    P=parseBackup(raw);
    assert(P.demo&&P.practices.length===(quality?18:36));
    assert.deepEqual(parseBackup(backupText(P)),P);
    if(!quality){
      assert.equal(P.evidence.length,1);
      assert.deepEqual(P.uses.map(u=>u.decision),['Sufficient','Insufficient']);
      for(const fn of [
        p=>p.records[1].equipmentId='missing',
        p=>p.scope.deadline='10000-01-01',
        p=>p.uses[0].date='wrong',
        p=>p.uses[0].scopeRev=999,
        p=>p.procedures[0].reviewer='  ',
        p=>p.practices[0].how='Not approved',
        p=>p.procedures.push({...p.procedures[0],id:'OTHER'})
      ]){
        const q=clone(P);fn(q);assert.throws(()=>parseBackup(backupText(q)));
      }
      const closed=P.findings.find(f=>f.closed);
      assert(rhLatestSupports(P,closed));
      const other={...P.events[1],id:'LATER',approved:'11:40'};
      P.events.push(other);
      rhAddRun(P,other,{practiceId:'release',reviewer:'Example reviewer',retestId:closed.id});
      assert(!rhLatestSupports(P,closed));
    }
    console.log('PASS',name,'project and round trip');
  }
  const multi=makePortfolio(false);
  P=parseBackup(file('examples/FICTIONAL-four-frameworks.json',backupText(multi)));
  assert.equal(P.practices.length,88);assert.equal(P.activities.length,2);
  assert.deepEqual(parseBackup(backupText(P)),P);
  console.log('PASS four-framework fixture and round trip');
  P=parseBackup(file('examples/FICTIONAL-ten-paths.json',backupText(makePortfolio())));
  assert.equal(P.practices.length,148);
  assert.equal(P.cases.length,1);
  assert.equal(P.registers.controls.length,1);assert.equal(P.registers.studies.length,1);
  assert.deepEqual(parseBackup(backupText(P)),P);
  console.log('PASS ten-path training fixture with both registers and a first article walkthrough');
  const demo=makeDemo();
  P=newProject('New',['soc','quality']);
  const buyer=parseRequirements(file('templates/requirements.csv',csv(requirementExample)));
  assert.equal(buyer[0].id,'REQ-B91');
  const sample=file('examples/FICTIONAL-events.csv',csv([rhFields,...demo.events.map(e=>rhFields.map(k=>e[k]))]));
  assert.equal(rhParseRecords(P,sample).length,3);
  assert.equal(file('templates/events.csv',rhFields.join(',')+'\r\n').trim(),rhFields.join(','));
  console.log('PASS buyer and event CSV files, malformed inputs and superseded follow-up');
}
