if(!seat&&/^#k(13|15|16)$/.test(location.hash))location.replace('duel.html#pool=9&from=k14');
if(!seat&&/^#k3[678]$/.test(location.hash))location.replace('review.html#k39');
if(!seat&&/^#k(46|47|48|55)$/.test(location.hash))location.replace('duel.html#pool='+location.hash.slice(2)+'&from=unit5');
if(!seat&&quickIds.includes(+location.hash.slice(2)))location.replace('duel.html#pool='+location.hash.slice(2));
if(!seat&&classicLinks[location.hash.slice(1)]){location.replace('exam.html#'+classicLinks[location.hash.slice(1)]);location.reload()}
if(!seat&&/^#k(17|18|19|23|26|27|28)$/.test(location.hash))location.replace('duel.html#pool='+location.hash.slice(2)+'&from=unit2');
if(!seat&&/^#k(20|21|22|24|25)$/.test(location.hash))location.replace('review.html#'+(+location.hash.slice(2)>23?'k25a':'k21a'));
document.body.classList.add('gate');multTabs(true);
const rawReplay=seat?.replay,redo=!!rawReplay?.gate;
const entry=seat?seat.data:{}, attempts=entry.gate??={run:[],used:[],count:0,passed:0,history:[]};
let item,variant,done=false,fields=[],cursor=0,strokePt=null,started=null,answer='';
 if(!seat)window.onhashchange=()=>location.reload();
const ready=()=>attempts.run.length>=3;
function statusNote(message,type=''){
 $('#msg').className=type;$('#msg').innerHTML='<i>'+(type==='ok'?'✓':type==='bad'?'!':'i')+'</i><span>'+esc(message)+'</span>'
}
function countScore(){
 $('#dots').innerHTML='<span>'+(redo?'错题重练 · 不计分':'连续答对 '+attempts.run.length+' / 3')+'</span>'+(redo?'':many(3,i=>'<i class="'+(i<attempts.run.length?'past':'')+'"></i>').join(''));
}
function gateQuestion(){
 if(redo&&done){seat.load(topic,null,true);return}
 if(!redo&&ready()&&attempts.pending==null){
  if(seat&&!entry.mastered){seat.confirm();return}
  attempts.run=[]
 }
 const size=soloSize(topic.key);
 let ids=many(size,i=>i).filter(i=>!attempts.used.includes(i)&&!attempts.run.includes(i)&&attempts.last!==i);
 if(!ids.length){attempts.used=[];ids=many(size,i=>i).filter(i=>!attempts.run.includes(i)&&attempts.last!==i)}
 if(seat?.otherSame()&&ids.length>1){
  const other=parent.seats[1-seat.index],activeV=other.current?.raw?.v;
  ids=ids.filter(i=>i!==activeV)
 }
 variant=redo?rawReplay.v:attempts.pending??shuffle(ids)[0];
 if(!redo)attempts.pending=variant;
 item=topic.studio?studioExam(topic.id,variant):independent(topic,variant);done=false;fields=item.result?['','']:[''];cursor=0;answer='';strokePt=null;started=null;
 $('h1').textContent=item.q;
 $('#round').textContent=redo?'重练':'第 '+(attempts.count+1)+' 题';countScore();
 $('#next').disabled=false;$('#next').textContent='提交';$('#again').disabled=false;$('#again').textContent='清空';
 const content=$('#scene'),controls=$('#controls'),section=$('section');
 section.className='';controls.innerHTML='';content.innerHTML=item.grid?'':item.art;
 statusNote(redo?'订正原题，重练不计入连对。':seat?'连续独立答对 3 道，等老师确认。':'单人试做 · 记到学号请进双人辅导');
 const stamp=item.rw?item.n+' · 写出'+readCn(item.m):content.innerText.trim().replace(/\s+/g,' ').slice(0,56);
 item.label='独立 · '+topic.title+' · '+(variant+1)+'　'+item.q+(stamp?'　'+stamp:'');
 if(seat){seat.receive(document,'start',{gate:true,v:variant},item.label);parent.save()}
 if(item.motion){motionLab(true);return}
 if(item.studio){openStudio(item.studio,true);return}
 if(item.tools){squareLab(item.tools,true);return}
 if(item.factors){examColumns();return}
 if(item.rw){rwExamUI();return}
 const lock=()=>done;
 if(item.opts){
  controls.innerHTML=div('picks',shuffle(item.opts).map(m=>'<button class="pick'+(m.length>8?' long':'')+'">'+esc(m)+'</button>').join(''));
  all('.pick').forEach(b=>b.onclick=()=>{if(lock())return;all('.pick').forEach(p=>p.classList.toggle('chosen',p===b));answer=b.textContent});
 }else if(item.trace||item.bar){
  const b=$('#scene svg'),trace=item.trace;
  b.style.cursor='crosshair';
  const point=e=>{const z=new DOMPoint(e.clientX,e.clientY).matrixTransform(b.getScreenCTM().inverse());return [z.x,z.y]};
  const paint=(body)=>{b.querySelector('.ink')?.remove();b.insertAdjacentHTML('beforeend',group(body,'class="ink" pointer-events="none"'))};
  const adjust=n=>{const c=item.bar.bar;n=Math.max(0,Math.min(c.max,n));answer=String(n);paint(item.bar.paint([c.x,c.y-c.delta*n],false));$('#height').textContent=n+' 人'};
  const update=p=>{
   if(trace){strokePt=p;answer='已画';const f=started.pos;paint(ln(...f,...p,P,6)+dot(...p,9,P))}
   else adjust(item.bar.bar.snap(p[1]))
  };
  if(!trace){
   controls.innerHTML=div('picks','<button class="pick" id="lower">－</button><b id="height">0 人</b><button class="pick" id="higher">＋</button>');
   $('#lower').onclick=()=>!done&&adjust(+answer-1);$('#higher').onclick=()=>!done&&adjust(+answer+1)
  }
  b.onpointerdown=e=>{if(done||started||e.button!==0)return;const pos=point(e);started={id:e.pointerId,pos};item.origin=pos;b.setPointerCapture(e.pointerId);update(pos)};
  b.onpointermove=e=>{if(started?.id===e.pointerId)update(point(e))};
  b.onpointerup=e=>{if(started?.id===e.pointerId){update(point(e));started=null}};
  b.onpointercancel=b.onlostpointercapture=e=>{if(started?.id===e.pointerId){started=null;answer='';paint('')}};
 }else if(item.grid){
  const bits=Array(6).fill(0);
  const redraw=()=>{
   const rows=[bits.slice(0,3),bits.slice(3)].map(r=>r.map(i=>i*item.z));
   const left=topic.id===61?group(city(rows,1),'transform="translate(0 48) scale(.78)"')+floorPlan(item.model,1,319,93):item.art;
   content.innerHTML=svg(left+floorPlan(rows,item.z,570,93,true),800,315);
   all('[data-hit]').forEach(g=>g.onpointerup=()=>{if(done)return;const j=+g.dataset.hit;bits[j]=1-bits[j];answer=bits.join('');redraw()});
  };redraw();
 }else{
  section.className=item.expr?'formulaExam':item.calc?'calculatorExam':'numeric';
  if(item.expr||item.calc){
   content.innerHTML=stack(item.art,...fields.map((_,i)=>'<button class="writeLine" data-field="'+i+'"><b>＝</b><output></output></button>'));
   all('.writeLine').forEach((b,i)=>b.onclick=()=>{if(!done){cursor=i;refreshInput()}});
   const keys=item.calc?['7','8','9','÷','4','5','6','×','1','2','3','－','退格','0','＝','＋']:['1','2','3','＋','－','4','5','6','×','÷','7','8','9','(',')','退格','0',...(item.result?['换行']:[])];
   controls.innerHTML=div('examKeys'+(item.calc?' calc':''),keys.map(k=>'<button class="key '+(/\d/.test(k)?'':k==='换行'?'ok':'op')+'">'+k+'</button>').join(''))
  }else controls.innerHTML='<div class="numpad"><div class="display"><output></output>'+esc(item.unit)+'</div><div class="keys">'+[1,2,3,4,5,6,7,8,9,'退格',0,'提交'].map(k=>'<button class="key '+(k==='退格'?'op':k==='提交'?'ok':'')+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>keyIn(b.textContent));refreshInput();
  if(item.arrows){
   const svgBoard=$('#scene svg'),arrows=item.lines=[null,null];
   svgBoard.style.cursor='crosshair';
   const pt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svgBoard.getScreenCTM().inverse());return [p.x,p.y]};
   const update=e=>{
    const v=pt(e),x=started.pos[0],y=started.pos[1];
    arrows[started.side]=[x,y,v[0],v[1]];
    svgBoard.querySelector('.ink')?.remove();
    svgBoard.insertAdjacentHTML('beforeend',group(arrows.map((z,i)=>z?arr(z[0],165,z[2],165,i?G:P,7):'').join(''),'class="ink"'));
   };
   svgBoard.onpointerdown=e=>{if(started||done||e.button!==0)return;const pos=pt(e);started={id:e.pointerId,pos,side:pos[0]<400?0:1};svgBoard.setPointerCapture(e.pointerId)};
   svgBoard.onpointermove=e=>{if(started?.id===e.pointerId)update(e)};
   svgBoard.onpointerup=e=>{if(started?.id===e.pointerId){update(e);started=null}};
   svgBoard.onpointercancel=()=>started=null
  }
 }
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function refreshInput(){
 all('output').forEach((el,i)=>{const s=fields[i];el.innerText=s;el.style.fontSize=s.length>16?'.59em':s.length>11?'.75em':s.length>7?'.86em':'';el.parentElement.classList.toggle('focusLine',cursor===i)});
 answer=fields.every(Boolean)?fields.join('＝'):''
}
function keyIn(k){
 if(item?.rw){rwKey(k);return}
 if(done||item.opts||item.trace||item.grid||item.bar)return;
 const a=fields[cursor];
 if(k==='提交'){submitGate();return}
 if(k==='退格')fields[cursor]=a.slice(0,-1);
 else if(k==='换行'&&fields.length===2)cursor=1-cursor;
 else if(item.calc&&k==='＝'){
  const m=a.match(/^(\d+)([×÷＋－])(\d+)$/);
  if(m){const x=+m[1],y=+m[3],z={'＋':x+y,'－':x-y,'×':x*y,'÷':x/y}[m[2]];if(Number.isFinite(z))fields[0]=String(z)}
 }else if(a.length<25&&(/^[0-9]$/.test(k)||(item.calc||item.expr&&cursor===0)&&/^[＋－×÷()]$/.test(k)))fields[cursor]+=k;
 refreshInput()
}
function validSubmission(){
 if(item.motion||item.studio||item.tools||item.factors)return item.verified;
 if(item.arrows)return answer===item.a&&item.lines.every(([x,y,u,h],i)=>Math.abs(x-(i?710:85))<50&&Math.abs(y-165)<60&&(i?x-u:u-x)>30);
 if(item.trace)return dist(item.origin,item.trace.start)<30&&item.trace.test(strokePt);
 if(item.ways)return item.ways.includes(fields[0])&&fields[1]===item.result;
 return answer===item.a
}
function submitGate(){
 if(done||started)return;
 if(item.factors&&!answer){statusNote('请填完三行再提交。');return}
 if(!answer||item.arrows&&!item.lines.every(Boolean)){statusNote('请完成作答后再提交。');return}
 if(seat&&(seat.sourceDoc!==document||seat.data!==entry||!redo&&attempts.pending!==variant)){statusNote('记录已更新，请重新进入独立过关。','bad');return}
 done=true;
 const ok=validSubmission();
 if(!redo){
  attempts.count++;attempts.used.push(variant);attempts.last=variant;delete attempts.pending;
  if(ok){attempts.run.push(variant);attempts.passed++}else attempts.run=[];
  attempts.history.unshift({date:Date.now(),v:variant,ok,answer});attempts.history.length=Math.min(attempts.history.length,20);
  if(ready())entry.reviewNeeded=false
 }
 if(seat){
  if(ok){
   if(redo){const m=entry.wrong[item.label];if(m)m.corrected=Date.now()}
   else entry.completed++;
   seat.current.done=true
  }else seat.miss('独立作答 · '+answer);
  parent.student(seat.id).last=Date.now();parent.save();seat.update()
 }
 countScore();$('#hint').hidden=true;$('#again').disabled=true;$('#controls').inert=true;$('#scene').inert=true;
 const achieved=ready()&&!redo;
 statusNote(redo?(ok?'订正完成。':'本次未答对。'):achieved?(seat&&!entry.mastered?'连续答对 3 道，请老师确认！':'独立过关！连续答对 3 道。'):ok?'答对了！':'本题未答对，连对重新累计。',ok?'ok':'bad');
 $('#next').textContent=achieved?(seat&&!entry.mastered?'老师确认':'再来一轮'):redo?'回到过关':'下一题';
}
function continueExam(){
 $('#controls').inert=false;$('#scene').inert=false;
 if(ready()&&!redo&&seat&&!entry.mastered){seat.confirm();return}
 gateQuestion()
}
$('#auto').hidden=$('#swap').hidden=$('#hint').hidden=true;
$('#indep').setAttribute('aria-pressed','true');$('#tutor').setAttribute('aria-pressed','false');
const originURL=t=>[31,33,34,35].includes(t.id)?'revision/k31.html#'+t.key:t.id?'revision/'+t.key+'.html':['lianjia.html','lianjian.html','liancheng.html','fenpeilv.html',t.index?'draw-angle.html':'protractor.html'][t.group]+(t.group>0&&t.group<4?'#level-'+t.index:'');
$('#tutor').onclick=()=>location.href=originURL(topic);
$('#catalog').href=$('.home').href='review.html#'+topic.key;
$('#classLink').href='coach.html#class-'+topic.key;
$('#paired').href='coach.html#gate-'+topic.key;
$('#paired').textContent='按学号过关';
$('#again').onclick=()=>{if(!done)gateQuestion()};
$('#next').onclick=()=>done?continueExam():item.rw?rwAdvance():submitGate();
window.newExercise=()=>{if(done)continueExam()};
$('#full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.key==='Enter'){e.preventDefault();$('#next').click();return}
 const k=({'+':'＋','-':'－','*':'×','/':'÷','=':'＝',Backspace:'退格'})[e.key]||e.key;
 if(item?.studio){if(!done&&(/^[0-9＋－×÷()]$/.test(k)||k==='退格')){e.preventDefault();item.key(k)}return}
 if(item?.motion||item?.tools)return;
 if(item?.factors){if(/^[0-9]$/.test(k)||k==='退格'){e.preventDefault();item.key(k)}return}
 if(/^[0-9＋－×÷()＝]$/.test(k)||k==='退格'){e.preventDefault();keyIn(k)}
});
if(!redo&&ready()&&seat&&!entry.mastered){
 done=true;countScore();$('#round').hidden=true;$('h1').textContent='独立过关';$('#scene').innerHTML=stack(eq('已连续答对 3 道'),note('等待老师确认掌握'));$('#again').hidden=true;$('#next').textContent='老师确认';statusNote('已保存本次过关记录。');seat.update()
}else gateQuestion();
