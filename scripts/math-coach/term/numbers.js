const cn='零一二三四五六七八九',places=['个','十','百','千','万','十万','百万','千万','亿','十亿','百亿','千亿'];
function readCn(n){
 if(n===0)return '零';
 let out='',pending=false;
 for(let k=2;k>=0;k--){
  const v=Math.floor(n/10000**k)%10000;
  if(!v){if(out)pending=true;continue}
  if(out&&(pending||v<1000))out+='零';
  pending=false;
  let part='';
  for(let i=3;i>=0;i--){
   const digit=Math.floor(v/10**i)%10;
   if(!digit){if(part)pending=true;continue}
   if(pending)part+='零';pending=false;
   if(!(digit===1&&i===1&&!part&&!out))part+=cn[digit];
   part+=['','十','百','千'][i];
  }
  out+=part+['','万','亿'][k];pending=false;
 }
 return out;
}
function groups(n){
 const a=String(n).split(/(?=(?:\d{4})+$)/);
 return flow(...a.map((v,j)=>card('<span class="sub">'+['个','万','亿'][a.length-j-1]+'级</span>'+div('eq',v))));
}
function divider(n,pos){
 let s=String(n),parts=[...s].map((v,j)=>'<b>'+v+'</b>'+(j<s.length-1?'<button data-hit="'+(j+1)+'" style="padding:0;border:0;width:.54em;height:1.43em;background:#f1f6ff;color:#a2b8db;font-size:1em">'+(j+1===pos?'┃':'┊')+'</button>':'')).join('');
 return div('digits',parts,'font-size:min('+(51/s.length)+'cqw,8vh);gap:.05em')
}
function rank(n,k,markIt=false){
 const s=String(n);
 return '<div class="digits" style="font-size:min('+(73/s.length)+'cqw,8vh);gap:.06em">'+[...s].map((d,i)=>hitBtn(s.length-i-1,d,'cell'+(markIt&&i===s.length-k-1?' yes':''))).join('')+'</div>';
}
function counters(n,title){
 return svg(many(n,i=>{const x=90+i%5*155,y=69+Math.floor(i/5)*130;return rect(x-60,y-38,120,76,i===9?Y:L,16)+txt(x,y,title,28,i===9?R:P)}).join(''),800,268);
}
define(1,v=>{
 const h=[36,208,560,91][v],t=[4500,306,7,2010][v],n=h*10000+t;
 return seq('游园人数 '+n+' 人',hit('从右往左，点出*第一级分界线*',frame('假期共有这些游客',divider(n)),String(n).length-4,'从个位起，数满四位，在第 4 位左边点一下。'),
 num('这个数里有*多少个整万*？',groups(n),h,'个万','看万级里写了什么。'),
 choose('哪种表示和原数相同？',digits(n),h+'万＋'+t,[h+'万＋'+t*10,h+'千＋'+t],'万级表示多少个万，个级表示还剩多少个一。'))
});
define(2,v=>{
 const n=[9,7,8,6][v],u=v===3?'千':'万',above=v===3?'万':'十万';
 return seq(n+' 个'+u+'凑成十个',num('再添几个'+u+'就能*进一*？',counters(n,'1'+u),10-n,'个'+u,'数一数，凑够 10 个。'),
 fill('把十个小单位*换成大单位*',counters(10,'1'+u),'10 个'+u+' ＝ {1} 个{'+above+'}',['10',u,'百万'],'满十向左进一位。'))
});
define(3,v=>{
 const [a,unit,what,b]=[[1000,'厘米','纸叠起来高 10 厘米',10],[100,'千克','书重 20 千克',20],[500,'盒','糖装 5 盒',5],[200,'包','卡片装 4 包',4]][v],times=100000/a;
 const view=stack(note('每 '+a+' '+['张','本','颗','张'][v]+what),table([['数量',a,'100000'],['对应量',b+unit,'？']]));
 return seq(a+' 个一份，推算十万',num('十万里有*多少份*？',view,times,'份','用 100000 除以每份的数量。'),num('推算总量，*一共多少'+unit+'*？',stack(view,calcView(b,'×',times)),b*times,unit,'每份对应的量乘份数。'))
});
define(4,v=>{
 const k=4+v,d=[2,1,2,1][v],a=places[k],b=places[k+d];
 return seq(a+' 到 '+b,fill('把计数单位*从小到大*排好',note('每往左一位，计数单位就扩大到原来的 10 倍。'),'{'+a+'} ＜ {'+places[k+1]+'} ＜ {'+places[k+2]+'}',[],'看谁表示的数量更大。'),
 num('大单位是小单位的*多少倍*？',stack(flow(metric('大单位',b),metric('小单位',a,G)),mini('1 个'+b+' ＝ '+gap+' 个'+a)),10**d,'倍','每隔一位乘一次 10。'))
});
define(5,v=>{
 const k=[5,8,3,7,10,1][v],s='38476510239',p=places[k],r=Math.floor(k/4);
 const order=places.slice(4*r,4*r+4).reverse();
 return seq('找'+p+'位',hit('在数中点出*'+p+'位*',rank(s),k,'从右到左，个位、十位、百位、千位……'),
 fill('补全这一行的*四个数位*',note(['个级','万级','亿级'][r]+'，左边的数位更高。'),order.map(x=>'{'+x+'位}').join(' '),[],'先找这一级最右边的数位。'),
 choose(p+'位的*计数单位*是什么？',frame('数级　·　数位　·　计数单位',rank(s,k,true)),p,[p+'位',['个','万','亿'][r]+'级',places[k+1]],'计数单位不带“位”字。'))
},6);
define(6,v=>{
 const n=[7474200,60800070,30040500,100020006,4060800,500080040,32000004,20703060][v],s=String(n),reading=readCn(n);
 const arr=s.split(/(?=(?:\d{4})+$)/);
 let steps=[hit('先从右数四位，*点分级线*',divider(n),s.length-4,'从个位往左数，满四位点竖线。')];
 if(s.length>8)steps.push(hit('再往左数四位，*分出亿级*',divider(n,s.length-4),s.length-8,'从第一条线再向左数四位。'));
 const opts=[reading.includes('零')?reading.replace('零','零零'):reading+'零',reading.includes('零')?reading.replace('零',''):reading.replace('万','亿')];
 return seq('读出 '+n,...steps,choose('这个数要读*几个零*？',groups(n),(reading.match(/零/g)||[]).length,[0,1,2,3],'每级末尾的 0 不读，中间连续的 0 只读一个。'),
 choose('选出*正确读法*',groups(n),reading,opts,'从高到低，读完万级加“万”，不要漏掉中间的零。',reading))
},8);
define(7,v=>{
 const n=[60800070,3070508,200070001,5060030,48030006,40005008][v],s=String(n),read=readCn(n),a=s.split(/(?=(?:\d{4})+$)/);
 const rows=[['数级',...['亿级','万级','个级'].slice(-a.length)],['写数',...a.map((g,j)=>j===a.length-1?'□□□□':g)]];
 return seq('写出'+read,num('写出*个级的四位数字*',frame(read,table(rows)),a.at(-1),'','不足四位，前面补 0。'),
 num('把万级单独写出来'+(a.length>2?'，*写满四位*':'，*不写单位*'),stack(note(read),mini((a.length>2?a[0]+' 亿　':'')+gap+' 万　'+a.at(-1))),a.at(-2),'','先找“万”字前面的这一段。'),
 num('合起来，*写出整个数*',stack(note(read),table([rows[0],['写数',...a.map(x=>'□'.repeat(x.length))]])),s,'','从最高级写起，不够四位的低级要在前面补 0。'),
 choose('读回去，哪一个与原数相同？',digits(n),read,[readCn(n+100),readCn(n+10000)],'逐级读，核对占位的 0。'))
},6);
define(8,v=>{
 const a=[357800,520006,1100000,698888][v],b=a+100,c=a-10,d=[36,51,110,68][v];
 const aa=[a,b,c].sort((x,y)=>x-y),j=String(a).split('').findIndex((x,i)=>x!==String(b)[i]);
 return seq('比较 '+a+'、'+b+'、'+c,hit('从高位比，在下排点出*第一处不同*',stack(rank(b).replaceAll('data-hit=', 'disabled data-static='),rank(a)),String(a).length-j-1,'从最高位向右找，点下面那一行。'),
 fill('把三个数*从小到大*排列',note('先比位数，位数相同再从高位比。'),aa.map(x=>'{'+x+'}').join('＜'),[],'最小的放左边。'),
 choose('统一单位后，*填什么符号*？',eq(a+'　○　'+d+'万'),a<d*10000?'＜':a===d*10000?'＝':'＞',['＜','＞','＝'],'右边去掉“万”字，末尾添四个 0。'))
});
define(9,v=>{
 const k=[4,8,4,8,4,8][v],u=k===4?'万':'亿',a=[1640,32,508,105,210,7][v],n=String(a)+'0'.repeat(k);
 return seq(n+' 改写成'+u,choose('改写成'+u+'，要*去掉几个 0*？',groups(n),k,[3,4,8,5],'看要去掉几个完整的数级。'),
 choose('数值没有变，*填什么符号*？',mini(n+'　○　'+gap+u),'＝',['≈','＞','＜'],'整万整亿改写，大小不变。'),num('填好改写后的数',stack(digits(n),eq('＝ '+gap+u)),a,u,'只去掉指定个数的 0，留下来的 0 也要写。'))
},6);
define(10,v=>{
 const k=v>=4&&v<=6?8:4,u=k===4?'万':'亿',n=[509787562,64999,69500,99365519,547800000,2850000000,399900000,65000][v],p=10**k,d=Math.floor(n/(p/10))%10;
 return seq(n+' 四舍五入到'+u+'位',choose('哪一条说的是*近似数*？',note('留意“约”和“大约”。'),'观众大约有 2 万人',['座位编号是 205','售出 365 张票'],'近似数表示大概的数量。'),
 hit('保留到'+u+'位，点出*决定进舍的数字*',rank(n),k-1,'保留到'+u+'位，看它右边的第一位。'),
 choose('看到 '+d+'，该怎么做？',rank(n,k-1,true),d>=5?'进一':'舍去',['进一','舍去'],'0 到 4 舍去，5 到 9 进一。'),
 fill('选符号，写出*近似数*',groups(n),n+'{≈}{'+Math.round(n/p)+'}'+u,['＝',String(Math.round(n/p)+(d>=5?-1:1))],'求近似数要用约等号。'))
},8);
define(11,v=>{
 const s=['505050','808080','303030','707070'][v],k=[5,3,1,3][v];
 return seq('自然数与 '+s,choose('最小的自然数是几？',flow(...[0,1,2,3].map(n=>metric('自然数',n))),0,[1,2,'没有最小的'],'一个也没有用 0 表示。'),
 choose('有没有最大的自然数？',eq('0，1，2，3，…'),'没有',['有','最大是 999999'],'任何一个自然数还能再加 1。'),
 num('高亮的数字*表示多少*？',digits(s,s.length-1-k),Number(s[0])*10**k,'','看清它在哪个数位上。'))
});
define(12,v=>{
 const a=[6,12,30,100,55][v],min=a*10000-5000,max=a*10000+4999;
 const view=stack(note('四舍五入到万位，约是 '+a+' 万'),svg(ln(83,90,715,90,M)+[125,400,675].map((x,i)=>dot(x,90,10,i===1?P:G)+txt(x,45,[a-1,a,a+1][i]+' 万',28)).join('')+txt(260,142,'从哪里开始？',24,P)+txt(545,142,'到哪里结束？',24,R),800,184));
 return seq('约 '+a+' 万的整数范围',num('原数*最小*是多少？',view,min,'','从前一个万的中点开始，千位是 5 才进一。'),num('原数*最大*是多少？',stack(view,mini(min+' ～ '+gap)),max,'','再加 1 就要进到下一个万了。'),choose([max+1,min,max,min-1,a*10000][v]+' 在范围里吗？',eq(min+' ～ '+max),[0,3].includes(v)?'不在':'在',['在','不在'],'最小数和最大数都算在内。'))
},5);
define(13,v=>{
 const a=[12,28,36,40][v],x=[a+' 路公交车','车上有 '+a+' 人',a+' 号座位'];
 return seq(a+' 的不同含义',choose('哪个数表示*有多少*？',big(a),x[1],x,'能数出多少人、多少件的是数量。'),choose('把座位号相加能得到人数吗？',flow(metric('小宁',a+'号'),metric('小方',a+1+'号')),'不能',['能'],'座位号用来区分位置。'))
});
define(14,v=>{
 const birth=['19880512','20040316','19991207','20060824','19871002'][v],seqNo=['016','037','105','202','351'][v],s='••••••'+birth+seqNo+'•';
 const row=(start,len)=>svg([...s].map((d,j)=>{const x=30+52*j,lit=j>=start&&j<start+len;return zone(j+1,rect(x-23,34,46,70,lit?Y:L,7)+txt(x,69,d,36,lit?R:I)+txt(x,129,j+1,17,M))}).join(''),947,159);
 return seq('示例号码 '+s,hit('出生日期从*第几位*开始？',row(0,0),7,'前 6 位是地址码。'),num('按年月日写出*八位出生日期*',row(6,8),birth,'','第 7 至 14 位，月份和日期各占两位。'),hit('点出判断性别的那一位',row(0,0),17,'从右边数第二位。'),choose('按编码规则判断性别',row(16,1),+seqNo%2?'男':'女',['男','女'],'第 17 位是奇数表示男，偶数表示女。'))
},5);
define(15,v=>{
 const c=v+2,n=[7,15,3,9,12][v],s='04'+pad(c)+pad(n);
 return seq('学号 '+s,fill('给这位同学*编六位学号*',note('四年级 '+c+' 班 '+n+' 号。年级、班号、序号依次各占两位。'),'{04}{'+pad(c)+'}{'+pad(n)+'}',[String(c),String(n).padStart(3,'0')],'每段都要写满两位，不够就补 0。'),
 num('这是四年级*几班*？',flow(box('04'),card(hot(pad(c))),box(pad(n))),c,'班','中间两位是班号。'),
 num('同班下一名同学的*六位学号*是？',digits(s),'04'+pad(c)+pad(n+1),'','前四位保持不变，序号加 1，不足两位补 0。'))
},5);
define(16,v=>{
 const t=['科学','故事','体育','艺术'][v],code=['K','G','T','Y'][v],n=[8,19,109,5][v];
 const desc=note('图书馆按类别编号，类别字母后面接 3 位流水号。');
 return seq(t+'类图书编号 '+n,choose('选出稳定又能区分同类图书的信息',desc,'类别和流水号',['书架和借阅次数','颜色和书名','借书人和日期'],'一本书换书架以后，编号也应该不变。'),
 num('第 '+n+' 本，补足*三位流水号*',frame(t+'类用 '+code+' 表示',big(code+' □□□')),pad(n,3),'','不满 3 位，在左边补 0。'),
 choose('再来一本同类图书，*接着编*',eq('已用　'+code+pad(n,3)),code+pad(n+1,3),[code+pad(n,3),code+pad(n+1,4),'X'+pad(n+1,3)],'字母不变，流水号加一，保持三位。'))
});
