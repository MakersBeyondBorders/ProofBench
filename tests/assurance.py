"""Drive the risk register, document control and their history with Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os, sys
APP=(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'web/index.html').resolve()
with sync_playwright() as pw:
    engine=os.environ.get('PB_CHROMIUM')
    b=pw.chromium.launch(executable_path=engine) if engine else pw.webkit.launch()
    print(b.browser_type.name,b.version,flush=True)
    p=b.new_page(viewport={'width':1360,'height':944},offline=bool(engine))
    p.set_default_timeout(5500)
    loc=p.locator
    value=p.evaluate
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http://','https://')) else None)
    p.route('http://**/*',lambda r:r.abort())
    p.route('https://**/*',lambda r:r.abort())
    def shot(name):
        if os.environ.get('PB_ASSURANCE_SHOTS'):
            p.screenshot(path=str(Path(os.environ['PB_ASSURANCE_SHOTS'])/(name+'.png')),full_page=True)
    def act(action,id=None):
        selector=f'button[data-act="{action}"]'+(f'[data-id="{id}"]' if id!=None else '')
        loc(selector).first.click()
    def field(k):return loc(f'#modal [name="{k}"]')
    def fill(**data):
        for k,v in data.items():field(k).fill(v)
    def submit(ok=True):
        loc('#modal button[type=submit]').click()
        if ok and loc('#modal[open] .error').count() and loc('#modal .error').inner_text(): raise AssertionError(loc('#modal .error').inner_text())
        if ok and not loc('dialog[open]').count():
            expect(loc('#savestate')).to_have_text('Saved locally')
            assert value('!!parseBackup(backupText(P))')
        assert not errors,errors
    def resize(w):
        p.set_viewport_size({'width':w,'height':900})
        p.wait_for_timeout(180)
        assert value('document.documentElement.scrollWidth')<=w
    def download(action):
        with p.expect_download() as d:act(action)
        assert 'FICTIONAL' in d.value.suggested_filename
        return d.value.path().read_text('utf-8')
    try:
        p.goto(APP.as_uri())
        act('demo')
        loc('nav button[data-id=assurance]').click(); shot('risk')
        assert value('assuranceSummary().highRisks')>=1
        act('asCell','3-4');expect(loc('#asDetail')).to_contain_text('Unqualified board revision')
        act('asMetric','inherent');act('asCell','4-4')
        assert value('asState.risk')=='RISK-03'
        act('asRiskFilter',''); act('asEditRisk','')
        fill(title='Review risk marker',owner='Project owner',notes='Supplier withdrawal could delay orders.',basis='Only one supplier has qualified.',plan='Qualify a backup.',responsible='Buyer',due='2099-02-03')
        for k,v in [('likelihood','4'),('impact','5'),('remainingLikelihood','2'),('remainingImpact','3')]:
            field(k).select_option(v)
        expect(loc('#asScorePreview')).to_contain_text('Critical · 20 → residual Moderate · 6')
        fill(due='2000-01-01');submit(False)
        expect(loc('#modal .error')).to_contain_text('before')
        fill(due='2099-02-03');submit()
        risk=value('asState.risk')
        act('asDecision')
        field('result').select_option('Accepted');field('confirmed').check()
        fill(reviewer='Quality manager',note='PRIVATE_RISK_MARKER',next='2000-01-01')
        submit(False);expect(loc('#modal .error')).to_contain_text('future')
        fill(next='2099-03-01');submit()
        assert value('asRiskState(byId(P.records,asState.risk))')=='Accepted'
        act('asEditRisk',risk);fill(basis='Alternate supplier passed the first trial.');submit()
        expect(loc('#asDetail')).to_contain_text('Reconsider')
        assert 'Review risk marker' in download('asExport')
        print('PASS matrix filters, inherent and residual risk, treatment, acceptance date guard, changed assessment and private risk CSV',flush=True)
        act('asDocs');shot('documents')
        act('asSelect','policy-INSPECT')
        act('asCompare');expect(loc('#asDiff')).to_contain_text('meter ID')
        act('asReview')
        field('action').select_option('Changes requested')
        fill(note='Clarify operator duties.',next='2099-03-02');field('confirmed').check();submit()
        act('asDocEdit')
        fill(text='Record the operator ID and instrument ID.',change='Identify operators.');submit()
        act('asReview');fill(assigned='Reviewer',note='Check operator attribution.',next='2099-01-01');submit()
        act('asReview');field('action').select_option('Approved')
        fill(next='2099-01-02',note='Original reviewed.',effective='2000-01-01');field('confirmed').check();submit(False)
        expect(loc('#modal .error')).to_contain_text('today')
        fill(effective=value('today()'));submit()
        assert value('asGroups().find(g=>g.key==="policy-INSPECT").state')=='Approved'
        act('asReview');fill(next='2099-03-01',note='Reaffirmed after review.');field('confirmed').check();submit()
        assert value('P.documentReviews.at(-1).action')=='Reaffirmed'
        assert value('''()=>{P.scopeRev++;try{return asGroups().find(g=>g.key==='policy-INSPECT').state}finally{P.scopeRev--}}''')=='Reconsider'
        assert 'operator ID' in download('asDownload')
        assert 'Final inspection policy' in download('asExport')
        print('PASS policy comparison, returned revision, resubmission, approval date guard, new issue, periodic review, document and register downloads',flush=True)
        act('asGenerate');field('practiceId').select_option('release');submit()
        assert 'Delivery lead' in field('text').input_value()
        fill(title='Release control policy');submit()
        assert value('P.policies.at(-1).status')=='Draft'
        act('asSelect','procedure-release')
        act('asReview');fill(by='Author',assigned='Reviewer',note='Check scope',next='2099-03-01');submit()
        act('asReview');field('action').select_option('Approved');fill(note='Accepted',next='2099-03-01');field('confirmed').check();submit()
        assert value('P.procedures.at(-1).revision===2 && P.procedures.at(-1).status==="Reviewed"')
        assert value('P.runs[0].procedureId==="PR-REL"')
        assert value('practice("release").test==="Met"')
        print('PASS policy generation from recorded answers and approved procedure without changing the earlier run or manual result',flush=True)
        p.reload();loc('nav button[data-id=assurance]').click();act('theme')
        resize(375);shot('phone-risk');act('asDocs');resize(320);shot('phone-doc')
        assert value('P.policies.at(-1).title')=='Release control policy'
        assert value("!reportDocument().includes('PRIVATE_RISK_MARKER')")
        for case in ['q.records.find(r=>r.assessment).assessment.impact=8','q.documentReviews[0].documentId="no-such-document"','q.policies[1].revision=1','q.policies.find(x=>x.status==="Reviewed").text="Changed"']:
            assert value("()=>{const q=clone(P);"+case+";try{parseBackup(backupText(q));return false}catch{return true}}")
        assert value('''()=>{
          const q=clone(P),r=q.records.find(r=>r.assessment);
          delete r.assessment;
          return asRiskState(parseBackup(backupText(q)).records.find(x=>x.id===r.id))==='Unrated';
        }''')
        assert value('''()=>{
          for (const path of Object.keys(paths)){
            const old=P;
            try{
              P=newProject('Check '+path,[path]);
              const p=P.practices[0];
              if(!asHasPlaceholders({text:asPolicyText(p),rule:p.rule,title:p.title}))return false;
              p.procedure='Specific local method.';p.owner='Specific local owner';
              P.boundaries[path].boundary='Local boundary.';
              const text=asPolicyText(p);
              if(![p.procedure,p.owner,P.boundaries[path].boundary].every(x=>text.includes(x)))return false;
            }finally{P=old}
          }
          return true;
        }''')
        assert not errors,errors
        print('PASS unscored records, answer-driven drafts and unresolved prompts across all ten paths')
        print('PASS reload, phone widths and dark mode, marker withheld, invalid ratings, documents and approval links rejected, no external requests')
    except Exception:
        print('Errors',errors);print(loc('body').inner_text()[-1350:]);shot('error')
        raise
    finally:b.close()

