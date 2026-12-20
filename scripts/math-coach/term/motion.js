const journeyPage=/* MOTION_PAGE */;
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
