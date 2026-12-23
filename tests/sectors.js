/* node tests/sectors.js · Static coverage checks, no network or build required. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=['content','frameworks','sectors'].map(k=>fs.readFileSync(path.resolve(__dirname,'../src/'+k+'.js'),'utf8')).join('\n');
vm.runInNewContext(code+'\n('+check.toString()+')()', {assert,console,URL});
function check(){
  const {sources,practices,covers,intros,questions,editions}=SECTORS;
  const expected={
    aero:'scope drawing supplier training first calibration trace disposition release corrective',
    med:'scope risk design change supplier verification release complaint report corrective',
    cmmc:'scope boundary assets vendors access training incident assessment plan review',
    ot:'scope risk vendors access session release closure incident restore review',
    soc1:'scope transaction objectives vendors access release reconcile exception testing review',
    soc3:'scope commitments boundary categories vendors testing incident claims review release'
  };
  const keys=Object.keys(expected).sort();
  for(const index of [covers,intros,questions,editions])assert.deepEqual(Object.keys(index).sort(),keys);
  for(const k of keys){
    assert(covers[k].length>80&&intros[k].length>80&&editions[k].trim());
    assert(questions[k].length>=3&&questions[k].every(x=>x.endsWith('?')));
    assert.deepEqual(practices.filter(p=>p.path===k).map(p=>p.id).sort(),expected[k].split(' ').map(id=>k+'-'+id).sort());
  }
  const all=[...CONTENT.practices,...EXT.practices,...practices];
  assert.equal(all.length,148);
  for(const field of ['id','question'])assert.equal(new Set(all.map(p=>p[field])).size,all.length);
  console.log('PASS Six new paths, 60 stable identifiers, 148 unique questions and matching scope content');
  const register=[...CONTENT.sources,...EXT.sources,...sources];
  assert.equal(new Set(register.map(s=>s.id)).size,register.length);
  for(const s of sources){
    const url=new URL(s.url);
    assert.equal(url.protocol,'https:');
    assert(['www.acquisition.gov','www.ecfr.gov','www.fda.gov','www.cisa.gov','csrc.nist.gov','www.aicpa-cima.com','saemobilus.sae.org'].includes(url.hostname));
    assert(s.title&&s.limits&&s.edition&&s.verified==='2026-12-23');
    assert(practices.some(p=>p.source===s.id));
  }
  for(const p of practices){
    for(const field of 'id title group question ref source verified limits edition risk how save weak owner check cheap rule frequency'.split(' ')){
      assert(typeof p[field]==='string'&&p[field].trim(),p.id+' · '+field);
    }
    const src=sources.find(s=>s.id===p.source);
    assert(src&&p.edition===src.edition&&p.verified===src.verified&&p.limits===covers[p.path]);
    assert(p.accumulate&&!p.answer&&!p.test&&!p.category&&p.question.endsWith('?'));
  }
  console.log('PASS All '+sources.length+' sector sources referenced and every practice linked to a reviewed publication');
  assert(/FCI/.test(covers.cmmc)&&/CUI/.test(covers.cmmc));
  assert(/fictional/.test(covers.med)&&/patient/.test(intros.med));
  assert(/live systems/.test(intros.ot)&&/restricted/.test(covers.aero));
  assert(/CPA/.test(covers.soc1)&&/private/.test(covers.soc3));
  console.log('PASS Sensitive-data cautions, site safety and CPA review limits present');
}
