"""Offline browser regression tests for evidence collection, reuse and period coverage.

Run from the repository root with Python Playwright. Set PB_CHROMIUM for Chromium.
"""
import csv
from datetime import datetime, timezone
import io
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect


def check(browser, entry):
    context = browser.new_context(offline=browser.browser_type.name == 'chromium',
                                  viewport={'width': 1360, 'height': 900})
    p = context.new_page()
    p.set_default_timeout(5500)
    loc, value = p.locator, p.evaluate
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    for scheme in ('http', 'https'):
        context.route(scheme + '://**/*', lambda r: r.abort())

    def day(n):
        p.clock.set_fixed_time(datetime(2026, 12, n, 12, 0, tzinfo=timezone.utc))

    def act(action, identifier=None):
        selector = f'button[data-act="{action}"]'
        if identifier is not None:
            selector += f'[data-id="{identifier}"]'
        loc(selector + ':visible').first.click()

    def field(key):
        return loc(f'#modal [name="{key}"]')

    def fill(**values):
        for key, data in values.items():
            field(key).fill(data)

    def choose(*keys):
        for key in keys:
            loc(f'#modal [name=practiceIds][value="{key}"]').check()

    def submit(error=None):
        loc('#modal button[type=submit]').click()
        if error:
            expect(loc('#modal .error')).to_contain_text(error)
            return
        expect(loc('#modal')).not_to_be_visible()
        expect(loc('#savestate')).to_have_text('Saved locally')
        assert value('!!parseBackup(backupText(P))')
        assert not errors, errors

    def nav(key):
        loc(f'nav button[data-id="{key}"]').click()

    def coverage():
        act('inventory', 'coverage')
        expect(loc('.coverage-bar')).to_have_count(2)
        for seg in loc('.coverage-bar span').all():
            assert seg.bounding_box()['width'] > 0
        assert value('document.documentElement.scrollWidth<=innerWidth+1')

    def coverage_csv():
        with p.expect_download() as pending:
            act('coverageCSV')
        download = pending.value
        assert download.suggested_filename.startswith('FICTIONAL-')
        assert download.suggested_filename.endswith('-coverage.csv')
        text = download.path().read_text(encoding='utf-8-sig')
        assert 'PrivateLocatorXYZ' not in text
        rows = list(csv.DictReader(io.StringIO(text)))
        selected = {row['practice_id']: row for row in rows}
        assert len(selected) == len(rows) == value('activePractices().filter(p=>!isExcluded(p)).length')
        today = value('today()')
        assert all(row['generated'] == today for row in rows)
        return selected

    def link_id(record, practice):
        return value('([e,k])=>P.uses.find(u=>u.evidenceId===e&&u.practiceId===k).id', [record, practice])

    def inspect_use(record, practice, beyond=False):
        act('review', link_id(record, practice))
        expect(field('decision')).to_have_value('Pending')
        field('decision').select_option('Sufficient')
        fill(reviewer='Controller', rationale='Compared the original and dates to the reconciliation.')
        if beyond:
            original = field('end').input_value()
            fill(end='2026-08-01')
            submit('within the evidence dates')
            fill(end=original)
        submit()

    try:
        day(23)
        p.goto(entry.as_uri())
        act('demo')
        assert value('today()') == '2026-12-23'
        act('collectionList')
        expect(loc('#view')).to_contain_text('Due · 2026-12-20')
        prior = value('P.uses')
        act('schedule', 'COL-TEST')
        choose('governance')
        field('paused').check()
        submit()
        expect(loc('#view')).to_contain_text('Paused')
        expect(loc('[data-act=collect]')).to_have_count(0)
        assert value('collectionAlerts()') == 0
        act('schedule', 'COL-TEST')
        field('paused').uncheck()
        submit()
        act('collect', 'COL-TEST')
        expect(loc('#modal')).to_contain_text('2027-01-19')
        expect(field('evidenceId')).to_have_value('EV-247')
        submit()
        assert value('P.uses.slice(0,2)') == prior
        assert value("""P.uses.length===3 && P.uses[2].practiceId==='governance'
            && P.uses[2].decision==='Pending' && !P.uses[2].reviewer && !P.uses[2].rationale""")
        assert value("""P.collections[0].next==='2027-01-19' &&
            P.collections[0].log[0].due==='2026-12-20' && P.collections[0].log[0].evidenceId==='EV-247'""")
        act('collect', 'COL-TEST')
        expect(loc('#modal')).to_contain_text('Add an unexpired inventory entry')
        print('PASS paused and recurring schedules, anchored next date, reuse without replacing decisions and duplicate guard')

        loc('#modal [data-act=addInventory]').click()
        fill(title='Period record A', source='PrivateLocatorXYZ', start='2026-03-15', end='2026-05-14',
             owner='Test lead', review='2026-12-23', expires='2026-03-14')
        submit('Validity')
        fill(expires='2026-12-23')
        submit()
        record_a = value('P.evidence.at(-1).id')
        expect(loc('#detail')).to_contain_text('Review due 2026-12-23')
        assert value('reviewDue(P.evidence.at(-1))&&!isExpired(P.evidence.at(-1))')
        act('inventory', 'collections')
        act('schedule', '')
        fill(name='One-time reconciliation', owner='Operations', next='2026-12-23', days='0')
        submit('Choose a practice')
        choose('release', 'inspection')
        submit()
        once = value('P.collections.at(-1).id')
        act('collect', once)
        field('evidenceId').select_option(record_a)
        submit()
        expect(loc('#view')).to_contain_text('Complete')
        expect(loc(f'[data-act=collect][data-id="{once}"]')).to_have_count(0)
        assert value('P.collections.at(-1).next===""&&P.collections.at(-1).log.length===1')
        assert value('P.uses.slice(-2).every(u=>u.decision==="Pending"&&u.evidenceId===P.evidence.at(-1).id)')
        print('PASS inclusive expiration, review on due date, one-time completion and two independent pending links')

        coverage()
        row = coverage_csv()['release']
        assert (row['uses'], row['evidence_status'], row['sufficient_days'], row['first_gap']) == ('2', 'Pending', '1', '2026-04-01')
        loc('[data-act=statusDrill][data-id=quality][data-sub=Pending]').click()
        assert value("page==='assess'&&filters.path==='quality'&&filters.evidence==='Pending'&&focused==='inspection'")
        nav('evidence')
        act('inventory', 'inventory')
        act('pickrecord', record_a)
        inspect_use(record_a, 'release', beyond=True)
        coverage()
        expect(loc('#view')).to_contain_text('44/91 days · first uncovered 2026-05-15')
        rows = coverage_csv()
        assert rows['release']['sufficient_days'] == '44'
        assert rows['inspection']['period_days'] == ''
        assert rows['inspection']['evidence_status'] == 'Pending'
        assert rows['quality-release']['evidence_status'] == 'Insufficient'
        print('PASS coverage bars and drill-down, bounded decision dates, actual CSV and clipped dates without double counting')

        act('addInventory')
        fill(title='Period record B', source='PrivateLocatorXYZ', owner='Test lead', start='2026-05-01', end='2026-07-01')
        submit()
        record_b = value('P.evidence.at(-1).id')
        act('bulk', record_b)
        choose('release', 'inspection')
        submit()
        assert value("P.uses.slice(-2).every(u=>u.decision==='Pending')")
        inspect_use(record_b, 'release')
        coverage()
        row = coverage_csv()['release']
        assert (row['sufficient_days'], row['period_days'], row['first_gap'], row['evidence_status']) == ('91', '91', '', 'Sufficient')
        act('inventory', 'inventory')
        act('pickrecord', record_b)
        act('editevidence', record_b)
        fill(notes='New record revision')
        submit()
        expect(loc('#detail')).to_contain_text('Reconsider · Sufficient')
        coverage()
        row = coverage_csv()['release']
        assert (row['evidence_status'], row['sufficient_days']) == ('Reconsider', '44')
        print('PASS bulk reuse, overlapping records covering both boundaries, stale reviews excluded after evidence revision')

        day(24)
        p.reload()
        nav('evidence')
        act('theme')
        p.set_viewport_size({'width': 375, 'height': 820})
        coverage()
        expect(loc('#view')).to_contain_text('Expired 2026-12-23')
        row = coverage_csv()['release']
        assert (row['evidence_status'], row['sufficient_days'], row['first_gap']) == ('Reconsider', '1', '2026-04-01')
        act('inventory', 'collections')
        expect(loc('#view')).to_contain_text('Expirations & reviews · 1')
        assert value('document.documentElement.scrollWidth<=innerWidth+1')
        act('collect', 'COL-TEST')
        expect(field('evidenceId')).to_have_value(record_b)
        expect(loc('#modal select[name=evidenceId] option')).to_have_count(1)
        act('dismiss')
        act('evidenceGo', record_a)
        act('review', link_id(record_a, 'release'))
        expect(field('decision')).to_have_value('Pending')
        field('decision').select_option('Sufficient')
        submit('expired')
        field('decision').select_option('Insufficient')
        submit()
        assert value('P.collections.length===2&&P.collections.every(c=>c.log.length===1)')
        for change in ("q.collections[0].log[0].evidenceId='missing'",
                       "q.collections[0].days=-1", "q.evidence[1].expires='2020-05-01'"):
            assert value("()=>{const q=clone(P);" + change +
                         ";try{parseBackup(backupText(q));return false}catch{return true}}")
        assert not errors, errors
        print('PASS offline reload, mobile dark coverage and schedule, expired record guards and backup validation')
    except Exception:
        print('Browser errors', errors)
        print(loc('body').inner_text()[-1100:])
        raise
    finally:
        context.close()


if __name__ == '__main__':
    app = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]/'web/index.html'
    with sync_playwright() as pw:
        executable = os.environ.get('PB_CHROMIUM')
        browser = pw.chromium.launch(executable_path=executable) if executable else pw.webkit.launch()
        print(browser.browser_type.name, browser.version)
        try:
            check(browser, app.resolve(strict=True))
        finally:
            browser.close()
