// Decode once per page. Keep the classroom sound switch independent of music.
const clips=new Map(),activeSounds=new Set();
let fxBus,fxReady,fxEpoch=0;
function updateFxSwitch(){
 for(const b of all('#sound,#fxSwitch')){
  b.setAttribute('aria-pressed',sound);b.title=sound?'关闭音效':'开启音效'
 }
 $('#fxSwitch').textContent=sound?'音效开':'音效关';
 if(!sound)silenceFx();
 else if(phase==='playing')prepareFx()
}
function silenceFx(){
 fxEpoch++;
 for(const source of activeSounds)source.stop();
 activeSounds.clear()
}
function prepareFx(){
 if(!sound||!window.AudioContext)return;
 try{
  voice??=new AudioContext();
  if(voice.state==='suspended')voice.resume();
  if(fxReady)return;
  fxBus=voice.createDynamicsCompressor();
  fxBus.threshold.value=-11;fxBus.knee.value=5;fxBus.ratio.value=7;
  fxBus.attack.value=.003;fxBus.release.value=.14;fxBus.connect(voice.destination);
  fxReady=Promise.all(Object.entries(fxAssets).map(async ([key,data])=>{
   const buffer=await voice.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
   clips.set(key,buffer)
  })).catch(()=>{fxReady=null})
 }catch{fxReady=null}
}
function playFx(key,side,delay=0,rate=1){
 if(!sound||document.hidden)return;
 prepareFx();
 if(!fxReady)return;
 const epoch=fxEpoch,when=voice.currentTime+delay/1000;
 fxReady.then(()=>{
  if(!sound||epoch!==fxEpoch||document.hidden||!clips.has(key))return;
  const src=voice.createBufferSource(),level=voice.createGain();
  src.buffer=clips.get(key);src.playbackRate.value=rate;
  level.gain.value={launch:.35,hit:.84,block:.56,power:.26,shield:.36}[key];
  src.connect(level);
  const pan=voice.createStereoPanner?.();
  if(pan){pan.pan.value=side===0?-.3:.3;level.connect(pan);pan.connect(fxBus)}
  else level.connect(fxBus);
  activeSounds.add(src);
  src.onended=()=>{activeSounds.delete(src);src.disconnect();level.disconnect();pan?.disconnect()};
  src.start(Math.max(voice.currentTime,when))
 })
}
