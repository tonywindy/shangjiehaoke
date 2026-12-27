const battleRules={
 mech:{
  rules:'连击扣血 15、20、25 点，最高 25 点，答错重置。归零即败，答完比血量。',
  notice:'<span>连击 <b>15 → 20 → 25</b></span><i></i><span>答错断连击</span>'
 },
 fort:{
  rules:'答对扣对方 25 点，连对两题获得一次护盾，不叠加。归零即败，答完比血量。',
  notice:'<span>攻城 <b>−25</b></span><i></i><span>连对 <b>2</b> 题获得护盾</span>'
 }
};
function resetBattle(){
 for(const el of all('#arena .battle .effect'))el.remove();
 for(const el of all('#arena .model'))el.getAnimations().forEach(a=>a.cancel());
 if(!review.strike)return;
 $('#notice').innerHTML=battleRules[currentScene].notice;
 for(const p of players)Object.assign(p,{chain:0,shield:false,shieldAt:0,brokenAt:0});
 showPower()
}
function showPower(){
 const critical=players.some(p=>p.hp<=25);
 $('#arena .versus').textContent=critical?'决胜时刻':'VS';
 all('#arena .fighter').forEach((el,i)=>{
  const p=players[i],fort=currentScene==='fort';
  el.classList.toggle('shielded',p.shield);
  el.classList.toggle('charged',fort?p.shield:p.chain>=2);
  const power=fort?(p.shield?'护盾就绪':p.chain%2?'护盾 1 / 2':'护盾 0 / 2'):
   (p.chain?p.chain+' 连击':'准备')+' · 下次 '+nextDamage(p);
  el.querySelector('.chain').textContent=power
 })
}
function strike(i,ok){
 const p=players[i],enemy=players[1-i],fort=currentScene==='fort';
 if(!ok){
  p.chain=0;showPower();
  return fort?'答错，连击中断':'答错，攻击回到 15'
 }
 const damage=fort?25:nextDamage(p);
 p.chain++;
 const now=performance.now();
 const blocked=enemy.shield&&now>=enemy.shieldAt;
 const simultaneous=touches.size?80:0;
 if(blocked){enemy.shield=false;enemy.brokenAt=now+simultaneous}
 const shieldUp=fort&&p.chain%2===0&&!p.shield&&now>=p.brokenAt;
 if(shieldUp){
  p.shield=true;
  // Do not let the order of two simultaneous releases decide whose shot is blocked.
  p.shieldAt=now+simultaneous
 }
 const hit=blocked?0:Math.min(enemy.hp,damage);
 enemy.hp-=hit;
 const powerUp=!fort&&p.chain<=2;
 resolveStrike(i,hit,blocked,shieldUp,powerUp);
 const result=blocked?'被对方护盾挡住':'命中 −'+hit;
 return (shieldUp?'获得护盾！':p.chain>1?p.chain+' 连击！':'答对！')+result
}
function nextDamage(p){return Math.min(25,15+5*p.chain)}
// Score immediately for simultaneous answers, then land the audiovisual hit together.
const flightTime=245;
function resolveStrike(i,hit,blocked,shieldUp,powerUp){
 const attacker=players[i],target=players[1-i];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const delay=reduced?0:flightTime;
 const targetIndex=1-i;
 const sides=all('#arena .fighter'),from=sides[i],to=sides[targetIndex];
 const fort=currentScene==='fort';
 const level=Math.min(attacker.chain,3);
 const ownEffect=shieldUp||powerUp;
 showPower();
 if(blocked&&!reduced)to.classList.add('shielded');
 if(shieldUp&&!reduced)from.classList.remove('shielded');
 playFx('launch',i,0,fort ? .84:1.04);
 playFx(blocked?'block':'hit',targetIndex,delay,blocked?1.04:fort ? .89:1.08-.06*level);
 if(ownEffect)playFx(shieldUp?'shield':'power',i,delay+145,shieldUp ? .91:level===1?1.16:1.34);
 function land(){
  if(players[targetIndex]!==target)return;
  paintHealth(targetIndex,-hit);
  if(blocked&&!target.shield)to.classList.remove('shielded');
  if(shieldUp&&attacker.shield)from.classList.add('shielded')
 }
 if(reduced){land();return}
 setTimeout(land,delay);
 const scene=$('#arena .battle'),dir=i?-1:1;
 const center=el=>el.offsetLeft+el.offsetWidth/2+el.parentNode.offsetLeft;
 const x=center(from)+dir*from.offsetWidth*.26;
 const y=from.parentNode.offsetTop+from.offsetHeight*(fort ? .62:.54);
 const end=center(to)-dir*to.offsetWidth*(blocked ? .36:.12);
 const dx=end-x,dy=fort?-from.offsetHeight*.42:0;
 const tint=blocked?'#7affff':fort?'#ff9435':i?'#ff6124':'#30bdff';
 function effect(kind,left,top,frames,wait,duration,label=''){
  const el=document.createElement('div');
  el.className='effect '+kind;
  el.style.cssText='left:'+left+'px;top:'+top+'px;color:'+tint;
  el.textContent=label;scene.append(el);
  const motion=el.animate(frames,{delay:wait,duration,fill:'backwards'});
  motion.onfinish=motion.oncancel=()=>el.remove();
  return el
 }
 const pulse=[{transform:'scale(.15)',opacity:0},{transform:'scale(1)',opacity:1,offset:.26},{transform:'scale(1.4)',opacity:0}];
 const launchColor=getComputedStyle(from).color;
 from.querySelector('.model').animate([{translate:'0'},{translate:(dir*-9)+'% 0',offset:.27},{translate:(dir*3)+'% 0',offset:.62},{translate:'0'}],{duration:320});
 effect('ring',x,y,pulse,0,195).style.color=launchColor;
 for(let k=5;k>=0;k--){
  const size=1-k*.14;
  const frames=Array.from({length:11},(_,step)=>{
   const t=step/10;
   return {transform:'translate('+dx*t+'px,'+4*dy*t*(1-t)+'px) scale('+size+')',opacity:step===0?0:size}
  });
  effect('shot',x,y,frames,k*11,delay).style.color=launchColor
 }
 effect('impact'+(blocked?' blocked':''),end,y,pulse,delay,350);
 effect('ring',end,y,pulse,delay,410);
 const radius=Math.min(scene.offsetHeight*.56,scene.offsetWidth*.13);
 for(let n=0;n<14;n++){
  const angle=n*360/14,dist=radius*(n%2 ? .64:1);
  const spark=effect('spark',end,y,[
   {transform:'rotate('+angle+'deg) translateX(0) scaleX(.2)',opacity:0},
   {transform:'rotate('+angle+'deg) translateX('+dist*.5+'px) scaleX(1)',opacity:1,offset:.28},
   {transform:'rotate('+angle+'deg) translateX('+dist+'px) scaleX(.1)',opacity:0}
  ],delay,310+n%4*46);
  if(n%2)spark.style.color=blocked?'white':'#ffda56'
 }
 const bump=blocked?3:10;
 to.querySelector('.model').animate([
  {translate:'0'},{translate:dir*bump+'% -3%',rotate:dir*6+'deg',filter:'brightness(2.3)',offset:.18},
  {translate:dir*-3+'% 0',offset:.38},{translate:dir*2+'% 0',offset:.65},{translate:'0',rotate:'0deg'}
 ],{duration:330,delay});
 if(!blocked){
  scene.animate([{translate:'0'},{translate:dir*6+'px -3px'},{translate:dir*-5+'px 2px'},{translate:dir*3+'px -1px'},{translate:'0'}],{duration:168,delay})
 }
 function badge(kind,side,label,wait){
  effect('callout '+kind,center(side),scene.offsetHeight*.3,[
   {transform:'scale(.45) rotate(-12deg)',opacity:0},
   {transform:'scale(1.16) rotate(-6deg)',opacity:1,offset:.17},
   {transform:'scale(1) rotate(-4deg)',opacity:1,offset:.74},
   {transform:'translateY(-42%) scale(1)',opacity:0}
  ],wait,620,label).style.color=''
 }
 if(blocked){
  badge('ward',to,'护盾抵挡',delay);
  effect('shieldWave',center(to),scene.offsetHeight*.49,pulse,delay,470)
 }
 if(ownEffect){
  const wait=delay+140;
  badge(shieldUp?'ward':'boost',from,shieldUp?'护盾生成':'升攻 ↑ '+nextDamage(attacker),wait);
  effect(shieldUp?'shieldWave':'aura',center(from),scene.offsetHeight*.53,pulse,delay,550);
  from.querySelector('.chain').animate([{scale:1},{scale:1.23,filter:'brightness(1.7)'},{scale:1}],{duration:480,delay:wait});
  for(let k=-3;k<=3;k++){
   effect('ray',center(from)+k*from.offsetWidth*.09,scene.offsetHeight*.76,[
    {transform:'translateY(0) scaleY(.2)',opacity:0},{opacity:.98,offset:.3},
    {transform:'translateY(-220%) scaleY(1.6)',opacity:0}
   ],wait+Math.abs(k)*28,384).style.color=shieldUp?'#87ffff':'#ffef54'
  }
 }
}
