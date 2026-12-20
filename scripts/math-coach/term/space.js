function eye(x,y){
 return line('M'+(x-36)+' '+y+'q36 -36 72 0q-36 36 -72 0Z',P,3,'white')+dot(x+6,y,14,P)+dot(x+10,y-4,4,'white')
}
function sight(v,show=false){
 const x=290+v*16,y=164+v*4,o=[85,48+v*4],j=[x,y],end=[x+(300-y)*(x-o[0])/(y-o[1]),300];
 const base=rect(28,300,745,15,'#c4ebd9',5)+ln(28,300,773,300,G,4)+rect(x-24,y,24,300-y,'#ec9950',4)+many(4,i=>ln(x-22,y+i*30,x,y+i*30,'#ffe1ae',3)).join('')+
 (show?ln(...o,...end,P,4)+ln(x,300,end[0],300,R,9)+dot(...end,9,P):'')+eye(...o)+dot(...j,9,R);
 return {base,o,j,end,x}
}
define(41,v=>{
 const {base,o,j,end,x}=sight(v),solved=sight(v,true).base,first=v%2===0;
 const a=[x+72,300],b=[end[0]+88,300],label=first?'甲':'乙';
 return seq('围墙后能看见谁 '+(v+1),pathStep('从眼睛出发，*画到墙的上边缘*',svg(base,800,359),o,j,'从眼睛拖到橙色圆点。'),
 pathStep('沿视线延长，*拖到地面*',svg(base+ln(...o,...j,P,4),800,359),j,end,'顺着刚才的直线画下去。',{tol:36}),
 hit('点出地面上*能看到的点*',svg(solved+zone(first?'乙':'甲',pin(a,first?'乙':'甲',R,34)+dot(...a,29,'transparent'))+zone(label,pin(b,label,G,34)+dot(...b,29,'transparent')),800,365),label,'从墙脚到视线落地点之间被挡住了。'))
});
function compareViews(high,v){
 return svg([0,1].map(i=>{
  if(!high){
   const x=i?257:124,t=27*324/(x-32);
   return group(rect(2,3,394,291,'#f2f7ff',14)+ln(356,16,356,237,M,5)+ln(32,126,356,126-t,P,3)+ln(32,126,356,126+t,P,3)+ln(x,99,x,153,I,9)+ln(356,126-t,356,126+t,R,10)+dot(32,126,10,P)+txt(193,261,['甲','乙'][i],26)+txt(x,69,'挡板',20),'transform="translate('+(i*402)+' 0)"')
  }
  let x=202,y=148,eyeX=high?35:i?93:27,eyeY=high?(i?22:85):45;
  let u=x+(222-y)*(x-eyeX)/(y-eyeY);
  return group(rect(2,3,394,291,'#f2f7ff',14)+ln(19,222,375,222,G)+rect(x-13,y,13,222-y,'#e99549',2)+ln(eyeX,eyeY,u,222,P,3)+ln(x,222,u,222,R,10)+dot(eyeX,eyeY,10,P)+txt(190,261,['甲','乙'][i],26), 'transform="translate('+(i*402)+' 0)"');
 }).join(''),802,300)
}
define(42,v=>{
 const high=v%2===0,bigger=v>=2;
 return seq((high?'登高':'远近')+'观察 '+(v+1),choose('看橙色盲区，哪幅图*挡住的范围更'+(bigger?'大':'小')+'*？',compareViews(high,v),bigger?'甲':'乙',['甲','乙'],'比较两条橙色线的长度。'),
 choose(high?'观察点升高，盲区怎样变？':'挡板向眼睛靠近，屏幕上被挡的范围怎样变？',compareViews(high,v),high?'变小':'变大',['变小','变大','不变'],high?'看视线与地面的交点。':'蓝点是眼睛，右端是屏幕。看橙色线。'))
});
define(43,v=>{
 const o=[65,180],x=322+v*18,a=[x,124],b=[x,236],e=[713,180-56*648/(x-65)],f=[713,360-e[1]];
 const art=grid(800,360)+ln(713,12,713,346,M,5)+ln(...a,...b,R,13)+pin(a,'A')+pin(b,'B',R,31)+eye(...o);
 const cone=line('M'+a+'L'+e+'L'+f+'L'+b+'Z',R,2,'#ffdd9f80');
 const shadow=svg(ln(62,278,744,278,G)+ln(95,70,95,278,M,8)+dot(95,70,22,'#ffc23a')+ln(95,70,715,278,P,3)+ln(405,174,405,278,R,9)+ln(405,278,715,278,'#455d82',10)+txt(404,141,'小树',24,R)+txt(573,311,'影子',24,M),800,345);
 return seq('方格纸盲区 '+(v+1),pathStep('从观察点经过 A，*拖到右边界*',svg(art,800,360),o,e,'视线经过上端点，继续延长。'),
 pathStep('再经过 B，*画另一条边界*',svg(art+ln(...o,...e,P,4),800,360),o,f,'从观察点经过下端点，一直画到右边。'),
 pointStep('点一下*障碍物后面的盲区*',svg(art+ln(...o,...e,P)+ln(...o,...f,P),800,360),[515,180],'在两条视线之间、橙色障碍物右侧。',{check:([a,b])=>a>x&&a<713&&Math.abs(b-180)<56*(a-65)/(x-65),paint:(p,ok)=>ok?cone:dot(...p,12,R)}),
 choose('小树的高度不变，离路灯越近，影子怎样变？',shadow,'越短',['越长','不变'],'灯光沿直线传播，看树顶到地面的那一段。'))
});
const buildings=['红塔','蓝楼','绿树'];
function object(i,x,y,s=1){
 const art=[rect(-18,-35,36,64,'#ffb497',3)+line('M-30 -35L0 -66L30 -35Z',R,2,R)+rect(-7,6,14,23,R,3),
 rect(-26,-38,52,67,'#96bfff',4)+many(4,i=>rect(-17+(i%2)*22,-26+Math.floor(i/2)*22,12,13,'#255fbc',2)).join(''),
 rect(-5,-12,10,41,'#ab6b3f',2)+dot(0,-25,31,G)+dot(-17,-12,17,'#28a88a')][i];
 return group(art,'transform="translate('+x+' '+y+') scale('+s+')"')
}
function bird(v){
 const items=[[235,115],[510,220],[390,158]],coords=[[378,305],[378,35],[95,167],[685,167]];
 const order=[0,1,2].map(i=>(i+v)%3);
 const art=rect(143,62,492,210,'#edf5ff',18)+items.map(([x,y],i)=>object(order[i],x,y,.65)).join('')+coords.map(([x,y],j)=>zone(j,pill(x,y,'甲乙丙丁'[j],P,L,78)+dot(x,y,32,'transparent'))).join('');
 const facing=[[0,2,1],[1,2,0],[0,2,1],[1,2,0]].map(arr=>arr.map(i=>order[i]));
 return {art,order,facing}
}
define(44,v=>{
 const j=v%3,ord=many(3,i=>(i+j)%3),target=ord[v%2?2:0];
 const scene=ln(65,260,740,260,M,3)+ord.map((k,i)=>object(k,160+i*236,120)+ln(160+i*236,164,160+i*236,248,M,3,dash)+zone(i,dot(160+i*236,260,27,L,stroke(P))+txt(160+i*236,260,'甲乙丙'[i],26,P))).join('');
 const rev=v%2===1;
 return seq('拍摄顺序 '+(v+1),hit('正对'+buildings[target]+'拍照，*点出拍摄点*',svg(scene),rev?2:0,'沿着正前方看，找到正对的物体。'),
 fill('从'+(rev?'丙到甲':'甲到丙')+'，*排好正前方的景物*',svg(scene+(rev?arr(655,211,130,211,R):arr(130,211,655,211,R))),[...(rev?[...ord].reverse():ord)].map(i=>'{'+buildings[i]+'}').join(' → '),[],'沿箭头方向逐一经过。'))
});
define(45,v=>{
 const {art,facing}=bird(v%3),j=v,first=facing[j][0],last=facing[j][2],t='甲乙丙丁'[j];
 return seq('从'+t+'看景物 '+(v+1),choose('站在'+t+'面向场地，*最左边*是什么？',svg(art,800,345),buildings[first],buildings,['从下往上看，左手对着图的左边。','从上往下看，左手对着图的右边。','从左往右看，左手对着图的上方。','从右往左看，左手对着图的下方。'][j]),
 fill('从'+t+'走到对面'+('乙甲丁丙'[j])+'，*从左到右排列*',svg(art,800,345),[last,facing[j][1],first].map(x=>'{'+buildings[x]+'}').join(' '),[],'转过身，左右顺序反过来。'))
});
function stations(n,focus=-1,allPaths=false){
 const dx=660/(n-1),x=i=>70+i*dx;
 let art=ln(x(0),229,x(n-1),229,M,4);
 for(let i=0;i<n;i++){
  if(i===focus||allPaths)for(let j=i+1;j<n;j++)art+=line('M'+x(i)+' 222 Q'+((x(i)+x(j))/2)+' '+(205-61*(j-i))+' '+x(j)+' 222',[P,G,R,V][i%4],3);
  art+=markPt([x(i),229],String.fromCharCode(65+i),i===focus?R:P)
 }
 return svg(art,800,296);
}
define(56,v=>{
 const n=v+4,start=[70,200],end=[730,200],travel=v%2;
 const view=svg(ln(70,200,730,200,M)+[0,n-1].map(i=>markPt([70+i*660/(n-1),200],i?'终点':'起点')).join('')+many(n-2,i=>dot(70+(i+1)*660/(n-1),200,13,'white',stroke(P))).join(''));
 return seq((travel?'车站':'钻洞')+'示意图 '+n+' 点',num('把每个'+(travel?'车站':'洞口')+'画成一个点，*需要几个点*？',note('一条直线上有 '+n+' 个'+(travel?'车站，包括起点和终点。':'洞口，任意两个洞口之间都能打通一个直洞。')),n,'个','每个位置只算一次。'),
 pathStep('从起点拖到终点，*画出最长的一段*',view,start,end,'拖过中间各个点，一直画到终点。'),
 num('只数相邻两点间的*小段*，有几段？',stations(n),n-1,'段','两端都有点，段数比点数少 1。'))
});
define(57,v=>{
 const n=4+v;
 return seq(n+' 点数线段',...many(n-1,i=>num('从 '+String.fromCharCode(65+i)+' 向右，*能连几条*？',stations(n,i),n-1-i,'条','只连右边的点，每个点连一次。')),
 num('把各组线段加起来',stack(stations(n,-1,true),mini(many(n-1,i=>n-1-i).join(' ＋ ')+' ＝ '+gap)),n*(n-1)/2,'条','各组相加，不要重复。'))
});
define(58,v=>{
 const n=[6,5,4,7][v],k=n*(n-1)/2;
 return seq(n+' 站车票',num('只从左往右，新增末站后*增加几种票*？',stations(n),n-1,'种','每个老站到新站都有一种。'),
 num('只从左往右，*一共几种票*？',stations(n,-1,true),k,'种','从左往右依次计数。'),
 num('去程、回程分开售票，*共有几种*？',stack(mini('A 到 B 与 B 到 A 是两种票'),stations(n)),2*k,'种','反方向也有同样多的票。'))
});
