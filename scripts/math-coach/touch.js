// The browser may suppress all click events during a multi-touch gesture.
// A pane owns exactly one finger until release. Other panes have independent owners.
function watchTouches(doc,resolve){
 const captures=new Map();
 function block(e){e.preventDefault();e.stopImmediatePropagation()}
 function release(e){
  const g=captures.get(e.pointerId);
  if(!g)return;
  captures.delete(e.pointerId);
  if(g.slot.active===g)g.slot.active=null;
 }
 doc.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  const slot=resolve(e.target);
  if(!slot)return;
  if(slot.active){block(e);return}
  const btn=e.target.closest('button,[data-move]');
  const g={slot,btn,manual:!!btn&&!btn.onpointerdown,x:e.clientX,y:e.clientY,doc};
  slot.active=g;captures.set(e.pointerId,g);
  if(g.manual){
   block(e);
   if(!btn.disabled)btn.setPointerCapture(e.pointerId);
  }
 },true);
 doc.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch')return;
  const g=captures.get(e.pointerId);
  if(!g){if(resolve(e.target))block(e);return}
  release(e);
  if(!g.manual)return;
  block(e);
  if(g.btn.isConnected&&!g.btn.disabled&&g.btn.contains(doc.elementFromPoint(e.clientX,e.clientY))){
   if(typeof g.btn.click==='function')g.btn.click();
   else g.btn.dispatchEvent(new doc.defaultView.MouseEvent('click',{bubbles:true,cancelable:true}));
  }
 },true);
 for(const type of ['pointercancel','lostpointercapture'])doc.addEventListener(type,e=>{
  if(e.pointerType==='touch')release(e);
 },true);
 doc.addEventListener('click',e=>{
  if(e.isTrusted&&e.detail>0&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)&&e.target.closest('button,[data-move]')&&resolve(e.target))block(e);
 },true);
 doc.defaultView.addEventListener('pagehide',()=>{for(const [id] of captures)release({pointerId:id})});
}
