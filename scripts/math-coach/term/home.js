// Classroom home. Only the active catalogue supplies A links and mastery columns.
let category='A',featured=true;
const picks=[[82,34,'0-0','3-0'],[83,84,30,'4-0'],[67,70,85,86],[73,76,74,77]];
const descriptions={
 82:'划分数级，再读数、写数',8:'点出不同的数位，拖动数卡排序',9:'框出要改写的零，选择连接符号',10:'找到决定进舍的那一位',12:'拖动数轴上的两个分界点',14:'框出生日期，找出判断性别的一位',
 31:'圈末尾的零，再添回积里',33:'拖动数位，找第二行起笔格',34:'逐位乘，写进位，再相加',35:'分清中间的零和末尾的零',39:'找积的特征，划去不可能的结果',40:'打开箱和盒，剔除多余条件',
 '0-0':'配尾数，拖动四个加数凑整','1-0':'拖动减数，凑出整百数','1-1':'两个减数凑整十，自己填符号','1-2':'找搭档，连减变成减去一个和',
 '2-0':'找一对能凑整的因数','2-1':'配出两组搭档，补全乘号','2-2':'挑出能凑整的一组再算','2-3':'拆开一个因数，再配对凑整',
 '3-0':'拖动整个乘法项，碰一碰括号里的数','3-1':'同时提取相同因数，核对中间符号','3-2':'把一个数拆成整百数加几或减几','3-3':'补出乘数 1，再提取公因数',
 83:'贴直角边，过点画线，标直角',84:'靠尺、固定、平移，再过点画线',30:'拖动两块三角板，相邻拼或重叠比',29:'估角、移动量角器、选圈读数','4-0':'从 0 开始，分清内圈和外圈','4-1':'对点、对边、描点、画射线',
 41:'从眼睛画过墙顶，找出看不见的球',43:'画光线，标出影子里的小球',57:'按起点依次连，避免重数和漏数',58:'画行车方向，数清车票种类',61:'根据每格层数搭楼，分层看一看',62:'分开前后排，找出压住的方块',63:'滚动、记录，再预测朝上的面',
 65:'合并或移走线段，换个问题再列式',66:'标出已知的路段，求剩下的一段',67:'拖入练习本，换三种问法列式',68:'换单位、平均分，再比每本价格',69:'调到相同时间，再比两人跑多远',70:'让汽车前进，换三种问法列式',85:'画相向箭头，拼出两人合走的路程',86:'画同向箭头，对齐两段路程看差距',72:'移动两只蚂蚁，标出要算的路程',80:'走一圈，累加路程，换算分和秒',
 73:'把生日卡按季节拖进对应的组',76:'看清两端的数，按身高分组',74:'选择每格数量，拖出四条直条',77:'按分段数据画图，比较相差多少'
};
const samples={
 82:'亿┃万┃个',8:'＜',9:'万　亿',10:'≈',12:'●━○',14:'⑰',31:'50×20',33:'24×13',34:'126×23',35:'206×32',39:'？',40:'箱 › 盒',
 '0-0':'8 ＋ 2','1-0':'− (＋)','1-1':'− (＋)','1-2':'− (＋)','2-0':'25×4','2-1':'125×8','2-2':'× × ×','2-3':'56＝8×7',
 '3-0':'8× (　)','3-1':'27×','3-2':'100−1','3-3':'× 1',83:'⊥',84:'∥',30:'30°+45°',29:'∠ ?', '4-0':'angle','4-1':'angle',41:'sight',43:'sight',57:'•─•─•',58:'⇄',61:'cube',62:'cube',63:'↻',65:'━┳━',66:'•─•─•',67:'元 / 本',68:'元 ⇄ 角',69:'米 / 秒',70:'clock',85:'→  ←',86:'→  →',72:'→•←',80:'clock',73:'春　夏',76:'15～19',74:'bars',77:'bars'
};
function lessonCard(t){
 const k=t.id||t.key,v=samples[k],face=motifs[v]?'<svg viewBox="0 0 72 72">'+motifs[v]+'</svg>':`<span style="font-size:${v.length>4?1:v.length<3?1.75:1.18}em">${v}</span>`;
 return `<div class="lessonCard" style="${shade(t.block)}">
 <a class="launch" href="${path(t)}"><div class="thumb">${face}</div><div class="copy"><b>${t.title}</b><small>${descriptions[k]}</small></div><span class="arr">›</span></a>
 <div class="goRow"><a href="${path(t)}">分步练习</a><a href="exam.html#${t.key}">独立过关</a><a href="coach.html#${t.key}">双人辅导</a>${mediaIndex?`<a class="clip" aria-label="${t.title} 视频" href="${mediaIndex}#${t.key}">▷ 视频</a>`:''}</div></div>`
}
function renderCards(list){return list.map(lessonCard).join('')}
// Mixed reading practice is separate from the assessed topics in the class report.
const modelTitle='四种模型混合练习';
const modelKeywords=modelTitle+' 数量关系与解决问题 总量 分量 加减法 总价 数量 单价 总数 份数 每份个数 路程 速度 时间 已知 未知 购物 行程';
function modelCard(){
 return `<a class="modelCard" href="models.html" style="${shade(2)}">
 <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="3" width="19" height="19" rx="5" fill="#7951ce"/><circle cx="35" cy="12" r="10" fill="#ef9945"/><path d="M13 25 24 45H2Z" fill="#219c90"/><path d="m35 24 12 12-12 12-12-12Z" fill="#5186ed"/></svg>
 <span class="copy"><b>${modelTitle}</b><small>10 组共 120 题 · 先选模型，再把数量名称拖到原题中</small></span>
 <span class="startModels">开始练习　›</span></a>`
}
const quickPacks=[
 [[0,'数位与计数'],[1,'大数概念'],[9,'生活中的编码'],[3,'估算与计算器'],[5,'运算顺序与辨析'],[46,'先算哪一步'],[47,'小括号与中括号'],[48,'交换律与验算'],[55,'选对运算律']],
 [[100,'线与距离'],[101,'认识角'],[2,'线与角综合'],[4,'观察范围与位置'],[6,'立体图形'],[10,'数图形'],...[17,18,19,23,26,27,28,42,44,45,56,59,60,64].map(n=>[n])],
 [[7,'数量关系与行程'],[11,'出行导航'],[79],[81]],
 [[8,'数据的表示和分析'],[75],[78]]
];
const quickPool=n=>n===0?bank[0].filter(([id])=>[1,2,3,4,5,11].includes(id)):n===12?bank.flat():n===100?lineChoiceBank:n===101?angleChoiceBank:n<12?bank[n-1]:bank.flat().filter(q=>q[0]===n);
const quickItems=()=>quickPacks.flatMap((arr,b)=>arr.map(([id,name])=>{
 const old=id>=17?retiredTopics.find(x=>x.id===id):null;return {block:b,id,title:name||old.title,old,pool:quickPool(id)}
}));
function duelCard(t){
 const url='duel.html#pool='+t.id+'&from=B'+t.block,src=t.old;
 return `<div class="lessonCard quickCard" style="${shade(t.block)}">
 <a class="launch" href="${url}"><div class="thumb">${t.pool.length} 题</div><div class="copy"><b>${t.title}</b><small>${t.pool.some(q=>linePictures.has(q[1]))?'看图选择':'判断与选择'} · 单人或双人</small></div><span class="arr">›</span></a>
 <div class="goRow"><button data-round="${t.id}">课堂快练</button><a href="${url}&solo=1">单人训练</a><a href="${url}">双人 PK</a>${mediaIndex&&src?`<a href="${mediaIndex}#${src.key}">▷ 视频</a>`:''}</div></div>`
}
function select(b,p,kind='A'){
 block=b;category=kind;featured=!p;pack=p||topics.find(t=>t.block===b).pack;
 $('#query').value='';view(false);
 history.replaceState(null,'','#'+(category==='B'?'B'+b:featured?'A'+b:topics.find(t=>t.pack===pack).key));render()
}
function render(){
 const q=$('#query').value.trim().toLowerCase(),fast=category==='B',items=quickItems(),pool=items.filter(x=>x.block===block),packs=allPacks.filter(p=>topics.some(t=>t.block===block&&t.pack===p));
 $('#frame').style=shade(block);
 $('#blocks').innerHTML=blocks.map((name,i)=>{
  const n=topics.filter(t=>t.block===i).length+Number(i===2);
  return `<button class="block ${!q&&block===i?'on':''}" data-b="${i}" style="${shade(i)}"><svg viewBox="0 0 72 72"><rect width="72" height="72" rx="21" fill="${colors[i][1]}"/>${icon[i]}</svg><div><b>${name}</b><small>${n} 项互动　${items.filter(x=>x.block===i).length} 组快答</small></div></button>`
 }).join('');
 $('#switcher').innerHTML=['A　动手练习','B　判断与选择'].map((s,i)=>`<button data-kind="${i}" class="${!q&&i===Number(fast)?'on':''}">${s}</button>`).join('')+'<button data-kind="2">按单元找题　›</button>';
 $('#packs').innerHTML=fast&&!q?`<div class="pkIntro"><b>双人对战</b><p>两人先填学号，同一组题，顺序不同。</p><p>答对，对方扣 20 点。<br>答错，对方加 10 点。</p><a href="duel.html#pool=12&from=B${block}">全册综合 PK　›</a></div>`:
 ['本板块精选',...packs].map((p,j)=>`<button class="${!q&&(featured?j===0:p===pack)?'on':''}" data-pack="${j?p:''}">${p}<b>${j?topics.filter(t=>t.pack===p).length:'✦'}</b></button>`).join('');
 const list=q?topics.filter(t=>[t.title,t.info,t.pack,t.key,t.unit,blocks[t.block],descriptions[t.id||t.key],t.serial].join(' ').toLowerCase().includes(q)):fast?[]:featured?picks[block].map(getTopic):topics.filter(t=>t.pack===pack);
 const qs=q?items.filter(t=>[t.title,t.old?.info,t.old?.pack,blocks[t.block],t.old?.key].join(' ').toLowerCase().includes(q)):fast?pool:[];
 const showModels=q?modelKeywords.includes(q):block===2&&!fast&&featured;
 $('#label').textContent=q?'全册搜索 · '+(list.length+qs.length+Number(showModels))+' 项':fast?'判断与选择':featured?'本板块精选':pack;
 $('#report').hidden=!!q||fast;$('#report').style.display=q||fast?'none':'inline-flex';
 $('#report').textContent=featured?'本板块掌握表　›':'本专题掌握表　›';
 if(list.length)$('#report').href='coach.html#class-'+(featured?'block-':'pack-')+list[0].key;
 const part=(s)=>`<h3 class="resultsHead">${s}</h3>`;
 $('#cards').innerHTML=((q&&(list.length||showModels)?part('A　动手练习'):'')+(showModels?modelCard():'')+renderCards(list)+(q&&qs.length?part('B　判断与选择'):'')+qs.map(duelCard).join(''))||'<p id="noMatch">没有找到。试试“画角”“相遇”或“竖式”。</p>';
 const next=featured?packs[0]:allPacks[(allPacks.indexOf(pack)+1)%allPacks.length];
 $('#more').textContent='下一专题 · '+next+'　→';$('#more').href='#'+topics.find(t=>t.pack===next).key;$('#more').hidden=!!q||fast;
 $('#duel').href='duel.html#pool=12&from='+(fast?'B'+block:featured?'A'+block:topics.find(t=>t.pack===pack).key)
}
if(mediaIndex)$('#list').insertAdjacentHTML('beforebegin','<a href="'+mediaIndex+'">视频目录</a>');
$('#switcher').onclick=e=>{const m=e.target.closest('[data-kind]')?.dataset.kind;if(m==='2')$('#chapTab').click();else if(m)select(block,null,m==='0'?'A':'B')};
$('#cards').onclick=e=>{const b=e.target.closest('[data-round]');if(!b)return;const t=quickItems().find(t=>t.id===Number(b.dataset.round));startRound(t.pool,null,t.pool,t.title);$('#quiz').showModal()};
$('#blocks').onclick=e=>{let b=e.target.closest('button');if(b)select(+b.dataset.b,null,category)};
$('#packs').onclick=e=>{let b=e.target.closest('button');if(b)select(block,b.dataset.pack)};
function buildLedger(){
 const items=quickItems(),quickByUnit={'1-1':[0],'1-5':[0],'1-6':[9],'1-9':[3],'1-10':[46,47],'1-12':[48,55],'2-1':[17,18],'2-2':[2],'2-3':[2],'2-4':[26,27,28],'2-6':[19,23],'2-7':[56],'2-8':[42,44,45],'2-9':[59,60],'2-10':[64],'3-5':[79,81],'4-2':[75],'4-4':[78]};
 $('#details').innerHTML=units.map((u,i)=>'<h3 style="color:'+colors[i][0]+'">'+u.title+' · '+(topics.filter(t=>t.block===i).length+Number(i===2))+' 项动手练习</h3>'+(i===2?modelCard():'')+u.items.map(([name],j)=>{
 let k=(i+1)+'-'+(j+1),links=topics.filter(t=>t.milestones.includes(k)).map(t=>`<a href="${path(t)}">A · ${t.title}</a>`).join('')+(quickByUnit[k]||[]).map(id=>`<a href="duel.html#pool=${id}">B · ${items.find(t=>t.id===id).title}</a>`).join('');
 return '<div class="line"><b>'+k+'　'+name+'</b><div class="row">'+links+'</div></div>'
 }).join('')).join('');
 $('#milestones').showModal()
}
$('#list').onclick=buildLedger;$('#milestones .title button').onclick=()=>$('#milestones').close();
