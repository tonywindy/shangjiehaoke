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
