const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seat=standalone?null:parent.seats[Number(window.frameElement.dataset.seat)],topic=standalone||seat.info;
if(seat){seat.sourceDoc=document;document.body.classList.add('dual');parent.watchTouches(document,()=>seat)}
document.body.classList.add('b'+topic.block);
$('#pack').textContent=topic.pack;$('#title').textContent=topic.title;
$('#catalog').href=$('.home').href='../review.html#'+topic.key;
$('#paired').href='../coach.html#'+topic.key;$('#classLink').href='../coach.html#class-'+topic.key;
const gen={},define=(id,fn,n=4)=>gen[id]={fn,n},seq=(text,...steps)=>({text,steps:steps.flat()}),cycle=(a,i)=>a[i%a.length];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),sum=a=>a.reduce((v,x)=>v+x,0),pad=(n,l=2)=>String(n).padStart(l,'0');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const P='#235de5',G='#087e6e',R='#df5914',I='#182f57',M='#577299',L='#e9f2ff',Y='#ffefba',V='#7945cb',T='#d7f6ed';
const div=(c,s,style='')=>'<div class="'+c+'" style="'+style+'">'+s+'</div>',big=s=>div('big',s),eq=s=>div('eq',s),mini=s=>div('mini',s),note=s=>div('note',s),stack=(...s)=>div('stack',s.join('')),flow=(...s)=>div('flow',s.join('')),card=s=>div('card',s),box=s=>div('slab',s);
const hi=t=>'<em>'+t+'</em>',hot=t=>'<mark>'+t+'</mark>',gap=hi('□');
const digits=(n,mark=-1)=>div('digits',[...String(n)].map((d,j)=>'<b style="'+(mark===j?'background:'+Y+';color:'+R:'')+'">'+d+'</b>').join(''));
const table=(rows,compact=false)=>'<table class="gridTable '+(compact?'compact':'')+'">'+rows.map((r,i)=>'<tr>'+r.map((c,j)=>{const tag=i&&j?'td':'th';return '<'+tag+'>'+c+'</'+tag+'>'}).join('')+'</tr>').join('')+'</table>';
const tag=(name,attrs,content='')=>'<'+name+' '+attrs+'>'+content+'</'+name+'>';
const svg=(s,w=800,h=310)=>tag('svg','viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid meet"',s);
const ln=(x,y,a,b,c=I,w=4,attrs='')=>tag('line','x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+attrs);
const dot=(x,y,r=8,c=I,attrs='')=>tag('circle','cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+attrs);
const rect=(x,y,w,h,c=L,r=10,attrs='')=>tag('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+attrs);
const txt=(x,y,t,size=27,c=I,attrs='')=>tag('text','x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" '+attrs,esc(t));
const line=(d,c=I,w=4,fill='none',attrs='')=>tag('path','d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round" stroke-linecap="round" '+attrs);
const dash='stroke-dasharray="9 9"', edge='stroke="white" stroke-width="3"',stroke=c=>'stroke="'+c+'" stroke-width="2"';
const group=(s,attrs)=>tag('g',attrs,s),zone=(val,s)=>group(s,'data-hit="'+esc(val)+'"'),hitBtn=(val,label,cls='chunk')=>'<button class="'+cls+'" data-hit="'+esc(val)+'">'+label+'</button>';
const arr=(x,y,u,v,c=P,w=5)=>{let a=Math.atan2(v-y,u-x);return ln(x,y,u,v,c,w)+[-.55,.55].map(k=>ln(u,v,u-17*Math.cos(a+k),v-17*Math.sin(a+k),c,w)).join('')};
const pill=(x,y,s,c=P,bg=L,w=128)=>rect(x-w/2,y-24,w,48,bg,13)+txt(x,y,s,25,c);
const choose=(q,view,ans,opts,hint,ok)=>({type:'choice',q,view,ans:String(ans),opts:[...new Set([ans,...opts].map(String))],hint,ok});
const num=(q,view,ans,unit='',hint='',ok)=>({type:'num',q,view,ans:String(ans),unit,hint,ok});
const hit=(q,view,ans,hint,ok)=>({type:'hit',q,view,ans:String(ans),hint,ok});
const fill=(q,view,pattern,extra=[],hint='',ok)=>({type:'fill',q,view,pattern,ans:[...pattern.matchAll(/\{([^{}]+)\}/g)].map(m=>m[1]),extra:extra.map(String),hint,ok});
const draw=(q,view,config,hint,ok)=>({type:'draw',q,view,config,hint,ok});
const fillEq=(q,view,items,hint='',extra=[])=>fill(q,view,items.map(x=>'{'+x+'}').join(''),extra,hint);
const ops=['＋','－','×','÷'];
const op=(q,view,s,hint)=>choose(q,view,s,ops,hint);
const pathStep=(q,view,from,to,hint,opts={})=>draw(q,view,{from,to,...opts},hint);
const pointStep=(q,view,to,hint,opts={})=>draw(q,view,{to,...opts},hint);
const nudge=(q,view,n,unit,hint)=>num(q,view,n,unit,hint);
const frame=(text,sub)=>stack(note(text),sub);
function flag(view,labels){return stack(view,div('picks',labels.map(a=>hitBtn(a,a)).join('')))}
function calcView(a,s,b,answer=gap){return eq(a+' '+s+' '+b+' ＝ '+answer)}
function choicesFrom(label,view,values,idx,hint){return choose(label,view,values[idx],values,hint)}
function metric(label,n,c=P){return card('<span class="sub">'+label+'</span>'+div('eq',n,'color:'+c))}
function ticks(x,y,count,unit,gap,txtEvery=1,c=I){
 return ln(x,y,x+gap*count,y,c,3)+many(count+1,i=>ln(x+i*gap,y,x+i*gap,y-((i%txtEvery)?9:17),c,2)+(i%txtEvery?'':txt(x+i*gap,y+23,i*unit,21,c))).join('')
}
