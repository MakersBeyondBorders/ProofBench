/* Offline content, source linkage and path-selection regressions. Run node tests/frameworks.js. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const code=['content','frameworks','sectors','core','model','assurance','simulator','rehearse','registers','exchange','cases']
  .map(k=>fs.readFileSync(path.join(__dirname,'..','src',k+'.js'),'utf8')).join('\n');
vm.runInNewContext(code+'\n('+verify.toString()+')()', {assert,console,URL,crypto:globalThis.crypto});

function verify(){
  const all=CONTENT.practices;
  const sourceMap=new Map(CONTENT.sources.map(s=>[s.id,s]));
  assert.equal(sourceMap.size,CONTENT.sources.length);
  assert.equal(CONTENT.version,'2026.12.23-r3');
  assert.equal(EXT.practices.length,66);
  assert.equal(all.length,148);
  assert.equal(new Set(all.map(p=>p.id)).size,all.length);
  assert.equal(new Set(all.map(p=>p.question)).size,all.length);
  for(const s of sourceMap.values()){
    assert.equal(new URL(s.url).protocol,'https:');
    assert(s.title&&s.edition&&s.limits&&validDate(s.verified)&&s.verified);
  }
  const categories=CONTENT.categories.map(x=>x.name);
  for(const p of all){
    safeValue(p);
    assert(validId(p.id));
    for(const k of 'title group question ref source verified limits edition risk how save weak owner check cheap rule frequency'.split(' ')){
      assert.equal(typeof p[k],'string',p.id+' field '+k);
      assert(p[k].trim(),p.id+' field '+k);
    }
    const s=sourceMap.get(p.source);
    assert(s,p.id+' source');
    assert.equal(p.edition,s.edition);
    assert.equal(p.verified,s.verified);
    assert(!/draft/.test(p.source));
    assert.equal(typeof p.accumulate,'boolean');
    assert(Object.hasOwn(paths,p.path));
    assert(p.path==='soc'?categories.includes(p.category||'Security'):!p.category);
    const sample=starter(p);
    assert.equal(sample.answer,'Unknown');
    assert.equal(sample.test,'Untested');
    assert.equal(sample.owner,'');
    assert.equal(sample.suggested,p.owner);
  }
  console.log('PASS · 148 unique exercises, complete fields, linked editions and empty initial decisions');
  const defs=(chosen,cats,edition=CONTENT.version)=>availableDefs({paths:chosen,scope:{categories:cats},contentVersion:edition});
  assert.equal(defs(['soc','quality'],categories,LEGACY_CONTENT).length,22);
  assert.equal(defs(['soc'],categories,LEGACY_CONTENT).length,14);
  assert.equal(defs(['quality'],[],LEGACY_CONTENT).length,8);
  assert.equal(defs(['isms','lab'],[],LEGACY_CONTENT).length,0);
  console.log('PASS · Pinned content stays at 14 Security and 8 quality exercises');
  const count={'Security':18,'Availability':3,'Processing Integrity':4,'Confidentiality':2,'Privacy':7};
  const options=categories.filter(c=>c!=='Security');
  const keys=Object.keys(paths);
  assert.equal(keys.length,10);
  assert.equal(defs(keys,categories,V2_CONTENT).length,88);
  for(const [k,[,steps]] of Object.entries(caseGuides)){
    assert.equal(steps.length,5);
    for(const [id] of steps)assert(byId(all,k+'-'+id),'Missing walkthrough practice '+k+'-'+id);
  }
  let configs=0;
  for(let i=1;i<(1<<keys.length);i++){
    const chosen=keys.filter((k,bit)=>i&(1<<bit));
    const hasSOC=chosen.includes('soc');
    for(let j=0;j<(hasSOC?16:1);j++){
      const cats=hasSOC?['Security',...options.filter((c,bit)=>j&(1<<bit))]:[];
      const selected=defs(chosen,cats);
      const expected=chosen.reduce((v,k)=>v+(k==='soc'?0:V2_PATHS.includes(k)?18:10),0)+cats.reduce((n,c)=>n+count[c],0);
      assert.equal(selected.length,expected,chosen.join()+' · '+cats.join());
      assert(selected.every(p=>chosen.includes(p.path)));
      for(const c of categories){
        const n=selected.filter(p=>p.path==='soc'&&(p.category||'Security')===c).length;
        assert.equal(n,cats.includes(c)?count[c]:0);
      }
      const q=newProject('Coverage check',chosen,'Unsure','',false,cats);
      assert.equal(q.practices.length,expected);
      assert.equal(q.evidence.length+q.events.length+q.runs.length,0);
      const restored=parseBackup(backupText(q));
      assert.deepEqual(restored,q);
      assert.deepEqual(restored.scope.categories,cats);
      configs++;
    }
  }
  assert.equal(configs,8703);
  console.log('PASS · 8,703 framework and category combinations, empty starts, JSON validation and exact round trips');
}
