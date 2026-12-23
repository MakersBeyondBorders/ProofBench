"""Run a real v1 project through both v2 restore routes in a fresh browser.

Use python tests/migration.py for Playwright WebKit. Set PB_CHROMIUM to a
Chromium executable to run that engine instead. An optional argument supplies
a different built index.html. The test never writes to the original fixture.
"""

from copy import deepcopy
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright


FIXTURE = Path(__file__).with_name('v1-mixed.json')
HTML = Path(sys.argv[1]) if len(sys.argv) > 1 else FIXTURE.parents[1] / 'web/index.html'
LEGACY = 'proofbench.v1.local-760fb993a7db'
PINNED = '2026.12.23'
LATEST = '2026.12.23-r3'


def storage(page):
    return page.evaluate('() => Object.fromEntries(Object.entries(localStorage))')


def saved(page, expected_count):
    expect(page.locator('#savestate')).to_have_text('Saved locally')
    expect(page.locator('.statusbar [data-act=unknown]')).to_have_text(expected_count)
    local = storage(page)
    key = local['pb.v3.current']
    assert key.startswith('proofbench.v3.local-')
    return key, json.loads(local[key])


def restored(page, count='7/22 unknown'):
    page.locator('#modal [data-act=restore]').click()
    return saved(page, count)


def preview(page, source):
    page.locator('[data-act=import]').click()
    page.locator('#inputFile').set_input_files(source)
    expect(page.locator('#preview')).to_contain_text('22 practices')
    expect(page.locator('#preview')).to_contain_text('Version 1 guidance will stay pinned')


def download(page, expected):
    with page.expect_download() as file:
        page.locator('button[data-act=backup]').first.click()
    assert file.value.failure() is None
    path = file.value.path()
    exported = json.loads(path.read_text(encoding='utf-8'))
    assert exported == {'schema': 3, 'format': 'ProofBench', 'project': expected}
    return path


def check_legacy_fields(project, old, expanded=False):
    assert project['version'] == '3.0.0'
    assert project['contentVersion'] == (LATEST if expanded else PINNED)
    assert project['scopeRev'] == old['scopeRev'] + int(expanded)
    assert project['history'][:len(old['history'])] == old['history']
    assert 'Copied from v1.0.0' in project['history'][len(old['history'])]['description']
    assert project['evidence'] == [dict(item, expires='') for item in old['evidence']]
    assert project['practices'][:22] == old['practices']
    assert len(project['practices']) == (36 if expanded else 22)
    for practice in project['practices'][22:]:
        assert practice['answer'] == 'Unknown' and practice['test'] == 'Untested'
        assert practice['path'] in old['paths'] and practice.get('category', 'Security') == 'Security'
    # Includes run snapshots, approved evidence uses, findings and procedure text.
    for key in old.keys() - {'history', 'updated', 'version', 'contentVersion',
                             'scopeRev', 'practices', 'evidence'}:
        assert project[key] == old[key], f'v1 field changed during migration: {key}'


def reject_bad_files(page, fixture):
    initial = storage(page)
    preview(page, FIXTURE)  # A failed second selection must invalidate any pending restore.
    wrong_version, orphan_use, wrong_path, changed, duplicate = (deepcopy(fixture) for _ in range(5))
    wrong_version['project']['contentVersion'] = LATEST
    orphan_use['project']['uses'][0]['evidenceId'] = 'MISSING'
    wrong_path['project']['paths'].append('lab')
    changed['project']['practices'][0]['ref'] = 'Changed starter reference'
    duplicate['project']['findings'][1]['id'] = duplicate['project']['findings'][0]['id']
    for num, data in enumerate([b'{"project":', wrong_version, orphan_use, wrong_path, changed, duplicate]):
        body = data if isinstance(data, bytes) else json.dumps(data).encode()
        page.locator('#inputFile').set_input_files(
            {'name': f'bad-{num}.json', 'mimeType': 'application/json', 'buffer': body})
        expect(page.locator('#preview')).to_contain_text('No changes made')
        expect(page.locator('#modal [data-act=restore]')).to_have_count(0)
        assert storage(page) == initial
    page.keyboard.press('Escape')


def run(page):
    original_bytes = FIXTURE.read_bytes()
    fixture = json.loads(original_bytes)
    old = fixture['project']
    assert fixture['schema'] == 1 and old['version'] == '1.0.0'
    page.goto(HTML.resolve().as_uri())
    old_slot = json.dumps(old, ensure_ascii=False)
    page.evaluate('''([key, value]) => {
        localStorage.setItem(key, value);
        localStorage.setItem("pb.current", key);
    }''', [LEGACY, old_slot])
    page.reload()
    legacy_button = page.locator(f'[data-act=legacy][data-id="{LEGACY}"]')
    expect(legacy_button).to_be_visible()
    initial = storage(page)

    # Read a v1 backup as a new v3 project while a v1 slot still exists.
    preview(page, FIXTURE)
    assert storage(page) == initial
    first, pinned = restored(page)
    check_legacy_fields(pinned, old)
    page.reload()
    assert saved(page, '7/22 unknown') == (first, pinned)
    file = download(page, pinned)
    page.get_by_role('button', name='Projects', exact=True).click()
    reject_bad_files(page, fixture)

    # Round-trip the pinned v3 backup as an independent third slot.
    preview(page, file)
    second, roundtrip = restored(page)
    assert second != first
    check_legacy_fields(roundtrip, old)
    assert roundtrip['history'][:-1] == pinned['history']
    assert dict(roundtrip, updated=pinned['updated'], history=pinned['history']) == pinned
    page.get_by_role('button', name='Projects', exact=True).click()
    before = storage(page)

    # Copy directly from local storage. Preview and cancel the optional additions.
    legacy_button.click()
    expect(page.locator('#modal')).to_contain_text('Version 1 guidance will stay pinned')
    assert storage(page) == before
    third, copied = restored(page)
    assert third not in (first, second)
    check_legacy_fields(copied, old)
    page.reload()
    assert saved(page, '7/22 unknown') == (third, copied)
    page.locator('nav button[data-id=scope]').click()
    review = page.locator('[data-act=reviewUpdate]')
    review.click()
    expect(page.locator('#modal')).to_contain_text('14 new exercises for this scope')
    page.get_by_role('button', name='Keep current content').click()
    assert saved(page, '7/22 unknown') == (third, copied)

    # Only the explicitly upgraded copy gains the additional 14 practices.
    review.click()
    page.locator('#modal [data-act=upgrade]').click()
    expect(review).to_have_count(0)
    key, expanded = saved(page, '21/36 unknown')
    assert key == third
    check_legacy_fields(expanded, old, expanded=True)
    assert expanded['history'][:-1] == copied['history']
    assert expanded['history'][-1]['before'] == {'scopeRev': old['scopeRev'], 'contentVersion': PINNED}
    page.reload()
    assert saved(page, '21/36 unknown') == (third, expanded)
    expanded_file = download(page, expanded)
    page.get_by_role('button', name='Projects', exact=True).click()
    page.locator('[data-act=import]').click()
    page.locator('#inputFile').set_input_files(expanded_file)
    expect(page.locator('#preview')).to_contain_text('36 practices')
    expect(page.locator('#preview')).not_to_contain_text('Version 1 guidance will stay pinned')
    fourth, reimported = restored(page, '21/36 unknown')
    assert fourth not in (first, second, third)
    check_legacy_fields(reimported, old, expanded=True)
    assert reimported['history'][:-1] == expanded['history']
    assert dict(reimported, updated=expanded['updated'], history=expanded['history']) == expanded
    local = storage(page)
    assert json.loads(local[third]) == expanded
    assert [local[first], local[second]] == [before[first], before[second]]
    assert local[LEGACY] == old_slot and local['pb.current'] == LEGACY
    assert FIXTURE.read_bytes() == original_bytes


if __name__ == '__main__':
    chromium = os.environ.get('PB_CHROMIUM')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chromium) if chromium else pw.webkit.launch()
        context = browser.new_context(offline=bool(chromium))
        context.route('http://**/*', lambda route: route.abort())
        context.route('https://**/*', lambda route: route.abort())
        p = context.new_page()
        p.set_default_timeout(6000)
        errors, requests = [], []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('request', lambda req: requests.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
        try:
            run(p)
            assert not requests and not errors, (requests, errors)
            print(f'PASS {browser.browser_type.name} {browser.version} · v1 import, copy, reload, '
                  'malformed files, backup round-trip and optional expansion')
        finally:
            if errors:
                print('Page errors:', errors)
            browser.close()
