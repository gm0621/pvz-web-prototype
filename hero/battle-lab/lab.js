'use strict';

const $ = id => document.getElementById(id);
const columns = 8, rows = 6;
const cellAt = (x, y) => y * columns + x;
const distance = (a, b) => Math.abs(a % columns - b % columns) + Math.abs(Math.floor(a / columns) - Math.floor(b / columns));
const positions = Array.from({length: columns * rows}, (_, index) => index);
const neighbors = positions.map(a => positions.filter(b => distance(a, b) === 1));
const pictures = '../assets/portraits/expressions/';
const enemyArt = '../assets/yellow-turban-raider.png';
const depot = cellAt(7, 2);
const forest = new Set([cellAt(1, 1), cellAt(2, 1), cellAt(2, 4), cellAt(5, 4), cellAt(6, 2)]);
const highGround = new Set([cellAt(2,0),cellAt(5,1),cellAt(4,3),cellAt(5,5)]);
const camps = new Set([cellAt(2,3),cellAt(6,4)]);
const coverPosts = new Set([cellAt(3,2),cellAt(3,3)]);
const coverPower = 3;
const turnLimit = 9;
const reinforcementTurn = 3;
const startingMp = 10, mpRecovery = 2;
const roles = {cao:'指揮',dun:'前衛',yuan:'弓手'};
const rocks = new Set([cellAt(3, 0), cellAt(3, 1), cellAt(4, 4)]);
const gate = cellAt(7, 3);
const roads = [
 [0, 1, 2].map(x => cellAt(x, 1)).concat([cellAt(2, 2), cellAt(2, 3)]),
 [0, 1, 2].map(x => cellAt(x, 5)).concat([cellAt(2, 4), cellAt(2, 3)])
].map(route => route.concat([3, 4, 5, 6, 7].map(x => cellAt(x, 3))));
const roadCells = new Set(roads.flat());
const pads = new Set([[1,0],[1,2],[1,4],[3,2],[3,4],[4,2],[4,4],[5,2],[5,4],[6,2],[6,4]].map(([x, y])=>cellAt(x,y)));
const skills = {
 cao:{name:'護隊令', detail:'護住 2 格內友軍，首擊少 2 點。', guard:2, reach:2, cost:6},
 dun:{name:'破陣斬', detail:'近身 1 格，傷害 7。', power:7, reach:1, cost:5},
 yuan:{name:'穿雲箭', detail:'射程 5 格，傷害 5。', power:5, reach:5, cost:6}
};
const firePlan = {reach:4, cost:5, power:4, forestBonus:2};
const winds = {
 east:{label:'風往東 →',dx:1,dy:0},
 south:{label:'風往南 ↓',dx:0,dy:1},
 west:{label:'風往西 ←',dx:-1,dy:0},
 north:{label:'風往北 ↑',dx:0,dy:-1},
 calm:{label:'無風',dx:0,dy:0}
};
const weatherAt = turn => game.weather[turn-1];
const dryWinds = Object.values(winds);
function drawWeather(){
 // A dry start and two spaced rain turns leave time to act on the forecast.
 const earlyRain=2+Math.floor(Math.random()*3);
 const lateRain=6+Math.floor(Math.random()*3);
 return Array.from({length:turnLimit},(_,index)=>{
  const turn=index+1;
  if(turn===earlyRain||turn===lateRain)return ['下雨',winds.calm];
  return [Math.random()<.5?'晴':'多雲',dryWinds[Math.floor(Math.random()*dryWinds.length)]];
 });
}
const weatherLabel = ([sky,wind]) => `${sky} · ${wind.label}`;
const canBurn = position => !rocks.has(position)&&!camps.has(position)&&position!==depot;
const towers = {
 arrow:{name:'箭塔', icon:'弓', cost:45, upgradeCost:35, upgrade:'射得更遠，每箭更痛',
  levels:[{range:2.4, power:4, interval:.6},{range:2.8, power:7, interval:.6}]},
 slow:{name:'緩行臺', icon:'緩', cost:30, upgradeCost:25, upgrade:'範圍更大，敵人走得更慢',
  levels:[{range:2.1, power:1, interval:.65, duration:1.1, speedFactor:.56},
   {range:2.5, power:1, interval:.65, duration:1.6, speedFactor:.37}]}
};
const invaderTypes = {
 foot:{name:'步兵', mark:'步', speed:1.14, extraHp:0},
 scout:{name:'快跑兵', mark:'快', speed:1.65, extraHp:-2},
 shield:{name:'盾兵', mark:'盾', speed:.86, extraHp:6, armor:1}
};
const waves = [
 ['foot','foot','scout','foot','foot'],
 ['scout','foot','shield','scout','foot','shield','foot'],
 ['shield','scout','foot','scout','shield','foot','foot','shield','scout']
];
let game, cells = [], actions = {};

function tacticsUnit(name, mark, art, x, y, hp, power, reach, walk, skill=null){
 return {
  name, mark, art, position:cellAt(x,y), hp, maxHp:hp, power, reach, walk,
  side:skill?'ally':'enemy', facing:skill?1:-1, skill, mp:skill?startingMp:0, movePath:null, spent:false, countered:false, guard:0
 };
}
function createTactics(){
 return {
  mode:'tactics', turn:1, weather:drawWeather(), selected:0, order:'move', target:null, fireTarget:null, fires:new Map(), coverIntroSeen:false, duel:null, undoNotice:'', pendingMove:null, menuOpen:true, ended:false, busy:false, enemyTurn:false,
  message:'點武將選人。沿上坡或繞南路，在糧倉守過敵軍回合。',
  units:[
   tacticsUnit('曹操','曹',pictures+'065.webp',1,2,15,5,1,3,'cao'),
   tacticsUnit('夏侯惇','惇',pictures+'066.webp',0,3,17,4,1,3,'dun'),
   tacticsUnit('夏侯淵','淵',pictures+'061.webp',1,4,12,4,3,2,'yuan'),
   tacticsUnit('山道斥候','敵',enemyArt,4,2,8,2,1,2),
   tacticsUnit('山道弓手','弓','../../assets/characters/shu-archer.webp',5,1,7,2,2,1),
   {...tacticsUnit('石魁','將','../assets/shi-kui.png',7,2,10,3,1,0),boss:true}
  ]
 };
}
function createDefense(){
 return {
  mode:'defense', wave:0, supplies:130, gateHp:8, killed:0, spawned:0, active:false,
  paused:false, ended:false, spawnIn:0, towerType:'arrow', selectedTower:null, enemies:[], towers:new Map(),
  message:'先點「箭塔」或「緩行臺」，再點有「建」字的格子。準備好再迎敵。'
 };
}

function actorAt(position){
 return game.units.find(unit=>unit.hp>0&&unit.position===position);
}
function movementRoutes(unit){
 const routes=new Map([[unit.position,{position:unit.position,cost:0,previous:null}]]);
 const queue=[routes.get(unit.position)];
 for(const step of queue){
  if(routes.get(step.position)!==step)continue;
  for(const next of neighbors[step.position]){
   if(rocks.has(next)||actorAt(next))continue;
   const cost=step.cost+(forest.has(next)?2:1);
   if(cost>unit.walk||cost>=(routes.get(next)?.cost??Infinity))continue;
   const path={position:next,cost,previous:step};
   routes.set(next,path);
   queue.push(path);
  }
 }
 routes.delete(unit.position);
 return routes;
}
function routePath(route){
 const path=[];
 for(let step=route;step;step=step.previous)path.unshift(step.position);
 return path;
}
async function march(unit,path,move=null){
 const battle=game;
 await tacticsMotion.move(unit,cells[path[0]],path.slice(1).map(position=>cells[position]));
 if(game!==battle||move?.cancelled)return false;
 for(let index=1;index<path.length;index++){
  unit.facing=Math.sign(path[index]%columns-path[index-1]%columns)||unit.facing;
 }
 unit.position=path[path.length-1];
 renderBoard();
 return true;
}
async function runTactics(action,enemyTurn=false){
 if(game.busy||game.ended)return;
 const battle=game;
 battle.busy=true;
 battle.enemyTurn=enemyTurn;
 render();
 try{await action(battle)}
 finally{
  if(game===battle){
   battle.busy=false;
   battle.enemyTurn=false;
   render();
  }
 }
}
function faceToward(unit,position){
 unit.facing=Math.sign(position%columns-unit.position%columns)||unit.facing;
}
function inRange(unit, position, reach=unit.reach){
 const steps=distance(unit.position,position);
 return steps>0&&steps<=reach;
}
function attackEffect(attacker,target,power){
 const height=attacker.reach>1&&highGround.has(attacker.position)?1:0;
 const cover=forest.has(target.position)?1:0;
 const guard=Math.min(target.guard,power+height-cover);
 return {damage:power+height-cover-guard,height,cover,guard};
}
function attack(attacker, target, power=attacker.power){
 const {damage,height,cover,guard}=attackEffect(attacker,target,power);
 target.guard=0;
 target.hp=Math.max(0,target.hp-damage);
 return `${attacker.name}打中${target.name}，扣 ${damage} 點生命${height?'，高地加 1 點':''}${cover?'，林地擋下 1 點':''}${guard?`，護隊令擋下 ${guard} 點`:''}。`;
}
function counterDamage(attacker,target){
 if(target.reach!==1||target.countered||!inRange(target,attacker.position))return null;
 if(attackEffect(attacker,target,attacker.power).damage>=target.hp)return null;
 return attackEffect(target,attacker,target.power).damage;
}
async function animatedAttack(attacker,target,{skill,counter=false,support=false}={}){
 const battle=game, power=support?coverPower:(skill?.power??attacker.power);
 let report;
 faceToward(attacker,target.position);
 faceToward(target,attacker.position);
 renderBoard();
 await tacticsMotion.strike(attacker,cells[attacker.position],cells[target.position],{ranged:attacker.reach>1,skill,counter,support},()=>{
  if(game!==battle)return;
  const {damage}=attackEffect(attacker,target,power);
  report=attack(attacker,target,power);
  renderBoard();
  renderStats();
  return damage;
 });
 return report;
}
async function normalAttack(attacker,target){
 const battle=game, counter=counterDamage(attacker,target);
 const hit=await animatedAttack(attacker,target);
 if(game!==battle||counter===null)return hit;
 target.countered=true;
 const reply=await animatedAttack(target,attacker,{counter:true});
 return hit+`反擊！${reply||''}`;
}
function resetTacticsOrder(){
 game.order='move';
 game.target=null;
 game.fireTarget=null;
 game.undoNotice='';
}
function undoTacticsMove(unit,keyboard=false){
 if(!unit.movePath||unit.hp<=0||unit.spent||game.busy||game.ended)return;
 const origin=unit.movePath[0];
 let path=[...unit.movePath].reverse();
 if(path.slice(1).some(actorAt)){
  const route=movementRoutes(unit).get(origin);
  if(!route){
   game.undoNotice=actorAt(origin)?'原位有人。請先撤回占住原位的武將。':'回程被擋住。請先撤回擋路的武將。';
   renderCommand();
   return;
  }
  path=routePath(route);
 }
 return runTactics(async battle=>{
  await march(unit,path);
  if(game!==battle)return;
  unit.movePath=null;
  resetTacticsOrder();
  battle.message=`${unit.name}已撤回，可以重新選位置。`;
  if(keyboard)cells[unit.position].focus({preventScroll:true});
 });
}
function selectTacticsUnit(unit){
 if(!unit||unit.hp<=0||game.ended||game.busy)return;
 game.selected=game.units.indexOf(unit);
 game.menuOpen=true;
 resetTacticsOrder();
 game.message=tacticsHint(unit);
 render();
}
function confirmAttack(target){
 const unit=game.units[game.selected];
 if(!target||target.side!=='enemy'||game.ended||game.busy||unit.hp<=0||unit.spent||target.hp<=0||!inRange(unit,target.position))return;
 return runTactics(async battle=>{
  const report=await normalAttack(unit,target);
  if(game!==battle)return;
  battle.message=report;
  resetTacticsOrder();
  unit.spent=true;
  unit.movePath=null;
  checkTactics();
 });
}
function receivers(unit){
 return game.units.filter(friend=>friend.side==='ally'&&friend.hp>0&&distance(unit.position,friend.position)<=skills[unit.skill].reach);
}
function canUseSkill(unit){
 return unit.hp>0&&!unit.spent&&unit.mp>=skills[unit.skill].cost;
}
function castSkill(unit,target){
 if(!canUseSkill(unit)||game.busy||game.ended)return;
 const skill=skills[unit.skill];
 if(!skill.guard&&(!target||target.side!=='enemy'||target.hp<=0||!inRange(unit,target.position,skill.reach)))return;
 return runTactics(async battle=>{
  if(skill.guard){
   const allies=receivers(unit);
   await tacticsMotion.guard(allies.map(friend=>cells[friend.position]));
   if(game!==battle)return;
   for(const friend of allies)friend.guard=skill.guard;
   battle.message=`「${skill.name}」！${allies.map(friend=>friend.name).join('、')}獲得護盾。`;
  }else{
   const report=await animatedAttack(unit,target,{skill});
   if(game!==battle)return;
   battle.message=`「${skill.name}」！${report}`;
  }
  unit.mp-=skill.cost;
  unit.spent=true;
  unit.movePath=null;
  resetTacticsOrder();
  checkTactics();
 });
}
function canAimFire(unit){
 return unit.skill==='cao'&&unit.hp>0&&!unit.spent&&unit.mp>=firePlan.cost;
}
function fireZone(center){
 return center===null?[]:[center,...neighbors[center]].filter(position=>!rocks.has(position));
}
function fireTargets(center){
 return fireZone(center).map(actorAt).filter(unit=>unit?.side==='enemy');
}
function fireDamage(target){
 return firePlan.power+(forest.has(target.position)?firePlan.forestBonus:0)-(weatherAt(game.turn)[0]==='下雨'?2:0);
}
function castFire(unit){
 const center=game.fireTarget, targets=fireTargets(center), zone=fireZone(center);
 if(game.order!=='fire'||!canAimFire(unit)||!targets.length||game.busy||game.ended)return;
 return runTactics(async battle=>{
  await tacticsMotion.fire(zone.map(position=>cells[position]),()=>{
   if(game!==battle)return;
   for(const target of targets)target.hp=Math.max(0,target.hp-fireDamage(target));
   const raining=weatherAt(battle.turn)[0]==='下雨';
   if(!raining)for(const position of zone.filter(canBurn))battle.fires.set(position,forest.has(position)?3:2);
   unit.mp-=firePlan.cost;
   unit.spent=true;
   unit.movePath=null;
   battle.message=`火攻！${targets.map(target=>`${target.name}受到 ${fireDamage(target)} 點傷害`).join('、')}。${raining?'雨水立刻澆熄火勢。':'地面留下火勢，下一回合可能順風蔓延。'}`;
   resetTacticsOrder();
   checkTactics();
   renderBoard();
   renderStats();
  });
 });
}
function canDouse(unit){
 return unit.hp>0&&!unit.spent&&[...game.fires.keys()].some(position=>distance(unit.position,position)<=1);
}
function douseFire(unit,position){
 if(game.order!=='douse'||game.busy||game.ended||!canDouse(unit)||!game.fires.has(position)||distance(unit.position,position)>1)return;
 game.fires.delete(position);
 unit.spent=true;
 unit.movePath=null;
 resetTacticsOrder();
 game.message=`${unit.name}撲滅了一格火勢。`;
 render();
}
function advanceFires(){
 if(!game.fires.size)return [];
 if(weatherAt(game.turn+1)?.[0]==='下雨'){
  game.fires.clear();
  return ['下雨了！雨水澆熄所有火格。'];
 }
 const [,wind]=weatherAt(game.turn);
 const reports=[], remaining=new Map(), spread=new Set();
 // Only fires already burning this turn can deal damage or spread.
 for(const [position,time] of game.fires){
  const actor=actorAt(position);
  if(actor){
   actor.hp=Math.max(0,actor.hp-2);
   reports.push(`${actor.name}站在火格，失去 2 點生命。`);
  }
  if(time<=1||Math.random()<(forest.has(position)?.12:.25))continue;
  remaining.set(position,time-1);
  const x=position%columns+wind.dx, y=Math.floor(position/columns)+wind.dy;
  if(x<0||x>=columns||y<0||y>=rows)continue;
  const downwind=cellAt(x,y);
  if(canBurn(downwind)&&!game.fires.has(downwind)&&Math.random()<(forest.has(downwind)?.75:.3)){
   spread.add(downwind);
  }
 }
 const extinguished=game.fires.size-remaining.size;
 for(const position of spread)remaining.set(position,forest.has(position)?3:2);
 game.fires=remaining;
 if(spread.size)reports.push(`火順風蔓延到 ${spread.size} 格。`);
 if(extinguished)reports.push(`${extinguished} 格火勢自行熄滅。`);
 return reports;
}
function canDuel(unit,foe){
 return !!foe?.boss&&foe.hp>0&&unit.hp>0&&!unit.spent&&!game.busy&&!game.ended&&inRange(unit,foe.position,1);
}
function openDuel(){
 const unit=game.units[game.selected], foe=game.target;
 if(game.duel||!canDuel(unit,foe))return;
 game.duel={unit,foe,exchange:0,result:'',report:'交手最多三回。出手後會用掉武將這回合的行動。'};
 $('tactics-duel-fighters').innerHTML=[unit,foe].map((fighter,index)=>
  `<div class="duel-fighter"><div class="duel-figure">${tacticsMotion.sprite({...fighter,facing:index===0?1:-1})}</div><b>${fighter.name}</b><span class="duel-hp"></span><progress max="${fighter.maxHp}" aria-label="${fighter.name}血量"></progress></div>`).join('');
 renderDuel();
 $('tactics-duel').showModal();
}
function duelOptions({unit,foe,exchange}){
 const heavy=exchange%2===0;
 return {
  heavy,
  strike:{hit:unit.power+2,reply:foe.power+(heavy?2:0)},
  block:{hit:heavy?unit.power:1,reply:1}
 };
}
function renderDuel(){
 const duel=game.duel, attacks=duelOptions(duel);
 for(const [index,fighter] of [duel.unit,duel.foe].entries()){
  const card=$('tactics-duel-fighters').children[index];
  card.querySelector('.duel-hp').textContent=`血量 ${fighter.hp}/${fighter.maxHp}`;
  card.querySelector('progress').value=fighter.hp;
 }
 $('tactics-duel-summary').textContent=duel.report;
 $('tactics-duel-cue').textContent=duel.result||`第 ${duel.exchange+1} 回 · ${duel.foe.name}${attacks.heavy?'舉起狼牙棒，準備重擊！':'收起狼牙棒試探，可以趁機出擊！'}`;
 for(const choice of ['strike','block']){
  const button=$(`tactics-duel-${choice}`), {hit,reply}=attacks[choice];
  button.hidden=!!duel.result;
  button.querySelector('small').textContent=hit>=duel.foe.hp?`打 ${hit} · 可擊退`:`打 ${hit} · 受 ${Math.max(0,reply-duel.unit.guard)}`;
 }
}
function resolveDuel(choice){
 const duel=game.duel;
 if(!duel||duel.result)return;
 const {unit,foe}=duel;
 const {hit,reply}=duelOptions(duel)[choice];
 unit.spent=true;
 unit.movePath=null;
 foe.hp=Math.max(0,foe.hp-hit);
 const received=foe.hp?Math.max(0,reply-unit.guard):0;
 if(foe.hp)unit.guard=0;
 unit.hp=Math.max(0,unit.hp-received);
 duel.exchange++;
 duel.report=`${unit.name}打中石魁，造成 ${hit} 點傷害${foe.hp?`，受到 ${received} 點反擊傷害`:''}。`;
 if(!foe.hp)duel.result='單挑勝利！石魁退場。進駐糧倉後，還要守過敵軍回合。';
 else if(!unit.hp)duel.result=`${unit.name}撤出戰鬥。`;
 else if(duel.exchange===3)duel.result='三回合未分勝負。兩人回到戰場，保留現在的血量。';
 game.message=duel.result||duel.report;
 resetTacticsOrder();
 checkTactics();
 render();
 renderDuel();
 if(duel.result)$('tactics-duel-close').focus();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const fighters=$('tactics-duel-fighters').children;
  fighters[0].animate([{transform:'translateX(0)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],240);
  fighters[1].animate([{filter:'brightness(1.55)'},{filter:'brightness(1)'}],260);
 }
}
function closeDuel(){
 const duel=game.duel;
 if(!duel)return;
 game.duel=null;
 $('tactics-duel').close();
 const returnTo=duel.exchange?cells[duel.foe.position]:$('tactics-duel-open');
 const fallback=$('retry');
 (returnTo.disabled?fallback:returnTo).focus({preventScroll:true});
}
function openOrder(order,keyboard=false){
 const unit=game.units[game.selected];
 if(!unit||unit.hp<=0||unit.spent||game.ended||game.busy)return;
 if(order==='skill'&&!canUseSkill(unit))return;
 if(order==='fire'&&!canAimFire(unit))return;
 if(order==='douse'&&!canDouse(unit))return;
 resetTacticsOrder();
 game.order=order;
 render();
 const targetClass={attack:'.cell.attack',fire:'.cell.fire-range',douse:'.cell.douse-target',skill:'.cell.skill-target'}[order];
 const firstTarget=document.querySelector(targetClass);
 if(keyboard)firstTarget?.focus();
 else if(order==='attack'||(order==='skill'&&!skills[unit.skill].guard))firstTarget?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function finish(won, text){
 game.ended=true;
 game.won=won;
 game.message=(won?'過關！':'這一戰失利。')+text;
}
function checkTactics(afterEnemyTurn=false){
 const allies=game.units.filter(unit=>unit.side==='ally'&&unit.hp>0);
 if(!allies.length)finish(false,'友軍已全部退場。');
 else if(afterEnemyTurn&&allies.some(unit=>unit.position===depot))finish(true,'守過敵軍回合，糧倉到手。');
 else if(afterEnemyTurn&&game.turn>=turnLimit)finish(false,'糧隊已出發。重玩時可試走另一條路。');
 if(game.units[game.selected]?.hp===0&&allies.length)game.selected=game.units.indexOf(allies[0]);
}
function tacticsHint(unit){
 if(unit.spent)return `${unit.name}這回合已出手。可以換人或結束回合。`;
 return unit.movePath?`${unit.name}已移動。出手前可以撤回。`:
  `已選${unit.name}。綠色虛線可走，紅色準星是普攻射程。`;
}
function playTactics(position){
 const clicked=actorAt(position), selected=game.units[game.selected];
 if(game.order==='douse')return douseFire(selected,position);
 if(game.order==='fire'){
  if(!rocks.has(position)&&inRange(selected,position,firePlan.reach)){
   game.fireTarget=position;
   render();
  }
  return;
 }
 if(game.order==='skill'){
  const skill=skills[selected.skill];
  if(skill.guard&&clicked&&receivers(selected).includes(clicked))return castSkill(selected);
  if(!skill.guard&&clicked?.side==='enemy')return castSkill(selected,clicked);
 }
 if(clicked?.side==='ally'){
  selectTacticsUnit(clicked);
  return;
 }
 if(selected.hp<=0||selected.spent)return;
 if(game.order==='attack')return confirmAttack(clicked);
 if(game.order==='skill')return;
 if(clicked?.side==='enemy'&&(inRange(selected,position)||canDuel(selected,clicked))){
  game.target=clicked;
  game.undoNotice='';
  game.menuOpen=true;
  render();
  return;
 }
 if(game.target)return;
 if(!clicked&&selected.movePath?.[0]===position)return undoTacticsMove(selected);
 const route=!clicked&&!selected.movePath?movementRoutes(selected).get(position):null;
 if(route)return runTactics(async battle=>{
  const path=routePath(route), move={cancelled:false};
  battle.pendingMove=move;
  const arrived=await march(selected,path,move);
  if(game!==battle)return;
  battle.pendingMove=null;
  if(!arrived){
   battle.message=`${selected.name}已取消移動，可以重新選位置。`;
   return;
  }
  selected.movePath=path;
  battle.message=position===depot?'已到糧倉！結束回合，守住就能過關。':tacticsHint(selected);
 });
}
function coverPair(){
 const front=game.units.find(unit=>unit.skill==='dun'&&unit.hp>0);
 const archer=game.units.find(unit=>unit.skill==='yuan'&&unit.hp>0);
 if(front&&archer&&coverPosts.has(front.position)&&distance(front.position,archer.position)<=2){
  return {front,archer};
 }
 return null;
}
function canCover(pair,enemy){
 return pair&&distance(pair.front.position,enemy.position)===1&&
  distance(pair.archer.position,enemy.position)>1&&inRange(pair.archer,enemy.position);
}
async function coverShot(battle,archer,enemy){
 const cue=$('tactics-cover-cue');
 if(!battle.coverIntroSeen){
  battle.coverIntroSeen=true;
  cue.hidden=false;
  battle.message=cue.textContent;
  renderStatus();
  setTimeout(()=>{if(game===battle)cue.hidden=true},1700);
 }
 return '掩護射擊！'+await animatedAttack(archer,enemy,{support:true});
}
function endTurn(){
 if(game.busy||game.ended)return;
 resetTacticsOrder();
 return runTactics(async battle=>{
  const reports=[];
  let coverUsed=false;
  for(const enemy of battle.units.filter(unit=>unit.side==='enemy'&&unit.hp>0)){
   const targets=battle.units.filter(unit=>unit.side==='ally'&&unit.hp>0);
   if(!targets.length)break;
   const closest=position=>Math.min(...targets.map(target=>distance(position,target.position)));
   if(closest(enemy.position)>enemy.reach){
    const routes=[...movementRoutes(enemy).values()].sort((a,b)=>closest(a.position)-closest(b.position));
    const route=routes[0];
    if(route&&closest(route.position)<closest(enemy.position)){
     await march(enemy,routePath(route));
     if(game!==battle)return;
    }
   }
   const pair=coverUsed?null:coverPair();
   if(canCover(pair,enemy)){
    coverUsed=true;
    const report=await coverShot(battle,pair.archer,enemy);
    if(game!==battle)return;
    reports.push(report);
    if(enemy.hp<=0)continue;
   }
   const target=targets.filter(unit=>inRange(enemy,unit.position)).sort((a,b)=>a.hp-b.hp)[0];
   if(target){
    reports.push(await normalAttack(enemy,target));
    if(game!==battle)return;
   }
  }
  reports.push(...advanceFires());
  checkTactics(true);
  if(battle.ended)return;
  battle.turn++;
  for(const unit of battle.units){
   unit.movePath=null;
   unit.spent=false;
   unit.countered=false;
   unit.guard=0;
   if(unit.side==='ally'&&unit.hp>0)unit.mp=Math.min(startingMp,unit.mp+mpRecovery);
   if(unit.side==='ally'&&unit.hp>0&&unit.hp<unit.maxHp&&camps.has(unit.position)){
    const healed=Math.min(3,unit.maxHp-unit.hp);
    unit.hp+=healed;
    reports.push(`${unit.name}在補給營帳回復 ${healed} 點生命。`);
   }
  }
  if(battle.turn===reinforcementTurn){
   const entry=[cellAt(7,0),cellAt(7,5),cellAt(6,0),cellAt(6,5)].find(position=>!actorAt(position));
   if(entry!==undefined){
    battle.units.push(tacticsUnit('山寨援軍','援',enemyArt,entry%columns,Math.floor(entry/columns),8,3,1,2));
    reports.push('山寨援軍到了！留意地圖邊緣。');
   }
  }
  battle.message=(reports.length?reports.join(' '):'敵軍正在靠近。')+' 輪到你了。';
 },true);
}
function useTowerPad(position){
 if(!pads.has(position)){game.message='請點有「建」字的格子。';renderStatus();return}
 if(game.towers.has(position)){
  game.selectedTower=position;
  const tower=game.towers.get(position);
  game.message=`已選${towers[tower.type].name}。可在地圖上方看升級效果。`;
  render();
  return;
 }
 if(game.selectedTower!==null){
  game.message='要再建一座，先點下方的「箭塔」或「緩行臺」，再點「建」。';
  renderStatus();
  return;
 }
 const type=game.towerType, tower=towers[type];
 if(game.supplies<tower.cost){game.message=`軍資不足，建造${tower.name}需要 ${tower.cost}。`;renderStatus();return}
 game.supplies-=tower.cost;
 game.towers.set(position,{type, level:1, wait:0});
 game.message=`已建好${tower.name}。想升級就點已建的塔。`;
 render();
}
function upgradeTower(){
 const tower=game.towers.get(game.selectedTower);
 if(game.ended||game.paused||!tower||tower.level>=2)return;
 const data=towers[tower.type];
 if(game.supplies<data.upgradeCost)return;
 game.supplies-=data.upgradeCost;
 tower.level++;
 game.message=`${data.name}升到 2 級！現在${data.upgrade}。`;
 render();
}
function startWave(){
 if(game.ended||game.active||game.wave>=waves.length)return;
 game.wave++;
 game.active=true;
 game.spawned=0;
 game.spawnIn=0;
 game.message=`第 ${game.wave} 波來了，留意上、下兩條進城路線。`;
 render();
}
function enemyPoint(enemy){
 const route=roads[enemy.route], index=Math.floor(enemy.progress);
 const a=route[Math.min(index,route.length-1)], b=route[Math.min(index+1,route.length-1)];
 const ratio=enemy.progress-index;
 return {x:a%columns+(b%columns-a%columns)*ratio+.5,y:Math.floor(a/columns)+(Math.floor(b/columns)-Math.floor(a/columns))*ratio+.5};
}
function stepDefense(dt){
 if(game.mode!=='defense'||!game.active||game.paused||game.ended)return;
 const lineup=waves[game.wave-1];
 const amount=lineup.length;
 const suppliesBefore=game.supplies;
 game.spawnIn-=dt;
 if(game.spawned<amount&&game.spawnIn<=0){
  const kind=lineup[game.spawned];
  const data=invaderTypes[kind], hp=7+game.wave*2+data.extraHp;
  game.enemies.push({kind,route:game.spawned%2,progress:0,hp,maxHp:hp,slows:towers.slow.levels.map(()=>0)});
  game.spawned++;
  game.spawnIn=.74;
 }
 for(const [position,tower] of game.towers){
  tower.wait-=dt;
  if(tower.wait>0)continue;
  const data=towers[tower.type].levels[tower.level-1],x=position%columns+.5,y=Math.floor(position/columns)+.5;
  const target=game.enemies.filter(enemy=>{
   const point=enemyPoint(enemy);
   return enemy.hp>0&&Math.hypot(x-point.x,y-point.y)<=data.range;
  }).sort((a,b)=>b.progress-a.progress)[0];
  if(!target)continue;
  target.hp-=data.power-(tower.type==='arrow'?(invaderTypes[target.kind].armor||0):0);
  if(data.duration)target.slows[tower.level-1]=data.duration;
  tower.wait=data.interval;
  if(target.hp<=0){game.killed++;game.supplies+=5}
 }
 for(const enemy of game.enemies){
  if(enemy.hp<=0)continue;
  let speedFactor=1;
  // The stronger slow wins while it lasts. A weaker slow can still be active afterward.
  for(const [level,remaining] of enemy.slows.entries()){
   if(remaining<=0)continue;
   speedFactor=Math.min(speedFactor,towers.slow.levels[level].speedFactor);
   enemy.slows[level]=Math.max(0,remaining-dt);
  }
  enemy.progress+=invaderTypes[enemy.kind].speed*speedFactor*dt;
  if(enemy.progress>=roads[enemy.route].length-1){enemy.hp=0;game.gateHp=Math.max(0,game.gateHp-1)}
 }
 game.enemies=game.enemies.filter(enemy=>enemy.hp>0);
 if(game.gateHp===0){finish(false,'城門已被突破。');game.active=false;render()}
 else if(game.spawned===amount&&!game.enemies.length){
  game.active=false;
  if(game.wave===waves.length)finish(true,'三波都守住了，城門平安。');
  else{game.supplies+=25;game.message=`第 ${game.wave} 波已守住。補給 25 軍資，整備後再開下一波。`}
  render();
 }
 renderInvaders();
 renderStats();
 if(game.supplies!==suppliesBefore)renderCommand();
}

const tiles={grass:['平地',''], forest:['樹林',''],rock:['石壁',''],high:['高地',''],camp:['補給營帳',''],goal:['糧倉','糧'],road:['敵軍路線','›'],pad:['建造位置','建']};
function terrain(position){
 if(game.mode==='tactics'){
  if(position===depot)return 'goal';
  if(rocks.has(position))return 'rock';
  if(forest.has(position))return 'forest';
  if(highGround.has(position))return 'high';
  return camps.has(position)?'camp':'grass';
 }
 return position===gate?'goal':roadCells.has(position)?'road':pads.has(position)?'pad':'grass';
}
function health(unit){
 return `<span class="health" aria-hidden="true"><i style="width:${100*unit.hp/unit.maxHp}%"></i></span>`;
}
function renderBoard(){
 const tactics=game.mode==='tactics', unit=tactics?game.units[game.selected]:null;
 const ready=unit?.hp>0&&!unit.spent&&!game.ended&&!game.busy;
 const showPosts=tactics&&!game.ended&&!game.busy&&game.order==='move'&&!game.target&&['dun','yuan'].includes(unit.skill);
 const moves=ready&&!unit.movePath&&game.order==='move'&&!game.target?movementRoutes(unit):new Map();
 const aiming=game.order==='skill', planning=game.order==='fire', dousing=game.order==='douse';
 const burning=planning?fireZone(game.fireTarget):[];
 const skill=aiming?skills[unit.skill]:null;
 const allies=tactics&&!game.busy?game.units.filter(friend=>friend.side==='ally'&&friend.hp>0):[];
 for(const [position,button] of cells.entries()){
  const type=terrain(position),actor=tactics?actorAt(position):null,tower=tactics?null:game.towers.get(position);
  const [label,icon]=position===gate&&!tactics?['城門','門']:tiles[type];
  const direction=type==='road'&&position%columns===2&&position!==cellAt(2,3)?(position<cellAt(2,3)?'↓':'↑'):icon;
  button.dataset.terrain=type;
  button.classList.toggle('selected',tactics?!!actor&&actor===unit:position===game.selectedTower);
  button.classList.toggle('hostile',actor?.side==='enemy');
  button.classList.toggle('targeted',!!actor&&actor===game.target);
  button.classList.toggle('spent',!!actor?.spent);
  const enemy=actor?.side==='enemy';
  if(enemy&&allies.length){
   const nearest=allies.reduce((best,friend)=>distance(position,friend.position)<distance(position,best.position)?friend:best);
   faceToward(actor,nearest.position);
  }
  const normalRange=ready&&!aiming&&!planning&&!dousing&&type!=='rock'&&inRange(unit,position);
  const skillRange=ready&&aiming&&type!=='rock'&&(skill.guard?
   distance(unit.position,position)<=skill.reach:inRange(unit,position,skill.reach));
  const canAttack=normalRange&&enemy;
  const canUseSkill=skillRange&&(skill.guard?actor?.side==='ally':enemy);
  button.classList.toggle('attack',canAttack);
  const moveOrigin=ready&&game.order==='move'&&!game.target&&unit.movePath?.[0]===position;
  button.classList.toggle('move-origin',moveOrigin&&!actor);
  button.classList.toggle('attack-range',normalRange);
  button.classList.toggle('skill-range',skillRange);
  button.classList.toggle('skill-target',canUseSkill);
  const fireRange=ready&&planning&&type!=='rock'&&inRange(unit,position,firePlan.reach);
  button.classList.toggle('fire-range',fireRange);
  button.classList.toggle('fire-zone',ready&&burning.includes(position));
  button.classList.toggle('fire-center',ready&&planning&&game.fireTarget===position);
  button.classList.toggle('tactics-boss',!!actor?.boss);
  const fireActive=tactics&&game.fires.has(position);
  const douseTarget=ready&&dousing&&fireActive&&distance(unit.position,position)<=1;
  button.classList.toggle('fire-active',fireActive);
  button.classList.toggle('douse-target',douseTarget);
  button.classList.toggle('move',moves.has(position));
  button.disabled=game.ended;
  button.setAttribute('aria-disabled',String(game.ended||(tactics&&game.busy)));
  let groundArt='';
  if(type==='camp') groundArt='<span class="camp-tent" aria-hidden="true"><i></i></span>';
  if(type==='high'||type==='rock'||type==='forest') groundArt='<span class="terrain-art" aria-hidden="true"></span>';
  const tileContent=actor?`${groundArt}${tacticsMotion.sprite(actor)}<span class="unit-mark">${actor.mark}</span>${actor.guard?'<span class="unit-guard">盾</span>':''}${type==='goal'?'<span class="depot-mark">糧</span>':''}${health(actor)}`:
   tower?`<span class="tower" data-level="${tower.level}">${towers[tower.type].icon}<small>${tower.level}</small></span>`:groundArt||direction;
  const isCoverPost=showPosts&&coverPosts.has(position);
  const content=tileContent+
   (fireActive?'<span class="fire-badge" aria-hidden="true"></span>':'')+
   (isCoverPost?'<span class="cover-post" aria-hidden="true">守位</span>':'');
  if(button.renderedContent!==content){
   button.innerHTML=content;
   button.renderedContent=content;
  }
  const options=[isCoverPost?'山口守位':'',douseTarget?'可滅火':fireActive?'著火，回合末扣 2 點生命':'',ready&&burning.includes(position)?'火攻預覽':fireRange?'可選為火攻中心':'',moveOrigin?(actor?'原本位置，已有友軍':'原本位置，可撤回'):'',actor&&actor===game.target?'已選為攻擊目標':'',canAttack?'可攻擊':canUseSkill?'可用絕招':skillRange?'絕招範圍':normalRange?'普攻範圍':'',moves.has(position)?'可移動':''];
  const playerMp=actor?.side==='ally'?`，MP ${actor.mp}/${startingMp}`:'';
  const occupant=actor?`${actor.boss?'山寨主將 ':''}${actor.name}生命 ${actor.hp}/${actor.maxHp}${actor.guard?'，有護盾':''}${playerMp}`:tower?`${towers[tower.type].name} ${tower.level} 級`:'';
  button.setAttribute('aria-label',[`第 ${Math.floor(position/columns)+1} 列第 ${position%columns+1} 格`,label,occupant,...options].filter(Boolean).join('，'));
 }
}
function renderInvaders(){
 $('enemies').innerHTML=game.mode==='defense'?game.enemies.map(enemy=>{
  const {x,y}=enemyPoint(enemy);
  const type=invaderTypes[enemy.kind];
  return `<span class="invader" data-kind="${enemy.kind}" style="left:${100*x/columns}%;top:${100*y/rows}%"><span class="enemy-mark">${type.mark}</span>${health(enemy)}</span>`;
 }).join(''):'';
}
function renderStats(){
 const tactics=game.mode==='tactics';
 const stats=tactics?
  [['回合',`${game.turn}/${turnLimit}`],['敵軍',game.units.filter(unit=>unit.side==='enemy'&&unit.hp>0).length]]:
  [['波次',`${game.wave}/${waves.length}`],['軍資',game.supplies],['城門',`${game.gateHp}/8`],['擊退',game.killed]];
 const html=stats.map(([label,value])=>`<span>${label} <b>${value}</b></span>`).join('');
 if($('stats').innerHTML!==html)$('stats').innerHTML=html;
}
function renderStatus(){
 const status=$('message');
 const message=game.paused?'已暫停。點「繼續」讓這波敵軍接著走。':game.message;
 if(status.textContent!==message)status.textContent=message;
 if(game.mode==='tactics')$('tactics-help-report').textContent=message;
}
function renderTacticsRoster(){
 const roster=$('roster'), intel=$('tactics-intel'), weather=$('tactics-weather');
 roster.hidden=intel.hidden=weather.hidden=game.mode!=='tactics';
 if(roster.hidden)return;
 const [sky,wind]=weatherAt(game.turn);
 const upcoming=game.ended?null:weatherAt(game.turn+1);
 const forecast=upcoming?`下回合 ${weatherLabel(upcoming)}。`:'';
 const now=weatherLabel([sky,wind]);
 weather.dataset.sky=sky;
 document.body.classList.toggle('tactics-rain',sky==='下雨');
 weather.textContent=now+(game.fires.size?` · 火 ${game.fires.size}`:'');
 weather.title=forecast||'查看天氣';
 weather.setAttribute('aria-label',`${weather.textContent}。查看天氣預報`);
 $('tactics-weather-forecast').textContent=`現在 ${now}。${forecast}`;
 intel.dataset.phase=game.enemyTurn?'enemy':'player';
 intel.textContent=game.ended?(game.won?'過關 · 拿下糧倉':'戰敗 · 查看戰報'):
  game.enemyTurn?'敵軍行動中':
  actorAt(depot)?.side==='ally'?'守住糧倉 · 結束回合結算':
  game.turn===reinforcementTurn?'援兵已到':actorAt(depot)?.boss?'石魁守著糧倉':'進駐右側糧倉';
 for(const [index,card] of [...roster.children].entries()){
  const unit=game.units[index];
  card.setAttribute('aria-pressed',String(game.selected===index));
  card.disabled=game.ended||game.busy||unit.hp<=0;
  card.classList.toggle('spent',unit.spent);
 }
}
function renderTacticsCommand(){
 const wrapper=$('tactics-controls'), dialog=$('tactics-popup'), open=$('tactics-open');
 wrapper.hidden=game.mode!=='tactics'||game.ended;
 if(wrapper.hidden){
  if(dialog.open)dialog.close();
  return;
 }
 if(game.menuOpen&&!dialog.open)dialog.show();
 if(!game.menuOpen&&dialog.open)dialog.close();
 open.hidden=game.menuOpen;
 open.setAttribute('aria-expanded',String(game.menuOpen));
 open.disabled=game.busy;
 const unit=game.units[game.selected], skill=skills[unit.skill];
 const attackButton=$('tactics-attack'), skillButton=$('tactics-skill'), cancel=$('tactics-cancel');
 const attackArmed=game.order==='attack', skillArmed=game.order==='skill', fireArmed=game.order==='fire', douseArmed=game.order==='douse';
 $('tactics-name').textContent=`${unit.name} · ${roles[unit.skill]}`;
 $('tactics-hp').textContent=`${unit.hp}/${unit.maxHp}`;
 $('tactics-mp').textContent=`${unit.mp}/${startingMp}`;
 $('tactics-hp-bar').max=unit.maxHp;
 $('tactics-hp-bar').value=unit.hp;
 $('tactics-mp-bar').max=startingMp;
 $('tactics-mp-bar').value=unit.mp;
 attackButton.querySelector('b').textContent=game.target?'確認攻擊':'攻擊';
 attackButton.querySelector('small').textContent=`射程 ${unit.reach} 格`;
 attackButton.setAttribute('aria-pressed',String(attackArmed||!!game.target));
 attackButton.disabled=game.busy||unit.spent;
 skillButton.querySelector('b').textContent=skillArmed&&skill.guard?'施放護隊令':'絕招';
 skillButton.querySelector('small').textContent=`${skill.name} · ${skill.cost} MP`;
 skillButton.setAttribute('aria-pressed',String(skillArmed));
 skillButton.disabled=game.busy||!canUseSkill(unit);
 const strategy=$('tactics-strategy'), duelButton=$('tactics-duel-open'), douse=$('tactics-douse');
 const targets=fireArmed?fireTargets(game.fireTarget):[];
 strategy.hidden=unit.skill!=='cao'||!!game.target||douseArmed;
 strategy.disabled=game.busy||!canAimFire(unit)||(fireArmed&&!targets.length);
 strategy.setAttribute('aria-pressed',String(fireArmed));
 strategy.querySelector('b').textContent=fireArmed?'確認火攻':'計策';
 strategy.querySelector('small').textContent=`火攻 · ${firePlan.cost} MP`;
 duelButton.hidden=!canDuel(unit,game.target);
 douse.hidden=!canDouse(unit)||fireArmed||!!game.target||skillArmed||attackArmed;
 douse.setAttribute('aria-pressed',String(douseArmed));
 douse.disabled=game.busy;
 const choosing=game.order!=='move'||!!game.target;
 const undoAvailable=!!unit.movePath&&!unit.spent&&!choosing;
 cancel.hidden=!choosing&&!undoAvailable;
 cancel.textContent=undoAvailable?'撤回移動':'取消';
 cancel.dataset.undo=String(undoAvailable);
 cancel.setAttribute('aria-label',undoAvailable?'撤回移動':'取消');
 cancel.disabled=game.busy;
 $('tactics-close').disabled=game.busy;
 const hint=$('tactics-hint');
 let text='綠色虛線可走，紅色準星是普攻射程。';
 if(game.busy)text=game.enemyTurn?'敵軍行動中。':'正在出手或移動。';
 else if(unit.spent)text='這回合已出手。可換人或結束回合。';
 else if(game.target){
  const target=game.target, {damage,height,cover}=attackEffect(unit,target,unit.power), counter=counterDamage(unit,target);
  text=`${target.name} −${damage} 生命${height?'（高地加成）':cover?'（林地減傷）':''} · ${counter===null?'無反擊':`敵方反擊 −${counter}`}${!duelButton.hidden?'。也可以邀他單挑。':''}`;
 }else if(douseArmed){
  text='點藍框火格滅火。用掉這回合的行動，無需 MP。';
 }else if(fireArmed){
  const weatherHint=weatherAt(game.turn)[0]==='下雨'?'雨天傷害少 2，地面不會留火。':
   weatherAt(game.turn+1)?.[0]==='下雨'?'下回合下雨，會澆熄留火。':'留火會傷到站在火格的友軍和敵軍。';
  text=game.fireTarget===null?`點橘框選火攻中心。樹林多燒 2 點。${weatherHint}`:
   targets.length?`${targets.map(target=>`${target.name} −${fireDamage(target)} 生命`).join('、')}。按確認才出手。${weatherHint}`:'火勢內沒有敵軍。點別格重選。';
 }else if(skillArmed){
  if(skill.guard)text=`${skill.detail}點施放或紫框友軍。`;
  else text=skill.detail+(document.querySelector('.cell.skill-target')?'點紫框敵人。':'射程內沒有敵人。');
 }else if(attackArmed){
  text=document.querySelector('.cell.attack')?'紅色準星是射程。點紅框敵人出手。':'射程內沒有敵人。可取消後先移動。';
 }else if(game.undoNotice)text=game.undoNotice;
 else if(unit.mp<skill.cost)text=`MP 不足。每個新回合回復 ${mpRecovery} MP。`;
 else if(game.fires.has(unit.position))text='武將站在火格。可以滅火或移開，回合末火格會扣血。';
 else if(['dun','yuan'].includes(unit.skill)&&coverPair())text='掩護就緒 · 敵軍靠近夏侯惇時，夏侯淵自動補箭。';
 else if(unit.movePath)text='出手前可撤回 · 右鍵或 Esc';
 else if(unit.skill==='dun')text='掩護射擊 · 夏侯惇站上守位，讓夏侯淵留在兩格內。';
 else if(unit.skill==='yuan')text='掩護射擊 · 夏侯惇站上守位後，讓夏侯淵留在他兩格內。';
 if(hint.textContent!==text)hint.textContent=text;
}
function renderCommand(){
 renderTacticsCommand();
 const panel=$('defense-command');
 panel.hidden=game.mode!=='defense';
 if(panel.hidden)return;
 const title=$('command-title'), detail=$('command-detail'), button=$('command-action');
 const placed=game.towers.get(game.selectedTower);
 if(!placed){
  button.hidden=true;
  title.textContent='建塔與升級';
  detail.textContent='下方選塔再點「建」。想升級就點已建的塔。';
  return;
 }
 const type=towers[placed.type];
 title.textContent=`${type.name} · ${placed.level} 級`;
 detail.textContent=placed.level===2?`已滿級，${type.upgrade}。`:
  `升級後${type.upgrade}。${game.supplies<type.upgradeCost?'軍資還不夠。':''}`;
 button.textContent=placed.level===2?'已滿級':`升級 ${type.upgradeCost} 軍資`;
 button.disabled=game.ended||game.paused||placed.level===2||game.supplies<type.upgradeCost;
 button.hidden=false;
}
function render(){
 renderBoard();
 renderCommand();
 renderTacticsRoster();
 renderStats();
 renderStatus();
 renderInvaders();
 if(game.mode==='tactics'){
  actions.end.disabled=game.ended||game.busy;
  actions.end.hidden=game.ended;
  actions.next.hidden=!game.won;
  return;
 }
 actions.wave.disabled=game.active||game.ended;
 actions.wave.textContent=game.ended?(game.won?'三波已守住':'城門失守'):
  game.active?`第 ${game.wave} 波${game.paused?'已暫停':'進行中'}`:`迎接第 ${game.wave+1} 波`;
 actions.pause.disabled=!game.active||game.ended;
 actions.pause.textContent=game.paused?'繼續':'暫停';
 for(const type of Object.keys(towers)){
  actions[type].disabled=game.paused||game.ended;
  actions[type].setAttribute('aria-pressed',String(game.selectedTower===null&&game.towerType===type));
 }
}
function addAction(id,label,callback,primary=false){
 const button=document.createElement('button');
 button.type='button';
 button.dataset.action=id;
 button.textContent=label;
 if(primary)button.className='primary';
 button.onclick=callback;
 $('tools').append(button);
 actions[id]=button;
}
function setMode(mode){
 if($('tactics-help').open)$('tactics-help').close();
 if($('tactics-duel').open)$('tactics-duel').close();
 tacticsMotion.clear();
 $('tactics-cover-cue').hidden=true;
 const tactics=mode==='tactics';
 game=tactics?createTactics():createDefense();
 document.body.dataset.battle=mode;
 document.body.classList.remove('tactics-rain');
 if(tactics){
  $('roster').replaceChildren(...game.units.filter(unit=>unit.side==='ally').map(unit=>{
   const card=document.createElement('button');
   card.type='button';
   card.innerHTML=`<img src="${unit.art}" alt=""><b>${unit.name}</b>`;
   card.onclick=()=>selectTacticsUnit(unit);
   return card;
  }));
 }
 for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
 $('mission-title').textContent=tactics?'山道奪糧':'雙路守城';
 $('objective').textContent=tactics?`在 ${turnLimit} 回合內站上右側糧倉，守過一次敵軍回合。`:'在兩條路線旁建塔，守住三波，城門至少剩 1 點耐久。';
 if(tactics){
  $('tactics-help-objective').textContent=$('objective').textContent;
  $('tactics-help-rules').innerHTML='<span>綠色虛線 可移動</span><span class="key-attack">紅色準星 普攻射程 · 紅框敵人可攻擊。格子有兩種標記時，既可走也在射程內。</span><span class="key-skill">紫格 絕招 · 紫框可選</span><span>山丘 · 遠攻傷害 +1</span><span>巨石 · 無法通行</span><span>樹林 · 移動耗 2，受到的傷害 −1</span><span>營帳 · 新回合回復 3 點生命</span><span>出手或結束回合前，可用「撤回移動」、右鍵、Esc 或藍框原位撤回。</span><span>近戰部隊每回合可反擊一次。絕招消耗 MP，每回合回復 2 MP。</span><span>靠近石魁後點他，可攻擊或邀他單挑。單挑用掉該回合行動。</span><span>曹操可用計策「火攻」。命中只傷敵軍，留下的火格在回合末會讓上方的友軍和敵軍都少 2 點生命。</span><span>火可能順風蔓延，樹林較容易燒起來；火也可能自行熄滅。雨天熄滅所有火，火攻傷害少 2 且不留火。</span><span>選武將，靠近火格時點「滅火」再點藍框，可選自身或相鄰一格，花一次行動。</span><span>掩護射擊 · 夏侯惇站在「守位」，夏侯淵留在他兩格內。敵軍靠近夏侯惇時，夏侯淵會對射程內、未貼身的敵軍補一箭。每個敵軍回合一次，不耗 MP。</span><span>第 3 回合山寨援兵到場。</span>';
 }else{
  $('legend').innerHTML=`<span class="enemy-key">${invaderTypes.foot.mark}｜${invaderTypes.foot.name}</span>
   <span class="enemy-key scout">${invaderTypes.scout.mark}｜${invaderTypes.scout.name}，用緩行臺減速</span>
   <span class="enemy-key shield">${invaderTypes.shield.mark}｜${invaderTypes.shield.name}，升級箭塔打得更痛</span>
   <span>敵人到城門會扣 1 點耐久。</span>`;
 }
 $('tools').replaceChildren();
 actions={};
 if(tactics){
  addAction('end','結束回合',endTurn,true);
  addAction('next','前往雙路守城 →',()=>setMode('defense'),true);
 }else{
  for(const [type,tower] of Object.entries(towers))addAction(type,`${tower.name} ${tower.cost}`,()=>{
   game.towerType=type;
   game.selectedTower=null;
   game.message=type==='arrow'?'箭塔會自動射擊附近敵軍。':'緩行臺讓敵人走慢，適合搭配箭塔。';
   render();
  });
  addAction('wave','迎接第 1 波',startWave,true);
  addAction('pause','暫停',()=>{game.paused=!game.paused;render()});
 }
 render();
 if(tactics)window.scrollTo(0,0);
}

$('tactics-weather').onclick=$('tactics-help-open').onclick=()=>$('tactics-help').showModal();
$('tactics-defense').onclick=()=>setMode('defense');
$('command-action').onclick=upgradeTower;
$('tactics-attack').onclick=event=>game.target?confirmAttack(game.target):openOrder('attack',event.detail===0);
$('tactics-skill').onclick=event=>{
 const unit=game.units[game.selected];
 if(game.order==='skill'&&skills[unit.skill].guard)castSkill(unit);
 else openOrder('skill',event.detail===0);
};
$('tactics-strategy').onclick=event=>{
 if(game.order==='fire')castFire(game.units[game.selected]);
 else openOrder('fire',event.detail===0);
};
$('tactics-douse').onclick=event=>openOrder('douse',event.detail===0);
$('tactics-duel-open').onclick=openDuel;
$('tactics-duel-strike').onclick=()=>resolveDuel('strike');
$('tactics-duel-block').onclick=()=>resolveDuel('block');
$('tactics-duel-close').onclick=closeDuel;
$('tactics-duel').addEventListener('cancel',event=>{event.preventDefault();closeDuel()});
function cancelTacticsInput(keyboard=false,closeMenu=false){
 if(game.mode!=='tactics'||game.ended||$('tactics-help').open||game.duel)return false;
 if(game.pendingMove){
  game.pendingMove.cancelled=true;
  tacticsMotion.clear();
  return true;
 }
 if(game.busy)return false;
 if(game.order!=='move'||game.target){
  const control=$({fire:'tactics-strategy',douse:'tactics-douse',skill:'tactics-skill',attack:'tactics-attack',move:'tactics-attack'}[game.order]);
  resetTacticsOrder();
  render();
  if(keyboard)control.focus({preventScroll:true});
  return true;
 }
 const unit=game.units[game.selected];
 if(!unit.spent&&unit.movePath){
  undoTacticsMove(unit,keyboard);
  return true;
 }
 if(closeMenu&&game.menuOpen){
  $('tactics-close').click();
  return true;
 }
 return false;
}
$('tactics-cancel').onclick=event=>cancelTacticsInput(event.detail===0);
$('tactics-close').onclick=()=>{
 game.menuOpen=false;
 resetTacticsOrder();
 render();
 $('tactics-open').focus();
};
$('tactics-open').onclick=()=>{
 game.menuOpen=true;
 render();
 $('tactics-attack').focus();
};
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.repeat&&cancelTacticsInput(true,true))event.preventDefault();
});
document.querySelector('.play').addEventListener('contextmenu',event=>{
 if(cancelTacticsInput())event.preventDefault();
});
const board=$('board');
cells=positions.map(position=>{
 const button=document.createElement('button');
 button.type='button';
 button.className='cell'+((position+Math.floor(position/columns))%2?' alt':'');
 button.onclick=()=>{
  if(!game.ended&&!game.paused&&!game.busy)(game.mode==='tactics'?playTactics:useTowerPad)(position);
 };
 board.append(button);
 return button;
});
for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>{if(game.mode!==button.dataset.mode)setMode(button.dataset.mode)};
$('retry').onclick=()=>setMode(game.mode);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&game.mode==='defense'&&game.active){game.paused=true;render()}
});
setMode('tactics');
let previousFrame;
function frame(now){
 const elapsed=previousFrame===undefined?0:Math.min(.05,(now-previousFrame)/1000);
 previousFrame=now;
 stepDefense(elapsed);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
