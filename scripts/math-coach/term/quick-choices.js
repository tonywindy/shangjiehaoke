// All diagram labels and solutions are generated together. Keep the old concept questions also.
bank[2].push(
 [38,'每本 21 元，买 31 本，带 600 元够吗？','不够','两个数都往小估，20 × 30 已经是 600，实际还要更多。','够','刚好'],
 [36,'用计算器发现结果和估算相差很多，应先检查输入。',true,'先看有没有漏按、多按数字或按错符号。'],
 [37,'11 × 11 ＝ 121，111 × 111 ＝ 12321。下一行 1111 × 1111 是？','1234321','从 1 增到 4 再降到 1。','123321','12344321'],
 [38,'每箱 29 本，买 18 箱，一定不到 600 本。',true,'两数分别估大到 30 和 20，积是 600。'],
 [36,'用计算器输入 305 × 12，漏按中间的 0，算得的积会怎样？','变小','35 比 305 小，另一个因数不变。','变大','不变']
);
bank[6].push([86,'甲在后面追乙，每分走 70 米，乙每分走 50 米。同向出发，每分钟相距缩短多少米？','20 米','甲每分钟比乙多走 20 米。','120 米','70 米']);
const extraNames={42:'改变观察位置',44:'找拍摄位置',45:'对面的左右',56:'钻洞与车站',59:'切面是什么形状',60:'切面大小的变化',64:'翻到第几面',75:'选择每格的数量',78:'比较与分析数据',79:'读懂导航',81:'为什么用时不同'};
(()=>{
 const blue='#2259cf',orange='#d95a16',green='#087968',ink='#1c365f';
 const wrap=s=>`<svg class="qDrawing" viewBox="0 0 360 132" aria-hidden="true">${s}</svg>`;
 const word=(x,y,t,c=ink,n=20)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${n}" font-weight="bold">${t}</text>`;
 const path=(d,c=ink,w=3,f='none')=>`<path d="${d}" stroke="${c}" fill="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const dot=(x,y,r=6,c=orange)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="5"/>`;
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const put=(id,q,key,why,others,art)=>{
 const ch=id<=45?3:id===56?9:id<=64?5:id<=78?7:10;
 bank[ch].push([id,q,key,why,...others]);if(art)linePictures.set(q,{art:wrap(art)})
 };
 for(let i=0;i<8;i++){
  const near=i%2,low=i%4>1,bigger=i>=4;
  const x1=near?(low?36:128):36,x2=near?(low?128:36):128,y1=low?43:14,y2=low?14:43;
  let art=path('M8 118H351')+box(189,74,13,44,orange)+word(220,96,'墙')+dot(x1,near?18:y1,6,blue)+dot(near?x2:x1,near?18:y2,6,green)+word(x1-17,(near?18:y1)+6,'甲',blue)+word((near?x2:x1)+17,(near?18:y2)+6,'乙',green);
  put(42,'在哪个位置看，墙后地面盲区更'+(bigger?'大':'小')+'？（'+(near?'同高，甲在'+(low?'左':'右'):'同一竖线，甲在'+(low?'下':'上'))+'）',(!low!==bigger)?'甲':'乙','眼睛高于墙顶时，靠近墙或升高眼睛都能缩小盲区。',['一样大',(!low!==bigger)?'乙':'甲'],art);
  let a=i%4,k=Math.floor(i/4),where=['北','东','南','西'],colors=['红','蓝','黄','绿'],px=[180,269,180,91],py=[20,65,111,65];
  art=many(4,j=>dot(px[j],py[j],14,[orange,blue,'#e8b020',green][(j+a)%4])+word(px[j]+33,py[j]+6,colors[(j+a)%4]))+word(24,30,'北')+path('M24 93V44l-6 8m6-8 6 8');
  const goal=(2*a+3*k)%4;
  put(44,'从外向中心拍，'+colors[goal]+'球离镜头最'+(k?'远':'近')+'。在哪一侧？（布置 '+(i+1)+'）',where[(goal-a+4+2*k)%4]+'侧','靠近拍摄者的一侧距离短，对面一侧距离长。',where.filter((_,j)=>j!==(goal-a+4+2*k)%4).slice(0,2).map(t=>t+'侧'),art);
  const same=i%4>1,side=i%2?'左':'右',other=side==='左'?'右':'左';
  art=word(180,31,'小林 '+(same?'↑':'↓'),blue,26)+word(180,117,'小雨 ↑',green,26)+word(65,70,'左')+word(292,70,'右');
  put(45,(k?'小雨':'小林')+'举'+side+'手，在'+(k?'小林':'小雨')+'的哪边？（'+(same?'同向':'面对面')+'）',(same?side:other)+'边',same?'朝向相同，左右方向一致。':'面对面，左右方向相反。',[(same?other:side)+'边','正中间'],art);
  const m=i+3,gap=300/(m-1);
  put(56,(k?'纸带上打了':'沿线共有')+m+(k?' 个孔，首尾两孔之间有几段？':' 个车站，相邻站间有几段路？'),(m-1)+' 段','从第一个点开始，后面每多一个点就多一段。',[m+' 段',m+1+' 段'],path('M30 65H330',blue,5)+many(m,j=>dot(30+j*gap,65,10)+word(30+j*gap,102,j+1)));
  const n=9+i*3,seq=['星','月','日','云'],key=seq[(n-1+a)%4];
  put(64,'向右滚，上面的图案按图重复。第 '+n+' 次是什么？',key,'从第 1 次起每 4 次一组，整除时取这一组第 4 个。',seq.filter(t=>t!==key).slice(0,2),many(4,j=>box(11+j*86,12,78,67,'#e4edff')+word(50+j*86,57,seq[(j+a)%4],blue,31)+word(50+j*86,110,'第'+(j+1)+'次')));
  const ticks=5+i,scale=[2,5,10,20][a],people=ticks*scale-1;
  put(75,'要表示 '+people+' 人，选项中每格最少用几人？',scale+' 人',ticks+' 格，每格 '+scale+' 人，最多能表示 '+ticks*scale+' 人。',[scale/2===2.5?'2 人':scale/2+' 人',scale*2+' 人'],path('M62 10V117H315')+many(ticks+1,j=>path('M57 '+(117-j*106/ticks)+'h78',blue,2))+word(39,122,'0')+word(225,55,'共 '+ticks+' 格',blue,25)+word(225,93,'最高 '+people+' 人'));
  const ns=[6+a,10+i,4+a],ls=['阅读','绘画','足球'],which=i%2?2:1;
  put(78,'兴趣小组'+(i+1)+'，人数最'+(which===2?'少':'多')+'的是哪组？',ls[(which+a)%3],'比较三根直条的高度，注意下方名称。',ls.filter((_,j)=>j!==(which+a)%3),path('M18 100H340')+many(3,j=>box(57+j*100,100-4*ns[j],50,4*ns[j],blue)+word(82+j*100,94-4*ns[j],ns[j]+'人')+word(82+j*100,124,ls[(j+a)%3])));
  const time=12+2*i,dist=800+i*100;
  art=box(20,10,320,110,'#e5efff')+word(180,47,'步行到图书馆',ink,22)+word(180,90,dist+' 米　约 '+time+' 分钟',blue,24);
  put(79,'从公园出发，导航预计'+(near?'用时':'路程')+'是多少？（路线 '+(i+1)+'）',near?time+' 分钟':dist+' 米','分钟表示时间，米表示路程。',[near?dist+' 米':time+' 分钟',near?time+' 小时':dist+' 千米'],art);
  put(81,'同一路线，实际比预计'+(near?'多':'少')+'用了 '+(i+1)+' 分钟。实际用时是？',time+(near?1:-1)*(i+1)+' 分钟',near?'等红灯等原因会增加用时，要加上多用的时间。':'少用的时间要减去。',[time+' 分钟',time+(near?-1:1)*(i+1)+' 分钟'],art)
 }
 const shapes=['圆柱','圆锥','正方体','长方体'],names=['圆','圆','正方形','长方形'];
 for(let j=0;j<4;j++)for(const vertical of [false,true]){
  const title=shapes[j],shape=vertical?['长方形','三角形','正方形','长方形'][j]:names[j],s=vertical?(j<2?'通过底面圆心竖切':'平行于正面切'):'平行于底面切';
  const how=j===3?'（各棱长分别为 2、3、4）':j===0?'（高是底面直径的两倍）':'';
  const w=j===2?90:156,x=(360-w)/2,rr=x+w,cone=j===1;
  const ellipse=(y,r,t,f,s)=>'<ellipse cx="180" cy="'+y+'" rx="'+r+'" ry="'+t+'" fill="'+f+'" stroke="'+s+'" stroke-width="2"/>';
  const solid=j<2?ellipse(105,78,17,'#d4e4ff',blue)+path(cone?'M102 105L180 12L258 105':'M102 105V25H258V105',blue,3,'#d4e4ff')+(cone?'':ellipse(25,78,17,'#e5efff',blue)):path('M'+x+' 31h'+w+'v86h-'+w+'Z m0 0l28-20h'+w+'l-28 20v86l28-20V11',blue,3,'#d4e4ff');
  const cut=(vert,h=67)=>j<2?vert?path(j?'M102 105L180 12L258 105Z':'M102 105V25H258V105Z',orange,3,'#ffc54b99'):ellipse(h,cone?(h-12)/93*78:78,cone?(h-12)/93*17:17,'#ffc54ba8',orange):path(vert?'M'+(x+14)+' 21h'+w+'v86h-'+w+'Z':'M'+x+' '+h+'h'+w+'l28 -20h-'+w+'Z',orange,3,'#ffc54b99');
  put(59,title+how+s+'，切面是什么形状？',shape,'注意切面的实际形状。'+title+s+'得到'+shape+'。',[...new Set(['三角形','圆','正方形','长方形'])].filter(t=>t!==shape).slice(0,2),solid+cut(vertical));
  const more=vertical?'上':'下';
  put(60,'底面在下的'+title+'，平行于底面切。切面往'+more+'移，面积怎样变化？',j===1?(vertical?'变小':'变大'):'不变',j===1?'圆锥越靠近顶点，切面越小。':'每个这样的切面都与底面大小相等。',j===1?['不变',vertical?'变大':'变小']:['变小','变大'],solid+cut(false,72)+path(vertical?'M52 99V36L44 45M52 36L60 45':'M52 36V99L44 90M52 99L60 90',orange,5))
 }
})();
