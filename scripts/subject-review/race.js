const scenes={mech:'机甲对决',fort:'城堡攻防',tug:'校园拔河',river:'龙舟竞渡',space:'星际冲刺'};
const prefKey='grade4.competition.'+book.id;
let saved={};
try{saved=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
let currentScene=Object.hasOwn(scenes,saved.scene)?saved.scene:book.id==='ethics'?'fort':'mech';
let selectedScene=currentScene;
let startHp=Number.isInteger(saved.hp)&&saved.hp>=50&&saved.hp<=300&&saved.hp%25===0?saved.hp:100;
let pickedHp=startHp;
function setHp(value){
 pickedHp=Math.min(300,Math.max(50,value));
 $('#initialHp').value=pickedHp;
 $('#hpDown').disabled=pickedHp===50;
 $('#hpUp').disabled=pickedHp===300;
 validate()
}
let volume=Number.isFinite(saved.volume)?Math.max(1,Math.min(100,saved.volume)):36;
let enabled=saved.enabled!==false;
let context,track,gain,decoded,offset=0,since=0,speed=1,ticket=0;
function savePrefs(){
 try{localStorage.setItem(prefKey,JSON.stringify({scene:currentScene,enabled,volume,hp:startHp,sound}))}catch{}
}
function updateMusicButtons(){
 for(const b of all('#musicSwitch,#music')){
  b.setAttribute('aria-pressed',enabled);
  b.title=enabled?'关闭背景音乐':'开启背景音乐'
 }
 $('#volume').value=enabled?volume:0;
 if(gain)gain.gain.setTargetAtTime(volume/100,context.currentTime,.025);
 savePrefs()
}
function toggleMusic(){
 enabled=!enabled;updateMusicButtons();
 if(enabled)resumeMusic();else pauseMusic()
}
function elapsed(){
 return (offset+(context.currentTime-since)*speed)%track.buffer.duration
}
function pauseMusic(){
 ticket++;
 if(track){offset=elapsed();track.stop();track.disconnect();track=null}
}
function resumeMusic(){
 if(!enabled||phase!=='playing'||settings.open||document.hidden||track)return;
 const request=++ticket;
 try{
  if(!context){
   context=new AudioContext();
   gain=context.createGain();gain.gain.value=volume/100;gain.connect(context.destination)
  }
  decoded??=context.decodeAudioData(Uint8Array.from(atob(soundtrack),c=>c.charCodeAt(0)).buffer);
  Promise.all([decoded,context.resume()]).then(([buffer])=>{
   if(request!==ticket)return;
   track=context.createBufferSource();track.buffer=buffer;track.loop=true;
   track.playbackRate.value=speed;track.connect(gain);
   since=context.currentTime;track.start(0,offset)
  }).catch(()=>{if(request===ticket)musicUnavailable()})
 }catch{musicUnavailable()}
}
function musicUnavailable(){
 decoded=null;enabled=false;updateMusicButtons();$('#music').title='点击重试播放音乐'
}
function previewScene(scene){
 selectedScene=scene;
 $('#hpControl').hidden=solo||scene==='river'||scene==='space';
 $('.stadium').dataset.course=scene;
 $('.titleBlock em').textContent=solo?'单人训练':({river:'龙舟赛',space:'星际赛',tug:'拔河赛',mech:'机甲战',fort:'攻防战'})[scene];
 for(const b of all('[data-scene]'))b.setAttribute('aria-pressed',b.dataset.scene===scene);
 validate()
}
function setupCompetition(){
 sound=saved.sound!==false;
 $('#hpDown').onclick=()=>setHp(pickedHp-25);
 $('#hpUp').onclick=()=>setHp(pickedHp+25);
 $('#fxSwitch').onclick=()=>$('#sound').click();
 updateFxSwitch();
 for(const el of [$('#arena'),$('.stadium')])el.prepend($('#battleTemplate').content.cloneNode(true));
 for(const el of [$('#arena'),$('.stadium')])el.prepend($('#raceTemplate').content.cloneNode(true));
 for(const b of all('[data-scene]'))b.onclick=()=>previewScene(b.dataset.scene);
 for(const b of all('#vs,#solo'))b.addEventListener('click',()=>previewScene(selectedScene));
 $('#music').onclick=$('#musicSwitch').onclick=toggleMusic;
 $('#volume').oninput=e=>{
  const value=Number(e.target.value);enabled=value>0;
  if(enabled)volume=value;
  updateMusicButtons()
 };
 window.addEventListener('pagehide',pauseMusic);
 window.addEventListener('pageshow',resumeMusic);
 updateMusicButtons()
}
const competition={
 onSound(){updateFxSwitch();savePrefs()},
 commit(){
  if(!solo)currentScene=selectedScene;
  review.race=!solo&&['river','space'].includes(currentScene);
  if(!solo&&!review.race)cfg.initialHp=startHp=pickedHp;
  review.strike=!solo&&battleRules[currentScene]?strike:null;
  review.modeName=scenes[currentScene];savePrefs()
 },
 rules(){
  if(battleRules[selectedScene])return battleRules[selectedScene].rules;
  return selectedScene==='tug'?'双方各有 '+pickedHp+' 点血量。答对扣对方 20，答错给对方加 10。归零或答完时比血量。':
   '答对前进 20 格，答错对方前进 10 格。先到 100 格获胜，答完比进度。'
 },
 onStart(){
  const arena=$('#arena');
  arena.dataset.course=currentScene;
  arena.classList.remove('sprint');
  silenceFx();prepareFx();
  resetBattle();
  if(!cfg.solo){
   $('#brandText').textContent=scenes[currentScene];
   for(const icon of all('.points i'))icon.textContent=review.race?'⚑':'♥';
   if(review.race)$('#notice').innerHTML='<span>答对　前进 <b>20</b></span><i></i><span>答错　对方前进 <b>10</b></span>';
  }
  offset=0;speed=review.strike?1.04:1;resumeMusic()
 },
 position(){
  const sprint=players.some(p=>review.race?p.hp>=80:p.hp<=(review.strike?25:20));
  $('#arena').classList.toggle('sprint',sprint);
  const target=review.strike?1.18:1.12;
  if(sprint&&speed<target){
   if(track){offset=elapsed();since=context.currentTime;track.playbackRate.value=target}
   speed=target
  }
  if(review.strike)return true;
  if(!review.race)return false;
  all('#arena .racer').forEach((r,i)=>r.style.setProperty('--distance',players[i].hp/100));
  return true
 },
 pauseMusic(){pauseMusic();if(phase!=='ending')silenceFx()},resumeMusic
};
