"""Exercise both specialty registers in the compiled app with fictional data.
Set PB_CHROMIUM to a Chromium executable or leave it unset for Playwright WebKit.
"""
import csv
import io
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

APP=(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'web/index.html').resolve()
with sync_playwright() as pw:
    engine=os.getenv('PB_CHROMIUM')
    browser=pw.chromium.launch(executable_path=engine) if engine else pw.webkit.launch()
    print(browser.browser_type.name,browser.version,flush=True)
    page=browser.new_page(viewport={'width':1280,'height':910},offline=bool(engine))
    page.set_default_timeout(7000)
    errors=[]
    page.on('dialog',lambda d:d.accept())
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http://','https://')) else None)
    page.route('http://**/*',lambda r:r.abort())
    page.route('https://**/*',lambda r:r.abort())
    loc,v=page.locator,page.evaluate
    def act(action,id=None):
        target=f'button[data-act="{action}"]'+(f'[data-id="{id}"]' if id!=None else '')
        loc(('nav ' if action=='go' else '')+target).first.click()
    def field(name):return loc(f'#modal [name="{name}"]')
    def fill(**data):
        for name,value in data.items():field(name).fill(value)
    def submit(error=None):
        loc('#modal button[type=submit]').click()
        if error:
            expect(loc('#modal .error')).to_contain_text(error)
            return
        if loc('dialog[open] .error').count():raise AssertionError(loc('#modal .error').inner_text())
        expect(loc('#savestate')).to_have_text('Saved locally')
        assert v("JSON.stringify(parseBackup(backupText(P)))===JSON.stringify(P)")
        assert not errors,errors
    def download():
        with page.expect_download() as d:act('rgCSV')
        assert 'FICTIONAL' in d.value.suggested_filename
        return list(csv.DictReader(io.StringIO(d.value.path().read_text('utf-8-sig'))))
    def width(n,name):
        page.set_viewport_size({'width':n,'height':900})
        page.wait_for_timeout(80)
        assert v("document.documentElement.scrollWidth<=innerWidth")
        if os.getenv('PB_REG_SHOTS'):page.screenshot(path=str(Path(os.environ['PB_REG_SHOTS'])/(name+'.png')),full_page=True)
    def registers():
        act('go','overview');act('overviewTab','registers')
    def study(**data):
        act('rgStudy')
        fill(code='=REV-1',name='Reference potential',method='Q-2 issue 3',units='V',owner='Technical lead',rule='PRIVATE_RULE_LIMIT',limit='0.010',
             reference='Round A',date='2026-03-14',target='0.300',**data)
        field('confirmed').check()
    def action():
        act('rgAction')
        fill(cause='Wrong settings',correction='Correct range and check jobs',prevention='Review work instruction',check='Test all sites',due='2026-03-20')
        submit()
    try:
        page.goto(APP.as_uri())
        v("""() => {
          const q=makeDemo();
          q.paths=['soc','quality','lab','isms'];
          q.practices.push(...availableDefs(q).filter(d=>!byId(q.practices,d.id)).map(starter));
          initRegisters(q);
          seedRegisters(q);
          validateProject(q);
          activate(q);
        }""")
        registers()
        assert v("rgPath()==='isms'&&rgItems().length===1")
        act('rgRevise','')
        fill(code='REC-04',title='Inspect recovery logs',source='Continuity plan r2',owner='IT lead',basis='PRIVATE_BASIS_TEST',riskBasis='Critical service access',supplier='Vendor supplies logs.')
        field('choice').select_option('Include');field('progress').select_option('Partial')
        field('riskId').select_option('RISK-08');field('evidenceId').select_option('EV-247')
        submit('unique reference')
        fill(code='LOG-01');submit()
        act('rgReview')
        fill(reviewer='Reviewer',note='Check quarterly.',next='2026-01-01')
        submit('future')
        fill(next='2099-01-01');submit()
        assert v("rgControlState(rgItems().at(-1))==='Reviewed'")
        act('rgRisk')
        act('asEditRisk','RISK-08')
        fill(plan='Add a second provider and rehearse switching between providers.');submit()
        registers()
        expect(loc('#detail')).to_contain_text('Risk or treatment changed')
        act('rgRevise',v('rgState.isms'))
        fill(change='Response to new treatment',supplier='Secondary supplier handles recovery logs.')
        field('choice').select_option('Exclude')
        assert field('progress').input_value()=='Outside scope'
        submit()
        expect(loc('#detail')).to_contain_text('What changed since r1')
        assert v("rgItems().at(-1).versions[0].review.decision==='Reviewed'")
        width(1280,'applicability')
        rows=download()
        assert len(rows)==3 and rows[1]['decision']=='Reviewed' and rows[-1]['revision']=='2'
        print('PASS applicability, duplicate guard, review date guard, risk changes, revision comparison, private CSV and evidence links',flush=True)
        act('rgTab','lab')
        study(results='One | 0.29\nONE | 0.311')
        submit('distinct site')
        fill(results='One | 0.29\nTwo | +0.3100000001')
        submit('decimal')
        fill(results='One | 0.29\nTwo | +0.310\nThree | 0.311')
        expect(loc('#rgPreview')).to_contain_text('Three · 0.011 V difference · Outside limit')
        submit()
        assert v("rgStudyState(rgItems().at(-1))==='Action needed'")
        assert loc('#detail .rg-site .badge.good').count()==2
        action()
        act('rgRetest')
        fill(date='2026-03-14',reference='Round B',target='0.300',site0='0.310',site1='0.312',site2='0.3')
        field('confirmed').check()
        submit('later observation')
        fill(date='2026-03-15',reference='Round A');submit('distinct record')
        fill(reference='Round B');submit()
        assert v("rgStudyState(rgItems().at(-1))==='Action needed'")
        action()
        act('rgRetest')
        fill(date='2026-03-16',reference='Round C',target='-0.300',site0='-0.310',site1='-0.290',site2='-0.3')
        field('confirmed').check();submit()
        assert v("rgStudyState(rgItems().at(-1))==='Review result'")
        act('rgClose')
        fill(reviewer='Reviewer',note='PRIVATE_LAB_RESULT')
        field('confirmed').check();submit()
        assert v("rgStudyState(rgItems().at(-1))==='Closed'")
        rows=download()
        assert len(rows)==11 and rows[-1]['study_status']=='Closed'
        assert rows[-1]['reference']=="'=REV-1" and rows[-1]['absolute_difference']=='0'
        assert rows[-2]['absolute_difference']=='0.01' and rows[-2]['within_limit']=='Yes'
        assert rows[4]['within_limit']=='No' and rows[4]['cause']=='Wrong settings'
        width(1280,'sites');act('theme');width(360,'sites-phone')
        print('PASS exact decimal equality, distinct sites and references, failed retest, correction, later closure, export guard and responsive layout',flush=True)
        act('go','scope');act('scope');fill(request='Additional work');submit()
        registers()
        assert v("rgStudyState(P.registers.studies.at(-1))==='Reconsider'")
        act('rgTab','isms');width(360,'applicability-phone')
        assert v("P.registers.controls.every(c=>rgControlState(c)==='Reconsider')")
        act('go','reports')
        for mode in ['packet','brief']:
            loc(f'[data-rpt="{mode}"]').click()
            body=loc('#rpt-view').get_attribute('srcdoc')
            for marker in ['PRIVATE_LAB_RESULT','PRIVATE_RULE_LIMIT','PRIVATE_BASIS_TEST']:assert marker not in body
        original=v('P.registers')
        page.reload();expect(loc('#savestate')).to_have_text('Saved locally')
        assert v('P.registers')==original
        for mutation in [
          "q.registers.controls[1].versions[0].riskId='BAD'",
          "q.registers.controls[1].versions[0].evidenceId='BAD'",
          "q.registers.controls[1].versions[1].rev=8",
          "q.registers.studies[1].rounds.at(-1).values[0]='9'",
          "q.registers.studies[1].rounds[0].action=null",
          "q.registers.studies[1].limit='NaN'",
          "q.registers.studies[1].sites[1]='One'"
        ]:
            assert v('()=>{const q=clone(P);'+mutation+';try{parseBackup(backupText(q));return false}catch{return true}}'),mutation
        assert not errors,errors
        print('PASS fresh scope reconsideration, private notes omitted from reports, backup integrity, reload and seven inconsistent imports rejected',flush=True)
    except Exception:
        print(errors,loc('body').inner_text()[-1300:])
        raise
    finally:
        browser.close()

