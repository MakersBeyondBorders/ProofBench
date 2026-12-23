"""Check new path starts, revision and redaction in both browser engines."""
from pathlib import Path
import os, json, csv, io
from playwright.sync_api import sync_playwright, expect
app=Path(__file__).resolve().parents[1]/'web/index.html'
with sync_playwright() as pw:
    engine=os.getenv('PB_CHROMIUM')
    browser=pw.chromium.launch(executable_path=engine) if engine else pw.webkit.launch()
    page=browser.new_page(offline=bool(engine),viewport={'width':1390,'height':960})
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('request',lambda req:errors.append(req.url) if req.url.startswith(('http:','https:')) else None)
    page.on('dialog',lambda d:d.accept())
    page.set_default_timeout(7500)
    page.goto(app.as_uri())
    loc,val=page.locator,page.evaluate
    def act(a,i=None):
        selector=('[data-act="'+a+'"]'+('[data-id="'+i+'"]' if i is not None else ''))
        loc(selector+':visible').first.click()
    def field(k):return loc('#modal [name="'+k+'"]')
    def tab(id):loc('nav [data-id="'+id+'"]').click()
    def submit():loc('#modal [type=submit]').click()
    def saved():expect(loc('#savestate')).to_have_text('Saved locally')
    def width(w):
        page.set_viewport_size({'width':w,'height':900})
        page.wait_for_timeout(100)
        assert val('document.documentElement.scrollWidth<=innerWidth+1'),(w,val('page'))
    def snap(s):
        if os.getenv('PB_SHOTS'):page.screenshot(path=os.path.join(os.environ['PB_SHOTS'],s+'.png'))
    def download(selector):
        with page.expect_download() as d:loc(selector).first.click()
        return d.value.path().read_text('utf8')
    def report():return loc('#rpt-view').get_attribute('srcdoc')
    snap('home')
    act('startTab','sectors')
    snap('industry')
    assert loc('button[data-act=new]').count()==6
    for k in ['aero','med','cmmc','ot','soc1','soc3']:
        act('new',k)
        field('name').fill('Training sample')
        if k=='cmmc':expect(loc('#w1')).to_contain_text('FCI')
        if k=='med':expect(loc('#w1')).to_contain_text('patient')
        submit()
        if k=='aero':snap('wizard')
        submit();submit();saved()
        assert val('P.practices.length===10&&P.paths.length===1') and val('P.paths[0]')==k
        act('overviewTab','cases');act('caseNew',k)
        assert loc('#modal .case-step').count()==5
        field('label').fill('Sample '+k);field('owner').fill('Review owner')
        submit();saved()
        assert val('P.cases.length===1 && caseStatus(P.cases[0])==="Unknown"')
        tab('rehearse')
        assert val('simKinds(P).includes("interview")')
        tab('reports')
        assert 'undefined' not in report() and 'NaN' not in report()
        assert val('pathEdition[P.paths[0]]') in report()
        assert val('P.cases[0].label') not in report()
        act('home')
    print('PASS six sector starts, walkthrough creation, interview availability, independent report headers',flush=True)
    act('demoAll');saved()
    assert val('P.practices.length===148 && P.paths.length===10 && !!P.registers.studies.length')
    snap('portfolio')
    act('overviewTab','cases');snap('cases')
    width(375);act('theme');snap('cases-phone')
    # Background and foreground must switch together even in the first frame.
    assert val("getComputedStyle(document.querySelector('[data-act=caseCSV]')).backgroundColor==='rgb(28, 47, 44)'")
    width(320);width(1390);act('theme')
    act('caseEdit','WALK-FAI')
    field('label').fill('=PrivateCase9837')
    for i in range(5):
        field('result'+str(i)).select_option('Observed')
        field('note'+str(i)).fill('PRIVATE OBSERVATION '+str(i))
    field('record0').select_option('EV-247')
    submit();expect(loc('#modal .error')).to_contain_text('dated record')
    assert val("P.uses.length===3&&P.cases[0].rev===1")
    for i in range(5):field('record'+str(i)).select_option('EV-FIRST')
    field('result3').select_option('Gap')
    field('action').fill('')
    submit();expect(loc('#modal .error')).to_contain_text('action')
    field('action').fill('Track the private disposition decision')
    field('result3').select_option('Observed')
    submit();saved()
    assert val("P.cases[0].rev===2&&caseStatus(P.cases[0])==='Evidence pending'&&P.history.at(-1).before.label==='Training bracket · sample A'")
    assert val("P.uses.filter(u=>u.evidenceId==='EV-FIRST'&&u.decision==='Pending').length===5")
    ids=val("P.uses.filter(u=>u.evidenceId==='EV-FIRST').map(u=>u.id)")
    for i,ident in enumerate(ids):
        act('review',ident)
        field('decision').select_option('Sufficient');field('reviewer').fill('Reviewer')
        field('rationale').fill('Inspecting a fictional record independently')
        submit();saved()
        assert val("caseStatus(P.cases[0])")==('Reviewed' if i==4 else 'Evidence pending')
    rows=list(csv.reader(io.StringIO(download('[data-act=caseCSV]').lstrip('\ufeff'))))
    assert len(rows)==6 and rows[1][5]=="'=PrivateCase9837"
    assert val("P.cases[0].steps.every(s=>practice(s.practiceId).test==='Untested'&&practice(s.practiceId).answer==='Unknown')")
    act('jump','aero-drawing');act('editpractice');field('rule').fill('Current released drawing.');submit();saved()
    act('caseJump','WALK-FAI')
    assert val("caseStatus(P.cases[0])==='Recheck'")
    print('PASS gaps and reference guards, 5 pending uses, independent review, private CSV and revision drift',flush=True)
    tab('reports')
    snap('packets')
    html=report()
    assert 'COMMON-01' in html and '3 findings withheld' not in html
    assert 'PRIVATE OBSERVATION' not in html and 'PrivateCase9837' not in html and 'EV-FIRST' not in html
    loc('details:has([data-rpt-record]) summary').click()
    loc('[data-rpt-record="EV-FIRST"]').check()
    assert 'EV-FIRST' in report()
    loc('details:has([data-rpt-field]) summary').click();loc('[data-rpt-field=name]').check()
    assert 'Summit Signal' in report()
    loc('#rpt-path').select_option('aero')
    packet=report()
    for word in ['EV-FIRST','EV-247','Summit Signal','PrivateCase9837','SOC 2','ISO/IEC 17025','35 minutes late','COMMON-01','PRIVATE OBSERVATION']:
        assert word not in packet,word
    assert 'Partial packet' in packet and 'aero-first' in packet and '3 findings withheld' in packet
    assert packet==download('[data-rpt=save]')
    loc('#rpt-path').select_option('quality')
    assert 'USE-LOT' in report() and 'USE-REL' not in report()
    loc('#rpt-path').select_option('soc')
    assert 'USE-LOT' not in report() and 'USE-REL' in report() and '35 minutes late' in report()
    loc('[data-rpt=brief]').click()
    assert all(k in report() for k in ['ISO/IEC 17025','CMMC','SOC 1','SOC 3','walkthroughs reviewed'])
    assert 'PRIVATE OBSERVATION' not in report()
    data=json.loads(download('[data-rpt=backup]'))
    page.reload();saved()
    assert data['project']==val('P')
    for line in ['q.cases[0].steps.pop()', 'q.cases[0].steps[0].evidenceId="MISSING"', 'q.cases.push(q.cases[0])','q.cases[0].path="cmmc"']:
        assert val("()=>{let q=clone(P);"+line+";try{parseBackup(backupText(q));return false}catch{return true}}")
    assert not errors,errors
    print('PASS single-framework selection, reset of opt-ins, withholding, packet download, reload and malformed cases',flush=True)
    browser.close()
