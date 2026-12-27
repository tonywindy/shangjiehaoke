// Each question belongs to exactly one lesson, even when several duel pools include it.
const mathBook=(()=>{
 const topics=[
  ['认识更大的数',['数级和计数单位',1,2,3,4,5],['数位与数字的值',11],['改写与近似数',9,10]],
  ['线与角',...[17,18,19,23].map(n=>[lineNames[n],n]),['垂直、平行与量角',20,24,29],...[26,27,28].map(n=>[angleNames[n],n])],
  ['整数乘法',['估算与应用',38],['计算器与规律',36,37]],
  ['我们生活的空间',['视线与影子',41,43],...[42,44,45].map(n=>[extraNames[n],n])],
  ['运算顺序与辨析',['先算哪一步',46],['小括号与中括号',47],['交换律与验算',48],['选对运算律',55]],
  ['图形的奥秘',[extraNames[59],59],[extraNames[60],60],['搭积木与翻滚',61,62,63],[extraNames[64],64]],
  ['数量关系',['总量与单价',65,67],['速度与行程',69,70,71,72,86]],
  ['数据的表示和分析',['分类与条形统计图',73,74,76],[extraNames[75],75],[extraNames[78],78]],
  ['生活中的编码',['编号与数量',13],['学号的秘密',15],['图书编号',16]],
  ['数图形的学问',[extraNames[56],56],['数线段与车票',57,58]],
  ['导航给的时间准吗',[extraNames[79],79],['分和秒的换算',80],[extraNames[81],81]]
 ];
 const units=topics.map(([title,...groups],i)=>({
  title,lessons:groups.map(([name,...ids],j)=>({
   title:name,number:j+1,questions:bank[i].filter(q=>ids.includes(q[0]))
  }))
 }));
 const items=units.flatMap(u=>u.lessons.flatMap(l=>l.questions));
 if(items.length!==bank.flat().length||new Set(items).size!==items.length)throw Error('数学题库分组有遗漏或重复');
 return {title:'数学',edition:'数学',units,stem:linePrompt,diagram:text=>linePictures.get(text)?.art,choice:pictureChoice}
})();
