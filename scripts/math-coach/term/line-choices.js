// Diagrams are drawn from the same coordinates that determine the correct choice.
const linePictures=new Map(),lineNames={17:'端点与延伸',18:'射线的读写',19:'两点间的距离',23:'点到直线的距离'};
const lineChoiceIds=Object.keys(lineNames).map(Number);
const lineChoiceBank=[];
const pictureChoice=(q,opt)=>linePictures.get(q)?.choices?.[opt]||'';
(()=>{
 const wrap=(s,w=350,h=110)=>`<svg viewBox="0 0 ${w} ${h}" class="qDrawing" aria-hidden="true">${s}</svg>`;
 const path=(d,c='#2456cc',w=5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/>`;
 const point=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#e35812"/>`;
 const text=(x,y,t,size=25)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#173154" font-family="Arial,Microsoft YaHei" font-weight="700">${t}</text>`;
 function put(id,q,key,why,others,art='',choices=null){
  if(linePictures.has(q)||new Set([key,...others]).size!==3)throw Error('重复的线与距离选项');
  linePictures.set(q,{art,choices});
  lineChoiceBank.push([id,q,key,why,...others])
 }
 const forms=['线段','射线','直线'];
 function line(k,left=false){
  const s=path('M19 26 H301')+(k===0||k===1&&!left?point(19,26):path('M36 13L19 26 36 39'))+
   (k===0||k===1&&left?point(301,26):path('M284 13L301 26 284 39'));
  return wrap(s,320,52)
 }
 const questions=['哪幅图画的是线段？','哪幅图画的是射线？','哪幅图画的是直线？','哪幅图有两个端点？','哪幅图只有一个端点？','哪幅图向两端无限延伸？','哪种线可以量出长度？','哪种线只有一端可以无限延伸？'];
 questions.forEach((q,i)=>{
  const key=forms[i%3],choices=Object.fromEntries(forms.map((name,j)=>[name,line(j,i%2===1)]));
  put(17,q,key,['线段有两个端点，长度可以测量。','射线有一个端点，向一端无限延伸。','直线没有端点，向两端无限延伸。'][i%3],forms.filter(f=>f!==key),'',choices)
 });
 ['AB','CD','MN','PQ','EF','GH','RS','KL'].forEach(([a,b],i)=>{
  const left=i%2===1,x=left?300:50,y=left?96:254,end=left?12:338;
  const art=wrap(path('M'+x+' 71H'+end)+path('M'+(left?30:320)+' 56L'+end+' 71 '+(left?30:320)+' 86')+point(x,71)+point(y,71)+text(x,48,a,31)+text(y,48,b,31));
  const q='图中这条射线怎样读？（'+(left?b+'、'+a:a+'、'+b)+'）';
  put(18,q,'射线 '+a+b,'先读端点 '+a+'，再读经过的点 '+b+'。',['射线 '+b+a,(i%3?'线段 ':'直线 ')+a+b],art)
 });
 [[2,7],[1,8],[4,6],[3,9],[2,6],[3,6]].forEach(([a,b],i)=>{
  let art=`<rect x="9" y="45" width="332" height="61" rx="5" fill="#fff0bd" stroke="#b98318" stroke-width="2"/>`;
  for(let j=0;j<=10;j++){const x=25+30*j;art+=path('M'+x+' 45v17','#94630e',2)+text(x,94,j,22)}
  const name=['AB','CD','EF','MN','PQ','GH'][i];
  art+=path('M'+(25+30*a)+' 39H'+(25+30*b))+point(25+30*a,39)+point(25+30*b,39)+text(25+30*a,25,name[0])+text(25+30*b,25,name[1]);
  put(19,name[0]+'、'+name[1]+' 两点相距几厘米？',b-a+' 厘米','右端刻度减左端刻度，'+b+' − '+a+' ＝ '+(b-a)+'（厘米）。',[b+' 厘米',b-a-1+' 厘米'],wrap(art))
 });
 for(let i=0;i<2;i++){
  const r=['甲','乙','丙'],j=i?2:0;
  const d=['M40 57H310','M40 57Q170 -39 310 57','M40 57L168 100 310 57'];
  const art=wrap(d.map((s,k)=>path(s,['#2456cc','#087b6c','#aa5213'][k],4)+text([210,137,157][k],[51,35,85][k],r[(j+k)%3],21)).join('')+point(40,57)+point(310,57)+text(22,66,'A')+text(328,66,'B'));
  put(19,i?'哪条路线的长度是 A、B 两点间的距离？':'从 A 到 B，哪条路线最短？',r[j],'两点之间，线段最短。',r.filter(x=>x!==r[j]),art)
 }
 const letters=['ABC','DEF','GHK','LMN','QRS','TUV','WXY','BCD'];
 letters.forEach((abc,i)=>{
  const j=[1,0,2,1,2,0,1,2][i],xs=[68,175,282],x=xs[j];
  const base=path('M14 101H336','#173154',3);
  let art=base+xs.map((z,k)=>path('M'+x+' 24L'+z+' 101','#235acb',4)+point(z,101)+text(z,129,abc[k],24)).join('');
  art+=path('M'+x+' 83h'+(j===2?-18:18)+'v18','#d65b10',3)+point(x,24)+text(x+(j===2?-23:23),25,'P',26);
  const targets=[...abc].map(c=>'P'+c);
  const q=(i%2?'哪条线段最短？':'哪条线段的长度是 P 到直线的距离？')+'（'+abc+'）';
  put(23,q,targets[j],'P'+abc[j]+' 与直线垂直。垂线段最短，它的长度就是点到直线的距离。',targets.filter((_,k)=>k!==j),wrap(art,350,137))
 });
 bank[1]=bank[1].filter(([id])=>!lineChoiceIds.includes(id)).concat(lineChoiceBank);
})();
function linePrompt(q){return q.replace(/（[A-Z、]+）$/,'')}
function addLineArt(parent,q){
 const fig=linePictures.get(q);
 if(!fig?.art)return;
 const el=document.createElement('div');el.className='lineReview';el.innerHTML=fig.art;parent.append(el)
}
