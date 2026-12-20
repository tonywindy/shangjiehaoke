// Quantities are tied to the same source values in the scene, the equation and its check.
const palette=[P,G,V,R],tints=['#e3edff','#d6f6ec','#eee7ff','#ffedcc'];
function tagBar(x,y,w,h,label,j=0,filled=false,size=24){
 return rect(x,y,w,h,filled?palette[j]:tints[j],Math.min(14,h*.2),stroke(palette[j],2))+txt(x+w/2,y+h/2,label,size,filled?'white':palette[j])
}
const measure=(x,z,y,name,c=I)=>ln(x,y,z,y,c,3)+ln(x,y-8,x,y+9,c,3)+ln(z,y-8,z,y+9,c,3)+txt((x+z)/2,y-23,name,25,c);
const emptySlot=(x,y,w,h,s='')=>rect(x,y,w,h,'#fff',12,stroke('#9ab4d8',2.5)+' stroke-dasharray="8 6"')+txt(x+w/2,y+h/2,s,22,M);
const bookPic=(x,y,w,c=P)=>group(rect(2,4,61,78,'#b3c5e3',7)+rect(0,0,61,78,c,7)+ln(9,5,9,73,'#ffffff80',2)+rect(17,12,35,21,'white',3)+ln(22,19,45,19,c,2)+ln(22,25,39,25,c,2)+line('M43 58v23l6-6 6 6V58Z','none',0,'#ffcc48'),`transform="translate(${x} ${y}) scale(${w/62})"`);
function miniCar(x,y,k=1,c=P){
 return group(line('M4 27L10 15H22L34 1H66L81 16L96 20L100 36H2Z',c,3,c)+line('M28 15L38 5H49V15ZM55 5H65L75 15H55Z','white',1,'#d8eeff')+rect(88,24,10,6,'#ffe47c',2)+[22,76].map(u=>dot(u,37,10,I)+dot(u,37,4,'#cad8f4')).join(''),`transform="translate(${x} ${y}) scale(${k})"`)
}
const routeWays=(a,b,c)=>[a+'－('+b+'＋'+c+')',a+'－('+c+'＋'+b+')',a+'－'+b+'－'+c,a+'－'+c+'－'+b,'('+a+'－'+b+')－'+c,'('+a+'－'+c+')－'+b];
studio(65,12,(v,gate)=>{
 const a=110+15*Math.floor(v/3),b=80+10*Math.floor(v/3),total=a+b,missing=v%3;
 const q=missing===0?'一班捐了 '+a+' 本书，二班捐了 '+b+' 本。两个班共捐多少本？':'两班共捐书 '+total+' 本，'+(missing===1?'一班捐了 '+a+' 本，二班':'二班捐了 '+b+' 本，一班')+'捐了多少本？';
 const n=[a,b],w=n.map(t=>680*t/total),known=missing-1;
 return {name:q,init:()=>({on:[false,false]}),
 view(s){
  const x=[60,60+w[0]];
  let art=measure(60,740,60,missing?'共 '+total+' 本':'共 ？ 本')+n.map((t,i)=>{
   const label=['一班','二班'][i]+'　'+t+' 本',width=w[i]-5;
   if(!missing)return (s.on[i]?touchZone('b'+i,tagBar(x[i],85,width,72,label,i,true)):labTarget(i,emptySlot(x[i],85,width,72,['一班','二班'][i])))+
    (s.on[i]?emptySlot(x[i],215,width,72,'已拼入'):dragGroup('b'+i,tagBar(x[i],215,width,72,label,i,true),label));
   if(known!==i)return tagBar(x[i],85,width,72,['一班','二班'][i]+'　？本',i,s.on[known]);
   return (s.on[i]?emptySlot(x[i],85,width,72,'已取出'):dragGroup('b'+i,tagBar(x[i],85,width,72,label,i,true),label))+
   (s.on[i]?touchZone('b'+i,tagBar(x[i],215,width,72,label,i)):labTarget(i,emptySlot(x[i],215,width,72,'移到这里')))
  }).join('');
  return labSvg(art+(!missing?'':bookPic(known?160:558,205,62,G)),315)
 },
 act(s,k,p){let i=+k[1];if(p&&!p.tap&&p.land!=i)return '请拖到对应的虚线框。';s.on[i]=!s.on[i]},
 check:s=>(missing?s.on[known]:s.on.every(Boolean))||'先在图上摆出已知的部分。',
 hint:s=>missing?(s.on[known]?'还剩哪一段？用总数减去取出的部分。':'拖走已知的那一段，看看还剩什么。'):s.on.every(Boolean)?'把两段合起来，写出算式。':'将两段分别拖进上面的总量框里。',
 spec:()=>formula(missing?total+'－'+n[known]:eqForms(a,'＋',b),[total,b,a][missing],'本'),
 log:s=>s.on.map((a,i)=>a?['一班','二班'][i]:'').join(''),ok:()=>a+' ＋ '+b+' ＝ '+total+'（本）。试试换个问法。'}
});
studio(66,8,(v,gate)=>{
 const n=[210+v*20,130+v*10,260+v*25],j=[2,0,1,2,1,0,2,1][v],t=sum(n),known=n.filter((_,i)=>i!==j);
 const names=['家','邮局','书店','学校'];
 const x=[55,55+690*n[0]/t,745-690*n[2]/t,745];
 return {name:'从家到学校共 '+t+' 米。标出已知的两段，求'+names[j]+'到'+names[j+1]+'有多少米。',init:()=>({picked:[]}),
 view(s){
  let a=measure(55,745,47,'全程 '+t+' 米')+names.map((l,i)=>dot(x[i],170,10,I)+txt(x[i],206,l,24)).join('');
  n.forEach((u,i)=>{
   const on=s.picked.includes(i),c=on?P:i===j?R:M,mid=(x[i]+x[i+1])/2;
   a+=touchZone('p'+i,rect(x[i]+5,74,x[i+1]-x[i]-10,105,on?'#dfeeff':'transparent',12)+ln(x[i]+8,170,x[i+1]-8,170,c,9)+txt(mid,123,(i===j?'？':u)+' 米',26,c))
  });
  let m=65;
  a+=s.picked.map(i=>{const w=x[i+1]-x[i];m+=w;return tagBar(m-w,242,w-4,53,(i===j?'？':n[i])+' 米',0,true,23)}).join('');
  return labSvg(a,315)
 },
 act(s,k){const i=+k[1];s.picked=s.picked.includes(i)?s.picked.filter(a=>a!==i):[...s.picked,i]},
 check:s=>s.picked.length===2&&!s.picked.includes(j)||'只圈已知的两段，不要把问号也算进去。',
 hint:s=>s.picked.length===2?'用全程减去已经知道的两段。':'依次点两段路，下面会把它们拼起来。再点可以撤销。',
 spec:()=>formula(routeWays(t,...known),n[j],'米','用全程减去两段的和，或从全程里依次减去两段。'),
 log:s=>s.picked.map(i=>names[i]+'到'+names[i+1]).join('、')}
});
function singleModel(v,gate,trip){
 const j=v%3,series=Math.floor(v/3),m=[4,5,3,6][series],p=(trip?[60,45,75,80]:[12,16,25,15])[series],t=m*p;
 const words=trip?['速度','时间','路程']:['单价','数量','总价'],unit=trip?['千米/时','时','千米']:['元','本','元'];
 const tasks=trip?['汽车每小时行 '+p+' 千米，行 '+m+' 小时能走多少千米？','汽车每小时行 '+p+' 千米，行 '+t+' 千米需要几小时？','汽车 '+m+' 小时行 '+t+' 千米，平均每小时行多少千米？']:
 ['练习本每本 '+p+' 元，买 '+m+' 本要多少元？','练习本每本 '+p+' 元，'+t+' 元能买几本？','买 '+m+' 本同样的练习本用去 '+t+' 元。每本多少元？'];

 return {name:tasks[j],init:()=>({n:0,labels:[null,null],selected:-1}),
 view(s){
  const width=660/m,dx=j===2?660/(s.n+1):width;
  let body='';
  if(trip){
   body=rect(53,105,694,46,'#7e94b5',9)+ln(65,128,735,128,'white',3,dash)+group(miniCar(24+(j===2?0:s.n*width),70,.88),'class="van"')+
   many(4,i=>group(rect(0,0,8,21,'#a16843',2)+dot(4,-9,19,'#31b991'),`transform="translate(${165+i*157} 83)"`)).join('')+txt(69,172,'起点',19)+txt(730,172,'终点',19);
  }else{
   const bookWidth=572/m;
   body=labTarget('cart',rect(176,58,584,93,'#e0edf9',18,stroke('#7ca1cd',2)+' stroke-dasharray="8 6"')+rect(176,146,584,12,'#c7a06d',6)+(!s.n&&j!==2?txt(468,103,'把练习本拖到这里',26,M):''));
   body+=j===2?tagBar(28,71,131,63,t+' 元',3,true):dragGroup('more',rect(24,52,123,121,'#fbe6a6',15)+bookPic(47,62,48,V)+bookPic(68,59,48,P)+txt(85,147,p+' 元/本',22,'#8a4804'),'练习本');
   body+=many(j===2?m:Math.min(s.n,m),i=>group(bookPic(181+bookWidth*(i+.5)-26,67,51,palette[i%3]),i===s.n-1?'class="addedPiece" pointer-events="none"':'pointer-events="none"')).join('')
  }
  body+=measure(70,730,40,(j===0?'？':t)+' '+unit[2]);
  if(j===2){
   const k=s.n+1;
   body+=many(k,i=>tagBar(70+i*dx,191,dx-4,59,'？'+(trip?' 千米':' 元'),i%2,true,k>6?18:24)).join('');
   body+=txt(400,288,'现在平均分成 '+k+' 份',26,M);
  }else{
   body+=rect(70,190,660,63,'#dde7fa',8)+many(Math.min(m,s.n),i=>tagBar(70+i*width,191,width-4,60,p+' '+unit[2],i%2,true,23)).join('');
   body+=txt(400,288,'已'+(trip?'走 '+s.n+' 小时':'放入 '+s.n+' 本'),26,M)
  }
  return labSvg(body,317)
 },
 tray(s){return labRow(labBtn('less',j===2?'合并一份':trip?'退 1 小时':'拿走一本'),labBtn('more',j===2?'再分一份':trip?'前进 1 小时':'放入一本','primary'),...words.map((w,i)=>labBtn('w'+i,w,s.labels.includes(i)?'active':'')))+
 div('modelWords',s.labels.map(i=>i==null?'＿＿':words[i]).join('　○　')+' ＝ '+words[2-j])},
 act(s,id,info){
  if(info&&!info.tap&&info.land!=='cart')return '把练习本拖到右边的蓝色框里。';
  if(id==='less'||id==='more'){
   const max=j===2?7:m;
   if(s.n>=max&&id==='more')return gate?'':'已经到头了，看看图中的份数。';
   s.n=Math.min(max,Math.max(0,s.n+(id==='more'?1:-1)));
   if(trip&&j!==2)requestAnimationFrame(()=>studioFX($('.mat .van'),[{transform:'translateX('+(id==='more'?-1:1)*660/m+'px)'},{transform:'translateX(0px)'}]));
   return
  }
  const i=+id[1];if(s.labels.includes(i))s.labels[s.labels.indexOf(i)]=null;
  else{if(!s.labels.includes(null))s.labels=[null,null];s.labels[s.labels.indexOf(null)]=i}
 },
 check(s){
  if(s.n!==(j===2?m-1:m))return j===2?'看看题目，应该平均分成几份？':'按题意把每一份都放到图中。';
  return (j?s.labels[0]===2&&s.labels[1]===j-1:s.labels.includes(0)&&s.labels.includes(1))||'看清求什么，点选两个数量名称。点已选的名称可取消。'
 },
 hint:s=>s.n!==(j===2?m-1:m)?(j===2?'按已知份数平均分，每点一次多分一份。':trip?'每按一次，汽车前进 1 小时。':'从左边拖一本到购物框，下面就多一份相同的价钱。'):'按顺序点两个数量名称，再自己把关系写成算式。',
 spec:()=>formula(j===0?eqForms(p,'×',m):t+'÷'+(j===1?p:m),[t,m,p][j],unit[2-j]),
 log:s=>'图中 '+(j===2?s.n+1:s.n)+' 份，'+s.labels.map(i=>words[i]||'空').join(j?' ÷ ':' × '),
 ok:()=>words[0]+' × '+words[1]+' ＝ '+words[2]+'，'+p+' × '+m+' ＝ '+t+'。'}
}
studio(67,12,(v,g)=>singleModel(v,g,false));
studio(70,12,(v,g)=>singleModel(v,g,true));

studio(68,8,(v,g)=>{
 const count=[10,8,5,4,6,10,8,5][v],yuan=[25,24,18,14,15,32,20,13][v],per=yuan*10/count,other=per+[3,-4,4,0,-5,2,0,-2][v];
 const winner=Math.sign(per-other)+1;
 return {name:'甲店 '+count+' 本 '+yuan+' 元，乙店每本 '+other+' 角。同样的本子，哪家每本便宜？',init:()=>({change:false,n:1,w:-1}),
 view(s){
  let a=tagBar(32,15,452,46,'甲店　整包 '+count+' 本',0,true)+tagBar(524,15,246,46,'乙店　1 本',1,true);
  a+=many(count,i=>bookPic(47+i*390/count,82,Math.min(46,370/count),P)).join('')+bookPic(615,75,56,G);
  a+=touchZone('money',tagBar(111,166,282,51,s.change?yuan*10+' 角':yuan+' 元',3,true)+txt(255,242,'点击价格换单位',19,M));
  a+=tagBar(546,173,198,52,other+' 角',1);
  a+=many(s.n,i=>tagBar(32+455/s.n*i,268,455/s.n-3,47,'？',0,false,21)).join('')+txt(637,291,'甲分成 '+s.n+' 份',26,I);
  return labSvg(a,335)
 },
 tray:s=>labRow(labBtn('down','－'),labBtn('up','多分一份','primary'),...['甲店便宜','一样贵','乙店便宜'].map((t,i)=>labBtn('w'+i,t,s.w===i?'active':''))),
 act(s,id){if(id==='money')s.change=!s.change;else if(id[0]==='w')s.w=+id[1];else s.n=Math.max(1,Math.min(12,s.n+(id==='up'?1:-1)))},
 check:s=>!s.change?'两家价钱先统一成角。':s.n!==count?'整包有几本，就平均分成几份。':s.w<0?'按每本的价格选出比较结果。':true,
 hint:()=> '点甲店的金额换成角，分成同样多的份，算出每本的价钱再比较。',
 spec:s=>[['甲店每本（角）',x=>+x===per&&s.w===winner,'检查甲店每本的角数和选中的商店。']],
 log:s=>'分成 '+s.n+' 份，'+(['甲','一样','乙'][s.w]||'未比较'),ok:()=>yuan+' 元 ＝ '+yuan*10+' 角。'+yuan*10+' ÷ '+count+' ＝ '+per+'（角）。'}
});
studio(69,8,(v,g)=>{
 const a=3+v,b=a*60+[30,-24,0,12,-20,18,-10,0][v],rank=Math.sign(b-60*a)+1,largest=Math.max(a*60,b);
 return {name:'小明每秒跑 '+a+' 米，小红每分跑 '+b+' 米。比较两人的速度。',init:()=>({n:1,w:-1}),
 view(s){
  const t=s.n;
  let art=txt(400,35,'两人同时出发　'+t+' 秒',29,V);
  [a*60,b].forEach((u,j)=>{
   const y=126+j*125,x=116+613*u*t/(60*largest);
   art+=txt(56,y-16,j?'小红':'小明',25,palette[j])+ln(117,y,734,y,'#d1def2',14)+ln(117,y,x,y,palette[j],14)+dot(x,y,9,palette[j],edge)+miniCar(x-35,y-44,.74,palette[j])+txt(400,y+38,j?b+' 米/分':a+' 米/秒',24,palette[j])
  });
  return labSvg(art,319)
 },
 tray:s=>labRow(...[1,10,60].map(i=>labBtn('t'+i,i+' 秒',i===s.n?'active':'')),...['小明快','一样快','小红快'].map((q,i)=>labBtn('w'+i,q,s.w===i?'active':''))),
 act(s,k){if(k[0]==='w')s.w=+k[1];else s.n=+k.slice(1)},
 check:s=>s.n!==60?'让两人都跑满一分钟，再比较。':s.w<0?'选出比较的结果。':true,
 hint:()=> '切换到同样的 60 秒，看谁跑得远。',
 spec:s=>[['换算式',eqForms(a,'×',60)],['小明（米/分）',x=>+x===60*a&&s.w===rank,'看清相同时间内谁走得远，再检查换算。']],
 log:s=>s.n+' 秒，'+['小明','一样','小红'][s.w]}
});
studio(40,8,(v,g)=>{
 const a=3+v%3,b=4+v%4,c=10+v,d=2+v%2,r=a*b*c;
 const forms=[];
 for(const [x,y,z] of [[a,b,c],[b,c,a],[c,a,b],[c,b,a],[b,a,c],[a,c,b]])forms.push(x+'×'+y+'×'+z,'('+x+'×'+y+')×'+z,x+'×('+y+'×'+z+')');
 return {name:'买了 '+a+' 箱彩笔，每箱 '+b+' 盒，每盒 '+c+' 支，每支 '+d+' 元。一共有多少支？点掉多余条件。',init:()=>({n:0,skip:-1}),
 view(s){
  let art=many(a,i=>touchZone('open',tagBar(35+i*730/a,19,730/a-15,69,'第 '+(i+1)+' 箱',3,true)+line('M'+(35+i*730/a+14)+' 22v60', '#ffd97d',5))).join('');
  if(!s.n)art+=emptySlot(46,132,708,73,'点开一个箱子')+emptySlot(46,234,708,72,'再打开一盒');
  if(s.n===1)art+=emptySlot(46,234,708,72,'点一盒，看看里面的彩笔');
  if(s.n>0)art+=arr(88,96,88,130,P,4)+many(b,i=>touchZone('box',tagBar(45+i*715/b,145,715/b-12,54,'1 盒',1,true))).join('');
  if(s.n===2)art+=arr(88,204,88,230,G,4)+many(c,i=>group(rect(0,0,16,51,palette[i%4],4)+line('M0 0L8 -14L16 0Z',palette[i%4],1,palette[i%4]),`transform="translate(${57+i*41} 254)"`)).join('');
  return labSvg(art,330)
 },
 tray:s=>labRow(...[a+' 箱',b+' 盒/箱',c+' 支/盒',d+' 元/支'].map((z,i)=>labBtn('x'+i,s.skip===i?'✕ '+z:z,s.skip===i?'warm':''))),
 act(s,id){if(id==='open')s.n=Math.max(1,s.n);else if(id==='box')s.n=2;else s.skip=+id[1]},
 check:s=>s.n<2?'点一箱，再打开一盒。':s.skip!==3?'去掉求总支数用不到的一个条件。':true,
 hint:s=>s.n<2?'打开一箱，再打开一盒，看看每一层装什么。':'点掉与总支数无关的条件，再列式。',
 spec:()=>formula(forms,r,'支','总支数要用箱数、每箱盒数和每盒支数相乘。'),log:s=>'去掉第 '+(s.skip+1)+' 个条件 · 打开 '+s.n+' 层'}
});
studio(72,9,(v,g)=>{
 const a=[3,4,5,2,6,4,3,2,5][v],b=[1,2,3,3,4,1,4,1,2][v],t=[30,20,15,40,18,12,16,25,30][v],d=(a+b)*t,j=v%3;
 const goal=j===0?a*t:j===1?b*t:d;
 const prefix='两只蚂蚁从洞口和粮仓同时相向出发，每秒分别走 '+a+' 厘米和 '+b+' 厘米。';
 const name=prefix+(j===2?t+' 秒相遇，两地相距多少厘米？':'两地相距 '+d+' 厘米，相遇点离'+(j?'粮仓':'洞口')+'多少厘米？');
 const x=70+660*a/(a+b);
 const forms=eqForms(a,'＋',b).flatMap(r=>j===2?[t+'×('+r+')','('+r+')×'+t]:[d+'÷('+r+')×'+(j?b:a),(j?b:a)+'×('+d+'÷('+r+'))',d+'×'+(j?b:a)+'÷('+r+')',(j?b:a)+'×'+d+'÷('+r+')']);
 return {name,init:()=>({at:0,pick:[false,false]}),
 view(s){
  const u=s.at/4;
  function ant(cx,c,k){return group(many(3,i=>dot((i-1)*17,0,11,c)+ln((i-1)*17,2,(i-1)*18-6,17,c,3)).join('')+dot(20,-3,3,'white')+ln(22,-5,33,-17,c,3),`transform="translate(${cx} 133) scale(${k} 1)"`)}
  const l=70+(x-70)*u,r=730-(730-x)*u;
  let q=measure(70,730,61,j===2?'？厘米':d+' 厘米')+ln(70,157,730,157,M,4)+arr(70,157,l,157,P,7)+arr(730,157,r,157,G,7);
  q+=ant(l-29,P,1)+ant(r+29,G,-1)+txt(121,95,a+' 厘米/秒',23,P)+txt(681,95,b+' 厘米/秒',23,G)+txt(70,192,'洞口',25)+txt(730,192,'粮仓',25);
  if(s.at===4)q+=dot(x,157,11,R)+txt(x,198,'相遇点',24,R)+[0,1].map(i=>touchZone('p'+i,tagBar(i?x:70,236,(i?730-x:x-70)-2,61,s.pick[i]?'✓ 已选':'选这一段',i,s.pick[i],22))).join('');
  return labSvg(q,318)
 },
 tray:s=>labRow(labBtn('go',s.at===4?'回到起点':'向前走','primary'),labBtn('all','走到相遇点')),
 act(s,k){if(k==='go')s.at=(s.at+1)%5;else if(k==='all')s.at=4;else s.pick[k[1]]=!s.pick[k[1]];if(s.at<4)s.pick=[false,false]},
 check:s=>(s.at===4&&s.pick.every((a,i)=>a===(j===2||i===j)))||'走到相遇时，标出问题所求的全部路段。',
 hint:()=> '先让两只蚂蚁走到相遇点，再点出题目所求的路程。',spec:()=>formula(forms,goal,'厘米','列综合算式。求一只走的路程，先求相遇时间，再乘它的速度。'),log:s=>s.pick.map((b,i)=>b?['洞口一段','粮仓一段'][i]:'').filter(Boolean).join('、')}
});
const runnerCar=()=>rect(-35,-18,70,36,P,13,stroke('#183763'))+rect(-22,-14,44,28,'#dff6ff',8)+rect(-13,-14,21,28,P,3)+rect(27,-11,5,8,'#ffe55c',2)+rect(27,4,5,8,'#ffe55c',2)+line('M-6 -6L3 0L-6 6','white',4);
studio(80,8,(v,g)=>{
 const n=v+3,t=125+v*4,d=n*200;
 return {name:'每圈 200 米，每圈用时 2 分 '+(t-120)+' 秒。按这个速度，走 '+d+' 米共用几分几秒？',init:()=>({n:0,go:''}),
 view(s){return labSvg(rect(83,49,634,214,'#f0fcff',106,stroke('#abc8f3',39))+rect(83,49,634,214,'none',106,stroke('white',3)+' '+dash)+
  ln(401,18,401,80,P,5)+(s.go?group(runnerCar(),'class="trackCar '+(s.go==='less'?'reverse':'')+'"'):group(runnerCar(),'transform="translate(395 49)"'))+txt(400,131,s.n+' 圈　'+s.n*200+' 米',34,V)+txt(400,191,'每圈 2 分 '+(t-120)+' 秒',25,I)+many(s.n,i=>dot(400+(i-(s.n-1)/2)*34,232,10,G)).join(''),320)},
 tray:()=>labRow(labBtn('less','退一圈'),labBtn('add','走一圈','primary')),
 act(s,k){s.go=k;s.n=clampLab(s.n+(k==='add'?1:-1),0,12)},check:s=>s.n===n||'检查模拟的路程与题目是否一致。',
 hint:()=> '按圈走到指定路程。先算总秒数，再按 60 秒换成 1 分。',spec:()=>[['共（秒）',n*t],['几分',Math.floor(n*t/60)],['余几秒',n*t%60]],log:s=>s.n+' 圈'}
});
const clampLab=(x,l,r)=>Math.max(l,Math.min(r,x));
