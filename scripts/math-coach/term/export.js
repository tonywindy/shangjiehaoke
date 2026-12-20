function downloadClass(rows,scope){
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
 link.download='全班掌握表_'+classNameOf(currentClass)+'_'+scope+'_'+new Date().toLocaleDateString('sv-SE')+'.csv';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
}
$('#csvClass').onclick=()=>{
 const rows=[['班号','学号','已掌握项数',...columns.map(c=>c.text),'未掌握的'+(bundle?'题型':block===-1?'板块':'专题')]];
 for(const s of students)rows.push([currentClass,s.n,s.sum,...columns.map(c=>c.key?states[s.cells[c.items[0]]][0]:completedIn(s,c.items)+' / '+c.items.length+' 项'),columns.filter(c=>completedIn(s,c.items)<c.items.length).map(c=>c.text).join('、')]);
 rows.push([classNameOf(currentClass),'全部掌握人数',students.filter(s=>s.sum===displayTopics.length).length,...columns.map(c=>students.filter(s=>completedIn(s,c.items)===c.items.length).length),'']);
 downloadClass(rows,selectedTopic?topicOf(selectedTopic).title:bundle||blocks[block]||'分类总览');
};
$('#exportAll').onclick=()=>{
 const rows=[['班号','学号','板块','专题','题型','状态','累计完成次数','错题数','独立过关记录','独立提交','独立正确','老师确认时间']];
 for(const t of topics)for(const s of students){
  const d=records[s.id]?.topics[t.key];
  rows.push([currentClass,s.n,blocks[t.block],t.pack,t.title,states[s.cells[idxOf(t)]][0],d?.completed||0,Object.keys(d?.wrong||{}).length,evidence(d),d?.gate?.count||0,d?.gate?.passed||0,d?.mastered?date(d.mastered):''])
 }
 downloadClass(rows,'分项明细');
};
