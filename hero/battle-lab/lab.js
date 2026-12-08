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
const rocks = new Set([cellAt(3, 0), cellAt(3, 1), cellAt(4, 4), cellAt(4, 5)]);
const gate = cellAt(7, 3);
const roads = [
 [0, 1, 2].map(x => cellAt(x, 1)).concat([cellAt(2, 2), cellAt(2, 3)]),
 [0, 1, 2].map(x => cellAt(x, 5)).concat([cellAt(2, 4), cellAt(2, 3)])
].map(route => route.concat([3, 4, 5, 6, 7].map(x => cellAt(x, 3))));
const roadCells = new Set(roads.flat());
const pads = new Set([[1,0],[1,2],[1,4],[3,2],[3,4],[4,2],[4,4],[5,2],[5,4],[6,2],[6,4]].map(([x, y])=>cellAt(x,y)));
const skills = {
 cao:{name:'護隊令', detail:'自己和 2 格內隊友，下一次受傷少 2 點。', guard:2, reach:2},
 dun:{name:'破陣斬', detail:'砍身旁 1 格的敵人，打 7 點。', power:7, reach:1},
 yuan:{name:'穿雲箭', detail:'射 5 格內的一名敵人，打 5 點。', power:5, reach:5}
};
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

function createTactics(){
 const unit = (name, mark, art, x, y, hp, power, reach, walk, skill=null)=>({
  name, mark, art, position:cellAt(x,y), hp, maxHp:hp, power, reach, walk,
  side:skill?'ally':'enemy', skill, moved:false, spent:false, skillUsed:false, guard:0
 });
 return {
  mode:'tactics', turn:1, selected:0, aiming:false, ended:false,
  message:'點武將選人。點綠框移動，點紅框裡的敵人攻擊。',
  units:[
   unit('曹操','曹',pictures+'065.webp',1,2,15,5,1,3,'cao'),
   unit('夏侯惇','惇',pictures+'066.webp',0,3,17,4,1,3,'dun'),
   unit('夏侯淵','淵',pictures+'061.webp',1,4,12,4,3,2,'yuan'),
   unit('山道斥候','敵',enemyArt,4,2,8,2,1,2),
   unit('山道弓手','弓',enemyArt,5,1,7,2,2,1),
   unit('糧倉守兵','守',enemyArt,7,2,10,3,1,0)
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
function reachable(unit){
 const visited=new Set([unit.position]), queue=[{position:unit.position, steps:0}];
 for(const {position, steps} of queue){
  if(steps===unit.walk)continue;
  for(const next of neighbors[position]){
   if(visited.has(next)||rocks.has(next)||actorAt(next))continue;
   visited.add(next);
   queue.push({position:next,steps:steps+1});
  }
 }
 visited.delete(unit.position);
 return visited;
}
function inRange(unit, position, reach=unit.reach){
 const steps=distance(unit.position,position);
 return steps>0&&steps<=reach;
}
function attack(attacker, target, power=attacker.power){
 const terrainBlock=forest.has(target.position)?1:0;
 const guardBlock=Math.min(target.guard,power-terrainBlock);
 const damage=power-terrainBlock-guardBlock;
 target.guard=0;
 target.hp=Math.max(0,target.hp-damage);
 return `${attacker.name}打中${target.name}，扣 ${damage} 點生命${terrainBlock?'，林地擋下 1 點':''}${guardBlock?`，護隊令擋下 ${guardBlock} 點`:''}。`;
}
function finishSkill(unit){
 unit.skillUsed=true;
 unit.spent=true;
 game.aiming=false;
 checkTactics();
 render();
}
function aimHint(unit){
 const skill=skills[unit.skill];
 const hasTarget=game.units.some(enemy=>enemy.side==='enemy'&&enemy.hp>0&&inRange(unit,enemy.position,skill.reach));
 return hasTarget?'點紫框裡的敵人出招。':'射程內沒有可打的敵人。';
}
function chooseSkill(){
 const unit=game.units[game.selected];
 if(game.ended||!unit||unit.hp<=0||unit.spent||unit.skillUsed)return;
 const skill=skills[unit.skill];
 if(skill.guard){
  const allies=game.units.filter(friend=>friend.side==='ally'&&friend.hp>0&&distance(unit.position,friend.position)<=skill.reach);
  for(const friend of allies)friend.guard=skill.guard;
  game.message=`${unit.name}用了「${skill.name}」，${allies.map(friend=>friend.name).join('、')}有了護盾。下個敵軍回合首次受傷少 ${skill.guard} 點。`;
  finishSkill(unit);
  return;
 }
 game.aiming=!game.aiming;
 game.message=game.aiming?aimHint(unit):tacticsHint(unit);
 render();
}
function finish(won, text){
 game.ended=true;
 game.won=won;
 game.message=(won?'過關！':'這一戰失利。')+text;
}
function checkTactics(){
 const allies=game.units.filter(unit=>unit.side==='ally'&&unit.hp>0);
 if(!allies.length){finish(false,'友軍已全部退場。');return}
 if(allies.some(unit=>unit.position===depot)||!game.units.some(unit=>unit.side==='enemy'&&unit.hp>0)){
  finish(true,'山道與糧倉已控制。');
 }
}
function tacticsHint(unit){
 if(unit.spent)return `${unit.name}本回合已攻擊。選另一位武將，或結束回合。`;
 if(unit.moved)return `${unit.name}本回合已移動。可攻擊紅框內的敵軍，或選另一位武將。`;
 return `已選${unit.name}。可點綠框移動，或點紅框攻擊。`;
}
function playTactics(position){
 const clicked=actorAt(position), selected=game.units[game.selected];
 if(clicked?.side==='ally'){
  game.selected=game.units.indexOf(clicked);
  game.aiming=false;
  game.message=tacticsHint(clicked);
 }else if(game.aiming){
  const skill=skills[selected.skill];
  if(clicked?.side==='enemy'&&inRange(selected,position,skill.reach)){
   game.message=`「${skill.name}」！${attack(selected,clicked,skill.power)}`;
   finishSkill(selected);
   return;
  }
  game.message=aimHint(selected);
 }else if(selected?.hp>0&&!selected.spent){
  if(clicked?.side==='enemy'&&inRange(selected,position)){
   game.message=attack(selected,clicked);
   selected.spent=true;
  }else if(!clicked&&!selected.moved&&reachable(selected).has(position)){
   selected.position=position;
   selected.moved=true;
   game.message=tacticsHint(selected);
  }else{
   game.message=clicked&&!selected.moved?'敵軍在射程外，可以先點綠框靠近。':tacticsHint(selected);
  }
 }else if(selected?.hp>0){
  game.message=tacticsHint(selected);
 }
 checkTactics();
 render();
}
function endTurn(){
 if(game.ended)return;
 const reports=[];
 for(const enemy of game.units.filter(unit=>unit.side==='enemy'&&unit.hp>0)){
  const targets=game.units.filter(unit=>unit.side==='ally'&&unit.hp>0);
  if(!targets.length)break;
  const closest=position=>Math.min(...targets.map(target=>distance(position,target.position)));
  if(closest(enemy.position)>enemy.reach){
   const options=[...reachable(enemy)].sort((a,b)=>closest(a)-closest(b));
   if(options.length&&closest(options[0])<closest(enemy.position))enemy.position=options[0];
  }
  const target=targets.filter(unit=>distance(enemy.position,unit.position)<=enemy.reach).sort((a,b)=>a.hp-b.hp)[0];
  if(target)reports.push(attack(enemy,target));
 }
 game.aiming=false;
 checkTactics();
 if(!game.ended){
  game.turn++;
  for(const unit of game.units){unit.moved=false;unit.spent=false;unit.guard=0}
  if(game.units[game.selected]?.hp===0)game.selected=game.units.findIndex(unit=>unit.side==='ally'&&unit.hp>0);
  game.message=(reports.length?reports.join(' '):'敵軍正在靠近。')+' 輪到你了。';
 }
 render();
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

const tiles={grass:['平地',''], forest:['樹林','林'],rock:['石壁','石'],goal:['糧倉','糧'],road:['敵軍路線','›'],pad:['建造位置','建']};
function terrain(position){
 if(game.mode==='tactics')return position===depot?'goal':rocks.has(position)?'rock':forest.has(position)?'forest':'grass';
 return position===gate?'goal':roadCells.has(position)?'road':pads.has(position)?'pad':'grass';
}
function health(unit){
 return `<span class="health" aria-hidden="true"><i style="width:${100*unit.hp/unit.maxHp}%"></i></span>`;
}
function renderBoard(){
 const tactics=game.mode==='tactics', unit=tactics?game.units[game.selected]:null;
 const ready=unit?.hp>0&&!unit.spent&&!game.ended;
 const moves=ready&&!unit.moved&&!game.aiming?reachable(unit):new Set();
 const reach=game.aiming?skills[unit.skill].reach:unit?.reach;
 for(const [position,button] of cells.entries()){
  const type=terrain(position),actor=tactics?actorAt(position):null,tower=tactics?null:game.towers.get(position);
  const [label,icon]=position===gate&&!tactics?['城門','門']:tiles[type];
  const direction=type==='road'&&position%columns===2&&position!==cellAt(2,3)?(position<cellAt(2,3)?'↓':'↑'):icon;
  button.dataset.terrain=type;
  button.classList.toggle('selected',tactics?!!actor&&actor===unit:position===game.selectedTower);
  button.classList.toggle('hostile',actor?.side==='enemy');
  button.classList.toggle('spent',!!actor?.spent);
  const inside=ready&&type!=='rock'&&inRange(unit,position,reach);
  const enemy=actor?.side==='enemy';
  const canAttack=inside&&enemy&&!game.aiming;
  const canUseSkill=inside&&enemy&&game.aiming;
  button.classList.toggle('attack',canAttack);
  button.classList.toggle('range',inside&&!actor&&!game.aiming);
  button.classList.toggle('skill-range',inside&&!actor&&game.aiming);
  button.classList.toggle('skill-target',canUseSkill);
  button.classList.toggle('move',moves.has(position));
  button.disabled=game.ended;
  button.innerHTML=actor?`<img class="token" src="${actor.art}" alt=""><span class="unit-mark">${actor.mark}</span>${actor.guard?'<span class="unit-guard">盾</span>':''}${health(actor)}`:
   tower?`<span class="tower" data-level="${tower.level}">${towers[tower.type].icon}<small>${tower.level}</small></span>`:direction;
  const options=[canAttack?'可攻擊':canUseSkill?'可用技能':inside&&!actor?(game.aiming?'技能範圍':'普攻範圍'):'',moves.has(position)?'可移動':''];
  const occupant=actor?`${actor.name}生命 ${actor.hp}/${actor.maxHp}${actor.guard?'，有護盾':''}`:tower?`${towers[tower.type].name} ${tower.level} 級`:'';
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
  [['回合',game.turn],['友軍',game.units.filter(unit=>unit.side==='ally'&&unit.hp>0).length],['敵軍',game.units.filter(unit=>unit.side==='enemy'&&unit.hp>0).length]]:
  [['波次',`${game.wave}/${waves.length}`],['軍資',game.supplies],['城門',`${game.gateHp}/8`],['擊退',game.killed]];
 const html=stats.map(([label,value])=>`<span>${label} <b>${value}</b></span>`).join('');
 if($('stats').innerHTML!==html)$('stats').innerHTML=html;
}
function renderStatus(){
 const status=$('message');
 const message=game.paused?'已暫停。點「繼續」讓這波敵軍接著走。':game.message;
 if(status.textContent!==message)status.textContent=message;
}
function renderCommand(){
 const title=$('command-title'), detail=$('command-detail'), button=$('command-action');
 if(game.mode==='tactics'){
  const unit=game.units[game.selected];
  if(game.ended||!unit||unit.hp<=0){
   button.hidden=true;
   title.textContent=game.won?'糧倉到手':'山道戰報';
   detail.textContent=game.won?'可以前往雙路守城。':'點「重玩」重新布陣。';
   return;
  }
  const skill=skills[unit.skill];
  title.textContent=game.aiming?`${skill.name} · 射程 ${skill.reach} 格`:`${unit.name} · 普攻 ${unit.reach} 格`;
  detail.textContent=game.aiming?game.message:`${skill.name} · ${skill.detail}`;
  button.textContent=game.aiming?'取消瞄準':unit.skillUsed?'本場已用完':unit.spent?'下回合可用':`用${skill.name}`;
  if(skill.guard)button.removeAttribute('aria-pressed');
  else button.setAttribute('aria-pressed',String(game.aiming));
  button.disabled=unit.spent||unit.skillUsed;
  button.hidden=false;
  return;
 }
 button.removeAttribute('aria-pressed');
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
 renderStats();
 renderStatus();
 renderInvaders();
 if(game.mode==='tactics'){
  actions.end.disabled=game.ended;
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
 const tactics=mode==='tactics';
 game=tactics?createTactics():createDefense();
 for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
 $('mission-title').textContent=tactics?'山道奪糧':'雙路守城';
 $('objective').textContent=tactics?'占領右側糧倉，或擊退所有守兵。':'在兩條路線旁建塔，守住三波，城門至少剩 1 點耐久。';
 if(tactics){
  $('legend').innerHTML='<span>綠虛線 可走</span><span class="key-attack">紅點 普攻範圍</span><span>紅框 可攻擊</span><span class="key-skill">紫點 技能範圍 · 紫框 可出招</span><span>每人每場一招，出招算一次攻擊。林地少受 1 點傷害。</span>';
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
}

$('command-action').onclick=()=>game.mode==='tactics'?chooseSkill():upgradeTower();
const board=$('board');
cells=positions.map(position=>{
 const button=document.createElement('button');
 button.type='button';
 button.className='cell'+((position+Math.floor(position/columns))%2?' alt':'');
 button.onclick=()=>{
  if(!game.ended&&!game.paused)(game.mode==='tactics'?playTactics:useTowerPad)(position);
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
