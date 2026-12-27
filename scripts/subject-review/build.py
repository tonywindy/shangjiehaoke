"""Build the classroom games and a standalone two-subject practice book."""
import json
import re
import subprocess
import sys
from pathlib import Path
from competition import competition_page, read, DUEL

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parents[1] / 'public'


def write_page(name, page):
    # These fragments share globals. Check the complete script as the browser sees it.
    for script in re.findall(r'<script>(.*?)</script>', page, re.S):
        subprocess.run(['node', '--check', '-'], input=script.encode('utf-8'), check=True)
    (PUBLIC / 'grade4-review' / name).write_text(page, encoding='utf-8', newline='\n')


def parse(key):
    # One line per question. +/- marks a statement, otherwise the first option is correct.
    units, seen = [], set()
    for line in read(HERE / (key + '.txt')).splitlines():
        if line.startswith('# '):
            lessons = []
            units.append(dict(title=line[2:], lessons=lessons))
        elif line.startswith('## '):
            questions = []
            number = len(lessons) + 1
            if key == 'ethics':
                number += sum(len(u['lessons']) for u in units[:-1])
            lessons.append(dict(title=line[3:], number=number, questions=questions))
        elif line:
            stem, *options, reason = line.split('|')
            if stem.startswith(('+', '-')):
                assert not options, line
                answer, stem = stem[0] == '+', stem[1:]
            else:
                assert len(options) == len(set(options)) == 3 and all(options), line
                answer = options.pop(0)
            assert stem and reason and stem not in seen, line
            seen.add(stem)
            questions.append([len(units)*100 + number, stem, answer, reason, *options])
    for unit in units:
        for lesson in unit['lessons']:
            items = lesson['questions']
            assert len(items) == 8 and {type(q[2]) for q in items} == {str, bool}, lesson['title']
    return units, len(seen)


def cover(key, subject, arena):
    color = '#174bb7' if key == 'ethics' else '#00695f'
    field = arena.replace('0 0 1440 310', '240 0 960 310').replace('<svg class=', '<svg y="290" width="960" height="310" class=')
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
<title>四上{subject} · 知识挑战赛</title>
<style>.blue{{--kit:#2572ff}}.red{{--kit:#ff6b28}}</style>
<rect width="960" height="600" fill="{color}"/>
<g font-family="Microsoft YaHei,sans-serif" font-weight="bold" text-anchor="middle">
<text x="480" y="113" font-size="76" fill="white">四上{subject}</text>
<text x="480" y="234" font-size="100" fill="#ffe477">知识挑战赛</text>
</g>
{field}
</svg>"""
    (PUBLIC / 'works-covers' / f'grade4-{key}.svg').write_text(svg, encoding='utf-8')


def build(key, subject, short, edition):
    units, count = parse(key)
    data = dict(id=key, short=short, units=units)
    script = 'const book=' + json.dumps(data, ensure_ascii=False, indent=None) + ';\n'
    arena = read(DUEL / 'arena.svg')
    cover(key, subject, arena)
    summary = f"{len(units)} 个单元　·　{sum(len(u['lessons']) for u in units)} 课　·　{count} 题"
    link = f'<a class="practiceLink" href="practice.html#{key}">自主刷题　›</a>'
    page = competition_page(key, subject, short, edition, summary, link, script, read(HERE / 'subject.js'))
    write_page(key + '.html', page)
    print(key, count)
    return dict(title=subject, edition=edition, units=units)


def practice(books):
    art = read(HERE / 'reading.svg')
    page = read(HERE / 'practice.html').replace('/* STYLE */', read(HERE / 'practice.css'))
    page = page.replace('<!-- ART -->', art).replace('/* BOOKS */', json.dumps(books, ensure_ascii=False))
    page = page.replace('/* APP */', read(HERE / 'practice.js'))
    write_page('practice.html', page)
    cover_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600">
    <rect width="960" height="600" fill="#d9f6ed"/>
    <text x="480" y="112" fill="#154f4e" font-family="Microsoft YaHei,sans-serif" font-weight="bold" font-size="77" text-anchor="middle">道法 · 科学自主练习</text>
    <g transform="translate(-67 115) scale(2.08)">{art.replace('<svg ', '<svg width="480" height="235" ', 1)}</g>
    </svg>"""
    (PUBLIC / 'works-covers/grade4-practice.svg').write_text(cover_svg, encoding='utf-8')

    sys.path.insert(0, str(DUEL.parent))
    from duel.build import question_script
    math = read(HERE / 'practice.html').replace('四上道法与科学', '四上数学')
    math = re.sub(r'<nav .*?</nav>', '<nav aria-label="数学复习"><a href="index.html">数学复习</a><a href="duel.html">双人 PK</a></nav>', math)
    math = math.replace('/* STYLE */', read(HERE / 'practice.css') + read(HERE / 'math.css'))
    math = math.replace('<!-- ART -->', art).replace('/* EXTRA */', question_script() + read(HERE / 'math.js'))
    math = math.replace('/* BOOKS */', '{math:mathBook}').replace('/* APP */', read(HERE / 'practice.js'))
    write_page('math-practice.html', math)
    cover_svg = cover_svg.replace('道法 · 科学自主练习', '四上数学自主练习').replace('#d9f6ed', '#e7e4ff').replace('#154f4e', '#423579')
    (PUBLIC / 'works-covers/grade4-math-practice.svg').write_text(cover_svg, encoding='utf-8')


if __name__ == '__main__':
    practice(dict(ethics=build('ethics', '道德与法治', '道法', '人教版'),
                  science=build('science', '科学', '科学', '教科版')))
