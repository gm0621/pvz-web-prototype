const {test}=require('node:test');
const assert=require('node:assert/strict');

const load=async()=>({
 ...(await import('../../hero/engine.mjs')),
 ...(await import('../../hero/roster.mjs')),
 ...(await import('../../hero/story.mjs')),
 ...(await import('../../hero/story-rosters.mjs')),
 ...(await import('../../hero/history-missions.mjs'))
});

test('all 172 levels have a usable default lineup and objective slots',async()=>{
 const {STAGES,heroesForLevel,normalizeProgress,configureRoster,configureStoryRoster,configurePeachRoster,configureSunRoster,STORY_DEPLOYMENTS,createBattle,SLOTS}=await load();
 const {factionFor}=await import('../../hero/factions.mjs');
 const {stagePeople}=await import('../../hero/characters.mjs');
 const {MAP_PLACES}=await import('../../hero/campaign-map.mjs');
 const {doctrine}=await import('../../hero/army-doctrine.mjs');
 const {stageLaneCount}=await import('../../hero/battle-layout.mjs');
 const progress=normalizeProgress();
 assert.equal(STAGES.length,172);
 for(const [i,stage] of STAGES.entries()){
  const level=i+1,b=createBattle(level,42),faction=factionFor(level),base=heroesForLevel(level),scenario=STORY_DEPLOYMENTS[level];
  const configure=scenario?configureStoryRoster:faction==='cao'?configureRoster:faction==='sun'?configureSunRoster:configurePeachRoster;
  configure(b,progress,base.archer);
  assert.equal(b.laneTotal,stageLaneCount(level),stage.name);
  assert.ok(b.roster.archer&&b.team.length>=3&&b.team.length<=5,stage.name);
  assert.equal(new Set(b.team).size,b.team.length,stage.name);
  for(const [j,id] of b.team.entries()){
   assert.equal(b.roster[SLOTS[j]].heroId,id,stage.name);
   assert.ok(b.roster[SLOTS[j]].asset&&b.roster[SLOTS[j]].skills.length>=2,stage.name);
  }
  for(const slot of b.retreatSlots||stage.retreatKeys||[])assert.ok(b.roster[slot],stage.name);
  if(stage.mapPlace)assert.ok(MAP_PLACES[stage.mapPlace],stage.name);
  if(stage.originPlace)assert.ok(MAP_PLACES[stage.originPlace],stage.name);
  assert.ok(stagePeople(level).leader.name,stage.name);
  if(scenario){
   assert.equal(stagePeople(level).leader.name,base.liubei.name,stage.name);
   assert.ok(scenario.required.every(id=>b.team.includes(id)),stage.name);
   assert.ok(scenario.sizes.every(size=>size<=b.laneTotal));
   assert.equal(doctrine(b).army,faction||'shu');
  }
 }
});

test('saved roster choices are isolated by stage and new weapon ranks follow identity across slots',async()=>{
 const {normalizeProgress,buyHeroWeapon,weaponRank,createBattle,configureStoryRoster,heroesForLevel}=await load();
 let p=normalizeProgress({completed:99,coins:500,weapons:{liubei:3},armyWeapons:{sun:{guanyu:2},cao:{liubei:1}},heroGrowth:{caocao:{weapon:1},zhaoyun:{xp:75}}});
 p.storyTeams[98]={lanes:5,count:4,team:['weiyan','zhaoyun','chenshi','weiyan','caocao']};
 assert.equal(buyHeroWeapon(p,'weiyan',()=>true),'');
 assert.match(buyHeroWeapon(p,'chenshi',()=>false),/無法保存/);
 p=normalizeProgress(JSON.parse(JSON.stringify(p)));
 const b=createBattle(98);
 configureStoryRoster(b,p,heroesForLevel(98).archer);
 assert.deepEqual(b.team,['zhaoyun','dengzhi','weiyan','chenshi']);
 assert.equal(b.laneTotal,4);
 assert.equal(p.storyTeams[98].lanes,undefined);
 assert.equal(b.weapons.zhangfei,1);
 assert.equal(b.weapons.hero4,0);
 assert.equal(b.roster.liubei.heroLevel,3);
 assert.equal(p.coins,440);
 assert.equal(p.weapons.liubei,3);
 assert.equal(weaponRank(p,'chengpu'),2);
 assert.deepEqual(p.caoTeam,['caocao','xiahoudun','caohong']);
});

for(const level of [31,57,98,119,122])test(`level ${level} can complete through live waves with the new default army`,async()=>{
 const {createBattle,normalizeProgress,configureStoryRoster,heroesForLevel,deploy,castActive,stepBattle,historyAction,SLOTS,awardExperience}=await load();
 for(const seed of [1,42,2026]){
  const p=normalizeProgress(),b=createBattle(level,seed);
  configureStoryRoster(b,p,heroesForLevel(level).archer);
  for(let tick=0;tick<3500&&!b.over;tick++){
   if(b.introPending)b.introPending=false;
   for(let lane=0;lane<b.laneTotal;lane++){
    const row=b.allies.filter(u=>u.lane===lane),slot=SLOTS[lane];
    if(b.roster[slot]&&!b.allies.some(u=>u.key===slot))deploy(b,slot,lane);
    if(row.filter(u=>u.key==='archer').length<2)deploy(b,'archer',lane);
   }
   for(const slot of SLOTS)castActive(b,slot,0);
   if(level===57&&b.mission.travel===0)historyAction(b,'channel',0);
   if(level!==57)historyAction(b,'retreat');
   stepBattle(b,.1);
  }
  assert.ok(b.won,`stage ${level}, seed ${seed}: ${JSON.stringify({time:b.time,lives:b.lives,mission:b.mission})}`);
  assert.ok(b.participants.includes(b.team[0]));
  assert.ok(awardExperience(p,b).some(x=>x.id===b.team[0]&&x.amount===20));
 }
});

test('the five new scenarios can deploy alternate lineups and keep XP and weapons across appearances',async()=>{
 const {STORY_DEPLOYMENTS,normalizeProgress,configureStoryRoster,heroesForLevel,createBattle,deploy,awardExperience,buyHeroWeapon}=await load();
 let progress=normalizeProgress({completed:137,coins:500,weapons:{liubei:2},armyWeapons:{sun:{guanyu:1}},heroGrowth:{xuhuang:{xp:30,weapon:1},wangping:{xp:30,weapon:1}}});
 for(const [level,lead,alternative,lanes] of [
  [75,'huangzhong','zhaoyun',3],[80,'xuhuang','xiahoudun',5],[97,'wangping','zhugeliang',4],[124,'jiangwei','dongjue',5],[138,'lukang','zhuwan',4]
 ]){
  const config=STORY_DEPLOYMENTS[level],count=config.sizes[0];
  progress.storyTeams[level]={count,team:[alternative,...config.choices.filter(id=>id!==alternative)]};
  const b=createBattle(level,42);
  configureStoryRoster(b,progress,heroesForLevel(level).archer);
  assert.equal(b.laneTotal,lanes);
  assert.equal(b.team[0],lead);
  assert.equal(b.team[1],alternative);
  const previous=progress.heroGrowth[lead].xp;
  assert.ok(deploy(b,'liubei',0));
  b.won=true;
  assert.equal(awardExperience(progress,b)[0].id,lead);
  assert.equal(progress.heroGrowth[lead].xp,previous+20);
  assert.equal(progress.heroGrowth[alternative].xp,0);
  assert.equal(buyHeroWeapon(progress,lead,()=>true),'');
  progress=normalizeProgress(JSON.parse(JSON.stringify(progress)));
 }
 assert.equal(progress.weapons.liubei,2);
 assert.equal(progress.armyWeapons.sun.guanyu,1);
 for(const [level,slot,id] of [[31,'zhangfei','xuhuang'],[98,'zhangfei','wangping']]){
  progress.storyTeams[level]={count:3,team:[id]};
  const b=createBattle(level,42);
  configureStoryRoster(b,progress,heroesForLevel(level).archer);
  assert.equal(b.roster[slot].heroId,id);
  assert.equal(b.weapons[slot],2);
  assert.equal(progress.heroGrowth[id].xp,50);
 }
});

test('Jieting settlement waits for Wang Ping and the whole living party',async()=>{
 const {createBattle,normalizeProgress,configureStoryRoster,heroesForLevel,deploy,stepBattle,historyAction}=await load();
 const b=createBattle(97),p=normalizeProgress();
 configureStoryRoster(b,p,heroesForLevel(97).archer);
 b.nextSpawn=Infinity;
 assert.equal(historyAction(b,'retreat'),false);
 b.mission.withdrawAt=b.time;
 assert.equal(deploy(b,'archer',3),true);
 assert.equal(historyAction(b,'retreat'),true);
 stepBattle(b,.1);
 assert.equal(b.over,false,'the escort alone cannot finish the withdrawal');
 assert.equal(deploy(b,'liubei',0),true);
 const troop=b.allies[0];
 troop.x=.7;
 assert.equal(historyAction(b,'retreat'),true);
 stepBattle(b,.1);
 assert.equal(b.over,false,'a surviving soldier is still outside the rally zone');
 troop.x=.1;
 stepBattle(b,.1);
 assert.equal(b.won,true);
});

test('Taoxi skill combinations preserve longer stops and protect the intended allies',async()=>{
 const {createBattle,normalizeProgress,configureStoryRoster,heroesForLevel,deploy,castActive,damageAlly}=await load();
 const progress=normalizeProgress({heroGrowth:{xiahouba:{xp:810,weapon:1}}});
 const battle=createBattle(118,42);
 configureStoryRoster(battle,progress,heroesForLevel(118).archer);
 battle.food=300;
 battle.time=10;
 assert.ok(deploy(battle,'liubei',0));
 assert.ok(deploy(battle,'guanyu',0));
 assert.ok(deploy(battle,'archer',1));
 const [jiang,ba,archer]=battle.allies;
 const near={id:90,lane:0,x:.22,hp:200,maxHp:200};
 const offLane={id:91,lane:1,x:.22,hp:200,maxHp:200};
 const hp=ba.hp;
 damageAlly(battle,ba,12);
 assert.equal(ba.hp,hp-10);
 assert.equal(ba.maxHp,268+45+30);

 battle.enemies=[near,offLane];
 assert.ok(castActive(battle,'liubei',0));
 assert.equal(near.stunnedUntil,12);
 assert.ok(castActive(battle,'guanyu',0));
 assert.equal(near.stunnedUntil,12);
 assert.ok(near.x>.22);
 assert.equal(near.hp,165);
 assert.equal(offLane.hp,200);

 assert.ok(castActive(battle,'guanyu',1));
 assert.equal(battle.heroResources.xiahouba.mp,0);
 assert.deepEqual([jiang.shield,ba.shield,archer.shield],[55,55,0]);
 assert.equal(ba.shieldUntil,16);

 battle.heroResources.xiahouba.mp=60;
 const x=near.x;
 assert.ok(castActive(battle,'guanyu',2));
 assert.equal(battle.heroResources.xiahouba.mp,10);
 assert.equal(near.hp,100);
 assert.ok(near.x>x);
 assert.equal(offLane.hp,200);
 assert.deepEqual([jiang.shield,ba.shield,archer.shield],[55,55,0],'the master technique does not replace a stronger shield');
 assert.equal(battle.masterCast.heroId,'xiahouba');
});

test('Jiang Wei uses the same active skills and passives in all four of his scenario battles',async()=>{
 const {createBattle,normalizeProgress,configureStoryRoster,heroesForLevel,deploy,castActive,damageAlly}=await load();
 const progress=normalizeProgress({heroGrowth:{jiangwei:{xp:405,weapon:2}}});
 for(const level of [118,119,122,124]){
  const battle=createBattle(level,42);
  configureStoryRoster(battle,progress,heroesForLevel(level).archer);
  assert.equal(battle.roster.liubei.heroId,'jiangwei');
  assert.equal(battle.roster.liubei.heroLevel,7);
  assert.equal(battle.weapons.liubei,2);
  battle.time=10;
  battle.food=300;
  assert.ok(deploy(battle,'liubei',0));
  assert.ok(deploy(battle,'archer',1));
  const [commander,archer]=battle.allies;
  const close={id:90,lane:0,x:.22,hp:250,maxHp:250};
  const offLane={id:91,lane:1,x:.22,hp:250,maxHp:250};
  battle.enemies=[close,offLane];

  const hp=commander.hp;
  damageAlly(battle,commander,12);
  assert.equal(commander.hp,hp-10);
  assert.ok(castActive(battle,'liubei',0));
  assert.deepEqual([close.hp,close.stunnedUntil,battle.heroResources.jiangwei.mp],[225,12,40]);
  assert.ok(castActive(battle,'liubei',1));
  assert.deepEqual([close.hp,close.stunnedUntil,battle.heroResources.jiangwei.mp],[150,12,0]);
  assert.equal(castActive(battle,'liubei',2),false);

  battle.heroResources.jiangwei.mp=60;
  assert.ok(castActive(battle,'liubei',2));
  assert.deepEqual([close.hp,close.stunnedUntil,battle.heroResources.jiangwei.mp],[65,13,10]);
  assert.equal(offLane.hp,250);
  assert.equal(commander.shield,40);
  assert.equal(archer.shield||0,0);
 }
});

test('withdrawal advice checks the wave, lane, readiness and health without changing battle state',async()=>{
 const {retreatCoaching}=await import('../../hero/retreat-coaching.mjs');
 const b={
  level:122,time:10,spawned:8,mission:{},allies:[
   {heroId:'jiangwei',key:'liubei',lane:0,x:.3,hp:80,maxHp:100},
   {heroId:'zhangyi',key:'guanyu',lane:0,x:.28,hp:100,maxHp:100},
   {heroId:'liaohua',key:'zhangfei',lane:1,x:.3,hp:100,maxHp:100},
   {heroId:'dongjue',key:'hero4',lane:1,x:.3,hp:100,maxHp:100}
  ],
  enemies:[{lane:0,x:.38,hp:100},{lane:1,x:.4,hp:100}],
  roster:{
   liubei:{name:'姜維',heroLevel:1,skills:[{id:'halt',level:1,mp:20}]},
   guanyu:{name:'張翼',heroLevel:1,skills:[{id:'shield',level:1,mp:20}]},
   zhangfei:{name:'廖化',heroLevel:1,skills:[{id:'push',level:1,mp:20}]},
   hero4:{name:'董厥',heroLevel:1,skills:[{id:'heal',level:1,mp:20}]}
  },
  heroResources:Object.fromEntries(['jiangwei','zhangyi','liaohua','dongjue'].map(id=>[id,{mp:60,ready:[]}]))
 };
 const snapshot=JSON.stringify(b);
 assert.equal(retreatCoaching(b),null);
 assert.equal(JSON.stringify(b),snapshot);
 b.spawned=9;
 assert.equal(retreatCoaching(b).unit.heroId,'zhangyi');
 b.heroResources.zhangyi.ready[0]=11;
 assert.equal(retreatCoaching(b).unit.heroId,'liaohua');
 b.heroResources.liaohua.mp=19;
 assert.equal(retreatCoaching(b).unit.heroId,'jiangwei');
 b.allies[0].hp=50;
 assert.equal(retreatCoaching(b).unit.heroId,'jiangwei');
 b.allies[3].lane=0;
 assert.equal(retreatCoaching(b).unit.heroId,'dongjue');
 b.paused=true;
 assert.equal(retreatCoaching(b),null);
 b.paused=false;
 b.level=117;
 assert.equal(retreatCoaching(b),null);
});

for(const [readySlot,missingSlot,missingId] of [['liubei','guanyu','dengzhi'],['guanyu','liubei','zhaoyun']]){
 test(`Jigu withdrawal waits for ${missingId} to reach the left`,async()=>{
  const {createBattle,normalizeProgress,configureStoryRoster,heroesForLevel,deploy,stepBattle,historyAction}=await load();
  const battle=createBattle(98);
  configureStoryRoster(battle,normalizeProgress(),heroesForLevel(98).archer);
  battle.food=300;
  battle.nextSpawn=Infinity;
  battle.spawned=8;
  assert.ok(deploy(battle,readySlot,0));
  assert.ok(deploy(battle,'archer',2));
  stepBattle(battle,.1);
  assert.equal(historyAction(battle,'retreat'),false);

  battle.spawned=9;
  stepBattle(battle,.1);
  assert.ok(historyAction(battle,'retreat'));
  stepBattle(battle,.1);
  assert.equal(battle.over,false,'the required general is still missing');
  assert.ok(deploy(battle,missingSlot,1));
  const general=battle.allies.find(unit=>unit.heroId===missingId);
  general.x=.65;
  stepBattle(battle,.1);
  assert.equal(battle.over,false,'the required general has yet to reach the left');
  general.x=.1;
  stepBattle(battle,.1);
  assert.equal(battle.won,true);
 });
}
