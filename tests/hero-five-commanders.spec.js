const {test,expect}=require('@playwright/test');
const entry=process.env.HERO_TEST_ENTRY||'/hero/';
const key='heroLegendProgress_v1';
const cases=[
 {level:75,lanes:3,id:'huangzhong',name:'黃忠',skill:'高地一箭',remove:'liubei',add:'zhaoyun',next:'漢中歸劉'},
 ...[0,1].map(first=>({level:80,lanes:5,id:'xuhuang',name:'徐晃',skill:'劈開缺口',remove:'caocao',add:'xiahoudun',next:'江陵失守',first})),
 {level:97,lanes:4,id:'wangping',name:'王平',skill:'收攏散兵',remove:'chenshi',add:'zhugeliang',next:'箕谷收兵'},
 {level:98,lanes:4,id:'zhaoyun',name:'趙雲',skill:'子龍開路',remove:'wangping',add:'weiyan',next:'陳倉糧盡'},
 {level:111,lanes:4,id:'wangping',name:'王平',skill:'收攏散兵',remove:'liaohua',add:'dongjue',next:'援軍解圍',carry:[17,98,'zhangfei'],fourth:'liaohua'},
 {level:118,lanes:3,id:'jiangwei',name:'姜維',skill:'擋在關口',remove:'zhangyi',add:'liaohua',next:'段谷撤兵',carry:[21,124,'liubei']},
 {level:119,lanes:4,id:'jiangwei',name:'姜維',skill:'擋在關口',remove:'liaohua',add:'dongjue',next:'芒水相持',carry:[20,118,'liubei'],route:'鍾題 → 段谷',mapRole:'姜維帶隊',fourth:'liaohua'},
 {level:122,lanes:4,id:'jiangwei',name:'姜維',skill:'擋在關口',remove:'zhangyi',add:'dongjue',next:'漢壽會師',carry:[21,124,'liubei'],route:'沓中 → 陰平',mapRole:'退向陰平'},
 {level:124,lanes:5,id:'jiangwei',name:'姜維',skill:'擋在關口',remove:'liaohua',add:'dongjue',next:'陰平越險'},
 {level:138,lanes:4,id:'lukang',name:'陸抗',skill:'圍線加盾',remove:'wuyan',add:'zhuwan',next:'襄陽交印'}
];

for(const {level,lanes,id,name,skill,remove,add,next,first,carry,route,mapRole,fourth} of cases)test(`stage ${level}${first===undefined?'':first===0?' outer camp first':' gate first'} confirms commander, mission and saved growth`,async({page,hasTouch})=>{
 const tap=(selector,options)=>hasTouch?page.locator(selector).tap(options):page.locator(selector).click(options);
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const chapters={75:13,80:14,97:17,98:17,111:19,118:20,119:21,122:21,124:21,138:24};
 const previous=({97:98,118:124,122:124})[level]??level-1;
 const completed=Math.max(level,previous);
 const retreat=[97,98,118,119,122].includes(level);
 const [coach,coachName,coachSkill,effect]=({
  97:['wangping','王平','收攏散兵','shield'],98:['dengzhi','鄧芝','接應傷兵','heal'],
  118:['xiahouba','夏侯霸','回身擋敵','push']
 })[level]??['dongjue','董厥','照看傷兵','heal'];
 const linked=carry??(level===97?[17,98,'zhangfei']:level===80&&first===0?[6,31,'zhangfei']:null);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const read=expression=>page.evaluate(expression);
 const advance=ms=>page.clock.runFor(ms);
 await page.clock.install();
 await page.addInitScript(({key,previous,id,level})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:previous,coins:400,battleLanes:3,
   weapons:{liubei:2},armyWeapons:{cao:{liubei:3},sun:{guanyu:1}},
   heroGrowth:{[id]:{xp:30,weapon:1},...(level===118?{xiahouba:{xp:405,weapon:1}}:{})},
   storyTeams:{31:{lanes:5,count:3,team:['xuhuang','xuhuang']},98:{lanes:3,count:3,team:['wangping','wangping']}},
   skillSeen:[id+':1','caocao:1','dianwei:1','zhaoyun:1','dengzhi:1','xiahouba:1','xiahouba:3','xiahouba:5','xiahouba:7']
  }));
  Element.prototype.requestFullscreen=undefined;
 },{key,previous,id,level});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('return {level,mission:','return window.commanderBattle={level,mission:');
  await route.fulfill({response,body});
 });
 await page.goto(entry);
 async function openStage(chapter,stage){
  await expect(page.locator('#startBtn')).toBeEnabled({timeout:30000});
  await tap('#chapterPicker summary');
  await tap(`#chapterTabs [data-chapter="${chapter}"]`);
  await tap(`#chapterDots [data-level="${stage}"]`);
 }
 if(previous>=level)await openStage(chapters[level],level);else await tap('#startBtn');
 await expect(page.locator('#journeyIntro .map-leader')).toContainText(name);
 if(mapRole)await expect(page.locator('#journeyIntro')).toContainText(mapRole);
 await tap('#storySkip');
 const picker=page.locator('#deployment'),commander=picker.locator(`[data-choose=${id}]`);
 await expect(commander).toHaveText('劇情出戰');
 await expect(commander).toBeDisabled();
 await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
 await expect(picker.getByRole('combobox')).toHaveCount(lanes===3?0:1);
 if(lanes>3){
  const sizes=picker.getByRole('combobox',{name:'武將名額'});
  const initial=await sizes.inputValue();
  await sizes.selectOption(String(Number(initial)+1));
  await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
  await expect(picker.locator('#deploymentStart')).toBeDisabled();
  if(!fourth)await sizes.selectOption(initial);
 }
 const card=picker.locator('article').filter({has:page.locator(`[data-choose=${id}]`)});
 if(mapRole){
  const before=await save(),demo=card.getByRole('button',{name:'看姜維出招'});
  await expect(card).toContainText('替隊友爭取時間');
  if(hasTouch)await demo.tap();else await demo.click();
  await expect(page.locator('#skillPreview h2')).toHaveText('姜維 · 擋在關口');
  await expect(page.locator('#skillPreview .practice-report')).toContainText('敵軍暫時無法行動');
  await tap('#skillPreview [data-close]');
  await expect(demo).toBeFocused();
  expect(await save()).toEqual(before);
  const healer=picker.locator('article:has([data-choose=dongjue])');
  await expect(healer.getByAltText('董厥')).toHaveAttribute('src',/dong-jue-single\.webp/);
  const healingDemo=healer.getByRole('button',{name:'看董厥出招'});
  if(hasTouch)await healingDemo.tap();else await healingDemo.click();
  await expect(page.locator('#skillPreview .practice-report')).toContainText('友軍回復');
  await tap('#skillPreview [data-close]');
  expect(await save()).toEqual(before);
 }
 if(hasTouch)await card.locator('summary').tap();else await card.locator('summary').click();
 await tap(`[data-preview="${id}:active:1"]`);
 await expect(page.locator('#skillPreview h2')).toContainText(skill);
 await tap('#skillPreview [data-close]');
 await tap(`[data-choose=${remove}]`);
 await tap(`[data-choose=${add}]`);
 if(fourth){
  await expect(picker.locator('#deploymentStart')).toBeDisabled();
  await tap(`[data-choose=${fourth}]`);
 }
 await tap('#deploymentStart');

 await expect(page.locator('#battle')).toBeVisible({timeout:45000});
 await expect(page.locator('#lanes .lane')).toHaveCount(lanes);
 await expect(page.locator('#cards [data-hero=liubei]')).toContainText(name);
 if(fourth)await expect(page.locator('#cards [data-hero=hero4]')).toContainText('廖化');
 await page.clock.pauseAt(await read(()=>Date.now()+800));
 await page.locator('#battleSpeed').selectOption('2');
 await read(()=>{const b=window.commanderBattle;b.food=300;b.nextSpawn=Infinity});
 async function deploy(key,lane,x=40){
  await tap(`#cards [data-hero=${key}]`);
  await tap(`#lanes [data-lane="${lane}"]`,{position:{x,y:24}});
  await advance(50);
  if(await page.locator('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
 }

 await deploy('liubei',0);
 await expect(page.locator('#units .ally[data-kind=liubei]')).toHaveAttribute('aria-label',new RegExp(name));
 const state=await read(()=>({id:commanderBattle.roster.liubei.heroId,weapon:commanderBattle.weapons.liubei}));
 expect(state).toEqual({id,weapon:1});
 await tap('#cards [data-hero=liubei]');
 const active=page.locator('#activeSkills [data-skill="0"]');
 await expect(active).toContainText(skill);
 await expect(active).toHaveAccessibleName(/20 MP/);
 const shieldSkill=[97,111,138].includes(level);
 if(!shieldSkill){
  await tap('#activeSkills [data-skill="0"]');
  expect(await read(()=>Object.values(commanderBattle.heroResources)[0].mp)).toBe(60);
  await read(()=>{
   const b=commanderBattle;
   b.allies[0].lastAttack=1000;
   b.enemies.push({id:90001,name:'測試敵兵',lane:0,x:.28,hp:150,maxHp:150,lastAttack:1000,speed:0,rate:1000,damage:0});
  });
 }
 await tap('#activeSkills [data-skill="0"]');
 const cast=await read(()=>({name:commanderBattle.skillCast.name,mp:Object.values(commanderBattle.heroResources)[0].mp,
  hp:commanderBattle.enemies[0]?.hp,shield:commanderBattle.allies[0].shield}));
 expect(cast.name).toBe(skill);
 expect(cast.mp).toBe(40);
 if(shieldSkill)expect(cast.shield).toBe(level===138?40:35);
 else expect(cast.hp).toBe(150-(level===75?60:[80,98].includes(level)?45:15));
 await expect(active).toBeDisabled();

 if(level===118){
  const stunnedUntil=await read(()=>commanderBattle.enemies[0].stunnedUntil);
  await deploy('guanyu',0,145);
  await tap('#cards [data-hero=guanyu]');
  const early=page.locator('#activeSkills [data-skill="0"]');
  await expect(early).toContainText('回身擋敵');
  await tap('#activeSkills [data-skill="0"]');
  const pushed=await read(()=>({
   hp:commanderBattle.enemies[0].hp,x:commanderBattle.enemies[0].x,
   until:commanderBattle.enemies[0].stunnedUntil,mp:commanderBattle.heroResources.xiahouba.mp
  }));
  expect(pushed).toMatchObject({hp:115,until:stunnedUntil,mp:40});
  expect(pushed.x).toBeGreaterThan(.28);
  expect(pushed.x).toBeLessThan(.36);
  await deploy('archer',1);
  await tap('#cards [data-hero=guanyu]');
  await expect(page.locator('#activeSkills [data-skill="1"]')).toContainText('掩護同伴');
  await tap('#activeSkills [data-skill="1"]');
  const shields=await read(()=>commanderBattle.allies.map(u=>u.shield));
  expect(shields).toEqual([55,55,0]);
  expect(await read(()=>commanderBattle.heroResources.xiahouba.mp)).toBeLessThan(1);
  await expect(page.locator('#activeSkills [data-skill="2"]')).toContainText('回馬開路');
  await expect(page.locator('#activeSkills [data-skill="2"]')).toBeDisabled();
 }

 await read(()=>{commanderBattle.enemies=[];commanderBattle.allies[0].lastAttack=-10});
 if(retreat&&effect==='heal'){
  const coaching=page.locator('#retreatCoaching');
  const healer=await page.evaluate(id=>Object.keys(commanderBattle.roster).find(k=>commanderBattle.roster[k].heroId===id),coach);
  await read(()=>{commanderBattle.allies[0].x=.28});
  await deploy(healer,0);
  const field=await page.locator('#field').boundingBox();
  await read(()=>{
   const leader=commanderBattle.allies[0];leader.hp=leader.maxHp/2;
  });
  await advance(100);
  await expect(coaching).toContainText(`同路有人受傷，${coachName}可以幫忙回血。`);
  await expect(coaching).toHaveAccessibleName(new RegExp(`點選${coachName}查看技能`));
  expect(await page.locator('#field').boundingBox()).toEqual(field);
  await tap('#pauseBtn');
  await advance(100);
  await expect(coaching).toBeHidden();
  await tap('#resumeBtn');
  await advance(100);
  await expect(coaching).toBeVisible();
 }

 await tap('#battleMenuButton');
 await tap('#battleMapButton');
 await expect(page.locator('#campaignMapCanvas .map-leader')).toHaveAttribute('data-person',name);
 if(route)await expect(page.locator('#campaignMapRoute')).toHaveText(route);
 const beforeMap=await read(()=>commanderBattle.time);
 await advance(200);
 expect(await read(()=>commanderBattle.time)).toBe(beforeMap);
 await tap('#campaignMapClose');
 if(await page.locator('#battleMenu').isVisible())await tap('#battleMenuClose');
 await advance(150);
 expect(await read(()=>commanderBattle.paused)).toBe(false);
 if(level===138){
  await tap('#battleMenuButton');
  await tap('#tacticDrawerButton');
  await expect(page.locator('#tacticDrawer')).toContainText('東吳軍・破陣');
  await tap('#tacticDrawerClose');
 }

 if(level===80){
  await deploy('archer',4);
  await tap('#missionDrawerButton');
  const points=page.locator('#missionChoices [data-action=outpost]');
  const names=['外圍營地','城門圍陣'];
  await expect(points.nth(0)).toContainText('第 1路');
  await expect(points.nth(1)).toContainText('第 5路');
  const selectPoint=(index)=>tap(`#missionChoices [data-action=outpost]:nth-child(${index+1})`);
  await selectPoint(first);
  await advance(1600);
  await expect(page.locator('#missionObjective')).toContainText(names[first]);
  const partial=await read(()=>commanderBattle.mission.positions.slice());
  expect(partial[first]).toBeGreaterThan(0);
  expect(partial[first]).toBeLessThan(7);
  await tap('#pauseBtn');
  await expect(page.locator('#missionDrawer')).toBeVisible();
  await advance(1000);
  expect(await read(()=>commanderBattle.mission.positions)).toEqual(partial);
  await tap('#resumeBtn');
  await expect(page.locator('#missionDrawer')).toBeVisible();
  await advance(4400);
  await expect(points.nth(first)).toContainText('已拿下');
  await expect(page.locator('#missionObjective')).toContainText('1／2');
  await expect(page.locator('#result')).toBeHidden();
  await selectPoint(1-first);
  await advance(5400);
  await expect(points.nth(1-first)).toContainText('已拿下');
  await expect(page.locator('#missionObjective')).toContainText('清退剩餘敵軍');
  await expect(page.locator('#result')).toBeHidden();
  await read(()=>{commanderBattle.bossSpawned=true});
  await advance(150);
 }else if(retreat||[111,124,138].includes(level)){
  const quick=page.locator('#missionQuick');
  const expected=[1,lanes,Math.floor(lanes/2)+1];
  const route=lane=>lanes===3?['上','中','下'][lane-1]:`第 ${lane}`;
  for(let i=0;i<(retreat?9:12);i++){
   if(i%4===0)await expect(quick).toContainText(`第 ${i/4+1}／3 波 · ${route(expected[i/4])}路`);
   if(retreat)await expect(page.locator('#missionQuickAction')).toHaveText('查看任務');
   await read(()=>{commanderBattle.nextSpawn=commanderBattle.time});
   if(retreat&&i===8){
    await tap('#pauseBtn');
    await advance(500);
    expect(await read(()=>commanderBattle.spawned)).toBe(8);
    await expect(page.locator('#pauseTitle')).toHaveText('戰局暫停中');
    await page.locator('#battleSpeed').selectOption('0.75');
    await read(()=>{commanderBattle.allies[0].x=.42});
    await tap('#resumeBtn');
   }
   await advance(35);
   expect(await read(()=>commanderBattle.spawned)).toBe(i+1);
   expect(await read(()=>commanderBattle.enemies.at(-1).lane)).toBe(expected[Math.floor(i/4)]-1);
  }
  if(retreat){
   {
    const overlay=page.locator('#pauseOverlay'),coaching=page.locator('#retreatCoaching');
    const clock=()=>read(()=>commanderBattle.time);
    await expect(page.locator('#battleSpeed')).toHaveValue('0.75');
    await expect(overlay).toBeVisible();
    await expect(coaching).toBeHidden();
    await expect(overlay).toContainText('第三波追兵到了，可以撤離！');
    await expect(page.locator('#pauseRoutes')).toContainText(lanes===3?'上路':'第 1路');
    await expect(page.locator('#resumeBtn')).toBeFocused();
    await expect(page.locator('#resumeBtn')).toBeInViewport({ratio:1});
    await expect(page.locator('#missionQuickAction')).toBeDisabled();
    const frozen=await clock();
    await advance(1800);
    expect(await clock()).toBe(frozen);
    await tap('#resumeBtn');
    for(let spawned=10;spawned<=([118,119,122].includes(level)?12:10);spawned++){
     await read(()=>{commanderBattle.nextSpawn=commanderBattle.time});
     await advance(35);
     expect(await read(()=>commanderBattle.spawned)).toBe(spawned);
     await expect(overlay).toBeHidden();
    }
    if(effect!=='heal'){
     await page.evaluate(id=>{
      const b=commanderBattle,unit=b.allies.find(u=>u.heroId===id);
      unit.x=.42;unit.shield=0;unit.lastAttack=1000;
      Object.assign(b.heroResources[id],{mp:60,ready:[]});
      b.enemies=[{id:90002,lane:unit.lane,x:.54,hp:150,maxHp:150,lastAttack:1000,speed:0,rate:1000,damage:0}];
     },coach);
     await advance(100);
    }
    await expect(coaching).toHaveAccessibleName(new RegExp(`點選${coachName}查看技能`));
    const state=()=>page.evaluate(id=>({
     hp:commanderBattle.allies[0].hp,mp:commanderBattle.heroResources[id].mp,
     shield:commanderBattle.allies.find(u=>u.heroId===id).shield||0,
     enemy:commanderBattle.enemies[0]?.x,ordered:commanderBattle.mission.ordered
    }),coach);
    const before=await state();
    await tap('#retreatCoaching');
    const skill=page.locator(`#activeSkills [data-skill-hero="${coach}"] [data-skill="0"]`);
    await expect(skill).toBeFocused();
    await expect(skill).toContainText(coachSkill);
    expect(await state()).toEqual(before);
    await tap('#activeSkills [data-skill="0"]');
    const after=await state();
    if(effect==='heal')expect(after.hp).toBeGreaterThan(before.hp);
    if(effect==='shield')expect(after.shield).toBeGreaterThan(before.shield);
    if(effect==='push')expect(after.enemy).toBeGreaterThan(before.enemy);
    expect(after.mp).toBe(before.mp-20);
    expect(after.ordered).toBe(false);
    await expect(coaching).toBeHidden();
   }
   await expect(page.locator('#missionQuickAction')).toHaveText('全軍撤離');
   if(level!==118)await deploy('archer',1);
   await read(()=>{const b=commanderBattle;b.nextSpawn=Infinity;b.allies[0].x=.42;b.allies.find(u=>u.key==='archer').x=.8});
   await tap('#missionQuickAction');
   const retreatPace=2/.75;
   await advance(Math.round(2300*retreatPace));
   expect(await read(()=>commanderBattle.allies[0].x)).toBeLessThanOrEqual(.18);
   expect(await read(()=>commanderBattle.allies.find(u=>u.key==='archer').x)).toBeGreaterThan(.18);
   await expect(page.locator('#result')).toBeHidden();
   await advance(Math.round(5900*retreatPace));
  }else{
   await expect(quick).toContainText('清退剩下');
   await expect(page.locator('#result')).toBeHidden();
   await read(()=>{commanderBattle.enemies=[]});
   await advance(150);
  }
 }else{
  await read(()=>{const b=commanderBattle;b.spawned=14;b.nextSpawn=b.time});
  await advance(150);
  await expect(page.locator('#bossIntroTitle')).toContainText('夏侯淵');
  await tap('#bossIntroContinue');
  await read(()=>{commanderBattle.enemies[0].hp=0});
  await advance(150);
  await expect(page.locator('#resultText')).toContainText('夏侯淵戰死');
 }
 await expect(page.locator('#result')).toHaveAttribute('data-outcome','victory');
 let saved=await save();
 expect(saved.completed).toBe(completed);
 await expect(page.locator('#resultEarned')).toHaveText(previous>=level?'+0':'+80');
 expect(saved.heroGrowth[id]).toEqual({xp:50,weapon:1});
 expect(saved.heroGrowth[add].xp).toBe(mapRole?20:0);
 if(level===118)expect(saved.heroGrowth.xiahouba).toEqual({xp:425,weapon:1});
 expect(saved.storyTeams[level].team).toContain(add);
 if(fourth)expect(saved.storyTeams[level].count).toBe(4);
 else expect(saved.storyTeams[level].team).not.toContain(remove);
 await advance(3400);
 await tap('#resultNext');
 await expect(page.locator('#campHeroes')).toContainText(name);
 await tap('[data-shop=weapons]');
 await tap(`[data-buy-hero=${id}]`);
 saved=await save();
 expect(saved.heroGrowth[id].weapon).toBe(2);
 expect(saved.heroGrowth[add].weapon).toBe(0);
 expect(saved.weapons.liubei).toBe(2);
 expect(saved.armyWeapons.sun.guanyu).toBe(1);
 await tap('#campContinue');
 await tap('#storySkip');
 await expect(page.locator('#storyTitle')).toHaveText(next);
 await page.reload();
 if(retreat)await expect(page.locator('#battleSpeed')).toHaveValue('0.75');
 expect((await save()).storyTeams[level].team).toContain(add);
 expect((await save()).heroGrowth[id]).toEqual({xp:50,weapon:2});
 async function replay(chapter,replayLevel){
  await openStage(chapter,replayLevel);
  await tap('#storySkip');
  await expect(picker).toBeVisible();
 }
 if(linked){
  const [chapter,stage,slot]=linked;
  await replay(chapter,stage);
  const savedLeader=picker.locator(`article:has([data-choose=${id}])`);
  await expect(savedLeader).toContainText('經驗 50 · 兵器 2/3');
  await expect(savedLeader.locator('button[data-choose]')).toHaveAttribute('aria-pressed','true');
  await tap('#deploymentStart');
  await expect(page.locator('#battle')).toBeVisible();
  await read(()=>{commanderBattle.food=300;commanderBattle.nextSpawn=Infinity});
  expect(await page.evaluate(slot=>commanderBattle.weapons[slot],slot)).toBe(2);
  await expect(page.locator(`#cards [data-hero=${slot}]`)).toContainText(name);
  await deploy('liubei',0);
  if(stage===124){
   await read(()=>{commanderBattle.bossSpawned=true});
  }else{
   if(stage===98)await deploy('guanyu',1);
   if(slot==='zhangfei')await deploy('zhangfei',2);
   await read(()=>{commanderBattle.mission.withdrawAt=commanderBattle.time});
   await advance(100);
   await tap('#missionQuickAction');
  }
  await advance(200);
  await expect(page.locator('#result')).toHaveAttribute('data-outcome','victory');
  await expect(page.locator('#resultEarned')).toHaveText('+0');
  expect((await save()).coins).toBe(saved.coins);
  expect((await save()).completed).toBe(completed);
  expect((await save()).heroGrowth[id]).toEqual({xp:70,weapon:2});
  await page.reload();
 }
 await replay(chapters[level],level);
 await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
 await expect(picker.locator(`[data-choose=${add}]`)).toHaveAttribute('aria-pressed','true');
 await expect(picker.locator(`article:has([data-choose=${id}])`)).toContainText((
  linked?'經驗 70':'經驗 50')+' · 兵器 2/3');
 expect((await save()).storyTeams[level].lanes).toBeUndefined();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});

test('scenario commanders and new candidates have sourced stories and playable skills',async({page,baseURL,hasTouch})=>{
 const tap=locator=>hasTouch?locator.tap():locator.click();
 await page.goto(new URL('people.html',new URL(entry,baseURL)).href);
 for(const {name,level} of [...cases.filter(c=>c.first!==1),{name:'夏侯霸',level:118},{name:'董厥',level:124},{name:'左奕',level:138},{name:'吾彥',level:138},{name:'朱琬',level:138}]){
  await page.locator('#peopleSearch').fill(name);
  const card=page.locator(`[data-person="${name}"]`);
  await expect(card.locator('.kind-tag')).toHaveText('史實人物');
  await expect(card.locator('img')).toHaveJSProperty('complete',true);
  expect(await card.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await tap(card.getByRole('button',{name:'遊戲技能'}));
  const dialog=page.getByRole('dialog',{name,exact:true});
  await expect(dialog).toContainText(`第 ${level} 關`);
  await expect(dialog).toContainText('被動');
  await expect(dialog).toContainText('主動');
  await tap(dialog.getByRole('button',{name:'關閉'}));
  await tap(card.getByRole('button',{name:'詳細歷史'}));
  await tap(dialog.getByText('史料與登場關卡',{exact:true}));
  await expect(dialog.getByRole('link',{name:/三國志|資治通鑑/}).first()).toBeVisible();
  await tap(dialog.getByRole('button',{name:'關閉'}));
 }
});

test('slow play and key moment settings persist without changing progress',async({page,hasTouch})=>{
 const jump=selector=>hasTouch?page.locator(selector).tap():page.locator(selector).click();
 const speedKey='heroBattleSpeed_v1',pauseKey='heroKeyMomentPause_v1';
 const storage=name=>page.evaluate(k=>localStorage.getItem(k),name);
 await page.addInitScript(({key,speedKey})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({completed:118,coins:210,weapons:{guanyu:2}}));
  Element.prototype.requestFullscreen=undefined;
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===speedKey&&window.blockSpeedWrite)throw Error('test blocked setting');
   return write.call(this,k,v);
  };
 },{key,speedKey});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.speedBattle={level,mission:')});
 });
 await page.clock.install();
 const speed=page.locator('#battleSpeed');
 const start=async()=>{
  await jump('#startBtn');
  await expect(page.locator('#storyTitle')).toHaveText('段谷撤兵');
  await jump('#storySkip');
  await jump('#deploymentStart');
  await expect(speed).toBeVisible();
 };
 await page.goto(entry);
 await start();
 await expect(speed).toHaveValue('1');
 await expect(speed.locator('option[value="0.75"]')).toHaveText('慢慢玩');
 await expect(speed).toBeInViewport({ratio:1});
 await expect(page.locator('#battleMenuButton')).toBeInViewport({ratio:1});
 const original=await storage(key);
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+200));
 await speed.selectOption('0.75');
 const time=()=>page.evaluate(()=>speedBattle.time);
 const before=await time();
 await page.clock.runFor(1000);
 expect((await time())-before).toBeCloseTo(.525,1);
 expect(await storage(speedKey)).toBe('0.75');
 const pauseSetting=page.locator('#keyMomentPauseToggle');
 await jump('#battleMenuButton');
 await expect(pauseSetting).toHaveAttribute('aria-pressed','true');
 await jump('#keyMomentPauseToggle');
 await expect(pauseSetting).toHaveAttribute('aria-pressed','false');
 expect(await storage(pauseKey)).toBe('off');
 await jump('#battleMenuClose');
 expect(await storage(key)).toBe(original);

 await page.reload();
 await start();
 await expect(speed).toHaveValue('0.75');
 await jump('#battleMenuButton');
 await expect(pauseSetting).toHaveAttribute('aria-pressed','false');
 await jump('#battleMenuClose');
 await page.evaluate(()=>{speedBattle.spawned=8;speedBattle.nextSpawn=speedBattle.time;window.blockSpeedWrite=true});
 await page.clock.runFor(100);
 await expect(page.locator('#pauseOverlay')).toBeHidden();
 await expect(page.locator('#missionQuickAction')).toBeEnabled();
 await expect(page.locator('#missionQuickAction')).toHaveText('全軍撤離');
 await jump('#battleMenuButton');
 await jump('#keyMomentPauseToggle');
 await jump('#battleMenuClose');
 await page.clock.runFor(100);
 await expect(page.locator('#pauseOverlay')).toBeHidden();
 expect(await storage(pauseKey)).toBe('on');
 await speed.selectOption('1.5');
 await expect(speed).toHaveValue('1.5');
 expect(await storage(speedKey)).toBe('0.75');
 expect(await storage(key)).toBe(original);

 await page.evaluate(k=>{window.blockSpeedWrite=false;localStorage.setItem(k,'invalid')},speedKey);
 await page.reload();
 await expect(speed).toHaveValue('1');
 await start();
 await speed.selectOption('0.75');
 await jump('#battleMenuButton');
 await expect(pauseSetting).toHaveAttribute('aria-pressed','true');
 await jump('#keyMomentPauseToggle');
 for(const [chapter,stage,title] of [[17,97,'街亭撤離'],[17,98,'箕谷收兵'],[20,118,'洮西收兵']]){
  await page.reload();
  await jump('#chapterPicker summary');
  await jump(`#chapterTabs [data-chapter="${chapter}"]`);
  await jump(`#chapterDots [data-level="${stage}"]`);
  await expect(page.locator('#storyTitle')).toHaveText(title);
  await jump('#storySkip');
  await jump('#deploymentStart');
  await expect(speed).toHaveValue('0.75');
  await jump('#battleMenuButton');
  await expect(pauseSetting).toHaveAttribute('aria-pressed','false');
  await jump('#battleMenuClose');
  await page.evaluate(()=>{speedBattle.spawned=8;speedBattle.nextSpawn=speedBattle.time});
  await page.clock.runFor(150);
  expect(await page.evaluate(()=>speedBattle.spawned)).toBe(9);
  await expect(page.locator('#pauseOverlay')).toBeHidden();
  await expect(page.locator('#missionQuickAction')).toBeEnabled();
  await expect(page.locator('#missionQuickAction')).toHaveText('全軍撤離');
 }
});

for(const [stage,title,hero,name,skill,effect] of [
 [82,'麥城出走','guanyu','關羽','青龍斬','damage'],
 [106,'五丈原歸途','liubei','劉備','仁德回春','heal'],
 [128,'綿竹撤兵','zhangfei','張飛','燕人怒吼','push']
])test(`stage ${stage} pauses and coaches manual withdrawal at slow speed`,async({page,hasTouch})=>{
 const tap=(selector,options)=>hasTouch?page.locator(selector).tap(options):page.locator(selector).click(options);
 await page.addInitScript(({key,stage})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:stage-1,weapons:{guanyu:2},inventory:{grain:2},skillSeen:['liubei:1','guanyu:1','zhangfei:1']
  }));
  Element.prototype.requestFullscreen=undefined;
 },{key,stage});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('return {level,mission:','return window.coachedBattle={level,mission:')});
 });
 const speed=page.locator('#battleSpeed'),overlay=page.locator('#pauseOverlay'),tip=page.locator('#retreatCoaching');
 const step=ms=>page.clock.runFor(ms);
 const save=()=>page.evaluate(key=>localStorage.getItem(key),key);
 const start=async()=>{
  await tap('#startBtn');
  await expect(page.locator('#storyTitle')).toHaveText(title);
  await tap('#storySkip');
  await expect(speed).toBeVisible({timeout:30000});
 };
 await page.clock.install();
 await page.goto(entry);
 await start();
 const beforeSave=await save();
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+650));
 await speed.selectOption('0.75');
 await page.evaluate(()=>{coachedBattle.food=300;coachedBattle.nextSpawn=Infinity});
 await tap(`#cards [data-hero=${hero}]`);
 await tap('#lanes [data-lane="0"]',{position:{x:130,y:24}});
 await step(100);
 await page.evaluate(()=>{
  const b=coachedBattle;
  b.allies[0].x=.35;b.allies[0].lastAttack=1000;b.spawned=8;
 });
 await step(100);
 await expect(overlay).toBeHidden();
 await expect(page.locator('#missionChoices [data-action=retreat]')).toBeDisabled();
 await page.evaluate(()=>{coachedBattle.nextSpawn=coachedBattle.time});
 await step(100);
 await expect(overlay).toContainText('第三波追兵到了，可以撤離！');
 await expect(page.locator('#pauseRoutes')).toContainText(stage===82?'上路':'第 1路');
 await expect(page.locator('#resumeBtn')).toBeInViewport({ratio:1});
 await expect(tip).toBeHidden();
 const time=await page.evaluate(()=>coachedBattle.time);
 await step(1000);
 expect(await page.evaluate(()=>({time:coachedBattle.time,spawned:coachedBattle.spawned}))).toEqual({time,spawned:9});
 await tap('#resumeBtn');
 await page.evaluate(()=>{coachedBattle.nextSpawn=coachedBattle.time});
 await step(100);
 expect(await page.evaluate(()=>coachedBattle.spawned)).toBe(10);
 await expect(overlay).toBeHidden();
 await page.evaluate(effect=>{
  const b=coachedBattle;
  b.nextSpawn=Infinity;
  if(effect==='heal')b.allies[0].hp=b.allies[0].maxHp/2;
  b.enemies=[{id:90004,lane:0,x:.525,hp:150,maxHp:150,lastAttack:1000,speed:0,rate:1000,damage:0}];
 },effect);
 await step(100);
 if(effect==='damage')await expect(tip).toBeHidden();
 await page.evaluate(()=>{coachedBattle.enemies[0].x=.5});
 await step(100);
 await expect(tip).toHaveAccessibleName(new RegExp(`點選${name}查看技能`));
 const status=()=>page.evaluate(id=>{
  const b=coachedBattle;
  return {mp:b.heroResources[id].mp,ally:b.allies[0].hp,enemy:b.enemies[0].hp,x:b.enemies[0].x,ordered:b.mission.ordered};
 },hero);
 const before=await status();
 await tap('#retreatCoaching');
 const active=page.locator(`#activeSkills [data-skill-hero="${hero}"] [data-skill="0"]`);
 await expect(active).toBeFocused();
 await expect(active).toContainText(skill);
 expect(await status()).toEqual(before);
 await tap('#activeSkills [data-skill="0"]');
 const after=await status();
 expect(after.mp).toBe(before.mp-20);
 expect(after.ordered).toBe(false);
 if(effect==='heal')expect(after.ally).toBeGreaterThan(before.ally);
 if(effect==='damage')expect(after.enemy).toBeLessThan(before.enemy);
 if(effect==='push')expect(after.x).toBeGreaterThan(before.x);
 expect(await save()).toBe(beforeSave);

 await tap('#battleMenuButton');
 await tap('#keyMomentPauseToggle');
 await page.reload();
 await start();
 await expect(speed).toHaveValue('0.75');
 await tap('#battleMenuButton');
 await expect(page.locator('#keyMomentPauseToggle')).toHaveAttribute('aria-pressed','false');
 await tap('#battleMenuClose');
 await page.evaluate(()=>{coachedBattle.spawned=8;coachedBattle.nextSpawn=coachedBattle.time});
 await step(100);
 expect(await page.evaluate(()=>coachedBattle.spawned)).toBe(9);
 await expect(overlay).toBeHidden();
 await expect(page.locator('#missionQuickAction')).toBeEnabled();
});
