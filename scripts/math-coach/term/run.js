let task,v,idx=0,count=0,seen=new Set(),auto=true,locked=false,input='',filled=[],timer,active=null;
const step=()=>task.steps[idx];
const report=(type,msg='')=>{if(seat)seat.receive(document,type,{v},task.text,msg)};
const tip=(s,state='')=>{$('#msg').className=state;$('#msg').innerHTML='<i>'+(state==='ok'?'✓':state==='bad'?'!':'i')+'</i><span>'+esc(s)+'</span>'};
function begin(id){
 cancel();clearTimeout(timer);v=topic.studio&&id>=studioSize(topic.id)?0:id;task=topic.studio?studioGuided(topic.id,v):gen[topic.id].fn(v);seen.add(v);count++;idx=0;report('start');render();
}
function next(){
 const n=topic.studio?studioSize(topic.id):gen[topic.id].n;
 if(seen.size>=n)seen.clear();
 const rest=many(n,j=>j).filter(j=>!seen.has(j)&&j!==v);
 begin(shuffle(rest)[0]??0);
}
function fail(msg,el){
 if(locked)return;
 const s=step(),why=msg||s.hint||'再看一看题目。';
 if(el){el.classList.add('no');setTimeout(()=>el.classList.remove('no'),480)}
 report('wrong',s.q.replace(/\*/g,'')+' · '+why);tip(why,'bad');
}
function pass(el){
 if(locked)return;
 locked=true;el?.classList.add('yes');
 const end=idx+1===task.steps.length;
 if(end)report('done');
 $('#next').disabled=false;$('#next').textContent=end?'下一题':'下一步';
 $('#dots i.now')?.classList.replace('now','past');
 tip(step().ok||(end?'完成了！再试一道。':'答对了！'),'ok');
 if(auto&&!end)timer=setTimeout(forward,step().type==='mult'&&['digit','carry'].includes(step().kind)?385:730);
}
function forward(){
 clearTimeout(timer);
 if(locked&&idx+1<task.steps.length){idx++;render()}else next();
}
const actionText={layer:'点格子切换 0 和 1，填好后按确定。',calculator:'按计算器上的数字、符号和等号。',num:'用数字键盘输入，再按确定。',choice:'选出正确答案。',hit:'直接点图中对应的位置。',fill:'拖到空格里，也可以依次点选。',draw:'按题目要求，在图上操作。'};
function fit(){
 const f=$('.slots');if(f){
  f.style.fontSize='';f.style.flexWrap='nowrap';
  const w=f.scrollWidth,b=$('#controls').clientWidth;
  if(w>b)f.style.fontSize=Math.max(12,Math.floor(parseFloat(getComputedStyle(f).fontSize)*b/w))+'px';
  f.style.flexWrap='wrap';
 }
 const scene=$('#scene');
 scene.style.fontSize='';
 if(scene.scrollHeight>scene.clientHeight+2)scene.style.fontSize='.86em';
}
function render(){
 cancel();clearTimeout(timer);locked=false;input='';filled=[];
 const s=step();
 all('.mghost').forEach(x=>x.remove());
 $('#round').textContent='第 '+count+' 题';
 $('#dots').innerHTML=task.steps.map((t,i)=>'<i class="'+(i<idx?'past':i===idx?'now':'')+'"></i>').join('')+'<span>'+(idx+1)+' / '+task.steps.length+'</span>';
 $('h1').innerHTML=s.q.replace(/\*([^*]+)\*/g,'<em>$1</em>');
 $('#next').textContent='下一步';$('#next').disabled=true;
 $('section').className=['num','calculator'].includes(s.type)?'numeric':'';
 $('#scene').innerHTML=s.view;$('#controls').innerHTML='';
 $('#hint').disabled=!s.hint;$('#hint').hidden=!s.hint;
 if(s.type==='motion'){motionLab(false);return}
 if(s.type==='studio'){openStudio(s.studio,false);return}
 if(s.type==='tools'){squareLab(s.tools);return}
 if(s.type==='mult'){drawMult();return}
 if(topic.id===82)rwGuided();
 tip(actionText[s.type]);
  const split=$('#splitRows');
  if(split)split.onclick=()=>{
   const pieces=all('.apart');
   const separated=pieces[0].style.display==='none';
   pieces[0].style.display=separated?'':'none';pieces[1].style.display=separated?'none':'';
   split.textContent=separated?'分开前后排':'合起来看';
  };
 if(s.type==='layer'){
  const bits=Array(6).fill(0);
  $('#controls').innerHTML=div('picks','<button class="pick" id="checkLayer">确定</button>');
  const refresh=()=>{
   $('#scene').innerHTML=s.paint(bits);
   all('[data-hit]').forEach(b=>{
    const i=Number(b.dataset.hit);
    b.setAttribute('role','button');b.setAttribute('tabindex',0);
    const set=()=>{
     if(locked)return;
     if(!s.supported[i]){fail('这里下层是空的，方块放不稳。',b);return}
     bits[i]=1-bits[i];refresh();tip(actionText.layer)
    };
    b.onpointerup=e=>{if(e.button===0&&(!seat||e.pointerType!=='touch'||!seat.active))set()};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')set()};
   });
  };
  refresh();
  $('#checkLayer').onclick=()=>{
   const i=bits.findIndex((n,j)=>n!=s.ans[j]);
   if(i<0)pass($('#checkLayer'));else fail('再看'+(i<3?'后':'前')+'排从左数第 '+(i%3+1)+' 格。',all('[data-hit]')[i])
  }
 }else if(s.type==='choice'){
  const wide=s.opts.some(x=>x.length>8);
  $('#controls').innerHTML=div('picks',shuffle(s.opts).map(x=>'<button class="pick'+(wide?' long':'')+'">'+esc(x)+'</button>').join(''));
  all('.pick').forEach(b=>b.onclick=()=>{if(!locked)b.textContent===s.ans?pass(b):fail(null,b)});
 }else if(s.type==='hit'){
  all('[data-hit]').forEach(b=>{
   const check=()=>{if(!locked)b.dataset.hit===s.ans?pass(b):fail(null,b)};
   if(b.tagName==='BUTTON')b.onclick=check;
   else{b.setAttribute('role','button');b.setAttribute('tabindex','0');b.onpointerup=e=>{if(e.button===0)check()};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')check()}}
  });
 }else if(s.type==='calculator'){
  $('#controls').innerHTML='<div class="numpad"><div class="keys" style="grid-template-columns:repeat(4,1fr)">'+[7,8,9,'÷',4,5,6,'×',1,2,3,'－','清空',0,'＝','＋'].map(k=>'<button class="key '+(k==='＝'?'ok':typeof k==='string'?'op':'')+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>{
   if(locked)return;
   let k=b.textContent;
   if(k==='清空'){input='';$('#screen').textContent='0';return}
   if(k!==s.ans[input.length]){fail('看看算式，下一次该按哪个键？',b);return}
   input+=k;$('#screen').textContent=input===s.ans?s.result:input;
   if(input===s.ans)pass($('#screen'));
  })
 }else if(s.type==='num'){
  $('#controls').innerHTML='<div class="numpad"><div class="display"><output aria-live="polite"></output>'+esc(s.unit)+'</div><div class="keys">'+[1,2,3,4,5,6,7,8,9,'退格',0,'确定'].map(k=>'<button class="key '+(k==='退格'?'op':k==='确定'?'ok':'')+'" data-k="'+k+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>typeKey(b.dataset.k));
 }else if(s.type==='fill'){
  filled=s.ans.map(()=>false);
  let j=0;
  const slots=s.pattern.split(/(\{[^{}]+\})/).map(t=>t.startsWith('{')?'<span class="slot" data-slot="'+(j++)+'" style="min-width:'+Math.max(1.5,(t.length-2)*.61+.62)+'em">?</span>':t?'<span>'+esc(t)+'</span>':'').join('');
  const tokens=shuffle([...s.ans,...s.extra]);
  $('#controls').innerHTML=div('slots',slots)+div('picks',tokens.map(t=>'<button class="tile">'+esc(t)+'</button>').join(''));
  $('.slot').classList.add('active');
  all('.tile').forEach(b=>{
   b.onpointerdown=e=>{if(e.button!==0||active||b.disabled||locked)return;
    active={id:e.pointerId,b,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);
   };
   b.onclick=e=>{if(!e.detail&&!b.disabled)drop(b,filled.indexOf(false))};
  });
 }else if(s.type==='draw'){
  const board=$('#scene svg');board.style.cursor='crosshair';
  const cfg=s.config;
  if(cfg.bar){
   const {x,y,delta,max}=cfg.bar;
   tip('从橙点向上拖，也可以按加减微调，再按确定。');
   $('#controls').innerHTML=div('picks','<button class="pick" id="lower">－</button><b id="height">0 人</b><button class="pick" id="higher">＋</button><button class="pick" id="applyHeight">确定</button>');
   let n=0;
   cfg.adjust=k=>{
    if(locked)return;
    n=Math.max(0,Math.min(max,k));
    $('#height').textContent=n+' 人';
    overlay(board,cfg.paint([x,y-delta*n],false));
   };
   $('#lower').onclick=()=>cfg.adjust(n-1);
   $('#higher').onclick=()=>cfg.adjust(n+1);
   $('#applyHeight').onclick=()=>{
    if(locked)return;
    if(cfg.check([x,y-delta*n])){overlay(board,cfg.paint(cfg.to,true));pass()}
    else fail('现在是 '+n+' 人，按加减按钮调到题目要求的人数。')
   }
  }
  board.onpointerdown=e=>{
   if(locked||active||e.button!==0)return;
   const p=xy(board,e),cfg=s.config;
   if(cfg.from&&dist(p,cfg.from)> (cfg.startTol||43)){fail(cfg.startMsg||'起点不对，找到指定的点再拖。');return}
   active={id:e.pointerId,board};board.setPointerCapture(e.pointerId);preview(p);
  };
 }
 fit();
}
function typeKey(k){
 if(locked||step().type!=='num')return;
 const field=$('output');
 if(k==='确定'){
  if(!input){tip('先输入答案。');return}
  if(field.classList.contains('no'))return;
  if(input===step().ans)pass(field);else{field.classList.add('no');fail()}
  return;
 }
 if(field.classList.contains('no')&&k!=='退格')input='';
 field.classList.remove('no');
 if(k==='退格')input=input.slice(0,-1);
 else if(input.length<Math.max(3,step().ans.length+1))input+=k;
 if(topic.id===82)rwTyped();
 field.textContent=input;field.style.fontSize=input.length>7?'1.12em':input.length>5?'1.42em':'';
}
function drop(b,j){
 if(j<0||locked||filled[j])return;
 const s=step(),slot=all('.slot')[j];
 if(b.textContent!==s.ans[j]){
  const other=2-j;
  if(s.commute&&(j===0||j===2)&&!filled[other]&&b.textContent===s.ans[other]){
   [s.ans[0],s.ans[2]]=[s.ans[2],s.ans[0]]
  }else{fail(null,slot);return}
 }
 filled[j]=true;b.disabled=true;b.classList.add('used');slot.textContent=b.textContent;slot.classList.add('filled');
 all('.slot').forEach(el=>el.classList.remove('active'));
 if(filled.every(Boolean))pass();else{
  all('.slot')[filled.indexOf(false)].classList.add('active');tip('放对了，继续填。','ok')
 }
}
function xy(board,e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());return [p.x,p.y]}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function overlay(board,body){
 board.querySelector('.overlay')?.remove();board.insertAdjacentHTML('beforeend',group(body,'class="overlay" pointer-events="none"'));
}
function preview(p,final=false){
 const cfg=step().config,[x,y]=p;
 if(cfg.bar)$('#height').textContent=cfg.bar.snap(y)+' 人';
 overlay(active.board,cfg.paint?cfg.paint(p,final):(cfg.from?ln(...cfg.from,x,y,final?G:P,6):'')+dot(x,y,11,final?G:R,edge));
}
function cancel(e){
 if(!active||e&&e.pointerId!==undefined&&active.id!==e.pointerId)return;
 active.ghost?.remove();active.board?.querySelector('.overlay')?.remove();
 if(active.board&&step().config?.bar)step().config.adjust(0);
 active=null;all('.over').forEach(b=>b.classList.remove('over'));
}
function under(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot')}
document.addEventListener('pointermove',e=>{
 if(active?.id!==e.pointerId)return;
 if(active.board){preview(xy(active.board,e));return}
 if(!active.ghost){
  if(Math.hypot(active.x-e.clientX,active.y-e.clientY)<8)return;
  active.ghost=active.b.cloneNode(true);active.ghost.classList.add('ghost');document.body.append(active.ghost);
 }
 const g=active.ghost;g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';
 const target=under(e);all('.slot').forEach(el=>el.classList.toggle('over',target===el))
});
document.addEventListener('pointerup',e=>{
 if(active?.id!==e.pointerId)return;
 if(active.board){
  const board=active.board,cfg=step().config,p=xy(board,e);
  if(cfg.bar){cfg.adjust(cfg.bar.snap(p[1]));active=null;return}
  if(cfg.check?cfg.check(p):dist(p,cfg.to)<=(cfg.tol||29)){
   preview(cfg.to||p,true);active=null;pass()
  }else{preview(p);const prior=board.querySelector('.overlay');setTimeout(()=>prior?.remove(),520);active=null;fail()}
 }else{
  const b=active.b,target=under(e),j=target?Number(target.dataset.slot):active.ghost?-1:filled.indexOf(false);
  cancel();drop(b,j);
 }
});
for(const k of ['pointercancel','lostpointercapture'])document.addEventListener(k,cancel);
window.addEventListener('blur',cancel);window.addEventListener('resize',fit);
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.key==='Enter'&&locked){e.preventDefault();forward();return}
 if(step().type==='mult'&&step().key&&!locked&&(/^[0-9]$/.test(e.key)||['Enter','Backspace'].includes(e.key))){e.preventDefault();step().key(e.key==='Enter'?'确定':e.key==='Backspace'?'退格':e.key);return}
 if(step().type==='studio'&&!locked){
  const k=({'+':'＋','-':'－','*':'×','/':'÷',Backspace:'退格'})[e.key]||e.key;
  if(e.key==='Enter')$('#next').click();else if(/^[0-9＋－×÷()]$/.test(k)||k==='退格'){e.preventDefault();step().key(k)}return
 }
 if(step().type!=='num')return;
 if(/^[0-9]$/.test(e.key)||e.key==='Enter'||e.key==='Backspace'){
  e.preventDefault();typeKey(e.key==='Enter'?'确定':e.key==='Backspace'?'退格':e.key);
 }
});
$('#hint').onclick=()=>{if(!locked)tip(step().hint)};
$('#auto').onclick=()=>{auto=!auto;$('#auto').setAttribute('aria-pressed',String(auto));$('#auto').textContent=auto?'自动下一步':'手动下一步';clearTimeout(timer);if(auto&&locked&&idx<task.steps.length-1)forward()};
$('#again').onclick=()=>{idx=0;render()};$('#next').onclick=forward;
$('#swap').onclick=window.newExercise=next;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tip('按 F11 进入全屏。')}};
if(typeof multTabs==='function')multTabs(false);
begin(seat?.replay?.v??(seat?.startVariant??(topic.studio&&/^#v([0-9]|1[01])$/.test(location.hash)?Number(location.hash.slice(2)):0)));
$('#indep').onclick=()=>location.href='../exam.html#'+topic.key;
