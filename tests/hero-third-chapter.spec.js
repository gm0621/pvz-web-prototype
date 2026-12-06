const {test,expect}=require('@playwright/test');
async function openStage(page,completed,fixture='quiet'){
 await page.clock.install();await page.addInitScript(n=>{if(!localStorage.getItem('heroLegendProgress_v1'))localStorage.setItem('heroLegendProgress_v1',JSON.stringify({completed:n,coins:0}))},completed);
 await page.route('**/hero/engine.mjs?*',async route=>{const r=await route.fetch();let body=(await r.text()).replace('return {level,mission:','return window.chapterBattle={level,mission:');if(fixture==='quiet')body=body.replace('spawned:0,nextSpawn:6','spawned:0,nextSpawn:9999').replace('food:220','food:300');else body=body.replace('spawned:0,nextSpawn:6','spawned:STAGES[level-1].enemyCount,nextSpawn:0').replace('lane,x:.94,hp','lane,x:.17,hp');await route.fulfill({response:r,body})});await page.goto('/hero/');await page.locator('#startBtn').click();
}
test('chapter three continues a ten-stage save and automatically animates the story journey',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await openStage(page,10);await expect(page.locator('#storyTitle')).toHaveText('雨夜護鄉民');await expect(page.locator('#journeyIntro h3')).toContainText('廣宗 → 雨夜村道');const start=await page.locator('.journey-army').getAttribute('transform');await page.clock.runFor(1100);expect(await page.locator('.journey-army').getAttribute('transform')).not.toBe(start);await page.screenshot({path:info.outputPath('journey.png')});await page.locator('#journeyIntro button').click();await expect(page.locator('#journeyIntro')).toHaveAttribute('data-arrived','true');await page.locator('#novelQuiz').click();await expect(page.locator('#taskTitle')).toContainText('雨夜護鄉民');await page.locator('#taskChoices button').nth(0).click();await expect(page.locator('#storyTask')).toHaveAttribute('data-solved','true');await page.locator('#storySkip').click();await expect(page.locator('#missionObjective')).toContainText('護送 0／3');expect(errors).toEqual([]);
});
test('fog flags respond to clues, forgive wrong answers and pause with battle',async({page},info)=>{
 await openStage(page,11);await page.locator('#storySkip').click();await expect(page.locator('#missionQuickAction')).toHaveText('選真旗');await page.locator('#missionQuickAction').click();await expect(page.locator('#missionObjective')).toContainText('破陣 0／3');await page.locator('#missionChoices button').nth(1).click();await expect(page.locator('#missionMessage')).toContainText('猜錯不扣血');await page.locator('#missionChoices button').nth(0).click();await expect(page.locator('#missionObjective')).toContainText('破陣 1／3');await page.locator('#pauseBtn').click();await expect(page.locator('#missionChoices button').nth(2)).toBeDisabled();await page.locator('#pauseBtn').click();await page.locator('#missionChoices button').nth(2).click();await page.locator('#missionChoices button').nth(1).click();await expect(page.locator('#missionObjective')).toContainText('迷霧已散');expect(await page.locator('.mission-fog').evaluate(e=>e.style.opacity)).toBe('0');await page.screenshot({path:info.outputPath('flag-mission.png')});
});
for(const [level,key,name] of [[13,'guanyu','張寶'],[15,'zhangfei','張梁']])test(`chapter three ${name} has explicit tactics and a real duel with ${key}`,async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await openStage(page,level-1,'boss');await page.locator('#storySkip').click();await page.clock.runFor(100);await expect(page.locator('.boss-tactics-title')).toHaveText('⚑ 破敵要訣');await expect(page.locator('#bossDuelSteps')).toContainText('60%');await page.clock.runFor(400);await page.screenshot({path:info.outputPath('boss-tactics.png')});await page.locator('#bossIntroContinue').click();await page.locator(`[data-hero=${key}]`).click();await page.locator('.lane').nth(1).click();await page.locator('#skillIntroContinue').click();await page.clock.runFor(100);await expect(page.locator('#duelDialog')).not.toBeVisible();
 if(level===13){await page.locator('#missionDrawerButton').click();await page.locator('#missionChoices button').nth(0).click();await page.locator('#missionChoices button').nth(2).click();await page.locator('#missionDrawerClose').click()}
 await page.evaluate(()=>window.chapterBattle.enemies.find(e=>e.boss).hp=200);await page.clock.runFor(100);await expect(page.locator('#duelDialog')).toBeVisible();await expect(page.locator('#versusEnemyName')).toHaveText(name);await page.locator('#duelEnter').click();await page.clock.runFor(7200);await expect(page.locator('#duelEnemySprite')).toHaveAttribute('style',new RegExp(name==='張寶'?'zhang-bao':'zhang-liang'));await expect(page.locator('#duelOutcomeNote')).toContainText(name);await page.screenshot({path:info.outputPath('new-duel.png')});expect(errors).toEqual([]);
});
test('desktop arrow keys move the selected general and A/S switch auto/hold safely',async({page},info)=>{
 test.skip(info.project.name==='mobile','Desktop keyboard interaction');await openStage(page,10);await page.locator('#storySkip').click();await page.locator('[data-hero=guanyu]').click();await page.locator('.lane').nth(1).click();const u=page.locator('.ally[data-kind=guanyu]');await u.click();await page.keyboard.press('ArrowRight');await expect(u).toHaveAttribute('data-order','forward');await page.clock.runFor(1000);const forward=await u.evaluate(e=>parseFloat(e.style.left));expect(forward).toBeGreaterThan(10);await page.keyboard.press('ArrowLeft');await page.clock.runFor(300);expect(await u.evaluate(e=>parseFloat(e.style.left))).toBeLessThan(forward);await page.keyboard.press('ArrowUp');await expect(u).toHaveAttribute('data-lane','0');await page.clock.runFor(3100);await page.keyboard.press('ArrowDown');await expect(u).toHaveAttribute('data-lane','1');await page.keyboard.press('a');await expect(u).toHaveAttribute('data-order','auto');await page.keyboard.press('s');await expect(u).toHaveAttribute('data-order','hold');await page.locator('#pauseBtn').click();await page.keyboard.press('a');await expect(u).toHaveAttribute('data-order','hold');await page.locator('#pauseBtn').click();await page.locator('#battleSpeed').focus();await page.keyboard.press('ArrowDown');await expect(u).toHaveAttribute('data-lane','1');
});
test('Lei Lie axe uses windup, impact and recovery frames on the actual counter clock',async({page},info)=>{
 await page.goto('/hero/');await page.evaluate(async()=>{const e=await import('/hero/engine.mjs?v=yellow-flags-1'),v=await import('/hero/duel-view.mjs?v=yellow-flags-1'),b=e.createBattle(6);b.nextSpawn=Infinity;e.deploy(b,'guanyu',1);e.deploy(b,'zhangfei',2);b.enemies=[{id:90,lane:1,x:.17,hp:340,maxHp:340,boss:true,name:'雷烈'}];e.stepBattle(b,.1);e.skipDuelEntrance(b);window.axe={e,v,b};document.getElementById('duelDialog').showModal();v.renderDuel(b)});
 for(const [time,frame] of [[4.1,'0'],[4.45,'1'],[4.8,'2']]){await page.evaluate(t=>{const {b,e,v}=window.axe;while(b.duel.elapsed<t)e.stepBattle(b,.01);v.renderDuel(b)},time);await expect(page.locator('.team-enemy')).toHaveAttribute('data-frame',frame);if(frame==='1')await page.screenshot({path:info.outputPath('lei-lie-swing.png')})}
 await page.evaluate(()=>{window.axe.b.paused=true});const frozen=await page.locator('.team-enemy').getAttribute('style');await page.evaluate(()=>{const {b,e,v}=window.axe;e.stepBattle(b,.1);v.renderDuel(b)});expect(await page.locator('.team-enemy').getAttribute('style')).toBe(frozen);expect(await page.locator('.team-enemy').evaluate(e=>e.tagName)).toBe('DIV');
});
test('boss guard, two-lane warning and punish window remain visible and pause together',async({page},info)=>{
 await openStage(page,6,'boss');await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));await page.locator('#storySkip').click();await page.clock.runFor(100);await expect(page.locator('.boss-counter-tip')).toContainText('兩秒破綻');await page.locator('#bossIntroContinue').click();await page.evaluate(()=>window.chapterBattle.enemies.find(e=>e.boss).hp=140);await page.locator('[data-hero=liubei]').click();await page.locator('.lane').nth(1).click();await page.clock.runFor(100);await expect(page.locator('#bossHud')).toHaveAttribute('data-phase','casting');await expect(page.locator('.lane.danger')).toHaveCount(2);await page.locator('#pauseBtn').click();const at=await page.evaluate(()=>window.chapterBattle.enemies.find(e=>e.boss).castAt);await page.clock.runFor(2000);expect(await page.evaluate(()=>window.chapterBattle.time)).toBeLessThan(at);await page.locator('#pauseBtn').click();await page.clock.runFor(3800);await expect(page.locator('#bossHud')).toHaveAttribute('data-phase','exposed');await expect(page.locator('#bossHudState')).toContainText('破綻');await page.screenshot({path:info.outputPath('boss-punish-window.png')});
});
test('rain village escort starts automatically, follows nearby guards, and shows Zhang Bao before rain',async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await openStage(page,10);
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+200));
 const press=async(selector,options)=>info.project.use.hasTouch?page.locator(selector).tap(options):page.locator(selector).click(options);
 const travel=()=>page.evaluate(()=>window.chapterBattle.mission.travel);
 await press('#storySkip');
 await page.clock.runFor(400);
 await expect(page.locator('#civilianGroup')).toContainText('第 1 隊鄉民');
 const villagers=page.locator('#civilianGroup .villager-sprite');
 await expect(villagers).toBeVisible();
 await expect.poll(()=>villagers.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('#civilianGroup svg')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('villager-escort.png')});
 await expect(page.locator('#missionQuick')).toContainText('派友軍到鄉民身邊');
 await expect(page.locator('#missionQuickAction')).toHaveText('換路（可選）');
 expect(await travel()).toBe(0);
 await press('[data-hero=liubei]');
 await press('.lane[data-lane="1"]',{position:{x:40,y:24}});
 await press('#skillIntroContinue');
 await page.clock.runFor(4000);
 const stopped=await travel();
 expect(stopped).toBeGreaterThan(0);
 expect(stopped).toBeLessThan(.7);
 await expect(page.locator('#missionQuick')).toContainText('派友軍到鄉民身邊');
 await page.clock.runFor(400);
 expect(await travel()).toBe(stopped);
 await press('.ally[data-kind=liubei]');
 const lane=await page.locator('.lane[data-lane="1"]').boundingBox();
 await press('.lane[data-lane="1"]',{position:{x:Math.floor(lane.width*.49),y:24}});
 await page.clock.runFor(2000);
 expect(await travel()).toBeGreaterThan(stopped);
 await expect(page.locator('#missionQuick')).toContainText('跟著護衛走');
 await page.evaluate(()=>{const b=window.chapterBattle;b.mission.weatherTurn=1;b.mission.nextWeather=b.time+.1});
 await page.clock.runFor(300);
 await expect(page.locator('#bossCutin')).toBeVisible();
 await expect(page.locator('.boss-cutin-name')).toHaveText('張寶');
 await expect(page.locator('.boss-cutin-portrait')).toHaveAttribute('src',/portraits\/expressions\//);
 await expect.poll(()=>page.locator('.boss-cutin-portrait').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('.lane.danger')).toHaveCount(0);
 await expect(page.locator('.combat-effect.rain')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('zhang-bao-weather-cutin.png')});
 await press('#pauseBtn');
 await expect(page.locator('#pauseBtn')).toHaveAttribute('aria-pressed','true');
 const frozen=await page.locator('#bossCutin').getAttribute('style');
 await page.clock.runFor(2200);
 expect(await page.locator('#bossCutin').getAttribute('style')).toBe(frozen);
 await press('#resumeBtn');
 await expect(page.locator('#pauseBtn')).toHaveAttribute('aria-pressed','false');
 const weather=await page.evaluate(()=>window.chapterBattle.mission.weather);
 const tickUntil=async time=>{
  for(let i=0;i<16;i++){
   if(await page.evaluate(()=>window.chapterBattle.time)>=time)return;
   await page.clock.runFor(250);
  }
  throw new Error('Battle clock did not advance to the weather cue');
 };
 await tickUntil(weather.warningAt);
 await expect(page.locator('#bossCutin')).toBeHidden();
 await expect(page.locator('.lane[data-lane="1"]')).toHaveClass(/danger/);
 const beforeRain=await travel();
 await tickUntil(weather.at-.3);
 expect(await travel()).toBe(beforeRain);
 await expect(page.locator('.combat-effect.rain')).toHaveCount(0);
 await tickUntil(weather.at);
 await expect(page.locator('.combat-effect.rain')).toBeVisible();
 expect(errors).toEqual([]);
});

for(const level of [11,16])test(`stage ${level} escorts three illustrated groups and saves the victory`,async({page},info)=>{
 const press=(selector,options)=>info.project.use.hasTouch?page.locator(selector).tap(options):page.locator(selector).click(options);
 await openStage(page,level-1);
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+200));
 await press('#storySkip');
 await expect(page.locator('#civilianGroup .villager-sprite')).toBeVisible();
 // Keep this fixture focused on escort movement and saving. Other tests cover enemy waves and rain.
 await page.evaluate(()=>{const b=window.chapterBattle;b.bossSpawned=true;b.mission.nextWeather=Infinity});
 await page.locator('#battleSpeed').selectOption('2');
 await expect(page.locator('#result')).toBeHidden();
 for(const [index,lane,key] of [[0,1,'liubei'],[1,2,'guanyu'],[2,0,'zhangfei']]){
  const target=`.lane[data-lane="${lane}"]`;
  const width=(await page.locator(target).boundingBox()).width;
  const objective=page.locator('#missionQuick');
  await expect(objective).toContainText(`護送 ${index}／3`);
  const group=page.locator('#civilianGroup');
  if(level===11)await expect(group).toContainText(`第 ${index+1} 隊鄉民`);
  const box=await group.boundingBox(),missionBar=await objective.boundingBox();
  expect(box.y+box.height,`group ${index+1} should stay above the mission bar`).toBeLessThanOrEqual(missionBar.y);
  const guard=level===16&&index===2?'archer':key;
  await press(`[data-hero=${guard}]`);
  await press(target,{position:{x:40,y:24}});
  if(guard!=='archer')await press('#skillIntroContinue');
  if(level===11){
   await press(`.ally[data-kind=${key}]`);
   await press(target,{position:{x:Math.floor(width*.34),y:24}});
   await page.clock.runFor(4100);
   const mission=await page.evaluate(()=>window.chapterBattle.mission);
   expect(mission.travel).toBeGreaterThan(.45);
   expect(mission.rescued).toBe(index);
   await press(target,{position:{x:Math.floor(width*.68),y:24}});
  }
  await page.clock.runFor(level===11?4400:7600);
 }
 if(level===16){
  await expect(page.locator('#missionQuick')).toContainText('三人同時在場');
  await expect(page.locator('#result')).toBeHidden();
  await press('[data-hero=zhangfei]');
  await press('.lane[data-lane="0"]',{position:{x:44,y:24}});
  await press('#skillIntroContinue');
 }
 await page.clock.runFor(2200);
 await expect(page.locator('#civilianGroup')).toBeHidden();
 await expect(page.locator('#resultEarned')).toHaveText('+80');
 if(level===16)await expect(page.locator('#resultTitle')).toHaveText('風雨破黃巾');
 await press('#experienceSkip');
 await press('#resultNext');
 await press('#campVisitors');
 await expect(page.locator('#campTalkText')).toContainText(level===11?'營火':'熱粥');
 await page.reload();
 const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('heroLegendProgress_v1')));
 expect(save.completed).toBe(level);
 expect(save.coins).toBe(80);
 await press('#startBtn');
 await expect(page.locator('#storyTitle')).toHaveText(level===11?'迷霧尋陣眼':'帝都風變');
});
