// A separate roster lets the teacher see students who have never opened a lesson.
const matrix=$('#matrix'),panel=$('#teacherPanel'),rosterKey=storageKey+'.rosters';
const glyph=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
const states=[
 ['未练习','noMark','<path d="M6 12h12"/>'],
 ['练习中','tryMark','<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'],
 ['需再练','redMark','<path d="M12 5v9M12 18v1"/>'],
 ['已掌握','okMark','<path d="m4.5 12 5 5L20 6"/>'],
 ['过关待确认','readyMark','<path d="M5 21V4h14l-3 5 3 5H5"/>']
];
const symbols=states.map(([,cls,svg])=>'<span class="sym '+cls+'">'+glyph(svg)+'</span>');
const icons=[
 '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 4a4 4 0 0 1 0 8m2 2q4 1 4 6"/>',
 '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 6-6"/>',
 '<path d="M4 5h16v14H4zM8 10h8m-8 4h5M9 3v4m6-4v4"/>',
 '<path d="M3 3v18h18M8 16v-4m5 4V6m5 10V9"/>'
];
let rosters={},currentClass='',selectedTopic='',onlyPending=false,students=[],ordering=1;
function readLists(){
 try{
  const config=JSON.parse(localStorage.getItem(rosterKey)||'{}');
  rosters=config.lists||{};
  currentClass=config.current??(Object.keys(records).sort((a,b)=>records[b].last-records[a].last)[0]?.split('/')[0]||'');
 }catch{warning()}
}
readLists();
function saveLists(){
 try{localStorage.setItem(rosterKey,JSON.stringify({current:currentClass,lists:rosters}))}
 catch{warning()}
}
function getState(t){
 if(!t)return 0;
 if(t.mastered)return 3;
 if(qualifies(t))return 4;
 const mistakes=Object.values(t.wrong||{});
 if(t.reviewNeeded||t.gate?.history[0]?.ok===false||mistakes.some(m=>!m.corrected))return 2;
 return t.completed||mistakes.length?1:0;
}
function classNameOf(c){return c?c+'班':'未填班级'}
function knownNumbers(cls){
 return Object.keys(records).filter(id=>id.split('/')[0]===cls).map(id=>Number(id.split('/')[1]));
}
function calcStudents(){
 const ids=new Set(rosters[currentClass]||Array.from({length:50},(_,i)=>i+1));
 knownNumbers(currentClass).forEach(n=>ids.add(n));
 return Array.from(ids).sort((a,b)=>a-b).map(n=>{
  const id=currentClass+'/'+n,items=records[id]?.topics;
  const cells=topics.map(t=>getState(items?.[t.key]));
  return {n,id,cells,done:cells.filter(v=>v===3).length};
 });
}
function stat(i,label,num,unit){
 return '<div class="stat"><div class="stamp">'+glyph(icons[i])+'</div><div><label>'+label+'</label><div><strong>'+num+'</strong><small>'+unit+'</small></div></div></div>';
}
/* MATRIX VIEW */
function panelHead(text){return '<div class="title"><h2 id="panelTitle">'+esc(text)+'</h2><button class="close">关闭</button></div>'}
function openPanel(html){
 panel.innerHTML=html;panel.querySelector('.close').onclick=()=>panel.close();
 panel.showModal();panel.scrollTop=0;
}
function editItem(s,j){
 const t=topics[j],item=records[s.id]?.topics[t.key],v=s.cells[j];
 const mistakes=Object.values(item?.wrong||{}).sort((a,b)=>b.last-a.last);
 const details=mistakes.map(m=>'<div class="line"><div class="eq">'+esc(m.text)+'</div><small>'+esc(m.msg)+' · '+m.count+' 次 · '+(m.corrected?'已订正':'待订正')+'</small></div>').join('');
 openPanel(panelHead(nameOf(s.id)+' · '+t.name)+'<div class="total"><span class="state '+states[v][1]+'">'+states[v][0]+'</span><span>完成 '+(item?.completed||0)+' 次</span><span>错题 '+mistakes.length+' 道</span></div>'+
  (v===3?'<p>老师确认时间　'+date(item.mastered)+'</p>':'')+
  (details?'<div class="listErr">'+details+'</div>':'')+
  '<h3>老师确认 · '+evidence(item)+'</h3><p class="hint">独立过关累计提交 '+(item?.gate?.count||0)+' 道，答对 '+(item?.gate?.passed||0)+' 道。连续答对 3 道不同题才可确认。</p><div class="btns">'+
  (v===3?'<button data-set="reset" class="plain">撤销掌握</button>':'')+
  '<button class="warn" data-set="'+(item?.reviewNeeded?'reset':'again')+'">'+(item?.reviewNeeded?'撤销再练标记':'标为需再练')+'</button>'+
  (v!==3&&qualifies(item)?'<button class="primary" data-set="yes">确认已掌握</button>':'')+'</div>');
 panel.querySelectorAll('[data-set]').forEach(btn=>btn.onclick=()=>{
  const record=student(s.id),entry=record.topics[t.key]??=emptyTopic();
  if(btn.dataset.set==='yes'&&!qualifies(entry))return;
  if(btn.dataset.set!=='yes'&&entry.gate)entry.gate.run=[];
  entry.gateConfirmed=btn.dataset.set==='yes';
  record.last=Date.now();entry.mastered=btn.dataset.set==='yes'?record.last:0;
  entry.reviewNeeded=btn.dataset.set==='again';
  save();panel.close();showSummary();renderSheet(true);
  seats.filter(seat=>seat.id===s.id).forEach(seat=>{seat.update();if(seat.exam&&seat.info===t)seat.load(t,null,!entry.mastered)});
 });
}
function compactNumbers(ids){
 const ranges=[];
 for(const n of ids){
  const last=ranges.at(-1);
  if(last&&last[1]+1===n)last[1]=n;
  else ranges.push([n,n]);
 }
 return ranges.map(([a,b])=>a===b?a:a+'-'+b).join(', ');
}
function parseNumbers(value){
 const nums=new Set();
 const ranges=value.trim().replace(/[—–~至～]/g,'-').replace(/\s*-\s*/g,'-').split(/[,，、;；\s]+/).filter(Boolean);
 for(const word of ranges){
  if(!/^\d{1,10}(-\d{1,10})?$/.test(word))throw Error('请用数字、逗号或短横线填写学号。');
  const [a,b=a]=word.split('-').map(Number);
  if(a<1||b<a||b-a>=500)throw Error('请检查学号范围，起始号要在前。');
  for(let n=a;n<=b;n++)nums.add(n);
  if(nums.size>500)throw Error('一次最多填写 500 个学号。');
 }
 if(!nums.size)throw Error('请先填入本班的学号。');
 return [...nums].sort((a,b)=>a-b);
}
$('#setList').onclick=()=>{
 openPanel(panelHead('设置班级名单')+
  '<p class="hint">班号与双人辅导一致。之前没填班号，就继续留空。不同班号的记录分开统计。</p>'+
  '<div class="row"><label for="classNumber">班号</label><input id="classNumber" type="text" inputmode="none" maxlength="3" placeholder="选填" value="'+esc(currentClass)+'"></div>'+
  '<p><label for="ranges">全班学号</label><textarea id="ranges" inputmode="none" rows="2">'+(rosters[currentClass]?compactNumbers(rosters[currentClass]):'1-50')+'</textarea></p>'+
  '<small>例如 1-46 或 1-16,18-50。已有记录的学号会自动保留。</small>'+
  '<div class="numbers">'+['1','2','3','4','5','6','7','8','9','0','-','，','退格','清空'].map(k=>'<button'+(k.length>1?' class="util"':'')+'>'+k+'</button>').join('')+'</div>'+
  '<div class="errText" role="status"></div><div class="btns"><button class="primary" id="saveList">保存名单</button></div>');
 const cls=$('#classNumber'),ranges=$('#ranges'),msg=panel.querySelector('.errText');
 let active=ranges;
 const setField=field=>{active=field;for(const input of [cls,ranges])input.classList.toggle('activeField',input===field)};
 for(const field of [cls,ranges]){
  field.onfocus=()=>setField(field);
  field.oninput=()=>{
   if(field===cls){
    cls.value=cls.value.replace(/\D/g,'');
    const key=String(Number(cls.value)||'');
    ranges.value=rosters[key]?compactNumbers(rosters[key]):'1-50';
   }
   preview();
  };
 }
 function preview(){
  try{
   const nums=parseNumbers(ranges.value),key=String(Number(cls.value)||'');
   const total=new Set([...nums,...knownNumbers(key)]).size;
   msg.textContent='';$('#saveList').textContent='保存名单（'+total+' 人）';
  }catch(e){msg.textContent=e.message;$('#saveList').textContent='保存名单'}
 }
 setField(ranges);ranges.setSelectionRange(ranges.value.length,ranges.value.length);preview();
 panel.querySelectorAll('.numbers button').forEach(btn=>{
  btn.onpointerdown=e=>e.preventDefault();
  btn.onclick=()=>{
   const key=btn.textContent;
   if(active===cls&&['-','，'].includes(key))return;
   let a=active.selectionStart,b=active.selectionEnd;
   if(key==='清空')active.value='';
   else{
    if(key==='退格'&&a===b)a=Math.max(0,a-1);
    if(active===cls&&cls.value.length-(b-a)>=3&&key!=='退格')return;
    active.setRangeText(key==='退格'?'':key,a,b,'end');
   }
   active.oninput();
  };
 });
 $('#saveList').onclick=()=>{
  let nums;
  try{nums=parseNumbers(ranges.value)}catch(e){msg.textContent=e.message;return}
  currentClass=String(Number(cls.value)||'');rosters[currentClass]=nums;
  saveLists();panel.close();openMatrix();
 };
};
matrix.addEventListener('close',()=>{
 for(const seat of seats)if(!seat.id){
  const field=seat.find('input[aria-label="班级"]');
  if(field&&!seat.find('input[aria-label="学号"]').value)field.value=currentClass;
 }
});
/* CLASS EXPORT */
window.addEventListener('storage',e=>{
 if(e.key!==storageKey&&e.key!==rosterKey)return;
 if(e.key===storageKey)records=JSON.parse(e.newValue||'{}');
 else readLists();
 if(matrix.open&&!panel.open){showSummary();renderSheet(true)}
 for(const seat of seats)if(seat.id)seat.update();
});
if(currentClass)seats.forEach(seat=>{seat.find('input[aria-label="班级"]').value=currentClass});
if(location.hash.startsWith('#class-')){
 openMatrix();
 const focus=location.hash.slice('#class-'.length).replace(/^(pack-)?k(13|15|16)$/,'pack-k14').replace(/^(pack-)?k3[678]$/,'pack-k39').replace(/k2[012]$/,'k21a').replace(/k2[45]$/,'k25a');
 const ref=focus.replace('pack-','').replace('block-','');
 const t=topics.find(x=>x.key===(classicLinks[ref]||ref));
 if(t&&focus.startsWith('block-'))selectArea(t.block);
 else if(t)selectArea(t.block,t.pack,focus.startsWith('pack-')?'':t.key);
 else if(focus==='4')changeTopic('4-0');
 else if(/^[0-3]$/.test(focus)){const source=topicOf(focus+'-0');selectArea(source.block,source.pack)}
}
