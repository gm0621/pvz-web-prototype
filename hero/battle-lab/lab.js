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
const towers = {
 arrow:{name:'箭塔', icon:'弓', cost:45, range:2.4, power:4, interval:.6},
 slow:{name:'緩行臺', icon:'緩', cost:30, range:2.1, power:1, interval:.65}
};
let game, cells = [], actions = {};

function createTactics(){
 const unit = (name, mark, art, x, y, hp, power, reach, walk, side='ally')=>({
  name, mark, art, position:cellAt(x,y), hp, maxHp:hp, power, reach, walk, side,
  moved:false, spent:false
 });
 return {
  mode:'tactics', turn:1, selected:0, ended:false,
  message:'選好武將，再點有虛線的格子。綠框可走，紅框可攻擊。',
  units:[
   unit('曹操','曹',pictures+'065.webp',1,2,15,5,1,3),
   unit('夏侯惇','惇',pictures+'066.webp',0,3,17,4,1,3),
   unit('夏侯淵','淵',pictures+'061.webp',1,4,12,4,3,2),
   unit('山道斥候','敵',enemyArt,4,2,8,2,1,2,'enemy'),
   unit('山道弓手','弓',enemyArt,5,1,7,2,2,1,'enemy'),
   unit('糧倉守兵','守',enemyArt,7,2,10,3,1,0,'enemy')
  ]
 };
}
function createDefense(){
 return {
  mode:'defense', wave:0, supplies:130, gateHp:8, killed:0, spawned:0, active:false,
  paused:false, ended:false, spawnIn:0, towerType:'arrow', enemies:[], towers:new Map(),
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
function attack(attacker, target){
 const blocked=forest.has(target.position)?1:0;
 const damage=attacker.power-blocked;
 target.hp=Math.max(0,target.hp-damage);
 return `${attacker.name}打中${target.name}，扣 ${damage} 點生命${blocked?'，林地擋下 1 點':''}。`;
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
  game.message=tacticsHint(clicked);
 }else if(selected?.hp>0&&!selected.spent){
  if(clicked?.side==='enemy'&&distance(selected.position,position)<=selected.reach){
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
 checkTactics();
 if(!game.ended){
  game.turn++;
  for(const unit of game.units){unit.moved=false;unit.spent=false}
  if(game.units[game.selected]?.hp===0)game.selected=game.units.findIndex(unit=>unit.side==='ally'&&unit.hp>0);
  game.message=(reports.length?reports.join(' '):'敵軍正在靠近。')+' 輪到你了。';
 }
 render();
}
function buildTower(position){
 if(!pads.has(position)){game.message='請點有「建」字的格子。';renderStatus();return}
 if(game.towers.has(position)){game.message='這一格已有守備設施。';renderStatus();return}
 const type=game.towerType, tower=towers[type];
 if(game.supplies<tower.cost){game.message=`軍資不足，建造${tower.name}需要 ${tower.cost}。`;renderStatus();return}
 game.supplies-=tower.cost;
 game.towers.set(position,{type, wait:0});
 game.message=`已建好${tower.name}。`;
 render();
}
function startWave(){
 if(game.ended||game.active||game.wave>=3)return;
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
 const amount=3+game.wave*2;
 game.spawnIn-=dt;
 if(game.spawned<amount&&game.spawnIn<=0){
  const heavy=game.wave===3&&game.spawned%3===2;
  const hp=7+game.wave*2+(heavy?7:0);
  game.enemies.push({route:game.spawned%2,progress:0,hp,maxHp:hp,speed:heavy?.86:1.08+game.wave*.04,slow:0});
  game.spawned++;
  game.spawnIn=.74;
 }
 for(const [position,tower] of game.towers){
  tower.wait-=dt;
  if(tower.wait>0)continue;
  const data=towers[tower.type],x=position%columns+.5,y=Math.floor(position/columns)+.5;
  const target=game.enemies.filter(enemy=>{
   const point=enemyPoint(enemy);
   return enemy.hp>0&&Math.hypot(x-point.x,y-point.y)<=data.range;
  }).sort((a,b)=>b.progress-a.progress)[0];
  if(!target)continue;
  target.hp-=data.power;
  if(tower.type==='slow')target.slow=1.1;
  tower.wait=data.interval;
  if(target.hp<=0){game.killed++;game.supplies+=5}
 }
 for(const enemy of game.enemies){
  if(enemy.hp<=0)continue;
  enemy.progress+=enemy.speed*(enemy.slow>0?.56:1)*dt;
  enemy.slow=Math.max(0,enemy.slow-dt);
  if(enemy.progress>=roads[enemy.route].length-1){enemy.hp=0;game.gateHp=Math.max(0,game.gateHp-1)}
 }
 game.enemies=game.enemies.filter(enemy=>enemy.hp>0);
 if(game.gateHp===0){finish(false,'城門已被突破。');game.active=false;render()}
 else if(game.spawned===amount&&!game.enemies.length){
  game.active=false;
  if(game.wave===3)finish(true,'三波都守住了，城門平安。');
  else{game.supplies+=25;game.message=`第 ${game.wave} 波已守住。補給 25 軍資，整備後再開下一波。`}
  render();
 }
 renderInvaders();
 renderStats();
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
 const moves=unit?.hp>0&&!unit.moved&&!unit.spent?reachable(unit):new Set();
 for(const [position,button] of cells.entries()){
  const type=terrain(position),actor=tactics?actorAt(position):null,tower=tactics?null:game.towers.get(position);
  const [label,icon]=position===gate&&!tactics?['城門','門']:tiles[type];
  const direction=type==='road'&&position%columns===2&&position!==cellAt(2,3)?(position<cellAt(2,3)?'↓':'↑'):icon;
  button.dataset.terrain=type;
  button.classList.toggle('selected',!!actor&&actor===unit);
  button.classList.toggle('hostile',actor?.side==='enemy');
  button.classList.toggle('spent',!!actor?.spent);
  const canAttack=unit?.hp>0&&!unit.spent&&actor?.side==='enemy'&&distance(unit.position,position)<=unit.reach;
  button.classList.toggle('attack',canAttack);
  button.classList.toggle('move',moves.has(position));
  button.disabled=game.ended;
  button.innerHTML=actor?`<img class="token" src="${actor.art}" alt=""><span class="unit-mark">${actor.mark}</span>${health(actor)}`:tower?`<span class="tower">${towers[tower.type].icon}</span>`:direction;
  button.setAttribute('aria-label',`第 ${Math.floor(position/columns)+1} 列第 ${position%columns+1} 格，${label}`+
   (actor?`，${actor.name}生命 ${actor.hp}/${actor.maxHp}`:tower?`，${towers[tower.type].name}`:'')+
   (canAttack?'，可攻擊':moves.has(position)?'，可移動':''));
 }
}
function renderInvaders(){
 $('enemies').innerHTML=game.mode==='defense'?game.enemies.map(enemy=>{
  const {x,y}=enemyPoint(enemy);
  return `<span class="invader" style="left:${100*x/columns}%;top:${100*y/rows}%">${health(enemy)}</span>`;
 }).join(''):'';
}
function renderStats(){
 const tactics=game.mode==='tactics';
 const stats=tactics?
  [['回合',game.turn],['友軍',game.units.filter(unit=>unit.side==='ally'&&unit.hp>0).length],['敵軍',game.units.filter(unit=>unit.side==='enemy'&&unit.hp>0).length]]:
  [['波次',`${game.wave}/3`],['軍資',game.supplies],['城門',`${game.gateHp}/8`],['擊退',game.killed]];
 const html=stats.map(([label,value])=>`<span>${label} <b>${value}</b></span>`).join('');
 if($('stats').innerHTML!==html)$('stats').innerHTML=html;
}
function renderStatus(){
 const status=$('message');
 const message=game.paused?'已暫停。點「繼續」讓這波敵軍接著走。':game.message;
 if(status.textContent!==message)status.textContent=message;
}
function render(){
 renderBoard();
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
  actions[type].setAttribute('aria-pressed',String(game.towerType===type));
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
 $('legend').textContent=tactics?'林地少受 1 點傷害 · 石壁不能通過 · 夏侯淵可遠距離射擊':'箭頭標示敵軍行進方向 · 建 可放守備設施 · 敵軍到城門會扣 1 點耐久';
 $('tools').replaceChildren();
 actions={};
 if(tactics){
  addAction('end','結束回合',endTurn,true);
  addAction('next','前往雙路守城 →',()=>setMode('defense'),true);
 }else{
  for(const [type,tower] of Object.entries(towers))addAction(type,`${tower.name} ${tower.cost}`,()=>{game.towerType=type;game.message=type==='arrow'?'箭塔會自動射擊附近敵軍。':'緩行臺讓敵人走慢，適合搭配箭塔。';render()});
  addAction('wave','迎接第 1 波',startWave,true);
  addAction('pause','暫停',()=>{game.paused=!game.paused;render()});
 }
 render();
}

const board=$('board');
cells=positions.map(position=>{
 const button=document.createElement('button');
 button.type='button';
 button.className='cell'+((position+Math.floor(position/columns))%2?' alt':'');
 button.onclick=()=>{
  if(!game.ended&&!game.paused)(game.mode==='tactics'?playTactics:buildTower)(position);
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
