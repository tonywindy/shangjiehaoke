// One set of strokes for the workspace rail and classroom tools.
const paths = {
 plus:'M5 12h14M12 5v14',
 class: 'M3 10 12 3l9 7v10H3Zm6 10v-6h6v6M12 8v2',
 today: 'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 tasks: 'M20 11v8q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h10M8 11l4 4 9-12',
 'v07/': 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
 'review-export': 'M4 3v17h17M8 15v-4m5 4V6m5 9V9',
 profile: 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21v-2a8 6 0 0 1 16 0v2Z',
 search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
 daily:'M3 4h7v7H3zm11 0h7v7h-7zM3 15h7v5H3zm11 0h7v5h-7z',
 praise:'M12 2l3 6.4 7 1-5 5 1.2 7-6.2-3.5-6.2 3.5 1.2-7-5-5 7-1Z',
 mark:'M3 19h18M4 15l1-4L15 1l4 4L9 15Zm9-12 4 4',
 support:'M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3A5.5 5.5 0 0 1 22 8c0 6-8 11-10 13Z',
 arrange:'M3 7h18l-5-5M21 17H3l5 5',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 flip:'M4 10a8 8 0 0 1 14-4l3 4m0-6v6h-6m5 4a8 8 0 0 1-14 4l-3-4m0 6v-6h6',
 more:'M5 12h.1m7 0h.1m7 0h.1',
 undo:'M9 4 3 10l6 6m-5-6h10a6 6 0 0 1 6 6v3',
 clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v6l4 2',
};
export function icon(name, size=18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${name==='more'?4:1.8}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
}

export function mountRail(side, address, root) {
  side.classList.add('studio-rail');
  const items = {class:'班级教室', today:'今日', tasks:'任务', 'v07/':'学情', 'review-export':'回顾与导出', profile:'我的'};
  side.innerHTML = `<a class="studio-logo" href="${new URL('../', root)}" title="返回上节好课">
    <svg viewBox="0 0 40 40" width="36" height="36" fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="13" fill="#15785e"/><path d="M7 13q7-2 12 3v15q-5-5-12-4Zm26 0q-7-2-12 3v15q5-5 12-4Z" fill="white"/>
    <path d="M20 12Q20 5 28 6q0 6-8 6" fill="#ffda7a"/></svg><b>上节好课</b></a>
    <button class="rail-search" data-kopen aria-label="搜索">${icon('search',16)}<span>搜索</span><kbd>${/Mac/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
    <nav aria-label="教师工作台">${Object.entries(items).map(([key,name])=>`<a class="rail-item" title="${name}" href="${address(key)}">${icon(key,20)}<span>${name}</span></a>`).join('')}</nav>
    <div class="rail-foot"><i></i>个人工作台</div>`;
}

// The sheet uses the same navigation and classroom commands as the full workspace.
export function mountPocketMenu(side, run) {
  const items = [
    ['note','mark','随手记'], ['task','tasks','新任务'], ['lookup','search','全局搜索'],
    ['praise','praise','课堂点评'], ['mark','v07/','学情打点'], ['homework','tasks','查作业'],
    ['support','support','补差'], ['arrange','arrange','排座'], ['history','clock','作业记录'],
  ];
  const launch = document.createElement('button');
  launch.className = 'pocket-add';
  launch.setAttribute('aria-label','快捷操作');
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML = icon('plus',26);
  side.querySelector('nav').children[1].after(launch);
  const sheet = document.createElement('dialog');
  sheet.className = 'pocket-menu';
  sheet.setAttribute('aria-labelledby','quickTitle');
  const button = ([action, symbol, name]) =>
    `<button type="button" data-quick="${action}">${icon(symbol,22)}${name}</button>`;
  sheet.innerHTML = `<div class="pocket-body">
    <header><strong id="quickTitle">快捷操作</strong><button aria-label="关闭快捷操作" data-quick="close">×</button></header>
    <section>${items.map(button).join('')}</section>
    <footer>${button(['review-export','review-export','回顾与导出'])}${button(['profile','profile','我的设置'])}</footer>
  </div>`;
  side.parentElement.append(sheet);
  const close = () => sheet.close();
  launch.onclick = () => sheet.showModal();
  sheet.onclick = event => {
    const action = event.target.closest('[data-quick]')?.dataset.quick;
    if (!action && event.target !== sheet) return;
    close();
    if (action && action !== 'close') run(action);
  };
  window.matchMedia('(max-width:720px)').addEventListener('change', close);
  window.addEventListener('popstate', close);
  const viewport=window.visualViewport;
  if(viewport){
    // Some mobile keyboards resize only the visual viewport.
    const syncKeyboard=()=>{
      const diff=innerHeight-viewport.height-viewport.offsetTop;
      const offset=viewport.scale===1 && diff>100 ? Math.round(diff) : 0;
      document.documentElement.style.setProperty('--keyboard-inset',offset+'px');
      side.parentElement.classList.toggle('with-keyboard',offset>0);
    };
    viewport.addEventListener('resize',syncKeyboard);
    viewport.addEventListener('scroll',syncKeyboard);
    syncKeyboard();
  }
  return launch;
}

// Drafts stay inside the current document and database context.
const sessions = new WeakMap();
export function draftFor(db, classId, key) {
  let drafts = sessions.get(db);
  if (!drafts) sessions.set(db, drafts = new Map());
  const id = JSON.stringify([classId, key]);
  if (!drafts.has(id)) drafts.set(id, {});
  return drafts.get(id);
}
export function keepInput(view, draft, field, category, extras) {
  if (draft.text) {
    field.value = draft.text;
    if (category) category.value = draft.category;
    field.setSelectionRange(draft.start, draft.end);
    field.dispatchEvent(new Event('input', {bubbles:true}));
    extras?.restore(draft.extra);
    field.placeholder = '草稿已保留';
    field.title = '草稿已保留';
  }
  view.signal.addEventListener('abort', () => Object.assign(draft, {
    text:field.value, category:category?.value, start:field.selectionStart, end:field.selectionEnd, extra:extras?.save(),
  }), {once:true});
}

export function mentions(text, students) {
  const roster = students.map(s=>({student:s, name:s.name.replace(/\s/g,'')})).filter(s=>s.name)
    .sort((a,b)=>b.name.length-a.name.length);
  const matches = new Set();
  const body = text.replace(/@/g, (token, offset) => {
    const match = roster.find(s=>text.startsWith(s.name,offset+1));
    if (!match || roster.filter(s=>s.name===match.name).length!==1) return token;
    matches.add(match.student);
    return '';
  });
  return {body, related:[...matches]};
}
