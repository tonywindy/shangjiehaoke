const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const boards=all('section'),scores=all('.score');
const names=['数位与计数','认识更大的数','线与角','整数乘法','我们生活的空间','运算顺序与辨析','图形的奥秘','数量关系','数据的表示和分析','生活中的编码','数图形的学问','导航给的时间准吗','全册综合'];
const pools=[bank[0].filter(([id])=>[1,2,3,4,5,11].includes(id)),...bank,bank.flat()];
names[100]='线与距离 · 混合';pools[100]=lineChoiceBank;
for(const id of lineChoiceIds){names[id]=lineNames[id];pools[id]=lineChoiceBank.filter(q=>q[0]===id)}
names[101]='认识角 · 混合';pools[101]=angleChoiceBank;
for(const id of angleChoiceIds){names[id]=angleNames[id];pools[id]=angleChoiceBank.filter(q=>q[0]===id)}
for(const [id,title] of Object.entries(extraNames)){
 names[id]=title;pools[id]=bank.flat().filter(q=>q[0]===Number(id))
}
const orderNames={46:'先算哪一步',47:'小括号与中括号',48:'交换律与验算',55:'选对运算律'};
for(const [id,title] of Object.entries(orderNames)){
 names[id]=title;pools[id]=pools[5].filter(q=>q[0]===Number(id))
}
const icons=['M5 16L13 24 27 8','M7 7 25 25M25 7 7 25'];
const settings=$('#settings'),result=$('#result');
// Use only a fixed local return page and a known review anchor.
const params=new URLSearchParams(location.hash.slice(1));
const from=params.get('from')||'';
if(/^(?:k\d\d[a-z]?|[0-4]-[0-3]|unit(?:[1-9]|10|11)|[AB][0-3])$/.test(from)){
 all('a.back').forEach(a=>a.hash=from)
}
const initial=Number(params.get('pool'));
const initialPool=params.has('pool')&&pools[initial]?.length?initial:12;
const BASE=100,DAMAGE=20,HEAL=10;
let cfg={solo:params.get('solo')==='1',pool:initialPool,n:pools[initialPool].length>=7?7:0,pace:1200,names:['蓝队','橙队']},players=[],phase,mistakes,endTimer,finishTimer,voice=null,sound=false;
const touches=new Map();
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b};
const correct=q=>typeof q[2]==='boolean'?q[2]?'对':'错':q[2];
function tone(seq){
 if(!sound||!window.AudioContext)return;
 try{
  voice??=new AudioContext();if(voice.state==='suspended')voice.resume();
  seq.forEach((hz,i)=>{
   const f=voice.createOscillator(),g=voice.createGain(),t=voice.currentTime+i*.11;
   f.connect(g);g.connect(voice.destination);f.frequency.value=hz;g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.085,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
   f.start(t);f.stop(t+.21)
  })
 }catch{}
}
function positionMatch(){
 if(players.length!==2)return;
 const area=$('#arena').getBoundingClientRect(),svg=$('.match').getBoundingClientRect();
 const scale=Math.min(svg.width/1440,svg.height/310);
 const room=area.width/2-scores[0].getBoundingClientRect().right-5;
 const limit=innerWidth<=580?104:Math.min(118,Math.max(28,room/scale-399));
 const diff=(players[1].hp-players[0].hp)/DAMAGE;
 const delta=limit*Math.tanh(diff/2.45);
 $('#tug').style.transform='translateX('+delta+'px)';
 $('#center').style.marginLeft=(delta*scale)+'px';
}
function fit(){
 positionMatch();
 for(const panel of boards){
  const prompt=panel.querySelector('.prompt');
  prompt.style.fontSize='';
  const size=parseFloat(getComputedStyle(prompt).fontSize);
  for(let x=size;x>12&&prompt.scrollHeight>prompt.clientHeight+1;x-=1)prompt.style.fontSize=x-1+'px';
  for(const b of panel.querySelectorAll('.option')){
   b.style.fontSize='';const max=parseFloat(getComputedStyle(b).fontSize);
   for(let n=max;n>11&&b.scrollHeight>b.clientHeight+1;n--)b.style.fontSize=n-1+'px'
  }
 }
 const notice=$('#notice');notice.style.fontSize='';
 for(let fs=parseFloat(getComputedStyle(notice).fontSize);fs>11&&notice.clientHeight>$('#bar').clientHeight;fs--)notice.style.fontSize=fs-1+'px'
}
function cancelInputs(){
 for(const t of touches.values())t.b.classList.remove('pressed');touches.clear()
}
// All selections come from one common set. A Sattolo shuffle changes every position.
function differentOrder(a){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*i);[b[i],b[j]]=[b[j],b[i]]}
 return b
}
function pause(){
 players.forEach(p=>clearTimeout(p.timer));cancelInputs()
}
function newMatch(){
 pause();clearTimeout(endTimer);clearTimeout(finishTimer);
 const pool=pools[cfg.pool],n=cfg.n?Math.min(pool.length,cfg.n):pool.length;
 const groups=cfg.pool===101?angleChoiceIds.map(id=>pools[id]):cfg.pool===100?lineChoiceIds.map(id=>pools[id]):cfg.pool===5?lessonIds.map(id=>pools[id]):bank;
 const decks=shuffle(groups.filter(a=>a.length).map(shuffle)),hand=[5,12,100,101].includes(cfg.pool)?[]:shuffle(pool).slice(0,n);
 if(!hand.length)while(hand.length<n){for(const deck of decks)if(deck.length&&hand.length<n)hand.push(deck.pop())}
 document.body.className=cfg.solo?'solo':'';
 $('#brandText').textContent=cfg.solo?'单人训练':'数学拔河赛';
 $('#notice').innerHTML=cfg.solo?'独立作答　·　共 '+n+' 题':noticeHtml;
 players=(cfg.solo?[hand]:[hand,differentOrder(hand)]).map(cards=>({errors:[],cards,hp:BASE,answered:0,right:0,state:'answer',timer:0}));
 phase='playing';mistakes=new Map();
 $('#scope').textContent=names[cfg.pool];
 $('#progress').textContent=cfg.solo?cfg.names[0]+'　·　答对 0 题':'同题不同序　·　各 '+n+' 题';
 all('.burst').forEach(b=>b.remove());
 players.forEach((p,i)=>{
  scores[i].querySelector('span').textContent=cfg.names[i];
  scores[i].getAnimations().forEach(anim=>anim.cancel());
  if(!cfg.solo)paintHealth(i);question(i)
 });
 fit()
}
function paintHealth(i,delta=0){
 const s=scores[i],hp=players[i].hp;
 s.classList.toggle('fourDigits',hp>=1000);
 s.querySelector('strong').textContent=hp;
 s.setAttribute('aria-label',cfg.names[i]+'剩余血量 '+hp);
 s.querySelector('.health div').style.width=Math.min(100,100*hp/BASE)+'%';
 s.classList.toggle('bonus',hp>BASE);
 s.classList.toggle('low',hp<=BASE*.3);
 if(!delta||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const damage=delta<0;
 const arena=$('#arena'),r=s.getBoundingClientRect(),a=arena.getBoundingClientRect();
 const tag=document.createElement('div');
 tag.className='burst'+(damage?'':' heal');
 tag.textContent=(damage?'−':'+')+Math.abs(delta);
 tag.style.left=(r.left+r.width*.5-a.left)+'px';
 tag.style.top=Math.max(a.height*.155,r.top-a.top-3)+'px';
 arena.append(tag);
 tag.animate([{opacity:0,scale:.65},{opacity:1,scale:1.18,offset:.18},{opacity:1,scale:1,offset:.7},{opacity:0,translate:'0 -24px'}],{duration:970,easing:'ease-out'}).onfinish=()=>tag.remove();
 s.animate(damage?[{translate:'0'},{translate:'-7px',filter:'brightness(1.55)'},{translate:'6px'},{translate:'-4px'},{translate:'0'}]:[{scale:1},{scale:1.1,filter:'brightness(1.25)'},{scale:1}],{duration:390});
}
function question(i){
 const p=players[i],panel=boards[i],q=p.cards[p.answered];
 clearTimeout(p.timer);
 panel.classList.remove('answered','hasDiagram');
 const area=panel.querySelector('.answers'),prompt=panel.querySelector('.prompt');
 const status=panel.querySelector('.status');
 status.className='status';status.textContent='';
 panel.querySelector('.ribbon b').textContent=cfg.names[i];
 if(!q){
  p.state='finished';area.hidden=true;prompt.innerHTML='<div class="rest"><b>本方已答完</b><span>答对 '+p.right+' / '+p.cards.length+' 题</span><span>等待对方完成</span></div>';
  panel.querySelector('.pos').textContent='已完成';panel.querySelector('.kind').textContent='';
  return
 }
 p.state='answer';
 const tf=typeof q[2]==='boolean',choices=tf?['对','错']:shuffle([q[2],...q.slice(4)]);
 panel.querySelector('.kind').textContent=tf?'判断题':'选择题';
 panel.querySelector('.pos').textContent='第 '+(p.answered+1)+' / '+p.cards.length+' 题';
 prompt.textContent=q[0]===55?q[1].replace('，用了哪条运算律？','\n用了哪条运算律？').replaceAll(' ',' '):q[1];
 const art=linePictures.get(q[1])?.art;
 if(art){panel.classList.add('hasDiagram');prompt.textContent=linePrompt(q[1]);prompt.insertAdjacentHTML('beforeend',art)}
 area.hidden=false;area.className='answers'+(tf?' tf':'');area.replaceChildren();
 choices.forEach((choice,j)=>{
  const b=document.createElement('button');b.className='option';b.dataset.val=choice;
  b.innerHTML=tf?`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${icons[j]}"/></svg>`:`<b>${'ABCDEF'[j]}</b>`;
  const text=document.createElement('span');text.textContent=choice;
  const visual=pictureChoice(q[1],choice);
  if(visual){text.className='pictureOption';text.innerHTML=visual}
  b.append(text);
  const commit=()=>{if(p===players[i]&&p.cards[p.answered]===q)answer(i,choice)};
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0||phase!=='playing'||p.state!=='answer'||[...touches.values()].some(t=>t.side===i))return;
   b.setPointerCapture(e.pointerId);touches.set(e.pointerId,{b,side:i});b.classList.add('pressed')
  });
  const release=(e,submit)=>{
   if(touches.get(e.pointerId)?.b!==b)return;
   touches.delete(e.pointerId);b.classList.remove('pressed');
   const r=b.getBoundingClientRect();
   if(submit&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)commit()
  };
  b.onpointerup=e=>release(e,true);b.onpointercancel=b.onlostpointercapture=e=>release(e,false);
  b.onclick=e=>{if(!e.detail)commit()};area.append(b)
 });
 status.textContent='请选择答案';
 fit()
}
function answer(i,choice){
 const p=players[i],other=players[1-i];
 if(settings.open||result.open||(phase!=='playing'&&!(phase==='lastTouch'&&p.hp===0))||p.state!=='answer')return;
 const q=p.cards[p.answered],key=correct(q),ok=choice===key,panel=boards[i];
 p.state='reveal';p.answered++;if(ok)p.right++;
 if(!ok){
  if(!mistakes.has(q))mistakes.set(q,[]);
  mistakes.get(q).push(i);p.errors.push([q[1],choice,correct(q),q[3]])
 }
 const change=ok?-DAMAGE:HEAL;
 if(other){other.hp=Math.max(0,other.hp+change);
 paintHealth(1-i,change);positionMatch()}else $('#progress').textContent=cfg.names[0]+'　·　答对 '+p.right+' 题';
 tone(ok?[550,820]:[370,260]);
 panel.classList.add('answered');
 panel.querySelectorAll('.option').forEach(b=>{
  b.disabled=true;b.classList.add(b.dataset.val===choice?(ok?'good':'bad'):cfg.solo&&b.dataset.val===key?'good':'muted')
 });
 const status=panel.querySelector('.status');status.className='status '+(ok?'ok':'miss');
 status.textContent=cfg.solo?(ok?'答对了！':'应选“'+key+'”。')+q[3]:ok?'答对！对方 −'+DAMAGE:'答错！对方 ＋'+HEAL;
 // A second touch released at the same time must count even on a final hit.
 if(players.some(x=>x.hp===0)||players.every(x=>x.answered===x.cards.length)){
  clearTimeout(endTimer);
  if(touches.size&&other?.hp===0){
   phase='lastTouch';endTimer=setTimeout(endMatch,80)
  }else endMatch();
  return
 }
 if(!cfg.pace&&p.answered<p.cards.length){
  const b=document.createElement('button');b.className='roll';b.textContent='下一题 ›';b.onclick=()=>advance(i);status.append(b)
 }
 schedule(i)
}
function schedule(i){
 const p=players[i];clearTimeout(p.timer);
 if(phase!=='playing'||p.state!=='reveal'||settings.open||document.hidden)return;
 if(cfg.pace||p.answered===p.cards.length)p.timer=setTimeout(()=>advance(i),cfg.pace||1200)
}
function advance(i){
 if(phase==='playing'&&players[i].state==='reveal'&&!settings.open)question(i)
}
function endMatch(){
 clearTimeout(endTimer);phase='ending';pause();
 all('.option,.roll').forEach(b=>b.disabled=true);
 storeRounds();finishTimer=setTimeout(finish,cfg.solo?2100:1050)
}
function finish(){
 phase='complete';tone([523,659,784,1047]);
 const hp=players.map(p=>p.hp),tie=hp[0]===hp[1];
 const winner=tie?'平局，势均力敌！':cfg.names[hp[0]>hp[1]?0:1]+'获胜！';
 const box=$('#report');box.replaceChildren();
 const node=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 const cup=$('.brand svg').cloneNode(true);cup.classList.add('cup');box.append(cup);
 if(cfg.solo)node(box,'h2','训练完成');else{node(box,'h2',winner);
 node(box,'p',(hp.includes(0)?tie?'双方同时归零':'一方血量归零':'双方已答完')+'　·　剩余血量').className='reason';
 const line=node(box,'div','');line.className='finalScore';
 node(line,'b',hp[0]);line.append('  :  ');node(line,'b',hp[1]);}
 if(storageWarning)node(box,'p','本机未能保存记录。');
 node(box,'p',players.map((p,i)=>cfg.names[i]+(p.answered?' 答对 '+p.right+' / '+p.answered+' 题':' 尚未作答')).join('　·　'));
 if(mistakes.size){
  const details=node(box,'details','');details.open=cfg.solo;node(details,'summary','错题订正（'+mistakes.size+' 题）');const ol=node(details,'ol','');
  for(const [q,who] of mistakes){
   const li=node(ol,'li',linePrompt(q[1]));addLineArt(li,q[1]);node(li,'small',who.map(i=>cfg.names[i]).join('、')+' 需要订正　答案为“'+correct(q)+'”');node(li,'small',q[3])
  }
 }else node(box,'p','已作答的题全部答对！');

 result.showModal();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<36;i++){
   const bit=document.createElement('i');bit.className='confetti';bit.style.background=['#ff711f','#ffce24','#19ceaa','#4380fb'][i%4];
   bit.style.left=Math.random()*98+'%';result.append(bit);
   bit.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(30em) rotate(500deg)',opacity:0}],{duration:1100+Math.random()*800,delay:Math.random()*330,fill:'both'}).onfinish=()=>bit.remove()
  }
 }
}
const noticeHtml=$('#notice').innerHTML;
let solo=false,storageWarning=false;
const historyKey='grade4.quick.v1';
function logs(){return JSON.parse(localStorage.getItem(historyKey)||'{}')}
function storeRounds(){
 storageWarning=false;
 try{
  const data=logs();
  players.forEach((p,i)=>{
   if(!p.answered)return;
   const id=(cfg.room?cfg.room+'班 ':'')+cfg.names[i];
   const rows=data[id]??=[];
   rows.unshift({date:Date.now(),name:names[cfg.pool],mode:cfg.solo?'单人':'PK',right:p.right,n:p.answered,errors:p.errors});rows.length=Math.min(30,rows.length)
  });
  localStorage.setItem(historyKey,JSON.stringify(data))
 }catch{storageWarning=true}
}
$('#historyBtn').onclick=()=>{
 const list=$('#historyList');list.replaceChildren();
 const node=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 try{
  const data=logs();
  for(const id of Object.keys(data).sort((a,b)=>a.localeCompare(b,'zh',{numeric:true}))){
   const sum=k=>data[id].reduce((n,d)=>n+d[k],0);
   const group=node(list,'details','');node(group,'summary',id+'　'+data[id].length+' 轮　答对 '+sum('right')+' / '+sum('n'));
   for(const r of data[id]){
    node(group,'p',new Date(r.date).toLocaleString()+'　'+r.mode+' · '+r.name+'　'+r.right+' / '+r.n);
    for(const [q,pick,answer,reason] of r.errors){node(group,'div',linePrompt(q));addLineArt(group,q);node(group,'small','选了“'+pick+'”，应选“'+answer+'”。'+reason)}
   }
  }
  if(!list.children.length)list.textContent='完成一轮后，在这里查看答题和错题记录。'
 }catch{list.textContent='本机暂时无法读取记录。'}
 $('#historyBox').showModal()
};
$('#closeLog').onclick=()=>$('#historyBox').close();
function validate(show=false){
 const ids=(solo?[$('#left')]:[$('#left'),$('#right')]).map(x=>Number(x.value));
 const issue=ids.some(x=>!Number.isInteger(x)||x<1)?solo?'请先输入有效学号。':'请双方都输入有效学号。':ids[0]===ids[1]?'双方学号不能相同。':'';
 $('#rulesText').className=show&&issue?'error':'';
 $('#rulesText').textContent=show&&issue?issue:solo?'判断和选择，答完一轮可以回看错题。':'同题不同序，各有 100 点血。答对扣对方 20，答错给对方加 10。归零即结束，答完比血量。';
 return issue?null:ids
}
function mode(v){
 solo=v;$('#setup').classList.toggle('one',v);
 $('#solo').setAttribute('aria-pressed',v);$('#vs').setAttribute('aria-pressed',!v);
 $('#blueName').textContent=v?'我的学号':'蓝方学号';$('#start').textContent=v?'开始训练':'开始对战';
 $('#pace').value=v?0:1200;validate()
}
$('#solo').onclick=()=>mode(true);$('#vs').onclick=()=>mode(false);
all('.enrollee').forEach(side=>{
 const input=side.querySelector('input');
 input.oninput=()=>{input.value=input.value.replace(/\D/g,'').slice(0,4);validate()};
 for(const k of [1,2,3,4,5,6,7,8,9,'清空',0,'退格']){
  const b=document.createElement('button');b.type='button';b.textContent=k;
  const type=()=>{input.value=k==='清空'?'':k==='退格'?input.value.slice(0,-1):(input.value+k).slice(0,4);validate()};
  b.onpointerdown=e=>{if(e.button===0){e.preventDefault();type()}};
  b.onclick=e=>{if(e.detail===0)type()};side.querySelector('.pad').append(b)
 }
});
function configure(){
 if(phase==='ending'||phase==='lastTouch')return;
 pause();mode(!!cfg.solo);
 $('#pool').value=cfg.pool;$('#amount').value=cfg.n;$('#pace').value=cfg.pace;
 $('#room').value=cfg.room||'';$('#left').value=$('#right').value='';
 $('#cancel').hidden=!players.length;$('#cancel').textContent=phase==='complete'?'返回结果':'继续本局';
 limits();settings.showModal()
}
settings.oncancel=e=>{if(!players.length)e.preventDefault()};
function limits(){
 const count=pools[+$('#pool').value].length;
 for(const opt of $('#amount').options)opt.disabled=+opt.value>count;
 $('#amount').options[2].textContent='本组全部（'+count+' 题）';
 if(count<+$('#amount').value)$('#amount').value=0
}
const lessonIds=[46,47,48,55];
const sets=document.createElement('optgroup');sets.label='运算顺序与辨析';
pools.forEach((pool,j)=>{
 if(!pool.length||Object.hasOwn(extraNames,j)||lessonIds.includes(j)||lineChoiceIds.includes(j)||angleChoiceIds.includes(j)||j===100||j===101)return;
 if(j===2){
  const set=document.createElement('optgroup');set.label='线与距离';
  $('#pool').append(set);
  for(const id of [100,...lineChoiceIds])set.append(new Option(names[id]+'　'+pools[id].length+' 题',id));
  const angles=document.createElement('optgroup');angles.label='认识角';
  $('#pool').append(angles);
  for(const id of [101,...angleChoiceIds])angles.append(new Option(names[id]+'　'+pools[id].length+' 题',id))
 }
 if(j===5){
  $('#pool').append(sets);
  sets.append(new Option(names[j]+' · 混合 '+pool.length+' 题',j));
  for(const id of lessonIds)sets.append(new Option(names[id]+'　'+pools[id].length+' 题',id))
 }else $('#pool').add(new Option(names[j]+'　'+pool.length+' 题',j))
});
const moreSets=document.createElement('optgroup');moreSets.label='看图与应用';
for(const id of Object.keys(extraNames))moreSets.append(new Option(names[id]+'　'+pools[id].length+' 题',id));
$('#pool').append(moreSets);
for(let i=1;i<=20;i++)$('#room').add(new Option(i+' 班',i));
$('#pool').onchange=limits;
$('#setup').onsubmit=e=>{
 e.preventDefault();const ids=validate(true);if(!ids)return;
 cfg={solo,room:$('#room').value,pool:+$('#pool').value,n:+$('#amount').value,pace:+$('#pace').value,names:ids.map(n=>n+'号')};
 settings.close();newMatch()
};

$('#cancel').onclick=()=>settings.close();
settings.onclose=()=>{if(phase==='complete'&&!result.open)result.showModal();else players.forEach((_,i)=>schedule(i))};
$('#scope').onclick=$('#config').onclick=configure;
$('#replace').onclick=()=>{result.close();configure()};
$('#again').onclick=()=>{result.close();newMatch()};
result.oncancel=e=>e.preventDefault();
$('#sound').onclick=()=>{sound=!sound;$('#sound').setAttribute('aria-pressed',sound);tone([523,659])};
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{const old=$('#notice').innerHTML;$('#notice').textContent='请按 F11 切换全屏';setTimeout(()=>$('#notice').innerHTML=old,2300)}};

window.addEventListener('resize',fit);window.addEventListener('blur',cancelInputs);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause()}else players.forEach((_,i)=>schedule(i))});
phase='lobby';configure();
