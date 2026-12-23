"""Exercise the assembled, offline rehearsal UI through browser controls.

Run python tests/rehearse_ui.py [path/to/index.html] with Python Playwright.
The default browser is WebKit. Set PB_CHROMIUM to a Chromium executable to
run against Chromium. The test uses an isolated browser profile and demo data.
"""

import json
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright


def check_geometry(page):
    """Verify the viewport and every entry, including vertically scrolled entries."""
    issues = page.evaluate("""() => {
      const problems = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) problems.push("Page overflow");
      const rows = [...document.querySelectorAll('.rh-index .rh-item')];
      for (const row of rows) {
        const box = row.getBoundingClientRect();
        for (const el of row.children) {
          const r = el.getBoundingClientRect();
          if (r.top < box.top - 1 || r.bottom > box.bottom + 1 ||
              r.left < box.left - 1 || r.right > box.right + 1) {
            problems.push("Row text overflow: " + el.innerText);
          }
        }
      }
      for (const el of document.querySelectorAll('#rh-detail button, #rh-detail input, #rh-detail select, #rh-detail textarea')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.left < -1 || r.right > innerWidth + 1)) problems.push("Offscreen control: " + el.name);
      }
      return problems;
    }""")
    assert not issues, issues


def run(browser, entry):
    print(f'{browser.browser_type.name} {browser.version} | {entry.name}')
    # WebKit can block file:// itself under full offline emulation.
    context = browser.new_context(
        accept_downloads=True, viewport={'width': 1320, 'height': 920},
        offline=browser.browser_type.name == 'chromium')
    context.route('http://**/*', lambda route: route.abort())
    context.route('https://**/*', lambda route: route.abort())
    remote, errors, prompts = [], [], []
    context.on('request', lambda req: remote.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
    context.set_default_timeout(6000)
    page = context.new_page()
    page.on('pageerror', lambda err: errors.append(str(err)))

    def dismiss_unexpected(dialog):
        prompts.append(dialog.message)
        dialog.dismiss()

    page.on('dialog', dismiss_unexpected)
    page.goto(entry.as_uri())
    detail = page.locator('#rh-detail')

    def click(selector):
        page.locator(selector).click()

    def fill(key, value):
        detail.locator(f'[name="{key}"]').fill(value)

    def contains(text):
        expect(detail).to_contain_text(text)

    def saved():
        expect(page.locator('#savestate')).to_have_text('Saved locally')

    def upload(csv_bytes):
        page.locator('#rh-file').set_input_files({
            'name': 'events.csv', 'mimeType': 'text/csv', 'buffer': csv_bytes})

    click('[data-act="demo"]')
    saved()
    click('nav [data-id="rehearse"]')
    contains('35 minutes late')
    contains('12 minutes before deployment')
    check_geometry(page)
    click('#rh-event .rh-fields > summary')
    fill('approved', '')
    contains('Insufficient evidence')
    fill('approved', '2026-05-12T06:42-04:00')
    contains('Same instant as deployment')
    fill('approved', '10:35')
    contains('7 minutes before deployment')
    fill('author', 'J. Wu')
    contains('The author also approved this release.')
    fill('notes', 'UI_TEST_PRIVATE')
    click('#rh-event [value=record]')
    saved()
    contains('The author also approved this release.')
    click('[data-rh="runs"].rh-item:last-child')
    contains('35 minutes late')
    contains('The event, practice, linked evidence or scope has changed')
    print('PASS release timing, missing approval, time-zone equality, independence and preserved original')

    page.set_viewport_size({'width': 375, 'height': 812})
    if page.locator('html').get_attribute('data-theme') != 'dark':
        click('[data-act="theme"]')
    expect(page.locator('html')).to_have_attribute('data-theme', 'dark')
    click('[data-rh="events"][data-rh-id=""]')
    click('[data-rh-id="EXIT-09"]')
    contains('1 hour after departure')
    contains('3 hours late')
    contains('Insufficient evidence')
    check_geometry(page)

    page.locator('.statusbar [data-act="findings"]').first.click()
    page.locator('.rh-item').filter(has_text='Repository removed').click()
    contains('3 hours late')
    check_geometry(page)
    fill('owner', 'Network engineer')
    fill('due', '2026-05-21')
    fill('prevention', 'Route each departure ticket directly to the repository owner.')
    click('#rh-action button.primary')
    saved()
    expect(detail.locator('[name="owner"]')).to_have_value('Network engineer')

    click('[data-rh="retest"][data-rh-id=""]')
    for key, value in {
        'name': 'Exit-003', 'at': '2026-05-18T00:00Z', 'idp': '2026-05-18T00:12Z',
        'repo': '2026-05-18T01:30Z', 'vpn': '2026-05-18T02:00Z', 'ref': 'Ticket 22'
    }.items():
        fill(key, value)
    page.select_option('select[name="procedureId"]', 'PR-DEP')
    check_geometry(page)
    click('#rh-event [value=record]')
    saved()
    contains('Follow-up for')
    click('#rh-detail [data-rh="findings"]')
    contains('3 hours late')
    contains('Retest · Exit-003')
    contains('90 minutes after departure')
    page.select_option('#rh-action [name="status"]', 'closed')
    click('#rh-action button.primary')
    saved()
    expect(detail.locator('[name="status"]')).to_have_value('closed')
    check_geometry(page)
    print('PASS dark 375px departure, mobile corrective action, later sample, closure and row geometry')

    page.set_viewport_size({'width': 1320, 'height': 920})
    click('[data-rh="import"]')
    header = b'id,type,name,at,tested,passed,approved,author,approver,idp,repo,vpn,ref\n'
    row = b'REL-A,release,New sample,2026-05-12T15:35Z,15:32,Pass,15:34,B,A,,,,ticket22\n'
    upload(header + row + row)
    expect(page.locator('#rh-import-preview')).to_contain_text('Duplicate ID')
    expect(page.locator('[data-rh="confirm"]')).to_have_count(0)
    upload(header + row)
    expect(page.locator('#rh-import-preview')).to_contain_text('1 new')
    expect(page.locator('#rh-import-preview')).to_contain_text('New sample')
    click('[data-rh="confirm"]')
    saved()
    contains('New sample')
    click('#rh-event [value=record]')
    saved()
    contains('1 minute before deployment')
    check_geometry(page)
    print('PASS CSV duplicate rejection, preview, additive import and run')

    with page.expect_download() as out:
        page.locator('button[data-act="backup"]').first.click()
    assert out.value.failure() is None
    project = json.loads(out.value.path().read_text(encoding='utf-8'))['project']
    assert project['demo'] and len(project['runs']) == 6
    assert len(project['events']) == 5
    finding = next(f for f in project['findings'] if f['key'] == 'repo')
    assert finding['owner'] == 'Network engineer' and finding['closed']
    linked = next(r for r in project['runs'] if r['retestId'] == finding['id'])
    assert linked['procedureId'] == 'PR-DEP' and linked['event']['name'] == 'Exit-003'
    assert next(r for r in linked['results'] if r['key'] == 'repo')['status'] == 'Met'
    assert any(r['notes'] == 'UI_TEST_PRIVATE' for r in project['runs'])
    page.reload()
    saved()
    click('nav [data-id="rehearse"]')
    click('[data-rh="findings"][data-rh-id=""]')
    page.locator('.rh-item').filter(has_text='Repository removed').click()
    contains('3 hours late')
    contains('Retest · Exit-003')
    expect(detail.locator('[name="status"]')).to_have_value('closed')
    check_geometry(page)
    assert not prompts, prompts
    assert not errors, errors
    assert not remote, remote
    context.close()
    print('PASS actual downloaded backup, linked retest and reload without remote requests or page errors')


if __name__ == '__main__':
    entry = (Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'web/index.html')
    with sync_playwright() as playwright:
        chromium = os.environ.get('PB_CHROMIUM')
        browser = playwright.chromium.launch(executable_path=chromium) if chromium else playwright.webkit.launch()
        try:
            run(browser, entry.resolve(strict=True))
        finally:
            browser.close()
