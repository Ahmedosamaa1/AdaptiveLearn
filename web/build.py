"""Build the portable site from the original phase directories and local assets."""
from pathlib import Path
import base64, json, os
os.chdir(Path(__file__).resolve().parent)
read=lambda f:Path(f).read_text(encoding="utf8")
encode=lambda data:base64.b64encode(data).decode()
src=Path('../Phases')
data={}
for i in [2,3]:
    root=src/f'Phase {i}'
    res=root/'Experimental Results'
    from results import load_results
    data[i]=load_results(res,i)
engine=read('policy.js')
pdf=[encode(next((src/f'Phase {i}').glob(f'*Phase_{i}*.pdf')).read_bytes()) for i in range(1,4)]
page=read('template.html.in').replace('/*CSS*/',read('style.css')+read('studio.css')+read('academy.css')+read('expedition.css')+read('classroom.css')).replace('/*DATA*/','const phases='+json.dumps(data,separators=(',',':'))+', reports='+json.dumps(pdf)+', icons='+read('assets/icons.json')+';let DATA=phases[3], Q=DATA.models;\n'+engine).replace('/*ART*/',read('scene.js')).replace('/*APP*/',read('training.js')+read('app.js')+read('studio.js')+read('views.js')+'\nconst skulpt64='+json.dumps(encode(Path('assets/skulpt.min.js').read_bytes()+b'\n'+Path('assets/skulpt-stdlib.js').read_bytes()))+';\n'+read('expedition.js')+'\n'+read('classroom.js')+'\n'+read('academy.js'))
for font in ('dm','barlow'):
    page=page.replace('@'+font+'@',encode(Path('assets',font+'.woff2').read_bytes()))
Path('../AdaptiveLearn.html').write_text(page,encoding='utf8')
Path('../docs').mkdir(exist_ok=True)
Path('../docs/index.html').write_text(page,encoding='utf8')
Path('../docs/.nojekyll').touch()


