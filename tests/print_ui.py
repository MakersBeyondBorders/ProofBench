"""Check offline HTML downloads, privacy and print layout of web/index.html.

Requires Python 3, Playwright Chromium and PyMuPDF. If needed, set PB_CHROMIUM
to an installed Chromium executable. All test projects are temporary and fictional.
Run python3 tests/print_ui.py [--out /path/to/new/directory].
"""
import argparse
import csv
import io
import json
import os
import re
import tempfile
from pathlib import Path

import fitz
from playwright.sync_api import sync_playwright

APP = Path(__file__).resolve().parents[1] / "web" / "index.html"
MARKER = "PB_PRIVATE_NEVER_EXPORT_29KCE"
NAV = 'nav [data-act="go"][data-id="reports"]'


def export(page, action, dest):
    with page.expect_download() as download:
        page.locator(f'[data-rpt="{action}"]').click()
    file = download.value
    assert file.failure() is None, file.failure()
    assert file.suggested_filename.lower().startswith("fictional-")
    file.save_as(dest)
    return dest.read_text(encoding="utf8")


def current_preview(page):
    page.wait_for_function("""() => {
      const frame = document.getElementById('rpt-view');
      return frame.contentDocument?.querySelector('.foot')
          && frame.contentDocument.body.isEqualNode(new DOMParser().parseFromString(frame.srcdoc,'text/html').body)
    }""")
    return page.locator('#rpt-view').get_attribute('srcdoc')


def print_report(report, path, paper, long_text):
    report.goto(path.as_uri())
    report.wait_for_selector('.foot',state='attached')
    assert report.locator('script,iframe,object,link,img').count()==0
    for width in [320, 1280]:
        report.set_viewport_size({'width':width,'height':900})
        actual=report.evaluate('document.documentElement.scrollWidth')
        assert actual<=width,(path.name,'scroll overflow',actual,width)
    blob=report.pdf(path=path.with_suffix('.pdf'),print_background=True,prefer_css_page_size=True)
    dimensions=(595.3,841.9) if paper=='A4' else (612,792)
    text=[]
    with fitz.open(stream=blob,filetype='pdf') as pdf:
        for page in pdf:
            area=page.rect
            assert abs(area.width-dimensions[0])<2 and abs(area.height-dimensions[1])<2,area
            txt=page.get_text().strip()
            text.append(txt)
            assert txt,(path.name,'blank page',page.number+1)
            bounds=[w for w in page.get_text('words') if w[0]<16 or w[2]>area.width-16 or w[1]<2 or w[3]>area.height-2]
            assert not bounds,(path.name,'out of print bounds',page.number+1,bounds[:2])
        flat=re.sub(r'\s+', '', ''.join(text))
        if long_text:
            assert 'LONGTAIL' in flat,(path.name,'missing end of long text')
        assert 'Internalreadiness'.lower() in flat.lower()
        assert MARKER not in flat
        print('PASS',path.stem,len(pdf),'pages, characters per page:',[len(t) for t in text])


def run(out):
    errors=[]
    requests=[]
    launch={}
    if os.getenv('PB_CHROMIUM'):
        launch['executable_path']=os.environ['PB_CHROMIUM']
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**launch)
        print('Chromium',browser.version)
        context=browser.new_context(offline=True,accept_downloads=True)
        page=context.new_page()
        report=context.new_page()
        for tab in [page,report]:
            tab.set_default_timeout(8000)
            tab.on("pageerror",lambda e:errors.append(str(e)))
            tab.on("console",lambda m:errors.append(m.text) if m.type=='error' or 'Content Security Policy' in m.text else None)
            tab.on("request",lambda req:requests.append(req.url) if req.url.startswith(('http:','https:')) else None)
        page.goto(APP.as_uri())
        page.locator('[data-act=demo]').click()
        page.locator(NAV).wait_for()
        page.evaluate("""marker=>{
           P.evidence[0].notes=marker;
           P.runs[0].notes=marker;
           P.practices[0].notes=marker;
           P.scope.locations=marker;
           P.boundaries.quality.boundary=marker;
           P.activities[0].method=marker;
           P.collections[0].notes=marker;
        }""",MARKER)
        page.locator(NAV).click()
        default=current_preview(page)
        assert MARKER not in default
        assert '35 minutes late' in default and '3 hours late' in default
        assert 'EV-247' in default and 'USE-REL' in default and 'USE-LOT' in default
        assert 'S. Patel' not in default and 'Build register / 2.4.7' not in default
        assert not errors,errors
        # Verify that the print button addresses the approved child document.
        # Printing below uses Chromium PDF output, not an OS print dialog.
        page.evaluate("""() => {
          window.testPrintCalls=0;
          document.getElementById('rpt-view').contentWindow.print=()=>{window.testPrintCalls++};
        }""")
        page.locator('[data-rpt=print]').click()
        assert page.evaluate('window.testPrintCalls')==1
        print('PASS preview and print-button target')
        page.locator('details:has([data-rpt-record]) summary').click()
        page.locator('[data-rpt-record=EV-247]').uncheck()
        partial=current_preview(page)
        assert '1 finding withheld' in partial and 'Partial packet' in partial
        assert '35 minutes late' not in partial and 'EV-247' not in partial
        assert partial==export(page,'save',out/'partial.html')
        page.locator('[data-rpt=reset]').click()
        assert current_preview(page)==default
        page.evaluate("P.boundaries.quality.boundary='Production and sensor shipments'")
        private=json.loads(export(page,'backup',out/'private.json'))
        assert private['project']['evidence'][0]['notes']==MARKER
        rows=list(csv.reader(io.StringIO(export(page,'csv',out/'actions.csv').lstrip('\ufeff'))))
        assert len(rows)>2 and all(len(row)==len(rows[0]) for row in rows)
        print('PASS partial packet, selection reset, private backup and CSV')
        for fixture in ['mixed','quality','four','ten','long']:
            if fixture=='ten':
                raw=(APP.parents[1]/'examples/FICTIONAL-ten-paths.json').read_text()
                page.evaluate('text=>activate(parseBackup(text))',raw)
                page.locator(NAV).click()
            elif fixture=='four':
                raw=(APP.parents[1]/'examples/FICTIONAL-four-frameworks.json').read_text()
                page.evaluate('text=>activate(parseBackup(text))',raw)
                page.locator(NAV).click()
            elif fixture!='mixed':
                page.evaluate("""fixture=>{
                  const project=makeDemo(fixture==='quality');
                  if (fixture==='long'){
                    const value='X'.repeat(700)+'LONGTAIL';
                    project.name=value;
                    project.evidence[0].title=value;
                    project.scope.assumptions='Long text test. '.repeat(150)+value;
                    project.practices[0].action=value;
                  }
                  activate(project);
                }""",fixture)
                page.locator(NAV).click()
            if fixture=='long':
                for width in [370,1200]:
                    page.set_viewport_size({'width':width,'height':900})
                    assert page.evaluate('document.documentElement.scrollWidth')<=width
                page.locator('details:has([data-rpt-field]) summary').click()
                page.locator('[data-rpt-field=titles]').check()
            for mode in ['packet','brief']:
                if mode=='brief':
                    page.locator('[data-rpt=brief]').click()
                for paper in ['Letter','A4']:
                    page.locator('#rpt-size').select_option(paper)
                    expected=current_preview(page)
                    path=out/f'{fixture}-{mode}-{paper}.html'
                    actual=export(page,'save',path)
                    assert actual==expected
                    assert MARKER not in actual
                    if fixture=='quality': assert 'SOC 2 Security' not in actual
                    if fixture=='four':
                        assert all(x in actual for x in ['ISO/IEC 27001','ISO/IEC 17025','SOC 2','ISO 9001'])
                        if mode=='packet':assert 'COMMON-02' in actual and 'lab-calibration' in actual
                    if fixture=='ten':
                        assert 'CMMC' in actual and 'SOC 1' in actual and 'SOC 3' in actual
                        if mode=='packet':
                            assert all(k not in actual for k in ['EV-FIRST','USE-FIRST','WALK-FAI','SOA-DEMO','Inspection lead PRIVATE','Training bracket','Fictional index FAI-21','Fictional continuity plan'])
                            assert 'soc3-release' in actual
                    print_report(report,path,paper,fixture=='long')
        browser.close()
    assert not errors,errors
    assert not requests,requests
    print('PASS no CSP or console errors or HTTP(S) requests')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,help='Optional new directory for fictional downloads and generated PDFs')
    args=parser.parse_args()
    if args.out:
        args.out.mkdir(parents=True,exist_ok=False)
        run(args.out.resolve())
    else:
        with tempfile.TemporaryDirectory() as temp:
            run(Path(temp))
