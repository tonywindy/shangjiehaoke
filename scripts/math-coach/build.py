"""Rebuild the offline two-person classroom from the standalone exercises."""
from pathlib import Path
import json, sys, shutil
from term.compile_term import render,config,make_exam
from duel.build import build as build_duel

here=Path(__file__).resolve().parent
public=Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'public'
public.mkdir(parents=True,exist_ok=True)
for source in (here/'standalone').glob('*.html'):
    shutil.copyfile(source, public/source.name)
def read(p):
    return p.read_text(encoding='utf-8-sig')

(public/'duel.html').write_text(build_duel(),encoding='utf-8')
pages=[]
for i,stem in enumerate(['lianjia','lianjian','liancheng','fenpeilv']):
    page=read(public/(stem+'.html'))
    page=page.replace('</style>',read(here/'lesson.css')+'\n</style>')
    # Non-primary fingers from the other pane are valid. Each pane has its own gate.
    page=page.replace('!e.isPrimary',"(!e.isPrimary&&e.pointerType!=='touch')")
    page=page.replace('<body>',f'<body class="lesson{i}">')
    page=page.replace("function say(msg,state=''){","function say(msg,state=''){if(state==='err'&&mode==='practice')report('wrong',msg);")
    page=page.replace('function finish(){',"function finish(){if(mode==='practice')report('done');")
    page=page.replace('function run(){',"function run(){if(mode==='practice')report('start');")
    page=page.replace('function next(){',"function next(){if(mode!=='practice'){mode='practice';navigate('practice')}")
    start=page.rindex("navigate('practice');")
    page=page[:start]+read(here/'lesson.js')+page[start+len("navigate('practice');"):]
    pages.append(page)
# Group pages can be overridden for individual topics. Both geometry pages report their own events.
pages = {str(group): page for group, page in enumerate(pages)}
pages['4'] = read(public/'protractor.html')
pages['4-1'] = read(public/'draw-angle.html')
pages['term']=render(public)
pages['exam']=make_exam(public)
shell=read(here/'shell.html').replace('/* CATALOG */',config()).replace('/* PICK */',read(here/'term/pick.js'))
shell=shell.replace('/* CLASS STYLE */',read(here/'class.css')).replace('/* CLASS APP */',read(here/'class.js'))
shell=shell.replace('/* MATRIX VIEW */',read(here/'term/matrix-view.js')).replace('/* CLASS EXPORT */',read(here/'term/export.js')).replace('/* MATRIX STYLE */',read(here/'term/matrix-extra.css'))
payload=json.dumps(pages,ensure_ascii=False).replace('</','<\\/')
out=shell.replace('/* LESSONS */',payload).replace('/* POINTERS */',read(here/'touch.js'))
(public/'coach.html').write_text(out,encoding='utf-8')
