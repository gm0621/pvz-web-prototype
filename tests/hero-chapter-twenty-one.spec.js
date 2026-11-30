const {test,expect}=require('@playwright/test');
const entry=process.env.HERO_TEST_ENTRY||'/hero/';
const jiangWeiExperience={118:0,119:20,122:40,124:60};
const saveKey='heroLegendProgress_v1';
const stages=[
 {name:'段谷撤兵',route:'鍾題 → 段谷',leader:'姜維',guest:'姜維',opponent:'鄧艾',marker:true,kind:'withdraw',year:256,outcome:'蜀軍在段谷戰敗'},
 {name:'芒水相持',route:'駱谷 → 芒水一帶',leader:'姜維',guest:'姜維',opponent:'鄧艾',kind:'pass-defense',year:257,outcome:'兩軍在芒水一帶相持'},
 {name:'侯和退屯',route:'侯和 → 沓中',leader:'姜維',guest:'姜維',opponent:'鄧艾',kind:'supply',year:262,outcome:'姜維在侯和失利後留駐沓中'},
 {name:'沓中脫身',route:'沓中 → 陰平',leader:'姜維',guest:'廖化',opponent:'鄧艾',kind:'withdraw',year:263,outcome:'姜維趕過陰平橋頭'},
 {name:'漢壽會師',route:'陰平 → 漢壽',leader:'姜維',guest:'張翼',opponent:'鍾會',kind:'pass-defense',year:263,outcome:'退下來的蜀軍會合'},
 {name:'劍閣守關',route:'漢壽 → 劍閣',leader:'姜維',guest:'張翼',opponent:'鍾會',marker:true,kind:'pass-defense',year:263,outcome:'劍閣擋住了鍾會'}
];

test('stage 118 continues through Jiange and keeps campaign saves on touch screens',async({page,baseURL})=>{
 test.setTimeout(300000);
 const {expressionPortrait}=await import('../hero/portrait-expressions.mjs');
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(key=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:118,coins:150,weapons:{guanyu:2},inventory:{grain:2},
   skillSeen:['liubei','guanyu','zhangfei','jiangwei','zhangyi','liaohua','xiahouba'].flatMap(id=>[1,3,5,7,10].map(level=>id+':'+level))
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
 const commander=page.locator('#deployment article:has([data-choose=jiangwei])');
 const readSave=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 async function queueFinalWave(){
  await page.evaluate(()=>{
   const battle=window.chapterBattle;
   battle.spawned=11;
   battle.nextSpawn=battle.time+2;
  });
 }
 async function controlledBattle(waitForWaves=false,growth){
  await tap('#storySkip');
  if(growth){
   const {xp,rank,lanes,fourth}=growth;
   const fixed=commander.locator('[data-choose=jiangwei]');
   await expect(fixed).toBeDisabled();
   await expect(fixed).toHaveAttribute('aria-pressed','true');
   await expect(commander).toContainText(`經驗 ${xp} · 兵器 ${rank}/3`);
   await expect(page.locator('#deployment .deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
   if(fourth){
    const sizes=page.getByRole('combobox',{name:'武將名額'});
    expect(await sizes.locator('option').evaluateAll(options=>options.map(option=>option.value))).toEqual(['3','4']);
    await sizes.selectOption('4');
    await expect(page.locator('#deploymentStart')).toBeDisabled();
    await tap('#deployment [data-choose=dongjue]');
   }
   await tap('#deploymentStart');
  }
  await expect(page.locator('#battle')).toBeVisible({timeout:25000});
  await expect(page.locator('#battleTitle')).toContainText('蜀漢軍');
  if(growth){
   await expect(page.locator('.lane')).toHaveCount(growth.lanes);
   if(growth.fourth)await expect(page.locator('#cards [data-hero=hero4]')).toContainText('董厥');
   expect(await page.evaluate(()=>({
    id:window.chapterBattle.roster.liubei.heroId,
    rank:window.chapterBattle.weapons.liubei,
    skills:window.chapterBattle.roster.liubei.skills.map(skill=>[skill.name,skill.level,skill.mp])
   }))).toEqual({id:'jiangwei',rank:growth.rank,skills:[['擋在關口',1,20],['回槍反擊',3,40],['劍閣不退',7,50]]});
  }
  expect((await readSave()).weapons.guanyu).toBe(2);
  await page.locator('#battleSpeed').selectOption('2');
  // Only enemy waves and starting food are sandboxed. Mission and save paths run through UI.
  await page.evaluate(wait=>{
   const battle=window.chapterBattle;
   battle.bossSpawned=!wait;
   battle.nextSpawn=Infinity;
   battle.food=300;
  },waitForWaves);
  const generals=page.locator('#cards .card:visible');
  for(let lane=0;lane<3;lane++){
   await generals.nth(lane).tap();
   await page.locator('.lane').nth(lane).tap({position:{x:40,y:25}});
   await advance(200);
  }
 }
 async function withdraw(){
  await advance(4400);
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
  await expect(page.locator('#missionChoices [data-action=retreat]')).toBeDisabled();
  await page.evaluate(()=>{
   const battle=window.chapterBattle;
   battle.spawned=8;
   battle.bossSpawned=false;
   battle.nextSpawn=battle.time+1;
  });
  await advance(1000);
  if(await page.locator('#pauseOverlay[data-reminder]').isVisible()){await tap('#resumeBtn');await advance(100)}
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
 async function checkRouteInset(scope,route){
  const map=page.locator(scope+' .route-inset');
  await expect(map.locator('.route-inset-role')).toHaveText(['起點','終點']);
  await expect(map.locator('.route-inset-place')).toHaveText(route.split(' → '));
  await expect(map.locator('.route-inset-arrow')).toBeVisible();
  const clear=await map.evaluate(svg=>{
   const frame=svg.getBoundingClientRect();
   const badge=svg.querySelector('.route-inset-direction');
   const leader=svg.querySelector('.map-leader');
   const leaderCircle=leader.querySelector('circle');
   const shapes=[...svg.querySelectorAll('.route-inset-stop rect,.map-person circle'),badge];
   const boxes=shapes.map(node=>node.getBoundingClientRect());
   const center=badge.parentElement.transform.baseVal.consolidate().matrix;
   const clearance=badge.r.baseVal.value+leaderCircle.r.baseVal.value;
   const separates=point=>Math.hypot(point.x-center.e,point.y-center.f)>=clearance;
   const trail=svg.querySelector('.journey-trail');
   if(trail){
    const length=trail.getTotalLength();
    if(!Array.from({length:41},(_,i)=>trail.getPointAtLength(length*i/40)).every(separates))return false;
   }
   const inside=boxes.every(box=>box.left>=frame.left&&box.right<=frame.right&&box.top>=frame.top&&box.bottom<=frame.bottom);
   const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const pose=leader.transform.baseVal.consolidate().matrix;
   return inside&&separates({x:pose.e,y:pose.f})&&boxes.every((box,i)=>boxes.slice(i+1).every((other,j)=>
    (shapes[i]===leaderCircle&&shapes[i+j+1]===badge)||!overlaps(box,other)
   ));
  });
  expect(clear).toBe(true);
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
 await expect(page.locator('#homeProgress')).toContainText('118 / 142');
 await expect(page.locator('#homeChapterCount')).toHaveText('主篇 142 關');
 await expect(page.locator('#homeStageCount')).toHaveText('番外 30 關');
 await expect(page.locator('#chapterDots [data-level="120"]')).toBeDisabled();
 await choose(20,118);
 await expect(page.locator('#storyTitle')).toHaveText('洮西收兵');
 await controlledBattle(false,{xp:0,rank:0,lanes:3});
 await withdraw();
 await advance(300);
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 expect((await readSave()).heroGrowth.jiangwei).toEqual({xp:20,weapon:0});
 await camp();
 await expect(page.locator('#campContinue')).toContainText('第二十章尾聲');
 await tap('#campContinue');
 await expect(page.locator('#storyLine')).toContainText('陳泰解了狄道之圍');
 await tap('#storySkip');

 for(const [index,stage] of stages.entries()){
  const level=119+index;
  await expect(page.locator('#storyTitle')).toHaveText(stage.name);
  await expect(page.locator('#storyChapter')).toContainText('第二十一章');
  await expect(page.locator('#journeyIntro h3')).toContainText(stage.route);
  if(level===124){
   await advance(4400);
   await expect(page.locator('#journeyIntro')).toHaveAttribute('data-arrived','true');
  }
  await checkRouteInset('#journeyIntro',stage.route);
  await expect(page.locator('#journeyIntro .journey-army')).toHaveAttribute('data-person',stage.leader);
  await expect(page.locator('#journeyIntro .journey-army image')).toHaveAttribute('href',expressionPortrait(stage.leader));
  await tap('#storyMore');
  await tap('.history-toggle');
  await expect(page.locator('#historyLesson [aria-current=step]')).toContainText(String(stage.year));
  await expect(page.locator('#taskPortrait')).toHaveAttribute('alt',stage.guest);
  if(level===124){
   const atlas=page.locator('.history-roster img');
   expect(await atlas.evaluateAll(images=>images.map(image=>image.alt))).toEqual(['姜維','廖化','張翼','董厥','鍾會','鄧艾']);
   for(const img of await atlas.all())await img.evaluate(node=>node.decode());
  }
  await tap('#historyLesson details summary');
  await expect(page.locator('.history-sources a').first()).toBeVisible();
  await expect(page.locator('.history-sources a').first()).toHaveAttribute('href',/wikisource/);
  await tap('#storyDetails header button');
  const xp=jiangWeiExperience[level],rank=level>119?1:0;
  const growth=xp===undefined?undefined:{xp,rank,lanes:level===124?5:4,fourth:level===122};
  await controlledBattle(stage.kind==='pass-defense',growth);

  await tap('#battleMenuButton');
  await tap('#battleMapButton');
  await expect(page.locator('#campaignMapRoute')).toHaveText(stage.route);
  await checkRouteInset('#campaignMapCanvas',stage.route);
  await expect(page.locator('#campaignMapPeriod')).toHaveText(`${stage.year} 年・蜀漢軍`);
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

  if(level===124)await page.evaluate(()=>window.blockSave=true);
  if(stage.kind==='supply'){
   for(const [lane,name] of ['山口','谷道','沓中營地'].entries()){
    await expect(page.locator('.lane[data-supply-route=true]')).toHaveAttribute('data-lane',String(lane));
    await expect(page.locator('#missionQuick')).toContainText(name);
    await tap('#missionQuickAction');
    await expect(page.locator('#supplyCart')).toContainText(`糧車 ${lane+1}／3`);
    await advance(6200);
    expect((await snapshot()).mission.delivered).toBe(lane+1);
   }
  }
  else if(stage.kind==='pass-defense'){
   await expect(page.locator('#missionQuick')).toContainText(level===124?'第 1／3 波 · 第 1路來敵':'第 1／3 波 · 上路來敵');
   await tap('#pauseBtn');
   const frozen=await snapshot();
   await advance(900);
   expect(await snapshot()).toEqual(frozen);
   await tap('#pauseBtn');
   await queueFinalWave();
   await advance(100);
   await expect(page.locator('#missionQuick')).toContainText(level===124?'第 3／3 波 · 第 3路來敵':'第 3／3 波 · 中路來敵');
   await expect(page.locator('.lane').nth(level===124?2:1)).toHaveAttribute('data-threat','true');
   await expect(page.locator('#result')).toBeHidden();
   await advance(31000);
  }else if(stage.kind==='withdraw'){
   await withdraw();
  }

  await advance(300);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  await expect(page.locator('#resultText')).toContainText(stage.outcome);
  if(level===124){
   await expect(page.locator('#resultRetrySave')).toBeVisible();
   expect(await readSave()).toMatchObject({completed:123,coins:490,heroGrowth:{jiangwei:{xp:60,weapon:1}}});
   while(await page.locator('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
   await page.evaluate(()=>window.blockSave=false);
   await tap('#resultRetrySave');
  }
  expect(await readSave()).toMatchObject({completed:level,coins:230+80*index-(level>119?60:0),weapons:{guanyu:2},inventory:{grain:2}});
  if(growth)expect((await readSave()).heroGrowth.jiangwei).toEqual({xp:xp+20,weapon:rank});
  await camp();
  await expect(page.locator('#campTitle')).toContainText(stage.name);
  await tap('[data-talk=guanyu]');
  const portrait=page.locator('#campTalkPortrait');
  await expect(portrait).toHaveAttribute('alt',stage.guest);
  await expect(portrait).toHaveAttribute('src',expressionPortrait(stage.guest));
  await portrait.evaluate(img=>img.decode());
  await tap('#campTalkNext');
  if(level===119){
   await tap('[data-shop=weapons]');
   await tap('[data-buy-hero=jiangwei]');
   await expect(page.locator('#campCoins')).toHaveText('170');
   expect((await readSave()).heroGrowth.jiangwei).toEqual({xp:40,weapon:1});
   await tap('#campShopBack');
  }
  if(level===124){
   await tap('[data-shop=items]');
   await tap('[data-buy=herb]');
   await expect(page.locator('#campCoins')).toHaveText('545');
   await tap('#campShopBack');
   await expect(page.locator('#campContinue')).toContainText('第二十一章尾聲');
  }
  await tap('#campContinue');
  if(level===124)await expect(page.locator('#storyLine')).toContainText('劍閣擋住了鍾會');
  await tap('#storySkip');
 }

 await expect(page.locator('#storyTitle')).toHaveText('陰平越險');
 await page.reload();
 await expect(page.locator('#homeProgress')).toContainText('124 / 142');
 const cleared={completed:124,coins:545,weapons:{guanyu:2},inventory:{grain:2,herb:1}};
 expect(await readSave()).toMatchObject(cleared);
 const best=(await readSave()).battleRecords[124];
 await choose(21,124);
 await controlledBattle(true,{xp:80,rank:1,lanes:5});
 await tap('#cards [data-hero=liubei]');
 await expect(page.locator('#activeSkills [data-skill="1"]')).toContainText('回槍反擊');
 await expect(page.locator('#activeSkills [data-skill="1"]')).toBeEnabled();
 await expect(page.locator('#activeSkills [data-skill="2"]')).toBeHidden();
 await queueFinalWave();
 await advance(31000);
 await expect(page.locator('#resultEarned')).toHaveText('+0');
 await expect(page.locator('#resultRecordBest')).toContainText('個人最佳');
 expect(await readSave()).toMatchObject({...cleared,battleRecords:{124:best},heroGrowth:{jiangwei:{xp:100,weapon:1}}});

 await page.goto(new URL('people.html',new URL(entry,baseURL)).href,{waitUntil:'domcontentloaded'});
 for(const [query,name,levels] of [['士載','鄧艾',[119,120,121,122,124]],['士季','鍾會',[122,123,124]],['元儉','廖化',[119,122,123,124]],['伯恭','張翼',[119,122,123,124]]]){
  await page.locator('#peopleSearch').fill(query);
  const card=page.locator(`[data-person="${name}"]`);
  const chapterAppearances=card.locator('.stage-pills span').filter({hasText:/第 (119|12[0-4]) 關/});
  await expect(chapterAppearances).toHaveText(levels.map(level=>new RegExp(`第 ${level} 關`)));
  await expect(card.locator('img')).toHaveAttribute('src',expressionPortrait(name));
  expect(await card.locator('img').evaluate(img=>img.decode().then(()=>img.naturalWidth))).toBe(320);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
 expect(await readSave()).toMatchObject(cleared);
 expect(errors).toEqual([]);
});
