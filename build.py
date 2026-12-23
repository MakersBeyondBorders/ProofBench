"""Assemble the standalone release using only Python 3."""
from pathlib import Path
import base64
root=Path(__file__).resolve().parent
src=root/'src'
read=lambda path:(src/path).read_text(encoding='utf-8')
fonts=''
for family,file,weight in [('Inter','inter',400),('DM Sans','dm-sans',700)]:
    data=base64.b64encode((src/'fonts'/(file+'.woff')).read_bytes()).decode()
    fonts+=f"@font-face{{font-family:'{family}';font-weight:{weight};font-display:swap;src:url(data:font/woff;base64,{data}) format('woff')}}\n"
    fonts+='/* '+read('fonts/'+file+'-OFL.txt')+' */\n'
styles=fonts+read('app.css')+read('rehearse.css')+read('assurance.css')+read('v2.css')+read('registers.css')+read('v3.css')
js='\n'.join(read(name+'.js') for name in ('content','frameworks','sectors','core','model','diagram','demo','ui','scope','work','evidence','collection','assurance','overview','crosswalk','simulator','rehearse','registers','exchange','cases','reports','start'))
assert '</script' not in js.lower()
html=read('shell.html').replace('STYLES_HERE',styles).replace('REPORT_CSS',read('report.css')).replace('JS_HERE',js)
(root/'web').mkdir(exist_ok=True)
(root/'web/index.html').write_text(html,encoding='utf-8')
