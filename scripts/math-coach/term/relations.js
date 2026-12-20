function barModel(labels,top,ratio=.47){
 let x=80,w=640,b=x+w*ratio;
 return svg(ln(x,74,x+w,74,M,3)+ln(x,59,x,88,M,3)+ln(x+w,59,x+w,88,M,3)+txt(400,36,top,31,V)+rect(x,103,b-x-3,91,'#e3ebff',14)+rect(b+3,103,x+w-b-3,91,'#dcf6ef',14)+txt((x+b)/2,148,labels[0],28,P)+txt((x+w+b)/2,148,labels[1],28,G),800,224)
}
define(65,v=>{
 const a=120+v*15,b=80+v*5,c=a+b,d=90+v*10;
 const model=barModel([a+' 本',b+' 本'],c+' 本',a/c);
 return seq('图书总数 '+c,choose('两个班合起来，*哪个数是总量*？',model,c,[a,b],'看横跨两段的那条线。'),
 fill('总量减去一个分量，求另一个',model,'{'+c+'}{－}'+a+'＝{'+b+'}',['＋'],'先写总量。'),
 fill('交换两个分量，再写一个减法',model,'{'+c+'}{－}'+b+'＝{'+a+'}',['＋'],'另一个分量放在减号后。'),
 choose('再加上三班，'+c+' 本现在是什么？',barModel([c+' 本',d+' 本'],'全年级 '+(c+d)+' 本',c/(c+d)),'分量',['总量'],'看这次求的是哪一部分的合计。'))
});
define(66,v=>{
 const a=210+20*v,b=130+10*v,c=260+25*v,total=a+b+c;
 let x=80,u=x+640*a/total,w=x+640*(a+b)/total;
 const art=svg(ln(80,151,720,151,P,7)+[80,u,w,720].map((x,i)=>dot(x,151,11,V)+txt(x,196,['家','邮局','书店','学校'][i],25)).join('')+
 txt((x+u)/2,113,a+' 米',25,P)+txt((u+w)/2,113,b+' 米',25,P)+txt((w+720)/2,113,'？米',27,R)+txt(400,42,'全程 '+total+' 米',30,V),800,242);
 return seq('家到学校 '+total+' 米',num('从家到书店，*走了多少米*？',art,a+b,'米','前两段相加。'),
 fill('剩下的一段，*用什么算式*？',art,'{'+total+'}{－}('+a+'{＋}'+b+')',[a,'×'],'全程减去前两段的和。'),
 num('书店到学校还剩多少米？',stack(art,calcView(total,'－',a+b)),c,'米','大数减小数。'))
});
const relationFill=(...args)=>({...fill(...args),commute:args[2].includes('{×}')});
function receipt(item,a,b,c,units=['元','件','元']){
 return svg(rect(72,18,656,250,'#fcf9f3',19,stroke('#e6d8c3'))+txt(400,54,'校园商店  ·  '+item,28,'#7d4f17')+ln(110,89,690,89,'#dcccae',3,dash)+[a,b,c].map((n,j)=>txt(200+j*200,129,['单价','数量','总价'][j],25,M)+txt(200+j*200,201,n+units[j],36,n==='？'?R:V)).join(''),800,295);
}
define(67,v=>{
 const p=[12,18,24,32,45,16][v],n=[16,15,20,18,12,25][v],values=[p,n,p*n],i=[2,1,0][v%3],names=['单价','数量','总价'],unit=['元','本','元'],a=i===2?0:2,b=i===1?0:1,s=i===2?'×':'÷';
 const item='练习册',r=receipt(item,...values.map((x,j)=>i===j?'？':x),unit);
 return seq('练习册 '+p+'元 × '+n+' 本，求'+names[i],relationFill('先选关系式，*求'+names[i]+'*',r,names[i]+'＝{'+names[a]+'}{'+s+'}{'+names[b]+'}',[s==='×'?'÷':'×',names[i]],'总价是单价和数量的积。求其中一项时，用总价除以另一项。'),
 num('列式计算，*带上单位*',stack(r,calcView(values[a],s,values[b])),values[i],unit[i],'求数量或单价时，用总价作被除数。'),
 choose('把结果代回去，*哪一个式子能验算*？',receipt(item,...values,unit),p+' × '+n+' ＝ '+p*n,[p+' ＋ '+n+' ＝ '+p*n,p*n+' × '+n+' ＝ '+p],'单价乘数量等于总价。'))
},6);
define(68,v=>{
 const n=[10,8,5,4][v],money=[25,24,18,14][v],other=[28,26,40,32][v],p=money*10/n;
 const view=table([['商店','整包本数','售价'],['甲店',n+' 本',money+' 元'],['乙店','1 本',other+' 角']]);
 return seq('甲店 '+n+' 本 '+money+' 元与乙店 '+other+' 角',num('先换成同一单位，'+money+' 元是*多少角*？',view,money*10,'角','1 元是 10 角。'),num('甲店*每本几角*？',stack(view,mini('总价 ÷ 数量 ＝ 单价')),p,'角','总角数除以本数。'),
 choose('比较每本的价钱，*哪家便宜*？',flow(metric('甲店每本',p+' 角'),metric('乙店每本',other+' 角',G)),p<other?'甲店':'乙店',['甲店','乙店','一样'],'比较同一种单位。'),
 fill('把每本 '+p+' 角*换成元和角*',mini('10 角 ＝ 1 元'),'{'+Math.floor(p/10)+'} 元 {'+p%10+'} 角',[p,1],'满 10 角进 1 元。'),
 num('换个情境，每盒 '+n+' 支，'+other+' 盒共多少支？',barModel([n+' 支','其余 '+(other-1)+' 盒'],'共 '+other+' 盒',.34),n*other,'支','一份量乘份数等于总量。'))
});
function route(speed,time,dist,unit='千米',t='时'){
 const n=Number(time)||4;
 return svg(ln(70,155,730,155,V,6)+many(n+1,i=>dot(70+660*i/n,155,9,V,edge)).join('')+arr(75,108,70+660/n,108,P,4)+txt(400,42,'速度 '+speed+' '+unit+'/'+t,31,V)+txt(400,204,'路程 '+dist+' '+unit,28,I)+txt(400,255,'用时 '+time+' '+t,24,G),800,295)
}
define(69,v=>{
 const a=4+v,b=[210,330,420,390][v],m=a*60;
 const view=table([['同学','时间','路程'],['小红','1 分',b+' 米'],['小军','1 秒',a+' 米']]);
 return seq(a+' 米/秒 与 '+b+' 米/分',choose('“'+a+' 米/秒”怎样读？',big(a+' 米/秒'),a+' 米每秒',[a+' 秒每米',a+' 米每分'],'斜线读作“每”。'),
 fill('每小时行 '+(a*10)+' 千米，*写成速度*',note('单位时间内走的路程就是速度。'),(a*10)+' {千米}{/}{时}',['分','米'],'路程单位在前，时间单位在后。'),
 num('统一成每分钟，小军*每分跑几米*？',view,m,'米/分','1 分＝60 秒。'),
 choose('比较速度，*谁更快*？',flow(metric('小红',b+' 米/分'),metric('小军',m+' 米/分',G)),b>m?'小红':'小军',['小红','小军','一样快'],'用同一时间单位比较。'))
});
define(70,v=>{
 const speed=[60,80,75,90,45,65][v],t=v%3+3,d=speed*t,values=[speed,t,d],i=[2,1,0][v%3],a=i===2?0:2,b=i===1?0:1;
 const names=['速度','时间','路程'],s=i===2?'×':'÷';
 const art=route(...values.map((x,j)=>j===i?'？':x));
 return seq('行程 '+speed+' 千米/时 × '+t+' 时，求'+names[i],relationFill('求'+names[i]+'，*补出关系式*',art,names[i]+'＝{'+names[a]+'}{'+s+'}{'+names[b]+'}',[s==='×'?'÷':'×',names[i]],'路程＝速度×时间。'),
 num('算出'+names[i],stack(art,mini(values[a]+' '+s+' '+values[b])),values[i],['千米/时','时','千米'][i],'时间和速度分别表示份数和每份量。'),
 num('核对一下，多行 1 时能到多少千米？',route(speed,t,d),d+speed,'千米','再增加一小时的路程。'))
},6);
function meeting(a,b,d,phase=0,minutes=1,u='米',time='分'){
 const x=85,y=710,r=(y-x)/d,l=x+a*minutes*r,h=y-b*minutes*r;
 const p=ln(x,165,y,165,M,4)+txt(x,215,'甲地',26,P)+txt(y,215,'乙地',26,G)+dot(x,165,10,P)+dot(y,165,10,G)+txt(396,40,'相距 '+d+' '+u,28,V)+
 txt(175,95,a+' '+u+'/'+time,26,P)+txt(620,95,b+' '+u+'/'+time,26,G);
 return svg(p+(phase>=1?arr(x,165,l,165,P,7):'')+(phase>=2?arr(y,165,h,165,G,7):'')+(phase===3?dot(l,165,12,R,edge)+txt(l,260,'相遇点',26,R):''),800,303);
}
define(71,v=>{
 const a=[60,75,50,90][v],b=[40,50,70,60][v],n=[4,3,5,4][v],d=(a+b)*n,x=85+625*a/d,y=710-625*b/d;
 const arrow=(from,t,c)=>({check:p=>Math.abs(p[1]-165)<39&&(from===85?p[0]>111&&p[0]<420:p[0]<684&&p[0]>370),paint:p=>arr(from,165,p[0],165,c,7)});
 return seq('同时相向 '+a+' 和 '+b+' 米/分',pathStep('同时相向，*画出甲的方向*',meeting(a,b,d),[85,165],[x,165],'从甲地出发，朝乙地画箭头。',arrow(85,x,P)),
 pathStep('从乙地出发，*画出乙的方向*',meeting(a,b,d,1),[710,165],[y,165],'从乙地朝甲地画，两个箭头相对。',arrow(710,y,G)),
 num('1 分钟后，*距离减少多少米*？',meeting(a,b,d,2),a+b,'米','两人走的路程合起来。'),
 num('几分钟后相遇？',stack(meeting(a,b,d,2),mini('总路程 ÷ 每分钟合走的路程')),n,'分','把两人的速度相加，再用总路程除以和。'),
 num('相遇时，甲走了多少米？',meeting(a,b,d,3,n),a*n,'米','用甲自己的速度乘时间。'))
});
define(72,v=>{
 const [a,b,t]=[[3,1,30],[4,2,20],[5,3,15],[2,3,40],[6,4,18]][v],d=(a+b)*t;
 const story=note('两只蚂蚁从洞口和粮仓同时相向出发，分别每秒走 '+a+' 厘米、'+b+' 厘米。'+(v%2?'走了 '+t+' 秒相遇。':'两地相距 '+d+' 厘米。'));
 const fig=meeting(a,b,d,3,t,'厘米','秒').replace('甲地','洞口').replace('乙地','粮仓');
 return seq('蚂蚁相遇 '+a+'、'+b+' 厘米/秒',num('先求*每秒合走多少厘米*',story,a+b,'厘米','相向而行，两只蚂蚁的速度相加。'),
 v%2?num('求两地的*总路程*',story,d,'厘米','速度和乘相遇时间。'):num('几秒后相遇？',story,t,'秒','总路程除以速度和。'),
 hit('求距洞口多远，*点出要用的速度*',stack(fig,div('flex',hitBtn('a',a+' 厘米/秒')+hitBtn('b',b+' 厘米/秒'))),'a','洞口在左边，用从洞口出发的蚂蚁的速度。'),
 num('相遇点距洞口*多少厘米*？',frame('相遇时间 '+t+' 秒',fig),a*t,'厘米','只用从洞口出发那一只的速度。'),
 num('若每分钟走 '+(a*60)+' 厘米，'+t+' 秒走多少厘米？',mini('1 分 ＝ 60 秒'),a*t,'厘米','先换成每秒走多少，再乘秒数。'))
},5);
function navigation(d,t){
 return svg(rect(55,10,690,269,'#f0f6ff',22)+many(7,i=>ln(100+i*95,22,100+i*95,262,'white',14)).join('')+many(3,i=>ln(65,65+i*80,730,65+i*80,'white',12)).join('')+
 line('M125 205H277V129H476V65H660',G,10)+dot(125,205,12,P,edge)+dot(660,65,12,R,edge)+txt(125,244,'学校',24,P)+txt(660,103,'图书馆',23,R)+pill(207,56,'全程 '+d+' 米',P,L,226)+pill(559,218,'预计 '+t+' 分',V,'#eee6ff',226),800,292)
}
define(79,v=>{
 const t=[10,15,12,16][v],d=t*[80,60,75,65][v],view=navigation(d,t);
 return seq('导航 '+d+' 米 '+t+' 分',num('导航给出的*路程*是多少？',view,d,'米','带有“米”的数表示路程。'),
 choose('导航时间能保证完全准确吗？',view,'不能，是预计时间',['能，正好这么久'],'留意“预计”两个字。'),
 num('按预计时间，每分钟要走多少米？',view,d/t,'米/分','路程除以预计用时。'))
});
define(80,v=>{
 const n=v+3,d=n*200,sec=[125,130,140,145][v],m=n*sec,rounds=(s)=>Math.floor(s/60)+' 分 '+s%60+' 秒';
 const track=svg(rect(112,47,576,213,'none',106,'stroke="#cbdcf7" stroke-width="47"')+rect(112,47,576,213,'none',106,'stroke="#fff" stroke-width="3" stroke-dasharray="12 9"')+txt(400,133,'一圈 200 米',34,P)+txt(400,184,'实测 '+rounds(sec),26,I)+line('M402 20V76',R,7));
 return seq(d+' 米跑道模拟',num('模拟 '+d+' 米，要走*几圈*？',track,n,'圈','总路程除以一圈的长度。'),
 num('把一圈用时*换成秒*',track,sec,'秒','1 分等于 60 秒。'),
 num('按同样速度，'+n+' 圈用时多少秒？',frame('每圈 '+sec+' 秒',track),m,'秒','每圈用时乘圈数。'),
 fill('把总秒数*换回分和秒*',big(m+' 秒'),'{'+Math.floor(m/60)+'} 分 {'+m%60+'} 秒',[Math.floor(m/100),m%100],'满 60 秒进 1 分。'),
 choose('哪一天最接近模拟用时？',table([['日期','周一','周二','周三'],['实测',...[61,-5,14].map((_,i)=>rounds(m+[61,-5,14][(i+v)%3]))],['模拟',rounds(m),rounds(m),rounds(m)]],true),['周二','周一','周三','周二'][v],['周一','周二','周三'],'把用时换成秒，比较相差多少秒。'))
});
define(81,v=>{
 const t=10+v,d=t*60,delay=2+v,real=t+delay;
 return seq('预计 '+t+' 分与实测 '+real+' 分',num('实际用了 '+real+' 分，*多用几分钟*？',navigation(d,t),delay,'分','实际时间减预计时间。'),
 choose('同样的路，哪种情况会*多用时间*？',note('步行路程没有变。'),v%2?'路口拥堵':'等红灯',['走得更快','不用等红灯','一路畅通'],'想一想有没有停下来。'),
 num('若一直以每分 60 米走，再等 '+delay+' 分，多久到？',mini(d+' ÷ 60 ＋ '+delay),real,'分','先算走路时间，再加等待时间。'),
 choose('路程不变，步速变慢，用时怎样变？',navigation(d,t),'变长',['变短','不变'],'每分钟走得少，就要走更多分钟。'))
})
