const {test,expect}=require('@playwright/test');
const saveKey='heroLegendProgress_v1';
const entry=process.env.HERO_TEST_ENTRY||'/hero/';
const stages=[
 {name:'棧道爭路',route:'斜谷 → 南谷口一帶',leader:'楊儀',guest:'王平',opponent:'魏延',marker:true,kind:'dispatch',year:234,outcome:'蜀軍內部的爭端'},
 {name:'成都接任',route:'成都',leader:'蔣琬',guest:'蔣琬',kind:'restoration',year:234,outcome:'蔣琬接下朝廷事務'},
 {name:'漢中整軍',route:'成都 → 沔陽',leader:'蔣琬',guest:'姜維',kind:'pass-defense',year:238,outcome:'漢中的隊伍整備完成'},
 {name:'涪城轉運',route:'沔陽 → 涪縣',leader:'蔣琬',guest:'費禕',kind:'supply',year:243,outcome:'補給送到涪縣'},
 {name:'興勢守關',route:'南鄭 → 興勢一帶',leader:'王平',guest:'王平',opponent:'曹爽',marker:true,kind:'pass-defense',year:244,outcome:'興勢仍由蜀軍守住'},
 {name:'援軍解圍',route:'成都 → 興勢一帶',leader:'費禕',guest:'費禕',opponent:'曹爽',kind:'dispatch',year:244,outcome:'曹爽率魏軍退去'}
];

test('stage 106 continues through Xingshi and keeps campaign saves on touch screens',async({page})=>{
 test.setTimeout(300000);
 const {expressionPortrait}=await import('../hero/portrait-expressions.mjs');
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(key=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:106,coins:150,weapons:{guanyu:2},inventory:{grain:2},
   skillSeen:['liubei','guanyu','zhangfei','wangping','zhangyi','liaohua','dongjue'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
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
 const readSave=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 async function deploy(key,lane){
  await tap(`#cards [data-hero=${key}]`);
  const road=page.locator('#lanes .lane').nth(lane);
  const width=await road.evaluate(node=>node.clientWidth);
  await road.tap({position:{x:Math.round(width*.6),y:25}});
  await advance(200);
 }
 async function controlledBattle(level,waitForWaves=false,replay=false){
  await tap('#storySkip');
  if(level===111){
   const picker=page.locator('#deployment'),start=picker.locator('#deploymentStart');
   const commander=picker.locator('[data-choose=wangping]');
   await expect(commander).toHaveText('劇情出戰');
   await expect(commander).toHaveAttribute('aria-pressed','true');
   await expect(commander).toBeDisabled();
   await expect(picker.locator('.deployment-layout')).toHaveText('本關戰線：4 路');
   const sizes=picker.getByRole('combobox',{name:'武將名額'});
   const liaohua=picker.locator('[data-choose=liaohua]'),dongjue=picker.locator('[data-choose=dongjue]');
   await expect(sizes).toHaveValue('3');
   await expect(liaohua).toHaveAttribute('aria-pressed',String(!replay));
   await expect(dongjue).toHaveAttribute('aria-pressed',String(replay));
   if(replay){
    await sizes.selectOption('4');
    await expect(start).toBeDisabled();
    await liaohua.tap();
   }else{
    await liaohua.tap();
    await expect(start).toBeDisabled();
    await dongjue.tap();
   }
   await expect(start).toBeEnabled();
   await start.tap();
  }
  await expect(page.locator('#battle')).toBeVisible({timeout:45000});
  await expect(page.locator('#battleTitle')).toContainText('蜀漢軍');
  await page.locator('#battleSpeed').selectOption('2');
  if(level===111){
   await expect(page.locator('#lanes .lane')).toHaveCount(4);
   await expect(page.locator('#cards [data-hero=liubei]')).toContainText('王平');
   await expect(page.locator('#cards [data-hero=zhangfei]')).toContainText('董厥');
   if(replay)await expect(page.locator('#cards [data-hero=hero4]')).toContainText('廖化');
   return;
  }
  expect(await page.evaluate(()=>window.chapterBattle.weapons.guanyu)).toBe(2);
  // The chapter's other encounters isolate mission and save behavior.
  await page.evaluate(wait=>{
   const battle=window.chapterBattle;
   battle.bossSpawned=!wait;
   battle.nextSpawn=Infinity;
   battle.food=300;
  },waitForWaves);
  for(const [lane,key] of ['liubei','guanyu','zhangfei'].entries())await deploy(key,lane);
 }
 async function defendXingshi(replay=false){
  const objective=page.locator('#missionQuick p'),result=page.locator('#result');
  const formation=[['liubei',0],['guanyu',3],['zhangfei',2],...(replay?[['hero4',1]]:[])];
  const warnings=new Set(),arrivals=new Map();
  let clearedRemainder=false;
  for(let i=0;i<125&&!await result.isVisible();i++){
   const text=await objective.textContent();
   const warning=text.match(/第 (\d)／3 波 · 第 (\d)路來敵/);
   if(warning)warnings.add(warning[1]+':'+warning[2]);
   const enemies=await page.locator('#units .enemy').evaluateAll(units=>units.map(unit=>[Number(unit.dataset.id),Number(unit.dataset.lane)]));
   for(const [id,lane] of enemies)arrivals.set(id,lane);
   if(text.includes('三波已出場')){
    expect(enemies.length).toBeGreaterThan(0);
    await expect(result).toBeHidden();
    clearedRemainder=true;
   }
   for(const [key,lane] of formation){
    const status=await page.locator(`#cards [data-hero=${key}] .card-status`).textContent();
    const capacity=await page.locator('#lanes .lane').nth(lane).locator('.lane-capacity').textContent();
    if(status==='可出戰'&&/^[012]／/.test(capacity))await deploy(key,lane);
    else if(lane!==1&&/^[12]／/.test(capacity)&&await page.locator('#cards [data-hero=archer] .card-status').textContent()==='可增援')await deploy('archer',lane);
   }
   await advance(1000);
  }
  expect([...warnings]).toEqual(['1:1','2:4','3:3']);
  expect([...arrivals].sort(([first],[second])=>first-second).map(([,lane])=>lane)).toEqual([0,3,2].flatMap(lane=>Array(4).fill(lane)));
  expect(clearedRemainder).toBe(true);
  await expect(result).toHaveAttribute('data-outcome','victory');
  await expect(page.locator('#missionObjective')).toHaveText('三波已守住 · 敵軍已清退');
 }
 async function withdraw(){
  // Stage 106 now opens evacuation when the third wave actually enters.
  await page.evaluate(()=>{
   const battle=window.chapterBattle;
   battle.allies[0].x=.43;
   battle.spawned=8;
   battle.bossSpawned=false;
   battle.nextSpawn=battle.time+1;
  });
  await advance(1400);
  await expect(page.locator('#pauseOverlay[data-reminder]')).toBeVisible();
  await tap('#resumeBtn');
  await advance(100);
  await expect(page.locator('#missionQuickAction')).toHaveText('全軍撤離');
  await tap('#missionQuickAction');
  await advance(200);
  await expect(page.locator('#result')).toBeHidden();
  await advance(3600);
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

 await page.goto(entry);
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+700));
 await expect(page.locator('#homeProgress')).toContainText('106 / 142');
 await expect(page.locator('#homeChapterCount')).toHaveText('主篇 142 關');
 await expect(page.locator('#homeStageCount')).toHaveText('番外 30 關');
 await choose(18,106);
 await expect(page.locator('#storyTitle')).toHaveText('五丈原歸途');
 await controlledBattle(106);
 await withdraw();
 await advance(300);
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 await camp();
 await expect(page.locator('#campContinue')).toContainText('第十八章尾聲');
 await tap('#campContinue');
 await expect(page.locator('#storyLine')).toContainText('楊儀收束隊伍');
 await tap('#storySkip');

 for(const [index,stage] of stages.entries()){
  const level=107+index;
  await expect(page.locator('#storyTitle')).toHaveText(stage.name);
  await expect(page.locator('#storyChapter')).toContainText('第十九章');
  await expect(page.locator('#journeyIntro h3')).toContainText(stage.route);
  await expect(page.locator('#journeyIntro .journey-army')).toHaveAttribute('data-person',stage.leader);
  await expect(page.locator('#journeyIntro .journey-army image')).toHaveAttribute('href',expressionPortrait(stage.leader));
  await tap('#storyMore');
  await tap('.history-toggle');
  await expect(page.locator('#historyLesson [aria-current=step]')).toContainText(String(stage.year));
  await expect(page.locator('#taskPortrait')).toHaveAttribute('alt',stage.guest);
  await tap('#historyLesson details summary');
  await expect(page.locator('.history-sources a').first()).toBeVisible();
  await expect(page.locator('.history-sources a').first()).toHaveAttribute('href',/wikisource/);
  await tap('#storyDetails header button');
  await controlledBattle(level,stage.kind==='pass-defense');

  await tap('#battleMenuButton');
  await tap('#battleMapButton');
  await expect(page.locator('#campaignMapRoute')).toHaveText(stage.route);
  await expect(page.locator('#campaignMapCanvas .map-leader')).toHaveAttribute('data-person',stage.leader);
  await expect(page.locator('#campaignMapCanvas .map-leader image')).toHaveAttribute('href',expressionPortrait(stage.leader));
  const opponent=page.locator('#campaignMapMatchup [data-side=enemy] img');
  if(stage.opponent)await expect(opponent).toHaveAttribute('alt',stage.opponent);
  await opponent.evaluate(img=>img.decode());
  await expect(page.locator('#campaignMapCanvas .map-opponent')).toHaveCount(stage.marker?1:0);
  const snapshot=()=>page.evaluate(()=>({time:window.chapterBattle.time,mission:window.chapterBattle.mission}));
  const paused=await snapshot();
  await advance(600);
  expect(await snapshot()).toEqual(paused);
  await tap('#campaignMapClose');
  if(await page.locator('#battleMenu').isVisible())await tap('#battleMenuClose');
  await advance(100);
  expect((await snapshot()).time).toBeGreaterThan(paused.time);

  if(level===112)await page.evaluate(()=>window.blockSave=true);
  if(stage.kind==='supply'){
   const cart=page.locator('#supplyCart');
   const quick=page.locator('#missionQuickAction');
   for(const [batch,stop] of ['山路口','接應站','涪縣營地'].entries()){
    await expect(page.locator('#missionObjective')).toContainText(stop);
    await expect(quick).toHaveText('發送糧車');
    await quick.tap();
    await expect(cart).toContainText(`糧車 ${batch+1}／3`);
    await advance(6500);
   }
   await expect(page.locator('#missionObjective')).toContainText('軍糧 3／3 批');
  }
  else if(stage.kind==='restoration'){
   await tap('#missionDrawerButton');
   for(const [i,site] of ['案卷','糧冊','驛站'].entries()){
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
  }else if(level===111){
   await defendXingshi();
  }else if(stage.kind==='pass-defense'){
   await expect(page.locator('#missionQuick')).toContainText('第 1／3 波 · 上路來敵');
   await tap('#pauseBtn');
   const frozen=await snapshot();
   await advance(1200);
   expect(await snapshot()).toEqual(frozen);
   await tap('#resumeBtn');
   // This chapter regression queues the final enemy. The touch battle spec runs every wave.
   await page.evaluate(()=>{
    const battle=window.chapterBattle;
    battle.spawned=11;
    battle.nextSpawn=battle.time+2;
   });
   await advance(100);
   await expect(page.locator('#missionQuick')).toContainText('第 3／3 波 · 中路來敵');
   await advance(31000);
  }else if(level===112){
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
  if(level===112){
   await expect(page.locator('#resultRetrySave')).toBeVisible();
   expect(await readSave()).toMatchObject({completed:111,coins:550});
   await page.evaluate(()=>window.blockSave=false);
   await tap('#resultRetrySave');
  }
  expect(await readSave()).toMatchObject({completed:level,coins:230+80*index,weapons:{guanyu:2},inventory:{grain:2}});
  await camp();
  await expect(page.locator('#campTitle')).toContainText(stage.name);
  if(level===111){
   await expect(page.locator('#campCoins')).toHaveText('550');
   expect(await readSave()).toMatchObject({storyTeams:{111:{count:3,team:['wangping','zhangyi','dongjue']}}});
  }
  await tap('[data-talk=guanyu]');
  const portrait=page.locator('#campTalkPortrait');
  await expect(portrait).toHaveAttribute('alt',stage.guest);
  await expect(portrait).toHaveAttribute('src',expressionPortrait(stage.guest));
  await portrait.evaluate(img=>img.decode());
  await tap('#campTalkNext');
  if(level===112){
   await tap('[data-shop=items]');
   await tap('[data-buy=herb]');
   await expect(page.locator('#campCoins')).toHaveText('605');
   await tap('#campShopBack');
   await expect(page.locator('#campContinue')).toContainText('第十九章尾聲');
  }
  await tap('#campContinue');
  if(level===112)await expect(page.locator('#storyLine')).toContainText('曹爽率魏軍退去');
  await tap('#storySkip');
 }

 await expect(page.locator('#storyTitle')).toHaveText('涪城新訊');
 await page.reload();
 await expect(page.locator('#homeProgress')).toContainText('112 / 142');
 const cleared={completed:112,coins:605,weapons:{guanyu:2},inventory:{grain:2,herb:1}};
 expect(await readSave()).toMatchObject(cleared);
 await choose(19,112);
 await controlledBattle(112);
 await advance(18500);
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 expect(await readSave()).toMatchObject(cleared);

 await page.reload();
 await choose(19,111);
 await controlledBattle(111,false,true);
 await defendXingshi(true);
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 expect(await readSave()).toMatchObject({...cleared,storyTeams:{111:{count:4,team:['wangping','zhangyi','dongjue','liaohua']}}});
 await camp();
 await expect(page.locator('#campTitle')).toContainText('興勢守關');
 await expect(page.locator('#campCoins')).toHaveText('605');
 await tap('#campContinue');
 await tap('#storySkip');
 await expect(page.locator('#storyTitle')).toHaveText('援軍解圍');

 await page.goto(new URL('people.html',new URL(entry,page.url())).href,{waitUntil:'domcontentloaded'});
 for(const [query,name,level] of [['文長','魏延',107],['公琰','蔣琬',108],['文偉','費禕',112],['昭伯','曹爽',111]]){
  await page.locator('#peopleSearch').fill(query);
  const card=page.locator(`[data-person="${name}"]`);
  await expect(card.locator('.stage-pills')).toContainText(`第 ${level} 關`);
  await expect(card.locator('img')).toHaveAttribute('src',/expression-1$/);
  expect(await card.locator('img').evaluate(img=>img.decode().then(()=>img.naturalWidth))).toBe(320);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
 expect(errors).toEqual([]);
});

test('stage 108 map is tappable during a pause and only resumes a running battle',async({page,hasTouch})=>{
 const press=selector=>hasTouch?page.locator(selector).tap():page.locator(selector).click();
 await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({completed:107})),saveKey);
 await page.clock.install();
 await page.goto(entry);
 await press('#startBtn');
 await expect(page.locator('#storyTitle')).toHaveText('成都接任');
 await press('#storySkip');
 await expect(page.locator('#battle')).toBeVisible({timeout:30000});
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+650));
 const pause=page.locator('#pauseBtn'),map=page.locator('#campaignMapDialog'),food=page.locator('#food');
 const step=ms=>page.clock.runFor(ms);
 await press('#pauseBtn');
 await expect(pause).toHaveAttribute('aria-pressed','true');
 const pausedFood=await food.textContent();
 await press('#battleMenuButton');
 await press('#battleMapButton');
 await expect(map).toBeVisible();
 await expect(page.locator('#campaignMapRoute')).toHaveText('成都');
 await step(2400);
 await expect(food).toHaveText(pausedFood);
 await press('#campaignMapClose');
 await step(100);
 await expect(map).toBeHidden();
 await expect(pause).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#battleMapButton')).toBeFocused();
 await press('#battleMenuClose');
 await expect(page.locator('#resumeBtn')).toBeVisible();
 await step(1600);
 await expect(food).toHaveText(pausedFood);
 await press('#resumeBtn');
 await step(1600);
 await expect(pause).toHaveAttribute('aria-pressed','false');
 await expect(food).not.toHaveText(pausedFood);

 await press('#battleMenuButton');
 await press('#battleMapButton');
 await expect(map).toBeVisible();
 const mapFood=await food.textContent();
 await step(1600);
 await expect(food).toHaveText(mapFood);
 await press('#campaignMapClose');
 await step(1600);
 await expect(pause).toHaveAttribute('aria-pressed','false');
 await expect(food).not.toHaveText(mapFood);
});

test('stage 112 preserves messenger progress and retries the save before opening stage 113',async({page,hasTouch})=>{
 test.setTimeout(240000);
 const press=async(target,options)=>hasTouch?target.tap(options):target.click(options);
 const loc=selector=>page.locator(selector);
 const tap=(selector,options)=>press(loc(selector),options);
 const advance=ms=>page.clock.runFor(ms);
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(key=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:111,coins:150,weapons:{guanyu:2},inventory:{grain:2},battleRecords:{111:80},
   skillSeen:['liubei','guanyu','zhangfei'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
  }));
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,value){
   if(name===key&&window.blockSave)throw new DOMException('test quota','QuotaExceededError');
   return write.call(this,name,value);
  };
  Element.prototype.requestFullscreen=undefined;
 },saveKey);
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.dispatchBattle={level,mission:')});
 });
 await page.clock.install({time:new Date('2026-11-30T04:00:00Z')});
 await page.goto(entry);
 const battle=loc('#battle'),result=loc('#result'),objective=loc('#missionObjective'),group=loc('#civilianGroup');
 const routes=loc('#missionChoices [data-action=route]');
 const guards=['liubei','guanyu','zhangfei'];
 const state=()=>page.evaluate(()=>{
  const {level,time,mission,spawned,enemies,bossSpawned,lives}=window.dispatchBattle;
  return {level,time,lane:mission.lane,travel:mission.travel,rescued:mission.rescued,done:mission.done,enemyCount:enemies.length,spawned,cleared:bossSpawned&&enemies.length===0,lives};
 });
 async function deploy(key,lane){
  await tap(`#cards [data-hero=${key}]`);
  const road=loc('#lanes .lane').nth(lane);
  const width=await road.evaluate(node=>node.clientWidth);
  await press(road,{position:{x:Math.round(width*.6),y:25}});
 }
 async function start112(){
  await expect(loc('#storyTitle')).toHaveText('援軍解圍');
  await tap('#storySkip');
  await expect(battle).toBeVisible({timeout:45000});
  await loc('#battleSpeed').selectOption('2');
 }
 async function routeTo(index){
  await tap('#missionDrawerButton');
  await press(routes.nth(index));
  await expect(routes.nth(index)).toHaveAttribute('aria-pressed','true');
  await tap('#missionDrawerClose');
 }
 async function finishDispatch(){
  let waitingForEnemies=false;
  for(let i=0;i<115&&!await result.isVisible();i++){
   const progress=await state();
   if(progress.done&&!progress.cleared){
    waitingForEnemies=true;
    await expect(objective).toContainText('接應 3／3 隊使者');
    await expect(result).toBeHidden();
   }
   for(const [lane,id] of guards.entries()){
    const capacity=await loc('#lanes .lane').nth(lane).locator('.lane-capacity').textContent();
    const status=await loc(`#cards [data-hero=${id}] .card-status`).textContent();
    if(status==='可出戰'&&/^[012]／/.test(capacity))await deploy(id,lane);
    else if(/^[12]／/.test(capacity)&&await loc('#cards [data-hero=archer] .card-status').textContent()==='可增援')await deploy('archer',lane);
   }
   await advance(1000);
  }
  expect(waitingForEnemies).toBe(true);
  await expect(result).toHaveAttribute('data-outcome','victory');
  expect(await state()).toMatchObject({rescued:3,done:true,spawned:12,cleared:true,enemyCount:0});
 }
 async function campAndNext(coins,{buy=false,skip=false}={}){
  await advance(4200);
  if(await loc('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
  await tap('#resultNext');
  await expect(loc('#campTitle')).toContainText('援軍解圍');
  await expect(loc('#campCoins')).toHaveText(String(coins));
  await tap('#camp [data-talk=guanyu]');
  await expect(loc('#campTalkName')).toHaveText('費禕');
  await expect(loc('#campTalkText')).toContainText('使者已把消息送到各營');
  await tap('#campTalkNext');
  if(buy){
   await tap('[data-shop=items]');
   await tap('[data-buy=herb]');
   await expect(loc('#campCoins')).toHaveText(String(coins-25));
   await tap('#campShopBack');
  }
  await expect(loc('#campContinue')).toContainText('第十九章尾聲');
  await tap('#campContinue');
  await expect(loc('#storyChapter')).toContainText('第十九章');
  await expect(loc('#storyLine')).toContainText('曹爽率魏軍退去');
  if(skip)await tap('#storySkip');
  else{
   const pages=Number((await loc('#storyCount').textContent()).split('/')[1]);
   for(let i=1;i<pages;i++)await tap('#storyNext');
   await expect(loc('#storyNext')).toHaveText('下一段故事 →');
   await tap('#storyNext');
  }
  await expect(loc('#storyTitle')).toHaveText('涪城新訊');
  await expect(loc('#storyChapter')).toContainText('第二十章');
  await expect(loc('#journeyIntro .journey-army')).toHaveAttribute('data-person','費禕');
 }

 const before=await save();
 await expect(loc('#chapterDots [data-level="113"]')).toBeDisabled();
 await tap('#startBtn');
 await start112();
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 await deploy('liubei',0);
 await deploy('guanyu',1);
 await advance(1300);
 const middle=await state();
 expect(middle.lane).toBe(1);
 expect(middle.travel).toBeGreaterThan(0);
 await expect(group).toBeVisible();
 const left=()=>group.evaluate(node=>node.style.left);
 const top=()=>group.evaluate(node=>node.style.top);
 const x=await left(),y=await top();
 await routeTo(0);
 expect(await state()).toMatchObject({lane:0,travel:middle.travel,rescued:0});
 expect(await left()).toBe(x);
 expect(await top()).not.toBe(y);
 await advance(450);
 const upper=await state();
 expect(upper.travel).toBeGreaterThan(middle.travel);

 await routeTo(2);
 expect(await state()).toMatchObject({lane:2,travel:upper.travel,rescued:0});
 await expect(objective).toContainText('請派一名友軍到下路');
 await advance(1200);
 expect((await state()).travel).toBe(upper.travel);
 await expect(loc('#cards [data-hero=archer] .card-status')).toHaveText('可增援');
 await deploy('archer',2);
 await expect(loc('#units .ally[data-lane="2"]')).toHaveCount(1);
 await advance(500);
 expect((await state()).travel).toBeGreaterThan(upper.travel);

 await tap('#missionDrawerButton');
 await tap('#pauseBtn');
 await expect(loc('#pauseOverlay')).toBeVisible();
 await advance(100);
 await expect(objective).toContainText('已暫停，保留進度');
 for(const route of await routes.all())await expect(route).toBeDisabled();
 const paused=await state(),pausedX=await left();
 await advance(2200);
 expect(await state()).toEqual(paused);
 expect(await left()).toBe(pausedX);
 await tap('#resumeBtn');
 await advance(350);
 expect((await state()).travel).toBeGreaterThan(paused.travel);
 await tap('#missionDrawerClose');

 await page.evaluate(()=>window.blockSave=true);
 await finishDispatch();
 await expect(loc('#resultEarned')).toHaveText('+80');
 await expect(loc('#resultBalance')).toHaveText('230');
 await expect(loc('#resultSaved')).toContainText('尚未保存');
 await tap('#resultRetrySave');
 await expect(loc('#resultRetrySave')).toBeVisible();
 expect(await save()).toEqual(before);
 await page.evaluate(()=>window.blockSave=false);
 await tap('#resultRetrySave');
 await expect(loc('#resultRetrySave')).toBeHidden();
 await expect(loc('#resultSaved')).toContainText('已保存');
 const first=await save();
 expect(first).toMatchObject({completed:112,coins:230,weapons:{guanyu:2},inventory:{grain:2},heroGrowth:{liubei:{xp:20}},battleRecords:{111:80,112:expect.any(Number)}});

 await campAndNext(230,{buy:true});
 await tap('#storySkip');
 await expect(battle).toBeVisible({timeout:45000});
 expect(await state()).toMatchObject({level:113});
 await expect(objective).toContainText('安頓三處');
 await deploy('liubei',0);
 await tap('#missionDrawerButton');
 await press(loc('#missionChoices [data-action=site]').first());
 await advance(750);
 await expect(objective).toContainText(/糧冊・上路 · 整備中 [1-9]\d*%/);

 await page.reload();
 await expect(loc('#homeProgress')).toContainText('下一站：涪城新訊');
 const afterCamp=await save();
 expect(afterCamp).toMatchObject({completed:112,coins:205,weapons:{guanyu:2},inventory:{grain:2,herb:1},battleRecords:first.battleRecords});
 await tap('#chapterPicker summary');
 await tap('#chapterTabs [data-chapter="19"]');
 await tap('#chapterDots [data-level="112"]');
 await start112();
 await finishDispatch();
 await expect(loc('#resultEarned')).toHaveText('+0');
 await expect(loc('#resultRetrySave')).toBeHidden();
 const replay=await save();
 expect(replay).toMatchObject({completed:112,coins:205,weapons:{guanyu:2},inventory:{grain:2,herb:1},heroGrowth:{liubei:{xp:40}}});
 expect(replay.battleRecords[112]).toBeLessThanOrEqual(first.battleRecords[112]);
 await campAndNext(205,{skip:true});
 await page.reload();
 await expect(loc('#homeProgress')).toContainText('下一站：涪城新訊');
 expect(await save()).toEqual(replay);
 expect(errors).toEqual([]);
});
