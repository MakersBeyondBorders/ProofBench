"""Browser checks for configurable rules, samples, interviews, traces and recovery.
Run with Python Playwright. Set PB_CHROMIUM to select an executable, else use WebKit.
"""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def check(browser,entry):
    ctx=browser.new_context(offline=browser.browser_type.name=='chromium',viewport={'width':1340,'height':910})
    p=ctx.new_page()
    p.set_default_timeout(5500)
    unexpected=[]
    p.on('dialog',lambda d:(unexpected.append(str(d.message)),d.dismiss()))
    p.on('pageerror',lambda e:unexpected.append(str(e)))
    p.on('request',lambda r:unexpected.append(r.url) if r.url.startswith(('http://','https://')) else None)
    for scheme in ['http','https']:ctx.route(scheme+'://**/*',lambda route: route.abort())
    p.goto(entry.as_uri())
    def click(selector):p.locator(selector).first.click()
    def fill(**values):
        for key,value in values.items():
            p.locator(f'[name="{key}"]').first.fill(value)
    def select(key,option):
        p.locator(f'select[name="{key}"]').first.select_option(option)
    def saved():
        expect(p.locator('#savestate')).to_have_text('Saved locally')
        assert p.evaluate('!!parseBackup(backupText(P))')
    def seen(text):expect(p.locator('#rh-detail')).to_contain_text(text)
    def sub(key):click(f'.rh-tabs [data-rh="{key}"]')
    def snap(name):
        if os.environ.get('PB_SHOTS'):
            p.screenshot(path=str(Path(os.environ['PB_SHOTS'])/(name+'.png')),full_page=True)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
    print(browser.browser_type.name,browser.version)
    click('[data-act="demo"]');saved()
    click('nav [data-id="rehearse"]')
    sub('rules')
    fill(testMinutes='15',approvalMinutes='8',reference='PrivateRule-X304',reviewer='Review lead')
    click('#sim-policy button[type=submit]');saved()
    expect(p.locator('#sim-policy')).to_contain_text('revision 2')
    assert p.evaluate('P.uses.every(isStale) && P.uses.every(u=>!!linkedRule(P,u.practiceId))')
    snap('sim-rules')
    for key,field in [('departure','hours'),('restore','minutes'),('calibration','days'),('release','testMinutes')]:
        click(f'[data-rh="rules"][data-rh-id="{key}"]')
        expect(p.locator(f'#sim-policy input[name="{field}"]')).to_be_visible()
    sub('events');seen('lead short by 3 minutes')
    click('[data-rh-id="REL-248"]');seen('lead short by 1 minute')
    click('#rh-event [value=record]');saved();seen('Local rule revision 1')
    assert p.evaluate('P.runs.at(-1).policyRevision===1')
    assert p.evaluate("P.runs[1].results[1].status==='Met'&&P.runs.at(-1).results[1].status==='Exception'")
    click('[data-rh=runs].rh-item:last-child');seen('35 minutes late')
    print('PASS changed release thresholds, new findings and untouched earlier run')
    sub('samples')
    fill(count='1',rationale='PrivateSample-X983')
    select('method','recent')
    p.locator('[name=onlyNew]').check()
    expect(p.locator('.sim-preview')).to_contain_text('REL-247')
    click('#sim-sample button[type=submit]');saved()
    assert p.evaluate("P.simulator.samples.at(-1).rows[0].id==='REL-247'")
    expect(p.locator('#sim-sample select[name="method"]')).to_have_value('recent')
    expect(p.locator('.sim-preview')).to_contain_text('1 selected')
    snap('sim-plans')
    click('.sim-list [data-rh=events]');seen('Release 2.4.7')
    print('PASS untested-only deterministic selection and saved sample navigation')
    p.set_viewport_size({'width':375,'height':810})
    click('[data-act=theme]')
    click('[data-rh=scenarios]');click('#modal [data-rh-id=calibration]')
    fill(name='Bench test A',at='2026-05-14T08:10Z',instrument='DMM-90',calibrated='2026-01-07',expires='2026-05-13',ref='Test log')
    select('suitable','Yes')
    seen('Certificate expired 1 day')
    snap('sim-calibration')
    click('#rh-event [value=record]');saved()
    seen('Certificate expired 1 day')
    click('[data-rh=scenarios]');click('#modal [data-rh-id=restore]')
    fill(name='Recovery check',at='2026-05-14T08:10Z',restored='2026-05-14T12:10Z',ref='Service log')
    select('integrity','Yes')
    seen('4 hours elapsed')
    click('#rh-event [value=record]');saved()
    assert p.evaluate("P.runs.at(-1).results.every(x=>x.status==='Met')")
    print('PASS mobile expired calibration and recovery deadline equality')
    click('[data-rh=new][data-rh-id=interview]')
    select('prompt','change')
    seen('What changed since')
    fill(name='Interview 1',at='2026-05-15T13:40Z',role='PrivateRole-X094',answer='PrivateAnswer-X652',basis='PrivateBasis-X980',ref='PrivateSource-X777')
    select('assessment','Contradicted');select('practiceId','governance')
    snap('sim-interview')
    click('#rh-event [value=record]');saved()
    seen('contradiction')
    click('#rh-detail [data-rh=findings]');seen('contradiction')
    fill(owner='Manager',due='2026-06-02',cause='Old manual',correction='Replace manual',prevention='Recall obsolete copies',followup='Follow-up walkthrough')
    click('#rh-action button.primary');saved()
    click('[data-rh=retest][data-rh-id=""]')
    fill(name='Interview 2',at='2026-05-30T10:10Z',role='Manager',answer='New procedure',basis='Record matches',ref='Interview notes')
    select('assessment','Supported')
    click('#rh-event [value=record]');saved()
    click('#rh-detail [data-rh=findings]')
    select('status','closed');click('#rh-action button.primary');saved()
    assert p.evaluate("P.findings.at(-1).closed")
    sub('samples');snap('sim-plans-phone')
    sub('rules');snap('sim-rules-phone')
    print('PASS interview challenge, documented corrective action, follow-up and closure')
    click('nav [data-id=reports]')
    packet=p.locator('#rpt-view').get_attribute('srcdoc')
    for value in ['PrivateSource-X777','PrivateBasis-X980','PrivateAnswer-X652','PrivateRole-X094','PrivateRule-X304','PrivateSample-X983']:
        assert value not in packet,value
    assert 'corroborated' in packet and 'lead short' in packet
    p.reload();saved()
    assert p.evaluate("P.findings.at(-1).closed && P.simulator.policies.length===1")
    click('nav [data-id=evidence]')
    click('[data-act=review][data-id="USE-REL"]')
    expect(p.locator('#useRule')).to_contain_text('PrivateRule-X304')
    p.locator('#modal [name=decision]').select_option('Sufficient')
    click('#modal [type=submit]');saved()
    assert p.evaluate("!isStale(byId(P.uses,'USE-REL')) && isStale(byId(P.uses,'USE-LOT'))")
    assert p.evaluate("parseBackup(backupText(P)).uses.find(u=>u.id==='USE-REL').ruleId===P.simulator.policies[0].id")
    print('PASS a new rule flags relevant evidence and only the reviewed use becomes current')
    assert not unexpected,unexpected
    print('PASS private inputs omitted and approved results retained after reload')
    ctx.close()
if __name__=='__main__':
    entry=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'web/index.html'
    with sync_playwright() as pw:
        chromium=os.getenv('PB_CHROMIUM')
        browser=pw.chromium.launch(executable_path=chromium) if chromium else pw.webkit.launch()
        try:check(browser,entry.resolve(strict=True))
        finally:browser.close()

