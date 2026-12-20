const deg2rad=Math.PI/180;
const polar=(o,r,a)=>[o[0]+r*Math.cos(a*deg2rad),o[1]-r*Math.sin(a*deg2rad)];
const piArc=(o,r,a,b)=>'M'+polar(o,r,a)+' A'+r+' '+r+' 0 '+(Math.abs(a-b)>180?1:0)+' '+(b>a?0:1)+' '+polar(o,r,b);
function grid(w=800,h=360,g=40){
 return many(Math.floor(w/g)+1,i=>ln(i*g,0,i*g,h,'#dae6f5',1.3)).join('')+many(Math.floor(h/g)+1,i=>ln(0,i*g,w,i*g,'#dae6f5',1.3)).join('')
}
const pin=(p,t,c=R,dy=-31)=>dot(...p,15,c,edge)+txt(p[0],p[1]+dy,t,25,c,'stroke="white" stroke-width="6" paint-order="stroke"');
const markPt=(p,t,c=P)=>dot(...p,11,c,edge)+txt(p[0],p[1]+33,t,24,c);
function lineType(k,y=120,l=140,r=660){
 return ln(l,y,r,y,P,7)+ (k===2?arr(l+45,y,l,y,P,6):dot(l,y,12,R))+(k===0?dot(r,y,12,R):arr(r-45,y,r,y,P,6));
}
define(17,v=>{
 const names=['线段','射线','直线'],a=[(2*v)%3,(2*v+1)%3,(2*v+2)%3];
 const chart=svg(a.map((k,j)=>zone(k,rect(35,10+j*100,730,86,j%2?L:'#f4f9ff',13)+txt(85,j*100+53,'甲乙丙'[j],26,M)+lineType(k,j*100+53,184,698))).join(''));
 return seq('端点和延伸 · '+names[v],hit('点出*'+names[v]+'*',chart,v,'圆点表示端点，箭头表示继续延伸。'),
 num('这条线有*几个端点*？',svg(lineType(v),800,240),2-v,'个','只数实心圆点。'),
 choose('它能怎样延伸？',svg(lineType(v),800,240),['两端都有限','向一端无限延伸','向两端无限延伸'][v],['两端都有限','向一端无限延伸','向两端无限延伸'],'顺着箭头看。'))
},3);
define(18,v=>{
 const a=['A','B','C','D'][v],b=['B','C','D','A'][v],rev=v%2,x=rev?650:150,y=rev?150:650;
 const art=svg(arr(x,145,rev?45:755,145,P,6)+markPt([x,145],a,R)+markPt([y,145],b),800,245);
 const fig=svg(lineType(2,119,65,730)+[185,397,600].map((x,i)=>markPt([x,119],'ABC'[i])).join(''),800,230);
 return seq('射线 '+a+b,fill('读这条射线，*先放端点*',art,'射线 {'+a+'}{'+b+'}',[],'只有一端能无限延伸。'),
 choose('射线 '+a+b+' 和射线 '+b+a+' 相同吗？',art,'不同',['相同'],'交换端点就换了方向。'),
 choose('哪一组的两种写法表示*同一个图形*？',mini('两个字母的位置可以交换吗？'),'线段 AB 与线段 BA',['射线 AB 与射线 BA'],'线段的两个端点不分先后，直线也可以交换两个字母。'),
 num('A、B、C 在同一条直线上，共有几条线段？',fig,3,'条','从 A 出发有 AB、AC，再从 B 出发有 BC。'),
 num('图中有几条直线？',fig,1,'条','延伸后重合的是同一条直线。'))
});
define(19,v=>{
 const a=[133,154],n=[5,7,8,6][v],b=[133+n*63,154];
 const art=ln(...a,300,36,M,4,dash)+ln(300,36,...b,M,4,dash)+pin(a,'A')+pin(b,'B');
 const ruler=rect(65,166,700,94,Y,8,stroke('#e3b441'))+ticks(70,190,11,1,63)+txt(712,237,'厘米',20);
 return seq('两点间距离 '+n+' 厘米',pathStep('从 A 拖到 B，*画最短的路*',svg(art),a,b,'两点之间线段最短。'),
 num('尺子没从 0 开始，*距离是多少*？',svg(ruler+ln(...a,...b,P,6)+art),n,'厘米','右端的读数减去左端的读数。'))
});
define(20,v=>{
 const s=v%2?1:-1,left=[172,160-100*s],mid=[392,160],right=[612,160+100*s],start=[520,160+128/220*100*s],end=[300,160-92/220*100*s];
 const sk=ln(...left,...end,P,6)+ln(...start,...right,P,6);
 const show=ln(70,160,738,160,G,5)+ln(...left,...end,P,6)+pin(end,'A')+dot(680,160,9,G);
 const a=v*17+12,o=[384,160];
 const perp=svg(ln(...polar(o,190,a),...polar(o,190,a+180),P,5)+ln(...polar(o,136,a+90),...polar(o,136,a-90),G,5)+line('M'+polar(o,30,a)+'L'+polar(o,30*Math.SQRT2,a+45)+'L'+polar(o,30,a+90),R,4));
 return seq('延长判断相交 '+(v+1),pathStep('从 A 沿蓝线延长，*找到交点*',svg(show),end,mid,'顺着原来的方向，拖到绿色直线上。',{startTol:31,tol:24}),
 choose('延长后两条直线是什么关系？',svg(ln(70,160,738,160,G,5)+sk+ln(...end,...start,P,5,dash)+dot(...mid,10,R)),'相交',['平行','重合'],'延长后有一个交点。'),
 choose('斜着放，*还互相垂直吗*？',perp,'互相垂直',['相交但不垂直','平行'],'看直角标记，和摆放方向无关。'))
});
function perpendicular(v,outside){
 const o=[400,200],a=[0,25,-25,15][v],q=polar(o,140,a+90),p1=polar(o,140,a-90),h=outside?q:o,end=outside?o:q;
 const A=polar(o,260,a+180),B=polar(o,outside&&v>=2?68:255,outside&&v>=2?a+180:a);
 const base=grid(800,400)+ln(...A,...B,P,6);
 const tri=(opac=1)=>group(line('M'+o+'L'+polar(o,170,a)+'L'+q+'Z','#308e9a',3,'#a5eee3')+line('M'+polar(o,25,a)+'L'+polar(o,25*Math.SQRT2,a+45)+'L'+polar(o,25,a+90),G,4),'opacity="'+opac+'"');
 const check=svg(base+ln(...A,...polar(o,260,a),P,3,dash)+tri(.7)+ln(...q,...p1,R,5)+pin(h,'P'),800,400);
 const ext=outside&&v>=2;
 const lineScene=base+(ext?ln(...B,...polar(o,120,a),P,3,dash):'')+(outside?'':tri(.56))+pin(h,'P',R,35);
 return seq((outside?'过线外点':'过线上点')+'画垂线 '+(v+1),
 ...(ext?[pathStep('线不够长，*沿原方向延长到虚线圈*',svg(base+pin(h,'P')+dot(...B,13,R)+dot(...polar(o,120,a),21,'none',stroke(G)+' '+dash),800,400),B,polar(o,120,a),'从蓝线右端拖到绿色圆圈。')]:[]),
 pathStep(outside?'从 P 拖到蓝线上，*画垂线段*':'从 P 沿三角板的直角边*向上画线*',svg(lineScene,800,400),h,end,'先贴齐一条直角边，沿另一条直角边画。',{tol:outside?21:32,check:p=>outside?dist(p,end)<21:dist(p,h)>94&&Math.abs((p[0]-h[0])*Math.cos(a*deg2rad)-(p[1]-h[1])*Math.sin(a*deg2rad))<16&&p[1]<h[1]}),
 choose('用三角板检查，*要满足哪两点*？',check,'过 P 点，成直角',['过 P 点就行','只要竖着画','成直角就行'],'既要经过指定的点，又要成 90°。'))
}
define(21,v=>perpendicular(v,false));define(22,v=>perpendicular(v,true));
define(23,v=>{
 const x=[300,400,500,350][v],p=[x,56],b=[x,251],ends=[[x-193,251],b,[x+160,251]],art=ln(45,251,755,251,P,6)+pin(p,'P');
 const cand=ends.map((pt,i)=>zone(i,ln(...p,...pt,[M,G,V][i],5)+ln(...p,...pt,'transparent',34)+dot(...pt,11,[M,G,V][i])+txt(pt[0],284,'ABC'[i],27))).join('');
 return seq('点到线的距离 '+(v+1),hit('从 P 到蓝线，*点出最短的线段*',svg(art+cand),1,'看哪一条和蓝线成直角。'),
 pathStep('现在自己从 P 画出*最短路线*',svg(art),p,b,'从点到直线，画垂线段。',{tol:20}),
 choose('两点之间的距离又看哪一条？',svg(pin([222,148],'P')+pin([580,77],'Q')+ln(222,148,580,77,G,5)+ln(222,148,222,77,M,4,dash)+ln(222,77,580,77,M,4,dash),800,230),'线段 PQ 的长度',['两段虚线的总长','竖直的那段长度'],'先分清是点到点，还是点到线。'))
});
define(24,v=>{
 const a=[0,12,-12,6][v],p=[265,92],u=polar(p,255,a),y=[265,198],labels=['甲','乙','丙'],good=v%3;
 const options=many(3,i=>{
  const k=(i-good+3)%3;
  return zone(i,rect(10+i*260,8,248,275,i===1?'#f7faff':'#f3f7ff',13)+group(ln(...p,...u,P,8)+
  (k===0?ln(...y,...polar(y,255,a),G,8):k===1?ln(...y,...polar(y,255,a+21),G,8):ln(...polar(p,90,a),...polar(p,298,a),G,5,dash)),'transform="translate('+(i*260-118)+' 48) scale(.62)"')+txt(i*260+130,244,labels[i],29));
 }).join('');
 return seq('找平行线 '+(v+1),hit('哪一组是*两条不同的平行线*？',svg(options),good,'方向相同、不重合，延长后不会相交。'),
 choose('直线沿原方向平移，位置变了，方向呢？',svg(ln(...p,...u,P,6)+ln(...y,...polar(y,255,a),G,6)+arr(290,116,290,166,M)),'方向不变',['方向改变','一定相交'],'平移不改变方向。'))
});
define(25,v=>{
 const rise=[2,-1,1,-2][v],a=[120,120],b=[320,120+40*rise],p=[400,240],q=[600,240+40*rise],way=rise<0?'上':'下';
 const art=grid(800,400)+ln(...a,...b,P,7)+dot(...a,8,P)+dot(...b,8,P)+pin(p,'P');
 const slide=(z,c)=>line('M'+z+'l200 '+40*rise+' h-200 Z',c,3,'#a6eee460');
 return seq('平行线 向右 5 向'+way+Math.abs(rise),num('沿蓝线向右走 5 格，还要向'+way+'几格？',svg(art,800,400),Math.abs(rise),'格','竖着数两个端点相差几格。'),
 pathStep('从 P 向右 5 格，*画出平行线*',svg(art,800,400),p,q,'右移 5 格，再向'+way+Math.abs(rise)+'格。',{tol:18}),
 pathStep('再试一次，*沿直尺把三角板移到 P*',svg(grid(800,400)+group(slide(a,G),'class="movable"')+ln(112,15,112,378,M,9)+pin(a,'A')+pin([120,240],'P',R,35),800,400),a,[120,240],'从 A 点拖到 P 点，保持三角板方向不变。',{paint:pt=>slide([120,Math.min(265,Math.max(75,pt[1]))],P)}))
});
function angleArt(a,s=0,r=186,drawArc=true){
 const o=[400,222],c=polar(o,r,s),d=polar(o,r,a+s);
 return svg((a===360?dot(...o,73,Y):a&&drawArc?line('M'+o+'L'+polar(o,74,s)+'A74 74 0 '+(a>180?1:0)+' 0 '+polar(o,74,a+s)+'Z','none',0,Y):'')+
 ln(...o,...c,P,7)+ln(...o,...d,R,6)+dot(...o,8,I)+
 (a===360?line(piArc(o,73,s,s+350),G,5)+arr(...polar(o,73,340),...polar(o,73,358),G,4):''),800,310);
}
define(26,v=>{
 const k=[40,90,125,180,360][v],label=['锐角','直角','钝角','平角','周角'][v],o=[400,205],start=[560,205],end=polar(o,160,k);
 return seq('旋转 '+k+'°',...(v<4?[pathStep('从蓝点出发，*把活动边转到圆圈*',svg(ln(...o,...start,P,6)+dot(...start,14,P)+dot(...end,22,'none',stroke(G))+pathGuide(o,160,0,k),800,290),start,end,'把右边的蓝点拖到绿色圆圈里。',{paint:p=>ln(...o,...p,R,6)+dot(...p,10,R)})]:[]),
 choose('转出了*哪一种角*？',frame(k===360?'活动边转了整整一圈。':'看两条边之间张开的部分。',angleArt(k)),label,['锐角','直角','钝角','平角','周角'],'和 90°、180°、360° 比较。'),
 fill('按*从小到大*排列',note('比直角小的是锐角。'),'{锐角}＜{直角}＜{钝角}＜{平角}＜{周角}',[],'把三个特殊角放到正确的位置。'))
},5);
function pathGuide(o,r,a,b){return line(piArc(o,r,a,b),'#81addf',3,'none',dash)}
define(27,v=>{
 const k=32+v*14,small=(x,r,t)=>ln(x,214,x+r,214,P,6)+ln(x,214,...polar([x,214],r,k),R,6)+txt(x+60,256,t);
 const o=[400,234],a=45+v*5,b=65-v*5;
 const wedge=(s,t,c)=>line('M'+o+' L'+polar(o,159,s)+'A159 159 0 0 0 '+polar(o,159,t)+'Z','white',4,c);
 return seq('边长不同的 '+k+'° 角',choose('两条边都变长了，*角变了吗*？',svg(small(131,100,'甲')+small(483,190,'乙')),'一样大',['甲大','乙大'],'只看张开的程度。'),
 pathStep('把橙色角的顶点*拖到圆圈里*',svg(wedge(0,a,'#7faeff')+wedge(a+b,180,'#45bea8')+ln(181,235,619,235,I)+dot(...o,15,'white',stroke(P))+group(wedge(a,a+b,'#ffc362')+dot(...o,12,R),'class="movable" transform="translate(244 -14)"')), [644,220],o,'尖尖的顶点要碰在一起，两条边要对齐。',{paint:p=>group(wedge(a,a+b,'#ffc362')+dot(...o,9,R),'transform="translate('+(p[0]-400)+' '+(p[1]-234)+')"')}),
 choose('把三角形的三个角拼到一起，得到什么角？',svg(wedge(0,a,'#7faeff')+wedge(a,a+b,'#ffc362')+wedge(a+b,180,'#45bea8')+ln(180,235,620,235,I,4)),'平角',['直角','周角','锐角'],'外面两条边合成一条直线。'),
 num('三个角合起来是多少度？',mini(a+'° ＋ '+b+'° ＋ '+(180-a-b)+'° ＝ '+gap),180,'°','一个平角等于两个直角。'))
});
define(28,v=>{
 const a=[90,180,360,180][v],n=[1,2,4,2][v];
 return seq('特殊角 '+a+'° · '+(v+1),num('平角平均分成 180 份，*每份是多少度*？',svg(many(181,j=>ln(...polar([400,251],j%10?199:185,j),...polar([400,251],214,j),j%10?M:P,j%10?1:3)).join('')+ln(175,251,625,251,I,4)+txt(400,210,'180 等份',28,P)),1,'°','180° 平均分成 180 份。'),
 num('图中的角是多少度？',frame(a===360?'绕顶点转一周。':'从蓝色边转到橙色边。',angleArt(a)),a,'°','直角 90°，平角 180°，周角 360°。'),
 num('相当于*几个直角*？',big(a+'°'),n,'个','每个直角 90°。'))
});

define(29,v=>{
 const a=[70,110,35,115,50,140,85,95][v],right=v%3!==1,o=[400,317],start=right?0:180,end=right?a:180-a;
 const rays=ln(...o,...polar(o,302,start),P,7)+ln(...o,...polar(o,308,end),R,6)+dot(...o,10,I);
 const ticks=many(181,i=>ln(...polar(o,282,i),...polar(o,i%10===0?247:i%5?272:258,i),I,i%10?1.3:3)).join('');
 const nums=[191,228].map(r=>many(19,j=>{const d=r===191?j*10:180-j*10;
 return txt(...polar(o,r,j*10),d,18,I,'stroke="white" stroke-width="5" paint-order="stroke"')} ).join('')).join('');
 const tool=ticks+line(piArc(o,283,0,180),P,2)+ln(117,317,683,317,P,2)+nums;
 const given=svg(rays,800,368);
 return seq('估测 '+a+'°，向'+(right?'右':'左'),choose('先估，*比直角大还是小*？',given,a<90?'小于 90°':'大于 90°',['小于 90°','等于 90°','大于 90°'],'想象一条竖直的边。'),
 pathStep('拖动十字，把量角器*中心对准顶点*',svg(rays+group(tool+dot(...o,21,L,stroke(P))+ln(385,317,415,317,P)+ln(400,302,400,332,P),'class="movable" transform="translate(-100 -31)"'),800,368),[300,286],o,'从十字中心拖到顶点。',{paint:p=>group(tool,'transform="translate('+(p[0]-400)+' '+(p[1]-317)+')"')+rays}),
 pointStep('起始边上，*点出要读的 0*',svg(rays+tool,800,368),polar(o,right?191:228,start),'从顶点沿蓝色的边找 0。',{tol:26}),
 num('看另一条边，*量出度数*',svg(rays+tool,800,368),a,'°','检查一下，是锐角还是钝角？'))
},8);
function triangleArt(a,b,sign,joined){
 const part=(o,k,start,c,fill,reverse=false)=>{
  let tip=polar(o,230,start+(reverse?-1:1)*k),end=polar(o,230*Math.cos(k*deg2rad),start);
  return line('M'+o+'L'+tip+'L'+end+'Z',c,4,fill)+(joined?'':txt(...polar(o,72,start+(reverse?-1:1)*k/2),k+'°',22,c));
 };
 if(joined){
  const o=[397,270];
  return svg(part(o,a,0,P,'#d8e7ff')+part(o,b,sign==='＋'?a:0,G,'#6ce2c48c')+line(piArc(o,108,sign==='＋'?0:b,sign==='＋'?a+b:a),R,7)+pill(189,101,'蓝板 '+a+'°',P,L,151)+pill(189,171,'绿板 '+b+'°',G,T,151),800,302)
 }
 return svg(part([91,258],a,0,P,'#d8e7ff')+part([474,258],b,0,G,'#c1f3e4'),800,300)
}
define(30,v=>{
 const [a,b,s]=[[60,45,'＋'],[45,30,'＋'],[45,30,'－'],[60,45,'－'],[60,30,'＋'],[45,45,'＋']][v],k=s==='＋'?a+b:a-b;
 const view=triangleArt(a,b,s,true),origin=[315,264],point=polar(origin,234,a);
 const ruler=svg(poly([origin,point,[point[0],264]],'#daeeff',P,3)+ln(315,264,648,264,P,5)+dot(...origin,13,P)+dot(...point,14,R)+txt(266,262,'O',26)+txt(511,290,'起始边',22,P)+txt(...polar(origin,84,a/2),a+'°',22,P),800,329);
 return seq(a+'° '+s+' '+b+'° 拼叠',pathStep('从 O 沿三角板拖到橙点，*画 '+a+'°*',ruler,origin,point,'蓝点是顶点，沿斜边向橙点画。'),choose('要得到 '+k+'°，*拼在一起还是重叠*？',triangleArt(a,b,s,false),s==='＋'?'拼在一起':'重叠',['拼在一起','重叠'],'相邻的角相加，重叠后看露出的角要相减。'),
 fill('看橙色弧线，*写出算式*',view,a+'°{'+s+'}'+b+'°＝{'+k+'}°',[s==='＋'?'－':'＋',s==='＋'?a-b:a+b],'看是合起来，还是求两个角的差。'),
 choose('一副三角板上能直接找到哪些角？',note('把两块三角板的六个角都想一遍。'),'30°、45°、60°、90°',['30°、45°、75°、90°','30°、60°、120°'],'两块各有一个直角。'),
 num('用 90° 和 30° 拼一个钝角',mini('90° ＋ 30° ＝ '+gap),120,'°','两个角相邻时相加。'))
},6);
