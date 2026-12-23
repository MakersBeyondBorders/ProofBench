"""Exercise the actual report builders with fictional data. Requires Python 3 and Node 20+.

python3 tests/reports.py
python3 tests/reports.py --print-check    # optional WeasyPrint + PyMuPDF
python3 tests/reports.py --print-check --out /path/to/new/directory
"""
import argparse
import csv
import io
import json
import subprocess
from pathlib import Path


def reports():
    root = Path(__file__).resolve().parents[1]
    src = root / 'src'
    sources = ('content','frameworks','sectors','core','model','demo','work','collection','crosswalk','assurance','overview','simulator','rehearse','registers','exchange','cases','reports')
    environment = """
    'use strict';
    const assert = require('node:assert/strict');
    const style = require('node:fs').readFileSync('src/report.css', 'utf8');
    const document = {
      addEventListener(){},
      getElementById(id) {assert.equal(id,'report-css'); return {textContent: style};}
    };
    """
    suite = r"""
    P = parseBackup(backupText(makeDemo()));
    assert.equal(P.evidence.filter(x=>x.id==='EV-247').length,1);
    const uses = P.uses.filter(x=>x.evidenceId==='EV-247');
    assert.equal(uses.length,2);
    assert.deepEqual(uses.map(u=>u.decision).sort(),['Insufficient','Sufficient']);

    const marker = uid('OMITTED');
    P.evidence[0].notes=marker;
    P.scope.locations=marker;
    P.activities[0].method=marker;
    P.boundaries.soc.boundary=marker;
    P.collections[0].notes=marker;
    P.runs[0].notes=marker;
    P.practices[0].notes=marker;
    P.records[0].notes=marker;
    P.evidence[0].source='REFERENCE-X';
    P.findings[0].owner='PERSON-X';
    P.uses[0].rationale='REVIEW-X';
    const packet = reportDocument();
    for (const forbidden of [marker,'REFERENCE-X','PERSON-X','REVIEW-X','<script','<iframe']) {
      assert(!packet.includes(forbidden), 'Private or active content in static packet');
    }
    for (const expected of ['EV-247','USE-LOT','USE-REL','35 minutes late','12 minutes before deployment','3 hours late','Insufficient evidence','Retest of']) {
      assert(packet.includes(expected), 'Packet missing '+expected);
    }
    reportState.fields = new Set(reportFields.map(([key])=>key));
    const opted = reportDocument();
    assert(!opted.includes(marker));
    for (const expected of ['REFERENCE-X','PERSON-X','REVIEW-X']) assert(opted.includes(expected));
    P.evidence[0].sensitivity='Sensitive';
    const partial = reportDocument();
    assert(partial.includes('Partial packet'));
    assert(partial.includes('1 finding withheld'));
    assert(partial.includes('3 hours late'));
    for (const forbidden of ['EV-247','REFERENCE-X','PERSON-X','REVIEW-X','35 minutes late',P.runs[0].id,P.runs[1].id]) {
      assert(!partial.includes(forbidden), 'Linked information remained in partial packet');
    }
    reportState.records.set('EV-247',true);
    assert(reportDocument().includes('EV-247'));
    reportState.runs.set(P.runs[2].id,false);
    assert(reportDocument().includes('2 findings withheld'));
    assert(!reportDocument().includes('3 hours late'));
    P.practices[0].owner=' =SUM(1,2)';
    const actions = reportPlanCSV();
    const files = {};
    for(const quality of [false,true]) {
      resetReports();
      P=makeDemo(quality);
      for(const mode of ['packet','brief']) for(const paper of ['A4','Letter']) {
        reportState.mode=mode;
        reportState.paper=paper;
        const html=reportDocument();
        assert(html.includes('size: '+paper+' portrait'));
        assert(html.includes('Fictional example'));
        assert(html.includes(P.id) && html.includes(VERSION) && html.includes(P.contentVersion));
        if (quality) assert(!html.includes('SOC 2 Security'));
        files[(quality?'quality':'mixed')+'-'+mode+'-'+paper]=html;
      }
    }
    process.stdout.write(JSON.stringify({files,actions}));
    """
    code = environment + '\n'.join((src / (s + '.js')).read_text(encoding='utf8') for s in sources) + suite
    result = subprocess.run(['node', '-'], cwd=root, input=code.encode(), stdout=subprocess.PIPE, check=True)
    data = json.loads(result.stdout)
    rows = list(csv.reader(io.StringIO(data['actions'].lstrip('\ufeff'))))
    assert len(rows)>2 and all(len(row)==len(rows[0]) for row in rows)
    idx = rows[0].index('owner')
    assert any(row[idx]=="' =SUM(1,2)" for row in rows)
    assert all('FICTIONAL' in row[0] for row in rows[1:])
    print('PASS  Shared decisions, safe field selection, withholding, linked retests, CSV and 8 HTML reports')
    return data['files']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--print-check', action='store_true')
    parser.add_argument('--out', type=Path, help='Optional NEW directory for fictional HTML and generated PDFs')
    args = parser.parse_args()
    if args.print_check:
        from weasyprint import HTML
        import fitz
    files = reports()
    if args.out:
        args.out.mkdir(parents=True, exist_ok=False)
    for name, html in files.items():
        if args.out:
            (args.out / (name + '.html')).write_text(html, encoding='utf8')
        if not args.print_check:
            continue
        pdf = HTML(string=html).write_pdf()
        if args.out:
            (args.out / (name + '.pdf')).write_bytes(pdf)
        dimensions = (595.3, 841.9) if name.endswith('A4') else (612, 792)
        with fitz.open(stream=pdf,filetype='pdf') as doc:
            assert len(doc) > 0
            for page in doc:
                area = page.rect
                assert abs(area.width - dimensions[0])<1 and abs(area.height - dimensions[1])<1
                assert len(page.get_text().strip())>150, (name, 'sparse page', page.number)
                assert all(w[0]>=18 and w[2]<=area.width-18 for w in page.get_text('words')), (name, 'margin overflow', page.number)
            print('PASS ',name,len(doc),'pages')


if __name__ == '__main__':
    main()
