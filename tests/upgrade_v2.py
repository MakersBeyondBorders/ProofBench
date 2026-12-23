"""Copy genuine v2 assessments, retain the original bytes and opt into the new catalog."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json, os
root=Path(__file__).resolve().parents[1]
raw=(root/'tests/v2-four.json').read_bytes()
old=json.loads(raw)['project']
assert old['version']=='2.0.0' and len(old['practices'])==88
with sync_playwright() as pw:
    exe=os.getenv('PB_CHROMIUM')
    browser=pw.chromium.launch(executable_path=exe) if exe else pw.webkit.launch()
    page=browser.new_page(offline=bool(exe))
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda x:errors.append(str(x)))
    page.on('request',lambda req:errors.append(req.url) if req.url.startswith(('http:','https:')) else None)
    page.goto((root/'web/index.html').as_uri())
    loc=page.locator
    def act(k):loc('button[data-act="'+k+'"]').first.click()
    def tab(k):loc('nav [data-id="'+k+'"]').click()
    def state():
        return page.evaluate('Object.fromEntries(Object.entries(localStorage))')
    def read():
        expect(loc('#savestate')).to_have_text('Saved locally')
        return page.evaluate('P')
    key='proofbench.v2.local-3882'
    page.evaluate('([key,old])=>{localStorage.setItem(key,old);localStorage.setItem("pb.v2.current",key)}',[key,json.dumps(old)])
    page.reload()
    before=state()
    act('import')
    loc('#inputFile').set_input_files(root/'tests/v2-four.json')
    expect(loc('#preview')).to_contain_text('Version 2 guidance will stay pinned')
    assert state()==before
    act('restore')
    copy=read()
    assert copy['contentVersion']==old['contentVersion']
    assert copy['version']=='3.0.0'
    assert all(copy[k]==v for k,v in old.items() if k not in ['version','updated','history','boundaries'])
    assert all(copy['boundaries'][k]==v for k,v in old['boundaries'].items())
    assert copy['history'][:len(old['history'])]==old['history']
    assert not copy['cases'] and copy['exchange']['tests']==[] and copy['registers']['studies']==[]
    assert page.evaluate('activePaths(P).length==4 && P.uses.every(u=>!isStale(u))')
    page.reload()
    assert read()==copy
    previous=state()['pb.v3.current']
    act('home')
    act('legacy')
    act('restore')
    second=read()
    assert state()['pb.v3.current']!=previous
    tab('scope');act('reviewUpdate')
    expect(loc('#modal')).to_contain_text('0 new exercises for this scope')
    act('upgrade')
    new=read()
    assert new['contentVersion']=='2026.12.23-r3' and new['scopeRev']==old['scopeRev']+1
    assert page.evaluate('activePaths(P).length===10 && P.uses.every(isStale)')
    assert new['practices']==old['practices']
    act('scope')
    loc('#modal [name=aero]').check()
    loc('#modal button[type=submit]').click()
    assert len(read()['practices'])==98
    assert page.evaluate("P.practices.slice(88).every(p=>p.path==='aero'&&p.answer==='Unknown')&&P.runs.length===3")
    with page.expect_download() as d:
        act('backup')
    data=json.loads(d.value.path().read_bytes())
    page.reload()
    assert data['schema']==3 and data['project']==read()
    after=state()
    assert json.loads(after[previous])==copy and after[key]==before[key] and after['pb.v2.current']==key
    assert (root/'tests/v2-four.json').read_bytes()==raw
    act('home');act('import')
    for n,change in enumerate([('version','1.0.0'),('contentVersion','2026.12.23-r3'),('paths',['ot']),('boundaries',{})]):
        project={**old,change[0]:change[1]}
        loc('#inputFile').set_input_files({'name':f'bad-{n}.json','mimeType':'application/json','buffer':json.dumps({'format':'ProofBench','schema':2,'project':project}).encode()})
        expect(loc('#preview')).to_contain_text('No changes made')
        expect(loc('#modal button[data-act=restore]')).to_have_count(0)
        assert state()==after
    assert not errors,errors
    print('PASS',browser.browser_type.name,'v2 file and stored copy, pinned history, expansion, 98 practices, backup, bad inputs')
    browser.close()
