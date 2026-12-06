const {test}=require('node:test'),assert=require('node:assert/strict');const engine=import('../../hero/engine.mjs'),missions=import('../../hero/chapter-missions.mjs');
for(let level=11;level<=16;level++)test(`third chapter stage ${level} is winnable using legal deployment and objective controls`,async()=>{
 const {createBattle,deploy,positionHero,stepBattle}=await engine,{chooseMissionFlag,civilianPosition}=await missions;
 for(const seed of [1,42,2026]){const b=createBattle(level,seed);for(let i=0;i<4000&&!b.over;i++){if(b.introPending)b.introPending=false;if(b.mission.needed)chooseMissionFlag(b,b.mission.clue%3);
 for(const lane of [1,0,2]){const row=b.allies.filter(u=>u.lane===lane),key={0:'liubei',1:'zhangfei',2:'guanyu'}[lane];deploy(b,!row.some(u=>u.key==='archer')?'archer':!b.allies.some(u=>u.key===key)?key:row.filter(u=>u.key==='archer').length<2?'archer':key,lane)}
 if(level===11&&i%10===0&&b.mission.rescued<3){
  const guard=b.allies.find(u=>['liubei','guanyu','zhangfei'].includes(u.key)&&u.hp>0&&u.lane===b.mission.lane);
  if(guard)positionHero(b,guard.id,guard.lane,civilianPosition(b.mission)+.15);
 }
 stepBattle(b,.1)}assert.ok(b.won,JSON.stringify({level,seed,lives:b.lives,time:b.time,mission:b.mission,enemies:b.enemies.map(e=>e.name)}));assert.ok(b.mission.done)}
});
test('old saves continue to stage eleven and each new clear credits once',async()=>{const {normalizeProgress}=await engine,{rewardVictory}=await import('../../hero/campaign.mjs');let p=normalizeProgress({completed:10,coins:42,inventory:{herb:2},weapons:{guanyu:2}});assert.equal(p.completed,10);for(let n=11;n<=16;n++){assert.equal(rewardVictory(p,n),80);assert.equal(rewardVictory(p,n),0);p=normalizeProgress(JSON.parse(JSON.stringify(p)))}assert.equal(p.completed,16);assert.equal(p.coins,522);assert.equal(p.inventory.herb,2);assert.equal(p.weapons.guanyu,2);assert.equal(rewardVictory(p,173),0)});
test('incorrect flag guesses cost nothing, paused input is blocked and barrier gates duels',async()=>{const {createBattle,deploy,stepBattle}=await engine,{chooseMissionFlag}=await missions,b=createBattle(13);b.nextSpawn=Infinity;deploy(b,'guanyu',1);const e={id:90,boss:true,name:'張寶',lane:1,x:.17,hp:100,maxHp:360,damage:0,speed:0,rate:2,lastAttack:100};b.enemies.push(e);const food=b.food,hp=b.allies[0].hp;assert.equal(chooseMissionFlag(b,1),false);assert.equal(b.food,food);assert.equal(b.allies[0].hp,hp);stepBattle(b,.1);assert.equal(b.duel,null);assert.ok(e.hp>=234);b.paused=true;assert.equal(chooseMissionFlag(b,0),false);const frozen=JSON.stringify(b);stepBattle(b,.1);assert.equal(JSON.stringify(b),frozen);b.paused=false;chooseMissionFlag(b,0);chooseMissionFlag(b,2);e.hp=210;stepBattle(b,.1);assert.equal(b.duel.bossName,'張寶');assert.equal(b.duel.heroKey,'guanyu');assert.equal(b.duel.outcome,'retreat')});
test('escort requires a guard and clear road, and mission state freezes during a duel',async()=>{const {createBattle,deploy,stepBattle}=await engine,{routeCivilians}=await missions,b=createBattle(11);b.nextSpawn=Infinity;b.bossSpawned=true;stepBattle(b,.1);assert.equal(b.over,false);assert.equal(b.mission.travel,0);deploy(b,'liubei',1);stepBattle(b,.1);assert.ok(b.mission.travel>0);routeCivilians(b,0);const travel=b.mission.travel;stepBattle(b,.1);assert.equal(b.mission.travel,travel);b.duel={remaining:19,elapsed:0,entranceElapsed:0,nextBeat:0,heroId:1,bossId:90,bossName:'張梁',startHp:300};const m=JSON.stringify(b.mission);stepBattle(b,.1);assert.equal(JSON.stringify(b.mission),m);assert.equal(routeCivilians(b,2),false)});
test('both chapter-three duel matchups end in named retreat after varied attacks',async()=>{const {createBattle,deploy,stepBattle,skipDuelEntrance}=await engine;for(const [level,key,name] of [[13,'guanyu','張寶'],[15,'zhangfei','張梁']]){const b=createBattle(level);b.nextSpawn=Infinity;b.mission.flags=b.mission.needed;deploy(b,key,1);b.enemies.push({id:90,boss:true,name,lane:1,x:.17,hp:100,maxHp:360,damage:0,speed:0,rate:2,lastAttack:100});stepBattle(b,.1);assert.equal(b.duel.heroKey,key);skipDuelEntrance(b);for(let i=0;i<195;i++)stepBattle(b,.1);assert.ok(b.effects.some(e=>e.type==='retreat'&&e.bossName===name));assert.equal(b.duel,null)}});
test('commanders resist the opening volley but expose a short damage window; troops and duels keep normal damage',async()=>{
 const {createBattle,hurtEnemy}=await engine,b=createBattle(7),e={boss:true,hp:1000};hurtEnemy(b,e,100);assert.equal(e.hp,940);e.skillsCast=1;hurtEnemy(b,e,100);assert.equal(e.hp,860);e.recoveryUntil=2;hurtEnemy(b,e,100);assert.equal(e.hp,735);b.time=2;hurtEnemy(b,e,100);assert.equal(e.hp,655);const troop={hp:100};hurtEnemy(b,troop,20);assert.equal(troop.hp,80);
});
test('commander enrages once, telegraphs two lanes, recovers, and pauses on the same combat clock',async()=>{
 const {createBattle,deploy,stepBattle}=await engine,b=createBattle(7);b.nextSpawn=Infinity;deploy(b,'liubei',1);const e={id:90,boss:true,name:'韓旌',lane:1,x:.3,hp:140,maxHp:310,damage:10,speed:0,rate:1.6,lastAttack:0};b.enemies.push(e);stepBattle(b,.1);assert.equal(e.enraged,true);assert.equal(e.castLanes.length,2);assert.ok(e.castAt>b.time+2);b.paused=true;const frozen=JSON.stringify(b);stepBattle(b,.1);assert.equal(JSON.stringify(b),frozen);b.paused=false;for(let i=0;i<26;i++)stepBattle(b,.1);assert.equal(e.skillsCast,1);assert.ok(e.recoveryUntil>b.time);assert.equal(e.action,'recovering');for(let i=0;i<15;i++)stepBattle(b,.1);assert.equal(e.skillsCast,1);
});
test('stage eleven groups only walk beside a guard and the next group appears without a route command',async()=>{
 const {createBattle,deploy}=await engine,{stepMission,civilianPosition}=await missions;
 const b=createBattle(11),m=b.mission;
 deploy(b,'liubei',1);
 const guard=b.allies[0];
 m.travel=.5;
 stepMission(b,1);
 assert.equal(m.travel,.5,'a guard at the village cannot protect a group far ahead');
 guard.x=civilianPosition(m);
 b.enemies.push({lane:1,x:guard.x+.07,hp:10});
 stepMission(b,1);
 assert.equal(m.travel,.5,'a nearby enemy stops the group');
 b.enemies.length=0;
 stepMission(b,1);
 assert.equal(m.travel,.6);
 m.travel=.95;
 guard.x=civilianPosition(m);
 stepMission(b,1);
 assert.equal(m.rescued,1);
 assert.equal(m.lane,2);
 assert.equal(m.travel,0);
 stepMission(b,1);
 assert.equal(m.travel,0,'the next group is waiting for its own guard');
});

test('Yellow Flag wave guidance changes when the next wave actually enters',async()=>{
 const {createBattle,stepBattle}=await engine,{missionText}=await missions;
 const {missionQuickState}=await import('../../hero/mission-quick.mjs');
 const b=createBattle(14);
 assert.match(missionText(b),/第一波快到了/);
 for(const [spawned,wave] of [[1,1],[6,1],[7,2],[12,2],[13,3],[18,3]]){
  b.spawned=spawned;
  assert.match(missionText(b),new RegExp(`第 ${wave}／3 波`));
 }
 b.mission.done=true;
 assert.equal(missionQuickState(b).heading,'黃旗衝鋒 · 守住三波');
 b.bossSpawned=true;
 assert.match(missionText(b),/清退餘兵/);
 for(const [spawned,wave] of [[0,1],[6,2],[12,3]]){
  const field=createBattle(14);
  field.spawned=spawned;
  field.nextSpawn=0;
  stepBattle(field,.1);
  assert.equal(field.skillNotice.text,`第 ${wave} 波・黃旗衝鋒`);
  assert.deepEqual(field.enemies.filter(e=>e.name==='黃旗衝鋒兵').map(e=>e.lane),[0,2]);
 }

});

test('chapter finale villagers wait for fire and falling rocks to clear',async()=>{
 const {createBattle,deploy}=await engine,{stepMission,missionText}=await missions;
 const b=createBattle(16),m=b.mission;
 deploy(b,'liubei',1);
 for(const [type,turn,waiting] of [['fire',4,'火勢還沒熄'],['rock',1,'落石還沒停']]){
  const progress=m.travel;
  m.weatherTurn=turn;
  m.nextWeather=b.time;
  stepMission(b,.1);
  assert.equal(m.weather.type,type);
  assert.equal(m.travel,progress);
  b.time=m.weather.at;
  stepMission(b,.1);
  assert.equal(m.travel,progress);
  assert.match(missionText(b),new RegExp(waiting));
  b.effects.length=0;
  stepMission(b,.1);
  assert.ok(m.travel>progress);
 }
});

test('chapter finale cannot settle when a brother falls during the final rescue',async()=>{
 const {createBattle,deploy,stepBattle}=await engine,{missionText}=await missions;
 const b=createBattle(16);
 b.food=400;b.bossSpawned=true;b.nextSpawn=Infinity;b.mission.rescued=3;
 for(const [key,lane] of [['liubei',1],['guanyu',2],['zhangfei',0]])deploy(b,key,lane);
 stepBattle(b,.1);
 assert.ok(b.mission.finaleAt>b.time);
 b.allies.find(u=>u.key==='zhangfei').hp=0;
 for(let i=0;i<22;i++)stepBattle(b,.1);
 assert.equal(b.over,false);
 assert.match(missionText(b),/三人同時在場/);
 for(let i=0;i<130;i++)stepBattle(b,.1);
 assert.ok(deploy(b,'zhangfei',0));
 stepBattle(b,.1);
 assert.equal(b.won,true);
});
