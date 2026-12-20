// 每组用两个不同的数，写数时不能从读数题抄答案。
const rwPairs=[
 [60800070,3050080],[32000004,52006007],[100020006,200070001],[7474200,8030050],
 [30040500,75000403],[5060030,40200080],[500080040,600300005],[20703060,9030002],
 [85070000,30002000],[73000608,700900060],[50806004,12030500],[240300500,90704000],
 [400030008,4500090],[7200045,500000007],[90600500,40700060],[6709004,300050080]
];
const rwTests=[
 [8030016,41050608],[62000705,370260],[90100506,32020407],[9004800,6100502],
 [700050002,504000009],[80200040,60300004],[56003000,7030060],[305020006,200040009]
];
const rwParts=n=>String(n).split(/(?=(?:\d{4})+$)/);
const rwLevels=['个级','万级','亿级'];
function rwCuts(n,selected=[],guide=false){
 const s=String(n);
 return '<div class="rwCut" style="--len:'+s.length+'">'+[...s].map((d,i)=>{
  const j=i+1,cut=selected.includes(j),lit=guide&&i>=s.length-4;
  return '<strong class="'+(lit?'counted':'')+'">'+d+'</strong>'+(j<s.length?
   '<button aria-label="从左第 '+j+' 个空隙" aria-pressed="'+cut+'" data-hit="'+j+'"><i></i></button>':'')
 }).join('')+'</div>';
}
function rwBoard(n,stage=-1,complete=false,showZero=false){
 const a=rwParts(n);
 return '<div class="rwBoard">'+a.map((s,j)=>{
  const level=a.length-j-1,active=stage===j;
  const cells=[...s].map((d,k)=>{
   const empty=stage>=0&&j>=stage&&!complete;
   // 这一串零后面还有本级的非零数字，才在这里读一个零。
   const voiced=d==='0'&&(k===0||s[k-1]!=='0')&&/[1-9]/.test(s.slice(k+1));
   const zero=showZero?(voiced?'zero sayZero':'quietZero'):'zero';
   return '<b class="'+(empty?'blank':d==='0'?zero:'')+'">'+(empty?'':d)+'</b>'
  }).join('');
  return '<div class="rwGroup l'+level+(active?' focus':'')+'"><label>'+rwLevels[level]+'</label><div>'+cells+'</div></div>'
 }).join('')+'</div>';
}
function rwChoices(n){
 const text=readCn(n),wrong=[readCn(n+10000),readCn(n+100),readCn(n+10)];
 if(text.includes('零'))wrong.unshift(text.replace('零',''));
 else wrong.unshift(text+'零');
 return [text,...new Set(wrong)].slice(0,4)
}
function rwTabs(phase){
 return '<div class="rwTabs">'+['分级','读数','写数'].map((x,i)=>'<button data-phase="'+i+'" aria-pressed="'+(phase===i)+'">'+(i+1)+'　'+x+'</button>').join('')+'</div>'
}
function rwSteps(v){
 const [n,m]=rwPairs[v],s=String(n),parts=rwParts(m),reading=readCn(n);
 const steps=[],add=(phase,step)=>{step.phase=phase;steps.push(step)};
 const lines=[];
 for(let pos=s.length-4;pos>0;pos-=4){
  const first=!lines.length;
  add(0,hit(first?'从右数四位，点出*分级线*':'再向左数四位，分出*亿级*',
   rwCuts(n,lines,!first),pos,'从右向左数满四位，点数字之间的虚线。','分对了！'));
  lines.push(pos)
 }
 add(1,choose('读一读，要读出*几个“零”*？',rwBoard(n),(reading.match(/零/g)||[]).length,[0,1,2,3],'每级末尾的 0 不读，中间连续的 0 只读一个。'));
 add(1,choose('从高到低，选出*正确读法*',rwBoard(n,-1,false,true),reading,rwChoices(n),'先看亿级和万级，再看个级前面有没有 0。',reading));
 const word='<div class="rwWord">'+readCn(m).replace(/[亿万]/g,x=>'<em>'+x+'</em>')+'</div>';
 parts.forEach((part,j)=>{
  const level=parts.length-j-1;
  const question=part==='0000'?'没有万级的数，*万级怎么写*？':j===0?'看读法，先写*'+rwLevels[level]+'*':'写出*'+rwLevels[level]+'*，写满四位';
  add(2,num(question,word+rwBoard(m,j),part,'',j?'不够四位，前面用 0 补齐。整级没有就写 0000。':'找到最高一级，按读法写出这一段。'))
 });
 add(2,num('合起来，写出*完整的数*',word+rwBoard(m,-1,true),m,'','按从左到右的顺序，连起来写，不丢掉占位的 0。','写对了！'+m+' 读作 '+readCn(m)+'。'));
 return seq('分级读数 '+n+' · 写数 '+readCn(m),...steps);
}
define(82,rwSteps,rwPairs.length);
function rwGuided(){
 const phase=step().phase;
 document.body.classList.add('rw');
 $('#dots').innerHTML=rwTabs(phase);
 if(phase===1&&$('.quietZero')){
  $('#scene').insertAdjacentHTML('beforeend','<div class="rwLegend"><span>橙色读“零”</span>　灰色不读</div>')
 }
 if(phase===0)$('#scene').insertAdjacentHTML('beforeend','<div class="rwWay">←　从右往左数</div>');
 all('[data-phase]').forEach(b=>b.onclick=()=>{
  idx=task.steps.findIndex(x=>x.phase===Number(b.dataset.phase));render()
 });
}
function rwTyped(){
 const cells=all('.rwGroup.focus b');
 cells.forEach((b,i)=>{b.textContent=input[i]||'';b.classList.toggle('zero',input[i]==='0')})
}
function rwGate(v){
 const [n,m]=rwTests[v];
 return {q:'大数的分级与读写',art:'',rw:true,n,m,optsRW:shuffle(rwChoices(n)),cuts:[],read:'',write:'',phase:0,
  a:[rwParts(n).join('｜'),readCn(n),String(m)].join('；')};
}
function rwAnswer(t){
 const num=[...String(t.n)].map((d,i)=>d+(t.cuts.includes(i+1)?'｜':'')).join('');
 answer=t.cuts.length&&t.read&&t.write?[num,t.read,t.write].join('；'):''
}
function rwExamUI(){
 document.body.classList.add('rw');
 const t=item,p=t.phase;
 const scene=$('#scene'),ctrl=$('#controls');
 $('#again').textContent='整题重做';
 $('h1').textContent=['点数字间的空隙，给这个数分级','选择这个数的正确读法','用数字写出这个数'][p];
 $('section').className=p===2?'numeric':'';
 let nav=$('#rwExamNav');
 if(!nav){$('h1').insertAdjacentHTML('beforebegin','<div id="rwExamNav"></div>');nav=$('#rwExamNav')}
 nav.innerHTML=rwTabs(p);
 all('[data-phase]').forEach(b=>b.onclick=()=>{if(!done){t.phase=+b.dataset.phase;rwExamUI()}});
 $('#next').textContent=p===2?'提交整题':'下一项';
 ctrl.innerHTML='';
 if(p===0){
  scene.innerHTML=rwCuts(t.n,t.cuts);
  all('.rwCut button').forEach(b=>b.onclick=()=>{
   if(done)return;
   const x=+b.dataset.hit;
   if(t.cuts.includes(x))t.cuts=t.cuts.filter(c=>c!==x);else t.cuts.push(x);
   b.setAttribute('aria-pressed',String(t.cuts.includes(x)));rwAnswer(t)
  })
 }else if(p===1){
  scene.innerHTML=big(t.n);
  ctrl.innerHTML=div('picks',t.optsRW.map(x=>'<button class="pick long'+(t.read===x?' chosen':'')+'">'+x+'</button>').join(''));
  all('.pick').forEach(b=>b.onclick=()=>{if(done)return;t.read=b.textContent;all('.pick').forEach(x=>x.classList.toggle('chosen',x===b));rwAnswer(t)})
 }else{
  scene.innerHTML=div('rwWord',readCn(t.m))+'<div class="rwResult">'+t.write+'</div>';
  ctrl.innerHTML='<div class="numpad"><div class="keys">'+[1,2,3,4,5,6,7,8,9,'退格',0,'清空'].map(k=>'<button class="key '+(typeof k==='string'?'op':'')+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>rwKey(b.textContent));
 }
 rwAnswer(t)
}
function rwKey(k){
 if(done||item.phase!==2)return;
 if(k==='清空')item.write='';
 else if(k==='退格')item.write=item.write.slice(0,-1);
 else if(/^\d$/.test(k)&&item.write.length<12)item.write+=k;
 else return;
 $('.rwResult').textContent=item.write;
 rwAnswer(item)
}
function rwAdvance(){
 if(item.phase<2){
  if(item.phase===0&&!item.cuts.length||item.phase===1&&!item.read){statusNote('请先完成这一项。');return}
  item.phase++;rwExamUI();return
 }
 if(!answer){statusNote('请完成分级、读数和写数后再提交。');return}
 submitGate()
}
