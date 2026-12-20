
for(const id of [73,76])studio(id,8,(v,gate)=>{
 const month=id===73,B=110+5*(v%3),span=5;
 const labels=month?['春 3～5','夏 6～8','秋 9～11','冬 12、1、2']:many(4,i=>(B+i*span)+'～'+(B+(i+1)*span-1));
 const values=month?[12,5,6,9,2,11,1+v,3+v]:[B,B+4,B+5,B+9,B+10,B+14,v===7?B+4:B+15,B+19-v];
 const data=many(8,i=>values[(i*5+v*3)%8]),groupOf=n=>month?Math.floor(n%12/3):Math.floor((n-B)/span);
 const right=data.map(groupOf),counts=(a,k)=>a.filter(j=>j===k).length;
 return {name:month?'把 8 张生日卡按季节分好，按从左到右的顺序列式核对人数。':'按身高分段整理 8 人的数据，按从左到右的顺序列式核对人数。（厘米）',
 init:()=>({bins:many(8,()=>-1),sel:-1,hist:[]}),
 view:s=>labSvg(many(4,j=>labTarget('t'+j,touchZone('t'+j,rect(12+j*195,162,185,202,tints[j],15,stroke(palette[j]))+txt(104+j*195,195,labels[j],23,palette[j])+txt(104+j*195,332,counts(s.bins,j)+' 人',24,palette[j])))).join('')+
 data.map((n,i)=>{const k=s.bins[i],q=counts(s.bins.slice(0,i),k),x=k<0?46+i%4*184:21+k*195+q%2*83,y=k<0?12+Math.floor(i/4)*69:219+Math.floor(q/2)*46;
 return dragGroup('n'+i,tagBar(x,y,k<0?147:79,k<0?57:39,n+(month?'月':''),s.sel===i?3:k<0?0:k,s.sel===i||k>=0,k<0?29:20),'卡片 '+n)}).join(''),386),
 tray:s=>labRow(labBtn('undo','退一张'),labBtn('reset','重新整理')),
 act(s,k,p){
  if(k==='undo'){let a=s.hist.pop();if(a)s.bins[a[0]]=a[1];s.sel=-1;return}
  if(k==='reset'){s.bins.fill(-1);s.hist=[];s.sel=-1;return}
  let i=k[0]==='n'?+k[1]:s.sel;
  if(i<0)return;
  if(k[0]==='n'&&p.tap){if(s.sel===i)s.sel=-1;else s.sel=i;return}
  const j=k[0]==='t'?+k[1]:p.y>=153&&p.y<380&&p.x>=10&&p.x<791?Math.floor((p.x-10)/195):-1;
  if(j<0||j>3)return;
  if(counts(s.bins,j)>=4)return gate?'silent':'这格已满，再查一查。';
  if(!gate&&j!==right[i])return '看清范围，检查这张卡该落在哪一组。';
  s.hist.push([i,s.bins[i]]);s.bins[i]=j;s.sel=-1},
 check:s=>s.bins.includes(-1)?'还有卡片没放好。':s.bins.some((k,i)=>right[i]!==k)?'有卡片分错组，注意两端的数。':true,
 spec:()=>[['列式核对',many(4,i=>counts(right,i)).join('＋'),'按从左到右的顺序把四组人数加起来。'],['合计（人）',8]],
 hint:s=>s.bins.includes(-1)?'拖动卡片分类，也可先点卡片再点分组。':'按从左到右的顺序，把四组人数相加。',log:s=>data.map((n,i)=>n+'→'+(labels[s.bins[i]]||'未分')).join(' ')}
});
for(const id of [74,77])studio(id,8,(v,gate)=>{
 const seg=id===77,names=seg?['20～24','25～29','30～34','35～39']:['一班','二班','三班','四班'],unit=[1,2,5,10][(v+Number(seg))%4],
 vals=many(4,i=>[7,4,8,5,6,3,8,6][(i*3+v)%8]*unit-(v>=4&&unit%2===0&&i===2?unit/2:0)),max=Math.max(...vals),min=Math.min(...vals);
 const X=i=>323+130*i,Y=k=>330-34*k,step=u=>v>=4&&u%2===0?.5:1,snap=(y,u)=>clampLab(Math.round((330-y)/(34*step(u)))*step(u),0,8);
 function bar(i,k,u,flag){
 const x=X(i),y=Y(k),c=flag?R:palette[i];
 return rect(x-34,y,68,k*34,c,3)+ln(x-36,y,x+36,y,c,7)+dot(x,y,13,'white',stroke(c))+dot(x,y,6,c)+rect(x-42,y-23,84,48,'transparent')+(flag?ln(258,y,x,y,R,2,dash):'')+(flag||k?txt(x,y-22,k*u,23,c,'paint-order="stroke" stroke="white" stroke-width="5"'):'')
 }
 return {name:(seg?'跳绳成绩分段统计（次）':'四个班的捐书统计')+'。选能装下数据的最小刻度，画图，求最多和最少相差多少。',
 init:()=>({u:0,bars:[0,0,0,0],sel:0}),
 view:s=>labSvg(txt(109,64,seg?'成绩　人数':'班级　册数',23,M)+names.map((t,i)=>touchZone('s'+i,rect(7,93+i*61,205,52,tints[i],8,s.sel===i?stroke(palette[i]):'')+txt(70,119+i*61,t,22,palette[i])+txt(166,119+i*61,vals[i],26,I))).join('')+
 txt(214,21,seg?'人数':'册数',22,M)+many(9,i=>ln(257,Y(i),774,Y(i),i?'#c3d3eb':I,i?1.6:3)+txt(231,Y(i),i&&!s.u?'？':s.u*i,20,M)).join('')+ln(257,Y(8),257,Y(0),I,3)+
 names.map((name,i)=>txt(X(i),371,name,21,M)+(s.u?dragGroup('b'+i,rect(X(i)-49,48,98,296,'transparent')+bar(i,s.bars[i],s.u,i===s.sel),'拖动'+name+'直条'):emptySlot(X(i)-34,66,68,254))).join(''),397),
 preview:(s,k,x,y)=>bar(+k[1],snap(y,s.u),s.u,true),
 tray:s=>labRow(...[1,2,5,10].map(n=>labBtn('u'+n,'每格 '+n,s.u===n?'active':'')),labBtn('less',s.u&&step(s.u)<1?'降半格':'降一格'),labBtn('more',s.u&&step(s.u)<1?'升半格':'升一格')),
 act(s,k,p){if(k[0]==='u'){s.u=+k.slice(1);if(!gate&&s.u!==unit)return s.u*8<max?'最高一条放不下，换大些的刻度。':'试试更小的刻度，能装下就可以。';return}
 if(k[0]==='s'){s.sel=+k[1];return}
 if(!s.u)return;
 if(k[0]==='b'){s.sel=+k[1];s.bars[s.sel]=snap(p.y,s.u)}
 else s.bars[s.sel]=clampLab(s.bars[s.sel]+(k==='more'?1:-1)*step(s.u),0,8)},
 check:s=>s.u!==unit?'检查最高一条需要几格。':s.bars.some((n,i)=>s.u*n!==vals[i])?'核对每根直条的高度。':true,
 spec:()=>formula(max+'－'+min,max-min,seg?'人':'册','找最高和最低的直条，写出求相差的算式。'),
 hint:s=>s.u!==unit?'看最大的数，纵轴只有 8 格。':'拖动直条到对应高度，或选左边一行再升降。',log:s=>'每格 '+s.u+'，画出 '+s.bars.map(k=>k*s.u)}
});
