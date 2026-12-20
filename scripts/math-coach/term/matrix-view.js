const palette=[['#2259cc','#e3edff'],['#00786b','#d6f6ee'],['#7040c0','#eee7ff'],['#a7480d','#ffecd9']];
const packsOf=b=>[...new Set(topics.filter(t=>t.block===b).map(t=>t.pack))];
const idxOf=t=>topics.indexOf(t);
let block=-1,bundle='',displayTopics=[],columns=[];
function scope(){
 const list=topics.filter(t=>(block===-1||t.block===block)&&(!bundle||t.pack===bundle));
 displayTopics=selectedTopic?[topicOf(selectedTopic)]:list;
 const merged=block===-1?blocks:bundle?[]:packsOf(block);
 columns=bundle?list.map(t=>({text:t.title,key:t.key,items:[idxOf(t)],b:block})):merged.map((text,i)=>({
  text,b:block===-1?i:block,items:list.filter(t=>block===-1?t.block===i:t.pack===text).map(idxOf)
 }));
 if(selectedTopic)columns=[{text:topicOf(selectedTopic).title,key:selectedTopic,b:block,items:[idxOf(topicOf(selectedTopic))]}];
 $('#blocks').innerHTML=['全册总览',...blocks].map((name,i)=>'<button data-block="'+(i-1)+'" aria-pressed="'+(block===i-1)+'">'+name+'</button>').join('');
 $('#packSelect').hidden=block===-1;
 $('#packSelect').innerHTML='<option value="">全部专题</option>'+packsOf(block).map(p=>'<option>'+p+'</option>').join('');
 $('#packSelect').value=bundle;
 $('#focusTopic').hidden=block===-1;
 $('#focusTopic').innerHTML='<option value="">'+(bundle?'本专题全部题型':'选择题型')+'</option>'+[...new Set(list.map(t=>t.pack))].map(p=>'<optgroup label="'+p+'">'+list.filter(t=>t.pack===p).map(t=>'<option value="'+t.key+'">'+t.title+'</option>').join('')+'</optgroup>').join('');
 $('#focusTopic').value=selectedTopic;
 $('#upScope').hidden=block===-1;
 $('#upScope').textContent=selectedTopic?'返回专题':bundle?'返回板块':'返回总览';
 $('#csvClass').textContent=selectedTopic?'导出此题型':bundle?'导出本专题':block>=0?'导出本板块':'导出总览';
}
function completedIn(s,ix){return ix.filter(i=>s.cells[i]===3).length}
function counts(s,ix){return [3,2,1,0,4].map(v=>ix.filter(i=>s.cells[i]===v).length)}
function showSummary(){
 scope();students=calcStudents();
 const total=students.length,n=displayTopics.length,ix=displayTopics.map(idxOf);
 students.forEach(s=>s.sum=completedIn(s,ix));
 const complete=students.filter(s=>s.sum===n).length;
 const count=students.reduce((sum,s)=>sum+s.sum,0);
 $('#classSummary').innerHTML=stat(0,rosters[currentClass]?'班级人数':'暂按 1–50 号，可调整',total,'人')+
 stat(1,n===1?'本题型已掌握':'已掌握全部 '+n+' 项',complete,'人')+stat(2,n===1?'本题型未掌握':'仍有未掌握项',total-complete,'人')+
 stat(3,block<0?'全册掌握率':selectedTopic?'本题掌握率':bundle?'专题掌握率':'板块掌握率',+(count*100/(total*n)).toFixed(1)+'%',count+' / '+total*n+' 项');
 $('#setList').textContent=rosters[currentClass]?'设置名单':'确认班级名单';
 $('#sheetTip').textContent=$('#storageAlert').hidden?(bundle?'点题型看名单，点格子查看错题或确认掌握。':'点表头逐级查看。每格显示已掌握项数，红点表示有需再练的题型。'):'本机保存失败，请先导出表格。';
}
function renderSheet(keep=false){
 const area=$('#sheetArea'),oldPos=[area.scrollLeft,area.scrollTop],n=displayTopics.length;
 const j=topics.findIndex(t=>t.key===selectedTopic);
 const query=$('#lookup').value.trim().replace(/^0+/,'');
 const list=students.filter(s=>(!query||String(s.n)===query)&&(!onlyPending||s.sum<n));
 $('#pending').setAttribute('aria-pressed',String(onlyPending));
 $('#shown').innerHTML='显示 <b>'+list.length+'</b> / '+students.length+' 人'+(onlyPending?'　·　含过关待确认、练习中、需再练和未练习':'');
 if(j>=0){
  const piles=[4,2,1,0,3].filter(v=>!onlyPending||v!==3).map(v=>{
   const group=list.filter(s=>s.cells[j]===v);
   return '<div class="pile"><h3>'+symbols[v]+states[v][0]+' <b>'+group.length+' 人</b></h3><div class="ids">'+(group.map(s=>'<button data-student="'+s.n+'" data-item="'+j+'" class="'+states[v][1]+'">'+s.n+'号'+'</button>').join('')||'<small>无</small>')+'</div></div>';
  });
  area.innerHTML='<div class="focused"><div class="between"><h2>'+topics[j].title+'</h2><button data-topic="">返回专题</button></div>'+piles.join('')+'</div>';
 }else{
  const head=columns.map((col,k)=>{
   const num=students.filter(s=>completedIn(s,col.items)===col.items.length).length;
   return '<th scope="col"><button class="colHead" style="color:'+palette[col.b][0]+';background:'+palette[col.b][1]+'" data-col="'+k+'">'+col.text+' ›<small>'+(col.key?'已会 ':'全会 ')+num+' 人</small></button></th>'
  }).join('');
  const rows=list.slice().sort((a,b)=>ordering===1?a.n-b.n:a.sum-b.sum||a.n-b.n).map(s=>{
   const cells=columns.map((col,k)=>{
    if(col.key){
     const i=col.items[0],v=s.cells[i];
     return '<td><button aria-label="'+s.n+'号，'+topics[i].name+'，'+states[v][0]+'" data-student="'+s.n+'" data-item="'+i+'">'+symbols[v]+'</button></td>';
    }
    const [yes,again,wait,no]=counts(s,col.items),m=col.items.length;
    return '<td><button data-slice="'+k+'" data-person="'+s.n+'" aria-label="'+s.n+'号，'+col.text+'，已掌握'+yes+'项，需再练'+again+'项"><span class="fraction '+(yes===m?'allDone':no===m?'empty':'')+'">'+yes+'<small> / '+m+'</small>'+(again?'<i></i>':'')+'</span></button></td>';
   }).join('');
   return '<tr><th class="rowName" scope="row"><button data-person="'+s.n+'">'+s.n+'号</button></th><td class="rowCount"><b class="'+(s.sum===n?'complete':'')+'">'+s.sum+'</b><small> / '+n+'</small><div class="track"><span style="width:'+s.sum*100/n+'%"></span></div></td>'+cells+'</tr>';
  }).join('');
  area.innerHTML='<table aria-label="全班掌握表" style="min-width:'+(13+columns.length*6.85)+'em"><colgroup><col><col><col span="'+columns.length+'"></colgroup><thead><tr><th class="rowName"><button data-order="1">学号'+(ordering===1?' ↑':'')+'</button></th><th class="rowCount"><button data-order="2">已掌握'+(ordering===2?' ↑':'')+'<small>少的在前</small></button></th>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>'+
  (list.length?'':'<div class="blank"><h3>'+(query?'未找到符合条件的学生':'当前范围全班都已掌握')+'</h3></div>');
 }
 area.scrollTo(...(keep?oldPos:[0,0]));
}
function selectArea(b,p='',key=''){
 block=b;bundle=p;selectedTopic=key;showSummary();renderSheet();
}
function changeTopic(key){
 const t=topicOf(key);selectArea(t?.block??block,t?.pack||bundle,t?.key||'')
}
function openMatrix(reset=false){
 const available=[...new Set(['',currentClass,...Object.keys(rosters),...Object.keys(records).map(id=>id.split('/')[0])])].sort((a,b)=>Number(a)-Number(b));
 $('#classSelect').innerHTML=available.map(v=>'<option value="'+esc(v)+'">'+esc(classNameOf(v))+'</option>').join('');
 $('#classSelect').value=currentClass;
 $('#lookup').value='';onlyPending=false;ordering=1;
 if(reset)selectArea(-1);else{showSummary();renderSheet()}
 if(!matrix.open)matrix.showModal();
}
$('#legend').innerHTML=[3,4,2,1,0].map(v=>'<span class="legendItem">'+symbols[v]+states[v][0]+'</span>').join('');
$('#overview').onclick=()=>{
 const same=[...new Set(seats.filter(s=>s.id).map(s=>s.id.split('/')[0]))];
 if(same.length===1)currentClass=same[0];
 openMatrix(true);
};
$('#classSelect').onchange=e=>{currentClass=e.target.value;saveLists();openMatrix()};
$('#returnCoach').onclick=()=>matrix.close();
$('#blocks').onclick=e=>{const b=e.target.closest('button');if(b)selectArea(+b.dataset.block)};
$('#packSelect').onchange=e=>selectArea(block,e.target.value);
$('#focusTopic').onchange=e=>changeTopic(e.target.value);
$('#upScope').onclick=()=>selectedTopic?changeTopic(''):bundle?selectArea(block):selectArea(-1);
$('#pending').onclick=()=>{onlyPending=!onlyPending;renderSheet()};
$('#lookup').oninput=()=>renderSheet();
$('#sheetArea').onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn)return;
 if(btn.hasAttribute('data-col')){
  const col=columns[+btn.dataset.col];if(col.key)changeTopic(col.key);else if(block===-1)selectArea(col.b);else selectArea(block,col.text);
 }
 else if(btn.hasAttribute('data-topic'))changeTopic(btn.dataset.topic);
 else if(btn.dataset.order){ordering=Number(btn.dataset.order);renderSheet()}
 else if(btn.dataset.person)showPerson(students.find(s=>s.n===Number(btn.dataset.person)),columns[+btn.dataset.slice]);
 else if(btn.dataset.student)editItem(students.find(s=>s.n===Number(btn.dataset.student)),Number(btn.dataset.item));
};
function showPerson(s,col){
 const items=col?col.items.map(i=>topics[i]):displayTopics;
 const names=[...new Set(items.map(t=>t.pack))];
 const parts=names.map(name=>{
  const ix=items.filter(t=>t.pack===name).map(idxOf),[yes,again]=counts(s,ix);
  return '<details class="miniPack" '+(names.length<=4?'open':'')+'><summary>'+name+'　'+yes+' / '+ix.length+(again?'　<span class="again">'+again+' 项需再练</span>':'')+'</summary><div class="ids">'+[4,2,1,0,3].flatMap(v=>ix.filter(i=>s.cells[i]===v).map(i=>'<button data-change="'+i+'" class="'+states[v][1]+'">'+topics[i].title+' · '+states[v][0]+'</button>')).join('')+'</div></details>'
 });
 openPanel(panelHead(nameOf(s.id)+' · 已掌握 '+completedIn(s,items.map(idxOf))+' / '+items.length)+parts.join(''));
 panel.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>{panel.close();editItem(s,Number(b.dataset.change))});
}
