"""Compile the offline topic catalogue, exercises and menu. Paths stay relative."""
import csv,json,re
from pathlib import Path
term=Path(__file__).resolve().parent
def read(name):
    return (term/name).read_text(encoding='utf-8-sig')
def js(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def source_catalogue():
    rows=list(csv.DictReader(read('points.csv').splitlines()))
    assert len(rows)==81
    blocks=[]; items=[]
    for line in read('outline.txt').splitlines():
        if not line.strip():continue
        if line.startswith('# '):
            blocks.append(line[2:]);continue
        if line.startswith('@ '):
            pack=line[2:];continue
        num,m,title=line.split(' ',2)
        meta=dict(block=len(blocks)-1,pack=pack,milestones=m.split(','),title=title)
        if num.isdigit():
            i=int(num)
            row=rows[i-1]
            meta.update(key=f'k{i:02}',id=i,unit=row['对应课例'],info=row['知识点'],advanced=row['分级建议'].startswith('B'),name=pack+' · '+title,group='term',index=i)
        else:
            group,index=map(int,num.split('-'))
            meta.update(key=num,group=group,index=index,unit=['连加','连减','连乘','分配律','线与角'][group],name=['连加','连减','连乘','分配律','线与角'][group]+' · '+title,info=title)
        items.append(meta)
    assert len({i['key'] for i in items})==95
    assert {i['id'] for i in items if 'id' in i}==set(range(1,82))
    assert {m for i in items for m in i['milestones']}=={f'{b}-{i+1}' for b,n in enumerate([12,10,5,4],1) for i in range(n)}
    return blocks,items
retired={1,2,3,4,5,6,7,11,13,15,16,32,36,37,38,46,47,48,55,49,50,51,52,53,54,17,18,19,20,21,22,23,24,25,26,27,28}
fast_ids={42,44,45,56,59,60,64,75,78,79,81}
retired.update(fast_ids|{71})
renewed=set([8,9,10,12,14,29,30,39,40,41,43,57,58,61,62,63,65,66,67,68,69,70,72,73,74,76,77,80])
classic_links={'k49':'0-0','k50':'1-0','k51':'2-0','k52':'2-3','k53':'3-0','k54':'3-0'}
def catalogue():
    blocks,items=source_catalogue()
    items=[t for t in items if t.get('id') not in retired]
    for t in items:
        if t.get('id') in renewed:
            t['serial']=t['key'][1:]
            t['key']+='a'
            t['studio']=True
    pos=next(i for i,t in enumerate(items) if t.get('id')==72)
    for n,serial,title,info in [(86,'86','追及问题','画同向箭头，对齐两段路程，用速度差求追及时间。'),(85,'71','相遇问题','画相向箭头，拼接路程，用速度和求相遇时间。')]:
        items.insert(pos,dict(key='k'+serial+('a' if n==85 else ''),id=n,index=n,group='term',block=2,pack='速度与相遇',title=title,name='速度与相遇 · '+title,unit='相遇问题',info=info,advanced=n==86,milestones=['3-4'],serial=serial,studio=True))
    pos=next(i for i,t in enumerate(items) if t['block']==1)
    for n,serial,title,info,ms in [(84,'25','三角板和直尺画平行线','贴边、靠尺、固定、平移，过指定点画平行线。','2-3'),(83,'21','三角板画垂线','用两条直角边过点画垂线，在垂足处标直角。','2-2')]:
        items.insert(pos,dict(key='k'+serial+'a',id=n,index=n,group='term',block=1,pack='垂直与平行',
           title=title,name='垂直与平行 · '+title,unit='线与角',info=info,advanced=False,milestones=[ms],serial=serial))
    items.insert(0,dict(key='k01a',id=82,index=82,group='term',block=0,pack='数位与计数',
        title='大数的分级与读写',name='数位与计数 · 大数的分级与读写',unit='人口普查',
        info='点分级线，读含零的大数，按数级写数。',advanced=False,milestones=['1-2'],serial='01'))
    return blocks,items
def config():
    blocks,items=catalogue()
    old=[t for t in source_catalogue()[1] if t.get('id') in retired|renewed and t.get('id')!=32]
    aliases={**classic_links,**{t['key'][:-1]:t['key'] for t in items if t.get('studio') and t['key'].endswith('a')}}
    return 'const blocks='+js(blocks)+',topics='+js(items)+',retiredTopics='+js(old)+',classicLinks='+js(aliases)+',quickIds='+js(sorted(fast_ids))+';'
def columns():
    return [t for t in catalogue()[1] if t.get('id') in (31,33,34,35)]
def with_columns(app):
    return app.replace('/* MULTIPLICATION */',js(columns()))
def studio_code():
    files=['studio.js','market.js','numeracy.js','figures.js','graphs.js','motion.js']
    return ('\n'.join(read(f) for f in files)).replace('/* MOTION_PAGE */',js(read('motion.html')))
def lesson(large=True):
    shared=['core.js','numbers.js','geometry.js','product.js','space.js','laws.js','solids.js','relations.js','stats.js']
    app='\n'.join(read(n) for n in shared+(['large.js','columns.js','set-square.js'] if large else [])+['run.js'])
    if large:app=app.replace(read('run.js'),studio_code()+'\n'+read('run.js'))
    return read('practice.html').replace('/* STYLE */',read('practice.css')+(read('studio.css') if large else '')+(read('large.css')+read('columns.css')+read('set-square.css') if large else '')).replace('/* APPLICATION */',with_columns(app))
def menu_page():
    from duel.build import quick
    return (read('menu.html').replace('/* CATALOG */',config())
            .replace('/* MILESTONES */',read('milestones.js'))
            .replace('/* CHAPTER STYLE */',read('chapters.css')+read('line-choices.css')+read('home.css'))
            .replace('/* HOME */',read('home.js'))
            .replace('/* CHAPTERS */',quick()+'\n'+read('line-choices.js')+'\n'+read('angle-choices.js')+'\n'+read('quick-choices.js')+'\n'+read('chapters.js')))

def render(public):
    blocks,items=catalogue()
    page=lesson()
    standard=lesson(False)
    folder=public/'revision'
    folder.mkdir(exist_ok=True)
    for t in items:
        if 'id' in t:
            if t['id'] in (33,34,35):continue
            if t['id']==31:
                data="("+js(columns())+".find(t=>'#'+t.key===location.hash)||"+js(t)+")"
                out=page.replace('/* TOPIC */',data).replace('/* LABEL */','乘法与竖式')
            else:
                out=(page if t.get('studio') or t['id'] in (82,83,84) else standard).replace('/* TOPIC */',js(t)).replace('/* LABEL */',t['title'])
            (folder/(t['key']+'.html')).write_text(out,encoding='utf-8')
    # Keep older bookmarks working without duplicating the four exercises.
    for old in (32,33,34,35):
        to='k31.html#k'+str(31 if old==32 else old)
        (folder/f'k{old}.html').write_text(f'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">乘法与竖式</a>',encoding='utf-8')
    for old in (13,15,16):
        to='../duel.html#pool=9&from=k14'
        (folder/f'k{old}.html').write_text(f'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">B 类 · 编码快答</a>',encoding='utf-8')
    for old in (36,37,38):
        to='../review.html#k39'
        (folder/f'k{old}.html').write_text(f'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">返回估算与计算器</a>',encoding='utf-8')
    for old in (46,47,48,55):
        to=f'../duel.html#pool={old}&from=unit5'
        (folder/f'k{old}.html').write_text(f'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">B 类 · 运算顺序与辨析</a>',encoding='utf-8')
    for old,key in classic_links.items():
        to='../review.html#'+key
        (folder/(old+'.html')).write_text(f'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">简便运算</a>',encoding='utf-8')
    for old in range(17,29):
        to=(f'../duel.html#pool={old}&from=unit2' if old in (17,18,19,23,26,27,28) else 'k25a.html' if old in (24,25) else 'k21a.html')
        (folder/f'k{old}.html').write_text(f'<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">线与角</a>',encoding='utf-8')
    for old in sorted(fast_ids|renewed|{71}):
        key=f'k{old:02}'
        to=f'../duel.html#pool={old}' if old in fast_ids else key+'a.html'
        (folder/(key+'.html')).write_text(f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><a href="{to}">进入复习</a>',encoding='utf-8')
    menu=menu_page()
    (public/'review.html').write_text(menu,encoding='utf-8')
    return page.replace('/* TOPIC */','null').replace('/* LABEL */','分项练习')

def make_exam(public):
    shell=read('practice.html').replace('/* STYLE */',read('practice.css')+read('exam.css')+read('studio.css')+read('large.css')+read('columns.css')+read('set-square.css')).replace('/* LABEL */','独立过关')
    shared=['core.js','numbers.js','geometry.js','product.js','space.js','laws.js','solids.js','relations.js','stats.js','large.js','columns.js','set-square.js','examBank.js','exam.js']
    app='\n'.join(read(n) for n in shared).replace(read('exam.js'),studio_code()+'\n'+read('exam.js'))
    shell=shell.replace('/* APPLICATION */',with_columns(app)).replace('../review.html','review.html').replace('../coach.html','coach.html')
    data=config()+"const standalone=topics.find(t=>t.key===location.hash.slice(1))||topics[0];"
    (public/'exam.html').write_text(shell.replace('const standalone=/* TOPIC */;',data),encoding='utf-8')
    return shell.replace('/* TOPIC */','null')
