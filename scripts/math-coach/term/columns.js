// Four tabs share a page, but each keeps its original assessment and student key.
const multTopics=/* MULTIPLICATION */,multIds=multTopics.map(t=>t.id);
function multTabs(exam){
 if(!multIds.includes(topic.id))return;
 document.body.classList.add('mult');
 $('#pack').textContent='A 类 · 互动练习';$('#title').textContent='乘法与竖式';
 if(seat)return;
 const bar=document.createElement('div');bar.className='mtabs';
 $('#round').after(bar);
 bar.innerHTML=multTopics.map(t=>`<a href="#${t.key}" aria-current="${topic.id===t.id}">${t.id===35?'含零的乘法':t.title}</a>`).join('');
 if(!exam)window.onhashchange=()=>{
  const t=multTopics.find(t=>'#'+t.key===location.hash)||multTopics[0];
  if(t.id===topic.id)return;
  Object.assign(topic,t);count=0;seen.clear();
  all('.mtabs a').forEach(a=>a.setAttribute('aria-current',a.hash===location.hash||!location.hash&&a===bar.firstChild));
  $('#catalog').href=$('.home').href='../review.html#'+t.key;
  $('#paired').href='../coach.html#'+t.key;$('#classLink').href='../coach.html#class-'+t.key;
  begin(0)
 }
}
const facts={
 31:[[25,40],[150,40],[120,50],[60,300],[250,80],[320,30],[140,60],[50,80],[130,20],[40,700],[125,80],[80,90]],
 33:[[23,14],[45,23],[36,27],[57,46],[68,39],[74,58],[36,24],[29,37],[64,75],[47,52],[96,88],[88,65]],
 34:[[368,27],[486,32],[597,28],[742,39],[269,53],[824,68],[326,42],[789,56],[256,75],[624,15],[184,38],[968,97]],
 35:[[408,23],[240,45],[507,38],[360,28],[603,46],[520,36],[305,74],[470,61],[902,57],[180,39],[406,85],[720,49]]
};
const multPlaces=['个','十','百','千','万','十万'];
const revDigits=n=>[...String(n)].reverse().map(Number);
function stageMult(id,v){
 const [a,b]=facts[id][v],text=a+' × '+b,steps=[];
 const push=(kind,q,ans,hint,props={})=>steps.push({type:'mult',kind,q,ans:String(ans),hint,...props});
 if(id===31){
  const strip=x=>+String(x).replace(/0+$/,''),base=strip(a)*strip(b);
  const zeros=[a,b].flatMap((x,r)=>many(String(x).length-String(strip(x)).length,i=>r+'-'+i));
  push('pick','把两个因数末尾的 *0 点出来*',zeros.join(','),'从每个因数的最右边开始，遇到非零数字就停。');
  push('base','先算 *剩下的两个数* 相乘',base,'保留这一步算出来的所有数字。',{calc:strip(a)+' × '+strip(b)});
  push('append','把圈出的 *0 拖到积的末尾*',zeros.length,'算出来的 0 要保留，圈出的 0 一个都不能少。');
  push('total','写出 *完整的积*',a*b,'把前面算出的积和添上的 0 一起写下来。');
  return {text,a,b,steps,zeros,base}
 }
 const off=+(a%10===0),top=a/(off?10:1),A=revDigits(top),B=revDigits(b);
 if(id===35)push('zero',off?'简便竖式，先点出 *末尾的 0*':'点出 *中间占位的 0*',revDigits(a).indexOf(0),off?'末尾的 0 最后再添。':'中间的 0 也要参与计算。');
 push('align','把 *'+b+'* 拖到竖式里，对齐数位',off,off?'简便写法。把 '+B[0]+' 对准 '+A[0]+'，末尾留出一格。':'把 '+B[0]+' 对准上面的个位。');
 const rows=[[],[],[]];
 for(let r=0;r<3;r++){
  const sumRow=r===2,start=off+(r===1?1:0),n=sumRow?Math.max(rows[0].length,rows[1].length)-off:A.length;
  const rowName=['第一行','第二行','相加'][r];
  if(!sumRow)push('factor','点选 *这一次用来乘的数字*',r,r?'第二次用十位上的数去乘。':'先用个位上的数去乘。',{r});
  if(r===1)push('shift','第二行的末位 *写在哪一列*？',start,'乘的是几十，第二行比第一行左移一格。',{r});
  if(sumRow)push('sign','两行部分积 *用什么符号合起来*？','＋','把两行部分积相加。',{r});
  let carry=0;
  for(let j=0;j<n;j++){
   const c=start+j,x=sumRow?rows[0][c]??0:A[j],y=sumRow?rows[1][c]??0:B[r];
   const result=(sumRow?x+y:x*y)+carry;
   const calc=x+(sumRow?' ＋ ':' × ')+y+(carry?' ＋ '+carry:'');
   const state={r,c,j,calc,carry,rowName};
   push('digit',rowName+'，在 *'+multPlaces[c]+'位* 写几？',result%10,calc+' 的个位写在这一格。',state);
   rows[r][c]=result%10;carry=Math.floor(result/10);
   if(carry){
    if(j===n-1){
     push('digit','还剩 *几* 要写在左边？',carry,'把刚才算出的十位数字写在左边。',{...state,c:c+1,last:true});
     rows[r][c+1]=carry
    }else push('carry','向左边 *进几*？',carry,'写小一点，下一次算完要加上它。',state)
   }
  }
 }
 if(off)push('tail','把末尾的 *0 拖回来*',0,'把原来留出的 0 放到积的个位。',{r:2,c:0});
 return {a,b,text,steps,off,A,B}
}
for(const id of multIds)define(id,v=>stageMult(id,v),facts[id].length);
const mtButton=(label,val,cls='')=>`<button class="mc ${cls}" data-m="${val}">${label}</button>`;
function machinePad(label,expr,fast){
 return `<div class="machine"><div class="mlabel">${label}</div><div class="mcalc">${expr}</div><div class="mkeys">${[1,2,3,4,5,6,7,8,9,'退格',0,'确定'].map(k=>`<button class="${typeof k==='number'?'':k==='退格'?'undo':'go'}" data-digit="${k}" ${fast&&typeof k==='string'?'disabled':''}>${k}</button>`).join('')}</div></div>`
}
function drawMult(){
 const s=step(),{a,b,text,steps,off,A,B}=task,k=s.kind;
 const scene=$('#scene'),panel=$('#controls');
 $('section').className='mwork';
 $('#dots').innerHTML='';
 let partial='',marked=new Set(),grab=null;
 const previous=steps.slice(0,idx);
 const numGrid=['digit','carry','base','total'].includes(k);
 const multi=k==='base'||k==='total';
 const heading=`<div class="mhead"><b>${text}</b><span>第 ${idx+1} / ${steps.length} 步</span></div>`;
 function paint(){
  const ended=locked&&idx===steps.length-1;
  const cur=locked?steps.slice(0,idx+1):previous;
  if(topic.id===31){
   const group=(x,r)=>`<div>${revDigits(x).map((d,i)=>{
    const val=r+'-'+i,isZero=task.zeros.includes(val),lit=marked.has(val)||k!=='pick'&&isZero;
    return mtButton(d,val,lit?(k==='append'&&marked.has(val)?'spent':k==='append'?'movable orange':'orange'):k==='pick'?'selectable':'plain')
   }).reverse().join('')}</div>`;
   const markedLine=div('factors',group(a,0)+' × '+group(b,1));
   const shown=k==='pick'?'':div('smallMult',steps[1].calc+' ＝ '+(k==='base'&&!locked?partial||'？':task.base));
   const tail=k==='append'||k==='total'?div('mtail','＝ '+div('coreProduct',task.base)+many(task.zeros.length,i=>`<span class="zeroDrop ${i<marked.size||k==='total'?'got':''}" data-drop="${i}">${i<marked.size||k==='total'?'0':''}</span>`).join('')):'';
   scene.innerHTML=markedLine+shown+tail+(k==='total'?div('manswer',text+' ＝ '+(partial||'？')):'');
   if(k==='pick')panel.innerHTML=div('mhelp',div('handIcon','0')+'<b>点一点</b><span>已圈出 '+marked.size+' 个 0</span>');
   if(k==='append')panel.innerHTML=div('mhelp',div('handIcon','↓')+'<b>拖一拖</b><span>蓝色的积要完整保留</span>');
  }else{
   const aligned=k!=='align'&&k!=='zero'||locked&&k==='align';
   const row=(label,fn,cls='')=>div('mrow '+cls,'<span>'+label+'</span>'+[4,3,2,1,0].map(fn).join(''));
   const cells=(d,cls='')=>div('mc '+cls,d??'');
   const live=['digit','carry'].includes(k)&&!locked;
   const labelRow=row('',c=>cells(multPlaces[c],live&&c===s.c+Number(k==='carry')?'nowCol':''),'mplaces');
   const topRow=row('',c=>{
    const d=revDigits(a)[c],tail=c===0&&off;
    if(d==null)return cells('');
    if(k==='zero')return mtButton(d,c,locked&&!d?'orange':'selectable');
    if(k==='tail'&&tail&&!locked)return mtButton('0',0,'movable orange');
    const highlighted=live&&s.r<2&&c===s.j+off;
    return cells(d,tail?'spent':highlighted?'blue':d===0?'orange':'')
   });
   const br=row('×',c=>{
    if(!aligned)return k==='align'&&c<revDigits(a).length?`<button class="mc target" data-drop="${c}">?</button>`:cells('');
    const d=B[c-off];
    if(d==null)return cells('');
    if(k==='factor')return mtButton(d,c-off,locked&&c-off===s.r?'orange':'selectable');
    return cells(d,live&&s.r===c-off||k==='shift'&&c===off+1?'orange':'')
   });
   const lines=[0,1,2].map(r=>{
    const targetRow=r===s.r;
    const sign=r===1?(cur.some(x=>x.kind==='sign')?'＋':k==='sign'?'?':''):'';
    return row(sign,c=>{
     const d=cur.find(x=>x.kind==='digit'&&x.r===r&&x.c===c)?.ans;
     if(k==='shift'&&r===1&&!locked)return mtButton('?',c,'target');
     if(k==='tail'&&r===2&&c===0)return locked?cells('0','orange'):`<button class="mc target" data-drop="0">?</button>`;
     const active=targetRow&&live&&k==='digit'&&s.c===c;
     const plus=live&&s.r===2&&r<2&&s.c===c&&d!=null;
     const carry=targetRow&&cur.find(x=>x.kind==='carry'&&x.r===r&&x.c===c-1);
     let badge=carry?`<i class="${c===s.c?'fresh':''}">${carry.ans}</i>`:live&&k==='carry'&&targetRow&&c===s.c+1?'<i class="pending">?</i>':'';
     return cells((active?'?':d??'')+badge,active?'writing':plus?'orange':d!=null?['inkBlue','inkMint','inkFinal'][r]:'')
    },(r===0||r===2?'rule ':'')+(targetRow?'liveRow':''))
   }).join('');
   scene.innerHTML=heading+div('mgrid',labelRow+topRow+br+lines);
   if(!numGrid){
    const show={zero:['0','先找 0','中间的 0 要占位，末尾的 0 可以留到最后。'],align:['','拖动第二个因数','把它的最右一位放进空格。'],factor:['×','点一位数字','在第二个因数里选。'],shift:['↙','点起笔格','选第二行最右边的格子。'],tail:['0','拖回末尾的 0','把橙色的 0 放进最后一格。'],sign:['','选运算符','把两行部分积合起来。']}[k];
    panel.innerHTML=div('mhelp',(k==='align'?mtButton(b,'b','movable factorTile'):k==='sign'?div('msigns',ops.map(t=>mtButton(t,t,'selectable')).join('')):div('handIcon',show[0]))+'<b>'+show[1]+'</b><span>'+show[2]+'</span>');
   }
  }
  if(ended)panel.innerHTML=div('mhelp',div('handIcon','✓')+'<b>完成！</b>'+div('mAnswerFinal',text+' ＝ '+a*b));
  bindTargets()
 }
 function accept(){
  if(locked)return;
  s.ok=idx===steps.length-1?text+' ＝ '+a*b:k==='carry'?'进 '+s.ans+'，下一列别漏加。':'正确！';
  pass();paint()
 }
 function check(val,el){
  if(locked)return;
  if(k==='pick'||k==='append'){
   if(!task.zeros.includes(val)){fail(k==='pick'?'只圈每个因数末尾的 0。':'请拖动橙色的 0。',el);return}
   if(marked.has(val))return;
   marked.add(val);if(marked.size===task.zeros.length)accept();else paint();return
  }
  if(val===s.ans)accept();else fail(null,el)
 }
 function bindTargets(){
  all('.mc[data-m]:not(.movable)').forEach(btn=>btn.onclick=()=>{
   if(['pick','factor','zero','shift','sign'].includes(k))check(btn.dataset.m,btn)
  });
  all('[data-drop]').forEach(el=>el.onclick=()=>{
   if(k==='total'||el.classList.contains('got'))return;
   if(k==='append'){const val=task.zeros.find(v=>!marked.has(v));if(val)check(val,el)}
   else check(el.dataset.drop,el)
  });
  all('.movable').forEach(el=>{
   el.onpointerdown=e=>{
    if(grab||locked||e.button!==0||document.querySelector('.mghost'))return;
    el.setPointerCapture(e.pointerId);const ghost=el.cloneNode(true);
    ghost.classList.add('mghost');document.body.append(ghost);
    grab={id:e.pointerId,ghost};el.classList.add('dragging');move(e)
   };
   const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');
   const move=e=>{
    if(grab?.id!==e.pointerId)return;
    Object.assign(grab.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'});
    const dest=target(e);all('[data-drop]').forEach(x=>x.classList.toggle('hovered',x===dest))
   };
   const release=e=>{
    if(grab?.id!==e.pointerId)return;
    grab.ghost.remove();grab=null;el.classList.remove('dragging');all('.hovered').forEach(x=>x.classList.remove('hovered'))
   };
   el.onpointermove=move;el.onpointercancel=el.onlostpointercapture=release;
   el.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    const drop=target(e);release(e);
    if(drop&&!drop.classList.contains('got'))check(k==='append'?el.dataset.m:drop.dataset.drop,drop);
    else if(k==='append'||k==='tail'){if(document.elementFromPoint(e.clientX,e.clientY)===el)check(el.dataset.m,el)}
   }
  })
 }
 if(numGrid){
  const label=multi?'输入得数':k==='carry'?'写进位':'写'+multPlaces[s.c]+'位';
  panel.innerHTML=machinePad(label,multi?'<span id="mout">？</span>':s.calc+' ＝ ?',!multi);
  const type=t=>{
   if(locked)return;
   if(!multi){if(/^\d$/.test(t))check(t,panel.querySelector('[data-digit="'+t+'"]'));return}
   if(t==='确定'){if(partial===s.ans)accept();else{fail(null,$('#mout'));partial=''}return}
   partial=t==='退格'?partial.slice(0,-1):partial.length<7?partial+t:partial;
   $('#mout').textContent=partial||'？';paint()
  };
  all('[data-digit]').forEach(el=>el.onclick=()=>type(el.dataset.digit));
  s.key=type
 }
 paint();tip(numGrid?(multi?'输入后按确定。':k==='carry'?'点数字，填入橙色的进位圈。':'点数字，写进闪动的格子。'):k==='align'?'拖动数字，或直接点它最右一位要放的格子。':k==='tail'?'把竖式上方的橙色 0 拖到积的个位。':k==='sign'?'在右边选一个运算符。':k==='append'?'把橙色的 0 拖进下方的空格，也可以直接点。':'按题目要求，点选蓝色方格。')
}


// No cues or per-digit scoring until all three rows have been submitted.
function examColumns(){
 const [a,b]=item.factors,scene=$('#scene'),panel=$('#controls'),off=+(a%10===0);
 $('section').className='mwork';
 const work=many(3,()=>Array(5).fill(''));
 let rowIndex=-1,col=-1;
 const row=(label,fn,cls='')=>div('mrow '+cls,'<span>'+label+'</span>'+[4,3,2,1,0].map(fn).join(''));
 const fixed=n=>c=>div('mc',revDigits(n)[c]??'');
 function refresh(){
  const rows=work.map((values,r)=>row(r===1?'＋':'',c=>mtButton(values[c],r+'-'+c,'free '+(r===rowIndex&&c===col?'writing':'')),r===1?'':'rule')).join('');
  scene.innerHTML=div('mhead','<b>'+a+' × '+b+'</b>')+div('mgrid',row('',fixed(a))+row('×',fixed(b))+rows);
  all('.free').forEach(btn=>btn.onclick=()=>{if(done)return;[rowIndex,col]=btn.dataset.m.split('-').map(Number);refresh()});
  $('#mout').textContent=rowIndex<0?'点格子填写':('第 '+(rowIndex+1)+' 行');
  answer=work.every(r=>r.some(Boolean))?work.map(r=>r.slice().reverse().map(x=>x||'·').join('')).join(' / '):'';
  const normal=[a*(b%10),a*Math.floor(b/10)*10,a*b];
  const matches=(r,n,pos)=>work[r].every((x,c)=>x===(String(n).split('').reverse()[c-pos]??''));
  item.verified=matches(2,a*b,0)&&[0,off].some(j=>matches(0,normal[0]/10**j,j)&&[0,1,1+j].some(i=>matches(1,normal[1]/10**i,i)&&Number.isInteger(normal[1]/10**i)))
 }
 function type(t){
  if(done)return;
  if(t==='确定'){$('#next').click();return}
  if(rowIndex<0){statusNote('请先点选要填写的格子。');return}
  if(t==='退格'){if(!work[rowIndex][col]&&col>0)col--;work[rowIndex][col]=''}
  else if(/^\d$/.test(t)){work[rowIndex][col]=t;if(col<4)col++}
  refresh()
 }
 panel.innerHTML=machinePad('独立作答','<span id="mout"></span>',false);
 all('[data-digit]').forEach(el=>el.onclick=()=>type(el.dataset.digit));item.key=type;refresh()
}
