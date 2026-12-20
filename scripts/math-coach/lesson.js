const seat=parent.seats[Number(window.frameElement.dataset.seat)];
seat.sourceDoc=document;
const subject=seat.info.group,topicIndex=seat.info.index;
function report(type,msg=''){
 const raw=subject===3?{...question}:nums.slice();
 const text=subject===3?introLine():raw.join([' + ',' − ',' × '][subject]);
 seat.receive(document,type,raw,text,msg);
}
parent.watchTouches(document,()=>seat);
sound=false;
if(subject!==0)level=topicIndex;
if(subject===1){$('#level').selectedIndex=level;nums=starters[level].slice()}
if(subject===2)nums=first[level].slice();
if(subject===3)question={...first[level]};
const saved=seat.replay;
if(saved){
 if(subject===3)question={...saved};else nums=saved.slice();
 if(subject===0)seenSums.add(sumKey(nums));
 if(subject===1)seenDifferences.add(nums.join(','));
 if(subject===2)decks[level]=shuffle(multiplicationDeck(level).filter(a=>times(a)!==times(nums)));
 if(subject===3){lawRounds.set(level,buildLawRound(level).filter(q=>expression(q)!==expression(question)))}
}
if(!saved&&seat.otherSame()){
 if(subject===3){question=generate(level,question.sign==='+'?'−':'+');count=2}
 else nums=generate();
}
window.newExercise=()=>{if(mode==='demo'){stop();mode='practice';navigate('practice')}next()};
navigate('practice');
