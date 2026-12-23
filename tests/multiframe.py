"""Exercise multi-framework setup and shared decisions in the built offline app."""
import csv
import io
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import expect, sync_playwright

APP = (Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'web/index.html').resolve()
PATHS = ['soc', 'quality', 'isms', 'lab']
with sync_playwright() as pw:
    engine = os.environ.get('PB_CHROMIUM')
    browser = pw.chromium.launch(executable_path=engine) if engine else pw.webkit.launch()
    print(browser.browser_type.name, browser.version, flush=True)
    page = browser.new_page(viewport={'width': 1320, 'height': 912}, offline=bool(engine))
    page.set_default_timeout(6000)
    loc, read = page.locator, page.evaluate
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http://', 'https://')) else None)
    page.route('http://**/*', lambda r: r.abort())
    page.route('https://**/*', lambda r: r.abort())

    def act(command, key=None):
        prefix = 'nav ' if command == 'go' else ''
        target = '' if key is None else f'[data-id="{key}"]'
        loc(f'{prefix}button[data-act="{command}"]{target}').first.click()

    def field(name):
        return loc(f'#modal [name="{name}"]')

    def fill(**values):
        for name, content in values.items():
            field(name).fill(content)

    def saved():
        assert not errors, errors
        expect(loc('#savestate')).to_have_text('Saved locally')
        assert read('JSON.stringify(parseBackup(backupText(P)))===JSON.stringify(P)')

    def submit(save=True):
        loc('#modal button[type=submit]').click()
        assert not errors, errors
        if save:
            expect(loc('#modal')).to_be_hidden()
            saved()

    def download(command):
        with page.expect_download() as result:
            act(command)
        return result.value.path().read_text(encoding='utf-8-sig')

    def shared():
        act('go', 'overview')
        act('overviewTab', 'shared')

    try:
        page.goto(APP.as_uri())
        act('new', 'lab')
        fill(name='Workshop and lab', request='Follow one training record across two processes.', deadline='2099-06-30')
        submit(False)
        expect(field('lab')).to_be_checked()
        expect(loc('#wizardSOC')).to_be_hidden()
        field('lab').uncheck()
        submit(False)
        expect(loc('#modal .error')).to_contain_text('at least one')
        for key in PATHS:
            field(key).check()
        expect(loc('#wizardSOC')).to_be_visible()
        expect(field('categories')).to_have_count(5)
        expect(field('categories').first).to_be_disabled()
        expect(field('categories').first).to_be_checked()
        for option in loc('#modal [name=categories]:enabled').all():
            option.check()
        field('type').select_option('Type II')
        fill(start='2026-01-01', end='2025-01-01')
        submit(False)
        expect(loc('#modal .error')).to_contain_text('end')
        fill(end='2026-06-30')
        submit(False)
        expect(loc('#w3')).to_contain_text('88 practices · 4 frameworks')
        expect(loc('#w3')).to_contain_text('SOC 2 · 34 practices')
        act('wizBack')
        expect(field('end')).to_have_value('2026-06-30')
        submit(False)
        assert read('P===null')
        submit()
        expect(loc('#view')).to_contain_text('0 of 88 questions answered')
        expect(loc('#view article.path-summary')).to_have_count(4)
        assert read('P.paths') == PATHS
        assert read('P.scope.categories.length===5 && P.practices.length===88 && !P.uses.length && !P.evidence.length')
        assert read('P.practices.every(p=>p.answer==="Unknown"&&p.test==="Untested")')
        print('PASS wizard choice and date guards, back, all 88 practices, 4 frameworks and 5 categories', flush=True)

        act('go', 'scope')
        act('boundaries')
        for key in PATHS:
            field(key + '-boundary').fill('Defined activities for ' + key)
            field(key + '-owner').fill('Lead ' + key)
            field(key + '-target').fill('2099-04-01')
        submit()
        act('go', 'overview')
        expect(loc('#view')).to_contain_text('Defined activities for isms')
        act('pathView', 'lab')
        expect(loc('button[data-act=practice]')).to_have_count(18)
        act('clear')
        act('filters')
        field('category').select_option('Privacy')
        field('sort').select_option('Title')
        submit(False)
        expect(loc('button[data-act=practice]')).to_have_count(7)
        act('saved')
        fill(name='Privacy by title')
        submit()
        act('saved')
        fill(name='PRIVACY BY TITLE')
        submit(False)
        expect(loc('#modal .error')).to_contain_text('distinct')
        page.once('dialog', lambda d: d.accept())
        act('dismiss')
        act('clear')
        expect(loc('button[data-act=practice]')).to_have_count(88)
        act('saved')
        act('loadFilter')
        expect(loc('button[data-act=practice]')).to_have_count(7)
        print('PASS framework boundaries, overview drill-down, saved category filter and duplicate rejection', flush=True)

        shared()
        act('sharedSuggest', '2')
        choices = loc('#modal [name=practiceIds]')
        selected = loc('#modal [name=practiceIds]:checked')
        assert {'training', 'lab-training'} <= set(selected.evaluate_all('els=>els.map(e=>e.value)'))
        for option in selected.all()[::-1]:
            if option.get_attribute('value') != 'training':
                option.uncheck()
        fill(name='Workshop authorization', owner='Learning lead', method='Assess each operator using a supervised sample.', frequency='Before first assignment')
        submit(False)
        expect(loc('#modal .error')).to_contain_text('two active frameworks')
        loc('#modal [name=practiceIds][value=lab-training]').check()
        submit()
        expect(loc('#detail .path-summary')).to_have_count(2)
        assert read('P.activities[0].practices') == ['training', 'lab-training']
        act('sharedLink')
        expect(loc('#modal')).to_contain_text('Add a fresh record')
        act('addInventory')
        fill(title='T-41 skills observation', owner='Supervisor', source='Workshop training file T-41', start='2026-03-08')
        submit()
        shared()
        act('sharedLink')
        expect(loc('#newTargets')).to_contain_text('ISO 9001')
        expect(loc('#newTargets')).to_contain_text('ISO/IEC 17025')
        submit()
        assert read('P.evidence.length===1 && P.uses.length===2 && P.uses.every(u=>u.decision==="Pending")')
        for practice, decision, note in [('training','Sufficient','Observed competence matches the shop record.'),
                                          ('lab-training','Insufficient','Laboratory authorization is missing.')]:
            use = read('id=>useList(id)[0]', practice)
            act('review', use['id'])
            expect(field('practiceId')).to_have_value(practice)
            field('decision').select_option(decision)
            fill(reviewer='Reviewer for ' + practice, rationale=note)
            submit()
        expect(loc('#detail')).to_contain_text('Evidence · Sufficient')
        expect(loc('#detail')).to_contain_text('Evidence · Insufficient')
        rows = list(csv.DictReader(io.StringIO(download('shareCSV'))))
        assert len(rows) == 2 and rows[0]['evidence_id'] == rows[1]['evidence_id']
        assert {x['practice_id']: x['decision'] for x in rows} == {'training':'Sufficient', 'lab-training':'Insufficient'}
        assert len({x['use_id'] for x in rows}) == 2
        print('PASS shared practice constraints, inventory creation, independent decisions and mapping CSV', flush=True)

        act('jump','training')
        act('answer','Yes')
        saved()
        act('editpractice', 'training')
        field('test').select_option('Met')
        fill(notes='Inspected the original training entry.')
        submit()
        act('go', 'overview')
        act('overviewTab', 'progress')
        expect(loc('#view')).to_contain_text('1 of 88 questions answered')
        loc('[data-act=progressFilter][data-id=quality][data-sub=adequate]').click()
        expect(loc('button[data-act=practice]')).to_have_count(1)
        expect(loc('button[data-act=practice]')).to_have_attribute('data-id', 'training')
        shared()
        assert read('practice("lab-training").answer==="Unknown" && practice("lab-training").test==="Untested"')
        act('sharedEdit')
        fill(owner='Operations lead')
        submit()
        assert read('P.activities[0].rev===2 && P.uses.every(u=>!isStale(u)) && practice("training").test==="Met"')
        act('sharedEdit')
        fill(method='Check two samples and document each authorization.')
        submit()
        assert read('P.activities[0].rev===3 && P.uses.every(isStale) && practice("training").test==="Untested"')
        assert read('practice("training").answer==="Yes" && practice("lab-training").answer==="Unknown"')
        assert all(x['decision']=='Reconsider' for x in csv.DictReader(io.StringIO(download('shareCSV'))))
        print('PASS independent answers, overview counts, owner changes and method revision invalidation', flush=True)

        act('go', 'scope')
        act('scope')
        field('lab').uncheck()
        submit()
        shared()
        expect(loc('#detail')).to_contain_text('inactive links preserved')
        expect(loc('#detail .path-summary')).to_have_count(1)
        act('go', 'scope')
        act('scope')
        field('lab').check()
        submit()
        assert read('activePractices().length===88 && P.practices.length===88')
        backup = json.loads(download('backup'))
        assert backup['schema'] == 3
        page.reload()
        saved()
        shared()
        expect(loc('#detail .path-summary')).to_have_count(2)
        expect(loc('#detail')).to_contain_text('Operations lead')
        assert read('P') == backup['project']
        page.set_viewport_size({'width':375,'height':810})
        expect(loc('#detail')).to_be_visible()
        assert read('document.documentElement.scrollWidth<=375')
        act('go', 'assess')
        act('saved')
        act('loadFilter')
        expect(loc('button[data-act=practice]')).to_have_count(7)
        assert read('filtered().every(p=>p.category==="Privacy")')
        assert not errors, errors
        print('PASS hide and restore framework, backup match on reload, saved view, mobile width, no external requests')
    except Exception:
        print('Browser errors', errors)
        print(loc('body').inner_text()[-1300:])
        raise
    finally:
        browser.close()
