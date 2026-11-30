const {test}=require('node:test');
const assert=require('node:assert/strict');

async function setup(level,seed=42){
 const E=await import('../../hero/engine.mjs'),R=await import('../../hero/roster.mjs');
 const S=await import('../../hero/story.mjs'),H=await import('../../hero/history-missions.mjs');
 const {factionFor}=await import('../../hero/factions.mjs');
 const {STORY_DEPLOYMENTS}=await import('../../hero/story-rosters.mjs');
 const p=E.normalizeProgress({completed:level-1});
 const b=E.createBattle(level,seed),archer=S.heroesForLevel(level).archer;
 if(STORY_DEPLOYMENTS[level])R.configureStoryRoster(b,p,archer);
 else if(factionFor(level)==='cao')R.configureRoster(b,p,archer);
 else if(factionFor(level)==='sun')R.configureSunRoster(b,p,archer);
 else R.configurePeachRoster(b,p);
 return {E,R,S,H,b};
}

test('four front shield waves rotate instead of concentrating on the fourth front',async()=>{
 const {E,b}=await setup(51),heavy=[];
 for(let i=0;i<12;i++){
  b.nextSpawn=b.time;b.enemies=[];E.stepBattle(b,.1);
  heavy.push(...b.enemies.filter(e=>e.shielded&&!e.boss).map(e=>e.lane));
 }
 assert.equal(new Set(heavy).size,heavy.length);
 assert.ok(heavy.length>=3);
});

test('multi front raids use the stage lane count and the displayed route',async()=>{
 const {channelName}=await import('../../hero/field-missions.mjs');
 const {stageLaneCount}=await import('../../hero/battle-layout.mjs');
 const reached=new Set();
 for(let level=35;level<=172;level++){
  const lanes=stageLaneCount(level);
  if(lanes===3)continue;
  const {E,S,b}=await setup(level);
  for(let i=0;i<S.STAGES[level-1].enemyCount;i++){
   b.enemies=[];b.nextSpawn=b.time;E.stepBattle(b,.1);
   const raid=b.enemies.find(e=>e.elite);
   if(!raid)continue;
   const ordinary=b.enemies.find(e=>!e.elite);
   assert.equal(raid.lane,(ordinary.lane+1+(level+i+1)%(lanes-1))%lanes);
   assert.ok(raid.lane!==ordinary.lane);
   const approach=b.mission.kind==='naval'?channelName(b,raid.lane):'第 '+(raid.lane+1)+'路';
   assert.ok(b.notice.includes(approach));
   reached.add(raid.lane);
  }
 }
 assert.ok(reached.has(3));
 assert.ok(reached.has(4));
});

async function completeBattle(level,seed,mix){
 const {E,R,S,H,b}=await setup(level,seed);
 const {fleetChannel,channelHazard}=await import('../../hero/field-missions.mjs');
 let next=0;
 for(let i=0;i<7000&&!b.over;i++){
  if(b.introPending)b.introPending=false;
  if(b.time>=next){
   next=b.time+.5;
   const slots=R.SLOTS.filter(key=>b.roster[key]);
   for(const [lane,key] of slots.entries()){
    if(!b.allies.some(unit=>unit.key===key&&unit.hp>0)){
     if(!E.deploy(b,key,lane)&&b.mission.kind==='withdraw'){
      for(let reserve=0;reserve<b.laneTotal;reserve++)if(E.deploy(b,key,reserve))break;
     }
    }
    E.castActive(b,key,0);
   }
   const waiting=slots.some(key=>!b.allies.some(unit=>unit.key===key&&unit.hp>0));
   for(let lane=0;lane<b.laneTotal&&!b.mission.ordered;lane++){
    const row=b.allies.filter(u=>u.lane===lane&&u.hp>0);
    if(waiting&&row.length>=1)continue;
    const troop=b.roster[mix[0]]?mix.find(id=>!row.some(u=>u.key===id))||'archer':'archer';
    E.deploy(b,troop,lane);
   }
   H.historyAction(b,'supply');
   if(b.mission.gate<=60)H.historyAction(b,'repair');
   if(b.mission.kind==='naval'&&channelHazard(b,fleetChannel(b))==='blocked')H.historyAction(b,'channel',0);
   if(b.mission.kind==='fire-raid')for(const bit of [0,1])H.historyAction(b,'ignite',bit);
   if(b.mission.points&&b.mission.target<0)H.historyAction(b,'outpost',b.mission.positions.findIndex(t=>t<7));
   if(b.mission.kind==='restoration'&&b.mission.site<0)H.historyAction(b,'site',b.mission.sites.findIndex(t=>t<8));
   if(b.mission.kind==='withdraw'){
    const needed=b.retreatSlots??S.STAGES[level-1].retreatKeys??['liubei','zhangfei'];
    if(b.mission.fireAttack)H.historyAction(b,'clear-fire',b.mission.fireAttack.lane);
    if(needed.every(key=>b.allies.some(u=>u.key===key&&u.hp>0)))H.historyAction(b,'retreat');
   }
  }
  E.stepBattle(b,.1);
 }
 return b;
}

for(const lanes of [3,4,5])test(`Lv.1 default rosters can win late stages with ${lanes} fixed fronts`,async()=>{
 const {stageLaneCount}=await import('../../hero/battle-layout.mjs');
 for(let level=35;level<=172;level++){
  if(stageLaneCount(level)!==lanes)continue;
  for(const seed of [7,42,2026])for(const mix of [['shield','archer'],['sword','ambush']]){
   const b=await completeBattle(level,seed,mix);
   assert.ok(b.won,JSON.stringify({level,lanes,seed,mix,time:b.time,lives:b.lives,mission:b.mission}));
   for(const r of Object.values(b.heroResources))assert.ok(r.mp>=0&&r.mp<=60);
  }
 }
});
