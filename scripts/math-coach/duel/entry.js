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
