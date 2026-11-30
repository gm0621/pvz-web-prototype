const {test,expect}=require('@playwright/test');
const saveKey='heroLegendProgress_v1';
const stages=[
 {name:'涪城新訊',route:'成都',leader:'費禕',guest:'費禕',kind:'restoration',year:246,outcome:'費禕繼續照料各營'},
 {name:'洮西接應',route:'沔陽 → 洮西',leader:'姜維',guest:'姜維',opponent:'郭淮',marker:true,kind:'dispatch',year:247,outcome:'姜維把投向蜀漢的部眾帶回安置'},
 {name:'陰平迎將',route:'陰平 → 沔陽',leader:'夏侯霸',guest:'夏侯霸',kind:'supply',year:249,outcome:'蜀漢派人迎接夏侯霸'},
 {name:'漢壽新訊',route:'漢壽',leader:'費禕',guest:'姜維',opponent:'郭循',kind:'dispatch',year:253,outcome:'費禕在漢壽遇害'},
 {name:'南安糧盡',route:'沔陽 → 南安',leader:'姜維',guest:'姜維',opponent:'陳泰',kind:'withdraw',year:253,outcome:'南安仍在魏國手中'},
 {name:'洮西收兵',route:'洮西 → 狄道 → 鍾題',leader:'姜維',guest:'夏侯霸',opponent:'王經',kind:'withdraw',year:255,outcome:'姜維退駐鍾題'}
];

test('stage 112 continues through Jiang Wei’s northern campaigns and keeps campaign saves on touch screens',async({page})=>{
 test.setTimeout(300000);
 const {expressionPortrait}=await import('../hero/portrait-expressions.mjs');
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(key=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:112,coins:150,weapons:{guanyu:2},inventory:{grain:2},
   skillSeen:['liubei','guanyu','zhangfei'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
  }));
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,value){
   if(name===key&&window.blockSave)throw Error('test quota');
   return write.call(this,name,value);
  };
  Element.prototype.requestFullscreen=undefined;
 },saveKey);
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.chapterBattle={level,mission:')});
 });
 await page.clock.install();
 const tap=selector=>page.locator(selector).tap();
 const advance=ms=>page.clock.runFor(ms);
 const snapshot=()=>page.evaluate(()=>({time:window.chapterBattle.time,mission:window.chapterBattle.mission}));
 const readSave=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 async function controlledBattle(){
  await tap('#storySkip');
  await expect(page.locator('#battle')).toBeVisible({timeout:25000});
  await expect(page.locator('#battleTitle')).toContainText('蜀漢軍');
  expect(await page.evaluate(()=>window.chapterBattle.weapons.guanyu)).toBe(2);
  await page.locator('#battleSpeed').selectOption('2');
  // Only enemy waves and starting food are sandboxed. Mission and save paths run through UI.
  await page.evaluate(()=>{
   const battle=window.chapterBattle;
   battle.bossSpawned=true;
   battle.nextSpawn=Infinity;
   battle.food=300;
  });
  for(const [lane,key] of ['liubei','guanyu','zhangfei'].entries()){
   await tap(`#cards [data-hero=${key}]`);
   await page.locator('.lane').nth(lane).tap({position:{x:40,y:25}});
   await advance(200);
  }
 }
 async function sendCarts(){
  for(let batch=0;batch<3;batch++){
   await advance(7600);
   await expect(page.locator('#missionQuickAction')).toHaveText('發送糧車');
   await tap('#missionQuickAction');
  }
 }
 async function withdraw(){
  await advance(2300);
  await tap('#cards [data-hero=archer]');
  await page.locator('.lane').first().tap({position:{x:40,y:25}});
  await advance(100);
  const archer=await page.evaluate(()=>String(window.chapterBattle.allies.find(u=>u.key==='archer').id));
  await page.locator('#unitSelect').selectOption(archer);
  await tap('#commandDrawerButton');
  for(let move=0;move<2;move++){
   await tap('#orders [data-order="forward"]');
   await advance(3300);
  }
  await tap('#commandDrawerClose');
  await page.evaluate(()=>window.chapterBattle.spawned=8);
  await advance(100);
  await expect(page.locator('#missionQuickAction')).toHaveText('查看任務');
  await page.evaluate(()=>window.chapterBattle.spawned=9);
  await advance(100);
  await expect(page.locator('#missionQuickAction')).toHaveText('全軍撤離');
  await tap('#missionQuickAction');
  await advance(200);
  await expect(page.locator('#missionQuick')).toContainText('1 隊友軍尚未回到左側');
  await expect(page.locator('#result')).toBeHidden();
  await tap('#pauseBtn');
  const frozen=await snapshot();
  const position=()=>page.evaluate(()=>window.chapterBattle.allies.find(u=>u.key==='archer').x);
  const before=await position();
  await advance(550);
  expect(await snapshot()).toEqual(frozen);
  expect(await position()).toBe(before);
  await tap('#pauseBtn');
  await advance(4500);
 }
 async function camp(){
  await advance(4200);
  while(await page.locator('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
  await tap('#resultNext');
 }
 async function choose(chapter,level){
  await page.locator('#chapterPicker').evaluate(el=>el.open=true);
  await tap(`#chapterTabs [data-chapter="${chapter}"]`);
  await tap(`#chapterDots [data-level="${level}"]`);
 }

 await page.goto('/hero/');
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+700));
 await expect(page.locator('#homeProgress')).toContainText('112 / 142');
 await expect(page.locator('#homeChapterCount')).toHaveText('主篇 142 關');
 await expect(page.locator('#homeStageCount')).toHaveText('番外 30 關');
 await expect(page.locator('#chapterDots [data-level="114"]')).toBeDisabled();
 await choose(19,112);
 await expect(page.locator('#storyTitle')).toHaveText('援軍解圍');
 await controlledBattle();
 await advance(18500);
 await advance(300);
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 await camp();
 await expect(page.locator('#campContinue')).toContainText('第十九章尾聲');
 await tap('#campContinue');
 await expect(page.locator('#storyLine')).toContainText('曹爽率魏軍退去');
 await tap('#storySkip');

 for(const [index,stage] of stages.entries()){
  const level=113+index;
  await expect(page.locator('#storyTitle')).toHaveText(stage.name);
  await expect(page.locator('#storyChapter')).toContainText('第二十章');
  await expect(page.locator('#journeyIntro h3')).toContainText(stage.route);
  if(level===118)for(const place of ['洮西','狄道','鍾題'])await expect(page.locator('#journeyIntro .map-city text').filter({hasText:new RegExp(`^${place}$`)})).toBeVisible();
  await expect(page.locator('#journeyIntro .journey-army')).toHaveAttribute('data-person',stage.leader);
  await expect(page.locator('#journeyIntro .journey-army image')).toHaveAttribute('href',expressionPortrait(stage.leader));
  await tap('#storyMore');
  await tap('.history-toggle');
  await expect(page.locator('#historyLesson [aria-current=step]')).toContainText(String(stage.year));
  await expect(page.locator('#taskPortrait')).toHaveAttribute('alt',stage.guest);
  if(level===118){
   const atlas=page.locator('.history-roster img');
   await expect(atlas).toHaveCount(4);
   for(const img of await atlas.all())await img.evaluate(node=>node.decode());
  }
  await tap('#historyLesson details summary');
  await expect(page.locator('.history-sources a').first()).toBeVisible();
  await expect(page.locator('.history-sources a').first()).toHaveAttribute('href',/wikisource/);
  await tap('#storyDetails header button');
  await controlledBattle();

  await tap('#battleMenuButton');
  await tap('#battleMapButton');
  await expect(page.locator('#campaignMapRoute')).toHaveText(stage.route);
  if(level===118)for(const place of ['洮西','狄道','鍾題'])await expect(page.locator('#campaignMapCanvas .map-city text').filter({hasText:new RegExp(`^${place}$`)})).toBeVisible();
  await expect(page.locator('#campaignMapCanvas .map-leader')).toHaveAttribute('data-person',stage.leader);
  await expect(page.locator('#campaignMapCanvas .map-leader image')).toHaveAttribute('href',expressionPortrait(stage.leader));
  const opponent=page.locator('#campaignMapMatchup [data-side=enemy] img');
  if(stage.opponent)await expect(opponent).toHaveAttribute('alt',stage.opponent);
  if(stage.opponent)await expect(opponent).toHaveAttribute('src',expressionPortrait(stage.opponent));
  await opponent.evaluate(img=>img.decode());
  await expect(page.locator('#campaignMapCanvas .map-opponent')).toHaveCount(stage.marker?1:0);
  const paused=await snapshot();
  await advance(600);
  expect(await snapshot()).toEqual(paused);
  await tap('#campaignMapClose');
  if(await page.locator('#battleMenu').isVisible())await tap('#battleMenuClose');
  await advance(100);
  expect((await snapshot()).time).toBeGreaterThan(paused.time);

  if(level===118)await page.evaluate(()=>window.blockSave=true);
  if(stage.kind==='supply'){
   await advance(2500);
   await tap('#pauseBtn');
   const prepping=await snapshot();
   expect(prepping.mission.charge).toBeGreaterThan(0);
   expect(prepping.mission.charge).toBeLessThan(10);
   await advance(650);
   expect(await snapshot()).toEqual(prepping);
   await expect(page.locator('#missionQuickAction')).toBeDisabled();
   await tap('#pauseBtn');
   await advance(5100);
   await expect(page.locator('#missionQuickAction')).toHaveText('發送糧車');
   const guardId=await page.evaluate(()=>String(window.chapterBattle.allies.find(u=>u.key==='zhangfei').id));
   await page.locator('#unitSelect').selectOption(guardId);
   await tap('#commandDrawerButton');
   await tap('#orders [data-order="up"]');
   await tap('#commandDrawerClose');
   await expect(page.locator('#missionQuick')).toContainText('下路缺接應');
   await tap('#missionQuickAction');
   await expect(page.locator('#missionChoices [data-action=supply]')).toBeDisabled();
   expect((await snapshot()).mission).toMatchObject({charge:10,delivered:0});
   await tap('#missionDrawerClose');
   await tap('#cards [data-hero=archer]');
   await page.locator('.lane').nth(2).tap({position:{x:40,y:25}});
   await advance(100);
   await expect(page.locator('#missionQuickAction')).toHaveText('發送糧車');
   await sendCarts();
   await expect(page.locator('#missionQuick')).toContainText('軍糧 3／3');
  }
  else if(stage.kind==='restoration'){
   await tap('#missionDrawerButton');
   for(const [i,site] of ['糧冊','驛站','營簿'].entries()){
    await tap(`#missionChoices [data-action=site]:nth-child(${i+1})`);
    await expect(page.locator('#missionObjective')).toContainText(site);
    await expect(page.locator('#missionActionFx strong')).toHaveText(`開始整備${site}，請守住對應路線`);
    if(i===0){
     await advance(1000);
     await tap('#pauseBtn');
     const progress=await snapshot();
     expect(progress.mission.sites[0]).toBeGreaterThan(0);
     await advance(1200);
     expect(await snapshot()).toEqual(progress);
     await expect(page.locator('#missionObjective')).toContainText('已暫停');
     await tap('#battleMenuButton');
     await tap('#battleMapButton');
     await tap('#campaignMapClose');
     if(await page.locator('#battleMenu').isVisible())await tap('#battleMenuClose');
     await advance(100);
     await expect(page.locator('#pauseBtn')).toHaveAttribute('aria-pressed','true');
     expect(await snapshot()).toEqual(progress);
     await tap('#pauseBtn');
     await advance(100);
     await tap('#missionDrawerButton');
    }
    await advance(6200);
   }
  }else if(stage.kind==='withdraw'){
   await withdraw();
  }else if(level===114){
   await tap('#missionDrawerButton');
   await tap('#missionChoices [data-action=route]:first-child');
   await advance(650);
   expect((await snapshot()).mission.travel).toBeGreaterThan(0);
   await tap('#pauseBtn');
   const frozen=await snapshot();
   await advance(800);
   expect(await snapshot()).toEqual(frozen);
   await expect(page.locator('#missionChoices [data-action=route]:nth-child(2)')).toBeDisabled();
   await tap('#pauseBtn');
   await advance(100);
   await tap('#missionChoices [data-action=route]:nth-child(2)');
   await tap('#missionDrawerClose');
   await advance(18500);
  }else await advance(18500);

  await advance(300);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  await expect(page.locator('#resultText')).toContainText(stage.outcome);
  if(level===118){
   await expect(page.locator('#resultRetrySave')).toBeVisible();
   expect(await readSave()).toMatchObject({completed:117,coins:550});
   await page.evaluate(()=>window.blockSave=false);
   await tap('#resultRetrySave');
  }
  expect(await readSave()).toMatchObject({completed:level,coins:230+80*index,weapons:{guanyu:2},inventory:{grain:2}});
  await camp();
  await expect(page.locator('#campTitle')).toContainText(stage.name);
  await tap('[data-talk=guanyu]');
  const portrait=page.locator('#campTalkPortrait');
  await expect(portrait).toHaveAttribute('alt',stage.guest);
  await expect(portrait).toHaveAttribute('src',expressionPortrait(stage.guest));
  await portrait.evaluate(img=>img.decode());
  await tap('#campTalkNext');
  if(level===118){
   await tap('[data-shop=items]');
   await tap('[data-buy=herb]');
   await expect(page.locator('#campCoins')).toHaveText('605');
   await tap('#campShopBack');
   await expect(page.locator('#campContinue')).toContainText('第二十章尾聲');
  }
  await tap('#campContinue');
  if(level===118)await expect(page.locator('#storyLine')).toContainText('陳泰解了狄道之圍');
  await tap('#storySkip');
 }

 await expect(page.locator('#storyTitle')).toHaveText('段谷撤兵');
 await page.reload();
 await expect(page.locator('#homeProgress')).toContainText('118 / 142');
 const cleared={completed:118,coins:605,weapons:{guanyu:2},inventory:{grain:2,herb:1}};
 expect(await readSave()).toMatchObject(cleared);
 await choose(20,118);
 await controlledBattle();
 await withdraw();
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 expect(await readSave()).toMatchObject(cleared);

 await page.goto('/hero/people.html',{waitUntil:'domcontentloaded'});
 for(const [query,name,levels] of [['仲權','夏侯霸',[114,115,118]],['郭脩','郭循',[116]],['玄伯','陳泰',[117,118]],['彥緯','王經',[118]]]){
  await page.locator('#peopleSearch').fill(query);
  const card=page.locator(`[data-person="${name}"]`);
  await expect(card.locator('.stage-pills span')).toHaveText(levels.map(level=>new RegExp(`第 ${level} 關`)));
  await expect(card.locator('img')).toHaveAttribute('src',expressionPortrait(name));
  expect(await card.locator('img').evaluate(img=>img.decode().then(()=>img.naturalWidth))).toBe(320);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
 expect(await readSave()).toMatchObject(cleared);
 expect(errors).toEqual([]);
});

test('stage 113 resumes each restoration site and saves the transition to stage 114',async({page,hasTouch})=>{
 test.setTimeout(240000);
 const entry=process.env.HERO_TEST_ENTRY||'/hero/';
 const loc=selector=>page.locator(selector);
 const press=(target,options)=>hasTouch?target.tap(options):target.click(options);
 const tap=selector=>press(loc(selector));
 const advance=ms=>page.clock.runFor(ms);
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(key=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:112,coins:150,weapons:{guanyu:2},inventory:{grain:2},battleRecords:{112:80},
   skillSeen:['liubei','guanyu','zhangfei'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
  }));
  Element.prototype.requestFullscreen=undefined;
 },saveKey);
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.restorationBattle={level,mission:')});
 });
 await page.clock.install({time:new Date('2026-11-30T04:00:00Z')});
 await page.goto(entry);
 const sites=loc('#missionChoices [data-action=site]'),objective=loc('#missionObjective'),result=loc('#result');
 const siteNames=['糧冊','驛站','營簿'];
 const guards=['liubei','guanyu','zhangfei'];
 const state=()=>page.evaluate(()=>{
  const {level,time,mission,spawned,enemies,bossSpawned}=window.restorationBattle;
  return {level,time,site:mission.site,sites:mission.sites,done:mission.done,spawned,enemies:enemies.length,cleared:bossSpawned&&enemies.length===0};
 });
 async function deploy(key,lane){
  await tap(`#cards [data-hero=${key}]`);
  const road=loc('#lanes .lane').nth(lane);
  const width=await road.evaluate(node=>node.clientWidth);
  await press(road,{position:{x:Math.round(width*.6),y:25}});
 }
 async function start(){
  await expect(loc('#storyTitle')).toHaveText('涪城新訊');
  await tap('#storySkip');
  await expect(loc('#battle')).toBeVisible({timeout:45000});
  await loc('#battleSpeed').selectOption('2');
  await expect(objective).toContainText('安頓三處 0／3');
 }
 async function selectSite(index){
  await tap('#missionDrawerButton');
  await press(sites.nth(index));
  await expect(sites.nth(index)).toHaveAttribute('aria-pressed','true');
  await expect(objective).toContainText(siteNames[index]);
  await tap('#missionDrawerClose');
 }
 async function moveEscort(id,order,targetLane){
  await loc('#unitSelect').selectOption(id);
  await tap('#commandDrawerButton');
  await tap(`#orders [data-order=${order}]`);
  await tap('#commandDrawerClose');
  await expect(loc(`#units .ally[data-id="${id}"]`)).toHaveAttribute('data-lane',String(targetLane));
 }
 async function complete(order){
  for(const index of order){
   await selectSite(index);
   for(let ticks=0;ticks<100&&(await state()).sites[index]<8;ticks++)await defend();
   expect((await state()).sites[index]).toBe(8);
   await expect(sites.nth(index)).toBeDisabled();
   await expect(sites.nth(index)).toContainText('100%');
  }
  for(let ticks=0;ticks<100&&!await result.isVisible();ticks++){
   const progress=await state();
   if(progress.done&&!progress.cleared)await expect(objective).toContainText('安頓三處 3／3');
   await defend();
  }
  await expect(result).toBeVisible();
  await expect(result).toHaveAttribute('data-outcome','victory');
  expect(await state()).toMatchObject({sites:[8,8,8],done:true,spawned:12,cleared:true,enemies:0});
 }
 async function defend(){
  await expect(result).toBeHidden();
  for(const [lane,id] of guards.entries()){
   const capacity=await loc('#lanes .lane').nth(lane).locator('.lane-capacity').textContent();
   if(/^[012]／/.test(capacity)&&await loc(`#cards [data-hero=${id}] .card-status`).textContent()==='可出戰')await deploy(id,lane);
   else if(/^[12]／/.test(capacity)&&await loc('#cards [data-hero=archer] .card-status').textContent()==='可增援')await deploy('archer',lane);
  }
  await advance(1000);
 }
 async function campAndNext(coins){
  await advance(4200);
  while(await loc('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
  await tap('#resultNext');
  await expect(loc('#campTitle')).toContainText('涪城新訊');
  await expect(loc('#campCoins')).toHaveText(String(coins));
  await tap('#camp [data-talk=guanyu]');
  await expect(loc('#campTalkName')).toHaveText('費禕');
  await expect(loc('#campTalkText')).toContainText('前線要幾袋米');
  await tap('#campTalkNext');
  await tap('#campContinue');
  await expect(loc('#storyLine')).toContainText('費禕繼續照料各營');
  await tap('#storySkip');
  await expect(loc('#storyTitle')).toHaveText('洮西接應');
  await expect(loc('#storyChapter')).toContainText('第二十章');
  await expect(loc('#journeyIntro .journey-army')).toHaveAttribute('data-person','姜維');
 }

 await expect(loc('#chapterDots [data-level="114"]')).toBeDisabled();
 await tap('#startBtn');
 await start();
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 await deploy('liubei',0);
 await deploy('archer',1);
 await selectSite(0);
 await advance(950);
 const grain=(await state()).sites[0];
 expect(grain).toBeGreaterThan(0);
 await selectSite(1);
 await advance(750);
 const inn=await state();
 expect(inn.sites[0]).toBe(grain);
 expect(inn.sites[1]).toBeGreaterThan(0);

 await tap('#missionDrawerButton');
 await tap('#pauseBtn');
 const paused=await state();
 await advance(1500);
 expect(await state()).toEqual(paused);
 await expect(objective).toContainText('已暫停');
 for(const site of await sites.all())await expect(site).toBeDisabled();
 await tap('#resumeBtn');
 await advance(400);
 expect((await state()).sites[1]).toBeGreaterThan(paused.sites[1]);
 await tap('#missionDrawerClose');

 const escort=await loc('#units .ally[data-kind=archer][data-lane="1"]').getAttribute('data-id');
 await moveEscort(escort,'up',0);
 const unguarded=await state();
 await advance(1900);
 expect((await state()).sites).toEqual(unguarded.sites);
 await expect(objective).toContainText('等候友軍接應');
 await moveEscort(escort,'down',1);
 await advance(300);
 expect((await state()).sites[1]).toBeGreaterThan(unguarded.sites[1]);

 await deploy('archer',2);
 const partial=await state();
 await selectSite(2);
 await advance(450);
 const ledger=await state();
 expect(ledger.sites.slice(0,2)).toEqual(partial.sites.slice(0,2));
 expect(ledger.sites[2]).toBeGreaterThan(0);
 await selectSite(0);
 expect((await state()).sites).toEqual(ledger.sites);
 await advance(300);
 expect((await state()).sites[0]).toBeGreaterThan(grain);

 await complete([0,2,1]);
 await expect(loc('#resultEarned')).toHaveText('+80');
 await expect(loc('#resultSaved')).toContainText('已保存');
 const first=await save();
 const kept={completed:113,coins:230,weapons:{guanyu:2},inventory:{grain:2}};
 expect(first).toMatchObject({...kept,heroGrowth:{liubei:{xp:20}},battleRecords:{112:80,113:expect.any(Number)}});
 await campAndNext(230);
 await tap('#storySkip');
 await expect(loc('#battle')).toBeVisible({timeout:45000});
 expect(await state()).toMatchObject({level:114});
 await expect(objective).toContainText('接應 0／3 隊使者');

 await page.reload();
 await expect(loc('#homeProgress')).toContainText('下一站：洮西接應');
 expect(await save()).toEqual(first);
 await tap('#chapterPicker summary');
 await tap('#chapterTabs [data-chapter="20"]');
 await tap('#chapterDots [data-level="113"]');
 await start();
 await complete([2,1,0]);
 await expect(loc('#resultEarned')).toHaveText('+0');
 const replay=await save();
 expect(replay).toMatchObject({...kept,heroGrowth:{liubei:{xp:40}}});
 expect(replay.battleRecords[113]).toBeLessThanOrEqual(first.battleRecords[113]);
 await campAndNext(230);
 await page.reload();
 expect(await save()).toEqual(replay);
 await expect(loc('#homeProgress')).toContainText('下一站：洮西接應');
 expect(errors).toEqual([]);
});

const messengerAudits=[
 {level:114,title:'洮西接應',ending:'姜維把投向蜀漢的部眾帶回安置',campLine:'先問清楚哪條路有人照應',
  next:'陰平迎將',nextLeader:'夏侯霸',nextObjective:'軍糧 0／3 批'},
 {level:116,title:'漢壽新訊',ending:'費禕在漢壽遇害',campLine:'各營回報已收到消息',
  next:'南安糧盡',nextLeader:'姜維',nextObjective:'第 1／3 波'}
];
for(const {level,title,ending,campLine,next,nextLeader,nextObjective} of messengerAudits)test(`stage ${level} preserves each messenger escort and saves the transition to stage ${level+1}`,async({page,hasTouch})=>{
 test.setTimeout(240000);
 const entry=process.env.HERO_TEST_ENTRY||'/hero/';
 const loc=selector=>page.locator(selector);
 const press=(target,options)=>hasTouch?target.tap(options):target.click(options);
 const tap=selector=>press(loc(selector));
 const advance=ms=>page.clock.runFor(ms);
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(({key,level})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:level-1,coins:150,weapons:{guanyu:2},inventory:{grain:2},battleRecords:{[level-1]:80},
   skillSeen:['liubei','guanyu','zhangfei'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
  }));
  Element.prototype.requestFullscreen=undefined;
 },{key:saveKey,level});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.messengerBattle={level,mission:')});
 });
 await page.clock.install({time:new Date('2026-11-30T04:00:00Z')});
 await page.goto(entry);
 const routes=loc('#missionChoices [data-action=route]'),objective=loc('#missionObjective'),result=loc('#result');
 const group=loc('#civilianGroup'),guards=['liubei','guanyu','zhangfei'];
 const state=()=>page.evaluate(()=>{
  const {level,time,mission,spawned,enemies,bossSpawned}=window.messengerBattle;
  return {level,time,lane:mission.lane,travel:mission.travel,rescued:mission.rescued,done:mission.done,spawned,enemies:enemies.length,cleared:bossSpawned&&enemies.length===0};
 });
 const position=()=>group.evaluate(node=>({x:node.style.left,y:node.style.top}));
 async function deploy(key,lane){
  await tap(`#cards [data-hero=${key}]`);
  const road=loc('#lanes .lane').nth(lane);
  const width=await road.evaluate(node=>node.clientWidth);
  await press(road,{position:{x:Math.round(width*.6),y:25}});
 }
 async function start(){
  await expect(loc('#storyTitle')).toHaveText(title);
  await tap('#storySkip');
  await expect(loc('#battle')).toBeVisible({timeout:45000});
  await loc('#battleSpeed').selectOption('2');
  await expect(objective).toContainText('接應 0／3 隊使者');
 }
 async function routeTo(index){
  await tap('#missionDrawerButton');
  await press(routes.nth(index));
  await expect(routes.nth(index)).toHaveAttribute('aria-pressed','true');
  await tap('#missionDrawerClose');
 }
 async function moveEscort(id,order,targetLane){
  await loc('#unitSelect').selectOption(id);
  await tap('#commandDrawerButton');
  await tap(`#orders [data-order=${order}]`);
  await tap('#commandDrawerClose');
  await expect(loc(`#units .ally[data-id="${id}"]`)).toHaveAttribute('data-lane',String(targetLane));
 }
 async function defend(){
  let sawPendingEnemies=false;
  for(let ticks=0;ticks<120&&!await result.isVisible();ticks++){
   const progress=await state();
   if(progress.done&&!progress.cleared){
    sawPendingEnemies=true;
    await expect(objective).toContainText('接應 3／3 隊使者');
    await expect(result).toBeHidden();
   }
   for(const [lane,id] of guards.entries()){
    const capacity=await loc('#lanes .lane').nth(lane).locator('.lane-capacity').textContent();
    if(/^[012]／/.test(capacity)&&await loc(`#cards [data-hero=${id}] .card-status`).textContent()==='可出戰')await deploy(id,lane);
    else if(/^[012]／/.test(capacity)&&await loc('#cards [data-hero=archer] .card-status').textContent()==='可增援')await deploy('archer',lane);
   }
   await advance(1000);
  }
  await expect(result).toBeVisible();
  await expect(result).toHaveAttribute('data-outcome','victory');
  await expect(loc('#resultText')).toContainText(ending);
  expect(await state()).toMatchObject({rescued:3,done:true,spawned:12,enemies:0,cleared:true});
  return sawPendingEnemies;
 }
 async function campAndNext(coins,{buy=false}={}){
  await advance(4200);
  while(await loc('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
  await tap('#resultNext');
  await expect(loc('#campTitle')).toContainText(title);
  await expect(loc('#campCoins')).toHaveText(String(coins));
  await tap('#camp [data-talk=guanyu]');
  await expect(loc('#campTalkName')).toHaveText('姜維');
  await expect(loc('#campTalkText')).toContainText(campLine);
  await tap('#campTalkNext');
  if(buy){
   await tap('[data-shop=items]');
   await tap('[data-buy=herb]');
   await expect(loc('#campCoins')).toHaveText('205');
   await tap('#campShopBack');
  }
  await tap('#campContinue');
  await expect(loc('#storyLine')).toContainText(ending);
  await tap('#storySkip');
  await expect(loc('#storyTitle')).toHaveText(next);
  await expect(loc('#storyChapter')).toContainText('第二十章');
  await expect(loc('#journeyIntro .journey-army')).toHaveAttribute('data-person',nextLeader);
 }

 await expect(loc(`#chapterDots [data-level="${level+1}"]`)).toBeDisabled();
 await tap('#startBtn');
 await start();
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 // Delay the first wave to isolate all three route checks. The engine still
 // spawns and resolves the full enemy force below, and the replay uses normal timing.
 await page.evaluate(()=>window.messengerBattle.nextSpawn=Infinity);
 await deploy('liubei',0);
 await deploy('archer',1);
 await advance(2400);
 await deploy('archer',2);
 const routeNames=['上','中','下'];
 for(const [batch,[from,to]] of [[1,0],[1,2],[0,1]].entries()){
  await routeTo(from);
  await advance(650);
  const before=await state(),beforePosition=await position();
  expect(before.rescued).toBe(batch);
  expect(before.travel).toBeGreaterThan(0);
  await routeTo(to);
  const switched=await position();
  expect(await state()).toMatchObject({lane:to,rescued:batch,travel:before.travel});
  expect(switched.x).toBe(beforePosition.x);
  expect(switched.y).not.toBe(beforePosition.y);

  const escort=loc(`#units .ally[data-lane="${to}"]`);
  await expect(escort).toHaveCount(1);
  const id=await escort.getAttribute('data-id');
  const adjacent=to===0?1:to-1;
  await moveEscort(id,to===0?'down':'up',adjacent);
  await advance(1900);
  expect(await state()).toMatchObject({lane:to,rescued:batch,travel:before.travel});
  expect(await position()).toEqual(switched);
  await expect(objective).toContainText(`請派一名友軍到${routeNames[to]}路`);
  await moveEscort(id,to===0?'up':'down',to);
  await advance(350);
  const moving=await state();
  expect(moving.travel).toBeGreaterThan(before.travel);

  await tap('#missionDrawerButton');
  await tap('#pauseBtn');
  await advance(1300);
  expect(await state()).toEqual(moving);
  await expect(objective).toContainText('已暫停，保留進度');
  for(const route of await routes.all())await expect(route).toBeDisabled();
  await tap('#resumeBtn');
  await advance(350);
  expect((await state()).travel).toBeGreaterThan(moving.travel);
  await tap('#missionDrawerClose');

  for(let tick=0;tick<20&&(await state()).rescued===batch;tick++)await advance(500);
  expect((await state()).rescued).toBe(batch+1);
  await expect(objective).toContainText(`接應 ${batch+1}／3 隊使者`);
 }
 await expect(group).toBeHidden();
 await expect(result).toBeHidden();
 expect(await state()).toMatchObject({rescued:3,done:true,spawned:0});
 await page.evaluate(()=>{const b=window.messengerBattle;b.nextSpawn=b.time+1});
 expect(await defend()).toBe(true);
 await expect(loc('#resultEarned')).toHaveText('+80');
 await expect(loc('#resultSaved')).toContainText('已保存');
 const first=await save();
 const saved={completed:level,weapons:{guanyu:2}};
 expect(first).toMatchObject({...saved,coins:230,inventory:{grain:2},heroGrowth:{liubei:{xp:20}},battleRecords:{[level-1]:80,[level]:expect.any(Number)}});
 await campAndNext(230,{buy:true});
 await tap('#storySkip');
 await expect(loc('#battle')).toBeVisible({timeout:45000});
 expect(await state()).toMatchObject({level:level+1});
 await expect(objective).toContainText(nextObjective);
 if(level===116){
  await expect(loc('#missionQuickAction')).toHaveText('查看任務');
  await expect(loc('#missionChoices [data-action=retreat]')).toBeDisabled();
 }

 await page.reload();
 await expect(loc('#homeProgress')).toContainText(`下一站：${next}`);
 const kept={...saved,coins:205,inventory:{grain:2,herb:1}};
 expect(await save()).toMatchObject({...kept,battleRecords:first.battleRecords});
 await tap('#chapterPicker summary');
 await tap('#chapterTabs [data-chapter="20"]');
 await tap(`#chapterDots [data-level="${level}"]`);
 await start();
 await defend();
 await expect(loc('#resultEarned')).toHaveText('+0');
 const replay=await save();
 expect(replay).toMatchObject({...kept,heroGrowth:{liubei:{xp:40}}});
 expect(replay.battleRecords[level]).toBeLessThanOrEqual(first.battleRecords[level]);
 await campAndNext(205);
 await page.reload();
 await expect(loc('#homeProgress')).toContainText(`下一站：${next}`);
 expect(await save()).toEqual(replay);
 expect(errors).toEqual([]);
});

test('stage 115 preserves each supply batch and saves the transition to stage 116',async({page,hasTouch})=>{
 test.setTimeout(240000);
 const entry=process.env.HERO_TEST_ENTRY||'/hero/';
 const loc=selector=>page.locator(selector);
 const press=(target,options)=>hasTouch?target.tap(options):target.click(options);
 const tap=selector=>press(loc(selector));
 const advance=ms=>page.clock.runFor(ms);
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(key=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:114,coins:150,weapons:{guanyu:2},inventory:{grain:2},battleRecords:{114:80},
   skillSeen:['liubei','guanyu','zhangfei'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
  }));
  Element.prototype.requestFullscreen=undefined;
 },saveKey);
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.yinpingBattle={level,mission:')});
 });
 await page.clock.install({time:new Date('2026-11-30T04:00:00Z')});
 await page.goto(entry);
 const quick=loc('#missionQuickAction'),objective=loc('#missionObjective'),result=loc('#result');
 const send=loc('#missionChoices [data-action=supply]'),guards=['liubei','guanyu','zhangfei'];
 const state=()=>page.evaluate(()=>{
  const {level,time,mission,spawned,enemies,bossSpawned}=window.yinpingBattle;
  return {level,time,charge:mission.charge,delivered:mission.delivered,done:mission.done,spawned,enemies:enemies.length,cleared:bossSpawned&&enemies.length===0};
 });
 async function deploy(key,lane){
  await tap(`#cards [data-hero=${key}]`);
  const road=loc('#lanes .lane').nth(lane);
  const width=await road.evaluate(node=>node.clientWidth);
  await press(road,{position:{x:Math.round(width*.6),y:25}});
 }
 async function start(){
  await expect(loc('#storyTitle')).toHaveText('陰平迎將');
  await tap('#storySkip');
  await expect(loc('#battle')).toBeVisible({timeout:45000});
  await loc('#battleSpeed').selectOption('2');
  await expect(objective).toContainText('軍糧 0／3 批');
 }
 async function moveEscort(id,order,targetLane){
  await loc('#unitSelect').selectOption(id);
  await tap('#commandDrawerButton');
  await tap(`#orders [data-order=${order}]`);
  await tap('#commandDrawerClose');
  await expect(loc(`#units .ally[data-id="${id}"]`)).toHaveAttribute('data-lane',String(targetLane));
 }
 async function defend(){
  let sawPendingEnemies=false;
  for(let ticks=0;ticks<120&&!await result.isVisible();ticks++){
   const progress=await state();
   if(progress.done&&!progress.cleared){
    sawPendingEnemies=true;
    await expect(objective).toContainText('軍糧 3／3 批');
    await expect(result).toBeHidden();
   }
   if(await quick.textContent()==='發送糧車')await quick.tap();
   for(const [lane,id] of guards.entries()){
    const capacity=await loc('#lanes .lane').nth(lane).locator('.lane-capacity').textContent();
    if(/^[012]／/.test(capacity)&&await loc(`#cards [data-hero=${id}] .card-status`).textContent()==='可出戰')await deploy(id,lane);
    else if(/^[012]／/.test(capacity)&&await loc('#cards [data-hero=archer] .card-status').textContent()==='可增援')await deploy('archer',lane);
   }
   await advance(1000);
  }
  await expect(result).toBeVisible();
  await expect(result).toHaveAttribute('data-outcome','victory');
  expect(await state()).toMatchObject({delivered:3,done:true,spawned:12,enemies:0,cleared:true});
  return sawPendingEnemies;
 }
 async function campAndNext(coins,{buy=false}={}){
  await advance(4200);
  while(await loc('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
  await tap('#resultNext');
  await expect(loc('#campTitle')).toContainText('陰平迎將');
  await expect(loc('#campCoins')).toHaveText(String(coins));
  await tap('#camp [data-talk=guanyu]');
  await expect(loc('#campTalkName')).toHaveText('夏侯霸');
  await expect(loc('#campTalkText')).toContainText('我一度連回頭的路都找不到');
  await tap('#campTalkNext');
  if(buy){
   await tap('[data-shop=items]');
   await tap('[data-buy=herb]');
   await expect(loc('#campCoins')).toHaveText('205');
   await tap('#campShopBack');
  }
  await tap('#campContinue');
  await expect(loc('#storyLine')).toContainText('蜀漢派人迎接夏侯霸');
  await tap('#storySkip');
  await expect(loc('#storyTitle')).toHaveText('漢壽新訊');
  await expect(loc('#storyChapter')).toContainText('第二十章');
  await expect(loc('#journeyIntro .journey-army')).toHaveAttribute('data-person','費禕');
 }

 await expect(loc('#chapterDots [data-level="116"]')).toBeDisabled();
 await tap('#startBtn');
 await start();
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 // Isolate the three preparation checks, then release all 12 enemies.
 // Replay retains the ordinary spawn timing throughout.
 await page.evaluate(()=>window.yinpingBattle.nextSpawn=Infinity);
 await deploy('liubei',0);
 await deploy('archer',1);
 await advance(2400);
 expect(await state()).toMatchObject({charge:0,delivered:0});
 await expect(loc('#missionQuick')).toContainText('下路缺接應');
 await deploy('archer',2);
 const laneNames=['上','中','下'];
 for(let batch=0;batch<3;batch++){
  await advance(1200);
  const before=await state();
  expect(before.delivered).toBe(batch);
  expect(before.charge).toBeGreaterThan(0);
  expect(before.charge).toBeLessThan(10);
  const escort=loc(`#units .ally[data-lane="${batch}"]`);
  await expect(escort).toHaveCount(1);
  const id=await escort.getAttribute('data-id');
  const adjacent=batch===0?1:batch-1;
  await moveEscort(id,batch===0?'down':'up',adjacent);
  await advance(1900);
  expect(await state()).toMatchObject({charge:before.charge,delivered:batch});
  await expect(loc('#missionQuick')).toContainText(`${laneNames[batch]}路缺接應`);
  await quick.tap();
  await expect(send).toBeDisabled();
  await expect(objective).toContainText(`備車 ${Math.floor(before.charge/10*100)}%`);
  await tap('#missionDrawerClose');
  await moveEscort(id,batch===0?'up':'down',batch);
  await advance(350);
  const moving=await state();
  expect(moving.charge).toBeGreaterThan(before.charge);
  await tap('#pauseBtn');
  await advance(1250);
  expect(await state()).toEqual(moving);
  await expect(quick).toBeDisabled();
  await expect(objective).toContainText('已暫停，保留進度');
  await tap('#resumeBtn');
  for(let tick=0;tick<20&&(await state()).charge<10;tick++)await advance(450);
  expect(await state()).toMatchObject({charge:10,delivered:batch});
  await expect(quick).toHaveText('發送糧車');
  await quick.tap();
  expect(await state()).toMatchObject({charge:0,delivered:batch+1});
  await expect(objective).toContainText(`軍糧 ${batch+1}／3 批`);
  await expect(quick).not.toHaveText('發送糧車');
 }

 await expect(result).toBeHidden();
 expect(await state()).toMatchObject({delivered:3,done:true,spawned:0});
 await page.evaluate(()=>{const b=window.yinpingBattle;b.nextSpawn=b.time+1});
 expect(await defend()).toBe(true);
 await expect(loc('#resultEarned')).toHaveText('+80');
 await expect(loc('#resultSaved')).toContainText('已保存');
 const first=await save();
 const saved={completed:115,weapons:{guanyu:2}};
 expect(first).toMatchObject({...saved,coins:230,inventory:{grain:2},heroGrowth:{liubei:{xp:20}},battleRecords:{114:80,115:expect.any(Number)}});
 await campAndNext(230,{buy:true});
 await tap('#storySkip');
 await expect(loc('#battle')).toBeVisible({timeout:45000});
 expect(await state()).toMatchObject({level:116});
 await expect(objective).toContainText('接應 0／3 隊使者');

 await page.reload();
 await expect(loc('#homeProgress')).toContainText('下一站：漢壽新訊');
 const kept={...saved,coins:205,inventory:{grain:2,herb:1}};
 expect(await save()).toMatchObject({...kept,battleRecords:first.battleRecords});
 await tap('#chapterPicker summary');
 await tap('#chapterTabs [data-chapter="20"]');
 await tap('#chapterDots [data-level="115"]');
 await start();
 await defend();
 await expect(loc('#resultEarned')).toHaveText('+0');
 const replay=await save();
 expect(replay).toMatchObject({...kept,heroGrowth:{liubei:{xp:40}}});
 expect(replay.battleRecords[115]).toBeLessThanOrEqual(first.battleRecords[115]);
 await campAndNext(205);
 await page.reload();
 await expect(loc('#homeProgress')).toContainText('下一站：漢壽新訊');
 expect(await save()).toEqual(replay);
 expect(errors).toEqual([]);
});

for(const [level,title] of [[117,'南安糧盡'],[118,'洮西收兵'],[119,'段谷撤兵'],[122,'沓中脫身']])test(`stage ${level} cannot settle an empty retreat and accepts a single surviving soldier`,async({page,hasTouch})=>{
 const entry=process.env.HERO_TEST_ENTRY||'/hero/';
 const press=(selector,options)=>hasTouch?page.locator(selector).tap(options):page.locator(selector).click(options);
 const advance=ms=>page.clock.runFor(ms);
 const save=()=>page.evaluate(key=>localStorage.getItem(key),saveKey);
 await page.addInitScript(({key,level})=>{
  localStorage.setItem(key,JSON.stringify({completed:level-1,coins:150,weapons:{guanyu:2},inventory:{grain:2}}));
  Element.prototype.requestFullscreen=undefined;
 },{key:saveKey,level});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.emptyRetreatBattle={level,mission:')});
 });
 await page.clock.install({time:new Date('2026-11-30T04:00:00Z')});
 let allowApp;
 const appReady=new Promise(resolve=>{allowApp=resolve});
 await page.route('**/hero/app.mjs?*',async route=>{
  await appReady;
  await route.continue();
 });
 await page.goto(entry,{waitUntil:'commit'});
 try{
  await expect(page.locator('#startBtn')).toHaveText('載入遊戲…');
  await expect(page.locator('#startBtn')).toBeDisabled();
 }finally{
  allowApp();
 }
 await expect(page.locator('#homeProgress')).toContainText(`下一站：${title}`,{timeout:30000});
 await expect(page.locator('#startBtn')).toBeEnabled();
 const quick=page.locator('#missionQuickAction'),result=page.locator('#result');
 await press('#startBtn');
 await expect(page.locator('#storyTitle')).toHaveText(title);
 await press('#storySkip');
 if(level>=118)await press('#deploymentStart');
 await expect(page.locator('#battle')).toBeVisible({timeout:45000});
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 const before=await save();
 await page.evaluate(()=>{
  const b=window.emptyRetreatBattle;
  b.spawned=8;
  b.nextSpawn=Infinity;
 });
 await advance(100);
 await expect(page.locator('#missionChoices [data-action=retreat]')).toBeDisabled();
 await expect(quick).toHaveText('查看任務');
 await page.evaluate(()=>{const b=window.emptyRetreatBattle;b.nextSpawn=b.time});
 await advance(100);
 expect(await page.evaluate(()=>window.emptyRetreatBattle.spawned)).toBe(9);
 if(level>=118){
  await expect(page.locator('#pauseOverlay[data-reminder]')).toBeVisible();
  await press('#resumeBtn');
  await advance(100);
 }
 await expect(quick).toHaveText('全軍撤離');
 await press('#missionQuickAction');
 await advance(400);
 await expect(page.locator('#units .ally')).toHaveCount(0);
 await expect(page.locator('#missionQuick p')).toContainText('請先召回至少一隊友軍');
 await expect(result).toBeHidden();
 expect(await save()).toBe(before);

 const road=page.locator('#lanes .lane').first();
 const width=await road.evaluate(node=>node.clientWidth);
 await press('#cards [data-hero=archer]');
 await press('#lanes .lane:first-child',{position:{x:Math.round(width*.6),y:25}});
 await advance(400);
 await expect(page.locator('#units .ally')).toHaveCount(1);
 await expect(page.locator('#units .ally[data-kind=archer]')).toHaveCount(1);
 expect(await page.locator('#units .ally').evaluate(unit=>parseFloat(unit.style.left))).toBeLessThanOrEqual(18);
 await expect(result).toBeVisible();
 await expect(result).toHaveAttribute('data-outcome','victory');
 await expect(page.locator('#resultEarned')).toHaveText('+80');
 expect(JSON.parse(await save())).toMatchObject({completed:level,coins:230,weapons:{guanyu:2},inventory:{grain:2}});
});
