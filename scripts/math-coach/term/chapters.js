// Each group links to existing drills. A question can also revisit a concept in a hands-on task.
const chapters=[
 ['认识更大的数',1,12,'数位、读零、改写与近似数',[
  ['分级读写','点分级线，按级读写','level',82],
  ['比较大小','找不同的数位，排顺序','＜',8],
  ['改写和近似数','找准数位，标出取值范围','≈',9,10,12]]],
 ['线与角',17,30,'端点与延伸、平行与垂直、角的大小',[
  ['量角与画角','找零刻度，选圈读数','angle','4-0','4-1',29],
  ['画垂线与平行线','转动三角板，沿尺边过点画线','⊥ ∥',[83,'画垂线'],[84,'画平行线']],
  ['认识角','用一副三角板拼出指定的角','∠',30]]],
 ['整数乘法（二）',31,40,'末尾的零、竖式对位、判断积与两步乘法',[
  ['乘法与竖式','先对位，再逐位乘、写进位','×',31,33,34,35],
  ['估算与应用','判断积是否合理，找出两步乘法需要的条件','≈',39,40]]],
 ['我们生活的空间（二）',41,45,'视线、盲区、观察方向',[
  ['画出视线','经过遮挡物边缘画线','sight',41,43]]],
 ['运算律',46,55,'运算顺序、连减、结合律与分配律',[
  ['连加与连减','配尾数，凑整十或整百','＋ −','0-0','1-0','1-1','1-2'],
  ['连乘与拆数','找搭档，自己填运算符','×','2-0','2-1','2-2','2-3'],
  ['乘法分配律','拖动整组，留意中间符号','(　)','3-0','3-1','3-2','3-3']]],
 ['图形的奥秘',59,64,'切面的形状与大小、分层、翻滚周期',[

  ['搭建与计数','按层放方块，找隐藏的块','cube',61,62],
  ['翻滚正方体','翻一翻，找重复的规律','↻',63]]],
 ['运用数量关系解决问题',65,72,'总量与分量、单价、速度、相遇',[
  ['总量与路线图','摆出两部分，找出总量','•─•',65,66],
  ['购物与行程','摆出数量关系，自己列式','× ÷',67,68,69,70],
  ['相遇和追及','辨方向，拼出两段路程','→←',85,86,72]]],
 ['数据的表示和分析（一）',73,78,'分类标准、分段边界、每格数量、读图',[
  ['分类与分段','把数据放进对应的组','▦',73,76],
  ['画统计图','看每格表示几，画出直条','bars',74,77]]],
 ['编码',13,16,'数量与编号、编码位数、编号规则',[
  ['看懂身份证号','找出生日期，判断第 17 位的含义','01',[14,'身份证号练习']]]],
 ['数图形的学问',56,58,'端点、线段、单程与往返',[
  ['单程和往返','换方向，数车票','•─•',58],
  ['数线段','按起点依次数，不重不漏','A B',57]]],
 ['导航给的时间准吗',79,81,'预计与实测、时间单位、影响用时的因素',[

  ['模拟与计时','数圈数，换算分和秒','clock',80]]]
];
const getTopic=id=>topics.find(t=>typeof id==='number'?t.id===id:t.key===id);
const chapterOf=t=>[85,86].includes(t.id)?6:[83,84].includes(t.id)?1:t.id===82?0:t.id?chapters.findIndex(([,a,b])=>t.id>=a&&t.id<=b):t.group===4?1:4;
const motifs={
 level:'<rect x="3" y="18" width="31" height="36" rx="6" fill="currentColor"/><rect x="38" y="18" width="31" height="36" rx="6" fill="#ffcc64"/><text fill="white" x="6" y="44" font-size="24">万</text><text fill="#794509" x="41" y="44" font-size="24">个</text>',
 carry:'<path d="M20 59V12M52 59V12" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="51" r="8" fill="#f6a332"/>'+Array.from({length:5},(_,i)=>'<rect x="40" y="'+(11+10*i)+'" width="24" height="8" rx="4" fill="currentColor"/>').join(''),
 angle:icon[1],bars:icon[3],
 dots:Array.from({length:20},(_,i)=>`<circle cx="${12+i%5*12}" cy="${18+Math.floor(i/5)*12}" r="4.5" fill="${i%5<3?'currentColor':'#f59a32'}"/>`).join(''),
 sight:'<path d="M7 14 63 58H7Z" fill="#95dfd6"/><path d="M7 14 63 58" stroke="currentColor" stroke-width="4"/><circle cx="7" cy="14" r="5" fill="currentColor"/><path d="M35 36V58" stroke="#e6821f" stroke-width="7"/>',
 cube:'<path d="M36 6 63 19V52L36 66 9 52V19Z" fill="#a7e6da"/><path d="M36 33 63 19V52L36 66Z" fill="#58bcac"/><path d="M36 6 63 19V52L36 66 9 52V19ZM9 19 36 33 63 19M36 33V66" fill="none" stroke="currentColor" stroke-width="3"/>',
 clock:'<circle cx="36" cy="37" r="26" fill="white" stroke="currentColor" stroke-width="5"/><path d="M36 18V37L50 45" fill="none" stroke="#ed8319" stroke-width="5"/>'
};
let unit=0,independent=false;
const unitName=i=>i<8?'第'+'一二三四五六七八'[i]+'单元':i===9?'数学好玩':'综合实践';
const segment=(names,active)=>names.map((name,i)=>`<button aria-pressed="${active===i}" data-mode="${i}">${name}</button>`).join('');
const find=$('#query');
function view(ch){
 $('#chapters').hidden=$('#view').hidden=!ch;
 $('#library').hidden=ch;
}
function setDuel(pool,back){
 const link=$('#duel');
 link.href='duel.html#pool=12&from='+back;
 link.title='单人训练或双人 PK';
}
function showChapter(i){
 setDuel(i+1,'unit'+(i+1));
 unit=i;
 find.value='';
 view(true);
 history.replaceState(null,'','#unit'+(i+1));
 const [name,,,desc,groups]=chapters[i],items=topics.filter(t=>chapterOf(t)===i);
 $('#frame').style=shade(items[0].block);
 $('#chapterNav').innerHTML=chapters.map(([name],j)=>
  (j===8?'<p>综合实践 · 数学好玩</p>':'')+`<button data-unit="${j}" aria-pressed="${i===j}"><span>${j<8?'0'+(j+1):'◆'}</span>${name.replace(/（.+）/,'')}</button>`).join('');
 $('#unitTitle').innerHTML=`<h2><small>${unitName(i)}</small>${name}</h2>
 <div class="segment" id="method">${segment(['分步练习','独立过关'],Number(independent))}</div>`;
 $('#hands').innerHTML=groups.map(([title,intro,mark,...lessons])=>`<div class="activity"><div class="symbol">${motifs[mark]?`<svg viewBox="0 0 72 72">${motifs[mark]}</svg>`:mark}</div><div><h3>${title}</h3><small>${independent?'无提示 · 独立作答':intro}</small></div><div class="links">${lessons.map(ref=>{
  const [id,label]=Array.isArray(ref)?ref:[ref],t=getTopic(id);
  return `<a href="${independent?'exam.html#'+t.key:path(t)}">${label||t.title}</a>`
 }).join('')}</div></div>`).join('');
 $('#quick').innerHTML=`<div><h3>概念快练 <small>判断 · 选择</small></h3><p>${desc}</p></div><div class="quickButtons"><button>开始快练　${bank[i].length} 题 ›</button><a class="duelLink" href="${i===1?'duel.html#pool=100&from=unit2':i===4?'duel.html#pool=5&from=unit5':i===8?'duel.html#pool=9&from=unit9':'duel.html#pool='+(i+1)+'&from=unit'+(i+1)}">${i===1?'B 类 · 线与距离':i===4?'B 类 · 运算顺序与辨析':i===8?'B 类 · 编码快答 / PK':'本单元快答 / PK'}</a></div>`;
 if(i===1)$('#quick .quickButtons').insertAdjacentHTML('beforeend','<a class="duelLink" href="duel.html#pool=101&from=unit2">B 类 · 认识角</a>');
 if(i===6&&!independent)$('#hands').insertAdjacentHTML('afterbegin',modelCard());
 $('#all').open=false;
 $('#all summary').textContent='本章全部练习（'+items.length+' 项） · 双人练习'+(mediaIndex?'与视频':'');
 $('#all .shelf').innerHTML=renderCards(items);
 $('#method').onclick=e=>{let btn=e.target.closest('button');if(btn){independent=btn.dataset.mode==='1';showChapter(unit)}};
 $('#quick button').onclick=()=>{startRound(bank[i]);$('#quiz').showModal()};
}
$('#chapterNav').onclick=e=>{const btn=e.target.closest('button');if(btn)showChapter(+btn.dataset.unit)};
$('#chapTab').onclick=e=>{
 e.preventDefault();
 const current=topics.find(t=>t.pack===pack);
 showChapter(chapterOf(current));
 window.scrollTo(0,0)
};
$('#blockTab').onclick=()=>{view(false);select(block,pack);window.scrollTo(0,0)};
find.oninput=render;

// Quick checks belong to the classroom only. Personal assessment stays in exam.html.
function shuffled(a){
 const r=a.slice();
 for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}
 return r;
}
const quiz=$('#quiz'),round=$('#round');
$('#quit').onclick=()=>quiz.close();
function startRound(pool,original=null,whole=pool,name=chapters[unit][0]){
 const deck=shuffled(pool),missed=[];
 let n=0;
 $('#quizName').textContent=name+' · '+(original?'错题重练':'概念快练');
 function show(){
  quiz.scrollTop=0;
  const q=deck[n], [id,statement,key,why,...rest]=q,tf=typeof key==='boolean';
  const options=tf?['对','错']:shuffled([key,...rest]),answer=tf?(key?'对':'错'):key;
  round.innerHTML=`<div class="line"><span>${tf?'判断对错':'选一选'}　${n+1} / ${deck.length}</span><small>课堂快练，不计入个人过关</small></div>
  <div class="ticks">${deck.map((x,j)=>`<i class="${j<n?missed.includes(x)?'miss':'ok':j===n?'current':''}"></i>`).join('')}</div>
  <h2>${linePrompt(statement)}</h2>${linePictures.get(statement)?.art?'<div class="quizDrawing">'+linePictures.get(statement).art+'</div>':''}<div class="answers">${options.map((opt,j)=>`<button>${tf?(j?'×　':'✓　'):''}${pictureChoice(statement,opt)||opt}</button>`).join('')}</div>
  <div class="feedback" aria-live="polite"></div>`;
  const buttons=Array.from(round.querySelectorAll('.answers button'));
  buttons.forEach((button,j)=>button.onclick=()=>{
   if(button.disabled)return;
   const ok=options[j]===answer;
   if(!ok)missed.push(q);
   buttons.forEach((b,k)=>{b.disabled=true;if(options[k]===answer)b.className='right';else if(k===j)b.className='wrong'});
   round.querySelector('.current').className=ok?'ok':'miss';
   round.querySelector('.feedback').innerHTML=`<div><b class="${ok?'yes':'no'}">${ok?'答对了':'应选“'+answer+'”'}　</b>${why}</div><button id="advance">${n===deck.length-1?'看结果':'下一题　→'}</button>`;
   $('#advance').onclick=()=>++n<deck.length?show():finish();
  });
 }
 function finish(){
  quiz.scrollTop=0;
  const score=original||[deck.length-missed.length,deck.length];
  const repeat=[...new Set(missed.map(q=>[1,6,7].includes(q[0])?82:q[0]))].map(getTopic).filter(Boolean);
  round.innerHTML=`<div class="result"><h2>首轮答对 ${score[0]} / ${score[1]} 题</h2>
   <p>${missed.length?'还有 '+missed.length+' 道值得再练。':original?'错题都订正了！':'本轮全对！'} 课堂快练不计入个人过关。</p>
   <div class="row">${missed.length?'<button id="retry">只练错题</button>':''}<button id="again">再来一轮</button><button id="done">返回</button></div></div>
   ${repeat.length?'<h3>相关分步练习</h3>'+repeat.map(t=>`<a href="${path(t)}">${t.title} ›</a>`).join(' '):''}`;
  if(missed.length)$('#retry').onclick=()=>startRound(missed,score,whole,name);
  $('#again').onclick=()=>startRound(whole,null,whole,name);
  $('#done').onclick=()=>quiz.close();
 }
 show();
}
// Keep older topic bookmarks working and return to the active chapter after practice.
function route(){
 const mode=location.hash.match(/^#([AB])([0-3])$/);
 if(mode){select(+mode[2],null,mode[1]);return}
 if(!location.hash){select(0);return}
 if(quickIds.includes(+location.hash.slice(2))&&location.hash.startsWith('#k')){location.replace('duel.html#pool='+location.hash.slice(2));return}
 const lines=location.hash.match(/^#k(17|18|19|23|26|27|28)$/);
 if(lines){location.replace('duel.html#pool='+lines[1]+'&from=unit2');return}
 const legacy=location.hash.match(/^#k(46|47|48|55)$/);
 if(legacy){location.replace('duel.html#pool='+legacy[1]+'&from=unit5');return}
 const hash=location.hash.slice(1),t=getTopic((/^k2[01245]$/.test(hash)?(+hash.slice(1)>23?'k25a':'k21a'):classicLinks[hash])||hash)||(/^k3[678]$/.test(hash)?getTopic(39):hash==='k32'?getTopic(31):['k13','k15','k16'].includes(hash)?getTopic(14):null)||(retiredTopics.some(x=>x.key===hash)?getTopic(82):null);
 if(!t&&!/^unit(?:[1-9]|10|11)$/.test(hash)){view(false);render();return}
 let back='';
 try{back=sessionStorage.getItem('math-review-last-link')||''}catch{}
 if(t&&!back.startsWith(hash+'/')){unit=chapterOf(t);view(false);select(t.block,t.pack);return}
 independent=t?back===hash+'/exam':false;
 const j=/^unit\d+$/.test(hash)?Number(hash.slice(4))-1:0;
 showChapter(t?chapterOf(t):chapters[j]?j:0);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a)return;
 const href=a.getAttribute('href');
 const t=topics.find(t=>href===path(t)||href==='exam.html#'+t.key);
 try{sessionStorage.setItem('math-review-last-link',!$('#chapters').hidden&&t?t.key+(href.startsWith('exam.html#')?'/exam':'/guided'):'')}catch{}
});
function runPlaceQuiz(){
 const pool=bank[0].filter(([id])=>[1,2,3,4,5,11].includes(id));
 startRound(pool,null,pool,'数位与计数');
 quiz.showModal();
}
$('#packQuiz').onclick=runPlaceQuiz;
$('#details').onclick=e=>{if(e.target.closest('[data-quick]')){$('#milestones').close();runPlaceQuiz()}};
window.addEventListener('hashchange',route);
route();
