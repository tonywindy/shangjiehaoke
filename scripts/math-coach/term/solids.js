const oval=(x,y,rx,ry,c,attrs='')=>tag('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+attrs);
const poly=(pts,c,edgeColor='#245398',w=2)=>line('M'+pts.join('L')+'Z',edgeColor,w,c);
function solid(kind,f=.46,vert=false){
 const x=383,r=134,y=250,h=199,t=y-h+f*h,w=kind===1?r*f:r;
 let s='';
 if(kind<2){
  s=oval(x,y,r,36,'#d5eaff',stroke(P));
  if(kind===0)s+=rect(x-r,y-h,r*2,h,'#d4e7ff',0)+ln(x-r,y,x-r,y-h,P,3)+ln(x+r,y,x+r,y-h,P,3)+oval(x,y-h,r,36,'#e9f3ff',stroke(P));
  else s+=line('M'+(x-r)+' '+y+' L'+x+' '+(y-h)+'L'+(x+r)+' '+y,'none',0,'#d4e7ff')+ln(x-r,y,x,y-h,P,3)+ln(x+r,y,x,y-h,P,3);
  s+=line('M'+(x-r)+' '+y+'a134 36 0 0 0 268 0',P,3);
  if(vert)s+=poly(kind===0?[[x-r,y],[x-r,y-h],[x+r,y-h],[x+r,y]]:[[x-r,y],[x,y-h],[x+r,y]],'#ffbd578f',R,4);
  else s+=oval(x,t,w,36*w/r,'#ffcc68cd',stroke(R))+ln(x-w-40,t,x+w+40,t,R,3,dash);
 }else{
  const l=kind===2?180:290,left=365-l/2,j=left+l,top=99,z=top+169*f;
  s=poly([[left,top],[j,top],[j,268],[left,268]],'#e5f0ff')+poly([[left,top],[left+65,54],[j+65,54],[j,top]],'#f1f7ff')+poly([[j,top],[j+65,54],[j+65,223],[j,268]],'#b8d7ff');
  s+=poly(vert?[[left,99],[left+65,54],[j,268]]:[[left,z],[j,z],[j+65,z-45],[left+65,z-45]],'#ffca62c0',R,4);
 }
 return svg(s+txt(666,179,['圆柱','圆锥','正方体','长方体'][kind],27,I),800,314);
}
define(59,v=>{
 const kind=[0,0,1,1,2,3][v],vert=v===1||v===3,name=['圆','长方形','圆','三角形','正方形','长方形'][v],thing=['圆柱','圆锥','正方体','长方体'][kind];
 const cut=vert?'沿穿过底面圆心的竖直面切':'平行于底面切';
 return seq(thing+(vert?'竖切':'横切'),choose('看橙色切面，*怎样切的*？',solid(kind,.5,vert),cut,['沿穿过底面圆心的竖直面切','平行于底面切','沿斜面切'].filter(x=>kind<2||!x.includes('圆心')),'观察切面与底面的位置。'),
 choose('这个切面实际是*什么形状*？',solid(kind,.5,vert),name,['圆','三角形','正方形','长方形（非正方形）'].filter(x=>name!=='长方形'||!x.startsWith('长方形')),'立体图画扁了，要想它平放时的形状。'),
 choose('哪一种切面是正方体切不出来的？',solid(2),'圆',['正方形','三角形','长方形'],'平直的面相交，切面的边都是直线。'))
},6);
define(60,v=>{
 const i=v%2,y=v>1?.64:.8;
 const pair=svg([y,.32].map((f,j)=>group(solid(i,f).replace(/^<svg[^>]+>|<\/svg>$/g,''),'transform="translate('+(j*415-54)+' 34) scale(.59)"')+txt(179+j*415,267,j?'乙':'甲',29)).join(''),800,308);
 return seq((i?'圆锥':'圆柱')+' 横切 '+(v+1),choose('同一个立体，甲和乙*谁的切面大*？',pair,i?'甲大':'一样大',['甲大','乙大','一样大'],'两次都平行底面切，想一想立体上下是否一样粗。'),
 choose('继续向上平移切面，*圆的大小*怎样变？',pair,i?'越来越小':'保持不变',['越来越小','越来越大','保持不变'],'圆柱上下同样粗，圆锥越靠近顶点越细。'))
});
const buildingsData=[
 [[2,1,0],[1,2,1]],[[1,3,2],[0,1,1]],[[0,2,2],[1,1,2]],[[1,2,1],[2,2,0]]
];
function cube(x,y,s,lit=false){
 const l=s,h=s*.48;
 return poly([[x,y],[x+l,y-h],[x,y-2*h],[x-l,y-h]],lit?'#ffeab3':'#cae4ff')+
 poly([[x,y],[x-l,y-h],[x-l,y-h+s],[x,y+s]],lit?'#ffc876':'#7aacf2')+
 poly([[x,y],[x+l,y-h],[x+l,y-h+s],[x,y+s]],lit?'#ffa34f':'#477fc9');
}
function city(a,top=8){
 let s='';
 a.forEach((row,y)=>row.forEach((z,x)=>{
  const cx=200+(x-y)*50,cy=206+(x+y)*24;
  s+=poly([[cx,cy],[cx+50,cy-24],[cx,cy-48],[cx-50,cy-24]],'#eaf2ff','#9eb8dd');
  for(let i=0;i<Math.min(z,top);i++)s+=cube(cx,cy-(i+1)*50,50,i+1===top);
 }));
 return s+txt(95,272,'前排',22,G)+txt(381,213,'后排',22,P)
}
function floorPlan(a,z,x=100,y=50,live=false){
 let s=txt(x+87,y-29,'第 '+z+' 层',23,I);
 a.forEach((r,j)=>r.forEach((n,i)=>{
  const val=n>=z?1:0,xx=x+i*58,yy=y+j*58;
  const c=rect(xx,yy,54,54,val?(live?Y:'#d7eaff'):'white',8,stroke(live?P:'#adcaee'))+txt(xx+27,yy+27,val,29,val?live?R:P:M);
  s+=live?zone(3*j+i,c):c
 }));
 return s+txt(x+84,y+137,'↓ 前排',21,G);
}
function plans(a){let h=Math.max(...a.flat());return svg(many(h,i=>floorPlan(a,i+1,400-(h-1)*122-87+i*244,71)).join(''),800,246)}
function layer(a,z,readBack=false){
 const ans=a.flat().map(n=>+(n>=z)).join('');
 const paint=bits=>{
  const model=a.map((r,j)=>r.map((n,i)=>Math.min(n,z-1)+Number(bits[j*3+i])));
  const board=[bits.slice(0,3),bits.slice(3)].map(row=>row.map(bit=>bit*z));
  const left=readBack?city(a,z):group(city(model,z),'transform="translate(0 69) scale(.72)"')+floorPlan(a,z,307,105);
  return svg(left+floorPlan(board,z,575,105,true)+txt(661,32,readBack?'补出图纸':'点格子搭楼',23,P),800,325);
 };
 return {type:'layer',q:readBack?'看橙色方块，*填第 '+z+' 层图纸*':'照左边图纸，*搭第 '+z+' 层*',paint,ans,view:paint(Array(6).fill(0)),supported:a.flat().map(n=>n>=z-1),hint:'下行是前排。先看后排，从左往右一格一格对照。'}
}
define(61,v=>{
 const a=buildingsData[v],h=Math.max(...a.flat()),n=z=>a.flat().filter(x=>x>=z).length;
 return seq('分层图搭大楼 '+(v+1),choose('图中 1 和 0 各表示什么？',plans(a),'1 有，0 无',['1 无，0 有','1 表示只有一层'],'每一层单独看，下行是前排。'),
 ...many(h,i=>layer(a,i+1)),
 num('全部搭好，*共有几块*？',svg(city(a)+txt(620,166,many(h,i=>n(i+1)).join(' ＋ '),28,P),800,320),sum(a.flat()),'块','把各层的方块数相加。'))
});
function separateRows(a){
 const spread=a.map((row,j)=>txt(48,80+155*j,j?'前排':'后排',22,G)+row.map((h,i)=>{
  const x=132+i*103,y=146+155*j;
  return poly([[x,y],[x+38,y-18],[x,y-36],[x-38,y-18]],'#edf5ff','#acbbcf')+many(h,k=>cube(x,y-(k+1)*38,38,k===h-1)).join('')
 }).join('')).join('');
 return stack(svg(group(city(a),'class="apart"')+group(spread,'class="apart" style="display:none"'),450,315),'<button class="chunk" id="splitRows">分开前后排</button>')
}
define(62,v=>{
 const a=buildingsData[v],total=sum(a.flat()),upper=a.flat().filter(n=>n>0).length;
 return seq('隐藏方块 '+(v+1),num('每一摞只数最上面一块，*数到几块*？',separateRows(a),upper,'块','按“分开前后排”，看橙色方块。每一摞只数一次。'),
 num('一共 '+total+' 块，有几块被压在下面？',frame('最上面一共数到 '+upper+' 块。',svg(city(a),450,315)),total-upper,'块','总数减去顶层各块。'),
 layer(a,2,true),hit('点出第一层*空着的位置*',svg(city(a,1)+floorPlan(a,1,559,92,true),800,310),a.flat().indexOf(0),'前排在下行，找第一层的 0。'))
});
const faces=['红','蓝','绿','黄'],fc=['#bd4126','#185dd6','#00805e','#9b5800'],fb=['#ffded1','#dae9ff','#c8f6e6','#ffe9a6'];
function roll(n,mask=false,turn=false){
 return svg(many(5,i=>{
  let x=77+i*161,k=i%4,r=(k+3)%4;
  const missing=mask&&i===4;
  if(i>=n)return i===n?zone('roll',rect(x-64,76,128,113,L,15,stroke(P))+txt(x,132,'再翻一次',25,P)):'';
  let s=poly([[x-59,102],[x+27,102],[x+57,60],[x-29,60]],missing?Y:fb[k])+poly([[x-59,102],[x+27,102],[x+27,188],[x-59,188]],'#e8f1fc')+poly([[x+27,102],[x+57,60],[x+57,146],[x+27,188]],fb[r])+txt(x,82,missing?'?':faces[k],29,missing?I:fc[k])+dot(x-16,145,8,P);
  if(turn&&i===n-1)s=group(s,'style="transform-origin:'+(x-59)+'px 188px;animation:tumble .55s ease-out both"');
  return s+txt(x,229,'第 '+(i+1)+' 次',22,M)+(i<4?arr(x+58,146,x+93,146,P,3):'')
 }).join('')+txt(398,24,'向右翻滚，只看朝上的面',22,M),800,265)
}
define(63,v=>{
 const k=v+1;
 return seq('翻滚周期，第 '+k+' 次',...many(3,i=>hit('点“再翻一次”，*看上面的颜色*',roll(i+1,false,i>0),'roll','每次向右翻一个面。')),
 choose('继续向右翻，第 5 次*哪一面朝上*？',roll(5,true),faces[0],faces,'向同一个方向翻 4 次，回到原来的面。'),
 num('从第 '+k+' 次开始，下一次'+faces[v]+'面朝上是*第几次*？',stack(roll(5),mini(k+'，'+gap+'，'+(k+8)+'，'+(k+12))),k+4,'次','相邻两次同色面朝上，中间相差 4 次翻滚。'))
});
define(64,v=>{
 const n=[28,30,41,67,100,202][v],r=n%4;
 return seq('正方体向右翻 '+n+' 次',num('每 4 次一轮，*余几次*？',stack(roll(5),mini(n+' ÷ 4 ＝ '+Math.floor(n/4)+' …… '+gap)),r,'次','刚好整除，余数写 0。'),
 choose('第 '+n+' 次*哪一面朝上*？',frame('余数是 '+r+'。',roll(5)),faces[(n-1)%4],faces,'余 0 对应第 4 次，其他余数对应第 1、2、3 次。'))
},6);
