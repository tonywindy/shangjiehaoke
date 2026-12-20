const polarAt=(x,y,a,r)=>[x+Math.cos(a*Math.PI/180)*r,y-Math.sin(a*Math.PI/180)*r];
const beam=(x,y,a,r,c,w=4,attr='')=>ln(x,y,...polarAt(x,y,a,r),c,w,attr);
const arcTick=(x,y,a,b,r,c,w=5)=>line('M'+polarAt(x,y,a,r)+'A'+r+' '+r+' 0 0 0 '+polarAt(x,y,b,r),c,w);
studio(29,12,(v,gate)=>{
 const value=[65,125,145,35,85,105,25,155,115,75,90,135][v],rev=v%2,left=rev?180:0,right=rev?180-value:value,cat=value<90?0:value>90?2:1;
 const X=rev?454:346,Y0=321;
 function tool(x,y,s){
  const rim=arcTick(x,y,0,180,243,P,3)+ln(x-243,y,x+243,y,P,3);
  return line('M'+(x-243)+' '+y+'a243 243 0 0 1 486 0Z',P,2,'#dcecffb5')+rim+
   many(181,i=>ln(...polarAt(x,y,i,243),...polarAt(x,y,i,i%10?i%5?232:222:210),P,i%5?1:2.2)).join('')+
   [0,1].map(k=>many(19,i=>txt(...polarAt(x,y,10*i,k?155:196).map((u,j)=>j&&(i===0||i===18)?u-13:u),k?10*i:180-10*i,16,s.ring===k?R:I)).join('')).join('')+
   dot(x,y,15,'white',stroke(P))+ln(x-20,y,x+20,y,P,3)+ln(x,y-20,x,y+20,P,3)
 }
 return {name:'先估角的大小，再移量角器，选读数圈并量出度数。',init:()=>({guess:-1,on:false,ring:-1}),
 view:s=>labSvg((s.guess<0?'':dragGroup('tool',tool(s.on?X:rev?265:535,s.on?Y0:263,s),'移动量角器'))+
  group(beam(X,Y0,left,310,I,5)+beam(X,Y0,right,310,R,4)+dot(X,Y0,6,I)+arcTick(X,Y0,Math.min(left,right),Math.max(left,right),57,R,4),'pointer-events="none"')+
  (s.guess<0?txt(400,367,'先估一估',24,M):s.on?'':txt(400,369,'拖动量角器',22,P)),390),
 tray:s=>labRow(...['比 90° 小','等于 90°','比 90° 大'].map((t,i)=>labBtn('g'+i,t,s.guess===i?'active':'')),...(s.guess<0?[]:['外圈','内圈'].map((t,i)=>labBtn('r'+i,t,s.ring===i?'warm':'')))),
 act(s,k,p){if(k==='tool'){const x=s.on?X:rev?265:535,y=s.on?Y0:263;s.on=p.tap||Math.hypot(x+p.x-p.from.x-X,y+p.y-p.from.y-Y0)<45;if(!s.on&&!gate)return '量角器的十字中心要压住顶点。'}
 else if(k[0]==='g')s.guess=+k[1];else s.ring=+k[1]},
 check:s=>s.guess!==cat?'先和直角比一比。':!s.on?'移动量角器，中心对顶点。':s.ring!==1-rev?'沿底边找到 0，读同一圈。':true,
 hint:s=>s.guess<0?'选一选，比直角大还是小？':!s.on?'拖动量角器，让十字中心压住顶点。':s.ring<0?'从深色底边的 0 开始，选读数圈。':'仔细数刻度，每小格 1°。',
 spec:()=>[['角的度数（°）',value,'和估计结果比一比，再读另一条边指向的刻度。']],log:s=>'估角 '+['锐角','直角','钝角'][s.guess]+' / '+(['外圈','内圈'][s.ring]||'未选')}
});
studio(30,9,(v,gate)=>{
 const target=[75,105,120,135,150,15,30,45,60][v];
 const options=[[30,60,90],[45,90]],x=310,y=310;
 function piece(j,a,x0,y0,b,sign,h){
  const u=Math.round(h/Math.sin(a*Math.PI/180)),l=a===90?(j===0?Math.round(h*1.73):h):Math.round(h/Math.tan(a*Math.PI/180));
  const p=[x0,y0],q=polarAt(x0,y0,b,l),r=polarAt(x0,y0,b+a*sign,u);
  const A=Math.min(b,b+a*sign),B=Math.max(b,b+a*sign);
  return poly([p,q,r],j?'#51ddbe66':'#619af960',palette[j],3)+arcTick(x0,y0,A,B,j?49:31,palette[j],5)+dot(x0,y0,9,palette[j])+txt(...polarAt(x0,y0,(A+B)/2,85),a+'°',20,palette[j])
 }
 return {name:'用两块三角板拼出 '+target+'°，写出拼角算式。',init:()=>({a:30,b:45,mode:0,joined:false}),
 view:s=>{
  const {a,b,joined,mode}=s,base=mode?0:a;
  return labSvg((!joined?emptySlot(25,27,230,57,'目标角  '+target+'°')+arr(591,282,372,308,M,3):'')+
  piece(0,a,x,y,0,1,116)+dragGroup('tri',piece(1,b,joined?x:635,joined?y:264,joined?base:0,1,132),'把绿色顶点贴到蓝色顶点')+
  (joined?arcTick(x,y,mode?Math.min(a,b):0,mode?Math.max(a,b):a+b,256,R,6)+txt(665,142,mode?'两边之间':'合在一起',23,R)+txt(665,186,'？°',34,R):'')+
  txt(388,358,'蓝板 '+a+'°　　绿板 '+b+'°',24,M),390)
 },
 tray:s=>labRow(...options.flatMap((arr,j)=>arr.map(n=>labBtn((j?'b':'a')+n,(j?'绿 ':'蓝 ')+n+'°',s[j?'b':'a']===n?'active':''))),...['相邻拼','重叠比'].map((w,i)=>labBtn('m'+i,w,s.mode===i?'warm':'')),...(s.joined?[labBtn('out','拆开')]:[])),
 act(s,k,p){if(k==='tri'){s.joined=p.tap||s.joined||Math.hypot(635+p.x-p.from.x-x,264+p.y-p.from.y-y)<80||Math.hypot(p.x-x,p.y-y)<92;if(!s.joined&&!gate)return '两个顶点要重合。';return}
 s.joined=false;if(k!=='out')s[k[0]==='m'?'mode':k[0]]=+k.slice(1)},
 check:s=>!s.joined?'把绿板的顶点拖到蓝板顶点。':(s.mode?Math.abs(s.a-s.b):s.a+s.b)!==target?'看橙色弧线，试着换一个角或换个拼法。':true,
 spec:s=>[['列式（°）',s.mode?[Math.max(s.a,s.b)+'－'+Math.min(s.a,s.b)]:eqForms(s.a,'＋',s.b),'看清两块板是合在一起还是重叠了一部分。']],
 hint:s=>s.joined?'橙色弧线是拼出的角，写出算式。':'换角、选拼法，拖绿板让两个顶点重合。',help:()=>target<75?'让两块板重叠，观察多出来的角。':'让两块板共用一条边，拼起来。',log:s=>s.a+'°、'+s.b+'° '+(s.mode?'重叠':'相邻'),ok:s=>'拼好了！'+(s.mode?Math.max(s.a,s.b)+'° － '+Math.min(s.a,s.b):s.a+'° ＋ '+s.b)+'° ＝ '+target+'°。',finish:s=>labSvg(piece(0,s.a,x,y,0,1,116)+piece(1,s.b,x,y,s.mode?0:s.a,1,132)+arcTick(x,y,s.mode?Math.min(s.a,s.b):0,s.mode?Math.max(s.a,s.b):s.a+s.b,246,R,6)+txt(654,176,target+'°',49,R),386)}
});


const sightSource=(x,y,isLamp)=>isLamp?dot(x,y,35,'#ffea9c')+dot(x,y,18,'#ffae16',stroke(R))+ln(x,y+20,x,302,I,6):oval(x,y,35,22,'white',stroke(P))+dot(x,y,17,P)+dot(x+3,y+2,10,I)+dot(x+9,y-6,4,'white');
for(const id of [41,43])studio(id,8,(v,gate)=>{
 const bulb=id===43,x=66,y=52+v%4*14,ground=302,wall=239+v%3*27,tip=[426,538,636,488,588,682,392,565][v],top=y+(ground-y)*(wall-x)/(tip-x);
 const start=bulb?wall:wall+5,end=tip,cols=[wall+44,tip+(v%2?55:-52),v%2?tip-57:tip+64];
 const correct=cols.map((a,i)=>a<end?i:-1).filter(n=>n>=0),what=bulb?'影子内':'看不见';
 const ray=(ex,ey)=>ln(x,y,ex,ey,R,5)+dot(ex,ey,11,R);
 return {name:bulb?'从灯泡画出影子的边界，点出影子里的所有小球。':'从眼睛画出视线的边界，点出所有看不见的小球。',init:()=>({to:null,picks:[]}),
 view:s=>labSvg(rect(18,ground,764,49,'#d8f1e7')+ln(20,ground,780,ground,G,4)+
  (s.to&&s.to>start?rect(start,ground-6,s.to-start,16,'#4254798c',1):'')+
  rect(wall-24,top,24,ground-top,'#ecb884',1,stroke('#a05e25'))+many(5,i=>ln(wall-23,top+i*(ground-top)/5,wall,top+i*(ground-top)/5,'#b16c31',2)).join('')+
  (s.to?ray(s.to,ground):s.help?ln(x,y,wall,top,R,3,dash):'')+dot(wall,top,7,I)+
  dragGroup('eye',sightSource(x,y,bulb)+dot(x,y,37,'transparent'),bulb?'拖出光线':'拖出视线')+txt(wall-66,top+30,'墙',22,I)+
  cols.map((c,i)=>touchZone('o'+i,dot(c,ground-12,12,s.picks.includes(i)?R:P)+rect(c-25,ground-37,50,89,'transparent')+txt(c,ground+29,'甲乙丙'[i]+(s.picks.includes(i)?'✓':''),22,s.picks.includes(i)?R:I))).join('')+
  (!s.to?txt(567,54,'从'+(bulb?'灯泡':'眼睛')+'拖到地面',25,M):labTarget('tip',txt(570,52,'点选'+what+'的小球',24,M))),365),
 preview:(s,k,a,b)=>ray(a,b),
 act(s,k,p){if(k==='eye'){if(p.tap)return gate?'silent':'从起点拖一条直线到地面。';s.to=Math.abs(p.y-ground)<45&&p.x>wall?(Math.abs(p.x-tip)<31?tip:clampLab(p.x,wall,775)):null;if(!gate&&s.to!==tip)return '这条线要刚好擦过墙顶，再落到地面。'}
 else{const i=+k[1];s.picks=s.picks.includes(i)?s.picks.filter(n=>n!==i):s.picks.concat(i)}},
 check:s=>s.to!==tip?'从起点经过墙顶，画到地面。':correct.join()!==[...s.picks].sort().join()?'从墙脚到落点之间，再看看有哪些球。':true,
 hint:s=>s.to===tip?'点出'+what+'的所有小球。':'从'+(bulb?'灯泡':'眼睛')+'出发，擦过墙顶，画到地面。',log:s=>'落点 '+Math.round(s.to||0)+'，选择 '+s.picks.map(i=>'甲乙丙'[i]).join('')}
});
const stopsAt=(n,i)=>72+i*656/(n-1);
for(const id of [57,58])studio(id,6,(v,gate)=>{
 const route=id===58,n=(route?3:4)+v%3,back=route&&v%2,letters=route?'甲乙丙丁戊':'ABCDEF';
 const pairs=many(n,a=>many(n,b=>a<b||back&&a!==b?a+''+b:'')).flat().filter(Boolean),labels=p=>letters[p[0]]+letters[p[1]],X=i=>stopsAt(n,+i);
 const cord=(a,b,k)=>{const x=X(a),z=X(b),y=165,h=y+(b<a?1:-1)*(27+Math.abs(b-a)*20),c=palette[k%4];return line(`M${x} ${y} Q${(x+z)/2} ${2*h-y} ${z} ${y}`,c,4)+(route?arr((x+z)/2-10*Math.sign(z-x),h,(x+z)/2+10*Math.sign(z-x),h,c,3):'')};
 return {name:route?n+' 个车站，'+(back?'往返票面不同':'只从左往右')+'。连出所有乘车路线，共几种票？':'把线段一条条找出来，两点间只算一次。共有几条？',
 init:()=>({list:[],start:-1}),
 view:s=>labSvg(ln(46,165,754,165,'#c7d6ef',11)+s.list.map((p,k)=>cord(+p[0],+p[1],k)).join('')+
 many(n,i=>dragGroup('p'+i,dot(X(i),165,27,s.start===i?R:I,edge)+txt(X(i),165,letters[i],26,'white')+dot(X(i),165,36,'transparent'),'从'+letters[i]+'连线')).join('')+
 (s.list.length?s.list.map((p,k)=>tagBar(20+k%10*76,290+Math.floor(k/10)*48,70,42,labels(p),k%4,false,22)).join(''):txt(400,308,'拖动连线，或依次点两个端点',25,M)),390),
 preview:(s,k,x,y)=>arr(X(k[1]),165,x,y,R,5),
 tray:s=>labRow(labBtn('undo','撤销'),labBtn('reset','重连')),
 act(s,k,p){if(k==='reset'){s.list=[];s.start=-1;return}if(k==='undo'){s.list.pop();s.start=-1;return}
 let a=+k[1],b=Math.round((p.x-72)*(n-1)/656);
 if(p.tap){if(s.start<0){s.start=a;return}b=a;a=s.start}
 else if(b<0||b>=n||Math.hypot(X(b)-p.x,165-p.y)>62)return gate?'silent':'请落在另一个圆点上。';
 s.start=-1;if(a===b)return;if(!route&&a>b)[a,b]=[b,a];
 const pair=a+''+b;
 if(s.list.includes(pair))return gate?'silent':'这条已经连过了，换一对。';
 if(!gate&&!pairs.includes(pair))return '本题只从左向右。';
 s.list.push(pair)},
 check:s=>s.list.some(p=>!pairs.includes(p))?'检查方向。':s.list.length!==pairs.length?'按起点逐个检查，还有漏掉的。':true,
 spec:()=>[[route?'车票（种）':'线段（条）',pairs.length]],hint:s=>s.start>=0?'再选另一个端点。':(route&&back?'返回时，起点和终点要交换。':'固定一个起点，依次连到后面的点。'),
 help:s=>'试试从 '+letters[pairs.find(p=>!s.list.includes(p))?.[0]||0]+' 出发。',log:s=>s.list.map(labels).join(' ')}
});


for(const id of [61,62])studio(id,8,(v,gate)=>{
 const build=id===61,model=[[2,1,0,1,3,1],[3,0,1,2,1,2],[1,3,2,0,1,2],[2,0,3,3,1,1],[1,2,1,2,3,0],[0,2,3,1,2,2],[3,3,1,1,0,2],[2,1,1,3,2,0]][v];
 const rows=a=>[a.slice(0,3),a.slice(3)],total=sum(model);
 function diagram(a,s){
  if(!s.split)return group(city(rows(a),s.layer||8),'transform="translate(5 47) scale(.98)"');
  return rows(a).map((row,j)=>group(city([row],s.layer||8).split('<text')[0]+txt(20,145,j?'前排':'后排',30,M),`transform="translate(39 ${26+j*191}) scale(.68)"`)).join('')
 }
 return {name:build?'照图纸搭楼，每格的数字是层数。一共用了几块？':'还原每格的层数，算一算一共有几块、被压在下面的有几块。',
 init:()=>({map:many(6,()=>0),split:false,layer:0,down:false}),
 view:s=>labSvg(diagram(build?s.map:model,s)+txt(616,48,build?'搭楼图纸':'填写层数',27,I)+
 s.map.map((n,i)=>{let x=478+i%3*96,y=84+Math.floor(i/3)*112;return touchZone('c'+i,tagBar(x,y,87,98,build?model[i]:n,i<3?0:1,false,37)+
 (build?many(n,k=>rect(x+11+23*k,y+77,18,10,G,3)).join(''):'')+
 (i%3?'':txt(441,y+49,i<3?'后':'前',22,M)))}).join('')+
 txt(617,348,build?'下方小格记录已搭层数':'点格子改变层数',21,M),397),
 tray:s=>labRow(labBtn('split',s.split?'合起来':'分开前后排',s.split?'active':''),...['整座','一层','二层','三层'].map((w,i)=>labBtn('l'+i,w,s.layer===i?'active':'')),labBtn('down',s.down?'− 减一层':'＋ 加一层','warm'),labBtn('reset','清空')),
 act(s,k){if(k==='reset')s.map.fill(0);else if(k==='down')s.down=!s.down;else if(k==='split')s.split=!s.split;else if(k[0]==='l')s.layer=+k[1];else{let i=+k[1];s.map[i]=(s.map[i]+(s.down?3:1))%4}},
 check:s=>s.map.every((n,i)=>n===model[i])?true:'把前后排分开，核对每一列的高度。',
 spec:()=>[['总块数',total],...build?[]:[['被压住的块数',total-model.filter(Boolean).length,'每个有方块的位置只有最上面一块没被压住。']]],
 hint:s=>build?'点图纸搭楼，最多三层，再点回到 0。':'分开前后排，数每格有几层，点右边方格记录。',log:s=>'后排 '+s.map.slice(0,3)+' 前排 '+s.map.slice(3)}
});
studio(63,8,(v,gate)=>{
 const labels=['星','月','日','云'],c=[P,G,R,V],offset=v%4,n=[10,17,23,32,41,26,51,68][v],idx=i=>(offset+i+4)%4;
 const face=(x,y,k)=>rect(x,y,86,86,c[idx(k)],9,edge)+txt(x+43,y+43,labels[idx(k)],39,'white');
 return {name:'正方体一直向右滚。点字记录前 4 次朝上的面，判断第 '+n+' 次朝上的面。',init:()=>({t:0,record:[],choice:-1}),
 view:s=>{let x=49+s.t*145;
 return labSvg(ln(20,192,778,192,M,4)+many(5,i=>txt(92+i*145,228,i?'第 '+i+' 次':'起点',23,M)).join('')+
 group(poly([[x,104],[x+86,104],[x+127,58],[x+41,58]],c[idx(s.t)])+poly([[x+86,104],[x+127,58],[x+127,144],[x+86,190]],c[idx(s.t-1)])+rect(x,104,86,86,'#dae8ff',1,stroke(P))+dot(x+43,147,11,P)+txt(x+63,80,labels[idx(s.t)],27,'white')+txt(x+106,125,labels[idx(s.t-1)],22,'white'),s.rolling?`style="transform-origin:${x}px 190px;animation:labRoll .47s ease-out both"`:'')+
 (s.t<4?arr(x+157,135,x+227,135,P,6):'')+many(4,i=>s.record[i]===undefined?emptySlot(194+i*145,258,86,86,'？'):face(194+i*145,258,s.record[i]-offset)).join('')+
 txt(96,301,'朝上',24,I)+txt(400,389,'第 '+n+' 次朝上的是　'+(labels[s.choice]||'？'),26,s.choice<0?I:c[s.choice]),425)},
 tray:s=>labRow(labBtn('start','重来'),labBtn('roll','向右滚一次','primary'),...labels.map((t,i)=>labBtn('q'+i,t,i===s.choice?'warm':'')),labBtn('undo','退一步')),
 act(s,k){s.rolling=false;if(k==='start'){s.t=0;s.record=[];s.choice=-1}
 else if(k==='undo'){s.record.pop();s.t=s.record.length;s.choice=-1}
 else if(k==='roll'){if(s.record.length!==s.t||s.t===4)return gate?'silent':s.t===4?'已经滚了 4 次，请预测。':'先记录现在朝上的面。';s.t++;s.rolling=true}
 else {if(!s.t)return gate?'silent':'先向右滚一次。';if(s.record.length<4)s.record[s.t-1]=+k[1];else s.choice=+k[1]}},
 check:s=>s.t!==4||s.record.length!==4?'动手滚满四次，记下每次朝上的面。':s.record.some((k,i)=>k!==idx(i+1))?'有一次的上面记错了。':s.choice!==idx(n)?'四次一组，整组后还多几次？':true,
 spec:()=>[['完整组数',Math.floor(n/4)],['剩余次数',n%4]],hint:s=>s.record.length<s.t?'点一个字，记下朝上的面。':s.t<4?'向右滚一次，看上面。':'选第 '+n+' 次朝上的面，再填有几组、余几次。',log:s=>s.record.map(i=>labels[i]).join('')+' → '+(labels[s.choice]||'？')}
});
