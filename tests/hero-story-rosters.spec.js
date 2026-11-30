const {test,expect}=require('@playwright/test');
const entry=process.env.HERO_TEST_ENTRY||'/hero/';
const saveKey='heroLegendProgress_v1';

const scenarios=[
 {level:31,chapter:6,leader:'曹操',locked:'dianwei',name:'典韋',replace:'caohong',choose:'xuhuang',picked:'徐晃',lanes:4,size:3,next:'陳地迎敵'},
 {level:57,chapter:10,leader:'周瑜',locked:'zhouyu',name:'周瑜',replace:'lusu',choose:'lvmeng',picked:'呂蒙',lanes:5,size:4,next:'赤壁撤軍'},
 {level:98,chapter:17,leader:'趙雲',locked:'zhaoyun',name:'趙雲',replace:'wangping',choose:'weiyan',picked:'魏延',lanes:4,size:3,next:'陳倉糧盡'}
];

for(const scenario of scenarios)test(`stage ${scenario.level} selects, fights, settles, upgrades and retains its own lineup`,async({page,hasTouch})=>{
 const {level,chapter,leader,locked,replace,choose,picked,lanes,size,next}=scenario;
 const tap=locator=>hasTouch?locator.tap():locator.click();
 const click=selector=>tap(page.locator(selector));
 const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(({level,saveKey})=>{
  if(!localStorage.getItem(saveKey)){
   localStorage.setItem(saveKey,JSON.stringify({completed:level-1,coins:500,weapons:{liubei:2},
    armyWeapons:{cao:{liubei:1},sun:{guanyu:2}},inventory:{grain:2},battleLanes:3,storyTeams:{[level]:{lanes:3}}}));
  }
  Element.prototype.requestFullscreen=undefined;
 },{level,saveKey});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const res=await route.fetch();
  await route.fulfill({response:res,body:(await res.text()).replace('return {level,mission:','return window.rosterTestBattle={level,mission:')});
 });
 await page.goto(entry);
 await click('#startBtn');
 await click('#storySkip');
 const picker=page.locator('#deployment');
 await expect(picker).toBeVisible();
 await expect(picker.locator(`[data-choose="${locked}"]`)).toHaveText('劇情出戰');
 await expect(picker.locator(`[data-choose="${locked}"]`)).toBeDisabled();
 const sizes=picker.getByRole('combobox',{name:'武將名額'});
 await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
 await expect(picker.getByRole('combobox')).toHaveCount(1);
 await expect(sizes).toHaveValue(String(size));
 await click(`#deployment [data-choose="${replace}"]`);
 await click(`#deployment [data-choose="${choose}"]`);
 await click('#deploymentStart');
 await expect(page.locator('#battle')).toBeVisible({timeout:45000});
 await expect(page.locator('#lanes .lane')).toHaveCount(lanes);
 await expect(page.locator('#cards [data-hero=liubei]')).toContainText(leader);
 await expect(page.locator('#cards').getByText(picked,{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.rosterTestBattle.team.length)).toBe(size);
 await page.evaluate(()=>{window.rosterTestBattle.food=300;window.rosterTestBattle.nextSpawn=999;});
 await click('#cards [data-hero=liubei]');
 await tap(page.locator('#lanes .lane').first());
 await expect(page.locator('.ally[data-kind=liubei]')).toHaveAttribute('aria-label',new RegExp(leader));
 if(level!==31){
  await expect(page.locator('.ally[data-kind=liubei] .sprite-upper')).toHaveAttribute('src',/portraits\/expressions/);
 }
 await expect(page.locator('#skillIntro')).toBeVisible();
 await expect(page.locator('#skillIntroTitle')).toContainText(leader);
 await click('#skillIntroContinue');
 await click('#battleMenuButton');
 await click('#skillGuideButton');
 await expect(page.locator('#skillGuide select')).toHaveValue('story');
 await expect(page.locator('#skillGuide .skill-guide-list')).toContainText(picked);
 await click('#skillGuide header button');
 if(await page.locator('#battleMenuClose').isVisible())await click('#battleMenuClose');
 await click('#pauseBtn');
 const before=await page.evaluate(()=>window.rosterTestBattle.time);
 await expect(page.locator('#resumeBtn')).toBeVisible();
 expect(await page.evaluate(()=>window.rosterTestBattle.time)).toBe(before);
 await click('#resumeBtn');
 await page.evaluate(async level=>{
  const e=await import(new URL('engine.mjs?v=xingshi-taoxi-audit-1',location.href));
  const {historyAction}=await import(new URL('history-missions.mjs?v=five-commanders-1',location.href));
  const b=window.rosterTestBattle;
  b.bossSpawned=true;b.enemies=[];
  if(level===57){
   b.mission.travel=1;b.mission.done=true;
  }else{
   b.food=300;
   const guard=level===98?'guanyu':'zhangfei';
   e.deploy(b,guard,1);
   b.mission.withdrawAt=b.time;
   historyAction(b,'retreat');
  }
 },level);
 await expect(page.locator('#result')).toHaveAttribute('data-outcome','victory');
 expect((await saved()).completed).toBe(level);
 expect((await saved()).heroGrowth[level===31?'caocao':locked].xp).toBe(20);
 expect((await saved()).storyTeams[level]).toMatchObject({count:size});
 expect((await saved()).storyTeams[level].lanes).toBeUndefined();
 expect((await saved()).battleLanes).toBeUndefined();
 await click('#resultNext');
 await expect(page.locator('#campHeroes')).toContainText(picked);
 await click('[data-shop=weapons]');
 await click(`[data-buy-hero="${choose}"]`);
 expect((await saved()).heroGrowth[choose].weapon).toBe(1);
 expect((await saved()).weapons.liubei).toBe(2);
 await click('#campContinue');
 await click('#storySkip');
 await expect(page.locator('#storyTitle')).toHaveText(next);
 await page.reload();
 await click('#chapterPicker summary');
 await click(`#chapterTabs [data-chapter="${chapter}"]`);
 await click(`#chapterDots [data-level="${level}"]`);
 await click('#storySkip');
 await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
 await expect(picker.locator(`[data-choose="${choose}"]`)).toHaveAttribute('aria-pressed','true');
 expect((await saved()).heroGrowth[choose].weapon).toBe(1);
 expect(errors).toEqual([]);
});

test('people book names the playable chapters and shows the new skills',async({page,hasTouch,baseURL})=>{
 const tap=locator=>hasTouch?locator.tap():locator.click();
 await page.goto(new URL('people.html',new URL(entry,baseURL)).href);
 for(const {name,level} of scenarios){
  await page.locator('#peopleSearch').fill(name);
  const card=page.locator(`[data-person="${name}"]`);
  await tap(card.getByRole('button',{name:'遊戲技能'}));
  const dialog=page.getByRole('dialog',{name,exact:true});
  await expect(dialog).toContainText(`第 ${level} 關`);
  await expect(dialog.locator('.skill-list')).toContainText('主動');
  await tap(dialog.getByRole('button',{name:'關閉'}));
 }
});

test('story determines the fronts after replaying wider and narrower stages with an old save',async({page,hasTouch})=>{
 const tap=selector=>hasTouch?page.locator(selector).tap():page.locator(selector).click();
 const team=['caoren','xiahouyuan','yujin','caocao','xiahoudun'];
 await page.addInitScript(({saveKey,team})=>{
  if(!localStorage.getItem(saveKey)){
   localStorage.setItem(saveKey,JSON.stringify({completed:138,battleLanes:5,caoTeam:team,heroGrowth:{caoren:{xp:30,weapon:1}}}));
  }
  Element.prototype.requestFullscreen=undefined;
 },{saveKey,team});

 for(const {chapter,level,lanes,size} of [
  {chapter:7,level:36,lanes:3,size:3},
  {chapter:9,level:47,lanes:5,size:5},
  {chapter:21,level:124,lanes:5,size:3},
  {chapter:24,level:138,lanes:4,size:3}
 ]){
  await page.goto(entry);
  await tap('#chapterPicker summary');
  await tap(`#chapterTabs [data-chapter="${chapter}"]`);
  await tap(`#chapterDots [data-level="${level}"]`);
  await tap('#storySkip');
  if(size){
   const picker=page.locator('#deployment');
   await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
   await expect(picker.getByRole('combobox')).toHaveCount(lanes===3?0:1);
   if(level===47){
    await picker.getByRole('combobox',{name:'武將名額'}).selectOption('3');
    await expect(picker.locator('.deployment-layout')).toHaveText('本關戰線：5 路');
   }
   await tap('#deploymentStart');
  }
  await expect(page.locator('#battle')).toBeVisible({timeout:45000});
  await expect(page.locator('#lanes .lane')).toHaveCount(lanes);
  await expect(page.locator('#cards [data-hero=hero4]')).toHaveCount(0);
  await expect(page.locator('#cards [data-hero=shield]')).toHaveCount(1);
  if(level>=124){
   await tap('#cards [data-hero=shield]');
   const lastLane=page.locator('#lanes .lane').last();
   const position={x:40,y:25};
   if(hasTouch)await lastLane.tap({position});else await lastLane.click({position});
   await expect(page.locator('.ally[data-kind=shield]')).toHaveCount(1);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const state=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
  expect(state.battleLanes).toBeUndefined();
  expect(state.heroGrowth.caoren).toEqual({xp:30,weapon:1});
  if(level===36)expect(state.caoTeam).toEqual(team);
 }
});
