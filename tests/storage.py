"""Exercise persistence, conflict handling and JSON restore in an isolated browser.

Run python tests/storage.py [path/to/index.html] after installing Playwright
and a browser. PB_CHROMIUM can point at a local Chromium executable.
With no override, use Playwright Chromium if installed, then WebKit.
"""

from copy import deepcopy
from pathlib import Path
import json
import os
import sys

from playwright.sync_api import Error, expect, sync_playwright


def launch(playwright):
    executable = os.environ.get('PB_CHROMIUM')
    if executable:
        return playwright.chromium.launch(executable_path=executable)
    try:
        return playwright.chromium.launch()
    except Error:
        return playwright.webkit.launch()


def local_state(page):
    return page.evaluate('''() => Object.fromEntries(Object.entries(localStorage)
        .filter(([k]) => k === "pb.v3.current" || k.startsWith("proofbench.v3.")))''')


def backup(page):
    with page.expect_download() as file:
        page.locator('button[data-act="backup"]').first.click()
    assert file.value.failure() is None, 'Download failed'
    return json.loads(file.value.path().read_text(encoding='utf-8'))


def begin(page, name, path='soc'):
    page.locator(f'[data-act="new"][data-id="{path}"]').click()
    page.locator('#modal [name="name"]').fill(name)
    page.locator('#modal [name="request"]').fill('Show current controls.')
    for _ in range(3): page.locator('#modal button[type="submit"]').click()


def edit_name(page, name):
    page.locator('[data-act="scope"]').first.click()
    page.locator('#modal [name="name"]').fill(name)
    page.locator('#modal button[type="submit"]').click()


def check_saved(page):
    expect(page.locator('#savestate')).to_have_text('Saved locally')


def check_failed(page, message):
    expect(page.locator('#savestate')).to_have_text('Save failed')
    expect(page.locator('#savewarning')).to_contain_text(message)


def upload(page, payload):
    raw = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
    page.locator('#inputFile').set_input_files({
        'name': 'private.json', 'mimeType': 'application/json', 'buffer': raw
    })


def run(browser, entry):
    print(f'{browser.browser_type.name} {browser.version} | {entry.name}')
    errors, remote = [], []
    # WebKit offline emulation can also block file:// itself. Deny HTTP(S)
    # explicitly there, and combine both safeguards on Chromium.
    context = browser.new_context(accept_downloads=True, offline=browser.browser_type.name == 'chromium')
    context.route('http://**/*', lambda route: route.abort())
    context.route('https://**/*', lambda route: route.abort())
    context.set_default_timeout(6000)
    context.on('request', lambda r: remote.append(r.url) if r.url.startswith(('http:', 'https:')) else None)

    def load(init=None):
        page = context.new_page()
        page.on('pageerror', lambda ex: errors.append(str(ex)))
        if init:
            page.add_init_script(init)
        page.goto(entry.as_uri())
        return page

    page = load()
    begin(page, 'North Works')
    check_saved(page)
    expect(page.locator('#customer')).to_contain_text('North Works')
    question = page.locator('#customer').inner_text()
    assert all(word in question for word in ['boundary', 'Type I', 'Type II', 'period', 'when'])
    original = local_state(page)
    key = original['pb.v3.current']
    first = json.loads(original[key])
    assert first['scope']['type'] == 'Unsure' and not first['demo']
    assert all(x['answer'] == 'Unknown' for x in first['practices'])
    assert all(not first[k] for k in ['evidence', 'uses', 'records', 'runs', 'findings'])
    page.reload()
    check_saved(page)
    assert backup(page)['project'] == first
    print('PASS  Empty real project, clarification, autosave, reload and backup equality')

    # Disable access in just this tab, while a previous copy still exists.
    blocked = load('''Object.defineProperty(window, "localStorage", {
        configurable: true, get() { throw new DOMException("Storage blocked", "SecurityError") }
    })''')
    expect(blocked.locator('main')).to_contain_text('No local storage')
    begin(blocked, 'Offline work', 'quality')
    check_failed(blocked, 'memory')
    unsaved = backup(blocked)['project']
    assert unsaved['name'] == 'Offline work' and unsaved['paths'] == ['quality']
    assert not unsaved['scope']['type'] and all(x['path'] == 'quality' for x in unsaved['practices'])
    assert local_state(page) == original
    blocked.close()
    print('PASS  Disabled storage warns and permits a private backup without touching prior work')

    page.evaluate('''() => {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
            if (key.startsWith("proofbench.v3.")) throw new DOMException("Full", "QuotaExceededError");
            return write.call(this, key, value);
        };
        window.allowWrites = () => { Storage.prototype.setItem = write };
    }''')
    edit_name(page, 'New name in memory')
    check_failed(page, 'memory')
    assert local_state(page) == original
    changed = backup(page)['project']
    assert changed['name'] == 'New name in memory' and changed['scopeRev'] == first['scopeRev'] + 1
    assert changed['history'][-1]['before']['name'] == 'North Works'
    page.evaluate('window.allowWrites()')
    page.locator('[data-act="retry"]').click()
    check_saved(page)
    assert json.loads(local_state(page)[key]) == changed
    print('PASS  Rejected write preserves last good bytes and history, backup and retry recover edit')

    stale = load()
    check_saved(stale)
    edit_name(page, 'Current saved work')
    check_saved(page)
    saved = local_state(page)
    assert json.loads(saved[key])['name'] == 'Current saved work'
    stale.wait_for_function('key => JSON.parse(localStorage.getItem(key)).name === "Current saved work"', arg=key)
    edit_name(stale, 'Second tab edit')
    check_failed(stale, 'Another tab')
    assert backup(stale)['project']['name'] == 'Second tab edit'
    assert local_state(page) == saved
    stale.close()
    print('PASS  A stale tab reports a conflict and keeps its edit for export')

    # Download the genuine demo through the UI, then modify copies as fixtures.
    page.locator('button[data-act="home"]').last.click()
    page.locator('[data-act="demo"]').click()
    check_saved(page)
    demo = backup(page)
    sample = demo['project']
    before = local_state(page)
    assert before[key] == saved[key] and before['pb.v3.current'] != key and sample['demo']
    assert [e['id'] for e in sample['evidence']].count('EV-247') == 1
    uses = [u for u in sample['uses'] if u['evidenceId'] == 'EV-247']
    assert len(uses) == 2 and {u['decision'] for u in uses} == {'Sufficient', 'Insufficient'}
    assert {u['practiceId'] for u in uses} == {'release', 'quality-release'}
    print('PASS  Demo isolated from real work, one EV-247 with two independent decisions')

    page.locator('button[data-act="home"]').last.click()
    page.locator('[data-act="import"]').click()
    restore = page.locator('[data-act="restore"]')
    preview = page.locator('#preview')
    upload(page, demo)
    expect(restore).to_be_visible()
    expect(preview).to_contain_text('Summit Signal')
    assert local_state(page) == before

    duplicate = deepcopy(demo)
    duplicate['project']['evidence'].append(deepcopy(sample['evidence'][0]))
    broken = deepcopy(demo)
    broken['project']['uses'][0]['evidenceId'] = 'EV-MISSING'
    unsafe = deepcopy(demo)
    unsafe['project']['name'] = '<img src=x onerror="window.executed=true">'
    for case, payload in [('corrupt JSON', b'{"project":'), ('duplicate ID', duplicate),
                          ('broken evidence link', broken), ('unsafe markup', unsafe)]:
        upload(page, payload)
        expect(preview).to_contain_text('No changes made')
        expect(restore).to_have_count(0)
        assert not page.evaluate('!!window.executed')
        assert local_state(page) == before
        print(f'PASS  Rejected {case} and preserved all local copies')

    upload(page, demo)
    expect(restore).to_be_visible()
    assert local_state(page) == before
    restore.click()
    check_saved(page)
    after = local_state(page)
    assert after['pb.v3.current'] not in before and len(after) == len(before) + 1
    assert all(after[k] == raw for k, raw in before.items() if k != 'pb.v3.current')
    restored = json.loads(after[after['pb.v3.current']])
    assert restored['demo'] and restored['id'] == sample['id']
    for field in ['evidence', 'uses', 'procedures', 'events', 'runs', 'findings', 'records']:
        assert restored[field] == sample[field], field
    assert restored['history'][:len(sample['history'])] == sample['history']
    page.reload()
    check_saved(page)
    assert backup(page)['project'] == restored
    print('PASS  Preview is inert, restore adds an independent slot, linked decisions survive reload')
    assert not errors, errors
    assert not remote, remote
    print('PASS  No uncaught page errors or remote requests')
    context.close()


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'web' / 'index.html'
    if not target.is_file():
        raise SystemExit(f'Missing application entry point: {target}')
    with sync_playwright() as engine:
        browser = launch(engine)
        try:
            run(browser, target.resolve())
        finally:
            browser.close()
