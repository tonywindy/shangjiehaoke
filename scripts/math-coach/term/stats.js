function chart(vals,unit,count,labels,title,opts={}){
 const y=350,h=276,step=h/count,dx=596/vals.length,x=i=>155+dx*(i+.5),top=n=>y-n/unit*step;
 let s=txt(436,28,title,25,I)+txt(77,46,opts.unit||'人数',19,M)+ln(155,74,155,y,I,3)+ln(155,y,751,y,I,3);
 for(let i=0;i<=count;i++){
  const ty=top(i*unit);
  s+=zone('g'+i,ln(155,ty,751,ty,i?'#ceddf0':I,i?2:3)+txt(118,ty,opts.blank&&i?'?':i*unit,20,M)+rect(76,ty-12,74,24,'transparent',0));
 }
 vals.forEach((v,i)=>{
  const x0=x(i),bw=dx*.53,yy=top(v),missing=opts.draw===i,bb=missing?0:v;
  s+=txt(x0,381,labels[i],22,M);
  if(opts.pending&&i>opts.draw)return;
  if(missing){
   s+=rect(x0-bw/2,74,bw,h,'#fff0ca4d',0,stroke('#eeb94c')+' '+dash)+dot(x0,y,13,R,edge);
  }else{
   s+=zone(i,rect(x0-bw/2,yy,bw,Math.max(0,y-yy),[P,G,V,'#de792e','#306cab'][i%5],0)+txt(x0,yy-17,opts.hide?'':v,23,I)+rect(x0-bw/2,Math.min(y-37,yy),bw,Math.max(37,y-yy),'transparent',0))
  }
 });
 const view=svg(s,810,412);
 if(opts.draw===undefined)return view;
 const j=opts.draw,xx=x(j),goal=top(vals[j]),delta=step/unit;
 const snap=y0=>Math.max(0,Math.min(count*unit,Math.round((y-y0)/delta)));
 return {view,config:{bar:{x:xx,y,delta,max:unit*count,snap},from:[xx,y],to:[xx,goal],startTol:46,check:p=>Math.abs(p[0]-xx)<dx*.55&&snap(p[1])===vals[j],startMsg:'从橙色起点向上拖，底端要对准 0。',
 paint:(p,ok)=>{const n=snap(p[1]),yy=top(n);return rect(xx-dx*.265,yy,dx*.53,y-yy,ok?G:P,0)+ln(155,yy,xx,yy,R,2,dash)+txt(xx,yy-18,n,26,ok?G:P, 'stroke="white" stroke-width="5" paint-order="stroke"')+dot(xx,yy,9,R,edge)}}}
}
const seasons=['春','夏','秋','冬'];
function bins(items,labels,index,counts){
 const d=720/labels.length;
 return svg(txt(400,29,'第 '+(index+1)+' 张，共 '+items.length+' 张',22,M)+rect(318,54,164,70,L,12,stroke(P))+txt(400,89,items[index],33,P)+labels.map((s,i)=>{
 const x=40+i*d;return rect(x,184,d-13,106,['#d7f5e5','#ffefcb','#ffe1d5','#e6efff'][i],14)+txt(x+d/2-6,215,s,23)+txt(x+d/2-6,256,(counts[i]||0)+' 人',25,P)
 }).join(''),800,321)
}
function sortBins(items,labels,getBin,name){
 const counts=labels.map(()=>0),d=720/labels.length;
 const steps=items.map((t,i)=>{
  const j=getBin(t),scene=bins(items,labels,i,counts),end=[40+j*d+d/2-6,237];counts[j]++;
  return draw(name,scene,{from:[400,89],to:end,startTol:80,check:([x,y])=>Math.abs(x-end[0])<d*.49&&Math.abs(y-end[1])<65,paint:(p,ok)=>pill(p[0],p[1],t,ok?'white':P,ok?G:L,136)},'看清两端的数，分好后再拖下一张。',t+' 放入'+labels[j]+'。')
 });
 return {steps,counts}
}
define(73,v=>{
 const items=[['3月','6月','12月','8月','10月','9月'],['5月','2月','7月','9月','12月','1月'],['6月','11月','4月','7月','3月','12月'],['8月','3月','1月','5月','9月','11月']][v];
 const labels=['春 3～5月','夏 6～8月','秋 9～11月','冬 12～2月'];
 const {steps,counts}=sortBins(items,labels,t=>Math.floor((parseInt(t)%12)/3),'按季节把*月份卡拖进对应框*');
 const data=table([['季节',...seasons],['人数',...counts]]);
 return seq('生日分类 '+items.join('、'),steps,num('合起来，*核对总人数*',data,items.length,'人','把每一类的人数相加，与月份卡的张数对照。'),
 choose('发现同一张卡放了两次，怎么办？',data,'去掉重复的一次',['两次都保留','把这一类都删掉'],'每条记录只能统计一次。'))
});
define(74,v=>{
 const unit=[5,4,2,3][v],vals=[[20,35,15,37],[12,24,16,27],[8,12,6,15],[15,18,12,23]][v],labels=['一班','二班','三班','四班'],title='四年级跳绳达标人数',art=chart(vals,unit,9,labels,title,{hide:true}),{view,config}=chart(vals,unit,9,labels,title,{draw:3});
 return seq(title+'，每格 '+unit,choose('先读图题，统计的是什么？',art,'跳绳达标人数',['各班总人数','跳绳次数'],'看统计图顶部的图题和纵轴单位。'),
 hit('点左侧*从 0 往上的第一条刻度数*',art,'g1','从 0 往上数一大格，点左边的数。'),
 num('一大格表示几人？',art,unit,'人','相邻两条刻度线的数相减。'),
 num('二班有几人达标？',art,vals[1],'人','从二班直条顶端水平向左看。'),
 draw('四班 '+vals[3]+' 人，*从底部往上拖出直条*',view,config,'观察顶上的数字，松手后可以用加减按钮微调。'),
 choose('直条画好，还要标什么？',chart(vals,unit,9,labels,title),'顶端的准确人数',['当天的日期','下一格的数'],'看直条顶端的数字。'))
});
define(75,v=>{
 const m=[37,28,53,19][v],n=[8,7,6,5][v],opts=[1,2,4,5,10],a=opts.find(x=>x*n>=m),vals=[m-5,m,m-8,m-3],labels=['甲','乙','丙','丁'];
 return seq('最大 '+m+'，有 '+n+' 格',num('先找表里的*最大数据*',table([['社团',...labels],['人数',...vals]]),m,'人','最高的一条也要画得下。'),
 choose('只有 '+n+' 格，选*能画下的最小刻度*',stack(note('最大人数是 '+m+' 人，每格表示几人？'),chart([0,0,0,0],1,n,labels,'社团人数',{blank:true,hide:true})),a,opts,'每格人数乘格数，要大于或等于最大数据。'),
 num('按这个刻度，*最高一条刻度线*是几人？',chart(vals,a,n,labels,'社团人数'),n*a,'人','每格人数乘格数。'))
});
define(76,v=>{
 const items=[[19,20,29,40,49,13],[30,29,19,10,38,11],[10,20,40,49,21,28],[29,30,40,39,44,22]][v];
 const labels=['10～19','20～29','30～39','40～49'],{steps,counts}=sortBins(items.map(x=>x+'岁'),labels,t=>Math.floor(parseInt(t)/10)-1,'把年龄卡*拖到对应年龄段*');
 const tbl=table([['年龄段',...labels],['人数',...counts]],true);
 return seq('年龄分段 '+items.join('、'),steps,choose('没人落入的分段，*怎么填*？',tbl,'保留并写 0',['删掉这一段','写 1','和后一段合并'],'连续分段，一个区间也不要漏。'),
 num('核对总数，*共几人*？',tbl,items.length,'人','加上所有分段人数。'),
 choose('只看分段表，能知道最大年龄具体几岁吗？',tbl,'不能确定',['能确定'],'分段后只能知道所在的范围。'))
});
define(77,v=>{
 const labels=['10～19','20～29','30～39','40～49'],vals=[[12,27,17,6],[7,18,25,12],[4,19,26,15],[5,13,23,8]][v],order=[0,1,2,3],title='获奖年龄分布（岁）';
 return seq('按年龄段画图 '+vals.join('、'),fill('年龄段要*按顺序排列*',table([['年龄段',...[2,0,3,1].map(i=>labels[i])],['人数',...[2,0,3,1].map(i=>vals[i])]],true),labels.map(s=>'{'+s+'}').join(' '),[],'先看每段最小的岁数。'),
 ...order.map((j)=>{
 const {view,config}=chart(vals.map((x,i)=>i>j?0:x),4,8,labels,title,{draw:j,pending:true});
 return draw(labels[j]+' 岁有 '+vals[j]+' 人，*拖到正确高度*',view,config,'一格是 4 人，未满一格的部分也要画。')
 }),hit('点出*人数最多*的年龄段',chart(vals,4,8,labels,title),vals.indexOf(Math.max(...vals)),'看最高的那根直条。'))
});
define(78,v=>{
 const labels=['跳绳','跑步','游泳','球类'],vals=[[5,22,7,6],[18,8,9,5],[4,6,10,20],[7,5,6,22]][v],m=Math.max(...vals),lo=Math.min(...vals),art=chart(vals,5,5,labels,'四（1）班最喜爱的运动，每人选一项');
 return seq('最喜爱的运动 '+vals.join('、'),hit('点出*人数最多*的运动',art,vals.indexOf(m),'看最高的直条。'),
 hit('点出*人数最少*的运动',art,vals.indexOf(lo),'看最低的直条。'),
 num('最多和最少*相差几人*？',art,m-lo,'人','最大数减最小数。'),
 num('全班共几人？',art,sum(vals),'人','每人只选一项，直接相加。'),
 choose('最多的一项*超过半数*了吗？',art,m>sum(vals)/2?'超过了':'没有超过',['超过了','没有超过'],'40 的一半是 20，正好 20 不算超过。'),
 num('有几项*不到 7 人*？',art,vals.filter(x=>x<7).length,'项','不到 7 人不包括 7 人。'),
 choose('能用这个班的数据代表全年级吗？',art,'不能直接代表',['可以直接代表'],'这张图只统计了一个班。'))
});
