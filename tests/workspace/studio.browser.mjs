import { strict as assert } from 'node:assert';

// Production assets, disposable browser storage, synthetic grade-four roster.
export async function studioTest({ browser, base, watch, ready, visit }) {
  const page = await browser.newPage({ viewport:{width:1366,height:768} });
  watch(page);
  await page.route('**/api/workspace/sync/status',route=>route.fulfill({json:{enabled:false}}));
  page.on('dialog', d => d.accept());
  const records = store => page.evaluate(async name => {
    const {db} = await window.TeacherClassManager.ready;
    const req = db.transaction(name).objectStore(name).getAll();
    return new Promise(resolve=>{req.onsuccess=()=>resolve(req.result)});
  }, store);
  const click = selector => page.click(selector);
  const shortcut = async action => {
    const edit=await page.locator('#changeMode').isVisible();
    await click(edit?'#changeMode':'.pocket-add');
    await click('[data-quick="'+action+'"]');
  };
  const checkWidth = async () => {
    const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.equal(extra,0,'horizontal overflow on '+page.url());
  };
  await page.goto(base+'class?onboarding=students');
  await page.fill('input[name=className]','模拟班');
  await page.fill('textarea[name=studentPaste]',Array.from({length:42},(_,i)=>(i+1)+'\t同学'+String(i+1).padStart(2,'0')).join('\n'));
  await page.getByText('排好座位，进入教室',{exact:true}).click();
  await page.waitForSelector('#addLessons');
  assert.equal(await page.locator('.seat[data-i]').count(),42);
  await click('#addLessons');
  await ready(page,'v07/');
  await click('#autoFillSeats');
  await page.waitForFunction(()=>document.body.innerText.includes('已自动安排'));
  await click('#applyGrade4Checklist');
  await page.waitForFunction(()=>document.body.innerText.includes('35 个知识点'));
  await click('#importKps');
  await page.waitForFunction(()=>document.body.innerText.includes('已导入 35 个知识点'));
  await page.getByText('返回教室 →',{exact:true}).click();
  await ready(page,'class');
  await page.evaluate(()=>{window.savedSide=document.querySelector('aside.side,aside.sidebar')});
  assert.equal(await page.innerText('#ovBlind'),'0');
  await click('.room-more summary');
  const [printout]=await Promise.all([page.waitForEvent('popup'),click('#exportClassSeatMap')]);
  await printout.waitForSelector('.seat');
  assert.equal(await printout.locator('.seat').count(),42);
  await printout.close();
  await click('#focusRoom');
  await page.waitForSelector('.classroom.immersive');
  await click('#focusRoom');
  await page.waitForSelector('.classroom:not(.immersive)');
  const uniform = async i => page.locator('#seatMap .seat[data-i="'+i+'"] .pupil').evaluate(el=>el.outerHTML);
  const originalUniform=await uniform(41);
  assert.ok(originalUniform.includes('#uniform-chair-back'));
  assert.equal(await page.locator('#uniform-coat').count(),1);
  await click('#flipRoom');
  await page.waitForFunction(()=>document.querySelector('#seatMap .seat').dataset.i==='36');
  assert.ok((await uniform(41)).includes('#uniform-face'));
  await click('#flipRoom');
  await page.waitForFunction(()=>document.querySelector('#seatMap .seat').dataset.i==='0');
  assert.equal(await uniform(41),originalUniform);
  const seats=()=>page.evaluate(()=>[...document.querySelectorAll('#seatMap .seat[data-i]')].map(b=>{
    const r=b.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
    const target=document.elementFromPoint(x,y);
    if(target?.closest('.seat')!==b)throw new Error('Seat '+b.dataset.i+' blocked by '+target?.tagName+'#'+target?.id+'.'+target?.className);
    return [b.dataset.i,x,y,
      r.bottom<=innerHeight&&r.top>=0&&r.right<=innerWidth&&r.left>=0];
  }));
  for(const [width,height] of [[1366,768],[360,740],[390,844]]){
    await page.setViewportSize({width,height});
    const before=await seats();
    assert.equal(before.length,42);
    assert.equal(await page.locator('#seatMap .pupil:visible').count(),42);
    assert.ok(await page.locator('#seatMap .nm').evaluateAll(names=>names.every(n=>n.scrollWidth<=n.clientWidth)),
      'simulated names fit at '+width);
    assert.ok(before.every(s=>s[3]),'all seats must fit in the viewport');
    if(width===360){
      // The closed profile drawer changes its slide direction at the phone breakpoint.
      await page.evaluate(async()=>{
        const sheet=document.querySelector('#sheet');
        for(let frame=0;frame<18;frame++){
          await new Promise(requestAnimationFrame);
          const style=getComputedStyle(sheet);
          if(style.visibility!=='hidden'||style.pointerEvents!=='none')throw Error('Closed drawer across seats');
        }
      });
    }
    for(const mode of ['praise','mark','homework','arrange','support','daily']){
      if(width>720)await click('[data-tool="'+mode+'"]');
      else if(mode==='daily')await click('#supportBar [data-return]');
      else await shortcut(mode);
      assert.equal(await page.getAttribute('.atelier','data-mode'),mode);
      await checkWidth();
      assert.deepEqual(await seats(),before,mode+' at '+width);
    }
    console.log('PASS 42 seats · 6 modes · 0px drift',width,height);
  }
  await click('#markBtn');
  await click('#pickLesson');
  assert.equal(await page.locator('#lessonOptions button').count(),35);
  const second=page.locator('#lessonOptions button').nth(1);
  const label=await second.innerText();
  await page.fill('#lessonSearch',label);
  await page.locator('#lessonOptions button').first().click();
  assert.ok((await page.innerText('#mkKp')).includes(label));
  assert.ok(await page.isDisabled('#mkDone'));
  await click('#mkAll');
  assert.equal(await page.innerText('#mkCnt'),'已选 42 人');
  await click('#mkAll');
  const first='.seat[data-i="0"]', last='.seat[data-i="41"]';
  await click(last);
  await click(first);
  await click('#mkCnt');
  assert.equal(await page.locator('#selectionList button').count(),2);
  await click('[data-remove-hit="0"]');
  await click('#closeSelection');
  await page.selectOption('#pocketView','large');
  await page.fill('#q','同学42');
  assert.equal(await page.locator('#seatMap .seat:visible').count(),1);
  assert.equal(await page.getAttribute(last,'aria-pressed'),'true');
  await page.fill('#q','');
  await page.selectOption('#pocketView','map');
  assert.equal(await page.innerText('#mkCnt'),'已选 1 人');
  const saveBox=await page.locator('#mkDone').boundingBox();
  assert.ok(saveBox.y>690&&saveBox.y+saveBox.height<=844&&saveBox.height>=44);
  await click('#mkDone');
  await page.waitForSelector('#undoClass');
  assert.equal(await page.locator('.atelier[data-mode=daily] #seatMap .record-mode').count(),0);
  assert.equal(await page.getAttribute(last,'data-tone'),'n');
  assert.equal(await uniform(41),originalUniform);
  assert.equal((await records('judgements')).length,1);
  assert.equal((await records('judgements'))[0].status,'needs_support');
  await shortcut('support');
  await click(last);
  await page.waitForSelector('.support-link');
  assert.equal(await page.locator('#shAv .pupil use[href="#uniform-face"]').count(),1);
  await click('#shX');
  await click('#supportBar [data-return]');
  await click('#undoClass');
  await page.waitForSelector('#undoClass',{state:'hidden'});
  assert.equal((await records('judgements')).length,0);
  await click('[data-tool="praise"]');
  await click(first);await click(last);
  await click('#sendPraise');
  await page.waitForSelector('#undoClass');
  assert.equal((await records('notes'))[0].studentIds.length,2);
  await click('#undoClass');
  await page.waitForSelector('#undoClass',{state:'hidden'});
  assert.equal((await records('notes')).length,0);
  await shortcut('arrange');
  await click(first);await click(last);
  await click('#saveSeats');
  await page.waitForSelector('.atelier[data-mode="daily"]');
  await page.reload();await ready(page,'class');
  await page.evaluate(()=>{window.savedSide=document.querySelector('aside.side')});
  assert.equal(await page.getAttribute(last,'data-key'),'0:0:0');
  assert.equal(await uniform(41),originalUniform,'appearance follows student after swapping and reload');
  await click('#openHomework');await click(last);await click(first);await click(first);
  await click('#hwSave');
  await page.waitForSelector('.atelier[data-mode="daily"]');
  const outcomes=(await records('homeworkEntries')).map(e=>e.outcome);
  assert.deepEqual(['completed','partial','incomplete'].map(k=>outcomes.filter(o=>o===k).length),[40,1,1]);
  assert.equal((await records('followupTasks'))[0].studentIds.length,2);
  await click('#openHomeworkHistory');
  await page.waitForSelector('[data-homework-entry-complete]');
  await click('[data-homework-entry-complete]');
  await page.waitForFunction(()=>document.querySelectorAll('[data-homework-entry-complete]').length===1);
  await click('#closeHomeworkHistory');
  await page.fill('#ci','班级草稿');
  await shortcut('note');
  await ready(page,'today');
  await page.waitForFunction(()=>document.activeElement.id==='inp');
  const note='@同学01今天进步很大，@不在名单';
  await page.fill('#inp',note);
  await shortcut('task');
  await ready(page,'tasks');
  await page.waitForFunction(()=>document.activeElement.id==='qi');
  await page.fill('#qi','明天 15:40 找@同学02订正');
  await visit(page,'class');
  assert.equal(await page.inputValue('#ci'),'班级草稿');
  await visit(page,'today');
  assert.equal(await page.inputValue('#inp'),note);
  await click('#saveNoteBtn');
  await page.waitForFunction(()=>!document.querySelector('#inp').value);
  const saved=(await records('notes'))[0];
  assert.equal(saved.body,note.slice(1));
  assert.deepEqual(saved.studentNames,['同学01']);
  await visit(page,'tasks');await checkWidth();
  await page.press('#qi','Enter');
  await page.waitForFunction(()=>!document.querySelector('#qi').value);
  await click('[data-v="今天"]');
  assert.equal(await page.innerText('#tt'),'1');
  assert.equal(await page.locator('.persist-task').count(),1);
  await visit(page,'v07/');await checkWidth();
  const cell=page.locator('[data-cycle-status]').first();
  await cell.click();
  await page.waitForSelector('#detailContent');
  assert.equal((await records('judgements')).length,0);
  await click('#closeDetail');
  await page.selectOption('#entryMode','mastered');
  await cell.click();await page.waitForSelector('#undoEntry');
  assert.equal((await records('judgements')).length,1);
  await click('#undoEntry');await page.waitForSelector('#undoEntry',{state:'hidden'});
  assert.equal((await records('judgements')).length,0);
  await page.close();
  console.log('PASS classroom writes, undo, seats, homework, follow-up, drafts, task counts and matrix safety');
}
