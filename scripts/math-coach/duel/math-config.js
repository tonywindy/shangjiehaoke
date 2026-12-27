const review={renderChoice,describe:linePrompt,addArt:addLineArt,title:'数学拔河赛',historyKey:'grade4.quick.v1',defaultPool:12,
 guest:true,expandErrors:true,...competition,
 onConfigure(){showSelection();setHp(startHp);previewScene(currentScene)}
};
const names=['数位与计数','认识更大的数','线与角','整数乘法','我们生活的空间','运算顺序与辨析','图形的奥秘','数量关系','数据的表示和分析','生活中的编码','数图形的学问','导航给的时间准吗','全册综合'];
const pools=[bank[0].filter(([id])=>[1,2,3,4,5,11].includes(id)),...bank,bank.flat()];
names[100]='线与距离 · 混合';pools[100]=lineChoiceBank;
for(const id of lineChoiceIds){names[id]=lineNames[id];pools[id]=lineChoiceBank.filter(q=>q[0]===id)}
names[101]='认识角 · 混合';pools[101]=angleChoiceBank;
for(const id of angleChoiceIds){names[id]=angleNames[id];pools[id]=angleChoiceBank.filter(q=>q[0]===id)}
for(const [id,title] of Object.entries(extraNames)){
 names[id]=title;pools[id]=bank.flat().filter(q=>q[0]===Number(id))
}
const orderNames={46:'先算哪一步',47:'小括号与中括号',48:'交换律与验算',55:'选对运算律'};
for(const [id,title] of Object.entries(orderNames)){
 names[id]=title;pools[id]=pools[5].filter(q=>q[0]===Number(id))
}
const lessonIds=[46,47,48,55];
// Keep the published pool numbers so links from every lesson still select the same content.
const topicsByUnit=[[0],[100,...lineChoiceIds,101,...angleChoiceIds],[],[42,44,45],lessonIds,[59,60,64],[],[75,78],[],[56],[79,81]];
const units=topicsByUnit.map((topics,i)=>({
 id:i+1,title:names[i+1],
 lessons:topics.map((id,j)=>({id,title:names[id],number:j+1}))
}));
function drawQuestions(id,n){
 const pool=pools[id];
 const groups=id===101?angleChoiceIds.map(id=>pools[id]):id===100?lineChoiceIds.map(id=>pools[id]):id===5?lessonIds.map(id=>pools[id]):bank;
 const decks=shuffle(groups.filter(a=>a.length).map(shuffle)),hand=[5,12,100,101].includes(id)?[]:shuffle(pool).slice(0,n);
 if(!hand.length)while(hand.length<n){for(const deck of decks)if(deck.length&&hand.length<n)hand.push(deck.pop())}
 return hand
}
function renderPrompt(panel,prompt,q){
 prompt.textContent=q[0]===55?q[1].replace('，用了哪条运算律？','\n用了哪条运算律？').replaceAll(' ',' '):q[1];
 const art=linePictures.get(q[1])?.art;
 if(art){panel.classList.add('hasDiagram');prompt.textContent=linePrompt(q[1]);prompt.insertAdjacentHTML('beforeend',art)}
}
function renderChoice(text,q,choice){
  const visual=pictureChoice(q[1],choice);
  if(visual){text.className='pictureOption';text.innerHTML=visual}
}
