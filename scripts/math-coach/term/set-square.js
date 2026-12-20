// Unit vectors are measured in board coordinates. The second leg is always
// perpendicular to the selected leg, including when the square is turned over.
const squareTopics=[83,84];
function construction(id,v,exam=false){
 const parallel=id===84;
 const a=[-15,0,15,-25,20,0,-10,25,10,-20,5,-5][v];
 const h=parallel?[112,136,104,96,100,124,112,96,120,105,115,120][v]:[125,132,0,115,132,0,140,105,125,0,0,143][v];
 const q='过点 P 画已知直线的'+(parallel?'平行线':'垂线');
 const plan={parallel,a,h,q,pose:[12,90,180,-65,145,-30,63,-90,21,0,120,-46][v]};
 if(exam)return {q,art:'',tools:plan};
 return {text:q+' · 图 '+(v+1),steps:[{q,type:'tools',view:'',hint:'查看摆尺位置。',tools:plan,ok:'作图完成！'}]};
}
for(const id of squareTopics)define(id,v=>construction(id,v),12);
function squareLab(plan,exam=false){
 const {parallel,a,h,q}=plan,board=$('#scene'),tools=$('#controls');
 const lib=exam?item:step(),green='#008378',blue='#205be6',ink='#18335a',orange='#d35a07';
 const rad=d=>d*Math.PI/180,U=d=>[Math.cos(rad(d)),Math.sin(rad(d))],V=d=>U(d-90);
 const add=(p,u,t=1)=>[p[0]+u[0]*t,p[1]+u[1]*t],sub=(p,b)=>add(p,b,-1);
 const dotp=(p,u)=>p[0]*u[0]+p[1]*u[1],length=p=>Math.hypot(...p);
 const clamp=(v,x,y)=>Math.max(x,Math.min(y,v));
 const u=U(a),n=V(a),F=[480,parallel?368:316],P=add(F,n,h),L=195;
 const data=parallel?['pick','edge','lay','ruler','brace','lock','slide','trace','complete']:['pick','edge','lay','slide','trace','stamp','mark','complete'];
 const actions={
 pick:['选一件工具，*开始作图*','先找有两条直角边的工具。'],
 edge:['点一条 *直角边*，用它贴住已知直线','小方角旁的两条边都是直角边。'],
 lay:['转动、拖动，让 *选中的边贴住直线*','拖圆钮转尺，拖尺身移动。整条橙色边都要贴住蓝线。'],
 ruler:['再选一件工具，*撑住三角板*','用直尺靠住另一条直角边。'],
 brace:['把直尺靠紧 *另一条直角边*','转动直尺，再拖尺身，让长边从外侧紧靠三角板。'],
 lock:['扶稳直尺，*点固定*','滑动三角板之前，直尺不能动。'],
 slide:parallel?['沿直尺平移，让 *原先贴线的边经过 P*','直尺保持固定，只拖动三角板。']:['沿已知直线滑动，让 *另一条直角边经过 P*','拖三角板，不要转动。让另一条直角边对准点 P。'],
 trace:['沿经过 P 的直角边 *拖动画线*','从这条边的一端画到另一端，要经过 P。'],
 stamp:['还有一步，*选出要补的符号*','在两条垂线的交点处标上直角符号。'],
 mark:['在 *垂足处* 点一下，标出直角','垂足是两条垂线的交点。'],
 complete:['*作图完成*',parallel?'直线经过 P，方向与已知直线相同。':'直线经过 P，交点处已标出直角。']};
 let state='pick',C=[218,227],theta=plan.pose,side=1,B=null,beta=0,drag=null,ghost=false,markDir=[1,1],trace=null,err='',wrongEdge=false;
 if(theta!==12)C=add(add([288,184],U(theta),-65),V(theta),-65);
 const active=()=>!(exam?done:locked);
 const placed=()=>['lock','slide','trace','stamp','mark','complete'].includes(state);
 const along=(c,x,y)=>add(add(c,u,x),n,y);
 const target=()=>along(F,-side*100,0);
 const startOfRuler=()=>along(C,0,-52);
 const coord=(r,t)=>[dotp(sub(r,t),u),dotp(sub(r,t),n)];
 const drawSeg=(b,c,color,w,rest='')=>`<path d="M${b} L${c}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${rest}/>`;
 const ring=(p,r,fill,rest='')=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${rest}/>`;
 const label=(p,s,color,size=25)=>`<text x="${p[0]}" y="${p[1]}" fill="${color}" style="font-size:${size}px" stroke="white" stroke-width="6" paint-order="stroke">${s}</text>`;
 const place=(p,d,sign)=>`translate(${p.join(' ')}) rotate(${d}) scale(${sign} 1)`;
 const rotateKnob=(p,which)=>`<g data-part="${which}" class="grip">${ring(p,28,'#fff','stroke="#3670eb" stroke-width="3"')}<path transform="translate(${p.join(' ')})" d="M11 -6 A13 13 0 1 0 12 6 M11 -17 V-5 H-1" stroke="#2859c9" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>`;
 const setIcon='<path d="M5 6V35H35Z" fill="#bdede4" stroke="#007b72" stroke-width="2.6"/><path d="M5 26H14V35 M12 22V17L18 23Z" stroke="#007b72" stroke-width="2" fill="white"/>';
 const straightIcon='<g transform="rotate(-34 20 20)"><rect x="2" y="13" width="36" height="14" rx="2" fill="#ffe6a1" stroke="#b06a0c" stroke-width="2.3"/><path d="M9 13v8m5-8v5m6-5v8m6-8v5m5-5v8" stroke="#995110" stroke-width="2"/></g>';
 const icons={triangle:setIcon,ruler:straightIcon,pen:'<path d="M5 35L8 25 28 5Q30 3 33 6L35 9 15 30Z" fill="#bcd3ff" stroke="#2455c7" stroke-width="2.5"/><path d="M8 25L15 30M23 10L30 17" stroke="#2455c7" stroke-width="3"/>',stamp:'<path d="M6 4V34H37" fill="none" stroke="#163259" stroke-width="3"/><path d="M6 17H23V34" stroke="#dd560d" stroke-width="4" fill="none"/>',lock:'<rect x="7" y="17" width="26" height="19" rx="4" fill="#008774"/><path d="M13 17V11A7 7 0 0 1 27 11V17" fill="none" stroke="#008774" stroke-width="3"/><path d="M20 24v6" stroke="white" stroke-width="3"/>'};
 document.body.classList.add('sqLab');
 $('section').className='sqArea';
 $('#auto').hidden=true;
 if(!exam){$('#hint').hidden=false;$('#hint').disabled=false;$('#hint').onclick=()=>{if(!locked){ghost=!ghost;paint();tip(actions[state][1])}}}
 const head=parallel?'画平行线':'画垂线';
 $('#title').textContent=head;$('#pack').textContent='垂直与平行';
 board.innerHTML=`<svg class="drawingBoard" viewBox="0 0 960 540" aria-label="${q}" role="application" preserveAspectRatio="xMidYMid meet"><defs>
 <pattern id="faintGrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#dfeaf8" stroke-width="1.3"/></pattern>
 <linearGradient id="acrylic"><stop stop-color="#b5f2e4" stop-opacity=".76"/><stop offset="1" stop-color="#74d9cc" stop-opacity=".55"/></linearGradient>
 </defs><rect width="960" height="540" fill="url(#faintGrid)"/><g id="drawing"></g></svg>`;
 const canvas=$('.drawingBoard'),pic=$('#drawing');
 const button=(id,text)=>`<button type="button" data-instrument="${id}"><svg viewBox="0 0 40 40" aria-hidden="true">${icons[id]}</svg>${text}</button>`;
 tools.innerHTML=`<div class="toolTitle">作图工具</div><div class="toolBox">${button('triangle','三角板')}${button('ruler','直尺')}${button('pen','画线')}${button('stamp','直角符号')}</div><div class="turner"><button data-turn="-5" aria-label="逆时针转 5 度">↶ 5°</button><button data-turn="5" aria-label="顺时针转 5 度">↷ 5°</button></div>${button('lock','固定直尺')}<div class="sqStatus"></div>`;
 const tool=id=>tools.querySelector('[data-instrument="'+id+'"]');
 const segs=()=>[C,add(C,U(theta),side*L),add(C,V(theta),L)];
 const marks=Array.from({length:18},(_,i)=>{const d=(i+1)*10,k=i%5===4?15:8;return `<path d="M${d} -1v-${k} M1 -${d}h${k}" stroke="#217d78" stroke-width="1.45"/>`}).join('');
 function triangle(){
  const [o,b,c]=segs();
  const showA=state==='edge',turning=state==='lay',draw=state==='trace';
  const paintEdge=(p,q,part,color)=>drawSeg(p,q,color,color===green?5:8)+drawSeg(p,q,'transparent',36,'data-part="'+part+'" class="sqEdge"');
  let body=`<g data-part="body" class="sqBody" transform="${place(C,theta,side)}">
   <path d="M0 0H195L0 -195Z M44 -44H99L44 -99Z" fill="url(#acrylic)" fill-rule="evenodd" stroke="#278d86" stroke-width="3.5" stroke-linejoin="round"/>
   <path d="M0 -26H26V0" fill="#ffffff99" stroke="#046758" stroke-width="4"/>${marks}
   <path d="M0 0H195L0 -195Z" fill="transparent"/>
   </g>`;
  body+=paintEdge(b,c,'hyp',wrongEdge?'#d73731':green);
  body+=paintEdge(o,b,'legA',!exam&&!showA&&(!draw||parallel)?orange:green);
  body+=paintEdge(o,c,'legB',!exam&&(['brace','lock'].includes(state)||(!parallel&&['slide','trace'].includes(state)))?orange:green);
  if(turning)body+=rotateKnob(add(add(b,U(theta),-side*24),V(theta),30),'turn');
  if(!exam&&showA)body+=label(add(add(o,U(theta),-20),V(theta),-30),'90°',green,22);
  if(!exam&&['slide','lay'].includes(state)){
   const p=add(add(o,U(theta),side*58),V(theta),58),d=state==='slide'?(parallel?n:u):[1,0];
   body+=`<g pointer-events="none" transform="translate(${p.join(' ')}) rotate(${Math.atan2(d[1],d[0])*180/Math.PI})">${ring([0,0],23,'#007b72')}<path d="M-14 0H14M-6 -8L-14 0L-6 8M6 -8L14 0L6 8" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`
  }
  return body
 }
 function straight(){
  const frozen=placed();let m='';
  for(let i=1;i<37;i++)m+=`<path d="M-1 -${i*10}h-${i%5?10:21}" stroke="#a26c18" stroke-width="1.8"/>`;
  return `<g class="sqRuler" data-part="straight" transform="${place(B,beta,side)}"><rect x="-64" y="-370" width="64" height="370" rx="5" fill="#ffdf91" fill-opacity=".78" stroke="#b77a13" stroke-width="3.6"/>${m}</g>`+
   (frozen?label(add(add(B,U(beta),-side*32),V(beta),55),'锁',green,23):rotateKnob(add(add(B,U(beta),-side*32),V(beta),302),'braceTurn'));
 }
 function ghostArt(){
  if(!ghost||exam)return '';
  const dashed='stroke-dasharray="14 11"';
  if(state==='lay')return drawSeg(target(),add(target(),u,side*L),'#ee9823',12,dashed);
  if(state==='brace')return drawSeg(startOfRuler(),add(startOfRuler(),n,370),'#e78718',11,dashed);
  if(state==='slide')return drawSeg(parallel?along(C,0,h):F,parallel?along(C,side*L,h):add(F,n,L),'#e78718',10,dashed);
  if(state==='mark')return ring(F,36,'#ffc15555','stroke="#ff9c24" stroke-width="3"');
  if(state==='trace')return drawSeg(C,segs()[parallel?1:2],'#ef7511',12,dashed);
  if(state==='edge')return drawSeg(C,segs()[1],orange,9)+drawSeg(C,segs()[2],orange,9);
  return ''
 }
 function paint(){
  const after=['stamp','mark','complete'].includes(state);
  const extent=Math.min(415,148/Math.max(.05,Math.abs(u[1])));
  let g=drawSeg(add(F,u,-extent),add(F,u,extent),blue,6);
  if(after){
   g+=parallel?drawSeg(add(P,u,-extent),add(P,u,extent),green,6):drawSeg(add(F,n,-152),add(F,n,281),green,6);
   if(!parallel&&state==='complete'){
    const x=markDir[0]*28,y=markDir[1]*28;
    g+=`<path d="M${along(F,x,0)} L${along(F,x,y)} L${along(F,0,y)}" fill="none" stroke="#db5b10" stroke-width="5" stroke-linejoin="round"/>`;
    if(h)g+=ring(F,6,ink)+label(along(F,-markDir[0]*35,-33),'H',ink,23)
   }
  }else if(state!=='pick'){
   g+=triangle();if(B)g+=straight()
  }
  g+='<g pointer-events="none">'+ghostArt()+'</g>';
  if(trace)g+=drawSeg(trace[0],trace[1],green,7);
  g+=ring(P,11,'#e8570b','stroke="white" stroke-width="3"')+label(add(P,h===0&&after?[markDir[0]*-36,-28]:[21,-22]),'P','#b74608',30);
  if(!exam&&state==='trace'){
   const endpoint=segs()[parallel?1:2];
   g+=ring(C,13,h===0?'none':'#fff','stroke="#ee791a" stroke-width="5"')+ring(endpoint,13,'#fff','stroke="#ee791a" stroke-width="5"')
  }
  pic.innerHTML=g;
  pic.style.pointerEvents='auto';
  canvas.dataset.state=state;
  if(!exam){
   $('h1').innerHTML=actions[state][0].replace(/\*([^*]+)\*/g,'<em>$1</em>');
   $('#dots').innerHTML='<span>'+head+'　'+Math.min(data.indexOf(state)+1,data.length-1)+' / '+(data.length-1)+'</span>'
  }
  for(const b of tools.querySelectorAll('[data-turn]'))b.disabled=!['lay','brace'].includes(state);
  for(const b of tools.querySelectorAll('[data-instrument]')){
   const name=b.dataset.instrument;
   b.classList.toggle('inUse',name==='triangle'?state!=='pick'&&!after:name==='ruler'?!!B&&!after:name==='lock'?!!B&&placed()&&!after:name==='stamp'?state==='mark':state==='trace'&&!exam);
  }
  tool('lock').lastChild.textContent=B&&placed()&&!after?'已固定':'固定直尺';
  $('.sqStatus').textContent=exam?'拖尺身移动，拖圆钮旋转':state==='complete'?'✓ 作图完成':q;
 }


 function say(text,bad=false){
  if(exam)statusNote(text,bad?'bad':'');else tip(text,bad?'bad':'')
 }
 function reject(reason,wrong=false){
  if(!active())return;
  if(exam){
   if(wrong){err=reason;answer=reason;item.verified=false}
   say(wrong?'本次操作已记录，可清空重做或提交。':'请继续操作，也可以清空重做。',true)
  }else{if(wrong)fail(reason);else say(reason,true)}
 }
 function proceed(s){
  state=s;ghost=false;wrongEdge=false;trace=null;paint();
  if(exam){
   answer=err||(s==='complete'?'已完成作图':s==='stamp'||s==='mark'?'已画线，未标直角':'作图未完成');
   item.verified=s==='complete'&&!err;
   say(err?'有操作需要重做，可清空或提交。':'可继续操作，完成后提交。')
  }else if(s==='complete'){
   lib.ok=actions.complete[1];pass()
  }else say(actions[s][1])
 }
 function noDraw(){
  if(state==='stamp'||state==='mark')reject('请在两条直线的交点处标直角。');
  else if(state==='lock')reject('直尺还没有固定，不能移动三角板。',true);
  else if(state==='slide')reject('尺边还没有经过 P，先平移三角板。',true);
  else reject(parallel?'先让三角板贴住已知直线，再借助固定的直尺平移。':'不能凭眼睛竖着画。先把三角板的一条直角边贴住蓝线。',true)
 }
 function toolAction(name){
  if(!active()||drag||state==='complete')return;
  if(name==='triangle'){
   if(state==='pick')proceed('edge');else if(!exam)say(actions[state][1])
  }else if(name==='ruler'){
   if(state==='ruler'){
    B=along(C,-side*119,-44);beta=a===0?-15:0;
    proceed('brace')
   }else if(!B)reject(parallel?'先让三角板的一条直角边贴住蓝线。':'只用直尺可以连线，但不能确定直角。请选三角板。',true)
  }else if(name==='lock'){
   if(state==='lock')proceed('slide');
   else if(!placed()||!B)reject(parallel?'先把直尺的长边靠紧另一条直角边。':'画垂线要用三角板的两条直角边。',true)
  }else if(name==='stamp'){
   if(state==='stamp')proceed('mark');
   else if(state!=='mark')reject(parallel?'平行线没有交点，不需要直角符号。':'先沿三角板画垂线，再标直角。',true)
  }else if(name==='pen'){
   if(state!=='trace')noDraw();else say(exam?'在图中拖动画线。':actions.trace[1])
  }
 }
 function chooseEdge(part){
  if(part==='hyp'){wrongEdge=!exam;paint();reject('这是斜边。找小方角相接的两条边，选其中一条。',true);return}
  if(!['legA','legB'].includes(part)){reject('请点三角板的一条边。');return}
  side=part==='legA'?1:-1;
  theta=a===0?15:0;C=along(F,-side*120,78);proceed('lay')
 }
 function fitSquare(show){
  const [x,y]=coord(C,F),near=Math.abs(theta-a)<=4;
  if(near&&Math.abs(y)<=19){
   if(parallel&&(-side*x<16||-side*x>L-16)){
    if(show)reject('让 P 对着尺边的中间，再贴蓝线，平移后尺边才能经过 P。');
    return
   }
   theta=a;C=along(F,parallel?x:clamp(x,-202,202),0);
   if(!parallel&&Math.abs(x)<=12){C=[...F];proceed('trace')}else proceed(parallel?'ruler':'slide');return
  }
  if(show&&near&&!exam)say('方向对了，再拖动尺身贴紧蓝线。');else if(show)reject('方向没对齐。转动圆钮，让选中的整条边和蓝线方向相同。')
 }
 function fitBrace(show){
  const [x,y]=coord(B,C),near=Math.abs(beta-a)<=4;
  if(near&&Math.abs(x)<=21&&y>=L+h-391&&y<=17){
   beta=a;B=startOfRuler();proceed('lock');return
  }
  if(show&&near&&!exam)say(Math.abs(x)>21?'方向对了，把直尺移到三角板外侧，两条边贴紧。':'向上或向下调一调，让直尺能托住平移后的三角板。');else if(show)reject('先转动直尺，让长边和另一条直角边方向相同。')
 }
 function snapSlide(){
  const [x,y]=coord(C,F);
  if(Math.abs(parallel?y-h:x)<=17){
   C=parallel?along(F,x,h):[...F];proceed('trace')
  }else reject('三角板还没对准 P，再沿着靠紧的边滑动。')
 }
 function turn(by){
  if(!active()||drag)return;
  if(state==='lay'){theta=clamp(theta+by,-65,65);paint();fitSquare(false)}
  if(state==='brace'){beta=clamp(beta+by,-65,65);paint();fitBrace(false)}
 }
 tools.querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.turn?turn(+b.dataset.turn):toolAction(b.dataset.instrument));
 function xyLocal(ev){
  const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(canvas.getScreenCTM().inverse());return [p.x,p.y]
 }
 function edgeAt(p){
  const ends=segs(),dists=[[0,1,'legA'],[0,2,'legB'],[1,2,'hyp']].map(([i,j,id])=>{
   const v=sub(ends[j],ends[i]),q=sub(p,ends[i]),k=clamp(dotp(v,q)/dotp(v,v),0,1);
   return [length(sub(q,add([0,0],v,k))),id]
  }).sort((a,b)=>a[0]-b[0]);
  return dists[0][0]<26?dists[0][1]:''
 }
 function drawAt(p){
  const dir=parallel?add([0,0],u,side):n;
  const d=dotp(sub(p,C),dir),on=add(C,dir,d);
  return {d,pt:add(C,dir,clamp(d,0,L)),miss:length(sub(p,on))}
 }
 canvas.onpointerdown=e=>{
  if(!active()||drag||e.button!==0||state==='complete')return;
  const start=xyLocal(e),part=e.target.closest('[data-part]')?.dataset.part;
  let mode='';
  if(state==='pick'){noDraw();return}
  if(state==='edge')mode='select';
  if(state==='lay')mode=part==='turn'?'turn':part?'move':'';
  if(state==='ruler'){reject('现在要用直尺撑住另一条直角边。');return}
  if(state==='brace')mode=part==='braceTurn'?'turnR':part==='straight'?'moveR':'';
  if(state==='lock'){reject('要先固定直尺，三角板才能稳稳滑动。',true);return}
  if(state==='slide'){
   if(part==='straight'){reject('直尺已经固定，只移动三角板。',true);return}
   if(!part){reject('拖住三角板的尺身，沿贴紧的边滑动。');return}
   mode='slide'
  }
  if(state==='trace'){
   const z=drawAt(start);
   if(z.miss>27||z.d< -36||z.d>L+36){reject('请沿经过 P 的直角边画线，不能沿斜边或凭眼睛画。',true);return}
   mode='draw';trace=[z.pt,z.pt]
  }
  if(state==='stamp'){reject('先选直角符号，再点垂足。');return}
  if(state==='mark')mode='mark';
  if(!mode){reject(state==='lay'?'拖住三角板中间平移，拖圆钮转动。':'请拖动黄色直尺的尺身或圆钮。');return}
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,start,C:[...C],B:B&&[...B],theta,beta,mode,miss:0};
 };
 function motion(p){
  const d=sub(p,drag.start),m=drag.mode;
  if(m==='move'||m==='moveR'){
   const base=m==='move'?drag.C:drag.B;
   let z=add(base,d);
   z=[clamp(z[0],70,890),clamp(z[1],m==='move'?100:220,502)];
   if(m==='move')C=z;else B=z
  }else if(m==='turn'||m==='turnR'){
   const base=m==='turn'?C:B;
   const ang=v=>Math.atan2(v[1]-base[1],v[0]-base[0])*180/Math.PI;
   const delta=(ang(p)-ang(drag.start)+540)%360-180;
   const value=clamp(Math.round((delta+(m==='turn'?drag.theta:drag.beta))/5)*5,-65,65);
   if(m==='turn')theta=value;else beta=value
  }else if(m==='slide'){
   const [x,y]=coord(add(drag.C,d),F);
   C=parallel?along(F,coord(drag.C,F)[0],clamp(y,0,150)):along(F,clamp(x,-205,205),0)
  }else if(m==='draw'){
   const z=drawAt(p);drag.miss=Math.max(drag.miss,z.miss);trace[1]=z.pt
  }else return;
  paint()
 }
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId)motion(xyLocal(e))};
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const p=xyLocal(e);motion(p);
  const {start,mode,miss}=drag;drag=null;
  if(mode==='select')chooseEdge(edgeAt(start));
  else if(mode==='move'||mode==='turn')fitSquare(true);
  else if(mode==='moveR'||mode==='turnR')fitBrace(true);
  else if(mode==='slide')snapSlide();
  else if(mode==='draw'){
   const [l,r]=[drawAt(start).d,drawAt(p).d].sort((a,b)=>a-b),t=drawAt(P).d;
   const off=miss>29||Math.abs(dotp(sub(p,start),parallel?n:u))>(r-l)*.0787;
   if(off||l>Math.min(t+12,32)||r<Math.max(t-12,L-33)){
    trace=null;paint();reject(off?'笔离开尺边了。沿经过 P 的直角边画。':'从尺边的一头拖到另一头，线要经过 P。',true)
   }else proceed(parallel?'complete':'stamp')
  }else if(mode==='mark'){
   const [x,y]=coord(p,F);
   if(length(sub(p,F))>48){reject('要标在两条线的交点处，这个交点叫垂足。',true);return}
   markDir=[x< -6?-1:1,y< -6||(!h&&x>=-6&&y<=6)?-1:1];proceed('complete')
  }
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  ({C,B,theta,beta}=drag);trace=drag=null;paint()
 };
 if(exam){item.verified=false;answer='未作图';item.notation=()=>err||answer}
 paint();if(!exam)tip(document.body.classList.contains('dual')||innerWidth<=720?'点下方的工具，放到画板上。':'点右边的工具，放到画板上。')
}
