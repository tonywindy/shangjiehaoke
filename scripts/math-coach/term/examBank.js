// Independent items contain only the question, its given information and the scoring rule.
const E=(q,art,a,unit='',extra={})=>({q,art,a:String(a),unit,...extra});
const pickQ=(q,art,a,opts)=>E(q,art,a,'',{opts:[...new Set([a,...opts].map(String))]});
const traceQ=(q,art,start,end,test)=>E(q,art,'作图','',{trace:{start,end,test}});
const soloSize=key=>topic?.studio&&topic.key===key?studioSize(topic.id):typeof topics!=='undefined'&&topics.find(t=>t.key===key)?.studio?studioSize(topics.find(t=>t.key===key).id):({'k17':6,'k24':4,'k44':6,'k45':4,'k59':6,'k61':6,'k62':6,'k70':9,'k67':9,'k55':6,'k74':6,'k77':6,'k13':6,'k63':8,'k81':6,'k37':6,'k26':8,'k28':6,'k42':6,'k11':6,'k48':6,'k10':10,'k27':6,'k21':6,'k22':6,'k25':6,'k20':6,'k41':6,'k43':6,'k16':6,'k08':6,'k39':6,'k38':6,'k51':8,'k52':8,'k58':8}[key]||8);
function gauge(angle,left,make=false){
 const o=[400,310],rad=281;
 const arm=t=>ln(...o,...polar(o,301,t),I,4);
 const ticks=many(181,i=>ln(...polar(o,rad,i),...polar(o,i%10===0?247:i%5?271:259,i),I,i%10?1.2:3)).join('');
 const labels=[192,229].map((r,l)=>many(19,j=>txt(...polar(o,r,j*10),l?180-j*10:j*10,18,I,'stroke="white" stroke-width="4" paint-order="stroke"')).join('')).join('');
 const end=left?180-angle:angle;
 const art=svg(ticks+line(piArc(o,rad,0,180),P,2)+ln(119,310,681,310,M,2)+arm(left?180:0)+(make?'':arm(end))+labels+dot(...o,8,P),800,352);
 return make?traceQ('以给出的边为起始边，画 '+angle+'° 的角',art,o,polar(o,rad,end),p=>dist(p,o)>138&&p[1]<o[1]&&Math.abs(Math.atan2(o[1]-p[1],p[0]-o[0])/deg2rad-end)<=2):E('这个角是多少度？',art,angle,'°')
}
function independent(t,v){
 const id=t.id,d=v%2,k=v+1,h=v%3,w=v%4;
 const n=[370260,8030016,41050608,9004800,62000705,740090,90100506,32020407][v];
 const x=26+3*v,y=17+v,b=124+7*v;
 const noSign=(a,op,b)=>big(a+' '+op+' '+b);
 const story=(q,s,a,u)=>E(q,note(s),a,u);
 if(!id)return classic(t.key,v);
 switch(id){
 case 82:return rwGate(v);
 case 83:case 84:return construction(id,v,true);
 case 1:return E('用数字写出游览人数',eq((13+v*9)+' 万 '+(216+13*v)+' 人'),(13+v*9)*10000+216+13*v,'人');
 case 2:return E('还差多少个万？',eq((k*10-(v%7+1))+' 个万 ＋ □ 个万 ＝ '+k+' 个十万'),v%7+1,'个万');
 case 3:return story('十万张这样的纸叠起来有多高？','每 '+[100,200,500,1000][w]+' 张纸叠起来高 '+(2+v)+' 厘米。',100000/[100,200,500,1000][w]*(2+v),'厘米');
 case 4:{const low=4+w,z=d?2:1+Math.floor(v/4);return E('填数',eq((k+1)+' 个'+places[low+z]+' ＝ □ 个'+places[low]),(k+1)*10**z)}
 case 5:{const p=[5,7,4,3,8,6,2,9][v];return E('这个数的'+places[p]+'位上是几？',eq(3826709415+v*10037),Math.floor((3826709415+v*10037)/10**p)%10)}
 case 6:return pickQ('选出这个数的读法',big(n),readCn(n),[readCn(n+1000),readCn(n+10000),readCn(n+10)]);
 case 7:return E('用数字写出这个数',mini(readCn(n+200000)),n+200000);
 case 8:{const m=(21+v)*10000;const arr=[[m-1,(21+v)+'万',m+90],[m+600,m+60,(21+v)+'万']][d];return pickQ('从小到大排列，哪个数排在中间？',flow(...arr.map(a=>box(a))),arr[1],arr)}
 case 9:{const u=d?'亿':'万',m=102+k*40;return E('改写成以“'+u+'”为单位的数',eq(m*(d?100000000:10000)),m,u)}
 case 10:{const m=[164999,525000,129999,3704999,6754321,354000000,450000000,2300500120,649999999,815400000][v],u=v<5?'万':'亿';return E('四舍五入到'+u+'位',eq(m),Math.round(m/(v<5?10000:1e8)),u)}
 case 11:{const a=String(2+v),s=a+'0'+a+'0'+a+'0';return E('从左数第 '+(h+1)+' 个 '+a+' 表示多少？',big(s),+a*10**(5-h*2))}
 case 12:return story('原数'+(d?'最大':'最小')+'是多少？','一个自然数四舍五入到万位，约是 '+(k*8)+' 万。',k*80000+(d?4999:-5000),'');
 case 13:{const a=[k+' 号运动员',k+' 人参赛',k+' 路公交车','买了 '+k+' 本书',k+' 号教室','高 '+k+' 米'][v];return pickQ('这里的数字表示什么？',eq(a),d?'数量':'编码',['数量','编码'])}
 case 14:{const birth='200'+k+'0'+k+pad(k+5),z=[25,12,32,47,59,64,82,93][v],s=mini('••••••'+birth+'0'+z+'•');return pickQ('根据示例身份证号，选择出生日期和性别',s,birth+(z%2?' 男':' 女'),[birth+(z%2?' 女':' 男'),birth.slice(0,4)+'01'+pad(k+4)+' 男',birth.slice(0,4)+'01'+pad(k+4)+' 女'])}
 case 15:return story('写出这名同学的学号','年级、班号、序号各占两位。四年级 '+(v+3)+' 班 '+(v*4+2)+' 号。','04'+pad(v+3)+pad(v*4+2),'');
 case 16:{const prefix='KGTYMX'[v],m=[7,17,45,99,108,9][v];return pickQ('下一本同类图书的编号是什么？',stack(note('类别字母后接三位顺序号，按顺序连续编号。'),eq(prefix+pad(m,3))),prefix+pad(m+1,3),[prefix+pad(m,3),prefix+pad(m+1,4),'Z'+pad(m+1,3)])}
 case 17:return pickQ('图中画的是什么？',svg(group(lineType(h,154,175,625),'transform="rotate('+(v*10-25)+' 400 154)"')),['线段','射线','直线'][h],['线段','直线','射线']);
 case 18:{const a='ABCD'[w],b='CDEF'[w],u=v<4?164:636;return pickQ('这个图形的正确读法是？',svg(arr(u,140,800-u+(v<4?90:-90),140,I)+markPt([u,140],a,I)+markPt([800-u,140],b,I)), '射线 '+a+b,['射线 '+b+a,'线段 '+a+b,'直线 '+a+b])}
 case 19:{const a=1+h,m=3+v;return E('A、B 两点相距多少厘米？',svg(rect(45,148,718,92,Y)+ticks(60,174,13,1,52)+pin([60+52*a,138],'A',P)+pin([60+52*(a+m),138],'B',P)+txt(693,219,'厘米',20)),m,'厘米')}
 case 20:{const o=[400,155],a=v*7+9,c=[90,54,0,90,0,65][v],lineAt=(origin,r,t,col)=>ln(...polar(origin,r,t),...polar(origin,r,t+180),col,5);
 const p=c?o:[400,210];return pickQ('两条直线的位置关系是？',svg(lineAt(o,191,a,P)+lineAt(p,c?148:120,a+c,G)+(c===90?line('M'+polar(o,28,a)+'L'+polar(o,28*Math.SQRT2,a+45)+'L'+polar(o,28,a+90),I,3):''),800,342),c===0?'平行':c===90?'垂直':'相交但不垂直',['垂直','平行','相交但不垂直'])}
 case 21:case 22:case 23:{
  const o=[303+w*55,208],a=[0,20,-25,15,-15,28,-10,10][v],p=id===21?o:polar(o,148,a+90),dest=id===21?polar(o,153,a+90):o;
  const art=svg(grid(800,420)+ln(...polar(o,259,a),...polar(o,259,a+180),I,5)+pin(p,'P',P,33),800,420);
  return traceQ(id===21?'从 P 向上方画一条垂线':id===22?'过 P 画到已知直线，作垂线段':'从 P 到直线画出最短线段',art,p,dest,r=>id===21?dist(p,r)>105&&r[1]<p[1]&&Math.abs((r[0]-p[0])*Math.cos(a*deg2rad)-(r[1]-p[1])*Math.sin(a*deg2rad))<12:dist(r,o)<15)}
 case 24:{const s=gen[24].fn(v).steps[0];return pickQ('哪一组直线互相平行？',s.view,'甲乙丙'[s.ans],['甲','乙','丙'])}
 case 25:{const r=[1,-2,-1,2,0,3][v],p=[360,240],a=[80,120],b=[280,120+40*r],q=[560,240+40*r];return traceQ('从 P 向右画一条与已知直线平行的线',svg(grid(800,410)+ln(...a,...b,I,6)+pin(p,'P',P,31),800,410),p,q,z=>z[0]-360>=116&&Math.abs(z[1]-240-r*(z[0]-360)/5)<12)}
 case 26:{const a=[23,90,140,180,56,119,85,165][v];return pickQ('图中是什么角？',angleArt(a),a<90?'锐角':a===90?'直角':a<180?'钝角':'平角',['锐角','直角','钝角','平角','周角'])}
 case 27:{const a=32+5*v;return d?story('第三个角是多少度？','三角形的两个角分别是 '+a+'° 和 65°。',115-a,'°'):story('现在这个角是多少度？','一个 '+a+'° 的角，两条边都延长到原来的 '+(v+2)+' 倍。',a,'°')}
 case 28:{const a=[180,360,90,360,180,90][v],m=[3,4,2,6,2,3][v];return story('每份是多少度？','把一个'+({180:'平角',90:'直角',360:'周角'})[a]+'平均分成 '+m+' 份。',a/m,'°')}
 case 29:return gauge([105,35,140,65,80,115,155,45][v],!!d);
 case 30:{const a=[60,45,60,90][w],m=[45,30,30,45][w],s=v>=4?'－':'＋',o=[359,254];const end=s==='＋'?a+m:a;
 const art=svg(ln(...o,645,254,I)+ln(...o,...polar(o,218,a),P)+ln(...o,...polar(o,212,s==='＋'?a+m:m),G)+line(piArc(o,86,s==='＋'?0:m,end),R,7)+txt(690,82,a+'°',32,P)+txt(690,143,m+'°',32,G)+txt(690,203,s==='＋'?'两角相邻':'两角重叠',22));
 return E('橙色弧线标出的角是多少度？',art,s==='＋'?a+m:a-m,'°')}

 case 31:{const a=(v+2)*50,c=20+w*10;return zeroProductExam(a,c)}
 case 33:case 34:case 35:{const a=id===33?x+7:id===34?b+253:[206,340,503,620,409,750,608,910][v];return E('列竖式计算',noSign(a,'×',y+6),a*(y+6),'',{factors:[a,y+6]})}
 case 36:{const a=3204+v*417,m=16+v*3;return E('用计算器求出得数',noSign(a,'×',m),a*m,'',{calc:true})}
 case 37:{const len=v+2,ones=i=>Number('1'.repeat(i));return E('按规律写出最后一行的积',table([['算式','积'],...([1,len-1].filter((n,i,z)=>i===z.indexOf(n))).map(n=>[ones(n)+' × '+ones(n),ones(n)**2]),[ones(len)+' × '+ones(len),'？']],true),ones(len)**2)}
 case 38:{const a=[39,51,29,65,41,38][v],m=[48,43,66,32,41,53][v],z=[2000,2000,1800,2200,1600,2000][v],est=[2000,2000,2100,1800,1600,2400][v];const high=est>a*m;
 return pickQ('仅凭这个估算，钱够吗？',stack(note('每套 '+a+' 元，买 '+m+' 套，带 '+z+' 元。'),eq('总价 '+(high?'＜':'＞')+' '+est+' 元')),high&&est<=z?'一定够':!high&&est>=z?'一定不够':'还不能确定',['一定够','一定不够','还不能确定'])}
 case 39:{const a=[44,52,27,190,260,34][v],m=20+v*3,r=a*m;return pickQ('哪一个是正确的积？',noSign(a,'×',m),r,[r+1,r*10,r+100])}
 case 40:return story('共有多少支铅笔？','买了 '+(v+3)+' 箱铅笔，每箱 '+y+' 盒，每盒 12 支。每支 2 元。',(v+3)*y*12,'支');
 case 41:{const s=sight(v),xx=s.x+64,xx2=s.end[0]+61,labels=d?['乙','甲']:['甲','乙'];return pickQ('从图中的眼睛看，哪一个地面点可见？',svg(s.base+pin([xx,300],labels[0],P,33)+pin([xx2,300],labels[1],P,33),800,359),labels[1],['甲','乙','都能看见','都看不见'])}
 case 42:{const p=['站在同一位置，从一楼走到三楼','眼睛与屏幕固定，把挡板向自己拉近','同一位置从站着变为蹲下，眼睛仍高过墙','眼睛与屏幕固定，把挡板向屏幕推近','同一位置站上更高的台阶','眼睛与屏幕固定，换成更宽更高的挡板'][v];return pickQ(d?'屏幕上被挡住的范围怎样变？':'墙后地面盲区怎样变？',note(p),['变小','变大','变大','变小','变小','变大'][v],['变大','变小','不变'])}
 case 43:{const x=310+v*24,f=565,g=155,lim=55*(f-70)/(x-70),values=[g-lim-23,g,g+lim+23],idx=v%3;
 const art=svg(grid(800,360)+eye(70,g)+ln(x,g-55,x,g+55,R,10)+values.map((y,i)=>pin([f,y],'甲乙丙'[(i+idx)%3],P,24)).join(''),800,353);
 return pickQ('哪一个点在盲区内？',art,'甲乙丙'[(1+idx)%3],['甲','乙','丙'])}
 case 44:{const ord=many(3,i=>(i+h)%3),rev=v>2,a=ord.map((m,i)=>object(m,140+i*255,126)).join('')+arr(rev?696:105,223,rev?105:696,223,I),s=(rev?[...ord].reverse():ord).map(i=>buildings[i]);return pickQ('沿箭头走，正前方的景物依次是？',svg(a),s.join('、'),[[s[2],s[1],s[0]],[s[1],s[2],s[0]],[s[0],s[2],s[1]]].map(q=>q.join('、')))}
 case 45:{const {art,facing}=bird(v%3);return pickQ('站在'+('甲乙丙丁'[v])+'，面向场地，最右边是什么？',svg(art,800,345),buildings[facing[v][2]],buildings)}
 case 46:{const a=16+k,c=5+w;return d?E('计算',eq((b+300)+' － '+a+' × '+c),b+300-a*c):E('计算',eq(a*c+' ÷ '+c+' ＋ '+b),a+b)}
 case 47:{const a=3+k,c=2+h,m=25+k*2;return E('计算',eq(a*c*m+' ÷ [ '+a+' × ( '+(19+c)+' － 19 ) ]'),m)}
 case 48:{const s=d?'×':'＋',u=x+s+y;return E('用交换律改写，不求值',big(u),y+s+x,'',{expr:true})}
 case 49:return rearrange([x,147+v,200-x],'＋');
 case 50:return subtract(816+v,68+k,132-k);
 case 51:return product([d?125:25,11+v,d?8:4]);
 case 52:return splitProduct(v);
 case 53:return distribution(v,0);
 case 54:{const a=134+v*17,m=20+v+1;return grouped('按第二个因数的数位展开，再计算',a+' × '+m,pairs(a,20,'×').flatMap(p=>pairs(a,k,'×').flatMap(q=>pairs(p,q,'＋'))),a*m)}
 case 55:{const item=gen[55].fn(v).steps[0];return pickQ('等式运用了哪条运算律？',item.view,item.ans,item.opts)}
 case 56:{const m=4+v;return story('相邻两站之间各画一段，共几段？','一条直线上的 '+m+' 个车站中，首末站各有一个站点。',m-1,'段')}
 case 57:return E('图中一共有几条线段？',stations(4+v),(4+v)*(3+v)/2,'条');
 case 58:{const m=4+w;return story('需要准备几种车票？','一条线路共有 '+m+' 站。'+(v<4?'只卖从左往右的票。':'两个方向分别售票。')+'任意两站之间都可以买票。',m*(m-1)/(v<4?2:1),'种')}
 case 59:{const kind=[0,0,1,1,2,3][v];return pickQ('橙色切面的实际形状是什么？',solid(kind,.5,v===1||v===3),['圆','长方形（非正方形）','圆','三角形','正方形','长方形（非正方形）'][v],['圆','正方形','长方形（非正方形）','三角形'])}
 case 60:{const f=v<4?.25+.03*v:.68+.03*w,m=1-f,art=svg([f,m].map((z,i)=>group(solid(d,z).replace(/^<svg[^>]+>|<\/svg>$/g,''),'transform="translate('+(i*415-50)+' 28) scale(.58)"')+txt(178+i*415,257,i?'乙':'甲')).join(''));return pickQ('同一个立体，两次横切，切面谁大？',art,d?(f>m?'甲':'乙'):'一样大',['甲','乙','一样大'])}
 case 61:case 62:{const a=[...buildingsData,[[2,2,1],[1,0,1]],[[1,1,2],[2,2,1]]][v],z=id===61?1:2;
 const plan=group(floorPlan(a,z,130,87),'transform="translate(0 0)"');
 const art=id===61?plan:city(a,z);
 return E(id===61?'按图纸搭出第一层':'根据左图填出第二层图纸',art,a.flat().map(n=>+(n>=z)).join(''),'',{grid:true,z,model:a})}
 case 63:case 64:{const n=(id===63?6:51)+v,shift=w;const labels=many(4,i=>faces[(i+shift)%4]);return pickQ('第 '+n+' 次翻滚后，哪一面朝上？',stack(note('正方体一直向右翻滚。'),table([['次数',1,2,3,4],['朝上的面',...labels]])),labels[(n-1)%4],faces)}
 case 65:return story('乙班捐了多少本书？','两个班共捐书 '+(350+v*9)+' 本。甲班捐了 '+b+' 本。',350+v*9-b,'本');
 case 66:return story('书店离学校还有多少米？','家到学校共 '+(850+v*11)+' 米。从家经邮局、书店到学校，家到邮局 '+b+' 米，邮局到书店 '+(240+3*v)+' 米。',850+v*11-b-240-3*v,'米');
 case 67:{const p=12+v,m=15+w,c=[p,m,p*m];return E('求'+['单价','数量','总价'][h],receipt('练习本',...c.map((x,i)=>i===h?'？':x),['元','本','元']),c[h],['元','本','元'][h])}
 case 68:{const price=10+v,other=price*2+[3,-2,0,-1][w];return pickQ('买同样的本子，哪家单价低？',table([['商店','本数','价格'],['甲店',5,price+' 元'],['乙店',1,other+' 角']]),['甲店','乙店','一样贵','乙店'][w],['甲店','乙店','一样贵'])}
 case 69:return story('折合每分钟行多少米？','小车的速度是 '+(v+3)+' 米/秒。',(v+3)*60,'米/分');
 case 70:{const a=55+3*v,m=2+w;return story(['车速是多少？','用了多少小时？','一共行驶多少千米？'][h],['汽车 '+m+' 小时行驶 '+a*m+' 千米。','汽车每小时行驶 '+a+' 千米，全程 '+a*m+' 千米。','汽车每小时行驶 '+a+' 千米，行驶了 '+m+' 小时。'][h],[a,m,a*m][h],['千米/时','小时','千米'][h])}
 case 71:{const a=60+v*4,b=50+v*3,m=4+w;return E('同时相向而行，画出两人方向并求相遇时间',meeting(a,b,(a+b)*m),m,'分',{arrows:true})}
 case 72:{const a=4+v,b=3+w,m=15+v;return story(d?'两地相距多少厘米？':'相遇点距甲地多少厘米？','两只蚂蚁从甲、乙两地同时相向出发，每秒分别走 '+a+' 厘米和 '+b+' 厘米。'+(d?m+' 秒后相遇。':'两地相距 '+m*(a+b)+' 厘米。'),m*(d?a+b:a),'厘米')}
 case 73:{const vals=[3,4,6,8,9,11,12,2,3,4].map(a=>(a+v-1)%12+1);return E('生日在 3～5 月的有几人？',stack(note('十名同学的出生月份'),mini(vals.join('　'))),vals.filter(a=>a>=3&&a<=5).length,'人')}
 case 74:case 77:{const labels=id===74?['一班','二班','三班','四班']:['10～19','20～29','30～39','40～49'],vals=[7+k,18+k,26-k,10+2*k],j=w,unit=id===74?[4,5,3][h]:4;
 const {view,config}=chart(vals,unit,9,labels,id===74?'四年级报名人数':'参赛者年龄分段（岁）',{draw:j});return E(labels[j]+(id===77?' 岁':'')+'有 '+vals[j]+' 人，请补画直条',view,vals[j],'人',{bar:config})}
 case 75:{const vals=[2,4,5,10,1],m=[17,39,33,42,27,14,38,67][v],r=7+v%3;return pickQ('共 '+r+' 格，能画下全部直条的最小刻度是？',table([['社团','甲','乙','丙'],['人数',m-4,m,m-5]]),Math.min(...vals.filter(x=>x*r>=m))+' 人',vals.map(n=>n+' 人'))}
 case 76:{const vals=[12,17,18,19,20,26,29,30,35].map(a=>a+v);return E('20～29 岁这一段有几人？',stack(note('年龄记录（岁）'),mini(vals.join('　'))),vals.filter(a=>a>=20&&a<=29).length,'人')}
 case 78:{const vals=[6+v,20-v,8+w,4+v];return E('最多与最少相差几人？',chart(vals,4,6,['足球','篮球','排球','跳绳'],'社团人数'),Math.max(...vals)-Math.min(...vals),'人')}
 case 79:{const m=10+v;return E('按预计用时，平均每分钟要走多少米？',navigation(m*(68+v),m),68+v,'米')}
 case 80:{const m=3+w,s=120+v*3;return story('按同样步速走 '+m*200+' 米共用多少秒？','跑道每圈 200 米，走一圈用时 2 分 '+(s-120)+' 秒。',m*s,'秒')}
 case 81:{const m=10+v,s=[2,4,3,1][w];return story('实际到达比预计晚多少分钟？','导航预计 '+m+' 分钟走完 '+m*60+' 米。实际每分钟走 60 米，途中等红灯 '+s+' 分钟。',s,'分')}
 default:throw Error('缺少试题 '+id)
 }
}

// Match a complete equivalent transformation, including operators. Never execute a student's input.
const pairs=(a,b,s)=>[a+s+b,b+s+a];
function grouped(q,art,ways,n){
 return E(q,eq(art),ways[0],'',{ways:[...new Set(ways)],result:String(n),expr:true})
}
function pairWays(g,h,op){
 const ways=[];
 for(const a of g)for(const b of h)for(const [i,j] of [[a,b],[b,a]])ways.push('('+i+')'+op+'('+j+')','('+i+')'+op+j);
 return ways
}
function rearrange(vals,op){
 const [a,b,c,d]=vals,g=pairs(a,c,op),ways=d?pairWays(g,pairs(b,d,op),op):g.flatMap(u=>pairs('('+u+')',b,op));
 if(d)for(const [i,j,m,n] of [[a,b,c,d],[a,d,b,c]])if((i+j)%100===0&&(m+n)%100===0)ways.push(...pairWays(pairs(i,j,op),pairs(m,n,op),op));
 return grouped(d?'用括号分成两组凑整，再计算':'用括号凑整，写出算式和得数',vals.join(' '+op+' '),ways,sum(vals))
}
function subtract(a,b,c){
 return grouped('改写成只减一次的算式，再计算',a+' － '+b+' － '+c,pairs(b,c,'＋').map(p=>a+'－('+p+')'),a-b-c)
}
function product(vals){
 const [a,b,c,d]=vals,g=pairs(a,c,'×'),ways=d?pairWays(g,pairs(b,d,'×'),'×'):g.flatMap(u=>pairs('('+u+')',b,'×'));
 if(d){
  const hundred=(i,j)=>i*j%100===0;
  const requireTwo=hundred(a,c)&&hundred(b,d);
  for(const [i,j,l,r] of [[a,b,c,d],[a,d,c,b],[a,c,b,d],[c,b,a,d],[c,d,a,b],[b,d,a,c]]){
   if(hundred(i,j)&&(!requireTwo||hundred(l,r))){
    ways.push(...pairWays(pairs(i,j,'×'),pairs(l,r,'×'),'×'));
    if(!requireTwo)for(const f of pairs(i,j,'×'))for(const s of pairs(l,r,'×'))ways.push(s+'×('+f+')',l+'×('+f+')×'+r,r+'×('+f+')×'+l)
   }
  }
 }
 return grouped('用括号凑整，写出算式和得数',vals.join(' × '),ways,vals.reduce((r,x)=>r*x,1))
}
function splitProduct(v){
 const a=v%2?25:125,b=v%2?4:8,c=3+v;
 return grouped('拆第二个因数凑整，写出算式和得数',a+' × '+b*c,[...pairs(b,c,'×').flatMap(m=>[a+'×'+m,a+'×('+m+')']),...pairs(a,b,'×').flatMap(m=>pairs('('+m+')',c,'×'))],a*b*c)
}
function distribution(v,kind){
 const t=kind===2?43+v*3:8+v,x=kind===2?100:25+v,y=kind===2?1+Math.floor(v/2):4+v,s=v%2?'－':'＋',z=s==='＋'?x+y:x-y;
 const calc='('+x+s+y+')',prod=pairs(t,calc,'×'),ways=[];
 for(const a of pairs(t,x,'×'))for(const b of pairs(t,y,'×'))ways.push(...(s==='＋'?pairs(a,b,s):[a+s+b]));
 if(s==='＋')prod.push(...pairs(t,'('+y+s+x+')','×'));
 if(kind===0)return grouped('用分配律展开，再计算',prod[v%2],ways,t*z);
 if(kind===1)return grouped('提取相同因数，再计算',ways[0],prod,t*z);
 if(kind===2)return grouped('把第二个因数拆成和或差，展开再计算',t+' × '+z,ways,t*z);
 const m=27+v*4,b=100+(s==='＋'?-1:1);
 return grouped('用分配律简算，写出提取后的算式和得数',m+'×'+b+s+m,[...pairs(m,'('+b+s+'1)','×'),...(s==='＋'?pairs(m,'(1＋'+b+')','×'):[])],m*100)
}
function classic(key,v){
 const m=13+2*v,z=7*v;
 switch(key){
 case '0-0':return rearrange([137+v*6,246+v*4,263-v*6+(v%3)*100,154-v*4+Math.floor(v/3)*100],'＋');
 case '1-0':return subtract(563+z,67+v,33-v);
 case '1-1':return subtract(426+z,38+v,42-v);
 case '1-2':return subtract(884+z,172+v,228-v);
 case '2-0':return product([v%2?125:25,m,v%2?8:4]);
 case '2-1':return product([[25,125,4,8],[250,125,4,8],[25,125,40,8],[25,125,4,80],[25,1250,4,8],[250,1250,4,8],[25,125,40,80],[250,125,4,80]][v]);
 case '2-2':return product([25,7+v,4,3]);
 case '2-3':return splitProduct(v);
 case '4-0':return ringExam([75,115,40,135,55,30,105,150][v],v%2);
 case '4-1':return gauge([65,120,50,145,35,80,105,155][v],v%2,true);
 default:return distribution(v,tIndex(key))
 }
}
function tIndex(k){return Number(k.split('-')[1])}
