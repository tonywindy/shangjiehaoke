"""Compile a self-contained, offline classroom duel."""
from pathlib import Path
import sys,re
here=Path(__file__).resolve().parent
def read(name):
    return (here/name).read_text(encoding='utf-8-sig')
def quick():
    ids={36,37,38,71,1,2,3,4,5,11,9,10,17,18,19,20,24,26,27,28,29,41,42,43,44,45,46,47,48,55,59,60,61,62,63,65,67,69,70,72,73,74,76,78,13,15,16,56,57,58,79,80,81}
    lines=read('../term/questions.js').splitlines()
    return '\n'.join(s for s in lines if not (m:=re.match(r'^\s*\[(\d+),',s)) or int(m[1]) in ids)
def question_script():
    return '\n'.join([quick(), read('../term/line-choices.js'),
                       read('../term/angle-choices.js'), read('../term/quick-choices.js'), ''])

def build():
    sys.path.insert(0, str(here.parents[1] / 'subject-review'))
    from competition import competition_page
    script = "const book={id:'math'};\n" + question_script()
    return competition_page('math', '数学', '数学', '综合快答', '判断 · 选择 · 看图题',
                            '<a class="practiceLink" href="math-practice.html">自主刷题 ›</a> '
                            '<a class="practiceLink back" href="review.html">数学复习</a>',
                            script, read('math-config.js'), read('../term/line-choices.css') + read('math.css'))

if __name__=='__main__':
    output=Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[2]/'public'/'duel.html'
    output.write_text(build(),encoding='utf-8')
