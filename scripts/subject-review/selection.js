function scopeButton(parent,id,label,number){
 const b=document.createElement('button');
 b.type='button';b.dataset.pool=id;
 if(number){
  const num=document.createElement('small');num.textContent=number;b.append(num)
 }
 b.append(label);
 b.onclick=()=>{
  $('#pool').value=id;limits();showSelection();
  parent.querySelector('[data-pool="'+id+'"]')?.focus({preventScroll:true})
 };
 parent.append(b)
}
const allPool=book.id==='math'?12:0;
function showSelection(){
 const id=Number($('#pool').value);
 const active=units.find(u=>u.id===id||u.lessons.some(l=>l.id===id));
 const lessons=$('#lessons');
 lessons.replaceChildren();
 if(active){
  if(active.lessons.length)scopeButton(lessons,active.id,'单元综合','★');
  for(const l of active.lessons)scopeButton(lessons,l.id,l.title,String(l.number).padStart(2,'0'))
 }else if(book.id!=='math'){
  for(const u of units)scopeButton(lessons,u.id,u.title,u.lessons.length+' 课')
 }
 for(const b of all('#units button'))b.setAttribute('aria-pressed',Number(b.dataset.pool)===(active?.id??allPool));
 for(const b of all('#lessons button'))b.setAttribute('aria-pressed',Number(b.dataset.pool)===id);
 $('#chosen').textContent='已选　'+names[id]+'　·　题库 '+pools[id].length+' 题';
}
function setupPools(){
 setupCompetition();
 names.forEach((name,i)=>$('#pool').add(new Option(name,i)));
 units.forEach((u,i)=>scopeButton($('#units'),u.id,u.title,book.id==='math'?null:'第'+'一二三四'[i]+'单元'));
 scopeButton($('#units'),allPool,'全册综合',book.id==='math'?null:'全部单元');
 $('#students').onclick=()=>{
  const el=$('#enroll');el.hidden=!el.hidden;
  $('#students').setAttribute('aria-expanded',!el.hidden);
  $('#students').textContent=el.hidden?'学号（选填）':'取消填写';
  if(el.hidden){$('#left').value=$('#right').value=$('#room').value='';validate()}
  else $('#start').scrollIntoView({block:'nearest'})
 };
 if(book.id==='math')return;
 for(const a of all('a.back')){
  a.href='#';a.onclick=e=>{e.preventDefault();if(result.open)result.close();configure()}
 }
}
