const review={
 title:book.short+'拔河赛',historyKey:'grade4.'+book.id+'.v1',defaultPool:1,
 guest:true,expandErrors:true,...competition,
 onConfigure(){showSelection();setHp(startHp);previewScene(currentScene)},
 describe:text=>lessonLabels.get(text)+' · '+text
};
const lessonLabels=new Map();
const names=['全册综合'],pools=[[]],units=[];
for(const unit of book.units){
 const unitId=pools.length, questions=unit.lessons.flatMap(l=>l.questions);
 units.push({id:unitId,title:unit.title,lessons:unit.lessons});
 names.push(unit.title+' · 单元综合');
 pools.push(questions);pools[0].push(...questions);
 for(const lesson of unit.lessons){
  lesson.id=pools.length;
  for(const q of lesson.questions)lessonLabels.set(q[1],lesson.title);
  names.push(lesson.title);pools.push(lesson.questions);
 }
}

// Draw across lessons before revisiting one, including in a short round.
function drawQuestions(id,n){
 const decks=new Map(),hand=[];
 for(const q of pools[id]){
  if(!decks.has(q[0]))decks.set(q[0],[]);
  decks.get(q[0]).push(q)
 }
 const groups=[...decks.values()].map(shuffle);
 while(hand.length<n){
  for(const group of shuffle(groups)){
   if(group.length)hand.push(group.pop());
   if(hand.length===n)break
  }
 }
 return hand
}
function renderPrompt(panel,prompt,q){prompt.textContent=q[1]}
