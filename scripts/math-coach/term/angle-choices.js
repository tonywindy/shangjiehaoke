// 认识角：图形和判定共用角度。保留完整题干作为错题回看时的索引。
const angleNames={26:'旋转与五种角',27:'边长与角的大小',28:'角的度量单位'};
const angleChoiceIds=Object.keys(angleNames).map(Number),angleChoiceBank=[];
(()=>{
 const svg=(art,w=320,h=140)=>`<svg viewBox="0 0 ${w} ${h}" class="qDrawing" aria-hidden="true">${art}</svg>`;
 const path=(d,color='#2258c9',width=5,fill='none')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const label=(x,y,t)=>`<text x="${x}" y="${y}" fill="#19375a" font-size="24" font-weight="700" text-anchor="middle">${t}</text>`;
 function put(id,q,key,why,opts,art=''){
  if(new Set([key,...opts]).size!==3||linePictures.has(q))throw Error('认识角题目或选项重复');
  linePictures.set(q,{art});
  angleChoiceBank.push([id,q,key,why,...opts])
 }
 const point=(x,y,r,d)=>[x+r*Math.cos(d*Math.PI/180),y-r*Math.sin(d*Math.PI/180)];
 function angle(x,y,d,len,base=0,r=25){
  const at=(l,t)=>point(x,y,l,base+t),a=at(r,0),b=at(r,d);
  const arc=d===360?`M${a} A${r} ${r} 0 0 0 ${at(r,180)} A${r} ${r} 0 0 0 ${a}`:
   d===90?`M${a} L${at(r*Math.SQRT2,45)} L${b}`:`M${a} A${r} ${r} 0 0 0 ${b}`;
  const sides=path(`M${at(len,0)} L${x},${y} L${at(len,d)}`);
  const arrow=d===360?path(`M${a[0]-8} ${y+12} L${a} l6 13`,'#d9580c',4):'';
  return sides+path(arc,'#d9580c',4)+arrow+`<circle cx="${x}" cy="${y}" r="5" fill="#18355d"/>`
 }
 const kinds=['锐角','直角','钝角','平角','周角'];
 const art=(d,base=0)=>d===360?svg(angle(120,70,360,128,0,53)):svg(angle(d>=120?158:130,119,d,105,base,36));
 const prompts=['图中画的是什么角？','把这个角转斜了，它是什么角？','橙色弧线标出的是什么角？','一条边旋转半圈，形成什么角？','一条边转了一整圈，形成什么角？','这个角属于哪一类？'];
 [[43,0],[90,35],[138,0],[180,0],[360,0],[70,80]].forEach(([d,b],i)=>{
  const k=d<90?0:d===90?1:d<180?2:d===180?3:4;
  put(26,prompts[i],kinds[k],['小于 90° 的角是锐角。','直角是 90°，转动后大小不变。','大于 90°、小于 180° 的角是钝角。','半圈是 180°，形成平角。','一整圈是 360°，形成周角。'][k],[[1,2],[0,2],[0,1],[1,4],[1,3],[1,2]][i].map(j=>kinds[j]),art(d,b))
 });
 put(26,'下面哪个角是钝角？','120°','钝角大于 90°，小于 180°。',['90°','180°']);
 put(26,'分针从 12 走到 3，转过的角是什么角？','直角','从 12 到 3 正好走了四分之一圈。',['锐角','平角']);
 const comparison=['甲大','乙大','一样大'];
 const compare=['甲、乙两个角，哪个大？','比较这两个角的大小。','哪一个角张开得更大？','两条边画得长短不同，哪个角大？','观察甲和乙，哪个角更大？'];
 [[46,60,46,108],[78,60,32,109],[36,105,73,64],[65,102,65,60],[110,67,76,102]].forEach(([a,l,b,m],i)=>{
  const key=comparison[a===b?2:a>b?0:1];
  const fig=svg(angle(40,111,a,l)+angle(210,111,b,m)+label(80,143,'甲')+label(245,143,'乙'),334,152);
  put(27,compare[i],key,a===b?'张开的程度相同，两个角一样大。':(a>b?'甲':'乙')+'张得更开。比角的大小要看张开的程度。',comparison.filter(c=>c!==key),fig)
 });
 put(27,'把一个 45° 角的两条边画得更长，角变成多少度？','45°','只把边画长，张开的程度不变。',['90°','135°']);
 put(27,'把一个角的两条边都画短一些，角的大小怎样变化？','不变','角的大小与两条边画得长短无关。',['变大','变小']);
 const ray=d=>point(160,118,108,d);
 const joined=[0,45,115].map((a,j)=>path(`M160 118 L${ray(a)} A108 108 0 0 0 ${ray([45,115,180][j])}Z`,'white',3,['#76b4ff','#ffd374','#52cbbb'][j])).join('');
 put(27,'把一个三角形的三个角拼在一起，得到什么角？','平角','外侧两条边在一条直线上，合起来是 180°。',['直角','周角'],svg(joined+path('M40 118H280','#18355d',4)));
 put(28,'把一个平角平均分成 180 份，每份是多少度？','1°','平角是 180°，平均分成 180 份，每份是 1°。',['2°','10°']);
 put(28,'图中的角是多少度？','90°','小方角标出直角，直角是 90°。',['45°','180°'],art(90,22));
 put(28,'一个平角相当于几个直角？','2 个','180° 里有 2 个 90°。',['1 个','4 个'],art(180));
 put(28,'转一整圈，转了多少度？','360°','一整圈是一个周角，周角是 360°。',['90°','180°'],art(360));
 put(28,'角的常用度量单位是什么？','度','测量角用度，符号是 °。',['厘米','平方厘米']);
 put(28,'把一个直角平均分成 3 份，每份是多少度？','30°','90° ÷ 3 ＝ 30°。',['45°','60°']);
 put(28,'一个周角里有几个平角？','2 个','一个周角是 360°，一个平角是 180°。',['3 个','4 个']);
 put(28,'把一个周角平均分成 4 份，每份是多少度？','90°','360° ÷ 4 ＝ 90°，每份就是一个直角。',['45°','180°']);
 bank[1]=bank[1].filter(([id])=>!angleChoiceIds.includes(id)).concat(angleChoiceBank)
})();
