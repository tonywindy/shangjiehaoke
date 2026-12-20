 pickTopic(onPick){
  const old=[...this.card.childNodes],wasIntro=this.layer.classList.contains('intro');
  const restore=()=>{this.card.replaceChildren(...old);this.layer.classList.toggle('intro',wasIntro)};
  const show=(b,pack)=>{
   const packs=[...new Set(topics.filter(t=>t.block===b).map(t=>t.pack))];
   const nav='<div class="browse">'+blocks.map((v,i)=>'<button class="'+(b===i?'active':'')+'" data-b="'+i+'">'+v+'</button>').join('')+'</div>';
   const items=pack?topics.filter(t=>t.pack===pack).map(t=>'<button data-key="'+t.key+'" class="'+(t===this.info?'primary':'')+'">'+t.title+'<small>'+(t.id?t.advanced?'进阶':'基础':'专项')+'</small></button>').join('')
    :packs.map(p=>'<button class="plain" data-pack="'+p+'">'+p+' ›</button>').join('');
   this.pop(title('选择题型')+nav+(pack?'<button class="plain back">‹ '+pack+' · 换专题</button>':'')+'<div class="topicList">'+items+'</div>');
   this.find('.close').onclick=()=>{if(old.length)restore();else this.hide()};
   this.card.querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>show(+el.dataset.b));
   this.card.querySelectorAll('[data-pack]').forEach(el=>el.onclick=()=>show(b,el.dataset.pack));
   if(pack)this.find('.back').onclick=()=>show(b);
   this.card.querySelectorAll('[data-key]').forEach(el=>el.onclick=()=>{const t=topicOf(el.dataset.key);restore();onPick(t)});
  };
  show(this.info.block);
 }
