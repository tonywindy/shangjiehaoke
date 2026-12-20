const studioPlans=new Map();
const studio=(id,n,fn)=>studioPlans.set(id,{n,fn});
function studioSize(id){return journeyTopic(id)?12:studioPlans.get(id).n}
function studioGuided(id,v){
 if(journeyTopic(id))return seq(topic.title+' · 图 '+(v+1),{q:topic.title,type:'motion',view:''});
 const lab=studioPlans.get(id).fn(v,false);
 return seq(topic.title+' · '+(v+1)+'　'+lab.name,{type:'studio',q:lab.name,view:'',studio:lab})
}
function studioExam(id,v){
 if(journeyTopic(id))return E('画出两人的方向并列综合算式','',0,'',{motion:true});
 const lab=studioPlans.get(id).fn(v,true);
 return E(lab.name,'',0,'',{studio:lab})
}
// A drawing, arrangement or measurement is submitted together with the pupil's work.
// The same task is used on the standalone board and in each independent seat.
const labSvg=(body,h=330)=>svg(body,800,h);
const labBtn=(id,label,cls='')=>`<button data-move="${id}" class="${cls}">${label}</button>`;
const labRow=(...s)=>div('labRow',s.join(''));
const touchZone=(id,s,label='')=>group(s,`data-move="${id}" role="button" tabindex="0" aria-label="${esc(label||id)}"`);
const dragGroup=(id,s,label)=>group(s,`data-lift="${id}" role="button" tabindex="0" aria-label="${esc(label||id)}"`);
const labTarget=(id,s)=>group(s,'data-land="'+id+'"');
const labText=(x,y,s,size=24,c=I)=>txt(x,y,s,size,c);
const labArrow=(x,y,a,b,c=M,w=4)=>arr(x,y,a,b,c,w);
const labOps=['＋','－','×','÷'];
const cleanMath=s=>String(s).replace(/\s/g,'').replaceAll('（','(').replaceAll('）',')');
const eqForms=(a,s,b)=>[a+s+b,...(s==='×'||s==='＋'?[b+s+a]:[])];
function studioResult(spec,vals){
 for(let i=0;i<spec.length;i++){
  const [label,answer,why]=spec[i],val=cleanMath(vals[i]??'');
  const good=typeof answer==='function'?answer(val):[].concat(answer).some(k=>cleanMath(k)===val);
  if(!good)return [i,why||'再检查“'+label+'”。']
 }
 return null
}
const formula=(ops,n,unit,why)=>[['列式',ops,why],['得数（'+unit+'）',n,'算式正确，再检查计算结果。']];
const studioFX=(el,frames,ms=360)=>el?.animate?.(frames,{duration:ms,easing:'ease-out'});
function openStudio(plan,gate){
 const section=$('section'),board=$('#scene'),pad=$('#controls');
 const s=plan.init(),state=()=>gate?!done:!locked;
 let cells=[],focus=0,values=[],moving=null,trace=null,prompt='',lastCount=-1;
 section.className='studio';document.body.classList.add('hasStudio');
 $('#auto').hidden=true;$('#hint').hidden=gate;$('#hint').disabled=false;
 $('h1').textContent=plan.name;
 board.innerHTML='<div class="mat"></div><div class="tray"></div><div class="entries"></div>';
 const mat=$('.mat'),tray=$('.tray'),entries=$('.entries');
 let collapsed=!!(seat&&gate);
 const toggle=$('#hint');
 if(seat&&gate){
  toggle.hidden=!plan.spec;toggle.disabled=false;
  toggle.onclick=()=>{if(state()){collapsed=!collapsed;paint()}}
 }
 const note=(t,c='')=>gate?statusNote(t,c):tip(t,c);
 const taskHint=()=>plan.hint?.(s)||'按题目操作，再填写答案。';
 const check=()=>plan.check(s);
 const issue=()=>check()===true?'':check();
 function paint(){
  if(!mat.isConnected)return;
  mat.innerHTML=plan.view(s);
  tray.innerHTML=plan.tray?.(s)||'';
  const spec=plan.spec?.(s)||[];
  cells=spec;
  while(values.length<cells.length)values.push('');
  const accessible=gate||!issue()||plan.always;
  const write=cells.length&&accessible;
  section.classList.toggle('withPad',!!write);
  entries.hidden=!write;pad.hidden=!write||collapsed;
  if(seat&&gate)toggle.textContent=collapsed?'写答案':'收键盘';
  if(write&&lastCount!==cells.length){
   const keys=['1','2','3','＋','－','4','5','6','×','÷','7','8','9','(',')','清空','0','退格','下一格'];
   pad.innerHTML=`<div class="labKeys">${keys.map(k=>`<button class="${/^\d$/.test(k)?'':k.length>1?'action':'opKey'}" data-k="${k}">${k}</button>`).join('')}</div>`;
   pad.querySelectorAll('button').forEach(b=>b.onclick=()=>key(b.dataset.k));lastCount=cells.length
  }
  if(write){focus=Math.min(focus,cells.length-1);showValues()}
  if(!gate){
   if([65,67,70].includes(topic.id)&&!seat){
    $('#auto').hidden=false;$('#auto').textContent='换个问题';
    $('#auto').onclick=()=>begin(v-v%3+(v+1)%3)
   }
   const cur=typeof plan.step==='function'?plan.step(s):issue()?1:2;
   $('#dots').innerHTML='<span>'+esc(plan.names?.[cur-1]||(!issue()&&write?'写一写':'动手做'))+'</span>';
   $('#next').textContent='确定';$('#next').disabled=false;
  }
 }
 function showValues(){
  entries.innerHTML=cells.map(([name],i)=>`<button data-f="${i}" class="${i===focus?'current':''} ${name.includes('式')?'longField':''}"><span>${esc(name)}</span><output>${esc(values[i])}</output></button>`).join('');
  entries.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>{if(!state())return;focus=i;if(collapsed){collapsed=false;paint()}else showValues()};const el=b.querySelector('output');el.scrollLeft=el.scrollWidth})
 }
 function key(k){
  if(!state()||entries.hidden||!cells.length)return;
  if(collapsed){collapsed=false;paint()}
  const f=values[focus];
  if(k==='下一格')focus=(focus+1)%cells.length;
  else if(k==='退格')values[focus]=f.slice(0,-1);
  else if(k==='清空')values[focus]='';
  else if(f.length<28)values[focus]+=k;
  showValues()
 }
 function move(id,info){
  if(!state()||!mat.isConnected||!id)return;
  const before=issue();
  const reason=plan.act(s,id,info);
  if(reason==='silent')return;
  paint();
  if(!gate){
   if(reason){note(reason,'bad');report('wrong',reason)}
   else {note(taskHint());if(before&&!issue()&&!entries.hidden)studioFX(entries,[{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}])}
  }
 }
 function point(e){
  const el=mat.querySelector('svg');if(!el)return [0,0];
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());return [p.x,p.y]
 }
 board.onpointerdown=e=>{
  if(!state()||e.button!==0||moving)return;
  const node=e.target.closest('[data-lift]');
  if(!node)return;
  e.preventDefault();board.setPointerCapture(e.pointerId);
  const [x,y]=point(e);moving={p:e.pointerId,id:node.dataset.lift,x,y,node,clientX:e.clientX,clientY:e.clientY};
  node.classList.add('held')
 };
 board.onpointermove=e=>{
  if(moving?.p!==e.pointerId)return;
  const [x,y]=point(e),z=moving;
  if(plan.preview){trace?.remove();const more=plan.preview(s,z.id,x,y,z);if(more){mat.querySelector('svg').insertAdjacentHTML('beforeend',group(more,'class="guideInk" pointer-events="none"'));trace=mat.querySelector('.guideInk')}return}
  z.node.style.transform='translate('+(x-z.x)+'px,'+(y-z.y)+'px)';z.node.style.pointerEvents='none'
 };
 board.onpointerup=e=>{
  if(moving?.p!==e.pointerId)return;
  const [x,y]=point(e),z=moving;moving=null;
  const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-land]');
  trace?.remove();trace=null;z.node.classList.remove('held');z.node.style.transform='';z.node.style.pointerEvents='';
  move(z.id,{x,y,from:z,land:over?.dataset.land,tap:Math.hypot(e.clientX-z.clientX,e.clientY-z.clientY)<8})
 };
 board.onlostpointercapture=board.onpointercancel=e=>{if(moving?.p===e.pointerId){moving=null;trace=null;paint()}};
 board.onclick=e=>{const t=e.target.closest('[data-move]');if(t&&!moving)move(t.dataset.move)};
 board.onkeydown=e=>{const t=e.target.closest('[data-lift],[data-move]');if(t&&['Enter',' '].includes(e.key)){e.stopPropagation();e.preventDefault();t.dataset.lift?move(t.dataset.lift,{tap:true,x:t.getBBox().x+10,y:t.getBBox().y+10}):move(t.dataset.move)}};
 function submit(){
  if(!state()||moving)return;
  const err=issue(),wrong=studioResult(cells,values);
  if(!err&&wrong&&values.some((v,i)=>i<cells.length&&!v)){
   focus=values.findIndex(x=>!x);showValues();if(collapsed){collapsed=false;paint()}note('请把空格填完整。','bad');return
  }
  if(gate){
   if(values.slice(0,cells.length).some(x=>!x)){if(collapsed){collapsed=false;paint()}note('请把空格填完整再提交。','bad');return}
   item.verified=!err&&!wrong;
   answer=[plan.log?.(s)||'图上操作',...cells.map(([label],i)=>label+' '+values[i]),err||wrong?.[1]||''].filter(Boolean).join(' · ');
   submitGate()
  }else if(err||wrong){
   if(!err){focus=wrong[0];showValues()}
   const why=err||wrong[1];note(why,'bad');report('wrong',why);
  }else{
   if(plan.finish)mat.innerHTML=plan.finish(s);
   if(plan.spec&&values.length>1&&cells[0][0].includes('式')&&!plan.ok){
    const a=values.slice(0,2).join(' ＝ ');
    plan.ok=()=>a+'，做对了！'
   }
   entries.querySelectorAll('button').forEach(b=>b.classList.remove('current'));
   entries.classList.add('checked');
   step().ok=plan.ok?.(s)||'完成了！再试一道。';pass();
   $('#next').onclick=forward;
  }
 }
 if(gate){item.submitStudio=submit;item.key=key;$('#next').onclick=()=>done?continueExam():submit()}
 else{
  $('#hint').onclick=()=>{if(!locked){s.help=true;paint();note(plan.help?.(s)||taskHint())}};
  $('#next').onclick=submit;
  step().key=key
 }
 board.dataset.lab=topic.id;paint();
 note(gate?(redo?'订正原题，不计连对。':'独立完成图上操作和作答，完成后提交。'):taskHint());
}
