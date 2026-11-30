const {test,expect}=require('@playwright/test');
const entry=process.env.HERO_TEST_ENTRY||'/hero/';
const key='heroLegendProgress_v1';
const cases=[
 {level:75,lanes:3,id:'huangzhong',name:'黃忠',skill:'高地一箭',remove:'liubei',add:'zhaoyun',next:'漢中歸劉'},
 {level:80,lanes:5,id:'xuhuang',name:'徐晃',skill:'劈開缺口',remove:'caocao',add:'xiahoudun',next:'江陵失守'},
 {level:97,lanes:4,id:'wangping',name:'王平',skill:'收攏散兵',remove:'chenshi',add:'zhugeliang',next:'箕谷收兵'},
 {level:124,lanes:5,id:'jiangwei',name:'姜維',skill:'擋在關口',remove:'liaohua',add:'dongjue',next:'陰平越險'},
 {level:138,lanes:4,id:'lukang',name:'陸抗',skill:'圍線加盾',remove:'wuyan',add:'zhuwan',next:'襄陽交印'}
];

for(const {level,lanes,id,name,skill,remove,add,next} of cases)test(`stage ${level} fixes its commander and fronts and saves the chosen team's growth`,async({page,hasTouch})=>{
 const tap=(selector,options)=>hasTouch?page.locator(selector).tap(options):page.locator(selector).click(options);
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(({key,level,id})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
   completed:level-1,coins:400,battleLanes:3,
   weapons:{liubei:2},armyWeapons:{cao:{liubei:3},sun:{guanyu:1}},
   heroGrowth:{[id]:{xp:30,weapon:1}},
   skillSeen:[id+':1']
  }));
  Element.prototype.requestFullscreen=undefined;
 },{key,level,id});
 await page.route('**/hero/engine.mjs?*',async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('return {level,mission:','return window.commanderBattle={level,mission:');
  await route.fulfill({response,body});
 });
 await page.goto(entry);
 await tap('#startBtn');
 await expect(page.locator('#journeyIntro .map-leader')).toContainText(name);
 await tap('#storySkip');
 const picker=page.locator('#deployment'),commander=picker.locator(`[data-choose=${id}]`);
 await expect(commander).toHaveText('劇情出戰');
 await expect(commander).toBeDisabled();
 await expect(picker.locator('.deployment-layout')).toHaveText(`本關戰線：${lanes} 路`);
 await expect(picker.getByRole('combobox')).toHaveCount(level===75?0:1);
 if(level!==75)await expect(picker.getByRole('combobox')).toHaveAccessibleName('武將名額');
 const card=picker.locator('article').filter({has:page.locator(`[data-choose=${id}]`)});
 if(hasTouch)await card.locator('summary').tap();else await card.locator('summary').click();
 await tap(`[data-preview="${id}:active:1"]`);
 await expect(page.locator('#skillPreview h2')).toContainText(skill);
 await tap('#skillPreview [data-close]');
 await tap(`[data-choose=${remove}]`);
 await tap(`[data-choose=${add}]`);
 await tap('#deploymentStart');

 await expect(page.locator('#battle')).toBeVisible({timeout:45000});
 await expect(page.locator('#lanes .lane')).toHaveCount(lanes);
 await expect(page.locator('#cards [data-hero=liubei]')).toContainText(name);
 await page.evaluate(()=>{const b=window.commanderBattle;b.food=300;b.nextSpawn=Infinity});
 await tap('#cards [data-hero=liubei]');
 await tap('#lanes [data-lane="0"]',{position:{x:40,y:24}});
 if(await page.locator('#skillIntro[open]').isVisible())await tap('#skillIntroContinue');
 await expect(page.locator('#units .ally[data-kind=liubei]')).toHaveAttribute('aria-label',new RegExp(name));
 const state=await page.evaluate(()=>({id:commanderBattle.roster.liubei.heroId,weapon:commanderBattle.weapons.liubei,boss:commanderBattle.mission.kind}));
 expect(state.id).toBe(id);
 expect(state.weapon).toBe(1);
 if(level===75)expect(state.boss).toBe('formation');

 await page.evaluate(level=>{
  const b=window.commanderBattle;
  b.enemies=[];b.bossSpawned=true;
  if(level===80)Object.assign(b.mission,{positions:[7,7],done:true});
  if(level===97){b.mission.withdrawAt=b.time;b.allies[0].x=.8;}
 },level);
 if(level===97){
  await expect(page.locator('#missionQuickAction')).toHaveText('全軍撤離');
  await tap('#missionQuickAction');
  await expect(page.locator('#result')).toBeHidden();
  await page.evaluate(()=>{window.commanderBattle.allies[0].x=.1});
 }
 await expect(page.locator('#result')).toHaveAttribute('data-outcome','victory');
 let saved=await save();
 expect(saved.completed).toBe(level);
 expect(saved.heroGrowth[id]).toEqual({xp:50,weapon:1});
 expect(saved.heroGrowth[add].xp).toBe(0);
 expect(saved.storyTeams[level].team).toContain(add);
 expect(saved.storyTeams[level].team).not.toContain(remove);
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
 expect((await save()).storyTeams[level].team).toContain(add);
 expect((await save()).heroGrowth[id]).toEqual({xp:50,weapon:2});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});

test('the five leads and four new faces have sourced stories and playable skills',async({page,baseURL,hasTouch})=>{
 const tap=locator=>hasTouch?locator.tap():locator.click();
 await page.goto(new URL('people.html',new URL(entry,baseURL)).href);
 for(const {name,level} of [...cases,{name:'董厥',level:124},{name:'左奕',level:138},{name:'吾彥',level:138},{name:'朱琬',level:138}]){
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
