const $=s=>document.querySelector(s), main=$('main');
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const storeKey='grade4.practice.v1.';
function load(key,fallback){
 try{return JSON.parse(localStorage.getItem(storeKey+key))??fallback}
 catch{return fallback}
}
function save(key,value){
 try{localStorage.setItem(storeKey+key,JSON.stringify(value))}
 catch{$('#warning').hidden=false}
}
const names=load('names',['我']);
let user=load('active',0),subject,book,questions,lessons,data,round,scope,viewIndex;
const phone=matchMedia('(max-width:680px), (max-height:500px) and (max-width:960px)');
const titleForUnit=i=>i<8?'第'+'一二三四五六七八'[i]+'单元':'专题'+'一二三'[i-8];
const stem=q=>book.stem?.(q[1])??q[1];
function diagram(q){
 const art=book.diagram?.(q[1]);
 return art?'<figure class="drawing">'+art+'</figure>':''
}
const correct=q=>typeof q[2]==='boolean'?(q[2]?'对':'错'):q[2];
function shuffle(list){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function page(html,view='home',keepScroll=false){
 const y=keepScroll?window.scrollY:0;
 if(phone.matches&&view!=='home'&&!history.state?.practice){
  try{history.pushState({practice:true},'')}catch{/* Some file viewers disallow history changes. */}
 }
 document.body.dataset.view=view;
 main.innerHTML=html;
 main.focus({preventScroll:true});window.scrollTo(0,y)
}
function commit(){
 save(subject+'.'+user,data)
}
function changeBook(){
 subject=books.math?'math':location.hash==='#science'?'science':location.hash==='#ethics'?'ethics':load('subject','ethics');
 book=books[subject];
 if(!books.math)save('subject',subject);
 lessons=[];questions={};
 for(const [i,u] of book.units.entries()){
  u.ids=[];
  for(const l of u.lessons){
   l.unit=i;l.key='lesson'+lessons.length;
   l.ids=l.questions.map((q,j)=>{
    const id=q[0]+'-'+j;
    questions[id]={q,l};
    return id
   });
   lessons.push(l);u.ids.push(...l.ids)
  }
 }
 data=load(subject+'.'+user,{unit:0,answers:{},stars:[],sessions:{},last:null});
 document.body.dataset.subject=subject;
 document.querySelectorAll('[data-sub]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sub===subject));
 $('#profile span').textContent=names[user];
 document.body.classList.toggle('large',load('large.'+user,false));
 home()
}
function stats(ids){
 const done=ids.filter(id=>data.answers[id]).length;
 const good=ids.filter(id=>data.answers[id]?.ok).length;
 return {done,good,count:ids.length}
}
const allIds=()=>Object.keys(questions);
const wrongIds=()=>allIds().filter(id=>data.answers[id]?.ok===false);
function button(action,text,cls=''){
 return '<button class="'+cls+'" data-do="'+action+'">'+text+'</button>'
}
function meter(n,total){
 return '<span class="meter"><i style="width:'+Math.round(n/total*100)+'%"></i></span>'
}
function home(){
 round=null;
 const ids=allIds(),{done,good}=stats(ids),miss=wrongIds();
 const last=data.sessions[data.last]?data.last:Object.keys(data.sessions).at(-1);
 const pending=data.sessions[last];
 const fresh=lessons.find(l=>l.ids.some(id=>!data.answers[id]));
 const recommend=pending?last:fresh?fresh.key:miss.length?'wrong':'mixed';
 const title=pending?pending.title:fresh?fresh.title:miss.length?'再练一遍错题':'全册随机练习';
 const label=pending?'上次练到第 '+(pending.index+1)+' / '+pending.ids.length+' 题':fresh?
  titleForUnit(fresh.unit)+' · 第 '+fresh.number+' 课　共 '+fresh.ids.length+' 题':miss.length?'还有 '+miss.length+' 题待订正':'全册都练过啦';
 const primary=pending?'继续练习':fresh?'开始练习':miss.length?'去订正':'再练 10 题';
 page(`<div class="hero">
   ${$('#art').innerHTML}
   <div class="intro"><div class="eyebrow">${book.edition} · 四年级上册</div>
   <h1>${title}</h1><p>${label}</p>
   ${button('start:'+recommend,primary+icon('arrow'),'primary')}</div>
  </div>
  <div class="progress"><b>全册进度</b>${meter(done,ids.length)}<span>已练 <b>${done}</b> / ${ids.length} 题</span><span>答对 <b>${good}</b> 题</span></div>
  <div class="shortcuts">
   ${button('start:mixed',icon('mix')+'<span>全册随机<small>'+(data.sessions.mixed?'继续上次':'每次 10 题')+'</small></span>','mix')}
   ${button('list:wrong',icon('mistake')+'<span>错题本<small>'+miss.length+' 题待订正</small></span>','mistake')}
   ${button('list:stars',icon('star')+'<span>收藏夹<small>已收藏 '+data.stars.length+' 题</small></span>','stars')}
  </div>
  <h2 class="lessonsHeading">按课练习</h2>
  ${books.math?`<div class="unitPicker"><select aria-label="选择单元" id="unitPicker">${book.units.map((u,i)=>'<option value="'+i+'">'+titleForUnit(i)+' · '+u.title+'</option>').join('')}</select></div>`:
  `<div class="tabs" role="group" aria-label="选择单元">${book.units.map((u,i)=>button('unit:'+i,titleForUnit(i))).join('')}</div>`}
  <div id="lessons"></div>`);
 if(books.math)$('#unitPicker').onchange=e=>unit(Number(e.target.value));
 unit(data.unit)
}
function unit(index){
 data.unit=index;commit();
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 const u=book.units[index],key='unit'+index;
 if(books.math)$('#unitPicker').value=index;
 const caption=books.math?'已练 '+stats(u.ids).done+' / '+u.ids.length+' 题':u.title;
 $('#lessons').innerHTML=`<div class="row unitTitle"><h3>${caption}</h3>${button('start:'+key,(data.sessions[key]?'继续综合练习':'单元练习 · '+Math.min(10,u.ids.length)+' 题')+icon('arrow'),'link')}</div>
 <div class="grid">${u.lessons.map(l=>{
  const {done,good}=stats(l.ids),saved=data.sessions[l.key];
  const complete=good===l.ids.length;
  const note=saved?'继续 · 第 '+(saved.index+1)+' 题':complete?'全部答对':done?'答对 '+good+' / '+l.ids.length+' 题':l.ids.length+' 题';
  return button('start:'+l.key,'<b class="number">'+String(l.number).padStart(2,'0')+'</b><span>'+l.title+'<small>'+note+'</small></span>'+icon(complete?'right':'arrow'),complete?'complete':'')
 }).join('')}</div>`
}
function list(key){
 const wrong=key==='wrong',ids=wrong?wrongIds():data.stars;
 const title=wrong?'错题本':'收藏夹';
 page(`<div class="sheet">
  ${button('home','‹ 返回练习册','back')}
  <div class="row"><h2>${title} · ${ids.length} 题</h2>${ids.length?button('start:'+key,data.sessions[key]?'继续练习':wrong?'错题重练':'练收藏题','primary'):''}</div>
  <p>${wrong?'独立答对一次，这道题就会移出错题本。':'答题时点星星，就能把想再看的题放在这里。'}</p>
  ${ids.length?ids.map(id=>{
   const {q,l}=questions[id];
   return `<div class="item"><small>${l.title}${wrong?'　答错 '+data.answers[id].errors+' 次':''}</small><h3>${stem(q)}</h3>${diagram(q)}<div class="row">
   ${button('retry:'+id,'单独练这题','link')}
   ${wrong?'':button('remove:'+id,'取消收藏','back')}</div></div>`
  }).join(''):'<div class="empty">'+icon(wrong?'right':'star')+(wrong?'没有待订正的错题':'还没有收藏题目')+'</div>'}
 </div>`,'list')
}
// Pick unseen questions first, then draw across lessons.
function mixed(ids){
 const result=[];
 for(const done of [false,true]){
  const groups=new Map();
  for(const id of shuffle(ids)){
   if(!!data.answers[id]!==done)continue;
   const l=questions[id].l;
   if(!groups.has(l))groups.set(l,[]);
   groups.get(l).push(id)
  }
  const piles=[...groups.values()];
  while(piles.some(p=>p.length)){
   for(const p of piles)if(p.length)result.push(p.pop())
  }
 }
 return result.slice(0,10)
}
function start(key,custom,title){
 scope=key;
 round=data.sessions[key];
 if(!round||custom){
  let ids=custom;
  if(!ids){
   const lesson=lessons.find(l=>l.key===key);
   if(lesson){ids=shuffle(lesson.ids);title=lesson.title;data.unit=lesson.unit}
   else if(key==='wrong'){ids=shuffle(wrongIds());title='错题重练'}
   else if(key==='stars'){ids=shuffle(data.stars);title='收藏练习'}
   else if(key==='mixed'){ids=mixed(allIds());title='全册随机'}
   else{
    const u=book.units[Number(key.slice(4))];
    ids=mixed(u.ids);title=u.title+' · 单元练习'
   }
  }
  if(!ids.length)return home();
  round={ids,index:0,picks:[],title,orders:ids.map(id=>{
   const q=questions[id].q;
   return typeof q[2]==='boolean'?['对','错']:shuffle([q[2],...q.slice(4)])
  })};
  data.sessions[key]=round
 }
 data.last=key;commit();question()
}
function question(index=round.index,justAnswered=false){
 viewIndex=index;
 const {ids,picks,orders}=round,id=ids[index];
 const {q,l}=questions[id],tf=typeof q[2]==='boolean';
 const chosen=picks[index],answered=chosen!==undefined,ok=chosen===correct(q);
 const options=orders[index].map((v,j)=>{
  let state='';
  if(answered)state=v===correct(q)?'good':v===chosen?'bad':'';
  const pic=book.choice?.(q[1],v);
  const label=pic?`<span class="visual" role="img" aria-label="${v}">${pic}</span>`:'<span>'+v+'</span>';
  return `<button data-do="pick:${j}" class="option ${state}" ${answered?'disabled':''}>
   ${tf?icon(j?'wrong':'right'):'<b>'+'ABC'[j]+'</b>'}${label}${state&&!tf?icon(state==='good'?'right':'wrong'):''}</button>`
 }).join('');
 const feedback=answered?`<div class="feedback ${ok?'good':'bad'}" role="status">
  <strong>${ok?'答对了！':(chosen===null?'先记一记':'再想想')+'，正确答案是“'+correct(q)+'”'}</strong>
  <div>${q[3]}</div></div>`:'';
 const forward=answered?button('next',(index===ids.length-1?'查看结果':'下一题')+icon('arrow'),'primary next'):
  button('skip','暂时不会，先看解析','skip');
 page(`<div class="sheet quiz"><div class="quizHead">
  <div class="row">
   ${button('home','‹ 返回<span>练习册</span>','back')}
   <strong>第 ${index+1} / ${ids.length} 题</strong>
   <button data-do="size" class="textSize" aria-pressed="${document.body.classList.contains('large')}">大字</button>
   <button data-do="star" class="favorite" aria-label="收藏此题">${icon('star')}<span></span></button>
  </div>
  ${meter(picks.length,ids.length)}</div>
  <div class="task">
   <div class="source"><b>${tf?'判断题':'单选题'}</b><span>${titleForUnit(l.unit)} · ${l.title}</span>${$('#art').innerHTML}</div>
   <h1>${stem(q)}</h1>${diagram(q)}
  </div>
  <div class="answers ${tf?'tf':''}">${options}</div>
  ${feedback}
  <div class="quizFoot"><button class="prev" data-do="prev" ${index===0?'disabled':''}>上一题</button>${forward}</div>
 </div>`,'quiz',justAnswered);
 updateStar(id);
 if(answered)revealExplanation()
}
function revealExplanation(){
 requestAnimationFrame(()=>{
  const card=$('.feedback'),bar=$('.quizFoot');
  if(!card||!bar)return;
  if(!phone.matches){$('.next')?.scrollIntoView({block:'nearest'});return}
  const box=card.getBoundingClientRect();
  const overlap=box.bottom+10-bar.getBoundingClientRect().top;
  if(overlap>0)window.scrollBy(0,Math.min(overlap,Math.max(0,box.top-12)))
 })
}
function updateStar(id){
 const saved=data.stars.includes(id);
 $('.favorite').setAttribute('aria-pressed',saved);
 $('.favorite span').textContent=saved?'已收藏':'收藏'
}
function answer(value){
 if(!round||viewIndex!==round.index||round.index!==round.picks.length)return;
 const id=round.ids[round.index],ok=value===correct(questions[id].q);
 round.picks.push(value);
 data.answers[id]={ok,errors:(data.answers[id]?.errors||0)+Number(!ok)};
 commit();question(round.index,true)
}
function finish(){
 const {ids,picks,title}=round;
 const errors=ids.filter((id,i)=>picks[i]!==correct(questions[id].q));
 delete data.sessions[scope];
 data.last=null;commit();
 const lesson=lessons.findIndex(l=>l.key===scope);
 const next=lesson>=0?lessons[lesson+1]:null;
 const action=errors.length?button('fix','重练错题 · '+errors.length+' 题','primary'):next?
  button('start:'+next.key,'下一课 '+icon('arrow'),'primary'):button('home','选新的练习','primary');
 page(`<div class="sheet results"><div class="resultHead">
  <span>${title}</span><h1>${errors.length?'完成练习！':'全部答对啦！'}</h1>
  <strong>答对 ${ids.length-errors.length} / ${ids.length} 题</strong>
  <div class="actions">${action}${button('again','再练一遍','secondary')}
  ${errors.length||next?button('home','返回练习册','back'):''}</div></div>
  <h2>本轮回顾</h2>
  ${ids.map((id,i)=>{
   const {q,l}=questions[id],miss=errors.includes(id);
   return `<details ${miss?'open':''}><summary class="${miss?'miss':''}">${icon(miss?'wrong':'right')}${stem(q)}</summary>
    <small>${l.title}</small>${diagram(q)}<p>我的答案　${picks[i]??'暂时不会'}<br>正确答案　${correct(q)}</p><div>${q[3]}</div></details>`
  }).join('')}</div>`,'results');
 round=null;
 $('.results').onclick=e=>{
  const action=e.target.closest('button')?.dataset.do;
  if(action==='fix')start('fix',shuffle(errors),'本轮错题');
  if(action==='again')start(scope,shuffle(ids),title)
 }
}
// The explanation and next-question buttons occupy the same thumb position.
let lastForwardTap;
main.addEventListener('click',event=>{
 const b=event.target.closest('button');
 if(!b||b.disabled||!main.contains(b))return;
 const [action,key]=b.dataset.do.split(':');
 if(event.pointerType==='touch'&&(action==='next'||action==='skip')){
  const {timeStamp:t,clientX:x,clientY:y}=event;
  if(lastForwardTap&&action!==lastForwardTap.action&&t-lastForwardTap.t<320&&Math.hypot(x-lastForwardTap.x,y-lastForwardTap.y)<36)return;
  lastForwardTap={action,t,x,y}
 }else lastForwardTap=null;
 switch(action){
  case 'unit':unit(Number(key));break;
  case 'home':leavePractice();break;
  case 'list':list(key);break;
  case 'start':start(key);break;
  case 'retry':start('single',[key],questions[key].l.title);break;
  case 'remove':data.stars=data.stars.filter(id=>id!==key);commit();list('stars');break;
  case 'size':{
   const large=document.body.classList.toggle('large');
   b.setAttribute('aria-pressed',large);save('large.'+user,large);revealExplanation();break
  }
  case 'star':{
   const id=round.ids[viewIndex];
   if(data.stars.includes(id))data.stars=data.stars.filter(q=>q!==id);
   else data.stars.push(id);
   updateStar(id);commit();break
  }
  case 'pick':answer(round.orders[round.index][Number(key)]);break;
  case 'skip':answer(null);break;
  case 'prev':if(viewIndex>0)question(viewIndex-1);break;
  case 'next':
   if(viewIndex<round.index)question(viewIndex+1);
   else if(round.index+1===round.ids.length)finish();
   else{round.index++;commit();question()}
 }
});
function leavePractice(){
 if(history.state?.practice)history.back();
 else home()
}
$('#home').onclick=leavePractice;
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
 if(document.body.dataset.view!=='home')home()
});
window.addEventListener('hashchange',changeBook);
for(const b of document.querySelectorAll('[data-sub]'))b.onclick=()=>{
 if(subject!==b.dataset.sub)location.hash=b.dataset.sub
};
const profiles=$('#profiles');
function switchUser(index){
 user=index;save('active',user);profiles.close();
 if(history.state?.practice)history.replaceState(null,'');
 changeBook()
}
$('#profile').onclick=()=>{
 $('#names').replaceChildren();
 names.forEach((name,index)=>{
  const b=document.createElement('button');
  b.textContent=name;b.setAttribute('aria-pressed',user===index);
  b.onclick=()=>switchUser(index);$('#names').append(b)
 });
 $('#nickname').value='';profiles.showModal()
};
$('.close').onclick=()=>profiles.close();
$('form').onsubmit=e=>{
 e.preventDefault();
 const name=$('#nickname').value.trim();
 if(!name)return $('#nickname').focus();
 if(!names.includes(name)){names.push(name);save('names',names)}
 switchUser(names.indexOf(name))
};
document.addEventListener('keydown',e=>{
 if(!round||profiles.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 const i='123'.indexOf(e.key);
 if(i>=0&&e.key)document.querySelectorAll('.option')[i]?.click();
 if(e.key==='Enter'&&$('.next')&&document.activeElement===main){e.preventDefault();$('.next').click()}
});
changeBook()
