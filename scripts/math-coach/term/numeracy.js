const placeNames=['个','十','百','千','万','十万','百万','千万','亿','十亿','百亿','千亿'];
function digitField(n,lit,opts={}){
 const str=String(n),w=Math.min(77,740/str.length),x=(800-str.length*w)/2,y=opts.y||88;
 return [...str].map((c,i)=>{
  const j=str.length-1-i,l=x+w*i,chosen=lit.includes(j),tint=j>=8?2:j>=4?0:1;
  return touchZone('d'+j,txt(l+w/2,y-27,placeNames[j],w<65?18:21,palette[tint])+
   rect(l+3,y,w-6,78,chosen?'#ffe7ab':tints[tint],9,stroke(chosen?R:'white',chosen?3:1))+
   txt(l+w/2,y+41,c,41,chosen?R:I)+(j&&j%4===0?ln(l+w,y-2,l+w,y+80,M,1.5,dash):''))
 }).join('')
}
studio(8,8,(v,gate)=>{
 const a=[358100,520016,1100000,693088,7310402,5702100,88005500,12300001][v],b=a+100,c=a-10;
 const rows=[[a,b,c],[b,c,a],[a,c,b],[c,b,a]][v%4],order=[c,a,b],k=[...String(b)].findIndex((u,i)=>u!==String(c)[i]);
 const len=String(a).length,w=530/len;
 return {name:'从高位找出三个数第一次不同的那一列，再把数从小到大排好。',init:()=>({col:-1,slots:[]}),
 view(s){
  const board=rows.map((n,i)=>{
   let y=58+i*66;
   return dragGroup('tile'+i,tagBar(17,y,196,55,n,i,!s.slots.includes(i),29),'移动 '+n)+
    [...String(n)].map((u,j)=>touchZone('c'+j,rect(242+j*w,y,w-4,55,s.col===j?'#ffe9ac':tints[i],9)+txt(240+(j+.5)*w,y+28,u,36,s.col===j?R:I))).join('')
  }).join('');
  const label=many(len,i=>txt(240+(i+.5)*w,30,placeNames[len-1-i],21,M)).join('');
  return labSvg(label+board+many(3,i=>{
   let j=s.slots[i];return labTarget(i,j==null?emptySlot(30+269*i,273,202,64,'第 '+(i+1)+' 个'):touchZone('undo'+i,tagBar(30+269*i,273,202,64,rows[j],j,true,28)))+(i<2?txt(265+i*269,304,'＜',27,I):'')
  }).join(''),354)
 },act(s,id,p){
  const j=+id.slice(-1);
  if(id.startsWith('c'))s.col=j;
  else if(id.startsWith('undo'))delete s.slots[j];
  else{
   const i=p.tap?[0,1,2].find(h=>s.slots[h]==null):p.land;
   if(i==null)return '拖到下方的空格内。';
   const prev=s.slots.indexOf(j);
   if(prev>=0)s.slots[prev]=s.slots[i];
   s.slots[i]=j
  }
 },check:s=>s.col!==k?'从最高位开始，找到第一列数字不全相同的位置。':order.every((x,i)=>rows[s.slots[i]]===x)||'再比一比，从小到大排列。点下方数字可以取回。',
 hint:s=>s.col<0?'点上方的一列数字，再拖动左侧数卡。':'把左边的数拖进下方三个框。点已放入的数可以撤回。',
 log:s=>'左起第 '+(s.col+1)+' 列 · '+s.slots.map(i=>rows[i]).join('＜'),ok:()=>order.join(' ＜ ')}
});
for(const id of [9,10])studio(id,10,(v,gate)=>{
 const approximate=id===10,k=(approximate?v>=5:v%2===1)?8:4,u=k===4?'万':'亿';
 const n=approximate?[164999,525000,129999,3704999,6754321,354000000,450000000,2300500120,649999999,815400000][v]:[1640,32,508,105,210,7,670,1040,8600,590][v]*10**k;
 const len=String(n).length,d=Math.floor(n/10**(k-1))%10,res=Math.round(n/10**k);
 const name=approximate?'把 '+n+' 四舍五入到'+u+'位，写成以“'+u+'”为单位的近似数。':'把 '+n+' 改写成以“'+u+'”为单位的数。';
 return {name,init:()=>({i:-1,how:'',rel:''}),
 view(s){
  const w=Math.min(77,740/len),start=(800-len*w)/2;
  let g=digitField(n,approximate?[s.i]:many(s.i+1,i=>i),{y:62});
  if(s.i>=0){
   const x=start+w*(len-1-s.i);
   g+=ln(x,45,x,152,R,4)+line('M'+x+' 154l-10 14h20Z',R,1,R);
   if(!approximate)g+=txt(400,188,'选中末尾 '+(s.i+1)+' 位',24,M);
   else if(!gate)g+=txt(400,187,'观察'+placeNames[s.i]+'位上的 '+String(n)[len-s.i-1],24,M);
  }
  g+=txt(279,256,n,30,I)+tagBar(424,222,91,65,s.rel||'？',3,true,31)+tagBar(529,222,166,65,'？'+u,0,false,29);
  return labSvg(g,315)
 },
 tray:s=>labRow(...(approximate?['舍去','进一'].map(a=>labBtn(a,a,s.how===a?'active':'')):[]),...['＝','≈'].map(a=>labBtn(a,a,s.rel===a?'active':''))),
 act(s,id){if(id[0]==='d')s.i=+id.slice(1);else if(['舍去','进一'].includes(id))s.how=id;else s.rel=id},
 check:s=>s.i!==k-1?(approximate?'保留到'+u+'位，要看右边第一位。':'从最右边数，点需要换掉的第 '+k+' 个 0。'):approximate&&s.how!==(d>=5?'进一':'舍去')?'看清决定进舍的数字，满 5 进一。':s.rel!==(approximate?'≈':'＝')?'是近似数还是和原数一样大？检查连接符号。':true,
 always:gate,hint:s=>s.i<0?(approximate?'点决定进舍的数字，选进舍方法和符号。':'从右往左，点要换掉的那串 0 中最左边一个。'):'在下方选择符号，注意保留原数里还需要的 0。',
 spec:()=>[['结果（'+u+'）',res]],log:s=>'从右第 '+(s.i+1)+' 位 '+s.how+s.rel,ok:()=>n+(approximate?' ≈ ':' ＝ ')+res+u,
 finish:s=>labSvg(digitField(n,approximate?[k-1]:many(k,i=>i),{y:65})+txt(400,231,n+'  '+s.rel+'  '+res+u,39,P),300)}
});
studio(12,8,(v,gate)=>{
 const a=[6,12,30,100,55,28,9,23][v],center=a*10000;
 return {name:'一个自然数四舍五入到万位约是 '+a+' 万。标出范围，再写最小数和最大数。',init:()=>({l:0,r:20}),
 view(s){
  const l=70+33*s.l,r=70+33*s.r;
  let g=ln(70,148,730,148,M,5)+ln(l,148,r,148,G,12)+many(21,i=>{
   const x=70+i*33;return ln(x,130,x,165,i%5?M:I,i%5?2:4)+(i%10===0?txt(x,90,(a-1+i/10)+' 万',25):'')
  }).join('');
  g+=txt(400,36,'每小格表示 1000',23,M);
  for(const [id,x,c,label] of [['l',l,P,'起点'],['r',r,R,'界线']]){
   g+=dragGroup(id,dot(x,148,20,c,edge)+ln(x,169,x,199,c,3)+txt(x,226,label,23,c)+dot(x,148,32,'transparent'),label)
  }
  return labSvg(g+txt(400,286,gate?'蓝点表示最小数，橙点表示最大数再加 1。':'从蓝点开始算，到橙点前一个数为止。',22,M),310)
 },preview:(s,id,x)=>ln(x,72,x,226,P,3,dash),
 tray:()=>labRow(labBtn('l-','蓝点 ←'),labBtn('l+','蓝点 →'),labBtn('r-','橙点 ←','warm'),labBtn('r+','橙点 →','warm')),
 act(s,k,p){const i=k[0];s[i]=clampLab(p?Math.round((p.x-70)/33):s[i]+(k[1]==='+'?1:-1),i==='l'?0:11,i==='l'?9:20)},
 check:s=>s.l===5&&s.r===15||'两侧各找一个进位的分界点。',hint:()=> '把两个圆点拖到分界处。右边的分界点已经进到下一个万。',spec:()=>[['最小数',center-5000],['最大数',center+4999]],log:s=>'界点位置 '+s.l+'、'+s.r,ok:()=>center-5000+' ～ '+(center+4999)+'，右边再多 1 就会进位。'}
});
studio(14,8,(v,g)=>{
 const birth=['19880512','20040316','19991207','20060824','19871002','20130507','20100221','19941130'][v],code=['016','037','105','202','351','604','537','892'][v],str='••••••'+birth+code+'•',sex=+code%2?'男':'女';
 return {name:'在示例号码上框出出生日期，点出判断性别的那一位，再填写信息。',init:()=>({a:-1,b:-1,i:-1,sex:''}),
 view(s){
  let art=rect(10,10,780,290,'#ebf4ff',22,stroke('#bfd5ef'))+txt(400,47,'教学示例　·　号码已遮挡',23,M);
  art+=[...str].map((n,i)=>{
   const x=23+i*42;
   return dragGroup('d'+i,rect(x,92,39,69,s.i===i?'#ffc66f':i>=s.a&&i<=s.b?'#a0e7df':'white',6,stroke('#a4c0e4',1.5))+txt(x+19,127,n,32)+txt(x+19,188,i+1,19,M),'第 '+(i+1)+' 位')
  }).join('');
  art+=txt(230,247,'日期　'+(s.a>=0?str.slice(s.a,s.b+1):'拖动框选'),23,G)+txt(602,247,s.i>=0?'第 '+(s.i+1)+' 位　'+str[s.i]:'点选一位',23,R);
  return labSvg(art,311)
 },
 preview:(s,id,x)=>{let i=+id.slice(1),j=clampLab(Math.floor((x-23)/42),0,17);return rect(22+42*Math.min(i,j),90,42*(1+Math.abs(i-j)),73,'#99e8d777',7,stroke(G))},
 tray:s=>labRow(...['男','女'].map(t=>labBtn(t,t,s.sex===t?'active':'')),labBtn('clear','重新框选')),
 act(s,id,p){if(p){let i=+id.slice(1),j=clampLab(Math.floor((p.x-23)/42),0,17);
   if(p.tap&&s.a>=0)s.i=i;else{s.a=Math.min(i,j);s.b=Math.max(i,j)}
  }else if(id==='clear'){s.a=s.b=s.i=-1}else s.sex=id},
 check:s=>s.a!==6||s.b!==13?'第 7 到第 14 位是出生日期，请从头拖到尾。':s.i!==16?'再点一下倒数第二位。':s.sex!==sex?'第 17 位，奇数表示男，偶数表示女。':true,
 hint:s=>s.a<0?'从出生年份的第一位拖到日期的最后一位。':'轻点判断性别的那一位，选择性别并填日期。',spec:()=>[['出生日期（8 位）',birth,'年、月、日分别写 4 位、2 位、2 位。']],log:s=>'日期区间 '+(s.a+1)+'～'+(s.b+1)+'，第 '+(s.i+1)+' 位 · '+s.sex}
});


studio(39,12,(v,gate)=>{
 const [a,b]=[[58,18],[47,29],[150,40],[79,61],[53,37],[320,50],[89,31],[74,42],[250,60],[68,49],[36,73],[440,30]][v];
 const m=v%3,H=Math.ceil(a/10)*10,K=Math.ceil(b/10)*10,p=a*b,t=String(p).match(/0*$/)[0].length;
 const list=[p,m===0?H*K+100:m===1?p+3:p/10,m===0?2*H*K:m===1?p-2:p*10];
 const labels=['上界','积的个位','末尾 0 的个数'],ans=[H*K,p%10,t][m],names=['把两个数都往上估到整十数','只看两个因数的个位','先圈出因数末尾的零'];
 const slots=m===0?[[H-10,H,H+10],[K-10,K,K+10]]:null;
 const valid=s=>m?s.marks[0]===String(a).length-(m===2?String(a).match(/0+$/)[0].length:1)&&s.marks[1]===String(b).length-(m===2?String(b).match(/0+$/)[0].length:1):s.marks[0]===1&&s.marks[1]===1;
 return {name:names[m]+'，划去两个不可能的积。',init:()=>({marks:[-1,-1],gone:[]}),
 view:s=>labSvg(txt(400,63,'×',52,I)+[a,b].map((n,j)=>{
 const x=215+j*370,d=String(n);
 return [...d].map((k,i)=>{const a=x+(i-(d.length-1)/2)*68,hi=m&&(m===2?s.marks[j]>=0&&i>=s.marks[j]:s.marks[j]===i);
 return (m?touchZone:(k,t)=>t)('d'+j+i,rect(a-32,21,64,84,hi?Y:'white',12,stroke(hi?R:'#bbd2f5'))+txt(a,63,k,54,hi?R:I))}).join('')+
 (m===0?slots[j].map((k,i)=>touchZone('d'+j+i,tagBar(x-146+i*101,123,93,53,k,j,s.marks[j]===i,28))).join(''):txt(x,148,s.marks[j]<0?'点选数字':m===1?'选中 '+d[s.marks[j]]:'圈出 '+d.slice(s.marks[j]),25,M))}).join('')+
 ln(42,195,758,195,'#cfdef6',2)+list.map((n,i)=>{const x=59+(i+v+1)%3*233,on=s.gone.includes(i);return touchZone('p'+i,tagBar(x,221,212,79,n,on?3:0,false,37)+(on?ln(x+11,290,x+200,233,R,7):''))}).join(''),327),
 act(s,k){let i=+k[1];if(k[0]==='d'){if(m===2&&String([a,b][i])[+k[2]]!=='0'&&!gate)return '看清末尾的 0。';s.marks[i]=+k[2]}
 else s.gone=s.gone.includes(i)?s.gone.filter(q=>q!==i):s.gone.concat(i)},
 check:s=>!valid(s)?['选刚好比原数大的整十数。','个位在最右边。','点每个因数末尾的第一个 0。'][m]:s.gone.length!==2?'请划去两个数。':s.gone.includes(0)?'检查划掉的数，有一个仍然可能。':true,
 hint:s=>!valid(s)?[ '在每个因数下选一个最接近的较大整十数。','点出两个个位。','点每个因数末尾的第一个 0。'][m]:s.gone.length!==2?'点击划去不可能的积，再点可恢复。':'把判断的依据写下来。',
 spec:()=>m===0?formula(eqForms(H,'×',K),ans,'上界','两个整十数相乘。'):[[labels[m],ans,m===1?'乘两个个位，取积的个位。':'前面相乘还可能产生新的 0。']],
 ok:()=>a+' × '+b+' ＝ '+p+'，核对成功。',log:s=>'划去 '+s.gone.map(i=>list[i]).join('、')}
});


function zeroProductExam(a,b){
 const bare=n=>Number(String(n).replace(/0+$/,'')),units=n=>String(n).length-String(bare(n)).length,need=units(a)+units(b);
 const lab={name:'算 '+a+' × '+b+'，点出两个因数末尾的 0，写出添零前的积和最后的积。',init:()=>({marked:[]}),
 view:s=>labSvg(txt(400,98,'×',53)+[a,b].map((n,j)=>{
  const str=String(n);return [...str].map((d,i)=>touchZone('p'+j+i,tagBar(179+364*j+(i-(str.length-1)/2)*87,47,78,99,d,s.marked.includes('p'+j+i)?3:j,s.marked.includes('p'+j+i),48))).join('')
 }).join('')+txt(400,224,'已圈出 '+s.marked.length+' 个数字',26,M)+s.marked.map((p,i)=>tagBar(361+(i-(s.marked.length-1)/2)*86,257,76,72,String([a,b][+p[1]])[+p[2]],3,true,38)).join(''),370),
 act(s,p){s.marked=s.marked.includes(p)?s.marked.filter(k=>k!==p):s.marked.concat(p)},
 check:s=>s.marked.length===need&&s.marked.every(p=>+p[2]>=String(bare([a,b][+p[1]])).length)||'因数末尾的 0 没圈对。',
 spec:()=>[['添零前的积',bare(a)*bare(b)],['最终的积',a*b]],log:s=>'圈了 '+s.marked.length+' 个数字'};
 return E(lab.name,'',a*b,'',{studio:lab})
}
function ringExam(angle,left){
 const task=gauge(angle,left);
 const lab={name:'从起始边的 0 出发，选读数圈，写出角的度数。',init:()=>({ring:-1}),view:()=>task.art,
 tray:s=>labRow(...['内圈','外圈'].map((n,i)=>labBtn('r'+i,n,s.ring===i?'active':''))),
 act(s,k){s.ring=+k[1]},check:s=>s.ring===Number(left)||'读数圈选错了。',
 spec:()=>[['角的度数（°）',angle]],log:s=>['内圈','外圈'][s.ring]||'没有选读数圈'};
 return E(lab.name,'',angle,'°',{studio:lab})
}
