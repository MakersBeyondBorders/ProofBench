"""Exercise private handoff files with the actual browser and no network."""
import csv
import io
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

app = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'web/index.html'
root = Path(__file__).resolve().parents[1]


def encode(rows):
    out = io.StringIO()
    csv.writer(out).writerows(rows)
    return out.getvalue().encode('utf8')


def check(browser):
    ctx = browser.new_context(offline=browser.browser_type.name=='chromium',
                              viewport={'width':1340,'height':900},accept_downloads=True)
    p = ctx.new_page()
    errors = []
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
    p.on('dialog',lambda d:d.accept())
    for scheme in ('http','https'):
        ctx.route(scheme+'://**/*',lambda r:r.abort())
    p.set_default_timeout(6000)
    loc, js = p.locator, p.evaluate

    def act(action, key=None):
        sel = ('nav ' if action=='go' else '')+f'button[data-act="{action}"]'
        if key is not None:
            sel += f'[data-id="{key}"]'
        loc(sel+':visible').first.click()

    def saved():
        expect(loc('#savestate')).to_contain_text('Saved locally')

    def get_file(selector):
        with p.expect_download() as d:
            loc(selector).first.click()
        return d.value.path().read_bytes()

    def preview(kind,data):
        act('exImport',kind)
        loc('#exInput').set_input_files({'name':'exchange.csv','mimeType':'text/csv','buffer':data})
        expect(loc('#exPreview')).not_to_be_empty()

    def choose(name,x):
        loc(f'#modal input[name="{name}"][value="{x}"]').check()

    def apply():
        loc('#modal [name=approve]').check()
        loc('#modal [type=submit]').click()
        expect(loc('dialog')).not_to_be_visible()
        saved()

    def leave():
        p.keyboard.press('Escape')
        expect(loc('dialog')).not_to_be_visible()

    def export(ids):
        act('exStart')
        for x in ids:
            choose('chosen',x)
        loc('#exSearch').fill('release')
        expect(loc('#exCount')).to_contain_text(f'{len(ids)} selected')
        raw = get_file('#modal [type=submit]')
        saved()
        return list(csv.reader(io.StringIO(raw.decode('utf-8-sig'))))

    print(browser.browser_type.name,browser.version)
    p.goto(app.as_uri())
    act('demo');saved()
    initial = js('P')
    act('go','exchange')
    assert js('P.exchange.batches.length===0')
    boss=export(['release','departure'])
    assert boss[0] == next(csv.reader((root/'templates/benchboss.csv').read_text().splitlines()))
    h,release,departure = [boss[0],*sorted(boss[1:],key=lambda r:r[3],reverse=True)]
    assert len(boss)==3 and release[:2]==['FICTIONAL',initial['id']]
    assert release[3]=='release' and departure[3]=='departure'
    assert 'EV-247' not in str(boss)
    saved_once=js('P')
    loc('#view details summary').last.click()
    repeat=get_file('[data-act=exRepeat]')
    assert list(csv.reader(io.StringIO(repeat.decode('utf-8-sig'))))==boss
    for mangled in [
            [h,release,release],
            [h,['PRIVATE']+release[1:]],
            [h,[release[0],'other']+release[2:]],
            [h,release[:2]+['unknown']+release[3:]],
            [h,release[:6]+['2026-02-30','Done']],
            [h,release[:-1]+['Passed']],
            [h,release,departure[:4]+['<script>bad()</script>']+departure[5:]],
            [h[:-1],release[:-1]]]:
        preview('boss',encode(mangled))
        expect(loc('#exPreview .bad')).to_be_visible()
        leave()
        assert js('P')==saved_once
    print('PASS selected exports, original re-download, atomic malformed file and duplicate checks')

    act('go','assess');act('practice','release');act('action','release')
    loc('#modal [name=owner]').fill('Edited at desk')
    loc('#modal [type=submit]').click();saved()
    act('go','exchange')
    boss=[h,release,departure]
    release[5:]=['Edited in task tool','2027-02-10','Done']
    departure[4:]=['Review log, then retest','=X99','2027-03-23','Blocked']
    preview('boss',encode(boss))
    expect(loc('#exPreview')).to_contain_text('Local conflict')
    loc('#modal [name=row0]').select_option('local')
    loc('#modal [name=row1]').select_option('merge')
    loc('#modal [type=submit]').click()
    expect(loc('#modal .error')).to_contain_text('confirmation')
    assert js('P.exchange.updates.length===0')
    apply()
    q=js('P')
    for key in ['runs','findings','uses','evidence']:
        assert q[key]==initial[key]
    assert js("practice('release').owner==='Edited at desk'&&practice('release').due==='2027-02-10'&&exCurrent(practice('release')).status==='Done'")
    assert js("practice('departure').owner==='=X99' && practice('departure').action==='Review log, then retest'")
    assert js("practice('release').test==='Met'&&practice('departure').test!=='Met'")
    preview('boss',encode(boss))
    expect(loc('#exPreview')).to_contain_text('Return already applied')
    leave()
    second=export(['departure'])
    assert second[1][5]=="'=X99"
    second[1][-1]='Done'
    newer=export(['departure'])
    preview('boss',encode(second));expect(loc('#exPreview')).to_contain_text('Superseded');leave()
    newer[1][-1]='Done'
    preview('boss',encode(newer))
    loc('#modal [name=row0]').select_option('merge');apply()
    assert js("practice('departure').owner==='=X99' && practice('departure').test!=='Met' && P.findings.some(f=>!f.closed)")
    updated=export(['communication'])
    updated[1][5]='Owner of internal notices'
    updated[1][7]='In progress'
    preview('boss',encode(updated))
    loc('#modal [name=row0]').select_option('merge');apply()
    assert js("exCurrent(practice('communication')).status==='In progress'")
    print('PASS explicit conflict choices, formula-safe round trip, replay prevention, supersession, Done leaves findings and tests unchanged')

    p.set_viewport_size({'width':375,'height':830})
    act('theme')
    assert js('document.documentElement.scrollWidth<=innerWidth')
    raw=get_file('[data-act=exTemplate]')
    sample=list(csv.reader(io.StringIO(raw.decode('utf-8-sig'))))
    assert sample==list(csv.reader((root/'templates/arrowhead.csv').read_text().splitlines()))
    h,row=sample
    checkpoint=js('P')
    for malformed in [
        [h,row,row], [h,row[:2]+['2026-05-01T23:59']+row[3:]],
        [h,row[:2]+['2999-05-01T23:59Z']+row[3:]],
        [h,row[:7]+['Unknown']+row[8:]], [h,['PRIVATE']+row[1:]],
        [h,row[:3]+['']+row[4:]]]:
        preview('arrow',encode(malformed));expect(loc('#exPreview .bad')).to_be_visible();leave()
        assert js('P')==checkpoint
    row[2]='2026-05-12T23:59-04:00'
    row[8]='Private-reference-X397'
    preview('arrow',encode(sample))
    assert js("document.querySelector('#modal').scrollWidth<=document.querySelector('#modal').clientWidth+1")
    choose('testRows','0');choose('practiceIds','release');choose('practiceIds','inspection')
    apply()
    evidence=js('P.evidence.at(-1)')
    assert evidence['start']=='2026-05-13' and evidence['sensitivity']=='Sensitive'
    assert 'DMM-04' in evidence['notes'] and 'revision 3' in evidence['notes']
    assert js('P.evidence.length===2&&P.uses.length===4&&P.uses.slice(-2).every(u=>u.evidenceId===P.evidence.at(-1).id&&u.decision==="Pending")')
    assert js('P.runs')==initial['runs'] and js('P.findings')==initial['findings']
    preview('arrow',encode(sample));expect(loc('#exPreview')).to_contain_text('Already imported');leave()
    act('go','reports')
    packet=loc('#rpt-view').get_attribute('srcdoc')
    assert all(x not in packet for x in ['AH-054','Private-reference-X397',evidence['id'],'Edited at desk','=X99'])
    backup=json.loads(get_file('button[data-act=backup]').decode('utf8'))['project']
    assert backup==js('P')
    p.reload();saved()
    assert backup==js('P')
    for edit in ["q.exchange.updates[0].batchId='other'", "q.exchange.tests[0].evidenceId='unknown'",
                 "q.exchange.tests[0].practiceIds.push('missing')", "q.exchange.batches[0].rows[0].status='Passed'"]:
        assert js('()=>{const q=clone(P);'+edit+';try {parseBackup(backupText(q));return false}catch{return true}}')
    assert not errors,errors
    print('PASS dated sensitive test, independent pending uses, malformed records, mobile dark layout, packet redaction, backup and reload')
    p.set_viewport_size({'width':1240,'height':920})
    act('home');act('new','quality')
    loc('#modal [name=name]').fill('Isolated trial')
    for _ in range(3):
        loc('#wizardNext').click()
    saved()
    act('go','exchange')
    assert len(list(csv.reader(io.StringIO(get_file('[data-act=exTemplate]').decode('utf-8-sig')))))==1
    preview('arrow',raw)
    expect(loc('#exPreview .bad')).to_contain_text('PRIVATE')
    leave()
    assert js('P.exchange.tests.length===0 && P.evidence.length===0')
    package=export(['inspection','supplier'])
    for returned in package[1:]:
        returned[5]='Returned owner'
    act('go','assess');act('practice','supplier');act('action','supplier')
    loc('#modal [name=owner]').fill('Locally revised owner')
    loc('#modal [type=submit]').click();saved()
    act('practice','inspection');act('editpractice','inspection')
    loc('#modal [name=rule]').fill('Check the current order and any revisions before signoff.')
    loc('#modal [type=submit]').click();saved()
    act('go','exchange');preview('boss',encode(package))
    expect(loc('#exPreview')).to_contain_text('Export again')
    loc('#exPreview select').select_option('returned');apply()
    assert js("practice('supplier').owner==='Returned owner' && !practice('inspection').owner && P.exchange.updates.length===1")
    assert not errors,errors
    print('PASS private template isolation, changed practice rejection and explicit conflict replacement')
    ctx.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        exe=os.getenv('PB_CHROMIUM')
        b=pw.chromium.launch(executable_path=exe) if exe else pw.webkit.launch()
        try:
            check(b)
        finally:
            b.close()

