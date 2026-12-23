"""Serve the packaged entry under a nested path on loopback and exercise the controls."""
import os, threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path!='/company/tools/proofbench/':
            self.send_error(404)
            return
        body=(ROOT/'web/index.html').read_bytes()
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def log_message(self,*args):pass
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get('PB_CHROMIUM') or None)
    origin='http://127.0.0.1:'+str(server.server_port)
    url=origin+'/company/tools/proofbench/'
    ctx=browser.new_context(permissions=['clipboard-read','clipboard-write'])
    p=ctx.new_page();p.set_default_timeout(5000)
    errors=[];requests=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
    p.on('dialog',lambda d:d.accept())
    p.goto(url)
    ctx.set_offline(True)
    def click(action,id=None):
        selector=(f'button[data-act="{action}"]'+(f'[data-id="{id}"]' if id!=None else ''))
        p.locator(selector).first.click()
    def accept():p.locator('#modal [type=submit]').click()
    def tab(key):p.locator(f'nav button[data-id="{key}"]').click()
    def check():
        expect(p.locator('#savestate')).to_have_text('Saved locally')
        assert p.evaluate("""Array.from(document.querySelectorAll('button[data-act]')).every(b=>typeof commands[b.dataset.act]==='function')""")
    click('new','soc')
    p.locator('[name=name]').fill('Northern Labs')
    accept();accept();accept();check()
    click('copy')
    expect(p.locator('#toast')).to_have_text('Question copied.')
    assert p.evaluate('navigator.clipboard.readText()')==p.locator('#customer').inner_text()
    click('outline');click('regenerate');accept();check()
    click('home');click('demo');check()
    tab('assess')
    click('next');assert p.evaluate('focused')=='communication'
    click('prev');assert p.evaluate('focused')=='governance'
    for i in range(5):
        p.locator('.stats button').nth(i).click()
        assert p.evaluate("filtered(false).length===Number(document.querySelectorAll('.stats button b')["+str(i)+"].firstChild.textContent)")
        click('clear')
    click('due')
    assert p.evaluate("page==='plan' && filtered(true).every(x=>statusFor(x).overdue||statusFor(x).recurring)")
    click('clear');click('practice','departure')
    click('finding')
    expect(p.locator('#rh-detail')).to_contain_text('3 hours late')
    tab('evidence');click('use')
    p.locator('#modal select[name=practiceId]').select_option('inspection')
    accept();check()
    assert p.evaluate('P.uses.length===3')
    click('jump');assert p.evaluate("page==='assess' && focused==='release'")
    tab('reports')
    p.locator('details:has([data-rpt-field]) summary').click()
    p.locator('[data-rpt-field=people]').check()
    assert 'S. Patel' in p.locator('#rpt-view').get_attribute('srcdoc')
    p.locator('[data-rpt=reset]').click()
    assert 'S. Patel' not in p.locator('#rpt-view').get_attribute('srcdoc')
    click('home');p.locator('[data-act=open]').last.click()
    assert p.evaluate("P.name==='Northern Labs' && !P.demo")
    check()
    assert not errors,errors
    assert requests==[url],requests
    print('PASS nested HTTP path, offline after load, clipboard, regenerated outline, list navigation, five count links, due work, corrective action link, use, packet opt-in and project switch')
    print('PASS one document request, no other HTTP requests and no page errors')
    browser.close()
    server.shutdown()

