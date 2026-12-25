"""Produce a portable, Chinese-named classroom in a staging directory after build.py."""
from pathlib import Path
from term.compile_term import catalogue
import sys, re

pages={'models':'四种模型混合练习','lianjia':'连加巧算','lianjian':'连减巧算','liancheng':'连乘巧算','fenpeilv':'乘法分配律',
       'protractor':'读量角器','exam':'独立过关','coach':'双人辅导','review':'四大板块复习进度','duel':'数学拔河赛_双人PK','draw-angle':'用量角器画角'}
public=Path(__file__).resolve().parents[2]/'public'

def stage(out,media=None):
    out.mkdir(exist_ok=True,parents=True)
    books=out/'分项练习'
    books.mkdir(exist_ok=True)
    for stem,title in pages.items():
        html=(public/(stem+'.html')).read_text(encoding='utf-8-sig')
        for a,b in pages.items():
            html=html.replace(a+'.html',b+'.html')
        if stem in ('review','exam','coach'):
            old="'revision/'+t.key+'.html'"
            if stem=='review':assert old in html
            html=html.replace('revision/k31.html','分项练习/31_乘法与竖式.html')
            html=html.replace(old,"'分项练习/'+(t.serial||t.key.slice(1))+'_'+t.title+'.html'")
        if stem=='review' and media:
            html=html.replace("/* MEDIA */''","'简便运算宣传素材/07_逐项宣传视频/视频目录.html'")
        (out/(title+'.html')).write_text(html,encoding='utf-8')
    _,items=catalogue()
    for t in items:
        if 'id' not in t or t['id'] in (33,34,35):continue
        html=(public/'revision'/(t['key']+'.html')).read_text(encoding='utf-8-sig')
        for part in ('coach','review','exam'):
            html=html.replace('../'+part+'.html','../'+pages[part]+'.html')
        html=html.replace("location.href=to+'.html#v'+num","location.href=(which?'86_追及问题':'71_相遇问题')+'.html#v'+num")
        name='31_乘法与竖式.html' if t['id']==31 else t.get('serial',t['key'][1:])+'_'+t['title']+'.html'
        assert not re.search(r'[\\/:*?"<>|]',name)
        (books/name).write_text(html,encoding='utf-8')
    assert len(list(books.glob('*.html')))==sum('id' in t for t in items)-3

if __name__=='__main__':
    stage(Path(sys.argv[1]),'--media' in sys.argv)
