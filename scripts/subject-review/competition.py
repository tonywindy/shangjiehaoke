"""Assemble the shared offline competition shell for all three books."""
import base64
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
DUEL = HERE.parent / 'math-coach' / 'duel'


def read(path):
    return path.read_text(encoding='utf-8-sig')


def competition_page(key, subject, short, edition, summary, link, script, config, css=''):
    arena = read(DUEL / 'arena.svg')
    preview = re.sub(r'(id="|href="#|url\(#)([\w-]+)', r'\1intro-\2', arena)
    preview = preview.replace('0 0 1440 310', '300 0 840 310', 2)
    setup = read(HERE / 'setup.html').replace('<!-- PREVIEW -->', preview)
    for name, value in dict(key=key, subject=subject, edition=edition, summary=summary, link=link).items():
        setup = setup.replace('{{'+name+'}}', str(value))
    template = read(DUEL / 'duel.html')
    page = template[:template.index('<form')] + setup + template[template.index('</form>')+7:]
    page = re.sub(r'<title>.*?</title>', f'<title>四上{subject} · 知识挑战赛</title>', page)
    page = page.replace('<header>', read(HERE / 'race.html')+read(HERE / 'battle.html')+'\n<header>')
    page = page.replace('<button id="sound"', '<button id="music" title="背景音乐" aria-label="背景音乐">♫</button><button id="sound"')
    music = base64.b64encode((HERE / 'sprint.mp3').read_bytes()).decode()
    effects = {name: base64.b64encode((HERE / 'effects' / (name+'.mp3')).read_bytes()).decode()
               for name in ('launch', 'hit', 'power', 'shield', 'block')}
    script += 'const fxAssets=' + json.dumps(effects) + ';\n' + read(HERE / 'effects.js') + '\n'
    script += "const soundtrack='" + music + "';\n" + read(HERE / 'battle.js') + '\n' + read(HERE / 'race.js') + '\n'
    page = page.replace('<html lang="zh-CN">', f'<html lang="zh-CN" data-book="{key}">')
    page = page.replace('数学拔河赛', short+'拔河赛')
    if key != 'math':
        page = page.replace('review.html', '#').replace('返回复习菜单', '重新选课')
    page = page.replace('按班级和学号在本机保存，每人最近 30 轮。不计入掌握表。','本机按学号或队名保存最近 30 轮记录。')
    page = page.replace('快答记录', '答题记录')
    page = page.replace('/* CSS */', read(DUEL / 'duel.css') + read(DUEL / 'entry.css') + read(HERE / 'subject.css') + read(HERE / 'race.css') + read(HERE / 'battle.css') + css)
    page = page.replace('<!-- STADIUM -->', arena).replace('/* QUESTIONS */', script + config + '\n' + read(HERE / 'selection.js'))
    page = page.replace('/* APP */', read(DUEL / 'duel.js'))
    return page
