'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seat=standalone?null:parent.seats[Number(window.frameElement.dataset.seat)],topic=standalone||seat.info;
if(seat){seat.sourceDoc=document;document.body.classList.add('dual');parent.watchTouches(document,()=>seat)}
document.body.classList.add('b'+topic.block);
$('#pack').textContent=topic.pack;$('#title').textContent=topic.title;
$('#catalog').href=$('.home').href='../index.html#'+topic.key;
$('#paired').href='../coach.html#'+topic.key;$('#classLink').href='../coach.html#class-'+topic.key;
const gen={},define=(id,fn,n=4)=>gen[id]={fn,n},seq=(text,...steps)=>({text,steps:steps.flat()}),cycle=(a,i)=>a[i%a.length];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),sum=a=>a.reduce((v,x)=>v+x,0),pad=(n,l=2)=>String(n).padStart(l,'0');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const P='#235de5',G='#087e6e',R='#df5914',I='#182f57',M='#577299',L='#e9f2ff',Y='#ffefba',V='#7945cb',T='#d7f6ed';
const div=(c,s,style='')=>'<div class="'+c+'" style="'+style+'">'+s+'</div>',big=s=>div('big',s),eq=s=>div('eq',s),mini=s=>div('mini',s),note=s=>div('note',s),stack=(...s)=>div('stack',s.join('')),flow=(...s)=>div('flow',s.join('')),card=s=>div('card',s),box=s=>div('slab',s);
const hi=t=>'<em>'+t+'</em>',hot=t=>'<mark>'+t+'</mark>',gap=hi('□');
const digits=(n,mark=-1)=>div('digits',[...String(n)].map((d,j)=>'<b style="'+(mark===j?'background:'+Y+';color:'+R:'')+'">'+d+'</b>').join(''));
const table=(rows,compact=false)=>'<table class="gridTable '+(compact?'compact':'')+'">'+rows.map((r,i)=>'<tr>'+r.map((c,j)=>{const tag=i&&j?'td':'th';return '<'+tag+'>'+c+'</'+tag+'>'}).join('')+'</tr>').join('')+'</table>';
const tag=(name,attrs,content='')=>'<'+name+' '+attrs+'>'+content+'</'+name+'>';
const svg=(s,w=800,h=310)=>tag('svg','viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid meet"',s);
const ln=(x,y,a,b,c=I,w=4,attrs='')=>tag('line','x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+attrs);
const dot=(x,y,r=8,c=I,attrs='')=>tag('circle','cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+attrs);
const rect=(x,y,w,h,c=L,r=10,attrs='')=>tag('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+attrs);
const txt=(x,y,t,size=27,c=I,attrs='')=>tag('text','x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" '+attrs,esc(t));
const line=(d,c=I,w=4,fill='none',attrs='')=>tag('path','d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round" stroke-linecap="round" '+attrs);
const dash='stroke-dasharray="9 9"', edge='stroke="white" stroke-width="3"',stroke=c=>'stroke="'+c+'" stroke-width="2"';
const group=(s,attrs)=>tag('g',attrs,s),zone=(val,s)=>group(s,'data-hit="'+esc(val)+'"'),hitBtn=(val,label,cls='chunk')=>'<button class="'+cls+'" data-hit="'+esc(val)+'">'+label+'</button>';
const arr=(x,y,u,v,c=P,w=5)=>{let a=Math.atan2(v-y,u-x);return ln(x,y,u,v,c,w)+[-.55,.55].map(k=>ln(u,v,u-17*Math.cos(a+k),v-17*Math.sin(a+k),c,w)).join('')};
const pill=(x,y,s,c=P,bg=L,w=128)=>rect(x-w/2,y-24,w,48,bg,13)+txt(x,y,s,25,c);
const choose=(q,view,ans,opts,hint,ok)=>({type:'choice',q,view,ans:String(ans),opts:[...new Set([ans,...opts].map(String))],hint,ok});
const num=(q,view,ans,unit='',hint='',ok)=>({type:'num',q,view,ans:String(ans),unit,hint,ok});
const hit=(q,view,ans,hint,ok)=>({type:'hit',q,view,ans:String(ans),hint,ok});
const fill=(q,view,pattern,extra=[],hint='',ok)=>({type:'fill',q,view,pattern,ans:[...pattern.matchAll(/\{([^{}]+)\}/g)].map(m=>m[1]),extra:extra.map(String),hint,ok});
const draw=(q,view,config,hint,ok)=>({type:'draw',q,view,config,hint,ok});
const fillEq=(q,view,items,hint='',extra=[])=>fill(q,view,items.map(x=>'{'+x+'}').join(''),extra,hint);
const ops=['＋','－','×','÷'];
const op=(q,view,s,hint)=>choose(q,view,s,ops,hint);
const pathStep=(q,view,from,to,hint,opts={})=>draw(q,view,{from,to,...opts},hint);
const pointStep=(q,view,to,hint,opts={})=>draw(q,view,{to,...opts},hint);
const nudge=(q,view,n,unit,hint)=>num(q,view,n,unit,hint);
const frame=(text,sub)=>stack(note(text),sub);
function flag(view,labels){return stack(view,div('picks',labels.map(a=>hitBtn(a,a)).join('')))}
function calcView(a,s,b,answer=gap){return eq(a+' '+s+' '+b+' ＝ '+answer)}
function choicesFrom(label,view,values,idx,hint){return choose(label,view,values[idx],values,hint)}
function metric(label,n,c=P){return card('<span class="sub">'+label+'</span>'+div('eq',n,'color:'+c))}
function ticks(x,y,count,unit,gap,txtEvery=1,c=I){
 return ln(x,y,x+gap*count,y,c,3)+many(count+1,i=>ln(x+i*gap,y,x+i*gap,y-((i%txtEvery)?9:17),c,2)+(i%txtEvery?'':txt(x+i*gap,y+23,i*unit,21,c))).join('')
}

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

function column(a,b,phase,shift=0){
 const ones=a*(b%10),tens=a*Math.floor(b/10),x=515,dx=57;
 const row=(n,y,c=I,off=0)=>[...String(n)].reverse().map((d,i)=>rect(x-(i+off)*dx-25,y-24,50,48,c===G?T:c===P?L:'#f3f6fb',6)+txt(x-(i+off)*dx,y,d,38,c)).join('');
 const title=phase===1?'乘个位':phase===2?'乘十位':phase===3?'再相加':'先对位';
 let s=txt(94,40,title,27,M)+row(a,43)+row(b,98)+txt(210,98,'×',41,P)+ln(190,130,545,130,I,3);
 if(phase>=1)s+=row(phase===1?'?':ones,165,P);
 if(phase>=2)s+=row(phase===2?'?':tens,220,G,1)+txt(515,220,'0',30,'#8ca1c1');
 if(phase>=3)s+=ln(190,251,545,251,I,3)+row(phase===3?'?':a*b,286,I);
 if(phase===1||phase===2)s+=rect(x-(phase-1)*dx-26,72,52,52,'none',8,stroke(R));
 if(!phase){s+=row(ones,165,P);s+=many(5,i=>{let px=x-dx*i;return zone(i,rect(px-25,198,50,56,Y,6)+txt(px,226,'?',32,R)+txt(px,282,['个','十','百','千','万'][i],22,M))}).join('')}
 return svg(s,665,324);
}
function calculator(a,b){
 const code=String(a)+'×'+String(b)+'＝';
 return stack(note('顺序输入 '+a+' × '+b),div('eq','<span id="screen">0</span>','background:#173760;color:white;border-radius:.33em;padding:.28em .6em;min-width:7.5em;letter-spacing:.04em'));
}
define(36,v=>{
 const a=[2987,5104,6982,4137][v],b=[19,31,42,58][v],estimate=Math.round(a/1000)*1000*Math.round(b/10)*10;
 return seq('计算器 '+a+' × '+b,choose('哪道题更适合用计算器？',note('快速核对两道题的结果。'),a+' × '+b,['25 × 4','100 ＋ 50'],'整百、整十或凑整可以直接口算。'),
 choose('按之前，先估一估积有多大',big(a+' × '+b),estimate,[estimate/10,estimate*10],'两个因数分别看成接近的整千、整十数。'),
 {type:'calculator',q:'按顺序输入，*最后按等号*',view:calculator(a,b),ans:a+'×'+b+'＝',result:a*b,hint:'先输入第一个数，再按乘号、第二个数和等号。',ok:'计算结果是 '+a*b+'。'},
 choose('和估算结果比较，显示正常吗？',flow(metric('估计',estimate),metric('显示',a*b,G)),'合理',['少一位','多一位'],'比较数的大小是否相近。'))
});
define(37,v=>{
 const a=v+2,N=i=>Number('1'.repeat(i)),rows=many(a-1,i=>[N(i+1)+' × '+N(i+1),N(i+1)**2]);
 return seq('连续 '+a+' 个 1 的积',num('观察对称数字，*写出下一行的积*',table([['算式','积'],...rows,[N(a)+' × '+N(a),'？']],true),N(a)**2,'','从 1 依次数到 '+a+'，再倒着数回 1。'),
 {type:'calculator',q:'用计算器*核对规律*',view:calculator(N(a),N(a)),ans:N(a)+'×'+N(a)+'＝',result:N(a)**2,hint:'按顺序输入算式。',ok:'核对结果 '+N(a)**2},
 choose('规律能一直照搬吗？',frame('两个因数都由十个 1 组成，观察乘积的中间。',stack(mini('1111111111 × 1111111111'),mini('＝ 1234567900987654321'))),'不能，有进位',['能，一直对称'],'从第十位开始，数字相加会发生进位。'))
});
define(38,v=>{
 const [a,b,limit,x,y,money]=[[42,53,2000,40,50,false],[48,39,2000,50,40,true],[52,34,1450,50,30,false],[58,28,1800,60,30,true],[485,19,9500,500,20,true],[55,42,2000,50,40,true]][v];
 const view=note(money?'每套 '+a+' 元，买 '+b+' 套，带 '+limit+' 元够吗？':'每排 '+a+' 座，共 '+b+' 排，能坐下 '+limit+' 人吗？');
 const case5=v===5,upper=money&&!case5;
 const reason=case5?'要证明钱不够，试着把总价往小估。':money?'要证明钱够，先把总价往大估。':'要证明座位够，先把座位往小估。';
 return seq(a+' × '+b+' 与 '+limit+' 比较',choose(case5?'试着证明不够，*怎样估*？':'试着证明够，*怎样估*？',view,upper?'两个都往大估':'两个都往小估',['两个都往大估','两个都往小估','一个估大一个估小'],reason),
 num('算出估计的结果',frame(view.replace(/<[^>]+>/g,''),calcView(x,'×',y)),x*y,money?'元':'座',reason),
 choose('只凭这个估计，*能确定吗*？',stack(view,mini('实际'+(money?'总价':'座位')+(upper?' ＜ ':' ＞ ')+x*y)),v===4?'还不能确定':case5?'一定不够':'一定够',['一定够','一定不够','还不能确定'],v===4?'估大了超过预算，实际数还要算一算。':reason),
 num('再算准确值，核对一下',stack(view,calcView(a,'×',b)),a*b,money?'元':'座','用原来的两个数相乘。',money?(a*b>limit?'钱不够。':'钱够用。'):'座位够用。'))
},6);
define(39,v=>{
 const [a,b,bad,method]=[[58,18,4534,'估范围'],[47,29,1364,'看个位'],[150,40,600,'数末尾零'],[79,61,4819,'看个位'],[320,50,16000,'数末尾零'],[89,31,8759,'估范围']][v];
 const view=eq(a+' × '+b+' ＝ '+hot(bad));
 const k=method==='估范围'?num('两个都往上估，积小于几？',stack(view,mini(Math.ceil(a/10)*10+' × '+Math.ceil(b/10)*10)),Math.ceil(a/10)*10*Math.ceil(b/10)*10,'','用两个较大的整十数相乘。'):method==='看个位'?num('正确的积，*个位*是几？',view,(a*b)%10,'','只乘两个个位数，看乘积的个位。'):num('正确的积，*末尾有几个 0*？',view,String(a*b).match(/0+$/)[0].length,'个','先看前面相乘会不会再产生 0。');
 return seq(a+' × '+b+' 判断积',k,choose('这个结果可能正确吗？',view,bad===a*b?'可能':'不可能',['可能','不可能'],'对照刚才得到的特征。符合特征还要用原式核对。'),num('再算准确值，核对结果',calcView(a,'×',b),a*b,'','认真写出正确的积。'))
},6);
define(40,v=>{
 const a=4+v,b=12+2*v,c=15+v,d=8+v;
 const view=note('买了 '+a+' 箱笔，每箱 '+b+' 盒，每盒 '+c+' 支。每支 '+d+' 元。共多少支？');
 return seq(a+' 箱笔，每箱 '+b+' 盒，每盒 '+c+' 支',choose('先去掉*多余条件*',view,'每支 '+d+' 元',[a+' 箱','每箱 '+b+' 盒','每盒 '+c+' 支'],'问数量，不问花多少钱。'),
 num('一共有多少盒？',stack(view,mini('箱数 × 每箱盒数')),a*b,'盒','把前两个数量相乘。'),num('一共有多少支？',stack(view,calcView(a*b,'×',c)),a*b*c,'支','总盒数乘每盒支数。'))
});

function eye(x,y){
 return line('M'+(x-36)+' '+y+'q36 -36 72 0q-36 36 -72 0Z',P,3,'white')+dot(x+6,y,14,P)+dot(x+10,y-4,4,'white')
}
function sight(v,show=false){
 const x=290+v*16,y=164+v*4,o=[85,48+v*4],j=[x,y],end=[x+(300-y)*(x-o[0])/(y-o[1]),300];
 const base=rect(28,300,745,15,'#c4ebd9',5)+ln(28,300,773,300,G,4)+rect(x-24,y,24,300-y,'#ec9950',4)+many(4,i=>ln(x-22,y+i*30,x,y+i*30,'#ffe1ae',3)).join('')+
 (show?ln(...o,...end,P,4)+ln(x,300,end[0],300,R,9)+dot(...end,9,P):'')+eye(...o)+dot(...j,9,R);
 return {base,o,j,end,x}
}
define(41,v=>{
 const {base,o,j,end,x}=sight(v),solved=sight(v,true).base,first=v%2===0;
 const a=[x+72,300],b=[end[0]+88,300],label=first?'甲':'乙';
 return seq('围墙后能看见谁 '+(v+1),pathStep('从眼睛出发，*画到墙的上边缘*',svg(base,800,359),o,j,'从眼睛拖到橙色圆点。'),
 pathStep('沿视线延长，*拖到地面*',svg(base+ln(...o,...j,P,4),800,359),j,end,'顺着刚才的直线画下去。',{tol:36}),
 hit('点出地面上*能看到的点*',svg(solved+zone(first?'乙':'甲',pin(a,first?'乙':'甲',R,34)+dot(...a,29,'transparent'))+zone(label,pin(b,label,G,34)+dot(...b,29,'transparent')),800,365),label,'从墙脚到视线落地点之间被挡住了。'))
});
function compareViews(high,v){
 return svg([0,1].map(i=>{
  if(!high){
   const x=i?257:124,t=27*324/(x-32);
   return group(rect(2,3,394,291,'#f2f7ff',14)+ln(356,16,356,237,M,5)+ln(32,126,356,126-t,P,3)+ln(32,126,356,126+t,P,3)+ln(x,99,x,153,I,9)+ln(356,126-t,356,126+t,R,10)+dot(32,126,10,P)+txt(193,261,['甲','乙'][i],26)+txt(x,69,'挡板',20),'transform="translate('+(i*402)+' 0)"')
  }
  let x=202,y=148,eyeX=high?35:i?93:27,eyeY=high?(i?22:85):45;
  let u=x+(222-y)*(x-eyeX)/(y-eyeY);
  return group(rect(2,3,394,291,'#f2f7ff',14)+ln(19,222,375,222,G)+rect(x-13,y,13,222-y,'#e99549',2)+ln(eyeX,eyeY,u,222,P,3)+ln(x,222,u,222,R,10)+dot(eyeX,eyeY,10,P)+txt(190,261,['甲','乙'][i],26), 'transform="translate('+(i*402)+' 0)"');
 }).join(''),802,300)
}
define(42,v=>{
 const high=v%2===0,bigger=v>=2;
 return seq((high?'登高':'远近')+'观察 '+(v+1),choose('看橙色盲区，哪幅图*挡住的范围更'+(bigger?'大':'小')+'*？',compareViews(high,v),bigger?'甲':'乙',['甲','乙'],'比较两条橙色线的长度。'),
 choose(high?'观察点升高，盲区怎样变？':'挡板向眼睛靠近，屏幕上被挡的范围怎样变？',compareViews(high,v),high?'变小':'变大',['变小','变大','不变'],high?'看视线与地面的交点。':'蓝点是眼睛，右端是屏幕。看橙色线。'))
});
define(43,v=>{
 const o=[65,180],x=322+v*18,a=[x,124],b=[x,236],e=[713,180-56*648/(x-65)],f=[713,360-e[1]];
 const art=grid(800,360)+ln(713,12,713,346,M,5)+ln(...a,...b,R,13)+pin(a,'A')+pin(b,'B',R,31)+eye(...o);
 const cone=line('M'+a+'L'+e+'L'+f+'L'+b+'Z',R,2,'#ffdd9f80');
 const shadow=svg(ln(62,278,744,278,G)+ln(95,70,95,278,M,8)+dot(95,70,22,'#ffc23a')+ln(95,70,715,278,P,3)+ln(405,174,405,278,R,9)+ln(405,278,715,278,'#455d82',10)+txt(404,141,'小树',24,R)+txt(573,311,'影子',24,M),800,345);
 return seq('方格纸盲区 '+(v+1),pathStep('从观察点经过 A，*拖到右边界*',svg(art,800,360),o,e,'视线经过上端点，继续延长。'),
 pathStep('再经过 B，*画另一条边界*',svg(art+ln(...o,...e,P,4),800,360),o,f,'从观察点经过下端点，一直画到右边。'),
 pointStep('点一下*障碍物后面的盲区*',svg(art+ln(...o,...e,P)+ln(...o,...f,P),800,360),[515,180],'在两条视线之间、橙色障碍物右侧。',{check:([a,b])=>a>x&&a<713&&Math.abs(b-180)<56*(a-65)/(x-65),paint:(p,ok)=>ok?cone:dot(...p,12,R)}),
 choose('小树的高度不变，离路灯越近，影子怎样变？',shadow,'越短',['越长','不变'],'灯光沿直线传播，看树顶到地面的那一段。'))
});
const buildings=['红塔','蓝楼','绿树'];
function object(i,x,y,s=1){
 const art=[rect(-18,-35,36,64,'#ffb497',3)+line('M-30 -35L0 -66L30 -35Z',R,2,R)+rect(-7,6,14,23,R,3),
 rect(-26,-38,52,67,'#96bfff',4)+many(4,i=>rect(-17+(i%2)*22,-26+Math.floor(i/2)*22,12,13,'#255fbc',2)).join(''),
 rect(-5,-12,10,41,'#ab6b3f',2)+dot(0,-25,31,G)+dot(-17,-12,17,'#28a88a')][i];
 return group(art,'transform="translate('+x+' '+y+') scale('+s+')"')
}
function bird(v){
 const items=[[235,115],[510,220],[390,158]],coords=[[378,305],[378,35],[95,167],[685,167]];
 const order=[0,1,2].map(i=>(i+v)%3);
 const art=rect(143,62,492,210,'#edf5ff',18)+items.map(([x,y],i)=>object(order[i],x,y,.65)).join('')+coords.map(([x,y],j)=>zone(j,pill(x,y,'甲乙丙丁'[j],P,L,78)+dot(x,y,32,'transparent'))).join('');
 const facing=[[0,2,1],[1,2,0],[0,2,1],[1,2,0]].map(arr=>arr.map(i=>order[i]));
 return {art,order,facing}
}
define(44,v=>{
 const j=v%3,ord=many(3,i=>(i+j)%3),target=ord[v%2?2:0];
 const scene=ln(65,260,740,260,M,3)+ord.map((k,i)=>object(k,160+i*236,120)+ln(160+i*236,164,160+i*236,248,M,3,dash)+zone(i,dot(160+i*236,260,27,L,stroke(P))+txt(160+i*236,260,'甲乙丙'[i],26,P))).join('');
 const rev=v%2===1;
 return seq('拍摄顺序 '+(v+1),hit('正对'+buildings[target]+'拍照，*点出拍摄点*',svg(scene),rev?2:0,'沿着正前方看，找到正对的物体。'),
 fill('从'+(rev?'丙到甲':'甲到丙')+'，*排好正前方的景物*',svg(scene+(rev?arr(655,211,130,211,R):arr(130,211,655,211,R))),[...(rev?[...ord].reverse():ord)].map(i=>'{'+buildings[i]+'}').join(' → '),[],'沿箭头方向逐一经过。'))
});
define(45,v=>{
 const {art,facing}=bird(v%3),j=v,first=facing[j][0],last=facing[j][2],t='甲乙丙丁'[j];
 return seq('从'+t+'看景物 '+(v+1),choose('站在'+t+'面向场地，*最左边*是什么？',svg(art,800,345),buildings[first],buildings,['从下往上看，左手对着图的左边。','从上往下看，左手对着图的右边。','从左往右看，左手对着图的上方。','从右往左看，左手对着图的下方。'][j]),
 fill('从'+t+'走到对面'+('乙甲丁丙'[j])+'，*从左到右排列*',svg(art,800,345),[last,facing[j][1],first].map(x=>'{'+buildings[x]+'}').join(' '),[],'转过身，左右顺序反过来。'))
});
function stations(n,focus=-1,allPaths=false){
 const dx=660/(n-1),x=i=>70+i*dx;
 let art=ln(x(0),229,x(n-1),229,M,4);
 for(let i=0;i<n;i++){
  if(i===focus||allPaths)for(let j=i+1;j<n;j++)art+=line('M'+x(i)+' 222 Q'+((x(i)+x(j))/2)+' '+(205-61*(j-i))+' '+x(j)+' 222',[P,G,R,V][i%4],3);
  art+=markPt([x(i),229],String.fromCharCode(65+i),i===focus?R:P)
 }
 return svg(art,800,296);
}
define(56,v=>{
 const n=v+4,start=[70,200],end=[730,200],travel=v%2;
 const view=svg(ln(70,200,730,200,M)+[0,n-1].map(i=>markPt([70+i*660/(n-1),200],i?'终点':'起点')).join('')+many(n-2,i=>dot(70+(i+1)*660/(n-1),200,13,'white',stroke(P))).join(''));
 return seq((travel?'车站':'钻洞')+'示意图 '+n+' 点',num('把每个'+(travel?'车站':'洞口')+'画成一个点，*需要几个点*？',note('一条直线上有 '+n+' 个'+(travel?'车站，包括起点和终点。':'洞口，任意两个洞口之间都能打通一个直洞。')),n,'个','每个位置只算一次。'),
 pathStep('从起点拖到终点，*画出最长的一段*',view,start,end,'拖过中间各个点，一直画到终点。'),
 num('只数相邻两点间的*小段*，有几段？',stations(n),n-1,'段','两端都有点，段数比点数少 1。'))
});
define(57,v=>{
 const n=4+v;
 return seq(n+' 点数线段',...many(n-1,i=>num('从 '+String.fromCharCode(65+i)+' 向右，*能连几条*？',stations(n,i),n-1-i,'条','只连右边的点，每个点连一次。')),
 num('把各组线段加起来',stack(stations(n,-1,true),mini(many(n-1,i=>n-1-i).join(' ＋ ')+' ＝ '+gap)),n*(n-1)/2,'条','各组相加，不要重复。'))
});
define(58,v=>{
 const n=[6,5,4,7][v],k=n*(n-1)/2;
 return seq(n+' 站车票',num('只从左往右，新增末站后*增加几种票*？',stations(n),n-1,'种','每个老站到新站都有一种。'),
 num('只从左往右，*一共几种票*？',stations(n,-1,true),k,'种','从左往右依次计数。'),
 num('去程、回程分开售票，*共有几种*？',stack(mini('A 到 B 与 B 到 A 是两种票'),stations(n)),2*k,'种','反方向也有同样多的票。'))
});

function expr(parts){
 return div('flex',parts.map((x,i)=>ops.includes(x)?hitBtn(i,x):mini(String(x))).join(''),'gap:.39em')
}
const signs=['＋','－','×','÷'];
define(46,v=>{
 const cases=[
 [1000,'－',289,'＋',11,1,711,722,'有 1000 本，借出 289 本，又还回 11 本。'],
 [260,'＋',18,'×',5,3,90,350,'原有 260 箱，又运来 5 车，每车 18 箱。'],
 [720,'÷',8,'×',3,1,90,270,'720 张纸平分给 8 组，3 组共几张？'],
 [840,'－',240,'÷',6,3,40,800,'840 张卡中，送出 240 张的六分之一。'],
 [560,'－',160,'－',40,1,400,360,'560 元先用去 160 元，再用去 40 元。']
 ];
 const [a,s,b,t,c,j,m,ans,desc]=cases[v],e=[a,s,b,t,c],f=j===1?[m,t,c]:[a,s,m];
 return seq(e.join(' '),fill('先根据题意*填两个符号*',note(desc),a+'{'+s+'}'+b+'{'+t+'}'+c,signs.filter(x=>x!==s&&x!==t),'按数量变化的顺序列式。'),
 hit('点一下*先算的符号*',expr(e),j,'先乘除，后加减。同级从左往右。'),
 num('只算这一步',eq(e.slice(j-1,j+2).join(' ')+' ＝ '+gap),m,'','先算刚才点中的那一部分。'),
 op('下一行，*抄下剩余的运算符*',stack(mini(e.join(' ')),eq('＝ '+f[0]+'　?　'+f[2])),f[1],'没有算到的符号要原样抄。'),
 num('写出结果',stack(mini(e.join(' ')),eq('＝ '+f.join(' '))),ans,'','看清第二行的运算符。'))
},5);
define(47,v=>{
 const k=[91,54,63,72][v],x=[41,50,39,68][v],y=x-2-v,z=[4,3,5,6][v],m=x-y,a=k*m*z;
 const orig=[a,'÷','[',z,'×','(',x,'－',y,')',']'];
 return seq(orig.join(' '),hit('先点最里面的*运算符*',expr(orig),7,'先算小括号里的减法。'),
 num('只算小括号',eq(x+' － '+y+' ＝ '+gap),m,'','大数减小数。'),
 fill('小括号算完，*中括号要保留*',mini(orig.join(' ')),'＝ '+a+'{÷}{[}'+z+'{×}'+m+'{]}',['＋','－'],'中括号内还有乘法。'),
 num('再算中括号',stack(mini(a+' ÷ [ '+z+' × '+m+' ]'),eq(z+' × '+m+' ＝ '+gap)),m*z,'','先算括号里面的乘法。'),
 num('最后算除法',calcView(a,'÷',m*z),k,'','原来的除号不能抄成别的符号。'))
});
define(48,v=>{
 const a=[286,25,139,18][v],b=[114,16,461,32][v],s=v%2?'×':'＋',result=v%2?a*b:a+b;
 return seq(a+s+b+' 交换验算',fill('换位置，*符号跟着写*',eq(a+' '+s+' '+b),'＝ {'+b+'}{'+s+'}{'+a+'}',[v%2?'＋':'×'],'两个数换位置，原来的运算符号不变。'),
 fill('用字母表示交换律',eq('a '+s+' b ＝ ？'),'＝ {b}{'+s+'}{a}',[v%2?'÷':'－'],'交换两个字母的位置。'),
 num('用交换后的算式验算',calcView(b,s,a),result,'','交换两个数，得数不变。'),
 choose('减法和除法也都能随便交换吗？',eq('8 ÷ 2　和　2 ÷ 8'),'不能',['能'],'被除数和除数的位置不能随意交换。'))
});
define(49,v=>{
 const a=158+v*12,b=45+v*10,c=200-b;
 return seq('加法结合 '+a+'＋'+b+'＋'+c,hit('保留原顺序，点出*和第三个数凑整*的数',div('picks',[a,b,c].map((x,i)=>hitBtn(i,x)).join(' ＋ ')),1,'看后两个数的尾数。'),
 fill('把后两个数*先结合*',mini([a,b,c].join(' ＋ ')),'＝ '+a+'{＋}{(}'+b+'{＋}'+c+'{)}',['×'],'连加变形后仍然是连加。'),
 fill('补全加法结合律',eq('(a ＋ b) ＋ c'),'＝ a{＋}({b}{＋}{c})',['×'],'数的先后顺序不变。'),
 num('先凑整再算',calcView(a,'＋',200),a+200,'','后两个数的和是 200。'))
});
define(50,v=>{
 const a=500+v*100,b=124+v*7,c=200-b;
 return seq('连减 '+a+'－'+b+'－'+c,choose('怎样算*一共拿走多少*？',note('有 '+a+' 张纸，第一次拿走 '+b+' 张，第二次拿走 '+c+' 张。'),b+' ＋ '+c,[b+' － '+c,a+' － '+b],'两次拿走的数量要合起来。'),
 fill('把两次减法改成一次',eq(a+' － '+b+' － '+c),'＝ '+a+'{－}('+b+'{＋}'+c+')',['×'],'括号外仍然是减号，括号里算总数。'),
 fill('填出字母式',eq('a － b － c'),'＝ a{－}({b}{＋}{c})',['÷'],'从总数里一次减去两部分的和。'),
 num('算出剩下的数量',calcView(a,'－',b+c),a-b-c,'张','先把拿走的两部分相加。'))
});
define(51,v=>{
 const a=[25,125,25,125][v],b=11+v*2,c=a===25?4:8;
 return seq(a+'×'+b+'×'+c+' 配对',fill('先交换，把*凑整搭档放一起*',eq([a,b,c].join(' × ')),'＝ ('+a+'{×}{'+c+'}){×}{'+b+'}',['＋'],'25 和 4、125 和 8 配对，符号都用乘号。'),
 fill('只改变分组，写出*乘法结合律*',eq('(a × b) × c'),'＝ a{×}({b}{×}{c})',['＋'],'结合律只调整先算哪两个数。'),
 num('算出乘积',calcView(a*c,'×',b),a*b*c,'','先算凑整的一对。'),choose('除法也能这样改变分组吗？',stack(eq('(24 ÷ 6) ÷ 2 ＝ 2'),eq('24 ÷ (6 ÷ 2) ＝ 8')),'不能',['能'],'看看两行的结果是否相同。'))
});
define(52,v=>{
 const [a,b,k]=[[125,64,8],[25,24,4],[125,56,8],[25,36,4],[125,72,8]][v];
 return seq(a+' × '+b+' 拆积',choose('把 '+b+' 拆成*哪两个因数*更方便？',big(a+' × '+b),k+' × '+b/k,[k+' ＋ '+(b-k),2+' × '+b/2],'找能与 '+a+' 相乘凑整的数。'),
 fill('写下拆开的那一行',eq(a+' × '+b),'＝ '+a+'{×}{'+k+'}{×}{'+b/k+'}',['＋'],'先写搭档，再写剩下的因数。'),
 num('先算括号里的积',eq('('+a+' × '+k+') × '+b/k),a*k,'','乘法结合律不改变乘号。'),
 num('再乘剩下的因数',calcView(a*k,'×',b/k),a*b,'','把剩下的因数乘上去。'))
},5);
function area(a,b,c){
 const x=102,y=78,w=596,u=w*b/(b+c);
 return svg(rect(x,y,u,155,L,0,stroke(P))+rect(x+u,y,w-u,155,T,0,stroke(G))+txt(52,155,a,34)+txt(x+u/2,40,b,31,P)+txt(x+u+(w-u)/2,40,c,31,G)+txt(x+u/2,155,'甲',32,P)+txt(x+u+(w-u)/2,155,'乙',32,G)+txt(400,275,'两块长方形的高相同',24,M));
}
define(53,v=>{
 const a=[8,7,12,25][v],b=[12,16,24,26][v],c=[9,8,6,14][v],view=area(a,b,c);
 return seq(a+'×('+b+'＋'+c+') 面积',fill('分开算面积，*先写甲再写乙*',view,'{'+a+'}×'+b+'{＋}{'+a+'}×'+c,[b,c,'×'],'两块都要乘同一个高。'),
 fill('提取相同的高',eq(a+' × '+b+' ＋ '+a+' × '+c),'＝ {'+a+'}{×}('+b+'{＋}'+c+')',['－'],'两块面积相加，中间的加号不变。'),
 fill('补全*分配律*',eq('a × (b ＋ c)'),'＝ {a}×b{＋}{a}×c',['b','c','×'],'括号外的因数分别乘里面的两个数。'),
 num('长合起来，再乘高',calcView(a,'×',b+c),a*(b+c),'','整块的长等于两段长之和。'))
});
define(54,v=>{
 const a=[148,47,65,36][v],b=[21,32,19,28][v],x=Math.floor(b/10)*10,y=b%10;
 return seq(a+' × '+b+' 拆成和',fill('按十位和个位*拆成和*',big(a+' × '+b),'＝ '+a+'×({'+x+'}{＋}{'+y+'})',['×',x/10],'十位上的数字表示几个十。'),
 num('竖式第一行，乘个位',column(a,b,1),a*y,'','第一个部分是 '+a+' × '+y+'。'),
 num('第二行*实际表示多少*？',column(a,b,2),a*x,'','十位上的 '+x/10+' 表示 '+x+'，要算上占位的 0。'),
 num('合并两个部分积',column(a,b,3),a*b,'','用乘法分配律，两个部分积相加。'))
});
define(55,v=>{
 const cases=[['(25 × 4) × 8','25 × (4 × 8)','乘法结合律','积'],['(25 ＋ 4) × 8','25 × 8 ＋ 4 × 8','乘法分配律','和'],['42 ＋ 58','58 ＋ 42','加法交换律','和'],['(36 ＋ 14) ＋ 86','36 ＋ (14 ＋ 86)','加法结合律','和'],['25 × 36','36 × 25','乘法交换律','积'],['(80 － 3) × 4','80 × 4 － 3 × 4','乘法分配律','差']];
 const [a,b,c]=cases[v];
 return seq('辨析 '+a+' ＝ '+b,choose('观察变形，*用的是哪条运算律*？',stack(eq(a),mini('＝ '+b)),c,cases.map(x=>x[2]),'看交换了位置、改变了括号，还是分别乘。'),
 choose('这一题括号里是*和还是积*？',big(v%2?'(25 ＋ 4) × 8':'(25 × 4) × 8'),v%2?'和':'积',['和','积'],'看括号里的运算符。'),
 choose('选出正确的下一步',eq(v%2?'(25 ＋ 4) × 8':'(25 × 4) × 8'),v%2?'25 × 8 ＋ 4 × 8':'25 × (4 × 8)',['25 × 8 ＋ 4 × 8','25 × (4 × 8)','25 × 8 ＋ 4'],'括号里是积，不能把外面的数分别乘进去。'),
 fill('按甲、乙顺序，*先合并排数*',note('每排 8 块，甲区 12 排，乙区 '+(9+v)+' 排。'),'8{×}({12}{＋}{'+(9+v)+'})',['－','÷'],'按甲、乙的顺序合并排数，再乘每排块数。'),
 num('两区共铺了多少块砖？',mini('8 × (12 ＋ '+(9+v)+')'),8*(21+v),'块','先算括号里的排数。'))
},6);

const oval=(x,y,rx,ry,c,attrs='')=>tag('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+attrs);
const poly=(pts,c,edgeColor='#245398',w=2)=>line('M'+pts.join('L')+'Z',edgeColor,w,c);
function solid(kind,f=.46,vert=false){
 const x=383,r=134,y=250,h=199,t=y-h+f*h,w=kind===1?r*f:r;
 let s='';
 if(kind<2){
  s=oval(x,y,r,36,'#d5eaff',stroke(P));
  if(kind===0)s+=rect(x-r,y-h,r*2,h,'#d4e7ff',0)+ln(x-r,y,x-r,y-h,P,3)+ln(x+r,y,x+r,y-h,P,3)+oval(x,y-h,r,36,'#e9f3ff',stroke(P));
  else s+=line('M'+(x-r)+' '+y+' L'+x+' '+(y-h)+'L'+(x+r)+' '+y,'none',0,'#d4e7ff')+ln(x-r,y,x,y-h,P,3)+ln(x+r,y,x,y-h,P,3);
  s+=line('M'+(x-r)+' '+y+'a134 36 0 0 0 268 0',P,3);
  if(vert)s+=poly(kind===0?[[x-r,y],[x-r,y-h],[x+r,y-h],[x+r,y]]:[[x-r,y],[x,y-h],[x+r,y]],'#ffbd578f',R,4);
  else s+=oval(x,t,w,36*w/r,'#ffcc68cd',stroke(R))+ln(x-w-40,t,x+w+40,t,R,3,dash);
 }else{
  const l=kind===2?180:290,left=365-l/2,j=left+l,top=99,z=top+169*f;
  s=poly([[left,top],[j,top],[j,268],[left,268]],'#e5f0ff')+poly([[left,top],[left+65,54],[j+65,54],[j,top]],'#f1f7ff')+poly([[j,top],[j+65,54],[j+65,223],[j,268]],'#b8d7ff');
  s+=poly(vert?[[left,99],[left+65,54],[j,268]]:[[left,z],[j,z],[j+65,z-45],[left+65,z-45]],'#ffca62c0',R,4);
 }
 return svg(s+txt(666,179,['圆柱','圆锥','正方体','长方体'][kind],27,I),800,314);
}
define(59,v=>{
 const kind=[0,0,1,1,2,3][v],vert=v===1||v===3,name=['圆','长方形','圆','三角形','正方形','长方形'][v],thing=['圆柱','圆锥','正方体','长方体'][kind];
 const cut=vert?'沿穿过底面圆心的竖直面切':'平行于底面切';
 return seq(thing+(vert?'竖切':'横切'),choose('看橙色切面，*怎样切的*？',solid(kind,.5,vert),cut,['沿穿过底面圆心的竖直面切','平行于底面切','沿斜面切'].filter(x=>kind<2||!x.includes('圆心')),'观察切面与底面的位置。'),
 choose('这个切面实际是*什么形状*？',solid(kind,.5,vert),name,['圆','三角形','正方形','长方形（非正方形）'].filter(x=>name!=='长方形'||!x.startsWith('长方形')),'立体图画扁了，要想它平放时的形状。'),
 choose('哪一种切面是正方体切不出来的？',solid(2),'圆',['正方形','三角形','长方形'],'平直的面相交，切面的边都是直线。'))
},6);
define(60,v=>{
 const i=v%2,y=v>1?.64:.8;
 const pair=svg([y,.32].map((f,j)=>group(solid(i,f).replace(/^<svg[^>]+>|<\/svg>$/g,''),'transform="translate('+(j*415-54)+' 34) scale(.59)"')+txt(179+j*415,267,j?'乙':'甲',29)).join(''),800,308);
 return seq((i?'圆锥':'圆柱')+' 横切 '+(v+1),choose('同一个立体，甲和乙*谁的切面大*？',pair,i?'甲大':'一样大',['甲大','乙大','一样大'],'两次都平行底面切，想一想立体上下是否一样粗。'),
 choose('继续向上平移切面，*圆的大小*怎样变？',pair,i?'越来越小':'保持不变',['越来越小','越来越大','保持不变'],'圆柱上下同样粗，圆锥越靠近顶点越细。'))
});
const buildingsData=[
 [[2,1,0],[1,2,1]],[[1,3,2],[0,1,1]],[[0,2,2],[1,1,2]],[[1,2,1],[2,2,0]]
];
function cube(x,y,s,lit=false){
 const l=s,h=s*.48;
 return poly([[x,y],[x+l,y-h],[x,y-2*h],[x-l,y-h]],lit?'#ffeab3':'#cae4ff')+
 poly([[x,y],[x-l,y-h],[x-l,y-h+s],[x,y+s]],lit?'#ffc876':'#7aacf2')+
 poly([[x,y],[x+l,y-h],[x+l,y-h+s],[x,y+s]],lit?'#ffa34f':'#477fc9');
}
function city(a,top=8){
 let s='';
 a.forEach((row,y)=>row.forEach((z,x)=>{
  const cx=200+(x-y)*50,cy=206+(x+y)*24;
  s+=poly([[cx,cy],[cx+50,cy-24],[cx,cy-48],[cx-50,cy-24]],'#eaf2ff','#9eb8dd');
  for(let i=0;i<Math.min(z,top);i++)s+=cube(cx,cy-(i+1)*50,50,i+1===top);
 }));
 return s+txt(95,272,'前排',22,G)+txt(381,213,'后排',22,P)
}
function floorPlan(a,z,x=100,y=50,live=false){
 let s=txt(x+87,y-29,'第 '+z+' 层',23,I);
 a.forEach((r,j)=>r.forEach((n,i)=>{
  const val=n>=z?1:0,xx=x+i*58,yy=y+j*58;
  const c=rect(xx,yy,54,54,val?(live?Y:'#d7eaff'):'white',8,stroke(live?P:'#adcaee'))+txt(xx+27,yy+27,val,29,val?live?R:P:M);
  s+=live?zone(3*j+i,c):c
 }));
 return s+txt(x+84,y+137,'↓ 前排',21,G);
}
function plans(a){let h=Math.max(...a.flat());return svg(many(h,i=>floorPlan(a,i+1,400-(h-1)*122-87+i*244,71)).join(''),800,246)}
function layer(a,z,readBack=false){
 const ans=a.flat().map(n=>+(n>=z)).join('');
 const paint=bits=>{
  const model=a.map((r,j)=>r.map((n,i)=>Math.min(n,z-1)+Number(bits[j*3+i])));
  const board=[bits.slice(0,3),bits.slice(3)].map(row=>row.map(bit=>bit*z));
  const left=readBack?city(a,z):group(city(model,z),'transform="translate(0 69) scale(.72)"')+floorPlan(a,z,307,105);
  return svg(left+floorPlan(board,z,575,105,true)+txt(661,32,readBack?'补出图纸':'点格子搭楼',23,P),800,325);
 };
 return {type:'layer',q:readBack?'看橙色方块，*填第 '+z+' 层图纸*':'照左边图纸，*搭第 '+z+' 层*',paint,ans,view:paint(Array(6).fill(0)),supported:a.flat().map(n=>n>=z-1),hint:'下行是前排。先看后排，从左往右一格一格对照。'}
}
define(61,v=>{
 const a=buildingsData[v],h=Math.max(...a.flat()),n=z=>a.flat().filter(x=>x>=z).length;
 return seq('分层图搭大楼 '+(v+1),choose('图中 1 和 0 各表示什么？',plans(a),'1 有，0 无',['1 无，0 有','1 表示只有一层'],'每一层单独看，下行是前排。'),
 ...many(h,i=>layer(a,i+1)),
 num('全部搭好，*共有几块*？',svg(city(a)+txt(620,166,many(h,i=>n(i+1)).join(' ＋ '),28,P),800,320),sum(a.flat()),'块','把各层的方块数相加。'))
});
function separateRows(a){
 const spread=a.map((row,j)=>txt(48,80+155*j,j?'前排':'后排',22,G)+row.map((h,i)=>{
  const x=132+i*103,y=146+155*j;
  return poly([[x,y],[x+38,y-18],[x,y-36],[x-38,y-18]],'#edf5ff','#acbbcf')+many(h,k=>cube(x,y-(k+1)*38,38,k===h-1)).join('')
 }).join('')).join('');
 return stack(svg(group(city(a),'class="apart"')+group(spread,'class="apart" style="display:none"'),450,315),'<button class="chunk" id="splitRows">分开前后排</button>')
}
define(62,v=>{
 const a=buildingsData[v],total=sum(a.flat()),upper=a.flat().filter(n=>n>0).length;
 return seq('隐藏方块 '+(v+1),num('每一摞只数最上面一块，*数到几块*？',separateRows(a),upper,'块','按“分开前后排”，看橙色方块。每一摞只数一次。'),
 num('一共 '+total+' 块，有几块被压在下面？',frame('最上面一共数到 '+upper+' 块。',svg(city(a),450,315)),total-upper,'块','总数减去顶层各块。'),
 layer(a,2,true),hit('点出第一层*空着的位置*',svg(city(a,1)+floorPlan(a,1,559,92,true),800,310),a.flat().indexOf(0),'前排在下行，找第一层的 0。'))
});
const faces=['红','蓝','绿','黄'],fc=['#bd4126','#185dd6','#00805e','#9b5800'],fb=['#ffded1','#dae9ff','#c8f6e6','#ffe9a6'];
function roll(n,mask=false,turn=false){
 return svg(many(5,i=>{
  let x=77+i*161,k=i%4,r=(k+3)%4;
  const missing=mask&&i===4;
  if(i>=n)return i===n?zone('roll',rect(x-64,76,128,113,L,15,stroke(P))+txt(x,132,'再翻一次',25,P)):'';
  let s=poly([[x-59,102],[x+27,102],[x+57,60],[x-29,60]],missing?Y:fb[k])+poly([[x-59,102],[x+27,102],[x+27,188],[x-59,188]],'#e8f1fc')+poly([[x+27,102],[x+57,60],[x+57,146],[x+27,188]],fb[r])+txt(x,82,missing?'?':faces[k],29,missing?I:fc[k])+dot(x-16,145,8,P);
  if(turn&&i===n-1)s=group(s,'style="transform-origin:'+(x-59)+'px 188px;animation:tumble .55s ease-out both"');
  return s+txt(x,229,'第 '+(i+1)+' 次',22,M)+(i<4?arr(x+58,146,x+93,146,P,3):'')
 }).join('')+txt(398,24,'向右翻滚，只看朝上的面',22,M),800,265)
}
define(63,v=>{
 const k=v+1;
 return seq('翻滚周期，第 '+k+' 次',...many(3,i=>hit('点“再翻一次”，*看上面的颜色*',roll(i+1,false,i>0),'roll','每次向右翻一个面。')),
 choose('继续向右翻，第 5 次*哪一面朝上*？',roll(5,true),faces[0],faces,'向同一个方向翻 4 次，回到原来的面。'),
 num('从第 '+k+' 次开始，下一次'+faces[v]+'面朝上是*第几次*？',stack(roll(5),mini(k+'，'+gap+'，'+(k+8)+'，'+(k+12))),k+4,'次','相邻两次同色面朝上，中间相差 4 次翻滚。'))
});
define(64,v=>{
 const n=[28,30,41,67,100,202][v],r=n%4;
 return seq('正方体向右翻 '+n+' 次',num('每 4 次一轮，*余几次*？',stack(roll(5),mini(n+' ÷ 4 ＝ '+Math.floor(n/4)+' …… '+gap)),r,'次','刚好整除，余数写 0。'),
 choose('第 '+n+' 次*哪一面朝上*？',frame('余数是 '+r+'。',roll(5)),faces[(n-1)%4],faces,'余 0 对应第 4 次，其他余数对应第 1、2、3 次。'))
},6);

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

// 每组用两个不同的数，写数时不能从读数题抄答案。
const rwPairs=[
 [60800070,3050080],[32000004,52006007],[100020006,200070001],[7474200,8030050],
 [30040500,75000403],[5060030,40200080],[500080040,600300005],[20703060,9030002],
 [85070000,30002000],[73000608,700900060],[50806004,12030500],[240300500,90704000],
 [400030008,4500090],[7200045,500000007],[90600500,40700060],[6709004,300050080]
];
const rwTests=[
 [8030016,41050608],[62000705,370260],[90100506,32020407],[9004800,6100502],
 [700050002,504000009],[80200040,60300004],[56003000,7030060],[305020006,200040009]
];
const rwParts=n=>String(n).split(/(?=(?:\d{4})+$)/);
const rwLevels=['个级','万级','亿级'];
function rwCuts(n,selected=[],guide=false){
 const s=String(n);
 return '<div class="rwCut" style="--len:'+s.length+'">'+[...s].map((d,i)=>{
  const j=i+1,cut=selected.includes(j),lit=guide&&i>=s.length-4;
  return '<strong class="'+(lit?'counted':'')+'">'+d+'</strong>'+(j<s.length?
   '<button aria-label="从左第 '+j+' 个空隙" aria-pressed="'+cut+'" data-hit="'+j+'"><i></i></button>':'')
 }).join('')+'</div>';
}
function rwBoard(n,stage=-1,complete=false,showZero=false){
 const a=rwParts(n);
 return '<div class="rwBoard">'+a.map((s,j)=>{
  const level=a.length-j-1,active=stage===j;
  const cells=[...s].map((d,k)=>{
   const empty=stage>=0&&j>=stage&&!complete;
   // 这一串零后面还有本级的非零数字，才在这里读一个零。
   const voiced=d==='0'&&(k===0||s[k-1]!=='0')&&/[1-9]/.test(s.slice(k+1));
   const zero=showZero?(voiced?'zero sayZero':'quietZero'):'zero';
   return '<b class="'+(empty?'blank':d==='0'?zero:'')+'">'+(empty?'':d)+'</b>'
  }).join('');
  return '<div class="rwGroup l'+level+(active?' focus':'')+'"><label>'+rwLevels[level]+'</label><div>'+cells+'</div></div>'
 }).join('')+'</div>';
}
function rwChoices(n){
 const text=readCn(n),wrong=[readCn(n+10000),readCn(n+100),readCn(n+10)];
 if(text.includes('零'))wrong.unshift(text.replace('零',''));
 else wrong.unshift(text+'零');
 return [text,...new Set(wrong)].slice(0,4)
}
function rwTabs(phase){
 return '<div class="rwTabs">'+['分级','读数','写数'].map((x,i)=>'<button data-phase="'+i+'" aria-pressed="'+(phase===i)+'">'+(i+1)+'　'+x+'</button>').join('')+'</div>'
}
function rwSteps(v){
 const [n,m]=rwPairs[v],s=String(n),parts=rwParts(m),reading=readCn(n);
 const steps=[],add=(phase,step)=>{step.phase=phase;steps.push(step)};
 const lines=[];
 for(let pos=s.length-4;pos>0;pos-=4){
  const first=!lines.length;
  add(0,hit(first?'从右数四位，点出*分级线*':'再向左数四位，分出*亿级*',
   rwCuts(n,lines,!first),pos,'从右向左数满四位，点数字之间的虚线。','分对了！'));
  lines.push(pos)
 }
 add(1,choose('读一读，要读出*几个“零”*？',rwBoard(n),(reading.match(/零/g)||[]).length,[0,1,2,3],'每级末尾的 0 不读，中间连续的 0 只读一个。'));
 add(1,choose('从高到低，选出*正确读法*',rwBoard(n,-1,false,true),reading,rwChoices(n),'先看亿级和万级，再看个级前面有没有 0。',reading));
 const word='<div class="rwWord">'+readCn(m).replace(/[亿万]/g,x=>'<em>'+x+'</em>')+'</div>';
 parts.forEach((part,j)=>{
  const level=parts.length-j-1;
  const question=part==='0000'?'没有万级的数，*万级怎么写*？':j===0?'看读法，先写*'+rwLevels[level]+'*':'写出*'+rwLevels[level]+'*，写满四位';
  add(2,num(question,word+rwBoard(m,j),part,'',j?'不够四位，前面用 0 补齐。整级没有就写 0000。':'找到最高一级，按读法写出这一段。'))
 });
 add(2,num('合起来，写出*完整的数*',word+rwBoard(m,-1,true),m,'','按从左到右的顺序，连起来写，不丢掉占位的 0。','写对了！'+m+' 读作 '+readCn(m)+'。'));
 return seq('分级读数 '+n+' · 写数 '+readCn(m),...steps);
}
define(82,rwSteps,rwPairs.length);
function rwGuided(){
 const phase=step().phase;
 document.body.classList.add('rw');
 $('#dots').innerHTML=rwTabs(phase);
 if(phase===1&&$('.quietZero')){
  $('#scene').insertAdjacentHTML('beforeend','<div class="rwLegend"><span>橙色读“零”</span>　灰色不读</div>')
 }
 if(phase===0)$('#scene').insertAdjacentHTML('beforeend','<div class="rwWay">←　从右往左数</div>');
 all('[data-phase]').forEach(b=>b.onclick=()=>{
  idx=task.steps.findIndex(x=>x.phase===Number(b.dataset.phase));render()
 });
}
function rwTyped(){
 const cells=all('.rwGroup.focus b');
 cells.forEach((b,i)=>{b.textContent=input[i]||'';b.classList.toggle('zero',input[i]==='0')})
}
function rwGate(v){
 const [n,m]=rwTests[v];
 return {q:'大数的分级与读写',art:'',rw:true,n,m,optsRW:shuffle(rwChoices(n)),cuts:[],read:'',write:'',phase:0,
  a:[rwParts(n).join('｜'),readCn(n),String(m)].join('；')};
}
function rwAnswer(t){
 const num=[...String(t.n)].map((d,i)=>d+(t.cuts.includes(i+1)?'｜':'')).join('');
 answer=t.cuts.length&&t.read&&t.write?[num,t.read,t.write].join('；'):''
}
function rwExamUI(){
 document.body.classList.add('rw');
 const t=item,p=t.phase;
 const scene=$('#scene'),ctrl=$('#controls');
 $('#again').textContent='整题重做';
 $('h1').textContent=['点数字间的空隙，给这个数分级','选择这个数的正确读法','用数字写出这个数'][p];
 $('section').className=p===2?'numeric':'';
 let nav=$('#rwExamNav');
 if(!nav){$('h1').insertAdjacentHTML('beforebegin','<div id="rwExamNav"></div>');nav=$('#rwExamNav')}
 nav.innerHTML=rwTabs(p);
 all('[data-phase]').forEach(b=>b.onclick=()=>{if(!done){t.phase=+b.dataset.phase;rwExamUI()}});
 $('#next').textContent=p===2?'提交整题':'下一项';
 ctrl.innerHTML='';
 if(p===0){
  scene.innerHTML=rwCuts(t.n,t.cuts);
  all('.rwCut button').forEach(b=>b.onclick=()=>{
   if(done)return;
   const x=+b.dataset.hit;
   if(t.cuts.includes(x))t.cuts=t.cuts.filter(c=>c!==x);else t.cuts.push(x);
   b.setAttribute('aria-pressed',String(t.cuts.includes(x)));rwAnswer(t)
  })
 }else if(p===1){
  scene.innerHTML=big(t.n);
  ctrl.innerHTML=div('picks',t.optsRW.map(x=>'<button class="pick long'+(t.read===x?' chosen':'')+'">'+x+'</button>').join(''));
  all('.pick').forEach(b=>b.onclick=()=>{if(done)return;t.read=b.textContent;all('.pick').forEach(x=>x.classList.toggle('chosen',x===b));rwAnswer(t)})
 }else{
  scene.innerHTML=div('rwWord',readCn(t.m))+'<div class="rwResult">'+t.write+'</div>';
  ctrl.innerHTML='<div class="numpad"><div class="keys">'+[1,2,3,4,5,6,7,8,9,'退格',0,'清空'].map(k=>'<button class="key '+(typeof k==='string'?'op':'')+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>rwKey(b.textContent));
 }
 rwAnswer(t)
}
function rwKey(k){
 if(done||item.phase!==2)return;
 if(k==='清空')item.write='';
 else if(k==='退格')item.write=item.write.slice(0,-1);
 else if(/^\d$/.test(k)&&item.write.length<12)item.write+=k;
 else return;
 $('.rwResult').textContent=item.write;
 rwAnswer(item)
}
function rwAdvance(){
 if(item.phase<2){
  if(item.phase===0&&!item.cuts.length||item.phase===1&&!item.read){statusNote('请先完成这一项。');return}
  item.phase++;rwExamUI();return
 }
 if(!answer){statusNote('请完成分级、读数和写数后再提交。');return}
 submitGate()
}

// Four tabs share a page, but each keeps its original assessment and student key.
const multTopics=[{"block":0,"pack":"乘法与竖式","milestones":["1-7"],"title":"末尾添几个零","key":"k31","id":31,"unit":"找规律","info":"整十整百数相乘口算与末尾0乘法算理（保留积本身的0）","advanced":false,"name":"乘法与竖式 · 末尾添几个零","group":"term","index":31},{"block":0,"pack":"乘法与竖式","milestones":["1-8"],"title":"两位数乘两位数","key":"k33","id":33,"unit":"队列表演（二）","info":"两位数乘两位数竖式计算与第二行位值意义","advanced":false,"name":"乘法与竖式 · 两位数乘两位数","group":"term","index":33},{"block":0,"pack":"乘法与竖式","milestones":["1-8"],"title":"三位数乘两位数","key":"k34","id":34,"unit":"卫星运行时间","info":"三位数乘两位数估算与竖式计算（含多次进位）","advanced":false,"name":"乘法与竖式 · 三位数乘两位数","group":"term","index":34},{"block":0,"pack":"乘法与竖式","milestones":["1-8"],"title":"含零的乘法竖式","key":"k35","id":35,"unit":"卫星运行时间","info":"因数中间有0或末尾有0的三位数乘两位数简便竖式","advanced":false,"name":"乘法与竖式 · 含零的乘法竖式","group":"term","index":35}],multIds=multTopics.map(t=>t.id);
function multTabs(exam){
 if(!multIds.includes(topic.id))return;
 document.body.classList.add('mult');
 $('#pack').textContent='A 类 · 互动练习';$('#title').textContent='乘法与竖式';
 if(seat)return;
 const bar=document.createElement('div');bar.className='mtabs';
 $('#round').after(bar);
 bar.innerHTML=multTopics.map(t=>`<a href="#${t.key}" aria-current="${topic.id===t.id}">${t.id===35?'含零的乘法':t.title}</a>`).join('');
 if(!exam)window.onhashchange=()=>{
  const t=multTopics.find(t=>'#'+t.key===location.hash)||multTopics[0];
  if(t.id===topic.id)return;
  Object.assign(topic,t);count=0;seen.clear();
  all('.mtabs a').forEach(a=>a.setAttribute('aria-current',a.hash===location.hash||!location.hash&&a===bar.firstChild));
  $('#catalog').href=$('.home').href='../index.html#'+t.key;
  $('#paired').href='../coach.html#'+t.key;$('#classLink').href='../coach.html#class-'+t.key;
  begin(0)
 }
}
const facts={
 31:[[25,40],[150,40],[120,50],[60,300],[250,80],[320,30],[140,60],[50,80],[130,20],[40,700],[125,80],[80,90]],
 33:[[23,14],[45,23],[36,27],[57,46],[68,39],[74,58],[36,24],[29,37],[64,75],[47,52],[96,88],[88,65]],
 34:[[368,27],[486,32],[597,28],[742,39],[269,53],[824,68],[326,42],[789,56],[256,75],[624,15],[184,38],[968,97]],
 35:[[408,23],[240,45],[507,38],[360,28],[603,46],[520,36],[305,74],[470,61],[902,57],[180,39],[406,85],[720,49]]
};
const multPlaces=['个','十','百','千','万','十万'];
const revDigits=n=>[...String(n)].reverse().map(Number);
function stageMult(id,v){
 const [a,b]=facts[id][v],text=a+' × '+b,steps=[];
 const push=(kind,q,ans,hint,props={})=>steps.push({type:'mult',kind,q,ans:String(ans),hint,...props});
 if(id===31){
  const strip=x=>+String(x).replace(/0+$/,''),base=strip(a)*strip(b);
  const zeros=[a,b].flatMap((x,r)=>many(String(x).length-String(strip(x)).length,i=>r+'-'+i));
  push('pick','把两个因数末尾的 *0 点出来*',zeros.join(','),'从每个因数的最右边开始，遇到非零数字就停。');
  push('base','先算 *剩下的两个数* 相乘',base,'保留这一步算出来的所有数字。',{calc:strip(a)+' × '+strip(b)});
  push('append','把圈出的 *0 拖到积的末尾*',zeros.length,'算出来的 0 要保留，圈出的 0 一个都不能少。');
  push('total','写出 *完整的积*',a*b,'把前面算出的积和添上的 0 一起写下来。');
  return {text,a,b,steps,zeros,base}
 }
 const off=+(a%10===0),top=a/(off?10:1),A=revDigits(top),B=revDigits(b);
 if(id===35)push('zero',off?'简便竖式，先点出 *末尾的 0*':'点出 *中间占位的 0*',revDigits(a).indexOf(0),off?'末尾的 0 最后再添。':'中间的 0 也要参与计算。');
 push('align','把 *'+b+'* 拖到竖式里，对齐数位',off,off?'简便写法。把 '+B[0]+' 对准 '+A[0]+'，末尾留出一格。':'把 '+B[0]+' 对准上面的个位。');
 const rows=[[],[],[]];
 for(let r=0;r<3;r++){
  const sumRow=r===2,start=off+(r===1?1:0),n=sumRow?Math.max(rows[0].length,rows[1].length)-off:A.length;
  const rowName=['第一行','第二行','相加'][r];
  if(!sumRow)push('factor','点选 *这一次用来乘的数字*',r,r?'第二次用十位上的数去乘。':'先用个位上的数去乘。',{r});
  if(r===1)push('shift','第二行的末位 *写在哪一列*？',start,'乘的是几十，第二行比第一行左移一格。',{r});
  if(sumRow)push('sign','两行部分积 *用什么符号合起来*？','＋','把两行部分积相加。',{r});
  let carry=0;
  for(let j=0;j<n;j++){
   const c=start+j,x=sumRow?rows[0][c]??0:A[j],y=sumRow?rows[1][c]??0:B[r];
   const result=(sumRow?x+y:x*y)+carry;
   const calc=x+(sumRow?' ＋ ':' × ')+y+(carry?' ＋ '+carry:'');
   const state={r,c,j,calc,carry,rowName};
   push('digit',rowName+'，在 *'+multPlaces[c]+'位* 写几？',result%10,calc+' 的个位写在这一格。',state);
   rows[r][c]=result%10;carry=Math.floor(result/10);
   if(carry){
    if(j===n-1){
     push('digit','还剩 *几* 要写在左边？',carry,'把刚才算出的十位数字写在左边。',{...state,c:c+1,last:true});
     rows[r][c+1]=carry
    }else push('carry','向左边 *进几*？',carry,'写小一点，下一次算完要加上它。',state)
   }
  }
 }
 if(off)push('tail','把末尾的 *0 拖回来*',0,'把原来留出的 0 放到积的个位。',{r:2,c:0});
 return {a,b,text,steps,off,A,B}
}
for(const id of multIds)define(id,v=>stageMult(id,v),facts[id].length);
const mtButton=(label,val,cls='')=>`<button class="mc ${cls}" data-m="${val}">${label}</button>`;
function machinePad(label,expr,fast){
 return `<div class="machine"><div class="mlabel">${label}</div><div class="mcalc">${expr}</div><div class="mkeys">${[1,2,3,4,5,6,7,8,9,'退格',0,'确定'].map(k=>`<button class="${typeof k==='number'?'':k==='退格'?'undo':'go'}" data-digit="${k}" ${fast&&typeof k==='string'?'disabled':''}>${k}</button>`).join('')}</div></div>`
}
function drawMult(){
 const s=step(),{a,b,text,steps,off,A,B}=task,k=s.kind;
 const scene=$('#scene'),panel=$('#controls');
 $('section').className='mwork';
 $('#dots').innerHTML='';
 let partial='',marked=new Set(),grab=null;
 const previous=steps.slice(0,idx);
 const numGrid=['digit','carry','base','total'].includes(k);
 const multi=k==='base'||k==='total';
 const heading=`<div class="mhead"><b>${text}</b><span>第 ${idx+1} / ${steps.length} 步</span></div>`;
 function paint(){
  const ended=locked&&idx===steps.length-1;
  const cur=locked?steps.slice(0,idx+1):previous;
  if(topic.id===31){
   const group=(x,r)=>`<div>${revDigits(x).map((d,i)=>{
    const val=r+'-'+i,isZero=task.zeros.includes(val),lit=marked.has(val)||k!=='pick'&&isZero;
    return mtButton(d,val,lit?(k==='append'&&marked.has(val)?'spent':k==='append'?'movable orange':'orange'):k==='pick'?'selectable':'plain')
   }).reverse().join('')}</div>`;
   const markedLine=div('factors',group(a,0)+' × '+group(b,1));
   const shown=k==='pick'?'':div('smallMult',steps[1].calc+' ＝ '+(k==='base'&&!locked?partial||'？':task.base));
   const tail=k==='append'||k==='total'?div('mtail','＝ '+div('coreProduct',task.base)+many(task.zeros.length,i=>`<span class="zeroDrop ${i<marked.size||k==='total'?'got':''}" data-drop="${i}">${i<marked.size||k==='total'?'0':''}</span>`).join('')):'';
   scene.innerHTML=markedLine+shown+tail+(k==='total'?div('manswer',text+' ＝ '+(partial||'？')):'');
   if(k==='pick')panel.innerHTML=div('mhelp',div('handIcon','0')+'<b>点一点</b><span>已圈出 '+marked.size+' 个 0</span>');
   if(k==='append')panel.innerHTML=div('mhelp',div('handIcon','↓')+'<b>拖一拖</b><span>蓝色的积要完整保留</span>');
  }else{
   const aligned=k!=='align'&&k!=='zero'||locked&&k==='align';
   const row=(label,fn,cls='')=>div('mrow '+cls,'<span>'+label+'</span>'+[4,3,2,1,0].map(fn).join(''));
   const cells=(d,cls='')=>div('mc '+cls,d??'');
   const live=['digit','carry'].includes(k)&&!locked;
   const labelRow=row('',c=>cells(multPlaces[c],live&&c===s.c+Number(k==='carry')?'nowCol':''),'mplaces');
   const topRow=row('',c=>{
    const d=revDigits(a)[c],tail=c===0&&off;
    if(d==null)return cells('');
    if(k==='zero')return mtButton(d,c,locked&&!d?'orange':'selectable');
    if(k==='tail'&&tail&&!locked)return mtButton('0',0,'movable orange');
    const highlighted=live&&s.r<2&&c===s.j+off;
    return cells(d,tail?'spent':highlighted?'blue':d===0?'orange':'')
   });
   const br=row('×',c=>{
    if(!aligned)return k==='align'&&c<revDigits(a).length?`<button class="mc target" data-drop="${c}">?</button>`:cells('');
    const d=B[c-off];
    if(d==null)return cells('');
    if(k==='factor')return mtButton(d,c-off,locked&&c-off===s.r?'orange':'selectable');
    return cells(d,live&&s.r===c-off||k==='shift'&&c===off+1?'orange':'')
   });
   const lines=[0,1,2].map(r=>{
    const targetRow=r===s.r;
    const sign=r===1?(cur.some(x=>x.kind==='sign')?'＋':k==='sign'?'?':''):'';
    return row(sign,c=>{
     const d=cur.find(x=>x.kind==='digit'&&x.r===r&&x.c===c)?.ans;
     if(k==='shift'&&r===1&&!locked)return mtButton('?',c,'target');
     if(k==='tail'&&r===2&&c===0)return locked?cells('0','orange'):`<button class="mc target" data-drop="0">?</button>`;
     const active=targetRow&&live&&k==='digit'&&s.c===c;
     const plus=live&&s.r===2&&r<2&&s.c===c&&d!=null;
     const carry=targetRow&&cur.find(x=>x.kind==='carry'&&x.r===r&&x.c===c-1);
     let badge=carry?`<i class="${c===s.c?'fresh':''}">${carry.ans}</i>`:live&&k==='carry'&&targetRow&&c===s.c+1?'<i class="pending">?</i>':'';
     return cells((active?'?':d??'')+badge,active?'writing':plus?'orange':d!=null?['inkBlue','inkMint','inkFinal'][r]:'')
    },(r===0||r===2?'rule ':'')+(targetRow?'liveRow':''))
   }).join('');
   scene.innerHTML=heading+div('mgrid',labelRow+topRow+br+lines);
   if(!numGrid){
    const show={zero:['0','先找 0','中间的 0 要占位，末尾的 0 可以留到最后。'],align:['','拖动第二个因数','把它的最右一位放进空格。'],factor:['×','点一位数字','在第二个因数里选。'],shift:['↙','点起笔格','选第二行最右边的格子。'],tail:['0','拖回末尾的 0','把橙色的 0 放进最后一格。'],sign:['','选运算符','把两行部分积合起来。']}[k];
    panel.innerHTML=div('mhelp',(k==='align'?mtButton(b,'b','movable factorTile'):k==='sign'?div('msigns',ops.map(t=>mtButton(t,t,'selectable')).join('')):div('handIcon',show[0]))+'<b>'+show[1]+'</b><span>'+show[2]+'</span>');
   }
  }
  if(ended)panel.innerHTML=div('mhelp',div('handIcon','✓')+'<b>完成！</b>'+div('mAnswerFinal',text+' ＝ '+a*b));
  bindTargets()
 }
 function accept(){
  if(locked)return;
  s.ok=idx===steps.length-1?text+' ＝ '+a*b:k==='carry'?'进 '+s.ans+'，下一列别漏加。':'正确！';
  pass();paint()
 }
 function check(val,el){
  if(locked)return;
  if(k==='pick'||k==='append'){
   if(!task.zeros.includes(val)){fail(k==='pick'?'只圈每个因数末尾的 0。':'请拖动橙色的 0。',el);return}
   if(marked.has(val))return;
   marked.add(val);if(marked.size===task.zeros.length)accept();else paint();return
  }
  if(val===s.ans)accept();else fail(null,el)
 }
 function bindTargets(){
  all('.mc[data-m]:not(.movable)').forEach(btn=>btn.onclick=()=>{
   if(['pick','factor','zero','shift','sign'].includes(k))check(btn.dataset.m,btn)
  });
  all('[data-drop]').forEach(el=>el.onclick=()=>{
   if(k==='total'||el.classList.contains('got'))return;
   if(k==='append'){const val=task.zeros.find(v=>!marked.has(v));if(val)check(val,el)}
   else check(el.dataset.drop,el)
  });
  all('.movable').forEach(el=>{
   el.onpointerdown=e=>{
    if(grab||locked||e.button!==0||document.querySelector('.mghost'))return;
    el.setPointerCapture(e.pointerId);const ghost=el.cloneNode(true);
    ghost.classList.add('mghost');document.body.append(ghost);
    grab={id:e.pointerId,ghost};el.classList.add('dragging');move(e)
   };
   const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');
   const move=e=>{
    if(grab?.id!==e.pointerId)return;
    Object.assign(grab.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'});
    const dest=target(e);all('[data-drop]').forEach(x=>x.classList.toggle('hovered',x===dest))
   };
   const release=e=>{
    if(grab?.id!==e.pointerId)return;
    grab.ghost.remove();grab=null;el.classList.remove('dragging');all('.hovered').forEach(x=>x.classList.remove('hovered'))
   };
   el.onpointermove=move;el.onpointercancel=el.onlostpointercapture=release;
   el.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    const drop=target(e);release(e);
    if(drop&&!drop.classList.contains('got'))check(k==='append'?el.dataset.m:drop.dataset.drop,drop);
    else if(k==='append'||k==='tail'){if(document.elementFromPoint(e.clientX,e.clientY)===el)check(el.dataset.m,el)}
   }
  })
 }
 if(numGrid){
  const label=multi?'输入得数':k==='carry'?'写进位':'写'+multPlaces[s.c]+'位';
  panel.innerHTML=machinePad(label,multi?'<span id="mout">？</span>':s.calc+' ＝ ?',!multi);
  const type=t=>{
   if(locked)return;
   if(!multi){if(/^\d$/.test(t))check(t,panel.querySelector('[data-digit="'+t+'"]'));return}
   if(t==='确定'){if(partial===s.ans)accept();else{fail(null,$('#mout'));partial=''}return}
   partial=t==='退格'?partial.slice(0,-1):partial.length<7?partial+t:partial;
   $('#mout').textContent=partial||'？';paint()
  };
  all('[data-digit]').forEach(el=>el.onclick=()=>type(el.dataset.digit));
  s.key=type
 }
 paint();tip(numGrid?(multi?'输入后按确定。':k==='carry'?'点数字，填入橙色的进位圈。':'点数字，写进闪动的格子。'):k==='align'?'拖动数字，或直接点它最右一位要放的格子。':k==='tail'?'把竖式上方的橙色 0 拖到积的个位。':k==='sign'?'在右边选一个运算符。':k==='append'?'把橙色的 0 拖进下方的空格，也可以直接点。':'按题目要求，点选蓝色方格。')
}


// No cues or per-digit scoring until all three rows have been submitted.
function examColumns(){
 const [a,b]=item.factors,scene=$('#scene'),panel=$('#controls'),off=+(a%10===0);
 $('section').className='mwork';
 const work=many(3,()=>Array(5).fill(''));
 let rowIndex=-1,col=-1;
 const row=(label,fn,cls='')=>div('mrow '+cls,'<span>'+label+'</span>'+[4,3,2,1,0].map(fn).join(''));
 const fixed=n=>c=>div('mc',revDigits(n)[c]??'');
 function refresh(){
  const rows=work.map((values,r)=>row(r===1?'＋':'',c=>mtButton(values[c],r+'-'+c,'free '+(r===rowIndex&&c===col?'writing':'')),r===1?'':'rule')).join('');
  scene.innerHTML=div('mhead','<b>'+a+' × '+b+'</b>')+div('mgrid',row('',fixed(a))+row('×',fixed(b))+rows);
  all('.free').forEach(btn=>btn.onclick=()=>{if(done)return;[rowIndex,col]=btn.dataset.m.split('-').map(Number);refresh()});
  $('#mout').textContent=rowIndex<0?'点格子填写':('第 '+(rowIndex+1)+' 行');
  answer=work.every(r=>r.some(Boolean))?work.map(r=>r.slice().reverse().map(x=>x||'·').join('')).join(' / '):'';
  const normal=[a*(b%10),a*Math.floor(b/10)*10,a*b];
  const matches=(r,n,pos)=>work[r].every((x,c)=>x===(String(n).split('').reverse()[c-pos]??''));
  item.verified=matches(2,a*b,0)&&[0,off].some(j=>matches(0,normal[0]/10**j,j)&&[0,1,1+j].some(i=>matches(1,normal[1]/10**i,i)&&Number.isInteger(normal[1]/10**i)))
 }
 function type(t){
  if(done)return;
  if(t==='确定'){$('#next').click();return}
  if(rowIndex<0){statusNote('请先点选要填写的格子。');return}
  if(t==='退格'){if(!work[rowIndex][col]&&col>0)col--;work[rowIndex][col]=''}
  else if(/^\d$/.test(t)){work[rowIndex][col]=t;if(col<4)col++}
  refresh()
 }
 panel.innerHTML=machinePad('独立作答','<span id="mout"></span>',false);
 all('[data-digit]').forEach(el=>el.onclick=()=>type(el.dataset.digit));item.key=type;refresh()
}

// Unit vectors are measured in board coordinates. The second leg is always
// perpendicular to the selected leg, including when the square is turned over.
const squareTopics=[83,84];
function construction(id,v,exam=false){
 const parallel=id===84;
 const a=[-15,0,15,-25,20,0,-10,25,10,-20,5,-5][v];
 const h=parallel?[112,136,104,96,100,124,112,96,120,105,115,120][v]:[125,132,0,115,132,0,140,105,125,0,0,143][v];
 const q='过点 P 画已知直线的'+(parallel?'平行线':'垂线');
 const plan={parallel,a,h,q,pose:[12,90,180,-65,145,-30,63,-90,21,0,120,-46][v]};
 if(exam)return {q,art:'',tools:plan};
 return {text:q+' · 图 '+(v+1),steps:[{q,type:'tools',view:'',hint:'查看摆尺位置。',tools:plan,ok:'作图完成！'}]};
}
for(const id of squareTopics)define(id,v=>construction(id,v),12);
function squareLab(plan,exam=false){
 const {parallel,a,h,q}=plan,board=$('#scene'),tools=$('#controls');
 const lib=exam?item:step(),green='#008378',blue='#205be6',ink='#18335a',orange='#d35a07';
 const rad=d=>d*Math.PI/180,U=d=>[Math.cos(rad(d)),Math.sin(rad(d))],V=d=>U(d-90);
 const add=(p,u,t=1)=>[p[0]+u[0]*t,p[1]+u[1]*t],sub=(p,b)=>add(p,b,-1);
 const dotp=(p,u)=>p[0]*u[0]+p[1]*u[1],length=p=>Math.hypot(...p);
 const clamp=(v,x,y)=>Math.max(x,Math.min(y,v));
 const u=U(a),n=V(a),F=[480,parallel?368:316],P=add(F,n,h),L=195;
 const data=parallel?['pick','edge','lay','ruler','brace','lock','slide','trace','complete']:['pick','edge','lay','slide','trace','stamp','mark','complete'];
 const actions={
 pick:['选一件工具，*开始作图*','先找有两条直角边的工具。'],
 edge:['点一条 *直角边*，用它贴住已知直线','小方角旁的两条边都是直角边。'],
 lay:['转动、拖动，让 *选中的边贴住直线*','拖圆钮转尺，拖尺身移动。整条橙色边都要贴住蓝线。'],
 ruler:['再选一件工具，*撑住三角板*','用直尺靠住另一条直角边。'],
 brace:['把直尺靠紧 *另一条直角边*','转动直尺，再拖尺身，让长边从外侧紧靠三角板。'],
 lock:['扶稳直尺，*点固定*','滑动三角板之前，直尺不能动。'],
 slide:parallel?['沿直尺平移，让 *原先贴线的边经过 P*','直尺保持固定，只拖动三角板。']:['沿已知直线滑动，让 *另一条直角边经过 P*','拖三角板，不要转动。让另一条直角边对准点 P。'],
 trace:['沿经过 P 的直角边 *拖动画线*','从这条边的一端画到另一端，要经过 P。'],
 stamp:['还有一步，*选出要补的符号*','在两条垂线的交点处标上直角符号。'],
 mark:['在 *垂足处* 点一下，标出直角','垂足是两条垂线的交点。'],
 complete:['*作图完成*',parallel?'直线经过 P，方向与已知直线相同。':'直线经过 P，交点处已标出直角。']};
 let state='pick',C=[218,227],theta=plan.pose,side=1,B=null,beta=0,drag=null,ghost=false,markDir=[1,1],trace=null,err='',wrongEdge=false;
 if(theta!==12)C=add(add([288,184],U(theta),-65),V(theta),-65);
 const active=()=>!(exam?done:locked);
 const placed=()=>['lock','slide','trace','stamp','mark','complete'].includes(state);
 const along=(c,x,y)=>add(add(c,u,x),n,y);
 const target=()=>along(F,-side*100,0);
 const startOfRuler=()=>along(C,0,-52);
 const coord=(r,t)=>[dotp(sub(r,t),u),dotp(sub(r,t),n)];
 const drawSeg=(b,c,color,w,rest='')=>`<path d="M${b} L${c}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${rest}/>`;
 const ring=(p,r,fill,rest='')=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${rest}/>`;
 const label=(p,s,color,size=25)=>`<text x="${p[0]}" y="${p[1]}" fill="${color}" style="font-size:${size}px" stroke="white" stroke-width="6" paint-order="stroke">${s}</text>`;
 const place=(p,d,sign)=>`translate(${p.join(' ')}) rotate(${d}) scale(${sign} 1)`;
 const rotateKnob=(p,which)=>`<g data-part="${which}" class="grip">${ring(p,28,'#fff','stroke="#3670eb" stroke-width="3"')}<path transform="translate(${p.join(' ')})" d="M11 -6 A13 13 0 1 0 12 6 M11 -17 V-5 H-1" stroke="#2859c9" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>`;
 const setIcon='<path d="M5 6V35H35Z" fill="#bdede4" stroke="#007b72" stroke-width="2.6"/><path d="M5 26H14V35 M12 22V17L18 23Z" stroke="#007b72" stroke-width="2" fill="white"/>';
 const straightIcon='<g transform="rotate(-34 20 20)"><rect x="2" y="13" width="36" height="14" rx="2" fill="#ffe6a1" stroke="#b06a0c" stroke-width="2.3"/><path d="M9 13v8m5-8v5m6-5v8m6-8v5m5-5v8" stroke="#995110" stroke-width="2"/></g>';
 const icons={triangle:setIcon,ruler:straightIcon,pen:'<path d="M5 35L8 25 28 5Q30 3 33 6L35 9 15 30Z" fill="#bcd3ff" stroke="#2455c7" stroke-width="2.5"/><path d="M8 25L15 30M23 10L30 17" stroke="#2455c7" stroke-width="3"/>',stamp:'<path d="M6 4V34H37" fill="none" stroke="#163259" stroke-width="3"/><path d="M6 17H23V34" stroke="#dd560d" stroke-width="4" fill="none"/>',lock:'<rect x="7" y="17" width="26" height="19" rx="4" fill="#008774"/><path d="M13 17V11A7 7 0 0 1 27 11V17" fill="none" stroke="#008774" stroke-width="3"/><path d="M20 24v6" stroke="white" stroke-width="3"/>'};
 document.body.classList.add('sqLab');
 $('section').className='sqArea';
 $('#auto').hidden=true;
 if(!exam){$('#hint').hidden=false;$('#hint').disabled=false;$('#hint').onclick=()=>{if(!locked){ghost=!ghost;paint();tip(actions[state][1])}}}
 const head=parallel?'画平行线':'画垂线';
 $('#title').textContent=head;$('#pack').textContent='垂直与平行';
 board.innerHTML=`<svg class="drawingBoard" viewBox="0 0 960 540" aria-label="${q}" role="application" preserveAspectRatio="xMidYMid meet"><defs>
 <pattern id="faintGrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#dfeaf8" stroke-width="1.3"/></pattern>
 <linearGradient id="acrylic"><stop stop-color="#b5f2e4" stop-opacity=".76"/><stop offset="1" stop-color="#74d9cc" stop-opacity=".55"/></linearGradient>
 </defs><rect width="960" height="540" fill="url(#faintGrid)"/><g id="drawing"></g></svg>`;
 const canvas=$('.drawingBoard'),pic=$('#drawing');
 const button=(id,text)=>`<button type="button" data-instrument="${id}"><svg viewBox="0 0 40 40" aria-hidden="true">${icons[id]}</svg>${text}</button>`;
 tools.innerHTML=`<div class="toolTitle">作图工具</div><div class="toolBox">${button('triangle','三角板')}${button('ruler','直尺')}${button('pen','画线')}${button('stamp','直角符号')}</div><div class="turner"><button data-turn="-5" aria-label="逆时针转 5 度">↶ 5°</button><button data-turn="5" aria-label="顺时针转 5 度">↷ 5°</button></div>${button('lock','固定直尺')}<div class="sqStatus"></div>`;
 const tool=id=>tools.querySelector('[data-instrument="'+id+'"]');
 const segs=()=>[C,add(C,U(theta),side*L),add(C,V(theta),L)];
 const marks=Array.from({length:18},(_,i)=>{const d=(i+1)*10,k=i%5===4?15:8;return `<path d="M${d} -1v-${k} M1 -${d}h${k}" stroke="#217d78" stroke-width="1.45"/>`}).join('');
 function triangle(){
  const [o,b,c]=segs();
  const showA=state==='edge',turning=state==='lay',draw=state==='trace';
  const paintEdge=(p,q,part,color)=>drawSeg(p,q,color,color===green?5:8)+drawSeg(p,q,'transparent',36,'data-part="'+part+'" class="sqEdge"');
  let body=`<g data-part="body" class="sqBody" transform="${place(C,theta,side)}">
   <path d="M0 0H195L0 -195Z M44 -44H99L44 -99Z" fill="url(#acrylic)" fill-rule="evenodd" stroke="#278d86" stroke-width="3.5" stroke-linejoin="round"/>
   <path d="M0 -26H26V0" fill="#ffffff99" stroke="#046758" stroke-width="4"/>${marks}
   <path d="M0 0H195L0 -195Z" fill="transparent"/>
   </g>`;
  body+=paintEdge(b,c,'hyp',wrongEdge?'#d73731':green);
  body+=paintEdge(o,b,'legA',!exam&&!showA&&(!draw||parallel)?orange:green);
  body+=paintEdge(o,c,'legB',!exam&&(['brace','lock'].includes(state)||(!parallel&&['slide','trace'].includes(state)))?orange:green);
  if(turning)body+=rotateKnob(add(add(b,U(theta),-side*24),V(theta),30),'turn');
  if(!exam&&showA)body+=label(add(add(o,U(theta),-20),V(theta),-30),'90°',green,22);
  if(!exam&&['slide','lay'].includes(state)){
   const p=add(add(o,U(theta),side*58),V(theta),58),d=state==='slide'?(parallel?n:u):[1,0];
   body+=`<g pointer-events="none" transform="translate(${p.join(' ')}) rotate(${Math.atan2(d[1],d[0])*180/Math.PI})">${ring([0,0],23,'#007b72')}<path d="M-14 0H14M-6 -8L-14 0L-6 8M6 -8L14 0L6 8" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`
  }
  return body
 }
 function straight(){
  const frozen=placed();let m='';
  for(let i=1;i<37;i++)m+=`<path d="M-1 -${i*10}h-${i%5?10:21}" stroke="#a26c18" stroke-width="1.8"/>`;
  return `<g class="sqRuler" data-part="straight" transform="${place(B,beta,side)}"><rect x="-64" y="-370" width="64" height="370" rx="5" fill="#ffdf91" fill-opacity=".78" stroke="#b77a13" stroke-width="3.6"/>${m}</g>`+
   (frozen?label(add(add(B,U(beta),-side*32),V(beta),55),'锁',green,23):rotateKnob(add(add(B,U(beta),-side*32),V(beta),302),'braceTurn'));
 }
 function ghostArt(){
  if(!ghost||exam)return '';
  const dashed='stroke-dasharray="14 11"';
  if(state==='lay')return drawSeg(target(),add(target(),u,side*L),'#ee9823',12,dashed);
  if(state==='brace')return drawSeg(startOfRuler(),add(startOfRuler(),n,370),'#e78718',11,dashed);
  if(state==='slide')return drawSeg(parallel?along(C,0,h):F,parallel?along(C,side*L,h):add(F,n,L),'#e78718',10,dashed);
  if(state==='mark')return ring(F,36,'#ffc15555','stroke="#ff9c24" stroke-width="3"');
  if(state==='trace')return drawSeg(C,segs()[parallel?1:2],'#ef7511',12,dashed);
  if(state==='edge')return drawSeg(C,segs()[1],orange,9)+drawSeg(C,segs()[2],orange,9);
  return ''
 }
 function paint(){
  const after=['stamp','mark','complete'].includes(state);
  const extent=Math.min(415,148/Math.max(.05,Math.abs(u[1])));
  let g=drawSeg(add(F,u,-extent),add(F,u,extent),blue,6);
  if(after){
   g+=parallel?drawSeg(add(P,u,-extent),add(P,u,extent),green,6):drawSeg(add(F,n,-152),add(F,n,281),green,6);
   if(!parallel&&state==='complete'){
    const x=markDir[0]*28,y=markDir[1]*28;
    g+=`<path d="M${along(F,x,0)} L${along(F,x,y)} L${along(F,0,y)}" fill="none" stroke="#db5b10" stroke-width="5" stroke-linejoin="round"/>`;
    if(h)g+=ring(F,6,ink)+label(along(F,-markDir[0]*35,-33),'H',ink,23)
   }
  }else if(state!=='pick'){
   g+=triangle();if(B)g+=straight()
  }
  g+='<g pointer-events="none">'+ghostArt()+'</g>';
  if(trace)g+=drawSeg(trace[0],trace[1],green,7);
  g+=ring(P,11,'#e8570b','stroke="white" stroke-width="3"')+label(add(P,h===0&&after?[markDir[0]*-36,-28]:[21,-22]),'P','#b74608',30);
  if(!exam&&state==='trace'){
   const endpoint=segs()[parallel?1:2];
   g+=ring(C,13,h===0?'none':'#fff','stroke="#ee791a" stroke-width="5"')+ring(endpoint,13,'#fff','stroke="#ee791a" stroke-width="5"')
  }
  pic.innerHTML=g;
  pic.style.pointerEvents='auto';
  canvas.dataset.state=state;
  if(!exam){
   $('h1').innerHTML=actions[state][0].replace(/\*([^*]+)\*/g,'<em>$1</em>');
   $('#dots').innerHTML='<span>'+head+'　'+Math.min(data.indexOf(state)+1,data.length-1)+' / '+(data.length-1)+'</span>'
  }
  for(const b of tools.querySelectorAll('[data-turn]'))b.disabled=!['lay','brace'].includes(state);
  for(const b of tools.querySelectorAll('[data-instrument]')){
   const name=b.dataset.instrument;
   b.classList.toggle('inUse',name==='triangle'?state!=='pick'&&!after:name==='ruler'?!!B&&!after:name==='lock'?!!B&&placed()&&!after:name==='stamp'?state==='mark':state==='trace'&&!exam);
  }
  tool('lock').lastChild.textContent=B&&placed()&&!after?'已固定':'固定直尺';
  $('.sqStatus').textContent=exam?'拖尺身移动，拖圆钮旋转':state==='complete'?'✓ 作图完成':q;
 }


 function say(text,bad=false){
  if(exam)statusNote(text,bad?'bad':'');else tip(text,bad?'bad':'')
 }
 function reject(reason,wrong=false){
  if(!active())return;
  if(exam){
   if(wrong){err=reason;answer=reason;item.verified=false}
   say(wrong?'本次操作已记录，可清空重做或提交。':'请继续操作，也可以清空重做。',true)
  }else{if(wrong)fail(reason);else say(reason,true)}
 }
 function proceed(s){
  state=s;ghost=false;wrongEdge=false;trace=null;paint();
  if(exam){
   answer=err||(s==='complete'?'已完成作图':s==='stamp'||s==='mark'?'已画线，未标直角':'作图未完成');
   item.verified=s==='complete'&&!err;
   say(err?'有操作需要重做，可清空或提交。':'可继续操作，完成后提交。')
  }else if(s==='complete'){
   lib.ok=actions.complete[1];pass()
  }else say(actions[s][1])
 }
 function noDraw(){
  if(state==='stamp'||state==='mark')reject('请在两条直线的交点处标直角。');
  else if(state==='lock')reject('直尺还没有固定，不能移动三角板。',true);
  else if(state==='slide')reject('尺边还没有经过 P，先平移三角板。',true);
  else reject(parallel?'先让三角板贴住已知直线，再借助固定的直尺平移。':'不能凭眼睛竖着画。先把三角板的一条直角边贴住蓝线。',true)
 }
 function toolAction(name){
  if(!active()||drag||state==='complete')return;
  if(name==='triangle'){
   if(state==='pick')proceed('edge');else if(!exam)say(actions[state][1])
  }else if(name==='ruler'){
   if(state==='ruler'){
    B=along(C,-side*119,-44);beta=a===0?-15:0;
    proceed('brace')
   }else if(!B)reject(parallel?'先让三角板的一条直角边贴住蓝线。':'只用直尺可以连线，但不能确定直角。请选三角板。',true)
  }else if(name==='lock'){
   if(state==='lock')proceed('slide');
   else if(!placed()||!B)reject(parallel?'先把直尺的长边靠紧另一条直角边。':'画垂线要用三角板的两条直角边。',true)
  }else if(name==='stamp'){
   if(state==='stamp')proceed('mark');
   else if(state!=='mark')reject(parallel?'平行线没有交点，不需要直角符号。':'先沿三角板画垂线，再标直角。',true)
  }else if(name==='pen'){
   if(state!=='trace')noDraw();else say(exam?'在图中拖动画线。':actions.trace[1])
  }
 }
 function chooseEdge(part){
  if(part==='hyp'){wrongEdge=!exam;paint();reject('这是斜边。找小方角相接的两条边，选其中一条。',true);return}
  if(!['legA','legB'].includes(part)){reject('请点三角板的一条边。');return}
  side=part==='legA'?1:-1;
  theta=a===0?15:0;C=along(F,-side*120,78);proceed('lay')
 }
 function fitSquare(show){
  const [x,y]=coord(C,F),near=Math.abs(theta-a)<=4;
  if(near&&Math.abs(y)<=19){
   if(parallel&&(-side*x<16||-side*x>L-16)){
    if(show)reject('让 P 对着尺边的中间，再贴蓝线，平移后尺边才能经过 P。');
    return
   }
   theta=a;C=along(F,parallel?x:clamp(x,-202,202),0);
   if(!parallel&&Math.abs(x)<=12){C=[...F];proceed('trace')}else proceed(parallel?'ruler':'slide');return
  }
  if(show&&near&&!exam)say('方向对了，再拖动尺身贴紧蓝线。');else if(show)reject('方向没对齐。转动圆钮，让选中的整条边和蓝线方向相同。')
 }
 function fitBrace(show){
  const [x,y]=coord(B,C),near=Math.abs(beta-a)<=4;
  if(near&&Math.abs(x)<=21&&y>=L+h-391&&y<=17){
   beta=a;B=startOfRuler();proceed('lock');return
  }
  if(show&&near&&!exam)say(Math.abs(x)>21?'方向对了，把直尺移到三角板外侧，两条边贴紧。':'向上或向下调一调，让直尺能托住平移后的三角板。');else if(show)reject('先转动直尺，让长边和另一条直角边方向相同。')
 }
 function snapSlide(){
  const [x,y]=coord(C,F);
  if(Math.abs(parallel?y-h:x)<=17){
   C=parallel?along(F,x,h):[...F];proceed('trace')
  }else reject('三角板还没对准 P，再沿着靠紧的边滑动。')
 }
 function turn(by){
  if(!active()||drag)return;
  if(state==='lay'){theta=clamp(theta+by,-65,65);paint();fitSquare(false)}
  if(state==='brace'){beta=clamp(beta+by,-65,65);paint();fitBrace(false)}
 }
 tools.querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.turn?turn(+b.dataset.turn):toolAction(b.dataset.instrument));
 function xyLocal(ev){
  const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(canvas.getScreenCTM().inverse());return [p.x,p.y]
 }
 function edgeAt(p){
  const ends=segs(),dists=[[0,1,'legA'],[0,2,'legB'],[1,2,'hyp']].map(([i,j,id])=>{
   const v=sub(ends[j],ends[i]),q=sub(p,ends[i]),k=clamp(dotp(v,q)/dotp(v,v),0,1);
   return [length(sub(q,add([0,0],v,k))),id]
  }).sort((a,b)=>a[0]-b[0]);
  return dists[0][0]<26?dists[0][1]:''
 }
 function drawAt(p){
  const dir=parallel?add([0,0],u,side):n;
  const d=dotp(sub(p,C),dir),on=add(C,dir,d);
  return {d,pt:add(C,dir,clamp(d,0,L)),miss:length(sub(p,on))}
 }
 canvas.onpointerdown=e=>{
  if(!active()||drag||e.button!==0||state==='complete')return;
  const start=xyLocal(e),part=e.target.closest('[data-part]')?.dataset.part;
  let mode='';
  if(state==='pick'){noDraw();return}
  if(state==='edge')mode='select';
  if(state==='lay')mode=part==='turn'?'turn':part?'move':'';
  if(state==='ruler'){reject('现在要用直尺撑住另一条直角边。');return}
  if(state==='brace')mode=part==='braceTurn'?'turnR':part==='straight'?'moveR':'';
  if(state==='lock'){reject('要先固定直尺，三角板才能稳稳滑动。',true);return}
  if(state==='slide'){
   if(part==='straight'){reject('直尺已经固定，只移动三角板。',true);return}
   if(!part){reject('拖住三角板的尺身，沿贴紧的边滑动。');return}
   mode='slide'
  }
  if(state==='trace'){
   const z=drawAt(start);
   if(z.miss>27||z.d< -36||z.d>L+36){reject('请沿经过 P 的直角边画线，不能沿斜边或凭眼睛画。',true);return}
   mode='draw';trace=[z.pt,z.pt]
  }
  if(state==='stamp'){reject('先选直角符号，再点垂足。');return}
  if(state==='mark')mode='mark';
  if(!mode){reject(state==='lay'?'拖住三角板中间平移，拖圆钮转动。':'请拖动黄色直尺的尺身或圆钮。');return}
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,start,C:[...C],B:B&&[...B],theta,beta,mode,miss:0};
 };
 function motion(p){
  const d=sub(p,drag.start),m=drag.mode;
  if(m==='move'||m==='moveR'){
   const base=m==='move'?drag.C:drag.B;
   let z=add(base,d);
   z=[clamp(z[0],70,890),clamp(z[1],m==='move'?100:220,502)];
   if(m==='move')C=z;else B=z
  }else if(m==='turn'||m==='turnR'){
   const base=m==='turn'?C:B;
   const ang=v=>Math.atan2(v[1]-base[1],v[0]-base[0])*180/Math.PI;
   const delta=(ang(p)-ang(drag.start)+540)%360-180;
   const value=clamp(Math.round((delta+(m==='turn'?drag.theta:drag.beta))/5)*5,-65,65);
   if(m==='turn')theta=value;else beta=value
  }else if(m==='slide'){
   const [x,y]=coord(add(drag.C,d),F);
   C=parallel?along(F,coord(drag.C,F)[0],clamp(y,0,150)):along(F,clamp(x,-205,205),0)
  }else if(m==='draw'){
   const z=drawAt(p);drag.miss=Math.max(drag.miss,z.miss);trace[1]=z.pt
  }else return;
  paint()
 }
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId)motion(xyLocal(e))};
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const p=xyLocal(e);motion(p);
  const {start,mode,miss}=drag;drag=null;
  if(mode==='select')chooseEdge(edgeAt(start));
  else if(mode==='move'||mode==='turn')fitSquare(true);
  else if(mode==='moveR'||mode==='turnR')fitBrace(true);
  else if(mode==='slide')snapSlide();
  else if(mode==='draw'){
   const [l,r]=[drawAt(start).d,drawAt(p).d].sort((a,b)=>a-b),t=drawAt(P).d;
   const off=miss>29||Math.abs(dotp(sub(p,start),parallel?n:u))>(r-l)*.0787;
   if(off||l>Math.min(t+12,32)||r<Math.max(t-12,L-33)){
    trace=null;paint();reject(off?'笔离开尺边了。沿经过 P 的直角边画。':'从尺边的一头拖到另一头，线要经过 P。',true)
   }else proceed(parallel?'complete':'stamp')
  }else if(mode==='mark'){
   const [x,y]=coord(p,F);
   if(length(sub(p,F))>48){reject('要标在两条线的交点处，这个交点叫垂足。',true);return}
   markDir=[x< -6?-1:1,y< -6||(!h&&x>=-6&&y<=6)?-1:1];proceed('complete')
  }
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  ({C,B,theta,beta}=drag);trace=drag=null;paint()
 };
 if(exam){item.verified=false;answer='未作图';item.notation=()=>err||answer}
 paint();if(!exam)tip(document.body.classList.contains('dual')||innerWidth<=720?'点下方的工具，放到画板上。':'点右边的工具，放到画板上。')
}

const studioPlans=new Map();
const studio=(id,n,fn)=>studioPlans.set(id,{n,fn});
function studioSize(id){return journeyTopic(id)?12:studioPlans.get(id).n}
function studioGuided(id,v){
 if(journeyTopic(id))return seq(topic.title+' · 图 '+(v+1),{q:topic.title,type:'motion',view:''});
 const lab=studioPlans.get(id).fn(v,false);
 return seq(topic.title+' · '+(v+1)+'　'+lab.name,{type:'studio',q:lab.name,view:'',studio:lab})
}
function studioExam(id,v){
 if(journeyTopic(id))return E('画出两人的方向并列综合算式','',0,'',{motion:true});
 const lab=studioPlans.get(id).fn(v,true);
 return E(lab.name,'',0,'',{studio:lab})
}
// A drawing, arrangement or measurement is submitted together with the pupil's work.
// The same task is used on the standalone board and in each independent seat.
const labSvg=(body,h=330)=>svg(body,800,h);
const labBtn=(id,label,cls='')=>`<button data-move="${id}" class="${cls}">${label}</button>`;
const labRow=(...s)=>div('labRow',s.join(''));
const touchZone=(id,s,label='')=>group(s,`data-move="${id}" role="button" tabindex="0" aria-label="${esc(label||id)}"`);
const dragGroup=(id,s,label)=>group(s,`data-lift="${id}" role="button" tabindex="0" aria-label="${esc(label||id)}"`);
const labTarget=(id,s)=>group(s,'data-land="'+id+'"');
const labText=(x,y,s,size=24,c=I)=>txt(x,y,s,size,c);
const labArrow=(x,y,a,b,c=M,w=4)=>arr(x,y,a,b,c,w);
const labOps=['＋','－','×','÷'];
const cleanMath=s=>String(s).replace(/\s/g,'').replaceAll('（','(').replaceAll('）',')');
const eqForms=(a,s,b)=>[a+s+b,...(s==='×'||s==='＋'?[b+s+a]:[])];
function studioResult(spec,vals){
 for(let i=0;i<spec.length;i++){
  const [label,answer,why]=spec[i],val=cleanMath(vals[i]??'');
  const good=typeof answer==='function'?answer(val):[].concat(answer).some(k=>cleanMath(k)===val);
  if(!good)return [i,why||'再检查“'+label+'”。']
 }
 return null
}
const formula=(ops,n,unit,why)=>[['列式',ops,why],['得数（'+unit+'）',n,'算式正确，再检查计算结果。']];
const studioFX=(el,frames,ms=360)=>el?.animate?.(frames,{duration:ms,easing:'ease-out'});
function openStudio(plan,gate){
 const section=$('section'),board=$('#scene'),pad=$('#controls');
 const s=plan.init(),state=()=>gate?!done:!locked;
 let cells=[],focus=0,values=[],moving=null,trace=null,prompt='',lastCount=-1;
 section.className='studio';document.body.classList.add('hasStudio');
 $('#auto').hidden=true;$('#hint').hidden=gate;$('#hint').disabled=false;
 $('h1').textContent=plan.name;
 board.innerHTML='<div class="mat"></div><div class="tray"></div><div class="entries"></div>';
 const mat=$('.mat'),tray=$('.tray'),entries=$('.entries');
 let collapsed=!!(seat&&gate);
 const toggle=$('#hint');
 if(seat&&gate){
  toggle.hidden=!plan.spec;toggle.disabled=false;
  toggle.onclick=()=>{if(state()){collapsed=!collapsed;paint()}}
 }
 const note=(t,c='')=>gate?statusNote(t,c):tip(t,c);
 const taskHint=()=>plan.hint?.(s)||'按题目操作，再填写答案。';
 const check=()=>plan.check(s);
 const issue=()=>check()===true?'':check();
 function paint(){
  if(!mat.isConnected)return;
  mat.innerHTML=plan.view(s);
  tray.innerHTML=plan.tray?.(s)||'';
  const spec=plan.spec?.(s)||[];
  cells=spec;
  while(values.length<cells.length)values.push('');
  const accessible=gate||!issue()||plan.always;
  const write=cells.length&&accessible;
  section.classList.toggle('withPad',!!write);
  entries.hidden=!write;pad.hidden=!write||collapsed;
  if(seat&&gate)toggle.textContent=collapsed?'写答案':'收键盘';
  if(write&&lastCount!==cells.length){
   const keys=['1','2','3','＋','－','4','5','6','×','÷','7','8','9','(',')','清空','0','退格','下一格'];
   pad.innerHTML=`<div class="labKeys">${keys.map(k=>`<button class="${/^\d$/.test(k)?'':k.length>1?'action':'opKey'}" data-k="${k}">${k}</button>`).join('')}</div>`;
   pad.querySelectorAll('button').forEach(b=>b.onclick=()=>key(b.dataset.k));lastCount=cells.length
  }
  if(write){focus=Math.min(focus,cells.length-1);showValues()}
  if(!gate){
   if([65,67,70].includes(topic.id)&&!seat){
    $('#auto').hidden=false;$('#auto').textContent='换个问题';
    $('#auto').onclick=()=>begin(v-v%3+(v+1)%3)
   }
   const cur=typeof plan.step==='function'?plan.step(s):issue()?1:2;
   $('#dots').innerHTML='<span>'+esc(plan.names?.[cur-1]||(!issue()&&write?'写一写':'动手做'))+'</span>';
   $('#next').textContent='确定';$('#next').disabled=false;
  }
 }
 function showValues(){
  entries.innerHTML=cells.map(([name],i)=>`<button data-f="${i}" class="${i===focus?'current':''} ${name.includes('式')?'longField':''}"><span>${esc(name)}</span><output>${esc(values[i])}</output></button>`).join('');
  entries.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>{if(!state())return;focus=i;if(collapsed){collapsed=false;paint()}else showValues()};const el=b.querySelector('output');el.scrollLeft=el.scrollWidth})
 }
 function key(k){
  if(!state()||entries.hidden||!cells.length)return;
  if(collapsed){collapsed=false;paint()}
  const f=values[focus];
  if(k==='下一格')focus=(focus+1)%cells.length;
  else if(k==='退格')values[focus]=f.slice(0,-1);
  else if(k==='清空')values[focus]='';
  else if(f.length<28)values[focus]+=k;
  showValues()
 }
 function move(id,info){
  if(!state()||!mat.isConnected||!id)return;
  const before=issue();
  const reason=plan.act(s,id,info);
  if(reason==='silent')return;
  paint();
  if(!gate){
   if(reason){note(reason,'bad');report('wrong',reason)}
   else {note(taskHint());if(before&&!issue()&&!entries.hidden)studioFX(entries,[{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}])}
  }
 }
 function point(e){
  const el=mat.querySelector('svg');if(!el)return [0,0];
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());return [p.x,p.y]
 }
 board.onpointerdown=e=>{
  if(!state()||e.button!==0||moving)return;
  const node=e.target.closest('[data-lift]');
  if(!node)return;
  e.preventDefault();board.setPointerCapture(e.pointerId);
  const [x,y]=point(e);moving={p:e.pointerId,id:node.dataset.lift,x,y,node,clientX:e.clientX,clientY:e.clientY};
  node.classList.add('held')
 };
 board.onpointermove=e=>{
  if(moving?.p!==e.pointerId)return;
  const [x,y]=point(e),z=moving;
  if(plan.preview){trace?.remove();const more=plan.preview(s,z.id,x,y,z);if(more){mat.querySelector('svg').insertAdjacentHTML('beforeend',group(more,'class="guideInk" pointer-events="none"'));trace=mat.querySelector('.guideInk')}return}
  z.node.style.transform='translate('+(x-z.x)+'px,'+(y-z.y)+'px)';z.node.style.pointerEvents='none'
 };
 board.onpointerup=e=>{
  if(moving?.p!==e.pointerId)return;
  const [x,y]=point(e),z=moving;moving=null;
  const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-land]');
  trace?.remove();trace=null;z.node.classList.remove('held');z.node.style.transform='';z.node.style.pointerEvents='';
  move(z.id,{x,y,from:z,land:over?.dataset.land,tap:Math.hypot(e.clientX-z.clientX,e.clientY-z.clientY)<8})
 };
 board.onlostpointercapture=board.onpointercancel=e=>{if(moving?.p===e.pointerId){moving=null;trace=null;paint()}};
 board.onclick=e=>{const t=e.target.closest('[data-move]');if(t&&!moving)move(t.dataset.move)};
 board.onkeydown=e=>{const t=e.target.closest('[data-lift],[data-move]');if(t&&['Enter',' '].includes(e.key)){e.stopPropagation();e.preventDefault();t.dataset.lift?move(t.dataset.lift,{tap:true,x:t.getBBox().x+10,y:t.getBBox().y+10}):move(t.dataset.move)}};
 function submit(){
  if(!state()||moving)return;
  const err=issue(),wrong=studioResult(cells,values);
  if(!err&&wrong&&values.some((v,i)=>i<cells.length&&!v)){
   focus=values.findIndex(x=>!x);showValues();if(collapsed){collapsed=false;paint()}note('请把空格填完整。','bad');return
  }
  if(gate){
   if(values.slice(0,cells.length).some(x=>!x)){if(collapsed){collapsed=false;paint()}note('请把空格填完整再提交。','bad');return}
   item.verified=!err&&!wrong;
   answer=[plan.log?.(s)||'图上操作',...cells.map(([label],i)=>label+' '+values[i]),err||wrong?.[1]||''].filter(Boolean).join(' · ');
   submitGate()
  }else if(err||wrong){
   if(!err){focus=wrong[0];showValues()}
   const why=err||wrong[1];note(why,'bad');report('wrong',why);
  }else{
   if(plan.finish)mat.innerHTML=plan.finish(s);
   if(plan.spec&&values.length>1&&cells[0][0].includes('式')&&!plan.ok){
    const a=values.slice(0,2).join(' ＝ ');
    plan.ok=()=>a+'，做对了！'
   }
   entries.querySelectorAll('button').forEach(b=>b.classList.remove('current'));
   entries.classList.add('checked');
   step().ok=plan.ok?.(s)||'完成了！再试一道。';pass();
   $('#next').onclick=forward;
  }
 }
 if(gate){item.submitStudio=submit;item.key=key;$('#next').onclick=()=>done?continueExam():submit()}
 else{
  $('#hint').onclick=()=>{if(!locked){s.help=true;paint();note(plan.help?.(s)||taskHint())}};
  $('#next').onclick=submit;
  step().key=key
 }
 board.dataset.lab=topic.id;paint();
 note(gate?(redo?'订正原题，不计连对。':'独立完成图上操作和作答，完成后提交。'):taskHint());
}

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

const journeyPage="<!DOCTYPE html>\n<html lang=\"zh-CN\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no\">\n<title>相遇与追及 · 四上数学<\/title>\n<style>\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\n:root{--blue:#215fe8;--teal:#008272;--ink:#142f59;--muted:#516988;--line:#d8e6f7;--hot:#d45a0a;--f:clamp(15px,min(1.48vw,2.56vh),31px)}\nbody{background-color:#edf5ff;background-image:linear-gradient(90deg,#dfeaf988 1px,transparent 1px),linear-gradient(#dfeaf988 1px,transparent 1px);background-size:2em 2em;color:var(--ink);margin:0;font:700 var(--f)/1.4 \"Microsoft YaHei\",\"PingFang SC\",Arial,sans-serif;user-select:none}\nbutton,input{font:inherit;color:inherit}button{display:inline-flex;align-items:center;justify-content:center;gap:.35em;cursor:pointer;touch-action:manipulation;border:1px solid var(--line);background:white;border-radius:.68em;padding:.54em .86em;white-space:nowrap;transition:background .16s,transform .12s}button:hover{background:#edf4ff}button:active{transform:translateY(2px)}button:focus-visible,input:focus-visible{outline:3px solid #ffa400}button:disabled{opacity:.48;cursor:default;transform:none}button svg,header svg{width:1.22em;height:1.22em;flex:none}button.primary,.selected{background:var(--blue);color:white;border-color:transparent;box-shadow:0 .16em #184dc1}button.primary:hover{background:#154dd1}.quiet{color:var(--muted);border-color:transparent;background:transparent}.tag{font-size:.89em;color:#235ad3;background:#eaf2ff;padding:.42em .73em;border-radius:.65em;white-space:nowrap}\n#app{margin:auto;width:min(97%,104em);padding-bottom:.8em}header,.row,nav,.box,.foot,.progress,.question,.steps,.tools,.status,.keys,.numline,.pick,.part,.tableRow{display:flex;align-items:center;gap:.62em}header{height:4.15em;justify-content:space-between}header .brand{gap:.48em;font-size:1.26em;letter-spacing:.03em;white-space:nowrap}.brand svg{width:1.85em;height:1.85em}nav{background:#dce9ff;border-radius:.9em;padding:.25em;gap:.15em}nav button{border:0;color:#425f8e;background:transparent;padding:.48em 1.1em}nav button.active{background:white;color:#1956db;box-shadow:0 3px 8px #3263bc1c}.focus{color:var(--blue);border-color:#b7cdf8}#full{padding:.62em}\nmain{background:white;min-height:calc(100svh - 5em);display:flex;flex-direction:column;padding:0 1.25em;border-radius:1.35em;border:1px solid #d4e3f7;box-shadow:0 12px 32px #4273b213}\n.question{min-height:3.85em;border-bottom:1.5px dashed var(--line);padding:.65em 0;gap:.95em}.question .sentence{font-size:1.09em;flex:1;line-height:1.5;letter-spacing:0}.blue{color:#145adc}.jade{color:var(--teal)}.orange{color:var(--hot)}\n#board{flex:1;display:flex;flex-direction:column;gap:.7em;padding-top:.74em}\n.progress{justify-content:space-between;gap:1em}.progress h1{font-size:1.53em;line-height:1.4;margin:0;letter-spacing:.02em}.progress em{color:var(--blue);font-style:normal;position:relative;z-index:1}.progress em:before{content:\"\";height:.26em;position:absolute;bottom:.03em;left:-.05em;right:-.04em;border-radius:50%;background:#ffdd68;transform:rotate(-2deg);z-index:-1}\n.steps{font-size:.86em;color:#788da9;gap:.55em;white-space:nowrap}.steps b{display:inline-flex;align-items:center;gap:.35em}.steps i{font-style:normal;border-radius:50%;background:#edf2fa;display:grid;place-items:center;width:1.63em;height:1.63em}.steps .on{color:var(--blue)}.steps .on i{background:var(--blue);color:white}.steps .ok{color:#05836c}.steps .ok i{color:white;background:#0aa386}.steps s{height:2px;width:1.32em;background:#d6e2f6}\n.scene{position:relative;overflow:hidden;border-radius:1em;background:#cbeeff;min-height:12em;flex:1;isolation:isolate;touch-action:none}.scene .world,.scene .track,.scene .hill,.scene .paint{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.scene .hill{width:200%}.paint{z-index:6}.scene .timer,.scene .pov,.speed,.distance,.meetFlag,.dragTip{display:flex;justify-content:center;align-items:center;position:absolute;z-index:4;white-space:nowrap;border-radius:.74em;gap:.32em}.timer{left:50%;transform:translateX(-50%);top:6%;padding:.35em .91em;color:#19436d;background:#ffffffea;font-size:clamp(.75em,calc(var(--h,3px)*6),1.2em);box-shadow:0 3px 8px #1a629311}.timer svg{width:1.12em;height:1.12em}.pov{bottom:2.1%;right:1.2%;color:#764326;background:#ffedceeb;font-size:.72em;padding:.24em .68em}.speed{top:6%;transform:translateX(-50%);font-size:clamp(.76em,min(calc(var(--h,3px)*7.4),calc(var(--w,10px)*2.3)),1.46em);color:white;background:var(--p);box-shadow:0 3px 1px #22406923;padding:.25em .63em;border:2px solid white;border-radius:.65em;line-height:1.35}.speed span{font-size:.78em}.speed:after{content:\"\";position:absolute;bottom:-.34em;left:calc(50% - .37em);border:.38em solid transparent;border-top-color:var(--p);border-bottom:0}\n.runner{position:absolute;bottom:30%;width:calc(var(--h,3px)*49);height:49%;transform:translateX(-50%);z-index:2;filter:drop-shadow(0 2px 0 #24446f13)}.runner svg{width:100%;height:100%;overflow:visible}.draw .runner,.draw .pin{cursor:grab}.pin{position:absolute;top:70%;transform:translate(-50%,-50%);width:clamp(14px,calc(var(--h,3px)*6),29px);aspect-ratio:1;background:var(--p);border:3px solid white;border-radius:50%;box-shadow:0 1px 3px #19466950;z-index:5}.draw .pin{width:clamp(22px,calc(var(--h,3px)*7.5),36px)}.pulse:after{content:\"\";position:absolute;border-radius:50%;inset:-9px;border:3px solid var(--p);animation:pulse 1.65s ease-out infinite}\n@keyframes pulse{0%{opacity:.95;transform:scale(.78)}100%{opacity:0;transform:scale(1.7)}}.distance{top:86%;transform:translate(-50%,-50%);padding:.15em .85em;color:#924600;background:#fff8da;box-shadow:0 .13em #e19c53;line-height:1.3;font-size:clamp(.85em,calc(var(--h,3px)*6.6),1.46em);z-index:7}.distance strong{font:900 1.21em Arial;color:#bb4404}.meetFlag{top:42%;left:50%;transform:translateX(-50%) rotate(-4deg);background:#ffdc55;border:3px solid white;color:#87430a;font-size:clamp(.7em,calc(var(--h)*6.4),1.24em);padding:.18em .6em;box-shadow:0 .15em #de9427;z-index:7;animation:pop .32s ease-out}.dragTip{top:46%;transform:translate(-50%,-50%);padding:.46em 1em;color:#1350b6;background:#ffffffea;font-size:1em;border:1px solid #bfddff;pointer-events:none}.dragTip svg{width:1.28em;height:1.28em}.draw .runner{width:min(calc(var(--h,3px)*49),calc(var(--w,10px)*17))}\n@keyframes pop{from{transform:translateX(-50%) scale(.55)}}\n.foot{justify-content:space-between;margin-top:.75em;border-top:1.5px dashed var(--line);padding:.72em 0 .94em;min-height:4.3em}.status{color:var(--muted);flex:1}.status b{display:grid;place-items:center;background:#e6efff;color:#215ce2;width:1.55em;height:1.55em;border-radius:50%;font-family:Arial;flex:none}.status.bad,.status.bad b{color:#c34807}.status.bad b{background:#ffead2}.status.good,.status.good b{color:#008369}.status.good b{background:#d6f7ea}.foot .primary{font-size:1.12em;min-width:7em}.foot button{min-height:2.75em}.foot .row{gap:.65em}\n[hidden]{display:none!important}.grow{flex:1}.work{display:grid;grid-template-columns:minmax(0,1fr) 26%;gap:1.15em;align-items:stretch;flex:1}.work>div:first-child{display:flex;flex-direction:column;gap:.62em;min-width:0}.work .scene{min-height:8.45em}.work .speed,.small .speed{top:3%;font-size:clamp(.72em,calc(var(--h,3px)*8.4),1.08em)}.work .timer,.small .timer{top:3%;font-size:.8em}.pad{display:grid;grid-template-columns:repeat(4,1fr);gap:.48em;background:#eff5ff;border-radius:1em;padding:.72em;border:1px solid #d9e6ff}.pad button{padding:.28em .1em;font:800 1.58em Arial;box-shadow:0 .11em #ccdafa;border-color:#d3e1fa;min-height:1.49em}.pad .op{color:#1656d8;background:#dfebff}.pad .del{background:#fff1cb;color:#a64e06}.pad .text{font-size:1.08em}.pad .nextcell{background:var(--blue);color:white;grid-column:span 2}.pad button:active{box-shadow:none}\n.numline{justify-content:center;gap:.36em;flex-wrap:wrap;font-size:1.33em}.numline input,.numline button,.sign{background:#eff5ff;border:2px dashed #95b6f9;border-radius:.45em;width:2.72em;height:1.91em;text-align:center;font:bold 1.22em Arial;padding:0;color:#235ada;cursor:pointer;caret-color:transparent}.numline .sign,.pick .sign{width:1.54em;color:#b55508;background:#fff6dc;border-color:#edbf74}.numline .active{outline:3px solid #ffac22;outline-offset:3px}.numline .unit{width:2.35em;font-size:.96em;height:2.44em;font-family:inherit}.numline .filled{border-style:solid}.numline .err{border-color:#e75532;background:#fff2ef}.numline strong{font-weight:900}.numline .given{font-size:.82em}.numline .answer{width:2.4em}\n\n.craft{display:flex;flex-direction:column;gap:.44em;justify-content:center;min-height:7.3em;background:#f6f9ff;border-radius:1em;padding:.38em .8em;position:relative}.sources{gap:.2em!important}.sources,.dest{display:flex;align-items:center;justify-content:center;gap:1em}.piece,.slot{position:relative;display:flex;align-items:center;justify-content:center;height:2.1em;border-radius:.5em;white-space:nowrap;border:2px dashed #aec4e8;touch-action:none;font-size:1.08em}.piece{height:1.92em;color:white;background:var(--p);border:0;cursor:grab;box-shadow:inset 0 -.15em #0002;padding:0}.piece svg{width:1em;height:1em}.piece:hover{background:var(--p)}.piece.moved{opacity:.14;box-shadow:none}.slot{background:#ebf1ff;color:#6984ac;font-size:1em}.slot.over{border-color:#e67407;background:#fff0ce}.slot.filled{border:0;background:var(--p);color:white}.dest{gap:.2em;position:relative;margin:auto;width:100%}.dest.stack{flex-direction:column;align-items:flex-start;width:60%}.slot.fade{background:linear-gradient(to right,#b4d3ef66 var(--same),#225fec var(--same));color:#1c4fa9}.slot.ghosted{opacity:.24}.slot .rem{position:absolute;right:0;color:white;top:0;height:100%;display:grid;place-items:center}.assist{font-size:.91em;color:#506b93;text-align:center}.loose{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%) rotate(-3deg);opacity:.95;box-shadow:0 5px 20px #1235}.sources .piece:focus{outline-offset:3px}\n.timepanel{display:grid;grid-template-columns:1fr 29%;gap:1em;flex:1;min-height:15.6em}.theater{display:flex;flex-direction:column;gap:.8em}.tools{padding:0 .18em}.tools input{flex:1;min-width:3em;accent-color:var(--blue);height:1.8em;cursor:pointer;touch-action:none}.tools button{padding:.48em .75em}.reading{font-weight:800;min-width:5.4em;text-align:center}.logbox{display:flex;flex-direction:column;border-radius:.86em;border:1px solid var(--line);overflow:hidden}.tableRow{display:grid;grid-template-columns:.88fr 1fr 1fr 1.12fr;text-align:center;gap:0;min-height:2.13em;border-bottom:1px solid #e4ecf7;font-variant-numeric:tabular-nums}.tableRow:first-child{background:#edf4ff;padding:.54em .1em;font-size:.9em}.tableRow.current{background:#fff5cc}.logbody{overflow-y:auto;height:0;flex:1}.logbody .tableRow:first-child{background-color:inherit;padding:0;font-size:1em}.logbody .current:first-child{background:#fff4c9}.logbox small{font-size:.78em;text-align:center;color:var(--muted);padding:.44em}\n.review{display:flex;align-items:center;justify-content:center;gap:.78em;font-size:1.01em;color:#415d84}.review b{background:#eaf2ff;border-radius:.55em;color:var(--blue);padding:.27em .58em}.diagram{flex:1;min-height:9em;display:grid;place-items:center;background:#f4f9ff;border:1px solid #daeafe;border-radius:.88em;animation:reveal .45s ease-out;overflow:hidden}.diagram svg{height:100%;width:100%;max-height:36vh}.diagram path.show{stroke-dasharray:1500;animation:write 1s ease-out}@keyframes write{from{stroke-dashoffset:1500}to{stroke-dashoffset:0}}@keyframes reveal{from{opacity:0;transform:translateY(.7em)}}\n.solution{text-align:center;font-size:1.45em;line-height:1.65;color:var(--ink)}.solution small{font-size:.77em;display:block;color:#087866}.compare{display:grid;grid-template-columns:minmax(0,1fr) 27%;gap:.94em;flex:1}.compare .scene{min-height:9.6em}.contrast{border-radius:.86em;background:#f3f7ff;display:flex;gap:.5em;align-items:center;justify-content:center;flex-direction:column;padding:.5em}.contrast h3{margin:0;font-size:1.17em}.contrast .pick{font-size:1.26em;gap:.32em}.pick button{padding:.18em .48em;font-weight:bold;color:var(--blue)}.pick .selected{color:white}.contrast .equ{font-size:1.05em}.compact{font-size:.88em}.exam .scene{min-height:10.8em}.exam .dragTip{display:none}\n@media (max-aspect-ratio:5/4){:root{--f:clamp(14px,1.88vw,24px)}.work{grid-template-columns:1fr}.pad{grid-template-columns:repeat(6,1fr)}.pad .nextcell{grid-column:auto}.pad button{min-height:1.83em}.timepanel{grid-template-columns:1fr}.logbody{min-height:7.1em}.steps b{font-size:.85em}.compare{grid-template-columns:1fr}.contrast{flex-direction:row;gap:1em}.compare .scene{min-height:12em}.numline{font-size:1.24em}.timepanel .scene{min-height:15em}}\n@media(max-width:800px){header{flex-wrap:wrap;height:auto;padding:.6em 0}nav{order:3;width:100%}nav button{flex:1;padding:.44em .2em}.brand{font-size:1.07em!important}main{padding:0 .75em;min-height:calc(100svh - 9em)}.steps{display:none}.progress h1{font-size:1.22em}.question{flex-wrap:wrap;gap:.3em}.question .sentence{order:3;flex-basis:100%;font-size:1.06em}.question>button{margin-left:auto;padding:.2em .55em}.foot{flex-wrap:wrap}.foot .status{flex-basis:100%;font-size:.92em}.foot .row{margin-left:auto}.scene{min-height:14em;max-height:64vw}.runner{width:min(calc(var(--h,3px)*46),calc(var(--w,10px)*21))}.dragTip{font-size:.76em}.speed{font-size:.8em!important;gap:.1em;padding:.25em .35em}.numline{font-size:clamp(12px,2.8vw,20px);gap:.24em}.tools{flex-wrap:wrap}.tools input{flex-basis:40%}.tools button{padding:.46em}.logbody{min-height:6em}.compare .contrast{font-size:.88em;gap:.52em;flex-wrap:wrap}.pad{gap:.38em}.pov{display:none}.review{flex-wrap:wrap}.small .timer,.timer{font-size:.74em}.timepanel{min-height:0}.work{display:flex;flex-direction:column}.craft{padding:.6em .25em}.piece{font-size:.9em}.slot{font-size:.9em}.diagram{min-height:8em}}\n@media (min-aspect-ratio:5/4) and (min-width:801px){\n:root{--f:clamp(13px,min(1.385vw,2.42vh),32px)}\n.work .scene{flex:1 1 0;min-height:8.7em}\n.question .sentence span,.question .sentence b{white-space:nowrap}\n.compare .scene{min-height:9em}\n.stageOne .scene{max-height:11em}\n.slot{height:2.02em}.foot .status{font-size:.97em}\n}\n.labelText{white-space:nowrap}.pad .chosen{background:#ffefbf}.piece,.slot{transition:opacity .38s}.slot.fade{animation:reveal .38s}.slot .rem{background:var(--blue);border-radius:0 .4em .4em 0}.logbox small{background:#fff;z-index:1}\n.logbox{position:relative;justify-content:space-between}.logbody{position:absolute;inset:2.36em 0 2.15em;height:auto;min-height:0;overscroll-behavior:contain}.tableRow:first-child{font-size:.92em}.meetFlag{top:12%;transform:translateX(-50%);animation:none}.distance{pointer-events:none}.scene .runner{max-width:18%}.diagram svg text{font-family:'Microsoft YaHei',Arial,sans-serif}\n@media(max-aspect-ratio:5/4){.logbox{min-height:11.5em}.timepanel{grid-template-rows:1fr auto}}\n@media(max-width:800px){.timepanel .scene{min-height:13em}.work .scene{min-height:11em}.speed{font-size:.74em!important}.status{min-height:2.2em}}\n.numline .expr{width:12.8em;overflow:hidden;text-align:right;justify-content:flex-end;padding:0 .36em;white-space:nowrap}.numline .expr:not(.filled){font:700 .95em \"Microsoft YaHei\",sans-serif;color:#667fa9;width:16.44em;height:2.45em;justify-content:center}.numline .expr.filled.active:after{content:\"\";height:1em;border-right:2px solid #1958d9;margin-left:.05em}.numline .expr.long{font-size:1em;width:15.6em}.numline .expr.full{font-size:.91em;width:17em}.numline .expr.filled{letter-spacing:.02em}\n@media(max-width:800px){.numline .expr{width:11em}.numline .expr:not(.filled){width:14em}.numline .expr.long,.numline .expr.full{width:12em;font-size:1em}}\nbody{background:white}header .brand{display:none}header{height:3.24em;justify-content:center}header .row{position:absolute;right:1.4em}main{border:none;box-shadow:none;padding:0 .64em;border-radius:0;min-height:calc(100svh - 3.4em)}#app{width:100%;padding:0}\n.half{--f:clamp(11px,min(2.09vw,2.07vh),21px)}\n.half header{height:3em;flex-wrap:nowrap;padding:.21em}\n.half .question{flex-wrap:nowrap;min-height:3em;padding:.25em}.half #index,.half #swap,.half .steps,.half header .row{display:none}\n.half #board{gap:.42em;padding-top:.42em}.half .scene{min-height:12em}.half .work .scene,.half .timepanel .scene,.half .compare .scene{min-height:9.7em}\n.half .work{display:flex;flex-direction:column;gap:.5em}.half .pad{grid-template-columns:repeat(10,1fr);gap:.35em;padding:.35em}.half .pad button{font-size:1.3em;padding:.2em;min-height:2em}\n.half .pad .text{font-size:1em}.half .pad .nextcell{grid-column:span 2}\n.half .foot{padding:.32em 0 .5em;flex-wrap:nowrap;min-height:3em;margin-top:.35em}.half .status{flex:1;font-size:.94em}.half .foot button{padding:.34em .54em}\n.half .timepanel{grid-template-columns:1fr;grid-template-rows:1fr 10em;gap:.55em}.half .logbox{min-height:0}.half .numline{font-size:1.2em}\n.half .craft{min-height:6.8em}.half .work .speed,.half .speed,.half .scene .timer{font-size:.94em!important}.half .progress h1{font-size:1.35em}\n.half .work .scene{max-height:none}.half .tools{flex-wrap:nowrap}.half .tools input{flex:1}\n.half .work>div:first-child{flex:1;min-height:0}\n.half .work.exam .scene{min-height:11em;max-height:18em}\n.half .work.exam .pad button{min-height:2.35em;font-size:1.44em}\n.half .work.exam .pad .text{font-size:1.12em}\n.half .work.exam .numline{font-size:1.43em}\n.half .work.exam .numline .expr{font-size:1.05em}\n.half .work.exam>div:first-child{justify-content:space-evenly}\n.half .contrast{padding:.3em}.half .compare{gap:.38em}\n@media(min-width:801px){:root{--f:clamp(14px,min(1.43vw,2.37vh),32px)}}\n<\/style><\/head>\n<body><div id=\"app\"><header><div class=\"row brand\"><svg viewBox=\"0 0 48 48\"><rect width=\"48\" height=\"48\" rx=\"14\" fill=\"#235fe9\"/><path d=\"M9 16h23m-6-6 6 6-6 6\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/><path d=\"M39 32H16m6-6-6 6 6 6\" stroke=\"#ffe172\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/><\/svg>相遇与追及<\/div>\n<nav id=\"nav\"><\/nav><div class=\"row\"><button id=\"gate\" class=\"focus\">独立过关<\/button><button id=\"full\" aria-label=\"全屏\"><\/button><\/div><\/header>\n<main><div class=\"question\"><span class=\"tag\" id=\"index\"><\/span><div class=\"sentence\" id=\"q\"><\/div><button id=\"swap\" class=\"quiet\">换一题<\/button><\/div><div id=\"board\"><\/div><div class=\"foot\"><div class=\"status\" id=\"msg\" role=\"status\"><\/div><div class=\"row\" id=\"actions\"><\/div><\/div><\/main><\/div>\n<script>\n'use strict';\n\nconst $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(x,a,b)=>Math.min(b,Math.max(a,x));\nconst blue='#205ee9',jade='#008978',ink='#163560',orange='#d7590a';\nconst paths={full:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',swap:'M3 6h4c4 0 6 12 10 12h4m-4-4 4 4-4 4M3 18h4l3-4m4-6 3-2h4m-4-4 4 4-4 4',time:'M12 4a9 9 0 1 1-.01 0M12 8v6l4 2M9 1h6',undo:'M4 11a8 8 0 1 1 1 7M4 4v7h7',play:'M6 3v18l14-9Z',pause:'M8 4v16M16 4v16',next:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',drag:'M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5',close:'M3 6l7 6-7 6M21 6l-7 6 7 6',chase:'M3 6l7 6-7 6M13 6l7 6-7 6',compare:'M3 7h18m-5-4 5 4-5 4M3 17h18m-5-4 5 4-5 4',delete:'M2 12l7-8h13v16H9ZM12 9l6 6m0-6-6 6',check:'M3 12l6 6L21 5'};\nconst icon=n=>`<svg viewBox=\"0 0 24 24\" fill=\"${n==='play'?'currentColor':'none'}\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"${paths[n]}\"/><\/svg>`;\nconst btn=(id,txt,ic='',cls='')=>`<button data-act=\"${id}\" class=\"${cls}\">${ic?icon(ic):''}${txt}<\/button>`;\nconst many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');\nfunction kid(j){\n const top=j?'#02ae92':'#2877f9',dark=j?'#046357':'#1647af',shoe=j?'#ff8749':'#2a6be0',hair=j?'#4c2e35':'#273452',skin='#ffcb9b';\n\n const leg=(i)=>`<g class=\"leg\"><path d=\"M0 0L0 17l-5 16\" stroke=\"${skin}\" fill=\"none\" stroke-linecap=\"round\" stroke-width=\"8\"/><path d=\"M-3 23l-3 10\" stroke=\"white\" stroke-width=\"9\"/><path d=\"M-5 30c5 4 9 1 13 6q2 5-3 5h-15q-3-1-1-9Z\" fill=\"${shoe}\"/><path d=\"M-11 39h18\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M0 -3l1 14\" stroke=\"${i?'#203563':'#314f7c'}\" stroke-width=\"13\"/><\/g>`;\n const arm=(i)=>`<g class=\"arm\"><path d=\"M0 2L-1 16 6 25\" fill=\"none\" stroke=\"${skin}\" stroke-width=\"8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"6\" cy=\"25\" r=\"5\" fill=\"${skin}\"/><path d=\"M0 1L-1 11\" fill=\"none\" stroke=\"${i?top:dark}\" stroke-width=\"13\"/><path d=\"M-7 11h12\" stroke=\"white\" stroke-width=\"2.6\"/><\/g>`;\n return `<svg viewBox=\"-65 0 130 147\" aria-hidden=\"true\"><g class=\"faceDir\">\n <ellipse cy=\"144\" rx=\"32\" ry=\"4\" fill=\"#783b17\" opacity=\".22\"/>\n ${leg(1)}${leg(0)}<g class=\"torso\">${arm(0)}\n <path d=\"M-13 73Q-34 64-32 94q1 8 17 6Z\" fill=\"${j?'#ef8850':'#ffb642'}\" stroke=\"#a55436\" stroke-width=\"2\"/>\n <path d=\"M-14 68Q0 59 12 71L17 101Q-3 106-18 101Z\" fill=\"${top}\"/><path d=\"M-17 97Q1 101 16 96\" fill=\"none\" stroke=\"white\" stroke-width=\"3\"/>\n <path d=\"M-7 63q6 16 17 1\" stroke=\"white\" stroke-width=\"4\" fill=\"${skin}\"/>\n <path d=\"M8 78l5 1-2 5-6 1 1-6\" fill=\"#ffed97\"/>${arm(1)}\n ${j?`<path d=\"M-22 21Q-45 5-51 37Q-52 50-64 47Q-53 64-35 51L-21 31\" fill=\"${hair}\"/><circle cx=\"-28\" cy=\"24\" r=\"8\" fill=\"#ff8841\"/>`:''}\n <path d=\"M-24 55Q-42 21-18 10Q13-8 30 23L23 50Q7 62-24 55\" fill=\"${hair}\"/>\n <path d=\"M-20 36Q-15 15 16 23Q28 22 29 42L32 46Q34 50 29 51Q27 67 5 67Q-14 67-19 54C-34 55-33 38-22 40Z\" fill=\"${skin}\"/>\n <path d=\"M-26 39Q-33 18-5 12Q23 8 29 29Q18 30 12 24L16 32Q3 32-4 23L-5 31L-13 29L-16 46H-21V39Z\" fill=\"${hair}\"/>\n ${j?`<path d=\"M-27 35Q-34 8-1 8Q-17 10-21 34\" fill=\"#00c6aa\"/><path d=\"M-18 26l6-4m-4 8 6-4\" stroke=\"#ffcd4f\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>`:`<path d=\"M-33 29Q-34 3-6 2Q21 0 25 21Z\" fill=\"${top}\"/><path d=\"M-14 4Q5 6 7 24\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" opacity=\".65\"/><path d=\"M-33 28Q13 13 42 21Q46 28 15 26L-32 32\" fill=\"${dark}\"/><path d=\"M-14 11l2 4 5 1-4 3v4l-4-3-5 2 2-5-3-4h5Z\" fill=\"#ffe370\"/>`}\n <ellipse cx=\"3\" cy=\"42\" rx=\"3.5\" ry=\"5\" fill=\"#262a44\"/><ellipse cx=\"22\" cy=\"41\" rx=\"3\" ry=\"4.7\" fill=\"#262a44\"/><circle cx=\"4\" cy=\"40\" r=\"1.2\" fill=\"white\"/><circle cx=\"23\" cy=\"40\" r=\"1.1\" fill=\"white\"/>\n <path d=\"M-2 35l6-1m15 0 5 1\" stroke=\"${hair}\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n <ellipse cx=\"-6\" cy=\"50\" rx=\"6\" ry=\"3.3\" fill=\"#ff946f\"/><path d=\"M8 52Q14 55 20 51Q16 64 8 52\" fill=\"#b3453e\"/>\n <\/g><\/g><\/svg>`\n}\nconst clouds=many(5,i=>`<g transform=\"translate(${i*310+25} ${i%2?85:51}) scale(${i%2?.72:1})\" fill=\"#fff\" opacity=\".88\"><path d=\"M0 25q1-17 22-16q11-39 46-15q18-1 23 15q21-1 22 16Z\"/><\/g>`);\nfunction skyline(id){\n return `<svg class=\"world\" viewBox=\"0 0 1400 380\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"sky${id}\" x2=\"0\" y2=\"1\"><stop stop-color=\"#a8ddff\"/><stop offset=\"1\" stop-color=\"#f3fcff\"/><\/linearGradient><\/defs><rect width=\"1400\" height=\"300\" fill=\"url(#sky${id})\"/>${clouds}\n <path d=\"M0 180Q230 62 452 184Q591 81 849 174Q1170 15 1400 154V290H0\" fill=\"#9ad9d7\"/>\n <path d=\"M0 186Q309 100 591 208Q814 102 1070 177Q1277 123 1400 170V290H0\" fill=\"#78c9b5\"/><\/svg>\n <svg class=\"hill\" viewBox=\"0 0 2800 380\" preserveAspectRatio=\"none\">\n ${many(2,i=>`<g transform=\"translate(${i*1400})\">\n <g transform=\"translate(525 112)\"><path d=\"M0 33h350v80H0\" fill=\"#fff1cf\"/><path d=\"M-8 33h365l-15-14H8Z\" fill=\"#7aa6ce\"/>\n ${many(2,k=>many(14,j=>`<rect x=\"${j*25+6}\" y=\"${45+k*24}\" width=\"12\" height=\"16\" fill=\"#91c8e1\"/>`))}\n <path d=\"M125 110V14H225V110\" fill=\"#fff7e5\"/><path d=\"M116 16L175-18L234 16Z\" fill=\"#fb9366\"/><circle cx=\"175\" cy=\"26\" r=\"14\" fill=\"white\" stroke=\"#78a6c8\" stroke-width=\"3\"/><path d=\"M175 16V26l8 4\" stroke=\"#316496\" stroke-width=\"3\" fill=\"none\"/><rect x=\"150\" y=\"56\" width=\"50\" height=\"53\" fill=\"#8bb8d9\"/><\/g>\n ${[48,132,325,424,493,918,960,1080,1290,1364].map((x,j)=>`<g transform=\"translate(${x} 219) scale(${j%2?.81:1})\"><rect x=\"-6\" y=\"-80\" width=\"12\" height=\"80\" fill=\"#997553\"/><ellipse cy=\"-67\" rx=\"39\" ry=\"55\" fill=\"#38af83\"/><ellipse cx=\"-9\" cy=\"-79\" rx=\"30\" ry=\"42\" fill=\"#70d694\"/><\/g>`).join('')}\n <path d=\"M0 217V189${many(28,()=> 'q25 -34 50 0')}V217\" fill=\"#50bc79\"/>\n <rect y=\"207\" width=\"1400\" height=\"57\" fill=\"#a6df81\"/>\n <g stroke=\"#fff\" stroke-width=\"5\" opacity=\".9\">${many(28,j=>`<path d=\"M${j*50+10} 188v35\"/>`)}<path d=\"M0 192h1400M0 207h1400\"/><\/g>\n <\/g>`)}<\/svg>\n <svg class=\"track\" viewBox=\"0 0 1400 380\" preserveAspectRatio=\"none\"><rect y=\"231\" width=\"1400\" height=\"149\" fill=\"#ffb180\"/><path d=\"M0 236h1400M0 296h1400M0 368h1400\" stroke=\"#ffead6\" stroke-width=\"5\"/><path class=\"marks\" d=\"M0 279h1400\" stroke=\"#ffe6cc\" stroke-width=\"4\" stroke-dasharray=\"25 45\"/><\/svg>`}\nfunction scene(id,draggable=false){\n return `<div class=\"scene ${draggable?'draw':''}\" id=\"${id}\">${skyline(id)}\n <div class=\"timer\">${icon('time')}<span><\/span><\/div>\n ${['小明','小红'].map((name,i)=>`<div class=\"speed\" style=\"--p:${i?jade:blue}\">${name} <span>${i?B:A}米/分<\/span><\/div><div class=\"runner\" data-person=\"${i}\">${kid(i)}<\/div><div class=\"pin\" data-person=\"${i}\" style=\"--p:${i?jade:blue}\"><\/div>`).join('')}\n <svg class=\"paint\"><\/svg><div class=\"distance\"><\/div><div class=\"meetFlag\" hidden><\/div><div class=\"pov\" hidden>全程视图<\/div><\/div>`\n}\nconst line=(x,y,z,h,c,w=4,r='')=>`<path d=\"M${x} ${y}L${z} ${h}\" stroke=\"${c}\" fill=\"none\" stroke-width=\"${w}\" stroke-linecap=\"round\" ${r}/>`;\nfunction arrow(x,y,z,c,w=6){\n const k=Math.sign(z-x)*Math.min(2.15*w,Math.abs(z-x)*.4);\n return line(x,y,z,y,c,w)+`<path d=\"M${z-k} ${y-Math.abs(k)*.72}L${z} ${y}L${z-k} ${y+Math.abs(k)*.72}\" stroke=\"${c}\" stroke-width=\"${w}\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/>`\n}\nfunction paint(id,chase,t,opts={}){\n const S=$('#'+id);if(!S)return;\n const W=S.clientWidth,H=S.clientHeight,one=s=>S.querySelector(s),all=s=>[...S.querySelectorAll(s)];\n S.style.setProperty('--h',H/100+'px');S.style.setProperty('--w',W/100+'px');\n const forward=chase?1:-1,d=opts.arrows||[1,forward],moving=opts.moving,trial=opts.trial||0;\n const zoom=chase&&(phase===2||phase===3&&completed),aligned=mode===2||chase;\n const scale=zoom?W*.68/(A*T):W*(aligned?.58:.68)/D;\n const xa=W*(aligned?.14:.16),xb=xa+D*scale;\n const end=[xa+(t+trial*(d[0]||0))*A*scale,xb+(t*forward+trial*(d[1]||0))*B*scale];\n const gap=Math.max(0,D-t*(A-forward*B)),hit=gap<.0001,low=H*.7;\n const mid=(end[0]+end[1])/2,avoid=Math.min(H*.138,W*.062),spread=Math.max(0,avoid-(end[1]-end[0])/2);\n\n one('.timer span').textContent=trial?'试走':t===0?'0 分钟':(Math.abs(t-Math.round(t))<.001?Math.round(t):t.toFixed(1))+' 分钟';\n one('.pov').hidden=!zoom||hit||W<720||H<202;\n const timer=one('.timer'),width=Math.max(...all('.speed').map(b=>b.offsetWidth)),pad=width/2+6;\n const sx=clamp(mid, pad*2,W-pad*2);\n let badges=[Math.min(end[0]-spread,sx-pad),Math.max(end[1]+spread,sx+pad)];\n if(badges[1]>W-pad)badges=[Math.min(badges[0],W-pad*3),W-pad];\n if(badges[0]<pad)badges=[pad,Math.max(badges[1],pad*3)];\n const margin=timer.offsetWidth/2+pad+6;\n let center=W/2;\n if(badges.some(u=>Math.abs(u-center)<margin)){\n  if(badges[1]-badges[0]>=2*margin)center=clamp(center,badges[0]+margin,badges[1]-margin);\n  else if(sx>W/2)center=timer.offsetWidth/2+15;\n  else center=W-timer.offsetWidth/2-15;\n }\n timer.style.left=center+'px';\n let art='';\n all('.runner').forEach((el,j)=>{\n  const x=end[j],k=j?1:-1,C=j?jade:blue,dir=d[j]||(j?-1:1),walk=moving?Math.sin((t+trial)*Math.PI*6+j*.42):0;\n  const shift=spread*k;\n  el.style.left=x+shift+'px';\n  el.querySelector('.faceDir').setAttribute('transform','scale('+(hit?-k:dir)+' 1)');\n  el.querySelector('.torso').setAttribute('transform','translate(0 '+(-Math.abs(walk)*3)+')');\n  el.querySelectorAll('.leg').forEach((e,i)=>e.setAttribute('transform',`translate(${i?-5:4} 102) rotate(${(i?1:-1)*(walk*32+7)})`));\n  el.querySelectorAll('.arm').forEach((e,i)=>e.setAttribute('transform',`translate(${i?-10:9} 75) rotate(${(i?-1:1)*(walk*38+10)+(hit&&i===0?-111:0)})`));\n  all('.speed')[j].style.left=badges[j]+'px';\n  const pin=all('.pin')[j];pin.style.left=x+'px';pin.classList.toggle('pulse',!!opts.arrows&&!d[j]);pin.hidden=hit&&j===1;\n  if(t>0||trial){\n   const start=j?xb:xa;\n   const y=low+(chase&&j?H*.043:0);\n   art+=line(start,y,x,y,'#fff',H*.042)+line(start,y,x,y,C,H*.027);\n   if(start>=0)art+=line(start,y-H*.036,start,y+H*.036,C,4);\n  }\n  if(opts.arrows&&d[j]&&!trial)art+=arrow(x,low,x+d[j]*Math.min(W*.111,H*.53),C,clamp(H*.026,4,10));\n  if(opts.drag?.j===j)art+=arrow(x,low,opts.drag.x,C,6)\n });\n const y=H*.86;\n if(!hit){\n  if(end[1]-end[0]>72)art+=line(end[0],y,end[1],y,'#97461b',3)+end.map(x=>line(x,y-8,x,y+8,'#97461b',3)).join('');\n }\n one('.paint').innerHTML=art;\n const label=one('.distance');label.style.left=clamp(mid,.2*W,.8*W)+'px';\n label.innerHTML=hit?'相距 <strong>0<\/strong> 米':trial?'试走中':`${t===0?'相距':'还相距'} <strong>${opts.hide||moving?'？':Math.round(gap)}<\/strong> 米`;\n const flag=one('.meetFlag');flag.hidden=!hit;flag.textContent=chase?'追上了！':'相遇啦！';flag.style.left=mid+'px';flag.style.top='72%';if(hit){flag.style.top='29%';flag.style.left=clamp(mid-W*.22,70,W-75)+'px'}\n}\n\nconst bank=[[60,40,300],[80,40,480],[70,35,315],[90,60,600],[50,30,240],[75,45,360],[45,30,225],[100,60,480],[90,30,360],[80,60,420],[65,39,312],[60,30,450]];\n\nlet A,B,D,C,T,chase=false,mode=0,phase=0,exam=false,idx=0,deck=[],num=1,dirs,drag,placed,clock=0,playing=false,anim=0,selection=0,fields=[],signed=[],attempt=null,streak=0,passed=false,taskId=0,completed=false;\nconst target=()=>chase?'追上':'相遇',kind=c=>c?'追及':'相遇',sign=c=>c?'－':'＋';\nconst stages=['画方向','找变化','看过程','列算式'];\nconst progress=(title,n=phase)=>`<div class=\"progress\"><h1>${title}<\/h1>${n===null?'':`<div class=\"steps\">${stages.map((t,i)=>`${i?'<s><\/s>':''}<b class=\"${n===i?'on':n>i?'ok':''}\"><i>${n>i?'✓':i+1}<\/i>${t}<\/b>`).join('')}<\/div>`}<\/div>`;\nconst msg=(s,type='')=>{$('#msg').className='status '+type;$('#msg').innerHTML=`<b>${type==='bad'?'!':type==='good'?'✓':'i'}<\/b>${s}`};\nfunction actions(extra='',primary='',label='',symbol='next'){\n $('#actions').innerHTML=extra+(label?btn(primary,label,symbol,'primary'):'');\n}\nconst resetBtn=()=>btn('reset','重做','undo');\nfunction stop(){taskId++;cancelAnimationFrame(anim);playing=false;drag=null;$('.loose')?.remove()}\nfunction animate(ms,fn,done){\n const key=++taskId;let start;playing=true;\n const tick=time=>{\n  if(taskId!==key)return;\n  if(start===undefined)start=time;\n  const f=Math.min(1,(time-start)/ms);fn(f);\n  if(f<1)anim=requestAnimationFrame(tick);else{playing=false;done?.()}\n };anim=requestAnimationFrame(tick)\n}\nfunction loadProblem(){\n stop();[A,B,D]=bank[idx];chase=mode===1;C=A+(chase?-B:B);T=D/C;phase=0;dirs=[0,0];placed=[false,false];clock=0;fields=[];selection=0;signed=['',''];completed=false;\n $('#nav').innerHTML=exam?(embedded.redo?'错题重练 · 不计分':'独立过关 · 连对 '+streak+' / 3'):['相遇问题','追及问题','同步对比'].map((s,i)=>btn('mode'+i,s,['close','chase','compare'][i],mode===i?'active':'')).join('');\n $('#gate').textContent=exam?'返回练习':'独立过关';$('#index').textContent=embedded.redo?'订正':'第 '+num+' 题';\n const names=`<span class=\"blue\">小明每分钟走 ${A} 米<\/span>，<span class=\"jade\">小红每分钟走 ${B} 米<\/span>`;\n $('#q').innerHTML=mode===2?`两人相距 ${D} 米。${names}。走 1 分钟后，两种情况下还相距多少米？`:\n `${chase?'小红领先 '+D+' 米，两人同时同向出发。':'两人相距 '+D+' 米，同时相向出发。'}${names}。<b>${chase?'小明几分钟后追上小红？':'几分钟后两人相遇？'}<\/b>`;\n $('#swap').disabled=exam&&(streak===3||passed);\n if(mode!==2)parent.motionLabel($('#q').textContent);\n if(mode===2)compareView();else if(exam)solveView();else drawView()\n}\nfunction nextProblem(){\n if(!deck.length){deck=bank.map((_,i)=>i).filter(i=>i!==idx);for(let i=deck.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}}\n idx=deck.pop();num++;\n if(exam){mode=streak===1?1-mode:Math.random()<.5?0:1}\n loadProblem()\n}\nfunction drawView(){\n $('#board').innerHTML=progress('从两人的脚下，拖出<em>行走方向<\/em>')+scene('road',true);\n actions(resetBtn(),'walk','走 1 分钟','play');msg('按住人物或脚下的圆点，向要走的方向拖动。');drawHandlers()\n}\nfunction drawHandlers(){\n const S=$('#road');const point=e=>e.clientX-S.getBoundingClientRect().left;\n const refresh=more=>paint('road',chase,0,{arrows:dirs,...more});\n refresh();\n S.onpointerdown=e=>{\n  if(playing||drag||e.button!==0||completed)return;\n  const x=point(e),p=e.target.closest('[data-person]'),j=p?+p.dataset.person:x<S.clientWidth/2?0:1;\n  if(!p&&Math.abs(x-S.clientWidth*(j?(chase?.72:.84):(chase?.14:.16)))>S.clientWidth*.14){msg('请从人物或脚下的圆点开始拖。','bad');return}\n  S.setPointerCapture(e.pointerId);drag={id:e.pointerId,j,x};e.preventDefault()\n };\n S.onpointermove=e=>{\n  if(drag?.id!==e.pointerId)return;\n  const origin=S.clientWidth*(drag.j?(chase?.72:.84):(chase?.14:.16));\n  refresh({drag:{j:drag.j,x:clamp(origin+point(e)-drag.x,12,S.clientWidth-12)}})\n };\n S.onpointerup=e=>{\n  if(drag?.id!==e.pointerId)return;\n  const dx=point(e)-drag.x;\n  if(Math.abs(dx)>Math.min(23,S.clientWidth*.04)){\n   dirs[drag.j]=Math.sign(dx);msg(exam?'画好方向并列式，完成后提交。':dirs.every(Boolean)?'方向已画好。点“走 1 分钟”试一试。':'再画出另一个人的方向。')\n  }else msg('按住后向左或向右拖，画出箭头。');\n  drag=null;refresh()\n };\n S.onpointercancel=e=>{if(drag?.id===e.pointerId){drag=null;refresh()}}\n}\nconst validDirs=()=>dirs[0]===1&&dirs[1]===(chase?1:-1);\nfunction walk(){\n if(playing||drag)return;\n if(!dirs.every(Boolean)){msg('两个人都要画出方向。','bad');return}\n if(!validDirs()){\n  parent.motionMiss('方向画错，检查两人的位置。');\n  msg(chase?'小明要从后面追小红。两人应该朝哪边走？':'题目说“相向”，两个人应该朝对方走。','bad');\n  animate(1400,f=>paint('road',chase,0,{arrows:dirs,moving:true,trial:.42*Math.sin(Math.PI*f)}),()=>paint('road',chase,0,{arrows:dirs}));return\n }\n msg('看两个人走过的路，注意中间的距离。');\n animate(1650,f=>paint('road',chase,f,{moving:true,hide:true}),()=>{phase=1;buildView()})\n}\nfunction keypad(){\n return `<div class=\"pad\">${['1','2','3','＋','4','5','6','－','7','8','9','×','清空','0','退格','÷','（','）','下一格'].map(k=>`<button data-key=\"${k}\" class=\"${k==='下一格'?'nextcell text':k==='清空'||k==='退格'?'del text':/\\D/.test(k)?'op':''}\" aria-label=\"${k}\">${k==='退格'?icon('delete'):k}<\/button>`).join('')}<\/div>`\n}\nfunction cell(kind,i,cls=''){\n return `<button data-cell=\"${i}\" data-type=\"${kind}\" class=\"${kind==='op'?'sign':kind==='unit'?'unit':''} ${cls}\" aria-label=\"${['数字','符号','单位','综合算式'][['num','op','unit','expr'].indexOf(kind)]}第${i+1}格\">${kind==='num'?'':kind==='op'?'?':'单位'}<\/button>`\n}\nfunction cells(types){\n fields=types.map(()=>null);selection=0;\n $$('.numline [data-cell]').forEach((el,i)=>{fields[i]={el,type:types[i],value:''}});\n highlight()\n}\nfunction highlight(){\n fields.forEach((f,i)=>{f.el.textContent=f.value||(f.type==='expr'?'写综合算式':f.type==='num'?'':f.type==='op'?'?':'单位');f.el.classList.toggle('active',i===selection);f.el.classList.toggle('filled',!!f.value);if(f.type==='expr'){f.el.classList.toggle('long',f.value.length>14);f.el.classList.toggle('full',f.value.length>19);f.el.scrollLeft=f.el.scrollWidth}})\n}\nfunction focusCell(i){\n if(completed||playing)return;\n selection=i;highlight();\n if(fields[i].type==='unit')unitOptions();else if($('.units'))$('.units').hidden=true;\n}\nfunction unitOptions(){\n const e=$('.units');if(e)e.hidden=false;\n}\nfunction entry(k){\n if(!fields.length||playing||completed)return;\n if(phase===1&&!placed.every(Boolean)){msg(chase?'先把两段拖进框里，左端对齐。':'先把两段分别拖进下面的框里。');return}\n let f=fields[selection];\n fields.forEach(f=>f.el.classList.remove('err'));\n if(k==='清空'){fields.forEach(f=>f.value='');selection=0}\n else if(k==='退格'){\n  if(!f.value&&selection>0)f=fields[--selection];\n  f.value=f.value.slice(0,-1)\n }else if(k==='下一格'){selection=(selection+1)%fields.length}\n else if(f.type==='expr'&&/^[0-9＋－×÷（）]$/.test(k)){\n  if(f.value.length<24)f.value+=k;else msg('算式太长了，可以用退格修改。')\n }else if(k==='（'||k==='）'){\n  if(phase===1)msg('这一行先算每分钟的变化量。');\n  else{selection=k==='（'?2:5;msg('括号已经标出，点对应的空格填数。')}\n }else if(k==='分'||k==='米'||k==='米/分'){\n  fields.at(-1).value=k;selection=fields.length-1;$('.units').hidden=true\n }else if(/^[0-9]$/.test(k)){\n  if(f.type==='unit'){unitOptions();return}\n  if(f.type!=='num'){msg('请自己选一个运算符号。');return}\n  f.value=(f.value==='0'?'':f.value)+k;f.value=f.value.slice(0,4)\n }else if(['＋','－','×','÷'].includes(k)){\n  if(f.type==='num'&&f.value&&fields[selection+1]?.type==='op')f=fields[++selection];\n  if(f.type!=='op'){msg('先点要填运算符号的方框。');return}\n  f.value=k;selection=Math.min(selection+1,fields.length-1)\n }\n highlight();if(fields[selection].type==='unit'&&!fields[selection].value)unitOptions()\n}\nfunction failure(i,s){if(!exam&&phase===3)parent.motionMiss(s);\n fields[i].el.classList.add('err');focusCell(i);msg(s,'bad')\n}\nfunction buildView(){\n const w=[60,60*B/A],z=chase?1:.83;\n const size=i=>(w[i]*z).toFixed(2)+'%';\n const bar=(i)=>`style=\"--p:${i?jade:blue};width:${size(i)}\"`;\n $('#board').innerHTML=progress(chase?'把两段<em>左端对齐<\/em>，看看多走了多少':'把两段<em>首尾拼起来<\/em>，看看合走了多少')+\n `<div class=\"work stageOne\"><div>${scene('road')}<div class=\"craft\">\n <div class=\"sources\">${[0,1].map(i=>`<button class=\"piece\" data-piece=\"${i}\" ${bar(i)}>${icon('drag')} ${i?'小红 '+B:'小明 '+A} 米<\/button>`).join('')}<\/div>\n <div class=\"dest ${chase?'stack':''}\">${[0,1].map(i=>`<div class=\"slot\" data-slot=\"${i}\" style=\"--p:${i?jade:blue};width:${chase?(i?100*B/A:100)+'%':size(i)}\">${i?'小红':'小明'}<\/div>`).join('')}<\/div><\/div>\n <div class=\"numline\"><span class=\"given\">每分钟缩短<\/span><strong class=\"blue\">${A}<\/strong>${cell('op',0)}<strong class=\"jade\">${B}<\/strong> ＝ ${cell('num',1)} 米<\/div><\/div>${keypad()}<\/div>`;\n fields=[];paint('road',chase,1,{hide:true});cells(['op','num']);\n actions(btn('replay1','再走一次','undo'),'speedCheck','确定','check');\n msg(chase?'拖动上方两段路程，让左端对齐。':'把蓝色和绿色的路程拖进下方对应的框。');\n $$('.piece').forEach((p,i)=>{\n  const slot=$('[data-slot=\"'+i+'\"]');\n  function put(){\n   placed[i]=true;p.classList.add('moved');p.disabled=true;slot.classList.add('filled');slot.textContent=(i?B:A)+' 米';\n   if(placed.every(Boolean)){\n    if(chase){\n     const a=$('[data-slot=\"0\"]');a.style.setProperty('--same',100*B/A+'%');a.classList.add('fade');\n     a.innerHTML=`<span class=\"rem\" style=\"width:${100-100*B/A}%\">？<\/span>`;$('.slot[data-slot=\"1\"]').classList.add('ghosted')\n    }\n    msg(chase?'淡色部分一样长。深蓝色是小明每分钟多走的路程。':'两段拼好了。选符号，再填每分钟缩短的米数。','good')\n   }else msg('再拖另一段。')\n  }\n  p.onpointerdown=e=>{\n   if(playing||drag||completed||e.button!==0)return;\n   p.setPointerCapture(e.pointerId);\n   const copy=p.cloneNode(true);copy.style.width=p.offsetWidth+'px';copy.classList.add('loose');document.body.append(copy);\n   drag={id:e.pointerId,copy,x:e.clientX,y:e.clientY};\n   p.onpointermove(e)\n  };\n  const inside=e=>{const r=slot.getBoundingClientRect();return e.clientX>=r.left-30&&e.clientX<=r.right+30&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8};\n  p.onpointermove=e=>{\n   if(drag?.id!==e.pointerId)return;\n   drag.copy.style.left=e.clientX+'px';drag.copy.style.top=e.clientY+'px';slot.classList.toggle('over',inside(e))\n  };\n  p.onpointerup=e=>{\n   if(drag?.id!==e.pointerId)return;\n\n   const good=inside(e)||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7;\n   drag.copy.remove();slot.classList.remove('over');drag=null;\n   if(good)put();else msg('请把这一段移到同名的框里。','bad')\n  };\n  p.onpointercancel=e=>{if(drag?.id===e.pointerId){drag.copy.remove();slot.classList.remove('over');drag=null}};\n  p.onclick=e=>{if(e.detail===0&&!placed[i])put()}\n })\n}\nfunction speedCheck(){\n if(playing)return;\n if(!placed.every(Boolean)){msg('先摆好两段路程。','bad');return}\n if(fields[0].value!==sign(chase)){parent.motionMiss('每分钟缩短的距离，速度和与速度差混淆');failure(0,chase?'相同的部分抵消了，怎样求多出来的部分？':'两个人都在靠近，怎样求两段合起来的长度？');return}\n if(+fields[1].value!==C){failure(1,'再算一算，每分钟两人之间缩短了多少米？');return}\n clock=1;phase=2;timeView()\n}\n\nfunction review(){return `<div class=\"review\">每分钟${chase?'追近':'合走'} <b>${A} ${sign(chase)} ${B} ＝ ${C}（米）<\/b> 出发时相距 ${D} 米<\/div>`}\nfunction timeView(){\n stop();fields=[];\n $('#board').innerHTML=progress('再走一走，看看<em>还剩多少米<\/em>')+review()+`<div class=\"timepanel\"><div class=\"theater\">${scene('road')}\n <div class=\"tools\">${btn('minus','退 1 分','back')+btn('play','连播','play','focus')+btn('plus','走 1 分','next','primary')}<input aria-label=\"时间轴\" type=\"range\" min=\"0\" max=\"${T}\" step=\"1\" value=\"${clock}\"><span class=\"reading\"><\/span><\/div><\/div>\n <div class=\"logbox\"><div class=\"tableRow\"><span>分钟<\/span><span class=\"blue\">小明<\/span><span class=\"jade\">小红<\/span><span class=\"orange\">相距<\/span><\/div><div class=\"logbody\"><\/div><small>两人走过的路程和间距（米）<\/small><\/div><\/div>`;\n const slider=$('input[type=range]');slider.oninput=()=>{stop();clock=+slider.value;syncClock()};\n actions(resetBtn(),'solve','我来列式');\n syncClock()\n}\nfunction syncClock(){\n paint('road',chase,clock);$('.reading').textContent=clock+' 分钟';$('input[type=range]').value=clock;\n $('[data-act=minus]').disabled=clock===0;$('[data-act=plus]').disabled=clock===T;\n $('[data-act=play]').innerHTML=clock===T?icon('undo')+'重播':icon('play')+'连播';\n const log=$('.logbody');\n log.innerHTML=many(clock+1,i=>`<div class=\"tableRow ${clock===i?'current':''}\"><span>${i}<\/span><span class=\"blue\">${A*i}<\/span><span class=\"jade\">${B*i}<\/span><span class=\"orange\">${D-i*C}<\/span><\/div>`);log.scrollTop=log.scrollHeight;\n msg(clock===T?'两人之间的距离变成 0 米了。现在把过程写成算式。':'每走 1 分钟，两人之间就缩短 '+C+' 米。可以拖动时间轴。',clock===T?'good':'')\n}\nfunction advance(dir=1,auto=false){\n if(playing){\n  if(auto){stop();syncClock()}return\n }\n if(clock===T&&auto){clock=0;syncClock()}\n if((clock===T&&dir===1)||(clock===0&&dir<0))return;\n const go=()=>{\n  $('[data-act=play]').innerHTML=icon('pause')+'暂停';\n  animate(auto?700:1000,f=>paint('road',chase,clock+dir*f,{moving:true}),()=>{\n   clock+=dir;syncClock();if(auto&&clock<T)go()\n  })\n };go()\n}\nfunction solveView(){\n stop();phase=3;\n $('#board').innerHTML=progress(exam?'画方向，列综合算式并作答':'把求<em>'+target()+'时间<\/em>的算式写完整',exam?null:3)+\n `<div class=\"work ${exam?'exam':''}\"><div>${scene('road',exam)}${exam?'':review()}\n <div class=\"numline\">${exam?cell('expr',0,'expr')+'＝'+cell('num',1,'answer')+cell('unit',2):cell('num',0)+cell('op',1)+'（'+cell('num',2)+cell('op',3)+cell('num',4)+'）＝'+cell('num',5,'answer')+cell('unit',6)}<\/div>\n <div class=\"row units\" style=\"justify-content:center\" hidden>${['分','米','米/分'].map(s=>`<button class=\"focus\" data-key=\"${s}\">${s}<\/button>`).join('')}<\/div>\n <\/div>${keypad()}<\/div>`;\n cells(exam?['expr','num','unit']:['num','op','num','op','num','num','unit']);\n const current=$('#road');const ro=new ResizeObserver(()=>{if(!current.isConnected){ro.disconnect();return}if(!playing&&!completed)paint('road',chase,0,{arrows:dirs})});ro.observe(current);\n if(exam)drawHandlers();else paint('road',chase,0,{arrows:[1,chase?1:-1]});\n actions(exam?resetBtn():btn('watch','回看运动','undo'),'submit',exam?'提交':'验证算式','check');\n msg(exam?'独立完成，连续答对 3 道可请老师确认。':'点空格填数，运算符号自己选。用“下一格”切换到得数。')\n}\nfunction submit(){\n if(playing||completed||drag)return;\n const v=fields.map(f=>f.value);\n if(exam&&!dirs.every(Boolean)){msg('请先从两人脚下画出行走方向。','bad');return}\n const empty=v.findIndex(x=>!x);\n if(empty!==-1){failure(empty,'请把算式和单位填完整。');return}\n let err=null;\n if(!validDirs())err=[-1,'行走方向画错了。'];\n else if(exam){\n  let s=v[0].replace(/（(\\d+)）/g,'$1');\n  while(s.startsWith('（')&&s.endsWith('））'))s=s.slice(1,-1);\n  const forms=[D+'÷（'+A+sign(chase)+B+'）'];\n  if(!chase)forms.push(D+'÷（'+B+'＋'+A+'）');\n  if(!forms.includes(s))err=[0,'再检查每分钟缩短的距离和运算顺序。'];\n  else if(+v[1]!==T)err=[1,'请检查计算结果。'];\n  else if(v[2]!=='分')err=[2,'请检查答案的单位。']\n }\n else if(+v[0]!==D)err=[0,'先找出两个人出发时相距多少米。'];\n else if(v[1]!=='÷')err=[1,'想一想，总距离里有几个每分钟缩短的距离？'];\n else if(!((+v[2]===A&&+v[4]===B)||(!chase&&+v[2]===B&&+v[4]===A)))err=[2,chase?'追及要用后面人的速度减去前面人的速度。':'括号里要写两个人的速度。'];\n else if(v[3]!==sign(chase))err=[3,chase?'同向追赶，要找每分钟多走多少。':'相向而行，两人每分钟走的路要合起来。'];\n else if(+v[5]!==T)err=[5,'数量关系正确。请检查计算结果。'];\n else if(v[6]!=='分')err=[6,'题目问的是几分钟，注意单位。'];\n if(err&&!exam){failure(...err);return}\n if(exam&&!parent.motionResult(!err,dirs.map(d=>d>0?'→':'←').join(' ')+'　'+v[0]+'＝'+v[1]+v[2]+(err?' · '+err[1]:'')))return;\n if(!exam)parent.motionDone();\n if(err){\n  completed=true;streak=0;$('#nav').textContent='独立过关　连对 0 / 3';\n  if(err[0]>=0)fields[err[0]].el.classList.add('err');\n  msg('本题未通过。'+err[1]+' 连对重新累计。','bad');\n  actions(btn('learn','看分步练习','undo'),'new','下一题');return\n }\n completed=true;\n if(exam&&!embedded.redo){streak++;$('#nav').textContent='独立过关　连对 '+streak+' / 3'}\n msg('答对了！看两人走到同一个位置。','good');\n actions('','finish','看线段图');\n animate(Math.min(3800,1250+T*230),f=>paint('road',chase,T*f,{moving:true}),()=>{\n  paint('road',chase,T);animate(1200,f=>{if(f>.62){const q=(f-.62)/.38;const S=$('#road');S.querySelectorAll('.world,.hill,.track,.runner,.timer,.speed,.pov,.distance,.meetFlag').forEach(el=>el.style.opacity=1-q);S.style.backgroundColor='rgba(202,234,255,'+(1-q)+')'}},finish)\n })\n}\nfunction diagram(){\n const start=82,far=914,x=start+832*(chase?D/(A*T):A/C);\n const text=(u,v,s,c=ink,fs=26)=>`<text x=\"${u}\" y=\"${v}\" text-anchor=\"middle\" fill=\"${c}\" font-size=\"${fs}\">${s}<\/text>`;\n const mark=(u,v,c)=>`<circle cx=\"${u}\" cy=\"${v}\" r=\"8\" fill=\"${c}\" stroke=\"white\" stroke-width=\"2\"/>`;\n const dim=(u,v,y,s)=>line(u,y,v,y,ink,3)+line(u,y-8,u,y+8,ink,3)+line(v,y-8,v,y+8,ink,3)+text((u+v)/2,y-13,s);\n let g='';\n if(chase){\n  g+=dim(start,x,58,'相距 '+D+' 米')+line(x,58,x,205,'#90a6c4',2,'stroke-dasharray=\"6 6\"')+\n  arrow(start,119,far,blue,7)+arrow(x,205,far,jade,7)+mark(start,119,blue)+mark(x,205,jade)+\n  text(45,128,'小明',blue,22)+text(x-41,214,'小红',jade,22)+text(570,101,A+' × '+T+' ＝ '+A*T+'（米）',blue)+text((x+far)/2,189,B+' × '+T+' ＝ '+B*T+'（米）',jade)+\n  line(far,82,far,225,orange,3,'stroke-dasharray=\"7 7\"')+text(far,59,'追上点',orange)+text(500,260,'小明多走了 '+(A*T)+' － '+B*T+' ＝ '+D+' 米',ink,23)\n }else{\n  g+=dim(start,far,61,'全程 '+D+' 米')+arrow(start,151,x-5,blue,7)+arrow(far,151,x+5,jade,7)+mark(start,151,blue)+mark(far,151,jade)+mark(x,151,orange)+\n  text(start,198,'小明出发',blue,22)+text(far,198,'小红出发',jade,22)+text(x,198,'相遇点',orange)+text((start+x)/2,126,A+' × '+T+' ＝ '+A*T+'（米）',blue)+text((x+far)/2,126,B+' × '+T+' ＝ '+B*T+'（米）',jade)+text(500,254,'两人合走了 '+A*T+' ＋ '+B*T+' ＝ '+D+' 米',ink,23)\n }\n return `<svg viewBox=\"0 0 1000 280\" role=\"img\" aria-label=\"${kind(chase)}线段图\">${g.replaceAll('<path ','<path class=\"show\" ')}<\/svg>`\n}\nfunction finish(){\n stop();phase=4;fields=[];completed=true;\n $('#board').innerHTML=progress(exam?'本题正确 · 连对 '+streak+' / 3':'把运动过程画成<em>线段图<\/em>',exam?null:4)+`<div class=\"diagram\">${diagram()}<\/div>\n <div class=\"solution\">${D} ÷（<span class=\"blue\">${A}<\/span> <span class=\"orange\">${sign(chase)}<\/span> <span class=\"jade\">${B}<\/span>）＝ ${D} ÷ ${C} ＝ <span class=\"orange\">${T}<\/span>（分）\n <small>答：${chase?'小明 '+T+' 分钟后追上小红。':'两人 '+T+' 分钟后相遇。'}<\/small><\/div>`;\n if(exam&&streak===3&&!embedded.redo){msg(embedded.dual?'连续答对 3 道，请老师确认。':'连续答对 3 道！单人试做不写入班级。','good');actions('','confirm',embedded.dual?'老师确认':'再来一轮','check')}\n else{msg(exam?(embedded.redo?'已订正，不计入连对。':'本题已计入本轮连对。'):'看线段的起点和终点，再核对两人各走了多少米。','good');\n actions(exam?'':btn('watch','回看运动','undo')+btn('flip','同题换方向','swap'),'new','下一题')}\n}\nfunction compareView(){\n fields=[];clock=0;\n $('#board').innerHTML=progress('同样的速度，<em>方向换了<\/em>，间距怎么变？',null)+\n [0,1].map(i=>`<div class=\"compare small\">${scene('road'+i)}<div class=\"contrast\"><h3>${i?'追及 · 同向':'相遇 · 相向'}<\/h3><div class=\"pick\">${A} ${['＋','－'].map(s=>`<button data-choice=\"${i}${s}\">${s}<\/button>`).join('')} ${B}<\/div><div class=\"equ\">每分钟缩短 ？米<\/div><\/div><\/div>`).join('');\n actions(btn('reset','重来','undo'),'both','同时走 1 分钟','play');msg('先观察两个人的方向，再试着为两种情况选符号。');\n for(let i=0;i<2;i++)paint('road'+i,!!i,0,{arrows:[1,i?1:-1]})\n}\nfunction chooseSign(value){\n let i=+value[0];signed[i]=value[1];const panel=$$('.contrast')[i];\n panel.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.textContent===signed[i]));\n if(clock===1)checkCompare()\n}\nfunction checkCompare(){\n let correct=0;\n signed.forEach((s,i)=>{\n  const out=$$('.equ')[i];if(!s)return;\n  if(s===sign(i)){correct++;out.innerHTML='每分钟缩短 <b class=\"orange\">'+(i?A-B:A+B)+'<\/b> 米'}\n  else out.innerHTML='<span class=\"orange\">再看两人间距的变化<\/span>'\n });\n if(correct===2)msg('同样走 1 分钟，相遇时合走 '+(A+B)+' 米，追及时小明多走 '+(A-B)+' 米。','good');\n else msg('比较两条路上剩下的距离，选出每分钟缩短的米数该用的符号。')\n}\nfunction both(){\n if(playing)return;\n clock=0;$$('.equ').forEach(e=>e.textContent='每分钟缩短 ？米');\n animate(2100,f=>{for(let i=0;i<2;i++)paint('road'+i,!!i,f,{moving:true})},()=>{\n  clock=1;for(let i=0;i<2;i++)paint('road'+i,!!i,1);\n  actions(resetBtn(),'both','再看一次','undo');checkCompare()\n })\n}\n\n$('#full').innerHTML=icon('full');$('#full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>msg('当前环境不支持全屏。'))};\n\n$('#swap').innerHTML=icon('swap')+'换一题';$('#swap').onclick=()=>parent.motionNext();\n$('#gate').onclick=()=>{exam=!exam;streak=0;passed=false;deck=[];if(exam){mode=Math.random()<.5?0:1;num=0;nextProblem()}else{num=1;idx=0;loadProblem()}};\ndocument.addEventListener('click',e=>{\n const b=e.target.closest('button');if(!b||b.disabled)return;\n const {act,key,cell,choice}=b.dataset;\n if(key)return entry(key);\n if(cell!==undefined)return focusCell(+cell);\n if(choice)return chooseSign(choice);\n if(!act)return;\n if(act==='again'||act==='new'||act==='confirm'){parent.motionNext();return}\n if(act==='learn'){parent.motionLearn();return}\n if(act==='flip'||act.startsWith('mode')){\n  const pick=act==='flip'?1-mode:+act.at(-1);\n  if(pick!==2&&pick!==embedded.kind){parent.motionSwitch(pick,idx);return}\n  mode=pick;loadProblem();return\n }\n if(act.startsWith('mode')){mode=+act.at(-1);loadProblem();return}\n if(act==='reset'){loadProblem();return}\n if(act==='new'){nextProblem();return}\n if(act==='flip'){mode=1-mode;loadProblem();return}\n if(act==='learn'){exam=false;streak=0;loadProblem();return}\n if(act==='confirm'){passed=true;msg('老师已确认本轮掌握。预览版不写入全班掌握表。','good');actions('','again','再来一轮');return}\n if(act==='again'){passed=false;streak=0;num=0;nextProblem();return}\n if(act==='walk')walk();\n if(act==='replay1'&&!playing)animate(1550,f=>paint('road',chase,f,{moving:true,hide:true}),()=>paint('road',chase,1,{hide:true}));\n if(act==='speedCheck')speedCheck();\n if(act==='solve'){completed=false;solveView()}\n if(act==='watch'){completed=false;phase=2;clock=1;timeView()}\n if(act==='play')advance(1,true);\n if(act==='plus')advance();\n if(act==='minus')advance(-1);\n if(act==='submit')submit();\n if(act==='finish')finish();\n if(act==='both')both()\n});\ndocument.addEventListener('keydown',e=>{\n if(!fields.length||e.ctrlKey||e.metaKey||e.altKey)return;\n const key=({'+':'＋','-':'－','*':'×','/':'÷','(':'（',')':'）',Backspace:'退格',ArrowRight:'下一格'})[e.key]||e.key;\n if(/^[0-9＋－×÷（）]$/.test(key)||['退格','下一格'].includes(key)){e.preventDefault();entry(key)}\n});\nnew ResizeObserver(()=>{\n if(playing||completed)return;\n if(mode===2){for(let i=0;i<2;i++)paint('road'+i,!!i,clock,clock?{}:{arrows:[1,i?1:-1]})}\n else if(phase===0||phase===3)paint('road',chase,0,{arrows:dirs});\n else if(phase===1)paint('road',chase,1,{hide:true});\n else if(phase===2)syncClock();\n}).observe($('#board'));\nlet lastResize;\nwindow.addEventListener('resize',()=>{\n clearTimeout(lastResize);lastResize=setTimeout(()=>{\n  if(playing)return;\n  if(mode===2){for(let i=0;i<2;i++)paint('road'+i,!!i,clock,clock?{}:{arrows:[1,i?1:-1]})}\n  else if(phase===0||phase===3)paint('road',chase,0,{arrows:dirs});\n  else if(phase===1)paint('road',chase,1,{hide:true});\n  else if(phase===2)syncClock()\n },100)\n});\nconst embedded=parent.motionOptions();\nmode=embedded.kind;exam=embedded.exam;streak=embedded.run;idx=embedded.v;num=embedded.n;\nif(embedded.dual){document.body.classList.add('half');parent.motionTouch(document)}\n$('#swap').hidden=exam;$('#gate').hidden=embedded.dual;\n$('#gate').onclick=()=>parent.motionLearn();$('#full').hidden=true;\nloadProblem()\ndocument.fonts.ready.then(()=>window.dispatchEvent(new Event('resize')))\n<\/script><\/body><\/html>\n";
const journeyTopic=id=>id===85||id===86;
function motionLab(gate){
 const config={exam:gate,kind:topic.id===86?1:0,v:gate?variant:v,dual:!!seat,n:gate?attempts.count+1:count,run:gate?attempts.run.length:0,redo:gate&&redo};
 document.body.classList.add('journey');
 $('#scene').innerHTML='<iframe title="相遇和追及操作区" allowfullscreen></iframe>';
 const frame=$('#scene iframe');
 const live=()=>frame.isConnected&&(!seat||seat.sourceDoc===document);
 window.motionOptions=()=>config;
 window.motionLabel=label=>{
  if(!live()||!seat)return;
  const text=(gate?'独立 · ':'')+topic.title+' · '+label;
  if(gate)item.label=text;else task.text=text;
  if(seat.current)seat.current.text=text;
 };
 window.motionTouch=doc=>{if(seat)parent.watchTouches(doc,()=>seat)};
 window.motionDone=()=>{if(live()&&!gate&&!locked){report('done');locked=true}};
 window.motionMiss=reason=>{if(live()&&!gate&&!locked)report('wrong',reason)};
 window.motionNext=()=>{if(!live())return;if(gate){if(done)continueExam()}else next()};
 window.motionLearn=()=>{if(!live())return;if(seat)seat.load(topic,null,!gate);else $(gate?'#tutor':'#indep').click()};
 window.motionSwitch=(which,num)=>{
  if(gate||!live())return;
  const to=which?'k86':'k71a';
  if(seat){seat.load(parentTopic(to),{v:num},false)}
  else location.href=to+'.html#v'+num
 };
 function parentTopic(key){return parent.seats?parent.topicFromKey(key):null}
 window.motionResult=(verified,notation)=>{
  if(!gate||!live()||done)return false;
  answer=notation;item.verified=verified;submitGate();
  if(done)$('#scene').inert=false;
  return done
 };
 frame.srcdoc=journeyPage
}

let task,v,idx=0,count=0,seen=new Set(),auto=true,locked=false,input='',filled=[],timer,active=null;
const step=()=>task.steps[idx];
const report=(type,msg='')=>{if(seat)seat.receive(document,type,{v},task.text,msg)};
const tip=(s,state='')=>{$('#msg').className=state;$('#msg').innerHTML='<i>'+(state==='ok'?'✓':state==='bad'?'!':'i')+'</i><span>'+esc(s)+'</span>'};
function begin(id){
 cancel();clearTimeout(timer);v=topic.studio&&id>=studioSize(topic.id)?0:id;task=topic.studio?studioGuided(topic.id,v):gen[topic.id].fn(v);seen.add(v);count++;idx=0;report('start');render();
}
function next(){
 const n=topic.studio?studioSize(topic.id):gen[topic.id].n;
 if(seen.size>=n)seen.clear();
 const rest=many(n,j=>j).filter(j=>!seen.has(j)&&j!==v);
 begin(shuffle(rest)[0]??0);
}
function fail(msg,el){
 if(locked)return;
 const s=step(),why=msg||s.hint||'再看一看题目。';
 if(el){el.classList.add('no');setTimeout(()=>el.classList.remove('no'),480)}
 report('wrong',s.q.replace(/\*/g,'')+' · '+why);tip(why,'bad');
}
function pass(el){
 if(locked)return;
 locked=true;el?.classList.add('yes');
 const end=idx+1===task.steps.length;
 if(end)report('done');
 $('#next').disabled=false;$('#next').textContent=end?'下一题':'下一步';
 $('#dots i.now')?.classList.replace('now','past');
 tip(step().ok||(end?'完成了！再试一道。':'答对了！'),'ok');
 if(auto&&!end)timer=setTimeout(forward,step().type==='mult'&&['digit','carry'].includes(step().kind)?385:730);
}
function forward(){
 clearTimeout(timer);
 if(locked&&idx+1<task.steps.length){idx++;render()}else next();
}
const actionText={layer:'点格子切换 0 和 1，填好后按确定。',calculator:'按计算器上的数字、符号和等号。',num:'用数字键盘输入，再按确定。',choice:'选出正确答案。',hit:'直接点图中对应的位置。',fill:'拖到空格里，也可以依次点选。',draw:'按题目要求，在图上操作。'};
function fit(){
 const f=$('.slots');if(f){
  f.style.fontSize='';f.style.flexWrap='nowrap';
  const w=f.scrollWidth,b=$('#controls').clientWidth;
  if(w>b)f.style.fontSize=Math.max(12,Math.floor(parseFloat(getComputedStyle(f).fontSize)*b/w))+'px';
  f.style.flexWrap='wrap';
 }
 const scene=$('#scene');
 scene.style.fontSize='';
 if(scene.scrollHeight>scene.clientHeight+2)scene.style.fontSize='.86em';
}
function render(){
 cancel();clearTimeout(timer);locked=false;input='';filled=[];
 const s=step();
 all('.mghost').forEach(x=>x.remove());
 $('#round').textContent='第 '+count+' 题';
 $('#dots').innerHTML=task.steps.map((t,i)=>'<i class="'+(i<idx?'past':i===idx?'now':'')+'"></i>').join('')+'<span>'+(idx+1)+' / '+task.steps.length+'</span>';
 $('h1').innerHTML=s.q.replace(/\*([^*]+)\*/g,'<em>$1</em>');
 $('#next').textContent='下一步';$('#next').disabled=true;
 $('section').className=['num','calculator'].includes(s.type)?'numeric':'';
 $('#scene').innerHTML=s.view;$('#controls').innerHTML='';
 $('#hint').disabled=!s.hint;$('#hint').hidden=!s.hint;
 if(s.type==='motion'){motionLab(false);return}
 if(s.type==='studio'){openStudio(s.studio,false);return}
 if(s.type==='tools'){squareLab(s.tools);return}
 if(s.type==='mult'){drawMult();return}
 if(topic.id===82)rwGuided();
 tip(actionText[s.type]);
  const split=$('#splitRows');
  if(split)split.onclick=()=>{
   const pieces=all('.apart');
   const separated=pieces[0].style.display==='none';
   pieces[0].style.display=separated?'':'none';pieces[1].style.display=separated?'none':'';
   split.textContent=separated?'分开前后排':'合起来看';
  };
 if(s.type==='layer'){
  const bits=Array(6).fill(0);
  $('#controls').innerHTML=div('picks','<button class="pick" id="checkLayer">确定</button>');
  const refresh=()=>{
   $('#scene').innerHTML=s.paint(bits);
   all('[data-hit]').forEach(b=>{
    const i=Number(b.dataset.hit);
    b.setAttribute('role','button');b.setAttribute('tabindex',0);
    const set=()=>{
     if(locked)return;
     if(!s.supported[i]){fail('这里下层是空的，方块放不稳。',b);return}
     bits[i]=1-bits[i];refresh();tip(actionText.layer)
    };
    b.onpointerup=e=>{if(e.button===0&&(!seat||e.pointerType!=='touch'||!seat.active))set()};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')set()};
   });
  };
  refresh();
  $('#checkLayer').onclick=()=>{
   const i=bits.findIndex((n,j)=>n!=s.ans[j]);
   if(i<0)pass($('#checkLayer'));else fail('再看'+(i<3?'后':'前')+'排从左数第 '+(i%3+1)+' 格。',all('[data-hit]')[i])
  }
 }else if(s.type==='choice'){
  const wide=s.opts.some(x=>x.length>8);
  $('#controls').innerHTML=div('picks',shuffle(s.opts).map(x=>'<button class="pick'+(wide?' long':'')+'">'+esc(x)+'</button>').join(''));
  all('.pick').forEach(b=>b.onclick=()=>{if(!locked)b.textContent===s.ans?pass(b):fail(null,b)});
 }else if(s.type==='hit'){
  all('[data-hit]').forEach(b=>{
   const check=()=>{if(!locked)b.dataset.hit===s.ans?pass(b):fail(null,b)};
   if(b.tagName==='BUTTON')b.onclick=check;
   else{b.setAttribute('role','button');b.setAttribute('tabindex','0');b.onpointerup=e=>{if(e.button===0)check()};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')check()}}
  });
 }else if(s.type==='calculator'){
  $('#controls').innerHTML='<div class="numpad"><div class="keys" style="grid-template-columns:repeat(4,1fr)">'+[7,8,9,'÷',4,5,6,'×',1,2,3,'－','清空',0,'＝','＋'].map(k=>'<button class="key '+(k==='＝'?'ok':typeof k==='string'?'op':'')+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>{
   if(locked)return;
   let k=b.textContent;
   if(k==='清空'){input='';$('#screen').textContent='0';return}
   if(k!==s.ans[input.length]){fail('看看算式，下一次该按哪个键？',b);return}
   input+=k;$('#screen').textContent=input===s.ans?s.result:input;
   if(input===s.ans)pass($('#screen'));
  })
 }else if(s.type==='num'){
  $('#controls').innerHTML='<div class="numpad"><div class="display"><output aria-live="polite"></output>'+esc(s.unit)+'</div><div class="keys">'+[1,2,3,4,5,6,7,8,9,'退格',0,'确定'].map(k=>'<button class="key '+(k==='退格'?'op':k==='确定'?'ok':'')+'" data-k="'+k+'">'+k+'</button>').join('')+'</div></div>';
  all('.key').forEach(b=>b.onclick=()=>typeKey(b.dataset.k));
 }else if(s.type==='fill'){
  filled=s.ans.map(()=>false);
  let j=0;
  const slots=s.pattern.split(/(\{[^{}]+\})/).map(t=>t.startsWith('{')?'<span class="slot" data-slot="'+(j++)+'" style="min-width:'+Math.max(1.5,(t.length-2)*.61+.62)+'em">?</span>':t?'<span>'+esc(t)+'</span>':'').join('');
  const tokens=shuffle([...s.ans,...s.extra]);
  $('#controls').innerHTML=div('slots',slots)+div('picks',tokens.map(t=>'<button class="tile">'+esc(t)+'</button>').join(''));
  $('.slot').classList.add('active');
  all('.tile').forEach(b=>{
   b.onpointerdown=e=>{if(e.button!==0||active||b.disabled||locked)return;
    active={id:e.pointerId,b,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);
   };
   b.onclick=e=>{if(!e.detail&&!b.disabled)drop(b,filled.indexOf(false))};
  });
 }else if(s.type==='draw'){
  const board=$('#scene svg');board.style.cursor='crosshair';
  const cfg=s.config;
  if(cfg.bar){
   const {x,y,delta,max}=cfg.bar;
   tip('从橙点向上拖，也可以按加减微调，再按确定。');
   $('#controls').innerHTML=div('picks','<button class="pick" id="lower">－</button><b id="height">0 人</b><button class="pick" id="higher">＋</button><button class="pick" id="applyHeight">确定</button>');
   let n=0;
   cfg.adjust=k=>{
    if(locked)return;
    n=Math.max(0,Math.min(max,k));
    $('#height').textContent=n+' 人';
    overlay(board,cfg.paint([x,y-delta*n],false));
   };
   $('#lower').onclick=()=>cfg.adjust(n-1);
   $('#higher').onclick=()=>cfg.adjust(n+1);
   $('#applyHeight').onclick=()=>{
    if(locked)return;
    if(cfg.check([x,y-delta*n])){overlay(board,cfg.paint(cfg.to,true));pass()}
    else fail('现在是 '+n+' 人，按加减按钮调到题目要求的人数。')
   }
  }
  board.onpointerdown=e=>{
   if(locked||active||e.button!==0)return;
   const p=xy(board,e),cfg=s.config;
   if(cfg.from&&dist(p,cfg.from)> (cfg.startTol||43)){fail(cfg.startMsg||'起点不对，找到指定的点再拖。');return}
   active={id:e.pointerId,board};board.setPointerCapture(e.pointerId);preview(p);
  };
 }
 fit();
}
function typeKey(k){
 if(locked||step().type!=='num')return;
 const field=$('output');
 if(k==='确定'){
  if(!input){tip('先输入答案。');return}
  if(field.classList.contains('no'))return;
  if(input===step().ans)pass(field);else{field.classList.add('no');fail()}
  return;
 }
 if(field.classList.contains('no')&&k!=='退格')input='';
 field.classList.remove('no');
 if(k==='退格')input=input.slice(0,-1);
 else if(input.length<Math.max(3,step().ans.length+1))input+=k;
 if(topic.id===82)rwTyped();
 field.textContent=input;field.style.fontSize=input.length>7?'1.12em':input.length>5?'1.42em':'';
}
function drop(b,j){
 if(j<0||locked||filled[j])return;
 const s=step(),slot=all('.slot')[j];
 if(b.textContent!==s.ans[j]){
  const other=2-j;
  if(s.commute&&(j===0||j===2)&&!filled[other]&&b.textContent===s.ans[other]){
   [s.ans[0],s.ans[2]]=[s.ans[2],s.ans[0]]
  }else{fail(null,slot);return}
 }
 filled[j]=true;b.disabled=true;b.classList.add('used');slot.textContent=b.textContent;slot.classList.add('filled');
 all('.slot').forEach(el=>el.classList.remove('active'));
 if(filled.every(Boolean))pass();else{
  all('.slot')[filled.indexOf(false)].classList.add('active');tip('放对了，继续填。','ok')
 }
}
function xy(board,e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());return [p.x,p.y]}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function overlay(board,body){
 board.querySelector('.overlay')?.remove();board.insertAdjacentHTML('beforeend',group(body,'class="overlay" pointer-events="none"'));
}
function preview(p,final=false){
 const cfg=step().config,[x,y]=p;
 if(cfg.bar)$('#height').textContent=cfg.bar.snap(y)+' 人';
 overlay(active.board,cfg.paint?cfg.paint(p,final):(cfg.from?ln(...cfg.from,x,y,final?G:P,6):'')+dot(x,y,11,final?G:R,edge));
}
function cancel(e){
 if(!active||e&&e.pointerId!==undefined&&active.id!==e.pointerId)return;
 active.ghost?.remove();active.board?.querySelector('.overlay')?.remove();
 if(active.board&&step().config?.bar)step().config.adjust(0);
 active=null;all('.over').forEach(b=>b.classList.remove('over'));
}
function under(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot')}
document.addEventListener('pointermove',e=>{
 if(active?.id!==e.pointerId)return;
 if(active.board){preview(xy(active.board,e));return}
 if(!active.ghost){
  if(Math.hypot(active.x-e.clientX,active.y-e.clientY)<8)return;
  active.ghost=active.b.cloneNode(true);active.ghost.classList.add('ghost');document.body.append(active.ghost);
 }
 const g=active.ghost;g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';
 const target=under(e);all('.slot').forEach(el=>el.classList.toggle('over',target===el))
});
document.addEventListener('pointerup',e=>{
 if(active?.id!==e.pointerId)return;
 if(active.board){
  const board=active.board,cfg=step().config,p=xy(board,e);
  if(cfg.bar){cfg.adjust(cfg.bar.snap(p[1]));active=null;return}
  if(cfg.check?cfg.check(p):dist(p,cfg.to)<=(cfg.tol||29)){
   preview(cfg.to||p,true);active=null;pass()
  }else{preview(p);const prior=board.querySelector('.overlay');setTimeout(()=>prior?.remove(),520);active=null;fail()}
 }else{
  const b=active.b,target=under(e),j=target?Number(target.dataset.slot):active.ghost?-1:filled.indexOf(false);
  cancel();drop(b,j);
 }
});
for(const k of ['pointercancel','lostpointercapture'])document.addEventListener(k,cancel);
window.addEventListener('blur',cancel);window.addEventListener('resize',fit);
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.key==='Enter'&&locked){e.preventDefault();forward();return}
 if(step().type==='mult'&&step().key&&!locked&&(/^[0-9]$/.test(e.key)||['Enter','Backspace'].includes(e.key))){e.preventDefault();step().key(e.key==='Enter'?'确定':e.key==='Backspace'?'退格':e.key);return}
 if(step().type==='studio'&&!locked){
  const k=({'+':'＋','-':'－','*':'×','/':'÷',Backspace:'退格'})[e.key]||e.key;
  if(e.key==='Enter')$('#next').click();else if(/^[0-9＋－×÷()]$/.test(k)||k==='退格'){e.preventDefault();step().key(k)}return
 }
 if(step().type!=='num')return;
 if(/^[0-9]$/.test(e.key)||e.key==='Enter'||e.key==='Backspace'){
  e.preventDefault();typeKey(e.key==='Enter'?'确定':e.key==='Backspace'?'退格':e.key);
 }
});
$('#hint').onclick=()=>{if(!locked)tip(step().hint)};
$('#auto').onclick=()=>{auto=!auto;$('#auto').setAttribute('aria-pressed',String(auto));$('#auto').textContent=auto?'自动下一步':'手动下一步';clearTimeout(timer);if(auto&&locked&&idx<task.steps.length-1)forward()};
$('#again').onclick=()=>{idx=0;render()};$('#next').onclick=forward;
$('#swap').onclick=window.newExercise=next;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tip('按 F11 进入全屏。')}};
if(typeof multTabs==='function')multTabs(false);
begin(seat?.replay?.v??(seat?.startVariant??(topic.studio&&/^#v([0-9]|1[01])$/.test(location.hash)?Number(location.hash.slice(2)):0)));
$('#indep').onclick=()=>location.href='../exam.html#'+topic.key;
