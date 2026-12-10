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
const roles = {cao:'指揮',dun:'前衛',yuan:'弓手',liubei:'護衛',guanyu:'刀將',zhangfei:'矛將',
 caohong:'接應',sunjian:'先鋒',chengpu:'長矛',huanggai:'守備',zumao:'誘敵',huangzhong:'弓手',fazheng:'軍師',dianwei:'斷後',
 zhaoyun:'斷後',dengzhi:'接應',zhugeliang:'軍師',wangjun:'水軍統帥',
 'shu-bow':'遠射','shu-guard':'護衛','jin-bow':'遠射','jin-guard':'護航'};
const escortRoad=Array.from({length:7},(_,index)=>cellAt(index+1,3));
const ambushTile=cellAt(4,3);
const tacticsMission=()=>campaign?.tactics?.mission;
const usesPinnedTacticsHud=()=>!!(game.siege||game.cargo||game.ridge||game.jiguGuard);
const tacticsTurnLimit=()=>campaign?.tactics?.turns??(['escort','rescue','thunder-rescue'].includes(tacticsMission())?10:turnLimit);
const safeZone=position=>position%columns<2;
const retreatTurn=3;
const rearGuardTurns=2;
const siteWork=2;
const siteThreat=position=>game.units.some(unit=>unit.side==='enemy'&&unit.hp>0&&distance(unit.position,position)<=1);
const rocks = new Set([cellAt(3, 0), cellAt(3, 1), cellAt(4, 4)]);
const gateRow=3;
const gate = cellAt(columns-1,gateRow);
const mainRoads = [
 [0, 1, 2].map(x => cellAt(x, 1)).concat([cellAt(2, 2), cellAt(2, 3)]),
 [0, 1, 2].map(x => cellAt(x, 5)).concat([cellAt(2, 4), cellAt(2, 3)])
].map(route => route.concat([3, 4, 5, 6, 7].map(x => cellAt(x, 3))));
const flankRoads=[1,5].map(row=>Array.from({length:columns},(_,x)=>cellAt(x,row))
 .concat(cellAt(columns-1,gateRow+Math.sign(row-gateRow)),gate));
const roads=[...mainRoads,...flankRoads];
const roadCells = new Set(mainRoads.flat());
const pads = new Set([[1,0],[1,2],[1,4],[3,2],[3,4],[4,2],[4,4],[5,2],[5,4],[6,2],[6,4]].map(([x, y])=>cellAt(x,y)));
const mountainChoke = new Set([cellAt(2,2),cellAt(2,3),cellAt(2,4)]);
const skills = {
 cao:{name:'護隊令', detail:'護住 2 格內友軍，首擊少 2 點。', guard:2, reach:2, cost:6},
 dun:{name:'破陣斬', detail:'近身 1 格，傷害 7。', power:7, reach:1, cost:5},
 yuan:{name:'穿雲箭', detail:'射程 5 格，傷害 5。', power:5, reach:5, cost:6},
 liubei:{name:'仁德護隊',detail:'護住 2 格內友軍，首擊少 3 點。',guard:3,reach:2,cost:5},
 guanyu:{name:'青龍斬',detail:'近身 1 格，傷害 8。',power:8,reach:1,cost:5},
 zhangfei:{name:'燕人突刺',detail:'相距 2 格內，傷害 6。',power:6,reach:2,cost:4},
 huangzhong:{name:'高地一箭',detail:'射程 4 格，傷害 8。站在高地再多打 1 點。',power:8,reach:4,cost:5},
 fazheng:{name:'整隊護陣',detail:'給 2 格內的友軍護盾，首擊少 4 點。',guard:4,reach:2,cost:4},
 caohong:{name:'盾陣接應',detail:'護住 2 格內友軍，首擊少 4 點。',guard:4,reach:2,cost:4},
 dianwei:{name:'護住退路',detail:'護住 1 格內友軍和自己，抵擋 5 點傷害。',guard:5,reach:1,cost:4},
 zhaoyun:{name:'子龍開路',detail:'相距 2 格內，傷害 7。',power:7,reach:2,cost:4},
 dengzhi:{name:'整隊掩護',detail:'護住自己和 2 格內的友軍，首擊少 4 點。',guard:4,reach:2,cost:4},
 zhugeliang:{name:'護住撤路',detail:'護住自己和 2 格內的友軍，首擊少 5 點。',guard:5,reach:2,cost:4},
 wangjun:{name:'破浪箭',detail:'射程 3 格，傷害 8。',power:8,reach:3,cost:4},
 'shu-bow':{name:'連射',detail:'射程 4 格，傷害 7。',power:7,reach:4,cost:4},
 'shu-guard':{name:'舉盾護隊',detail:'護住自己和相鄰友軍，首擊少 5 點。',guard:5,reach:1,cost:4},
 'jin-bow':{name:'連弩齊射',detail:'射程 4 格，傷害 7。',power:7,reach:4,cost:4},
 'jin-guard':{name:'靠船掩護',detail:'護住自己和 2 格內的友艦，首擊少 4 點。',guard:4,reach:2,cost:4},
 sunjian:{name:'虎威奮擊',detail:'近身 1 格，傷害 8。',power:8,reach:1,cost:5},
 chengpu:{name:'鐵脊橫掃',detail:'相距 2 格內，傷害 7。',power:7,reach:2,cost:5},
 huanggai:{name:'堅陣護軍',detail:'護住 2 格內友軍，首擊少 4 點。',guard:4,reach:2,cost:4},
 zumao:{name:'護身突圍',detail:'自己和身旁一格的友軍，首擊少 3 點。',guard:3,reach:1,cost:4}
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
 return Array.from({length:tacticsTurnLimit()},(_,index)=>{
  const turn=index+1;
  if(turn===earlyRain||turn===lateRain)return ['下雨',winds.calm];
  return [Math.random()<.5?'晴':'多雲',dryWinds[Math.floor(Math.random()*dryWinds.length)]];
 });
}
const weatherLabel = ([sky,wind]) => `${sky} · ${wind.label}`;
const canBurn = position => !rocks.has(position)&&!camps.has(position)&&position!==depot&&
 !(['rescue','hazard-rescue'].includes(tacticsMission())&&safeZone(position));
const towers = {
 arrow:{name:'箭塔',icon:'弓',cost:45,upgradeCost:35,tip:'射得快。放在夏侯惇兩格內，可接斷路斬補一箭。',upgrade:'射得更遠，每箭更痛',
  levels:[{range:2.4,power:4,interval:.6},{range:2.8,power:7,interval:.6}]},
 slow:{name:'緩行臺',icon:'緩',cost:30,upgradeCost:25,tip:'放慢快跑兵，讓其他人有時間出手。',upgrade:'範圍更大，敵人走得更慢',
  levels:[{range:2.1,power:1,interval:.65,duration:1.1,speedFactor:.56,slowSlot:0},
   {range:2.5,power:1,interval:.65,duration:1.6,speedFactor:.37,slowSlot:1}]},
 stone:{name:'投石塔',icon:'石',cost:55,upgradeCost:35,tip:'一顆石頭能打到擠在一起的敵兵。',upgrade:'射程和打擊範圍都變大',
  levels:[{range:2.6,power:5,splash:1.05,interval:.90},{range:3,power:7,splash:1.3,interval:.82}]},
 bolt:{name:'破甲弩',icon:'弩',cost:60,upgradeCost:40,tip:'射得遠，打盾兵和攻城兵特別痛。',upgrade:'射得更遠，破甲傷害更高',
  levels:[{range:2.9,power:6,heavy:3,interval:.85},{range:3.3,power:9,heavy:4,interval:.78}]},
 dun:{name:'夏侯惇',melee:true,icon:'惇',general:true,portrait:pictures+'066.webp',cost:50,upgradeCost:30,
  tip:'守住路口，砍擊並拖慢靠近的敵人。',upgrade:'砍得更重，能把敵人拖得更慢',
  levels:[{range:1.65,power:5,interval:.46,duration:.65,speedFactor:.72,slowSlot:2},
   {range:1.9,power:8,interval:.42,duration:.82,speedFactor:.60,slowSlot:3}]},
 yuan:{name:'夏侯淵',icon:'淵',general:true,portrait:pictures+'061.webp',cost:55,upgradeCost:35,
  tip:'遠距放箭，優先攔跑得快的敵兵。',upgrade:'射程更長，箭傷更高',
  levels:[{range:2.95,power:5,interval:.48},{range:3.35,power:8,interval:.44}]},
 chengpu:{name:'程普',icon:'普',general:true,melee:true,artwork:'chengpu',cost:55,upgradeCost:35,
  tip:'長矛打得遠。絕招橫掃附近三名敵兵。',upgrade:'長矛刺得更遠、更痛',
  levels:[{range:2.45,power:5,interval:.55},{range:2.85,power:8,interval:.52}]},
 huanggai:{name:'黃蓋',icon:'蓋',general:true,melee:true,artwork:'huanggai',cost:50,upgradeCost:30,
  tip:'用鐵鞭截住敵兵。絕招拖慢近處敵人。',upgrade:'鞭打更重，敵人走得更慢',
  levels:[{range:1.9,power:4,interval:.5,duration:1.0,speedFactor:.72,slowSlot:2},
   {range:2.2,power:7,interval:.47,duration:1.2,speedFactor:.60,slowSlot:3}]}
};
const defenseSkills = {
 dun:{name:'斷路斬',icon:'斬',tip:'掃斬並拖慢敵兵，兩格內的箭塔能補一箭。',range:2.15,power:6,cooldown:8,duration:2,speedFactor:.48,slowSlot:4},
 yuan:{name:'穿雲連射',icon:'箭',tip:'朝亮格內最靠近城門的三名敵兵射箭。',range:3.6,power:7,cooldown:9,limit:3},
 chengpu:{name:'鐵脊橫掃',icon:'掃',tip:'用長矛橫掃亮格內最多三名敵兵。',range:3.0,power:10,cooldown:8,limit:3},
 huanggai:{name:'堅陣護軍',icon:'盾',tip:'打中並拖慢亮格內靠近營地的敵兵。',range:2.4,power:5,cooldown:7,duration:2.7,slowSlot:4}
};
const slowEffects = [...towers.slow.levels,...towers.dun.levels,defenseSkills.dun];
const defenseReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compactDefense = matchMedia('(orientation: landscape) and (max-height: 555px)');
const defenseShortcutDockLevels = new Set([14, 21, 60, 111, 138, 165]);
const defenseSupportCueDuration = 3;
const invaderTypes = {
 foot:{art:'raider',name:'步兵',mark:'步',speed:1.14,extraHp:0,gateDamage:1},
 scout:{art:'raider',name:'快跑兵',mark:'快',speed:1.65,extraHp:-2,gateDamage:1},
 shield:{art:'shield',name:'盾兵',mark:'盾',speed:.86,extraHp:6,armor:1,heavy:true,gateDamage:1},
 siege:{art:'boss',name:'攻城兵',mark:'攻',speed:.76,extraHp:12,heavy:true,gateDamage:2},
 commander:{art:'boss',name:'攻城主將',mark:'將',speed:1.02,extraHp:89,armor:2,heavy:true,gateDamage:8}
};
const waves = [
 {name:'步兵探路',interval:.77,units:[['foot',0],['foot',1],['scout',0],['foot',1],['foot',0],['foot',1]]},
 {name:'快兵走下路，盾兵走上路',interval:.66,units:[['scout',1],['foot',0],['shield',0],['scout',1],['foot',1],['shield',0],['scout',1],['foot',0]]},
 {name:'攻城兵扣城門 2 點',interval:.61,units:[['siege',0],['scout',1],['shield',1],['foot',0],['siege',1],['scout',0],['foot',1],['shield',0],['foot',0],['scout',1]]},
 {name:'雙路夾攻',tip:'沿金色箭頭看，快跑兵會從上下兩邊繞到城門。',interval:.57,units:[
  ['scout',2,0],['scout',3],['foot',0,0],['foot',1],['scout',3,0],['shield',0],
  ['scout',2,0],['shield',1],['scout',3,0],['scout',2],['siege',0,0],['siege',1]
 ]},
 {name:'盾兵開路',tip:'盾兵帶著快跑兵從上方繞行，破甲弩打盾兵比較痛。',interval:.49,units:[
  ['shield',2,0],['shield',0],['scout',2,0],['scout',2],['siege',1],['shield',2,0],['shield',1],
  ['scout',2,0],['scout',2],['siege',0,0],['siege',1],['shield',2,0],['scout',2],['foot',1]
 ]},
 {name:'城門決戰',tip:'主將會從下方繞行，最後三格開始加速。闖進城門就失守！',interval:.43,units:[
  ['shield',3,0],['shield',0],['scout',3,0],['scout',1],['siege',0],['shield',3,0],
  ['commander',3],['scout',3,0],['shield',3],['siege',1,0],['siege',0],['scout',3,0],
  ['scout',3],['shield',0,0],['shield',3],['foot',1]
 ]}
];
const defenseWaves=()=>campaign?.defense?.waves??waves;
const defenseWaveIndex=()=>game.active||game.ended?game.wave-1:Math.min(game.wave,defenseWaves().length-1);
const defenseCount=()=>['零','一','二','三','四','五','六'][defenseWaves().length]??String(defenseWaves().length);
const defenseFort=()=>campaign?.defense?.fort??'城門';
const defenseCommander=()=>campaign?.defense?.commander??'攻城主將';
const defenseRoad=route=>game.lines?.[route]?.path??roads[route];
const defenseWithdrawalReady=()=>!!campaign?.defense?.withdraw&&!game.active&&!game.ended&&game.wave===defenseWaves().length&&game.gateHp>0;
const isRidgePad=position=>campaign?.defense?.ridgePads?.some(([x,y])=>cellAt(x,y)===position);
const ridgeRangeBonus=(position,type)=>isRidgePad(position)&&['arrow','bolt'].includes(type)?1:0;
const defenseReserve=25;
let game, cells = [], actions = {}, pickerOpener=null;
let campaign=null;
const tacticsGoal=()=>campaign?.goal??(tacticsMission()==='escort'?'營地':'糧倉');
const tacticsGuard=()=>campaign?.guard??'石魁';

function tacticsUnit(name, mark, art, x, y, hp, power, reach, walk, skill=null){
 return {
  name, mark, art, position:cellAt(x,y), hp, maxHp:hp, power, reach, walk,
  side:skill?'ally':'enemy', facing:skill?1:-1, skill, mp:skill?startingMp:0, movePath:null, spent:false, countered:false, guard:0
 };
}
const missionAllies={
 liubei:['劉備','備','../assets/liubei.png',18,4,1,3],
 guanyu:['關羽','關','../assets/guanyu.webp',20,6,1,3],
 zhangfei:['張飛','張','../assets/zhangfei.png',22,5,1,3],
 cao:['曹操','曹',pictures+'065.webp',18,5,1,3],
 dun:['夏侯惇','惇',pictures+'066.webp',22,4,1,3],
 caohong:['曹洪','洪',pictures+'067.webp',24,4,1,4],
 sunjian:['孫堅','孫',pictures+'068.webp',21,5,1,3],
 chengpu:['程普','程',pictures+'069.webp',20,5,1,3],
 huanggai:['黃蓋','蓋',pictures+'070.webp',24,4,1,4],
 huangzhong:['黃忠','忠','../assets/portraits/huang-zhong.webp',20,5,3,3],
 fazheng:['法正','法','../assets/portraits/fa-zheng.webp',18,4,1,3],
 dianwei:['典韋','典',pictures+'073.webp',29,5,1,3],
 zhaoyun:['趙雲','趙',pictures+'038.webp',27,5,1,3],
 dengzhi:['鄧芝','鄧',pictures+'015.webp',22,4,1,4],
 zhugeliang:['諸葛亮','諸',pictures+'039.webp',24,5,2,3],
 'shu-bow':['蜀軍弓隊','弓','../../assets/characters/shu-archer.webp',22,5,3,3],
 'shu-guard':['蜀軍後隊','盾','../../assets/characters/shield-general.webp',28,6,1,4],
 wangjun:['王濬','王','../assets/portraits/wang-jun.webp',28,6,2,4],
 'jin-bow':['晉軍弓船','弓','../../assets/characters/shu-archer.webp',22,5,3,4],
 'jin-guard':['晉軍護衛船','衛','../../assets/characters/shield-general.webp',28,6,1,4],
 zumao:['祖茂','赤',enemyArt,21,4,1,4]
};
const missionFoes={
 yellow:['黃巾步兵','敵',enemyArt,8,2,1,2,{}],
 shikui:['石魁','將','../assets/shi-kui.png',18,3,1,0,{boss:true,shield:true}],
 jiaolu:['焦魯','將','../assets/jiao-lu.png',14,3,1,2,{boss:true,artwork:'jiaolu'}],
 zhangjiao:['張角','將','../assets/zhang-jiao.png',24,3,1,0,{boss:true,artwork:'zhangjiao'}],
 zhangbao:['張寶','寶','../assets/zhang-bao.png',25,3,1,0,{boss:true,artwork:'zhangbao'}],
 zhangliang:['張梁','梁','../assets/zhang-liang.png',26,3,1,0,{boss:true,artwork:'zhangliang'}],
 xurong:['徐榮','將',pictures+'095.webp',24,4,1,2,{boss:true,artwork:'xurong'}],
 xiahouyuan:['夏侯淵','淵',pictures+'061.webp',19,3,3,0,{boss:true,artwork:'yuan'}],
 zhangxiu:['張繡','繡',pictures+'086.webp',25,4,1,2,{boss:true,artwork:'zhangxiu'}],
 'wan-guard':['張繡軍追兵','追',enemyArt,9,2,1,2,{artwork:'dong-guard'}],
 'wei-pursuer':['魏軍追兵','追','../../assets/characters/future-generals/wei-season2/halberd-soldier.webp',9,2,1,2,{artwork:'han-guard'}],
 haozhao:['郝昭','郝',pictures+'011.webp',18,3,2,0,{boss:true,fortified:true,artwork:'portrait'}],
 'river-raider':['截糧快船','敵',null,10,2,2,2,{}],
 'han-guard':['漢中守軍','守','../../assets/characters/future-generals/wei-season2/halberd-soldier.webp',8,2,1,2,{artwork:'han-guard'}],
 dong:['董軍步兵','敵',enemyArt,8,2,1,2,{artwork:'dong-guard'}]
};
function missionEnemy(key,x,y){
 const [name,mark,art,hp,power,reach,walk,features]=missionFoes[key];
 return {...tacticsUnit(name,mark,art,x,y,hp,power,reach,walk),...features};
}
function createTactics(){
 const mission=tacticsMission();
 const battle={
  mode:'tactics', turn:1, weather:drawWeather(), selected:0, order:'move', target:null, fireTarget:null, fires:new Map(), coverIntroSeen:false, duel:null, undoNotice:'', pendingMove:null, menuOpen:true, ended:false, busy:false, enemyTurn:false,
  message:`點武將選人。沿上坡或繞南路，在${tacticsGoal()}守過敵軍回合。`,
  units:[
   tacticsUnit('曹操','曹',pictures+'065.webp',1,2,15,5,1,3,'cao'),
   tacticsUnit('夏侯惇','惇',pictures+'066.webp',0,3,17,4,1,3,'dun'),
   tacticsUnit('夏侯淵','淵',pictures+'061.webp',1,4,12,4,3,2,'yuan'),
   tacticsUnit(`${campaign?.enemyArmy??'山道'}斥候`,'敵',enemyArt,4,2,8,2,1,2),
   tacticsUnit(`${campaign?.enemyArmy??'山道'}弓手`,'弓','../../assets/characters/shu-archer.webp',5,1,7,2,2,1),
   {...tacticsUnit(tacticsGuard(),'將','../assets/shi-kui.png',7,2,10,3,1,0),boss:true}
  ]
 };
 if(!mission)return battle;
 const setup=campaign.tactics;
 if(setup.squad){
  battle.units=setup.squad.map(([key,x,y])=>{
   const [name,mark,art,hp,power,reach,walk]=missionAllies[key];
   return tacticsUnit(name,mark,art,x,y,hp,power,reach,walk,key);
  });
  battle.units.push(...setup.foes.map(([key,x,y])=>missionEnemy(key,x,y)));
  battle.message=setup.objective;
  if(setup.rampart)battle.siege={walls:new Set(setup.rampart.map(([x,y])=>cellAt(x,y))),withdraw:false};
  if(setup.cargo){
   battle.cargo={...setup.cargo,delivered:0,step:0,channel:0};
   for(const unit of battle.units)unit.boat=true;
  }
  if(setup.ridge)battle.ridge={position:cellAt(...setup.ridge),signaled:false};
  if(setup.rearGuard)battle.rearGuard={position:cellAt(...setup.rearGuard),held:0};
  if(setup.jiguGuard)battle.jiguGuard={position:cellAt(...setup.jiguGuard),covered:false};
  if(setup.escortRoutes)battle.convoy={group:0,step:0,launched:mission!=='supply',routes:setup.escortRoutes.map(([row,start,end])=>
   Array.from({length:end-start+1},(_,step)=>cellAt(start+step,row)))};
  if(setup.seals)battle.seals=setup.seals.map(([name,x,y])=>({name,position:cellAt(x,y),broken:false}));
  if(setup.flagRounds){
   battle.flagRounds=setup.flagRounds.map(round=>({symbol:round.symbol,flags:new Map(round.flags.map(([mark,x,y])=>[cellAt(x,y),mark]))}));
   battle.flagsFound=0;
   battle.checkedFlags=new Set();
   battle.flagNotice='';
  }
  if(setup.decoyPosts){
   battle.decoyPosts=new Set(setup.decoyPosts.map(([x,y])=>cellAt(x,y)));
   battle.decoy=null;
  }
  if(setup.rescueParties){
   battle.civilians=setup.rescueParties.map(([name,mark,x,y])=>({name,mark,position:cellAt(x,y),carrier:null,safe:false}));
  }
  if(setup.sites)battle.sites=setup.sites.map(([name,mark,x,y])=>({name,mark,position:cellAt(x,y),work:0}));
  if(setup.civilians){
   battle.civilians=setup.civilians.map(([x,y],index)=>({name:`第 ${index+1} 隊鄉民`,position:cellAt(x,y),carrier:null,safe:false}));
   if(setup.fires){
    for(const [x,y] of setup.fires)battle.fires.set(cellAt(x,y),3);
    battle.weather[0]=['晴',winds.east];
    battle.weather[1]=['多雲',winds.east];
    battle.weather[2]=['下雨',winds.calm];
   }else battle.weather.fill(['晴',winds.calm]);
  }
  return battle;
 }
 const escort=mission==='escort';
 battle.cart=escort?0:null;
 battle.ambushDone=false;
 battle.message=escort?'讓武將靠近糧車，再按「結束回合」。先看一下前方有沒有敵兵。':
  '劉備靠近金色山口，引雷烈過來。關羽和張飛已在南北兩側準備。';
 battle.units=[
  tacticsUnit('劉備','備','../assets/liubei.png',escort?1:2,escort?2:3,18,4,1,3,'liubei'),
  tacticsUnit('關羽','關','../assets/guanyu.webp',escort?2:3,2,20,6,1,3,'guanyu'),
  tacticsUnit('張飛','張','../assets/zhangfei.png',escort?1:3,4,22,5,1,3,'zhangfei'),
  tacticsUnit('黃巾步兵','敵',enemyArt,escort?4:6,escort?2:1,8,2,1,2),
  tacticsUnit('黃巾步兵','敵',enemyArt,escort?5:6,escort?4:5,8,2,1,2),
 ];
 if(!escort)battle.units.push({...tacticsUnit('雷烈','將','../assets/lei-lie.png',6,3,22,4,1,2),boss:true,artwork:'leilie'});
 return battle;
}
function createDefense(){
 const rules=campaign?.defense;
 const maxGateHp=rules?.maxHp??8;
 const lines=Object.entries(rules?.approaches??{}).filter(([,approach])=>approach.durability).map(([route,approach])=>{
  const path=roads[route].slice(0,columns);
  return [route,{...approach,route, path,pos:path.at(-1),hp:approach.durability}];
 });
 return {
  mode:'defense', wave:0, supplies:rules?.supply??130, gateHp:maxGateHp, maxGateHp,
  lines:lines.length?Object.fromEntries(lines):null,
  repairs:rules?.repairs??0, killed:0, spawned:0, active:false,
  paused:false, ended:false, spawnIn:0, towerType:null, selectedTower:null, pickPad:null,
  previewPad:null, skillPreview:false, relocating:false, axe:null, enemies:[], towers:new Map(), shots:[], supportCue:null,
  message:''
 };
}

function actorAt(position){
 return game.units.find(unit=>unit.hp>0&&unit.position===position);
}
function rearGuardAtPost(){
 const post=game.rearGuard??game.jiguGuard;
 const guard=post&&actorAt(post.position);
 return guard?.skill===(game.rearGuard?'dianwei':'zhaoyun')?guard:null;
}
function wanchengRescueArrived(){
 return game.turn>game.rearGuard?.heldOn;
}
function jiguCanWithdraw(){
 return game.jiguGuard?.covered&&game.turn>=retreatTurn;
}
function movementRoutes(unit){
 if(unit.skill==='dianwei'&&game.rearGuard?.held===rearGuardTurns)return new Map();
 const routes=new Map([[unit.position,{position:unit.position,cost:0,previous:null}]]);
 const queue=[routes.get(unit.position)];
 for(const step of queue){
  if(routes.get(step.position)!==step)continue;
  for(const next of neighbors[step.position]){
   if((!game.cargo&&rocks.has(next))||game.siege?.walls.has(next)||actorAt(next))continue;
   const cost=step.cost+(!game.cargo&&forest.has(next)?2:1);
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
 if(unit.side==='ally'||path.some(visibleInFog))await tacticsMotion.move(unit,cells[path[0]],path.slice(1).map(position=>cells[position]));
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
const sealsBroken=()=>game.seals?.every(seal=>seal.broken);
function attackProtection(target){
 if(target?.fortified)return '城牆擋住';
 if(target?.boss&&game.ridge&&!game.ridge.signaled)return '等法正下令';
 return '';
}
function attackProtectionHint(target){
 if(!target.fortified)return '讓黃忠在高地守過敵軍回合。';
 if(game.siege.withdraw)return '接應已到，帶全隊回左側綠格。';
 return game.sites.every(site=>site.work===siteWork)?'兩處陣地已穩住，結束回合等接應。':'先穩住城外兩處陣地。';
}
function attackEffect(attacker,target,power){
 const height=!game.cargo&&attacker.reach>1&&highGround.has(attacker.position)?1:0;
 const cover=!game.cargo&&forest.has(target.position)?1:0;
 const mission=tacticsMission();
 const opening=target.boss&&mission==='wind-duel'&&sealsBroken()&&!currentHazard()?2:0;
 const guard=Math.min(target.guard,power+height+opening-cover), impact=power+height+opening-cover-guard;
 const guarded=target.boss&&((mission==='ambush'&&!game.ambushDone)||['retreat','rear-guard','decoy','thunder-rescue','wind-duel'].includes(mission));
 const shieldFace=target.shield&&Math.floor(attacker.position/columns)===Math.floor(target.position/columns)&&attacker.position<target.position;
 const breakShield=target.shield&&!shieldFace&&actorAt(target.position-1)?.side==='ally';
 const shielded=target.shield&&!breakShield;
 const sealed=target.boss&&game.seals&&!sealsBroken();
 const protection=attackProtection(target);
 const damage=sealed||protection?0:shielded?Math.min(impact,1,target.hp-1):guarded?Math.min(impact,target.hp-1):impact;
 return {damage,height,cover,guard,breakShield,shielded,sealed,opening,protection};
}
function attack(attacker, target, power=attacker.power){
 const {damage,height,cover,guard,breakShield,shielded,sealed,opening,protection}=attackEffect(attacker,target,power);
 if(protection)return `${target.name}擋住了這一擊。${attackProtectionHint(target)}`;
 if(sealed)return tacticsMission()==='wind-duel'?'黃旗陣擋住攻擊，讓張飛先破兩面黃旗。':'符障擋住攻擊，先破解兩面符旗。';
 if(breakShield)target.shield=false;
 target.guard=0;
 target.hp=Math.max(0,target.hp-damage);
 return `${attacker.name}打中${target.name}，扣 ${damage} 點生命${breakShield?'，從側面破盾':shielded?'，石魁大盾擋住攻勢':''}${opening?'，趁收招多打 2 點':''}${height?'，高地加 1 點':''}${cover?'，林地擋下 1 點':''}${guard?`，護隊令擋下 ${guard} 點`:''}。`;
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
 if(!target||target.side!=='enemy'||attackProtection(target)||game.ended||game.busy||unit.hp<=0||unit.spent||target.hp<=0||!inRange(unit,target.position))return;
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
 if(!skill.guard&&(!target||target.side!=='enemy'||attackProtection(target)||target.hp<=0||!inRange(unit,target.position,skill.reach)))return;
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
 return !tacticsMission()&&unit.skill==='cao'&&unit.hp>0&&!unit.spent&&unit.mp>=firePlan.cost;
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
  if(time<=1||(tacticsMission()!=='hazard-rescue'&&Math.random()<(forest.has(position)?.12:.25)))continue;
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
 if(!foe?.boss||foe.hp<=0||unit.hp<=0||unit.spent||game.busy||game.ended||!inRange(unit,foe.position,1))return false;
 const duelist=tacticsMission()==='wind-duel'?'zhangfei':'guanyu';
 return !tacticsMission()||(sealsBroken()&&unit.skill===duelist&&foe.hp<=foe.maxHp*.6&&
  Math.floor(unit.position/columns)===Math.floor(foe.position/columns));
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
 const weapon={zhangbao:'符杖',zhangliang:'環刀'}[duel.foe.artwork]??'狼牙棒';
 $('tactics-duel-cue').textContent=duel.result||`第 ${duel.exchange+1} 回 · ${duel.foe.name}${attacks.heavy?`舉起${weapon}，準備重擊！`:`收起${weapon}試探，可以趁機出擊！`}`;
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
 duel.report=`${unit.name}打中${foe.name}，造成 ${hit} 點傷害${foe.hp?`，受到 ${received} 點反擊傷害`:''}。`;
 if(!foe.hp){
  const retreat={zhangbao:'張寶收杖退走。',zhangliang:'張飛挑落大旗，張梁收兵退走。'}[foe.artwork];
  duel.result=retreat?`單挑勝利！${retreat}`:`單挑勝利！${foe.name}退場。進駐${tacticsGoal()}後，還要守過敵軍回合。`;
 }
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
 render();
 if(game.ended){(actions.report??$('retry')).focus({preventScroll:true});return}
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
function reportCampaignResult(){
 if(!campaign||!game.ended||game.duel||game.busy)return;
 const participants=game.mode==='defense'
  ?[...game.towers.values()].map(tower=>campaign.heroes[tower.type]).filter(Boolean)
  :Object.values(campaign.heroes);
 parent.postMessage({type:'hero-variant-result',level:campaign.level,attempt:campaign.attempt,
  won:game.won,participants},location.origin);
}
function checkTactics(afterEnemyTurn=false){
 const mission=tacticsMission(), allies=game.units.filter(unit=>unit.side==='ally'&&unit.hp>0);
 const ambush=mission==='ambush', retreat=mission==='retreat', decoy=mission==='decoy';
 if(!allies.length)finish(false,'友軍已全部退場。');
 else if(mission==='wind-duel'&&!allies.some(unit=>unit.skill==='zhangfei'))finish(false,'這一戰需要張飛破陣和單挑，得保住張飛。');
 else if(mission==='hazard-rescue'&&allies.length<3)finish(false,'劉備、關羽、張飛要一起護鄉民離開。');
 else if((retreat||game.rearGuard)&&['cao','caohong'].some(key=>!allies.some(unit=>unit.skill===key)))finish(false,'撤軍得保住曹操和曹洪。');
 else if(game.rearGuard&&game.rearGuard.held<rearGuardTurns&&!allies.some(unit=>unit.skill==='dianwei'))finish(false,'典韋沒能守到接應，退路還沒打開。');
 else if(game.jiguGuard&&allies.length<2)finish(false,'趙雲和鄧芝都要帶隊撤回，得保住這兩位武將。');
 else if(game.siege&&!allies.some(unit=>unit.skill==='zhugeliang'))finish(false,'得保住諸葛亮，才能帶隊撤離。');
 else if(decoy&&(['sunjian','huanggai'].some(key=>!allies.some(unit=>unit.skill===key))||
  (!game.decoy&&!allies.some(unit=>unit.skill==='zumao'))))finish(false,'要保住孫堅和黃蓋，也要讓祖茂先掛上赤幘。');
 else if(ambush&&!game.ambushDone&&allies.length<3)finish(false,'伏擊前要保住劉備、關羽和張飛。');
 else if(ambush&&game.ambushDone&&game.units.find(unit=>unit.boss).hp===0)finish(true,'夾擊成功，雷烈已敗退。');
 else if(afterEnemyTurn&&mission==='escort'&&game.cart===escortRoad.length-1)finish(true,'糧車安全回營。');
 else if(mission==='rain-escort'&&game.convoy.group===game.convoy.routes.length)finish(true,'三隊鄉民都到安全處，張寶收杖退去。');
 else if(mission==='supply'&&game.convoy.group===game.convoy.routes.length&&!enemiesRemain())finish(true,'三批軍糧已到聯軍營地，追兵已退。');
 else if(game.cargo&&game.cargo.delivered===game.cargo.batches&&!enemiesRemain())finish(true,'三批軍糧送到備舟碼頭，王濬整隊，準備順江東下。');
 else if(mission==='dispatch'&&game.civilians.every(party=>party.safe)&&!enemiesRemain())finish(true,'三隊使者平安回營，追兵已退。');
 else if(mission==='hazard-rescue'&&afterEnemyTurn&&game.civilians.every(party=>party.safe)&&allies.every(unit=>safeZone(unit.position)))finish(true,'三隊鄉民平安到營，三兄弟也一起回來了。');
 else if(afterEnemyTurn&&jiguCanWithdraw()&&game.civilians.every(party=>party.safe)&&allies.every(unit=>safeZone(unit.position)))finish(true,'兩隊平安回營，趙雲和鄧芝也撤回漢中。');
 else if(!['hazard-rescue','dispatch','jigu-retreat'].includes(mission)&&game.civilians?.every(party=>party.safe))finish(true,mission==='thunder-rescue'?'兩隊官軍已撤出山口，張角收兵退走。':'兩隊鄉民已到安全處。');
 else if(mission==='flags'&&game.flagsFound===game.flagRounds.length&&!enemiesRemain())finish(true,'三面真旗都找到了，追兵已退。');
 else if(sealsBroken()&&game.units.find(unit=>unit.boss).hp===0)
  finish(true,mission==='wind-duel'?'張飛挑落大旗，張梁收軍退走。':'兩面符旗已破，張寶收陣，風雨漸小。');
 else if(mission==='restore'&&game.sites.every(site=>site.work===siteWork))finish(true,'道路、水井和宗廟已整備完成。');
 else if(game.ridge&&!allies.some(unit=>unit.skill==='huangzhong'))finish(false,'黃忠退場了，得讓他帶隊完成這一戰。');
 else if(game.ridge?.signaled&&!enemiesRemain())finish(true,'黃忠聽到號令，率軍拿下定軍山。');
 else if(afterEnemyTurn&&retreat&&game.turn>=retreatTurn&&allies.every(unit=>safeZone(unit.position)))finish(true,'曹操、曹洪和後隊已撤回。');
 else if(afterEnemyTurn&&wanchengRescueArrived()&&allies.every(unit=>unit.skill==='dianwei'||safeZone(unit.position)))finish(true,'典韋留守斷後，曹操和曹洪已撤出宛城。');
 else if(afterEnemyTurn&&game.siege?.withdraw&&allies.every(unit=>safeZone(unit.position)))finish(true,'陳倉仍由郝昭守著。蜀軍糧盡，已沿退路收兵回漢中。');
 else if(afterEnemyTurn&&decoy&&game.decoy?.diverted&&allies.every(unit=>safeZone(unit.position)))finish(true,'祖茂引開追兵，孫堅與後隊已突圍。');
 else if(afterEnemyTurn&&mission==='relief'&&game.units.find(unit=>unit.boss).hp===0&&allies.some(unit=>unit.position===depot))finish(true,'石魁已被擊退，青州城門已打通。');
 else if(afterEnemyTurn&&!mission&&allies.some(unit=>unit.position===depot))finish(true,campaign?`守過敵軍回合，拿下${tacticsGoal()}。`:'守過敵軍回合，糧倉到手。');
 else if(afterEnemyTurn&&game.turn>=tacticsTurnLimit())finish(false,mission==='escort'?'糧車未能及時回營。試著讓一人跟車，另外兩人清路。':
  ambush?'時間到了。讓劉備靠近山口，等雷烈踏進金格再鳴金。':
  mission?'時間到了。重玩時，先照應還沒完成的任務。':campaign?'援軍已到，攻關時間用完了。':'糧隊已出發。重玩時可試走另一條路。');
 if(game.units[game.selected]?.hp===0&&allies.length)game.selected=game.units.indexOf(allies[0]);
}
const enemiesRemain=()=>game.units.some(unit=>unit.side==='enemy'&&unit.hp>0);
const escortGroupName=()=>({'thunder-rescue':'官軍',dispatch:'使者','jigu-retreat':'後隊'})[tacticsMission()]??'鄉民';

function missionTask(unit){
 const mission=tacticsMission();
 if(game.decoyPosts){
  if(game.decoy)return {label:'掛赤幘',hint:'這場的赤幘已掛好'};
  if(unit.skill!=='zumao'||!game.decoyPosts.has(unit.position))return {label:'掛赤幘',hint:'讓祖茂走到一處「赤幘」標記'};
  return {label:'掛赤幘',part:{position:unit.position},hint:'祖茂到燒柱了 · 可以掛赤幘'};
 }
 if(game.seals){
  if(mission==='wind-duel'&&unit.skill!=='zhangfei')return {label:'破陣',hint:'讓張飛靠近黃旗，再按「破陣」'};
  const part=game.seals.find(seal=>!seal.broken&&distance(unit.position,seal.position)<=1);
  const hint=part?`${part.name}就在旁邊 · 可以破陣`:`走到${mission==='wind-duel'?'黃旗':'金色符旗'}旁，再按「破陣」`;
  return {label:'破陣',part,hint};
 }
 if(game.civilians){
  const group=escortGroupName();
  if(game.jiguGuard){
   if(game.civilians.every(p=>p.safe))return {label:'接應',hint:'兩隊已回營 · 兩將回綠格，再結束回合'};
   if(unit.skill!=='dengzhi')return {label:'接應',hint:game.jiguGuard.covered?'趙雲已掩護 · 換鄧芝去接應後隊':'趙雲先守金格 · 後隊由鄧芝接應'};
   if(!jiguCanWithdraw()&&game.civilians.some(p=>p.carrier===unit))return {label:'接應',hint:'後隊已跟上 · 等趙雲掩護並到第三回合'};
  }
  if(game.civilians.some(p=>p.carrier===unit))return {label:'接應',hint:`正護送${group} · 回綠格再結束回合`};
  if(game.civilians.every(p=>p.safe))return {label:'接應',hint:mission==='dispatch'?'三隊使者已回營 · 清退餘兵':'三隊已到 · 讓劉備、關羽、張飛一起退回綠格'};
  const nearby=game.civilians.filter(p=>!p.safe&&!p.carrier&&distance(unit.position,p.position)<=1);
  if(!nearby.length)return {label:'接應',hint:`走到${group}旁邊，再按「接應」`};
  const party=nearby.find(p=>!game.fires.has(p.position));
  if(!party)return {label:'接應',hint:'鄉民被火困住 · 先滅火'};
  return {label:'接應',part:party,hint:`${party.name}就在旁邊 · 可以接應`};
 }
 if(mission==='supply'){
  const {group,routes,launched}=game.convoy, position=routes[group]?.[0];
  const part=position!==undefined&&!launched&&distance(unit.position,position)<=1?{position}:null;
  return {label:'發送糧車',part,hint:convoyStatus().text};
 }
 const site=game.sites.find(site=>site.position===unit.position);
 const label=game.siege?'穩住陣地':'整備';
 if(!site)return {label,hint:game.siege?'站上任一處金色陣地，再按「穩住陣地」':'站上道路、水井或宗廟，再按「整備」'};
 if(site.work===siteWork)return {label,hint:`${site.name}已完成 · 可以去下一處`};
 if(siteThreat(site.position))return {label,hint:`${site.name}有敵軍 · 先清敵再繼續`};
 return {label,part:site,hint:`${site.name} ${site.work}/${siteWork} · 可按「${label}」`};
}
function performMissionTask(){
 const unit=game.units[game.selected];
 if(game.busy||game.ended||unit.hp<=0||unit.spent||game.order!=='move'||game.target)return;
 const {part}=missionTask(unit);
 if(!part)return;
 unit.spent=true;
 unit.movePath=null;
 if(game.decoyPosts){
  game.decoy={position:part.position,distances:decoyPaths(part.position),diverted:false,holdThrough:0};
  game.message='祖茂把赤幘掛在燒柱上。結束回合，看徐榮追向哪裡。';
 }else if(game.seals){
  part.broken=true;
  const boss=game.units.find(foe=>foe.boss);
  game.message=sealsBroken()?`兩面旗都已破！現在可以攻擊${boss.name}。`:`${part.name}已破，還有一面。`;
 }else if(game.civilians){
  part.carrier=unit;
  game.message=`${unit.name}接到${part.name}。走到左側綠格，再按「結束回合」。`;
 }else if(game.convoy){
  game.convoy.launched=true;
  game.message=`第 ${game.convoy.group+1} 批軍糧已出發，結束回合就會查看路況。`;
 }else{
  part.work++;
  game.message=`${part.name}${game.siege?'攻勢':'整備'} ${part.work}/${siteWork}。${part.work===siteWork?'這裡完成了！':'下一回合可接著做。'}`;
 }
 checkTactics();
 render();
}
function finishRescueTurn(){
 const reports=[];
 for(const party of game.civilians??[]){
  if(!party.carrier)continue;
  if(party.carrier.hp<=0){
   party.position=party.carrier.position;
   party.carrier=null;
   reports.push(`${party.name}停下了，需要另一位武將接應。`);
  }else if(safeZone(party.carrier.position)&&(!game.jiguGuard||jiguCanWithdraw())){
   party.safe=true;
   party.carrier=null;
   reports.push(`${party.name}已到安全處。`);
  }
 }
 return reports;
}

function visibleInFog(position){
 if(!game.flagRounds||game.flagsFound===game.flagRounds.length)return true;
 return game.units.some(unit=>unit.side==='ally'&&unit.hp>0&&distance(unit.position,position)<=2+game.flagsFound);
}
function checkFlag(position){
 const round=game.flagRounds?.[game.flagsFound];
 const mark=round?.flags.get(position);
 if(!mark||game.checkedFlags.has(position)||!visibleInFog(position))return false;
 if(mark===round.symbol){
  game.flagsFound++;
  game.checkedFlags.clear();
  game.flagNotice='';
  game.message=game.flagsFound===game.flagRounds.length?'三面真旗都已找到，霧散了。清退追兵！':
   `找到第 ${game.flagsFound} 面真旗，霧又散了一層！`;
  checkTactics();
 }else{
  game.checkedFlags.add(position);
  game.flagNotice=`${mark}旗是假旗 · 找${round.symbol}旗`;
  game.message=game.flagNotice+'，可以再選。';
 }
 render();
 return true;
}
function thunderTiles(){
 const pattern=campaign?.tactics?.thunderRows;
 if(!pattern)return [];
 const lanes=pattern[(game.turn-1)%pattern.length];
 return positions.filter(position=>lanes.includes(Math.floor(position/columns))&&!safeZone(position)&&!rocks.has(position));
}
async function landThunder(battle){
 const danger=thunderTiles();
 if(!danger.length||!battle.units.some(unit=>unit.boss&&unit.hp>0))return [];
 await tacticsMotion.lightning(danger.map(position=>cells[position]));
 if(game!==battle)return [];
 const hit=battle.units.filter(unit=>unit.side==='ally'&&unit.hp>0&&danger.includes(unit.position));
 for(const unit of hit){
  unit.hp=Math.max(0,unit.hp-Math.max(0,3-unit.guard));
  unit.guard=0;
 }
 return hit.length?[`張角的雷擊落下，打中${hit.map(unit=>unit.name).join('、')}。`]:['雷擊落在預警格，友軍都避開了。'];
}
const hazardInfo={
 rain:{label:'大雨',mark:'雨',damage:2},
 wind:{label:'旋風',mark:'風',damage:3},
 flame:{label:'火勢',mark:'火'},
 rock:{label:'落石',mark:'石',damage:4}
};
function currentHazard(){
 const pattern=campaign?.tactics?.hazards;
 if(!pattern||game.ended||(game.seals&&!game.units.some(unit=>unit.boss&&unit.hp>0)))return null;
 const next=pattern[(game.turn-1)%pattern.length];
 if(!next)return null;
 const [kind,tiles]=next;
 return {kind,...hazardInfo[kind],tiles:new Set(tiles.map(([x,y])=>cellAt(x,y)))};
}
async function landHazard(battle,hazard){
 if(!hazard)return [];
 await tacticsMotion.weather([...hazard.tiles].map(position=>cells[position]),hazard.kind,hazard.mark);
 if(game!==battle)return [];
 if(hazard.kind==='flame'){
  for(const position of hazard.tiles)if(canBurn(position))battle.fires.set(position,2);
  return ['預警格起火了！下回合可以滅火或繞行。'];
 }
 const hit=battle.units.filter(unit=>unit.side==='ally'&&unit.hp>0&&hazard.tiles.has(unit.position));
 for(const unit of hit){
  unit.hp=Math.max(0,unit.hp-Math.max(0,hazard.damage-unit.guard));
  unit.guard=Math.max(0,unit.guard-hazard.damage);
 }
 return [hit.length?`${hazard.label}落在預警格，波及${hit.map(unit=>unit.name).join('、')}。`:`友軍都避開了${hazard.label}。`];
}
function convoyStatus(hazard){
 const {group,step,routes,launched}=game.convoy, route=routes[group];
 const supply=tacticsMission()==='supply';
 if(!route)return {text:supply?'三批軍糧已到 · 清退餘兵':'三隊鄉民都到安全處'};
 if(!launched)return {text:`第 ${group+1} 批待發 · 派護衛到糧車旁，再按「發送糧車」`};
 const position=route[step],next=route[step+1];
 if(hazard?.kind==='rain'&&(hazard.tiles.has(position)||hazard.tiles.has(next)))return {text:'前方有大雨 · 鄉民先等'};
 if(game.units.some(unit=>unit.side==='enemy'&&unit.hp>0&&(distance(unit.position,position)<=1||distance(unit.position,next)<=1)))
  return {text:'敵兵靠近 · 先清開路'};
 if(!game.units.some(unit=>unit.side==='ally'&&unit.hp>0&&distance(unit.position,position)<=1))
  return {text:`${supply?'糧車':'鄉民'}等護衛 · 派武將到一格內`};
 return {text:`${supply?'糧車就緒':'道路安全'} · 結束回合會往前走`,ready:true};
}
function advanceConvoy(hazard){
 const convoy=game.convoy, status=convoyStatus(hazard);
 if(!status.ready)return status.text+'。';
 const supply=tacticsMission()==='supply';
 const group=convoy.group+1;
 convoy.step++;
 if(convoy.step<convoy.routes[convoy.group].length-1)return `第 ${group} ${supply?'批糧車':'隊鄉民'}往前走了一格。`;
 convoy.group++;
 convoy.step=0;
 if(supply){
  convoy.launched=false;
  return `第 ${group} 批軍糧已送達。`;
 }
 return convoy.group===convoy.routes.length?'三隊鄉民都到安全處。':`第 ${group} 隊已抵達。下一隊鄉民到了。`;
}
function closedCargoChannel(turn){
 if(turn%4===2)return 0;
 if(turn%4===0)return 1;
 return -1;
}
function cargoCell(cargo,channel=cargo.channel){
 return cellAt(cargo.start+cargo.step,cargo.channels[channel][0]);
}
function cargoNavigation(){
 const cargo=game.cargo;
 const alternate=1-cargo.channel, target=cargoCell(cargo,alternate);
 const closedChannel=closedCargoChannel(game.turn), blocked=actorAt(target)?.side==='enemy';
 const destinationClosed=closedChannel===alternate;
 return {
  alternate,target,label:alternate===1?'改走沿岸':'改走主航道',blocked,destinationClosed,
  canSwitch:!blocked&&!destinationClosed,closed:closedChannel===cargo.channel,
  forecast:closedCargoChannel(game.turn+1)===cargo.channel
 };
}
function cargoStatus(){
 const cargo=game.cargo;
 if(cargo.delivered===cargo.batches)return {text:'軍糧都送到了，清退剩下的敵船。'};
 const {alternate,label,blocked,destinationClosed,closed,forecast}=cargoNavigation();
 const [row,name]=cargo.channels[cargo.channel], position=cargoCell(cargo);
 if(closed)return {text:`${name}封航了，${blocked?'另一條航道有敵船，先打退它。':`按「${label}」。`}`};
 const channelNotice=destinationClosed?`${cargo.channels[alternate][1]}仍在封航。`:forecast?`${name}下回合會封航。`:'';
 if([position,position+1].some(tile=>actorAt(tile)?.side==='enemy'))return {text:`前面有敵船，先打退它。${channelNotice}`};
 const escort=game.units.some(unit=>unit.side==='ally'&&unit.hp>0&&Math.floor(unit.position/columns)===row&&distance(unit.position,position)<=1);
 if(!escort)return {text:`糧船在等護航，把友艦開到同一航道的一格內。${channelNotice}`};
 if(forecast)return {text:`${name}下回合會封航，${blocked?'另一條航道有敵船。':`可以先${label}。`}`,ready:true};
 return {text:`糧船可以前進，按「結束回合」。${channelNotice}`,ready:true};
}
function switchCargoChannel(){
 const cargo=game.cargo, {alternate,canSwitch}=cargoNavigation();
 if(game.busy||game.ended||cargo.delivered===cargo.batches||!canSwitch)return;
 cargo.channel=alternate;
 game.message=`第 ${cargo.delivered+1} 批糧船換到${cargo.channels[alternate][1]}，已走的 ${cargo.step} 格會保留。`;
 render();
}
function advanceCargo(){
 const cargo=game.cargo, status=cargoStatus();
 if(cargo.delivered===cargo.batches)return '';
 if(!status.ready)return status.text;
 cargo.step++;
 if(cargo.start+cargo.step<cargo.end)return `第 ${cargo.delivered+1} 批糧船前進一格。`;
 cargo.delivered++;
 cargo.step=0;
 cargo.channel=0;
 if(cargo.delivered===cargo.batches)return '三批軍糧已到備舟碼頭！';
 const entry=[cellAt(7,1),cellAt(7,4)].find(tile=>!actorAt(tile));
 if(entry!==undefined){
  const patrol=missionEnemy('river-raider',entry%columns,Math.floor(entry/columns));
  patrol.boat=true;
  game.units.push(patrol);
 }
 return `第 ${cargo.delivered} 批到碼頭，下一批從主航道出發。`;
}
function escortStatus(){
 const position=escortRoad[game.cart], next=escortRoad[game.cart+1];
 if(next===undefined)return {text:'糧車已到營地'};
 if(!game.units.some(unit=>unit.side==='ally'&&unit.hp>0&&distance(unit.position,position)<=1))return {text:'糧車等護衛 · 請把武將移到旁邊'};
 if(game.units.some(unit=>unit.side==='enemy'&&unit.hp>0&&
  (distance(unit.position,position)<=1||distance(unit.position,next)<=1)))return {text:'糧車附近有敵軍 · 先清開路'};
 return {text:'糧車就緒 · 結束回合會前進',ready:true};
}

function ambushReady(){
 const [,guan,zhang]=game.units;
 const foe=game.units.find(unit=>unit.boss);
 return !game.ambushDone&&foe.position===ambushTile&&guan.hp>0&&zhang.hp>0&&
  Math.floor(guan.position/columns)<3&&Math.floor(zhang.position/columns)>3&&
  distance(guan.position,ambushTile)<=2&&distance(zhang.position,ambushTile)<=2;
}

function springAmbush(){
 if(!ambushReady())return;
 resetTacticsOrder();
 return runTactics(async battle=>{
  const [,guan,zhang]=battle.units, foe=battle.units.find(unit=>unit.boss);
  battle.ambushDone=true;
  battle.message='金聲響起！關羽從上方、張飛從下方夾擊雷烈！';
  renderStatus();
  for(const warrior of [guan,zhang]){
   warrior.spent=true;
   await animatedAttack(warrior,foe,{skill:{power:7}});
   if(game!==battle)return;
   if(foe.hp<=0)break;
  }
  checkTactics();
  if(!battle.ended)battle.message='兩路伏兵合擊！趁雷烈受傷，繼續進攻。';
 });
}
function tacticsHint(unit){
 if(unit.spent)return `${unit.name}這回合已出手。可以換人或結束回合。`;
 const rangeHint=usesPinnedTacticsHud()?'紅框敵人可以攻擊。':'紅色準星是普攻射程。';
 return unit.movePath?`${unit.name}已移動。出手前可以撤回。`:
  `已選${unit.name}。綠色虛線可走，${rangeHint}`;
}
function previewTacticsTarget(target){
 game.target=target;
 game.undoNotice='';
 game.menuOpen=true;
 render();
}
function playTactics(position){
 const clicked=actorAt(position), selected=game.units[game.selected];
 if(!game.target&&game.order==='move'&&checkFlag(position))return;
 if(clicked?.side==='enemy'&&!visibleInFog(position))return;
 if(game.order==='douse')return douseFire(selected,position);
 if(game.order==='fire'){
  if(!rocks.has(position)&&inRange(selected,position,firePlan.reach)){
   game.fireTarget=position;
   render();
  }
  return;
 }
 const skill=game.order==='skill'?skills[selected.skill]:null;
 if(skill?.guard&&clicked&&receivers(selected).includes(clicked))return castSkill(selected);
 if(clicked?.side==='ally'){
  selectTacticsUnit(clicked);
  return;
 }
 if(selected.hp<=0||selected.spent)return;
 if(attackProtection(clicked)&&!skill?.guard&&inRange(selected,position,skill?.reach??selected.reach))return previewTacticsTarget(clicked);
 if(game.order==='attack')return confirmAttack(clicked);
 if(skill){
  if(!skill.guard)return castSkill(selected,clicked);
  return;
 }
 if(clicked?.side==='enemy'&&(inRange(selected,position)||canDuel(selected,clicked)))return previewTacticsTarget(clicked);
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
  battle.message=!tacticsMission()&&position===depot?`已到${tacticsGoal()}！結束回合，守住就能過關。`:tacticsHint(selected);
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
function decoyPaths(post){
 const distances=new Map([[post,0]]), queue=[post];
 for(const position of queue){
  for(const next of neighbors[position]){
   if(rocks.has(next)||distances.has(next))continue;
   distances.set(next,distances.get(position)+1);
   queue.push(next);
  }
 }
 return distances;
}
async function moveEnemyToward(enemy,distanceToGoal){
 const route=[...movementRoutes(enemy).values()].sort((a,b)=>distanceToGoal(a.position)-distanceToGoal(b.position))[0];
 if(route&&distanceToGoal(route.position)<distanceToGoal(enemy.position))await march(enemy,routePath(route));
}
function endTurn(){
 if(game.busy||game.ended)return;
 const jiguWithdrawalWasOpen=jiguCanWithdraw();
 resetTacticsOrder();
 return runTactics(async battle=>{
  const reports=[];
  const hazard=currentHazard();
  let coverUsed=false;
  if(tacticsMission()==='escort'){
   const status=escortStatus();
   if(status.ready){
    battle.cart++;
    reports.push(battle.cart===escortRoad.length-1?'糧車已到營地。':`糧車往前走了，還有 ${escortRoad.length-1-battle.cart} 格。`);
    renderBoard();
   }else reports.push(status.text+'。');
  }
  reports.push(...await landThunder(battle));
  if(game!==battle)return;
  if(hazard)reports.push(...await landHazard(battle,hazard));
  if(game!==battle)return;
  const decoy=battle.decoy;
  for(const enemy of battle.units.filter(unit=>unit.side==='enemy'&&unit.hp>0)){
   if(decoy&&(!decoy.diverted||battle.turn<=decoy.holdThrough)){
    // Follow the walkable route around rocks instead of measuring across the ridge.
    await moveEnemyToward(enemy,position=>decoy.distances.get(position)??Infinity);
    if(game!==battle)return;
    if(enemy.boss&&!decoy.diverted&&decoy.distances.get(enemy.position)<=2){
     decoy.diverted=true;
     decoy.holdThrough=battle.turn+1;
     reports.push('徐榮追向赤幘，退路打開了！把隊伍撤回左側。');
    }
    continue;
   }
   const retreat=(tacticsMission()==='retreat'&&battle.turn>=retreatTurn)||decoy?.diverted||wanchengRescueArrived()||jiguCanWithdraw()||battle.siege?.withdraw;
   const guard=rearGuardAtPost();
   const targets=guard?[guard]:battle.units.filter(unit=>unit.side==='ally'&&unit.hp>0&&(!retreat||!safeZone(unit.position)));
   if(!targets.length)break;
   const closest=position=>Math.min(...targets.map(target=>distance(position,target.position)));
   if(tacticsMission()==='ambush'&&enemy.boss&&!battle.ambushDone){
    const lead=battle.units[0], next=enemy.position-1;
    if(enemy.position>ambushTile&&distance(lead.position,ambushTile)<=2&&!actorAt(next)){
     await march(enemy,[enemy.position,next]);
     if(game!==battle)return;
     if(enemy.position===ambushTile)reports.push('雷烈進了金格！讓關羽在上方、張飛在下方，按「鳴金伏擊」。');
    }
   }else if(closest(enemy.position)>enemy.reach){
    await moveEnemyToward(enemy,closest);
    if(game!==battle)return;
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
  const jiguGuard=battle.jiguGuard;
  if(jiguGuard&&!jiguGuard.covered&&rearGuardAtPost()){
   jiguGuard.covered=true;
   reports.push('趙雲已擋住一輪追兵。鄧芝，先帶後隊往左走！');
  }
  reports.push(...advanceFires(),...finishRescueTurn());
  if(battle.convoy)reports.push(advanceConvoy(hazard));
  if(battle.cargo&&battle.cargo.delivered<battle.cargo.batches)reports.push(advanceCargo());
  const rearGuard=battle.rearGuard;
  if(rearGuard&&rearGuard.held<rearGuardTurns){
   if(rearGuardAtPost()){
    rearGuard.held++;
    if(rearGuard.held===rearGuardTurns){
     rearGuard.heldOn=battle.turn;
     reports.push('接應到了！典韋留守金格，帶曹操和曹洪回左側。');
    }
   }else rearGuard.held=0;
  }
  const ridge=battle.ridge, guard=ridge&&actorAt(ridge.position);
  if(ridge&&!ridge.signaled&&guard?.skill==='huangzhong'){
   ridge.signaled=true;
   reports.push('法正下令：時機到了！黃忠，從高地出擊！');
  }
  checkTactics(true);
  if(battle.ended)return;
  if(battle.siege&&!battle.siege.withdraw&&battle.sites.every(site=>site.work===siteWork)){
   battle.siege.withdraw=true;
   const entry=[cellAt(7,5),cellAt(7,1)].find(tile=>!actorAt(tile));
   if(entry!==undefined)battle.units.push(missionEnemy('wei-pursuer',entry%columns,Math.floor(entry/columns)));
   reports.push('糧食快用完了，接應已到！郝昭仍守著陳倉，先護住後隊，再一起退回左側綠格。');
  }
  battle.turn++;
  for(const unit of battle.units){
   unit.movePath=null;
   unit.spent=false;
   unit.countered=false;
   unit.guard=0;
   if(unit.side==='ally'&&unit.hp>0)unit.mp=Math.min(startingMp,unit.mp+mpRecovery);
   if(!battle.cargo&&unit.side==='ally'&&unit.hp>0&&unit.hp<unit.maxHp&&camps.has(unit.position)){
    const healed=Math.min(3,unit.maxHp-unit.hp);
    unit.hp+=healed;
    reports.push(`${unit.name}在補給營帳回復 ${healed} 點生命。`);
   }
  }
  if(tacticsMission()==='retreat'&&battle.turn===retreatTurn)reports.push('橋頭接應到了！把曹操、曹洪和隊友撤到左側綠格。');
  if(!jiguWithdrawalWasOpen&&jiguCanWithdraw())reports.push('可以撤離了！把兩隊和兩位武將帶回左側。');
  if(tacticsMission()==='restore'&&battle.turn===reinforcementTurn){
   const entry=[cellAt(7,0),cellAt(7,5),cellAt(6,0),cellAt(6,5)].find(position=>!actorAt(position));
   if(entry!==undefined){
    battle.units.push(missionEnemy('dong',entry%columns,Math.floor(entry/columns)));
    reports.push('董軍增援到了！先保護整備中的地方。');
   }
  }
  if(!tacticsMission()&&battle.turn===reinforcementTurn){
   const entry=[cellAt(7,0),cellAt(7,5),cellAt(6,0),cellAt(6,5)].find(position=>!actorAt(position));
   if(entry!==undefined){
    battle.units.push(tacticsUnit(`${campaign?.enemyArmy??'山寨'}援軍`,'援',enemyArt,entry%columns,Math.floor(entry/columns),8,3,1,2));
    reports.push(`${campaign?.enemyArmy??'山寨'}援軍到了！留意地圖邊緣。`);
   }
  }
  battle.message=(reports.length?reports.join(' '):'敵軍正在靠近。')+' 輪到你了。';
 },true);
}
function useTowerPad(position,keyboard){
 if(!pads.has(position)||defenseWithdrawalReady())return;
 if(game.relocating&&!game.towers.has(position)){
  const tower=game.towers.get(game.selectedTower);
  game.towers.delete(game.selectedTower);
  game.towers.set(position,tower);
  $('defense-shortcuts').querySelector(`[data-position="${game.selectedTower}"]`)?.remove();
  game.shots=game.shots.filter(shot=>shot.position!==game.selectedTower);
  game.selectedTower=position;
  game.relocating=false;
  render();
  cells[position].focus({preventScroll:true});
  return;
 }
 if(game.paused){
  if(game.axe?.phase==='aiming'&&towers[game.towers.get(position)?.type]?.general){
   game.selectedTower=position;
   game.relocating=false;
   render();
   if(keyboard)$('command-relocate').focus({preventScroll:true});
  }
  return;
 }
 if(game.towers.has(position)){
  game.skillPreview=false;
  game.selectedTower=position;
  game.previewPad=null;
 }else if(game.previewPad!==null&&game.previewPad!==position){
  game.previewPad=position;
 }else{
  openDefensePicker(position);
  return;
 }
 render();
 if(keyboard){
  const action=$('command-action');
  (action.disabled?$('command-cancel'):action).focus({preventScroll:true});
 }
}
function openDefensePicker(position,opener=cells[position]){
 if(game.ended||game.paused||!pads.has(position)||game.towers.has(position))return;
 const dialog=$('defense-picker');
 pickerOpener=opener;
 game.pickPad=position;
 $('defense-picker-info').textContent=`軍資 ${game.supplies}${game.active?' · 選擇時暫停戰鬥':''}`;
 const loadout=campaign?.defense?.loadout??['arrow','slow','stone','bolt','dun','yuan'];
 const available=defenseWaves()[defenseWaveIndex()].available??loadout.length;
 $('defense-picker-options').replaceChildren(...loadout.slice(0,available).map(type=>{
  const data=towers[type];
  const button=document.createElement('button');
  button.type='button';
  button.dataset.defenseType=type;
  button.setAttribute('aria-label',`${data.name} ${data.cost}`);
  button.setAttribute('aria-describedby',`defense-choice-${type}`);
  const unavailable=isDeployed(type)?'已出戰':game.supplies<data.cost?'軍資不足':'';
  button.disabled=!!unavailable;
  button.innerHTML=`<span class="defense-picker-art" data-type="${type}" aria-hidden="true">${defenseArt(type)}</span>
   <span class="picker-choice-heading"><b>${data.name}</b><span>${data.cost}</span></span>
   <small id="defense-choice-${type}">${unavailable||data.tip}</small>`;
  button.onclick=()=>closeDefensePicker(type);
  return button;
 }));
 dialog.showModal();
 $('defense-picker-title').focus({preventScroll:true});
}
function closeDefensePicker(type){
 const dialog=$('defense-picker');
 const position=game.pickPad, opener=pickerOpener;
 game.pickPad=null;
 pickerOpener=null;
 dialog.close();
 if(!type){
  opener?.focus({preventScroll:true});
  return;
 }
 game.towerType=type;
 game.previewPad=position;
 game.selectedTower=null;
 game.skillPreview=false;
 render();
 $('command-action').focus({preventScroll:true});
}
function isDeployed(type){
 return towers[type].general&&[...game.towers.values()].some(tower=>tower.type===type);
}
function confirmDefenseOrder(){
 if(game.ended||game.paused||game.pickPad!==null||defenseWithdrawalReady())return;
 const placed=game.towers.get(game.selectedTower);
 if(placed){
  const data=towers[placed.type];
  if(placed.level>=2||game.supplies<data.upgradeCost)return;
  game.supplies-=data.upgradeCost;
  placed.level++;
  game.skillPreview=false;
  game.message=`${data.name}升到 2 級！現在${data.upgrade}。`;
  render();
  return;
 }
 const position=game.previewPad,type=game.towerType,data=towers[type];
 if(!data||!pads.has(position)||game.towers.has(position)||isDeployed(type)||game.supplies<data.cost)return;
 game.supplies-=data.cost;
 game.towers.set(position,{type,level:1,wait:0,facing:1,skillWait:0});
 game.previewPad=null;
 game.selectedTower=position;
 game.message=data.general?`${data.name}已出戰，敵人靠近時會自動攻擊。`:`${data.name}已建好，敵人進入射程時會自動攻擊。`;
 render();
}
function cancelDefenseOrder(){
 if(game.skillPreview){
  game.skillPreview=false;
  render();
  $('defense-skill').focus({preventScroll:true});
  return true;
 }
 const position=game.previewPad??game.selectedTower;
 if(position===null)return false;
 game.previewPad=game.selectedTower=null;
 game.skillPreview=false;
 render();
 cells[position].focus({preventScroll:true});
 return true;
}
function startWave(){
 if(defenseWithdrawalReady()){
  finish(true,'曹仁帶守軍撤出江陵。');
  render();
  return;
 }
 if(game.ended||game.active||game.wave>=defenseWaves().length)return;
 game.wave++;
 game.active=true;
 game.spawned=0;
 game.spawnIn=0;
 game.message=`第 ${game.wave} 波來了！${defenseWaves()[game.wave-1].name}。`;
 render();
}
function canRepairDefenseGate(){
 return !game.ended&&!game.paused&&game.pickPad===null&&!game.skillPreview&&!defenseWithdrawalReady()&&
  game.repairs>0&&game.gateHp>0&&game.gateHp<game.maxGateHp;
}
function repairDefenseGate(){
 if(!canRepairDefenseGate())return;
 const restored=Math.min(campaign.defense.repairPower,game.maxGateHp-game.gateHp);
 game.gateHp+=restored;
 game.repairs--;
 game.message=`城門修補 +${restored}，還可修 ${game.repairs} 次。`;
 renderStats();
 renderStatus();
}
function enemyPoint(enemy){
 const route=defenseRoad(enemy.route), index=Math.floor(enemy.progress);
 const a=route[Math.min(index,route.length-1)], b=route[Math.min(index+1,route.length-1)];
 const ratio=enemy.progress-index;
 return {x:a%columns+(b%columns-a%columns)*ratio+.5,y:Math.floor(a/columns)+(Math.floor(b/columns)-Math.floor(a/columns))*ratio+.5};
}
function defenseDamage(enemy,damage){
 return damage+(enemy.kind==='commander'&&game.axe?.phase==='open'?2:0);
}
function hitInvader(enemy,damage){
 enemy.hp=Math.max(0,enemy.hp-damage);
 if(enemy.hp===0){game.killed++;game.supplies+=5}
}
function inDefenseRange(position,reach,x,y){
 return Math.hypot(position%columns-x,Math.floor(position/columns)-y)<=reach;
}
function defenseTargets(position,reach,{preferScouts=false,byTile=false}={}){
 return game.enemies.filter(enemy=>{
  if(enemy.hp<=0)return false;
  const {x,y}=enemyPoint(enemy);
  // Ridge towers check the enemy's current tile, matching the highlighted tiles.
  return byTile?inDefenseRange(position,reach,Math.floor(x),Math.floor(y)):
   inDefenseRange(position,reach,x-.5,y-.5);
 }).sort((a,b)=>(preferScouts?Number(b.kind==='scout')-Number(a.kind==='scout'):0)||b.progress-a.progress);
}
function defenseTowerRange(position,{type,level=1}){
 return towers[type].levels[level-1].range+ridgeRangeBonus(position,type);
}
function defenseTowerTargets(position,tower){
 return defenseTargets(position,defenseTowerRange(position,tower),{
  preferScouts:tower.type==='yuan',byTile:ridgeRangeBonus(position,tower.type)>0
 });
}
function showDefenseShot(position,tower,point,damage,effect='normal'){
 const x=position%columns+.5,y=Math.floor(position/columns)+.5;
 tower.facing=Math.sign(point.x-x)||tower.facing||1;
 const duration=effect==='support' ? 0.55 : effect==='skill' ? 0.44 : towers[tower.type].general ? 0.36 : 0.32;
 game.shots.push({position,type:tower.type,melee:!!towers[tower.type].melee,x,y,to:point,damage,effect,duration,left:duration});
}
function defenseSkillTargets(position,skill){
 return defenseTargets(position,skill.range).slice(0,skill.limit??Infinity);
}
function defenseArrowSupport(position,targets){
 const survivors=new Set(targets.filter(enemy=>enemy.hp>defenseSkills.dun.power));
 if(!survivors.size)return null;
 let support=null;
 for(const [pad,tower] of game.towers){
  const nearby=distance(position,pad);
  if(tower.type!=='arrow'||nearby>2)continue;
  const enemy=defenseTowerTargets(pad,tower).find(target=>survivors.has(target));
  if(!enemy)continue;
  if(!support||enemy.progress>support.enemy.progress||
     (enemy.progress===support.enemy.progress&&nearby<support.distance)){
   support={pad,tower,enemy,distance:nearby};
  }
 }
 return support;
}
function canAimDefenseSkill(tower){
 return !!defenseSkills[tower?.type]&&game.active&&!game.paused&&!game.ended&&game.pickPad===null&&!(tower.skillWait>0);
}
function previewDefenseSkill(position){
 if(!canAimDefenseSkill(game.towers.get(position)))return;
 game.selectedTower=position;
 game.previewPad=null;
 game.skillPreview=true;
 render();
}
function useDefenseSkill(){
 const position=game.selectedTower,tower=game.towers.get(position);
 if(!canAimDefenseSkill(tower))return;
 if(!game.skillPreview){
  previewDefenseSkill(position);
  return;
 }
 const skill=defenseSkills[tower.type];
 const targets=defenseSkillTargets(position,skill);
 if(!targets.length)return;
 const support=tower.type==='dun'?defenseArrowSupport(position,targets):null;
 tower.skillWait=skill.cooldown;
 game.skillPreview=false;
 for(const enemy of targets){
  const damage=Math.min(enemy.hp,defenseDamage(enemy,skill.power));
  hitInvader(enemy,defenseDamage(enemy,skill.power));
  if(skill.duration)enemy.slows[skill.slowSlot]=skill.duration;
  showDefenseShot(position,tower,enemyPoint(enemy),damage,'skill');
 }
 if(support){
  fireTower(support.pad,support.tower,support.enemy,'support');
  game.supportCue??=defenseSupportCueDuration;
 }
 game.message=`${towers[tower.type].name}使出「${skill.name}」，打中 ${targets.length} 名敵兵！`;
 render();
}
function fireTower(position,tower,target,effect='normal'){
 const data=towers[tower.type].levels[tower.level-1];
 target??=defenseTowerTargets(position,tower)[0];
 if(!target)return;
 const kind=invaderTypes[target.kind],point=enemyPoint(target);
 const armor=tower.type==='arrow'?(kind.armor||0):0;
 const heavyBonus=kind.heavy?(data.heavy||0):0;
 const damage=defenseDamage(target,data.power+heavyBonus-armor);
 const shownDamage=Math.min(target.hp,damage);
 hitInvader(target,damage);
 if(data.duration)target.slows[data.slowSlot]=data.duration;
 if(data.splash){
  for(const enemy of game.enemies){
   if(enemy===target||enemy.hp<=0)continue;
   const other=enemyPoint(enemy);
   if(Math.hypot(other.x-point.x,other.y-point.y)<=data.splash)hitInvader(enemy,defenseDamage(enemy,data.power-2));
  }
 }
 if(effect!=='support')tower.wait=data.interval;
 showDefenseShot(position,tower,point,shownDamage,effect);
}
function commanderRushing(enemy){
 return enemy.kind==='commander'&&game.axe?.phase!=='aiming'&&enemy.progress>=defenseRoad(enemy.route).length-4;
}
function spawnDefenseEnemies(wave,dt){
 game.spawnIn-=dt;
 while(game.spawnIn<=0&&game.spawned<wave.units.length){
  const [kind,route,delay=wave.interval]=wave.units[game.spawned++];
  const hp=7+game.wave*2+invaderTypes[kind].extraHp;
  game.enemies.push({kind,route,progress:0,hp,maxHp:hp,slows:slowEffects.map(()=>0)});
  // A zero delay sends the next enemy in the same group.
  if(delay>0){
   game.spawnIn=delay;
   break;
  }
 }
}
function stepAxe(dt){
 if(!campaign?.defense?.axeWarning)return false;
 const axe=game.axe, commander=game.enemies.find(enemy=>enemy.kind==='commander'&&enemy.hp>0);
 if(!axe&&commander&&(commander.progress>=2||commander.hp<=commander.maxHp/2)){
  const path=defenseRoad(commander.route).slice(2,5);
  const targets=new Set(positions.filter(position=>path.some(tile=>distance(tile,position)<=1)));
  game.axe={phase:'aiming',time:1.7,targets};
  game.paused=true;
  game.selectedTower=game.previewPad=null;
  render();
  return true;
 }
 if(!axe||axe.phase==='done')return false;
 if(!commander){
  axe.phase='done';
  render();
  return false;
 }
 axe.time-=dt;
 if(axe.time>0)return false;
 if(axe.phase==='aiming'){
  for(const [position,tower] of game.towers){
   if(!axe.targets.has(position))continue;
   tower.wait=Math.max(tower.wait,3);
   tower.skillWait=Math.max(tower.skillWait,3);
  }
  axe.phase='open';
  axe.time=3;
 }else axe.phase='done';
 render();
 return false;
}
function stepDefense(dt){
 if(game.mode!=='defense'||game.paused||game.pickPad!==null||game.skillPreview)return;
 const animating=game.shots.length>0||game.supportCue>0;
 if(animating){
  game.shots=game.shots.filter(shot=>(shot.left-=dt)>0);
  if(game.supportCue>0)game.supportCue=Math.max(0,game.supportCue-dt);
 }
 if(!game.active||game.ended){
  if(animating)renderInvaders();
  return;
 }
 const wave=defenseWaves()[game.wave-1], amount=wave.units.length;
 const suppliesBefore=game.supplies;
 spawnDefenseEnemies(wave,dt);
 if(stepAxe(dt))return;
 for(const [position,tower] of game.towers){
  tower.wait-=dt;
  if(tower.skillWait>0)tower.skillWait=Math.max(0,tower.skillWait-dt);
  if(tower.wait<=0)fireTower(position,tower);
 }
 let commanderBreached=false, breachedLine=null;
 for(const enemy of game.enemies){
  if(enemy.hp<=0)continue;
  const road=defenseRoad(enemy.route);
  const choke=campaign?.defense?.choke&&mountainChoke.has(road[Math.floor(enemy.progress)]);
  let speedFactor=choke?0.73:1;
  // Each slow expires on its own, and the strongest active effect determines speed.
  for(const [level,remaining] of enemy.slows.entries()){
   if(!(remaining>0))continue;
   speedFactor=Math.min(speedFactor,slowEffects[level].speedFactor);
   enemy.slows[level]=Math.max(0,remaining-dt);
  }
  const data=invaderTypes[enemy.kind];
  if(enemy.kind==='commander'&&game.axe?.phase==='aiming')continue;
  enemy.progress+=data.speed*speedFactor*dt*(commanderRushing(enemy)?1.55:1);
  if(enemy.progress>=road.length-1){
   enemy.hp=0;
   const line=game.lines?.[enemy.route];
   if(line){
    line.hp=Math.max(0,line.hp-data.gateDamage);
    game.message=`${line.label}受損 −${data.gateDamage}，還剩 ${line.hp} 點耐久。`;
    if(!line.hp)breachedLine??=line;
   }else{
    const commander=enemy.kind==='commander';
    game.gateHp=commander&&campaign?.defense?.axeWarning?0:Math.max(0,game.gateHp-data.gateDamage);
    commanderBreached ||= commander;
    if(campaign?.defense?.repairs)game.message=`城門受損 −${data.gateDamage}，還剩 ${game.gateHp} 點耐久。`;
   }
  }
 }
 game.enemies=game.enemies.filter(enemy=>enemy.hp>0);
 if(breachedLine||game.gateHp===0){
  const breach=campaign?.defense?`${defenseCommander()}突破了${defenseFort()}。`:'攻城主將闖進了城門。';
  finish(false,breachedLine?`${breachedLine.label}已失守。`:commanderBreached?breach:`${defenseFort()}已被突破。`);
  game.active=false;
  game.shots=[];
  render();
 }
 else if(game.spawned===amount&&!game.enemies.length){
  game.active=false;
  if(defenseWithdrawalReady()){
   game.previewPad=game.selectedTower=null;
   game.message='接應隊到了！按「全軍撤離」，讓曹仁帶守軍離開。';
  }else if(game.wave===defenseWaves().length)finish(true,`${defenseCount()}波都守住了，${defenseFort()}平安。`);
  else{
   game.supplies+=defenseReserve;
   game.message=`第 ${game.wave} 波已守住。補給 ${defenseReserve} 軍資，整備後再開下一波。`;
  }
  render();
 }
 renderInvaders();
 renderStats();
 if(campaign?.defense?.repairs||game.lines)renderStatus();
 if(game.supplies!==suppliesBefore)renderCommand();
 renderDefenseSkill();
 renderDefenseShortcuts();
}

const tiles={grass:['平地',''], forest:['樹林',''],rock:['石壁',''],high:['高地',''],camp:['補給營帳',''],goal:['糧倉','糧'],road:['敵軍路線','›'],pad:['佈防空位','＋'],wall:['陳倉城牆','城'],water:['水面','']};
function terrain(position,flank,line){
 if(game.mode==='tactics'){
  if(game.cargo)return 'water';
  if(game.siege?.walls.has(position))return 'wall';
  const mission=tacticsMission();
  if(mission==='escort'?position===escortRoad.at(-1):(!mission||mission==='relief'||mission==='barrier')&&position===depot)return 'goal';
  if(rocks.has(position))return 'rock';
  if(forest.has(position))return 'forest';
  if(highGround.has(position))return 'high';
  return camps.has(position)?'camp':'grass';
 }
 const mainRoad=roadCells.has(position)&&!campaign?.defense?.approaches;
 return (game.lines?!!line:position===gate)?'goal':mainRoad||flank?'road':pads.has(position)?'pad':'grass';
}
function health(unit){
 return `<span class="health" aria-hidden="true"><i style="width:${100*unit.hp/unit.maxHp}%"></i></span>`;
}
function defenseArt(type){
 const data=towers[type];
 if(data.portraitUnit)return `<img class="token battle-sprite defense-portrait" src="${data.portrait}" alt="">`;
 return data.general?tacticsMotion.sprite({skill:data.artwork??type,facing:1}):'<span class="tower-art" aria-hidden="true"></span>';
}
function defenseToken(type,level){
 const data=towers[type];
 const mark=defenseArt(type);
 return `<span class="tower${data.general?' defense-general':''}${level?'':' tower-preview'}" data-type="${type}" data-level="${level||1}">${mark}${level?`<small>${level}</small>`:''}</span>`;
}
function renderBoard(){
 const tactics=game.mode==='tactics', unit=tactics?game.units[game.selected]:null;
 const ready=unit?.hp>0&&!unit.spent&&!game.ended&&!game.busy;
 const mission=tactics?tacticsMission():null;
 const flagSet=game.flagRounds?.[game.flagsFound]?.flags;
 const thunder=new Set(thunderTiles());
 const hazard=tactics?currentHazard():null, convoy=game.convoy;
 const supply=mission==='supply';
 const convoyRoute=convoy?.routes[convoy.group];
 const convoyPosition=convoyRoute?.[convoy.step];
 const cargo=game.cargo, activeCargo=cargo&&cargo.delivered<cargo.batches;
 const withdrawalOpen=game.siege?.withdraw||jiguCanWithdraw();
 const pinnedTurn=usesPinnedTacticsHud();
 const closedChannel=activeCargo?closedCargoChannel(game.turn):-1;
 const cargoRoute=activeCargo&&!game.busy&&!game.ended?cargoNavigation():null;
 const cargoTarget=cargoRoute?.canSwitch&&(cargoRoute.closed||cargoRoute.forecast)?cargoRoute.target:-1;
 const shieldBearer=mission==='relief'&&game.units.find(unit=>unit.shield&&unit.hp>0);
 const showPosts=tactics&&!mission&&!game.ended&&!game.busy&&game.order==='move'&&!game.target&&['dun','yuan'].includes(unit.skill);
 const moves=ready&&!unit.movePath&&game.order==='move'&&!game.target?movementRoutes(unit):new Map();
 const aiming=game.order==='skill', planning=game.order==='fire', dousing=game.order==='douse';
 const burning=planning?fireZone(game.fireTarget):[];
 const skill=aiming?skills[unit.skill]:null;
 const allies=tactics&&!game.busy?game.units.filter(friend=>friend.side==='ally'&&friend.hp>0):[];
 const preview=tactics?null:game.previewPad;
 const rangeOrigin=tactics?null:game.selectedTower??preview;
 const standingTower=tactics?null:game.towers.get(game.selectedTower);
 const skillPreview=!tactics&&game.skillPreview&&defenseSkills[standingTower?.type];
 const range=rangeOrigin===null?0:skillPreview?skillPreview.range:
  defenseTowerRange(rangeOrigin,standingTower??{type:game.towerType});
 const detours=new Map(), fireRisk=new Set();
 if(mission==='rescue'&&weatherAt(game.turn+1)?.[0]!=='下雨'){
  const [,wind]=weatherAt(game.turn);
  for(const position of game.fires.keys()){
   const x=position%columns+wind.dx,y=Math.floor(position/columns)+wind.dy;
   if(x>=0&&x<columns&&y>=0&&y<rows&&canBurn(cellAt(x,y)))fireRisk.add(cellAt(x,y));
  }
 }
 const approaches=campaign?.defense?.approaches;
 const lineGoals=Object.values(game.lines??{});
 if(!tactics){
  const wave=defenseWaves()[defenseWaveIndex()];
  const routes=game.lines?lineGoals.map(line=>Number(line.route)):new Set(wave.units.map(([,route])=>route));
  for(const route of routes){
   if(route<mainRoads.length)continue;
   const road=defenseRoad(route);
   road.slice(0,-1).forEach((tile,index)=>{
    if(roadCells.has(tile)&&!approaches)return;
    const next=road[index+1];
    const direction=next-tile===columns?'↓':tile-next===columns?'↑':'›';
    detours.set(tile,{route,direction});
   });
  }
 }
 for(const [position,button] of cells.entries()){
  const flank=detours.get(position);
  const cargoColumn=position%columns;
  const channel=cargo?.channels.findIndex(([row])=>row===Math.floor(position/columns))??-1;
  const channelTile=channel>=0&&cargoColumn<=cargo.end;
  const dock=channelTile&&cargoColumn===cargo.end;
  const cargoHere=activeCargo&&position===cargoCell(cargo);
  const line=lineGoals.find(goal=>goal.pos===position);
  const approach=approaches?.[flank?.route];
  const hidden=tactics&&!visibleInFog(position);
  const type=terrain(position,flank,line),actor=tactics&&!hidden?actorAt(position):null,tower=tactics?null:game.towers.get(position);
  const flag=hidden?null:flagSet?.get(position);
  const checkedFlag=flag&&game.checkedFlags.has(position);
  const mayMove=moves.has(position)&&(!flag||checkedFlag);
  const warning=hazard?.tiles.has(position)?hazard:null;
  const ridge=tactics?game.ridge?.position===position:isRidgePad(position);
  const rearPost=tactics&&(game.rearGuard??game.jiguGuard)?.position===position;
  const ridgeState=ridge&&tactics?(game.ridge.signaled?'done':actor?.skill==='huangzhong'?'holding':'waiting'):'';
  const jiguState=rearPost&&game.jiguGuard?(game.jiguGuard.covered?'done':actor?.skill==='zhaoyun'?'holding':'waiting'):'';
  const seal=game.seals?.find(seal=>seal.position===position);
  const sealed=actor?.boss&&game.seals&&!sealsBroken();
  const decoyPost=game.decoy?game.decoy.position===position:game.decoyPosts?.has(position);
  button.classList.toggle('mission-thunder',thunder.has(position));
  button.classList.toggle('mission-mist',hidden);
  button.classList.toggle('mission-flag',!!flag&&!checkedFlag);
  button.classList.toggle('mission-decoy',!!decoyPost);
  button.classList.toggle('convoy-road',!!convoyRoute?.includes(position));
  button.classList.toggle('cargo-route',channelTile);
  button.classList.toggle('cargo-follow',channelTile&&activeCargo&&channel===cargo.channel);
  button.classList.toggle('cargo-closed',channelTile&&channel===closedChannel);
  button.classList.toggle('cargo-dock',dock);
  button.classList.toggle('cargo-switch-target',position===cargoTarget);
  button.classList.toggle('mission-seal',!!seal&&!seal.broken);
  button.classList.toggle('ridge-position',!!ridge);
  button.classList.toggle('rear-guard-position',rearPost);
  if(warning)button.dataset.hazard=warning.kind;
  else delete button.dataset.hazard;
  const [label,icon]=type==='goal'
   ?tactics?[tacticsGoal(),tacticsMission()==='escort'?'營':campaign?'關':'糧']:line?[`${line.label}防線`,line.mark]:[defenseFort(),campaign?.defense?.choke?'關':'門']
   :flank?[approach?`${approach.label}進軍路線`:'敵軍繞行路線',flank.direction]:tiles[type];
  const direction=!flank&&type==='road'&&position%columns===2&&position!==cellAt(2,3)?(position<cellAt(2,3)?'↓':'↑'):icon;
  button.dataset.terrain=type;
  button.classList.toggle('defense-flank',!!flank);
  button.classList.toggle('defense-choke',!tactics&&!!campaign?.defense?.choke&&mountainChoke.has(position));
  if(line||approach)button.dataset.approach=String(line?.route??flank.route);
  else delete button.dataset.approach;
  const inTowerRange=rangeOrigin!==null&&inDefenseRange(rangeOrigin,range,position%columns,Math.floor(position/columns));
  button.classList.toggle('tower-range',inTowerRange);
  button.classList.toggle('defense-skill-range',!!skillPreview&&inTowerRange);
  const axeRisk=!tactics&&game.axe?.phase==='aiming'&&game.axe.targets.has(position);
  const moveTo=!tactics&&game.relocating&&pads.has(position)&&!tower;
  button.classList.toggle('axe-risk',axeRisk);
  button.classList.toggle('defense-relocate',moveTo);
  button.classList.toggle('preview-pad',position===preview);
  button.classList.toggle('tower-merged',!tactics&&position===cellAt(2,3));
  button.classList.toggle('selected',tactics?!!actor&&actor===unit:position===game.selectedTower);
  button.classList.toggle('hostile',actor?.side==='enemy');
  button.classList.toggle('targeted',!!actor&&actor===game.target);
  button.classList.toggle('spent',!!actor?.spent);
  const enemy=actor?.side==='enemy';
  if(actor?.shield)actor.facing=-1;
  else if(enemy&&allies.length){
   const nearest=allies.reduce((best,friend)=>distance(position,friend.position)<distance(position,best.position)?friend:best);
   faceToward(actor,nearest.position);
  }
  const normalRange=ready&&!aiming&&!planning&&!dousing&&type!=='rock'&&inRange(unit,position);
  const skillRange=ready&&aiming&&type!=='rock'&&(skill.guard?
   distance(unit.position,position)<=skill.reach:inRange(unit,position,skill.reach));
  const protection=attackProtection(actor);
  const attackBlocked=!!protection&&(normalRange||(skillRange&&!skill.guard));
  const canAttack=normalRange&&enemy&&!attackBlocked;
  const canUseSkill=skillRange&&!attackBlocked&&(skill.guard?actor?.side==='ally':enemy);
  button.classList.toggle('attack',canAttack);
  button.classList.toggle('attack-blocked',attackBlocked);
  button.classList.toggle('attack-range-empty',pinnedTurn&&normalRange&&!actor);
  const moveOrigin=ready&&game.order==='move'&&!game.target&&unit.movePath?.[0]===position;
  button.classList.toggle('move-origin',moveOrigin&&!actor);
  button.classList.toggle('attack-range',normalRange);
  button.classList.toggle('skill-range',skillRange&&!attackBlocked);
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
  button.classList.toggle('move',mayMove);
  button.disabled=game.ended;
  button.setAttribute('aria-disabled',String(game.ended||(tactics?game.busy:defenseWithdrawalReady()||(!game.relocating&&game.paused&&!(game.axe?.phase==='aiming'&&towers[tower?.type]?.general))||!pads.has(position))));
  if(!tactics&&!defenseWithdrawalReady()&&pads.has(position)&&!tower&&(preview===null||preview===position))button.setAttribute('aria-haspopup','dialog');
  else button.removeAttribute('aria-haspopup');
  let groundArt='';
  if(type==='camp') groundArt='<span class="camp-tent" aria-hidden="true"><i></i></span>';
  if(type==='high'||type==='rock'||type==='forest') groundArt='<span class="terrain-art" aria-hidden="true"></span>';
  const tileContent=actor?`${groundArt}${tacticsMotion.sprite(actor)}<span class="unit-mark">${actor.mark}</span>${actor.guard?'<span class="unit-guard">盾</span>':''}${type==='goal'?`<span class="depot-mark">${icon}</span>`:''}${health(actor)}`:
   tower?defenseToken(tower.type,tower.level):position===preview?defenseToken(game.towerType):groundArt||direction;
  const isCoverPost=showPosts&&coverPosts.has(position);
  const escort=mission==='escort';
  const cart=(escort&&position===escortRoad[game.cart])||(supply&&position===convoyPosition);
  const supplyRoad=escort&&escortRoad.includes(position);
  const ambush=mission==='ambush'&&position===ambushTile;
  const safe=!!(withdrawalOpen||['rescue','thunder-rescue','hazard-rescue','dispatch','retreat','rear-guard','decoy'].includes(mission))&&safeZone(position);
  const needsRetreat=!!withdrawalOpen&&actor?.side==='ally'&&!safe;
  const retreatExit=withdrawalOpen&&position===0;
  const site=tactics?game.sites?.find(site=>site.position===position):null;
  const siteDone=site?.work===siteWork;
  const siegeSite=!!(game.siege&&site);
  const blockedSite=site&&site.work<siteWork&&siteThreat(position);
  const party=!supply&&position===convoyPosition?{name:`第 ${convoy.group+1} 隊鄉民`}:
   tactics?game.civilians?.find(p=>!p.safe&&(p.carrier?.position??p.position)===position):null;
  const convoyExit=convoyRoute?.at(-1)===position;
  const threatened=fireRisk.has(position)&&!fireActive;
  const pin=!!shieldBearer&&position===shieldBearer.position-1;
  button.classList.toggle('mission-pin',pin);
  button.classList.toggle('mission-safe',safe);
  button.classList.toggle('tactics-needs-retreat',needsRetreat);
  button.classList.toggle('mission-fire-risk',threatened);
  button.classList.toggle('mission-site',!!site);
  button.classList.toggle('siege-site',siegeSite);
  button.classList.toggle('mission-site-blocked',!!blockedSite);
  button.classList.toggle('escort-road',supplyRoad);
  button.classList.toggle('ambush-tile',ambush&&!game.ambushDone);
  const content=(hidden?'<span class="mission-fog-mark" aria-hidden="true">霧</span>':tileContent)+
   (ridge?`<span class="ridge-mark" data-state="${ridgeState}" aria-hidden="true">${tactics?(ridgeState==='done'?'已下令':'高地'):'崖台'}</span>`:'')+
   (rearPost?`<span class="rear-guard-mark" data-state="${jiguState}" aria-hidden="true">${jiguState?(jiguState==='done'?'已掩護':'斷後'):'守位'}</span>`:'')+
   (flag?`<span class="mission-flag-mark${checkedFlag?' checked':''}" aria-hidden="true">${flag}${checkedFlag?' ×':''}</span>`:'')+
   (thunder.has(position)?'<span class="mission-thunder-mark" aria-hidden="true">雷</span>':'')+
   (warning?`<span class="mission-hazard-mark" aria-hidden="true">${warning.mark}</span>`:'')+
   (seal?`<span class="mission-mark${seal.broken?' site-done':''}" aria-hidden="true">${seal.broken?'已破':mission==='wind-duel'?'黃旗':'符旗'}</span>`:'')+
   (sealed?`<span class="mission-mark sigil-guard" aria-hidden="true">${mission==='wind-duel'?'黃旗陣':'符障'}</span>`:'')+
   (convoyExit&&!cart?`<span class="mission-mark site-done" aria-hidden="true">${supply?'收糧處':'安全處'}</span>`:'')+
   (decoyPost?`<span class="mission-mark red-scarf" aria-hidden="true">${game.decoy?'赤幘':'掛赤幘'}</span>`:'')+
   (supplyRoad&&type!=='goal'&&!cart&&!actor&&!groundArt?'<span class="escort-direction" aria-hidden="true">→</span>':'')+
   (cart?`<span class="escort-cart${actor?' cart-with-unit':''}" aria-hidden="true"><b>糧</b></span>`:'')+
   (channelTile&&cargoColumn===0?`<span class="cargo-tag" aria-hidden="true">${channel===closedChannel?'封航':channel===0?'主航':'沿岸'}</span>`:'')+
   (dock?'<span class="cargo-tag cargo-dock-label" aria-hidden="true">碼頭</span>':'')+
   (position===cargoTarget?`<span class="cargo-switch-mark" aria-hidden="true">${cargoRoute.alternate===1?'↓':'↑'} 換道</span>`:'')+
   (cargoHere?`<span class="cargo-boat${actor?' cargo-with-unit':''}" aria-hidden="true"><i></i><b>糧${cargo.delivered+1}</b></span>`:'')+
   (ambush&&!game.ambushDone?'<span class="ambush-marker" aria-hidden="true">伏擊</span>':'')+
   (fireActive?'<span class="fire-badge" aria-hidden="true"></span>':'')+
   (isCoverPost?'<span class="cover-post" aria-hidden="true">守位</span>':'')+
   (retreatExit?'<span class="retreat-exit-label" aria-hidden="true">撤離區</span>':safe&&!actor?'<span class="mission-safe-mark" aria-hidden="true">←</span>':'')+
   (needsRetreat?'<span class="retreat-ring" aria-hidden="true"></span>':'')+
   (protection?'<span class="tactics-protection-shield" aria-hidden="true">擋</span>':'')+
   (actor?.shield?'<span class="mission-mark" aria-hidden="true">大盾</span>':'')+
   (pin?'<span class="mission-mark" aria-hidden="true">牽制</span>':'')+
   (party?.mark?`<span class="escort-army${party.carrier?' following':''}" data-mark="${party.mark}" aria-hidden="true"><i></i><b>${party.mark}</b></span>`:
    party?`<img class="mission-civilians${party.carrier?' following':''}" src="../assets/villager-escort.webp" alt="">`:'')+
   (siegeSite?`<span class="siege-flag" data-state="${siteDone?'done':'ready'}" aria-hidden="true"><i></i><b>${site.mark}</b><small>${siteDone?'✓':`${site.work}/${siteWork}`}</small></span>`:
    site?`<span class="mission-mark${siteDone?' site-done':''}" aria-hidden="true">${site.mark} ${site.work}/${siteWork}</span>`:'');
  if(button.renderedContent!==content){
   button.innerHTML=content;
   button.renderedContent=content;
  }
  const cartLabel=supply?`第 ${convoy.group+1} 批糧車${convoy.launched?'':'，待發'}`:'糧車';
  const ridgeLabel=!tactics?'金色崖台，箭塔與破甲弩射程加 1 格':
   '金色高地'+(ridgeState==='done'?'，法正已下令':ridgeState==='holding'?'，黃忠已就位，等守過敵軍回合':'，讓黃忠守過敵軍回合');
  const postLabel=game.rearGuard?'典韋的金色守位':
   '趙雲的金色守位，'+(jiguState==='done'?'掩護已完成':jiguState==='holding'?'趙雲已就位，等守過敵軍回合':'守過敵軍回合完成掩護');
  const protectionLabel=actor?.fortified?'城牆擋住攻擊':protection?'攻擊會被擋住，等法正下令':'';
  const options=[ridge?ridgeLabel:'',rearPost?postLabel:'',flag?`${flag}旗，${checkedFlag?'已確認是假旗':'點一下驗旗'}`:'',thunder.has(position)?'雷擊預警格':'',
   channelTile?`${cargo.channels[channel][1]}${channel===closedChannel?'，封航':''}`:'',dock?'備舟碼頭':'',position===cargoTarget?'換道目的格':'',cargoHere?`第 ${cargo.delivered+1} 批糧船`:'',protectionLabel,
   warning?`${warning.label}預警格`:'',seal?`${seal.name}${seal.broken?'已破':mission==='wind-duel'?'，張飛靠近可破陣':'，靠近可破陣'}`:'',sealed?(mission==='wind-duel'?'有黃旗陣':'有符障'):'',
   convoyExit?(supply?'收糧處':'鄉民安全處'):convoyRoute?.includes(position)?'護送路線':'',decoyPost?(game.decoy?'赤幘已掛上':'燒柱，可掛赤幘'):'',pin?'盾前牽制格':'',safe?'左側安全區':'',needsRetreat?'尚未撤回':'',site?`${site.name} ${site.work}/${siteWork}${siegeSite&&siteDone?'，已守穩':blockedSite?'，有敵軍':''}`:'',
   party?`${party.name}${party.carrier?'，跟隨護衛':''}`:'',actor?.shield?'大盾防守':'',threatened?'可能順風延燒':'',
   axeRisk?'重斧危險格':'',moveTo?'可調位':'',cart?cartLabel:ambush&&!game.ambushDone?'金色山口伏擊格':'',position===preview?'預覽位置':inTowerRange?'射程內':'',isCoverPost?'山口守位':'',douseTarget?'可滅火':fireActive?'著火，回合末扣 2 點生命':'',ready&&burning.includes(position)?'火攻預覽':fireRange?'可選為火攻中心':'',moveOrigin?(actor?'原本位置，已有友軍':'原本位置，可撤回'):'',actor&&actor===game.target?(protection?'已查看擋傷':'已選為攻擊目標'):'',attackBlocked?'可查看擋傷原因':canAttack?'可攻擊':canUseSkill?'可用絕招':skillRange?'絕招範圍':normalRange?'普攻範圍':'',mayMove?'可移動':''];
  const playerMp=actor?.side==='ally'?`，MP ${actor.mp}/${startingMp}`:'';
  const occupant=actor?`${actor.boss?(campaign?'敵軍主將 ':'山寨主將 '):''}${actor.name}生命 ${actor.hp}/${actor.maxHp}${actor.guard?'，有護盾':''}${playerMp}`:tower?`${towers[tower.type].name} ${tower.level} 級`:'';
  button.setAttribute('aria-label',[`第 ${Math.floor(position/columns)+1} 列第 ${position%columns+1} 格`,
   hidden?'迷霧，未看清':label,occupant,...options].filter(Boolean).join('，'));
 }
}
function renderInvaders(){
 const enemies=$('enemies'), effects=$('defense-effects');
 const commander=game.mode==='defense'&&game.enemies.find(enemy=>enemy.kind==='commander'&&enemy.hp>0);
 const commanderMeter=$('defense-commander');
 commanderMeter.hidden=!commander;
 if(commander){
  const rushing=commanderRushing(commander);
  const label=$('defense-commander-label'), value=$('defense-commander-value');
  const rushTitle=campaign?.defense?`先鋒衝向${defenseFort()}！`:'主將衝門！';
  const title=rushing?rushTitle:defenseCommander(), healthText=`${commander.hp}/${commander.maxHp}`;
  if(label.textContent!==title)label.textContent=title;
  if(value.textContent!==healthText)value.textContent=healthText;
  commanderMeter.classList.toggle('rushing',rushing);
  const meter=$('defense-commander-hp');
  if(meter.max!==commander.maxHp)meter.max=commander.maxHp;
  if(meter.value!==commander.hp)meter.value=commander.hp;
 }
 const cue=$('defense-support-cue');
 const showCue=game.mode==='defense'&&game.supportCue>0;
 cue.hidden=!showCue;
 if(game.mode!=='defense'){
  enemies.textContent=effects.textContent='';
  return;
 }
 const reduced=defenseReducedMotion.matches;
 if(showCue){
  const words=`${towers.dun.name}拖慢敵兵，箭塔補射一箭！`;
  if(cue.textContent!==words)cue.textContent=words;
  cue.style.opacity=reduced?1:Math.min(1,0.35+(defenseSupportCueDuration-game.supportCue)*5);
 }else if(cue.textContent){
  cue.textContent='';
 }
 const skill=game.skillPreview?defenseSkills[game.towers.get(game.selectedTower)?.type]:null;
 const targets=skill?new Set(defenseSkillTargets(game.selectedTower,skill)):null;
 enemies.innerHTML=game.enemies.filter(enemy=>enemy.hp>0).map(enemy=>{
  const {x,y}=enemyPoint(enemy), data=invaderTypes[enemy.kind];
  const stride=reduced?0:Math.sin(enemy.progress*14)*5;
  const artwork=enemy.kind==='commander'?campaign?.defense?.commanderArtwork:null;
  const art=tacticsMotion.sprite({skill:data.art,artwork,facing:1});
  return `<span class="invader${targets?.has(enemy)?' defense-targeted':''}${commanderRushing(enemy)?' invader-rushing':''}" data-kind="${enemy.kind}" data-route="${enemy.route}" style="left:${100*x/columns}%;top:${100*y/rows}%;--stride:${stride}%">${art}<span class="enemy-mark">${data.mark}</span>${health(enemy)}</span>`;
 }).join('');
 const attacks=new Map(game.shots.map(shot=>[shot.position,shot]));
 for(const [position,tower] of game.towers){
  const token=cells[position].querySelector('.tower');
  if(!token)continue;
  const shot=attacks.get(position);
  const progress=shot?1-shot.left/shot.duration:0;
  token.dataset.attacking=String(!!shot);
  token.classList.toggle('defense-supporting',shot?.effect==='support');
  const figure=token.querySelector('.battle-sprite');
  if(!figure)continue;
  const frame=shot&&!reduced?(progress<.22?1:progress<.78?2:0):0;
  tacticsMotion.poseSprite(figure,{skill:towers[tower.type].artwork??tower.type},frame,tower.facing||1);
  const reach=shot&&!reduced?Math.sin(Math.PI*progress)*(towers[tower.type].melee?20:-8):0;
  figure.style.setProperty('--stride-x',`${reach*(tower.facing||1)}%`);
 }
 effects.innerHTML=game.shots.map(shot=>{
  const progress=1-shot.left/shot.duration;
  const dx=shot.to.x-shot.x,dy=shot.to.y-shot.y;
  const x=shot.x+dx*progress,y=shot.y+dy*progress;
  const thrust=reduced?'':shot.melee?
   `<i class="defense-cut" style="left:${100*(shot.x+dx*.43)/columns}%;top:${100*(shot.y+dy*.43)/rows}%;--angle:${Math.atan2(dy,dx)}rad;opacity:${1-progress}"></i>`:
   `<i class="defense-projectile" data-type="${shot.type}" data-effect="${shot.effect}" style="left:${100*x/columns}%;top:${100*y/rows}%;--angle:${Math.atan2(dy,dx)}rad"></i>`;
  const impact=`<i class="defense-impact" data-effect="${shot.effect}" style="left:${100*shot.to.x/columns}%;top:${100*shot.to.y/rows}%;--impact-rise:${reduced?0:progress*22}px;opacity:${1-progress*.8}">−${shot.damage}</i>`;
  return thrust+impact;
 }).join('');
}
function renderStats(){
 const tactics=game.mode==='tactics';
 const stats=tactics?
  [['回合',`${game.turn}/${tacticsTurnLimit()}`],['敵軍',game.units.filter(unit=>unit.side==='enemy'&&unit.hp>0).length]]:
  [['波次',`${game.wave}/${defenseWaves().length}`],['軍資',game.supplies],['擊退',game.killed]];
 if(!tactics){
  if(game.lines)for(const line of Object.values(game.lines))stats.push([line.label,`${line.hp}/${line.durability}`,line.route]);
  else stats.splice(2,0,[defenseFort(),`${game.gateHp}/${game.maxGateHp}`]);
 }
 if(tacticsMission()==='escort')stats.push(['糧車',`${game.cart}/${escortRoad.length-1}`]);
 if(game.convoy)stats.push([tacticsMission()==='supply'?'軍糧':'護送',`${game.convoy.group}/${game.convoy.routes.length}`]);
 const cargo=game.cargo;
 if(cargo){
  const arrived=cargo.delivered===cargo.batches, length=cargo.end-cargo.start;
  const values={
   'cargo-delivered':`${cargo.delivered}／${cargo.batches} 批`,
   'cargo-distance':`${arrived?length:cargo.step}／${length} 格`,
   'cargo-channel':arrived?'已到碼頭':cargo.channels[cargo.channel][1]
  };
  for(const [id,value] of Object.entries(values))if($(id).textContent!==value)$(id).textContent=value;
 }
 if(game.civilians)stats.push([escortGroupName(),`${game.civilians.filter(p=>p.safe).length}/${game.civilians.length}`]);
 if(game.flagRounds)stats.push(['真旗',`${game.flagsFound}/${game.flagRounds.length}`]);
 if(game.seals)stats.push([tacticsMission()==='wind-duel'?'黃旗':'符旗',`${game.seals.filter(seal=>seal.broken).length}/${game.seals.length}`]);
 if(game.ridge)stats.push(['法正號令',game.ridge.signaled?'已到':'未到']);
 if(game.rearGuard)stats.push(['斷後',`${game.rearGuard.held}/${rearGuardTurns}`],['接應',wanchengRescueArrived()?'已到':'等候']);
 if(game.jiguGuard)stats.push(['趙雲掩護',game.jiguGuard.covered?'完成':'待命']);
 if(game.sites)stats.push([game.siege?'陣地':'整備',`${game.sites.filter(site=>site.work===siteWork).length}/${game.sites.length}`]);
 if(game.siege?.withdraw||['retreat','decoy','hazard-rescue'].includes(tacticsMission())){
  const allies=game.units.filter(unit=>unit.side==='ally'&&unit.hp>0);
  const count=`${allies.filter(unit=>safeZone(unit.position)).length}/${allies.length}`;
  stats.push(game.siege?['已撤回',`${count} 隊`]:['撤回',count]);
 }
 const html=stats.map(([label,value,route])=>`<span${route===undefined?'':` data-approach="${route}"`}>${label} <b>${value}</b></span>`).join('');
 if($('stats').innerHTML!==html)$('stats').innerHTML=html;
 const meter=$('defense-gate-status');
 meter.hidden=!actions.repair;
 if(!actions.repair)return;
 const bar=$('defense-gate-hp'), count=$('defense-gate-repairs');
 if(bar.max!==game.maxGateHp)bar.max=game.maxGateHp;
 if(bar.value!==game.gateHp)bar.value=game.gateHp;
 meter.classList.toggle('danger',game.gateHp<=game.maxGateHp/2);
 const remaining=`還可修補 ${game.repairs} 次 · 每次最多 +${campaign.defense.repairPower} 點`;
 if(count.textContent!==remaining)count.textContent=remaining;
 actions.repair.disabled=!canRepairDefenseGate();
 const label=`修補城門 ×${game.repairs}`;
 if(actions.repair.textContent!==label)actions.repair.textContent=label;
}
function renderStatus(){
 const status=$('message');
 const tip=$('defense-axe-tip'), axe=game.axe;
 tip.hidden=game.ended||!axe||axe.phase==='done';
 if(!tip.hidden){
  const warning=axe.phase==='aiming';
  const cue=game.relocating?'點一個綠框空位完成調位，再點原本的武將可取消。':
   warning?(game.paused?'華雄舉起重斧！點紅格上的武將，再按「調位」。準備好就按「繼續」。':'華雄的重斧就要落下。'):
   '重斧落地！紅格上的守軍暫停攻擊，華雄露出破綻，這時打他多扣 2 點。';
  if(tip.textContent!==cue)tip.textContent=cue;
  tip.dataset.phase=axe.phase;
 }
 const message=game.paused?'已暫停。點「繼續」讓這波敵軍接著走。':game.skillPreview?'瞄準中，敵軍暫停。':game.message;
 if(status.textContent!==message)status.textContent=message;
 if(game.mode==='tactics')$('tactics-help-report').textContent=message;
}
function campaignTacticsHint(){
 switch(tacticsMission()){
  case 'escort':return escortStatus().text;
  case 'rain-escort':return convoyStatus(currentHazard()).text;
  case 'supply':return convoyStatus().text;
  case 'naval-supply':return cargoStatus().text;
  case 'siege-withdraw':
   if(game.siege.withdraw)return '接應已到 · 全員回左側綠格，再結束回合';
   if(game.sites.every(site=>site.work===siteWork))return '兩處陣地已穩住 · 結束回合等接應';
   break;
  case 'ambush':return game.ambushDone?'夾擊成功 · 擊退雷烈':ambushReady()?'伏擊就緒 · 按「鳴金伏擊」':'劉備靠近金格 · 關羽守上方，張飛守下方';
  case 'relief':{
   const shi=game.units.find(unit=>unit.boss);
   if(shi.shield)return '盾前牽制 · 從另一側攻擊';
   if(shi.hp>0)return '大盾已破 · 合力擊退石魁';
   return '石魁已退 · 站上城門再結束回合';
  }
  case 'retreat':return game.turn<retreatTurn?`接應第 ${retreatTurn} 回合到 · 先往左退`:'接應已到 · 全員回綠格後結束回合';
  case 'rear-guard':return wanchengRescueArrived()?'接應已到 · 曹操和曹洪回綠格，再結束回合':
   rearGuardAtPost()?`典韋守位 ${game.rearGuard.held}/${rearGuardTurns} · 結束回合，擋住追兵`:'讓典韋站上金色守位 · 曹操和曹洪往左走';
  case 'ridge':{
   if(game.ridge.signaled)return '法正已下令 · 擊退夏侯淵與守軍';
   if(attackProtection(game.target))return '夏侯淵會擋住攻擊 · 黃忠先守過敵軍回合';
   const guard=actorAt(game.ridge.position);
   return guard?.skill==='huangzhong'?'黃忠已到高地 · 結束回合並守住這格':'讓黃忠走到金色高地 · 其他武將可以掩護';
  }
  case 'flags':return game.flagRounds[game.flagsFound]?
   game.flagNotice||`找${game.flagRounds[game.flagsFound].symbol}旗 · 靠近才能看清`:'霧已散 · 清退剩餘追兵';
  case 'barrier':{
   if(sealsBroken()){
    const boss=game.units.find(unit=>unit.boss);
    return boss.hp<=boss.maxHp*.6?'張寶已受傷 · 關羽同列靠近可單挑':'符障已破 · 先把張寶打到六成血';
   }
   break;
  }
  case 'wind-duel':{
   if(sealsBroken()){
    const boss=game.units.find(unit=>unit.boss);
    if(boss.hp<=boss.maxHp*.6)return '張梁已受傷 · 張飛同列靠近可單挑';
    return currentHazard()?'黃旗已破 · 看風格，等張梁收招':'張梁收招 · 此時攻擊多打 2 點';
   }
   break;
  }
  case 'decoy':
   if(game.decoy)return game.decoy.diverted?'徐榮已被引開 · 全員回綠格':'赤幘已掛 · 等徐榮追過去';
   // Before the scarf is placed, show the current general's mission action.
   break;
  case 'jigu-retreat':
   if(game.jiguGuard.covered&&!jiguCanWithdraw())return `掩護已完成 · 第 ${retreatTurn} 回合開放撤離`;
   if(jiguCanWithdraw()&&game.civilians.every(party=>party.safe))return '兩隊已回營 · 趙雲、鄧芝回左側綠格再結束回合';
   if(game.units[game.selected].skill==='zhaoyun'){
    if(jiguCanWithdraw())return '撤離已開放 · 趙雲回左側綠格，鄧芝接應後隊';
    if(rearGuardAtPost())return '趙雲已站上斷後格 · 守過敵軍回合';
   }
   break;
  case 'thunder-rescue':
  case 'hazard-rescue':
  case 'dispatch':
  case 'rescue':
  case 'restore':break;
  default:return '';
 }
 const unit=game.units[game.selected], task=missionTask(unit);
 return task.part&&unit.spent?`${unit.name}已行動 · 下一回合再${task.label}`:task.hint;
}
function renderTacticsRoster(){
 const roster=$('roster'), intel=$('tactics-intel'), weather=$('tactics-weather');
 roster.hidden=intel.hidden=game.mode!=='tactics';
 const mission=tacticsMission();
 const showWeather=!mission||mission==='rescue';
 weather.hidden=roster.hidden||!showWeather;
 const warning=$('tactics-hazard'), hazard=!roster.hidden&&currentHazard();
 warning.hidden=!hazard;
 if(hazard){
  const caster=mission==='wind-duel'?['張梁抬刀呼風','093.webp']:
   ['rain-escort','barrier'].includes(mission)?['張寶舉起符杖','094.webp']:null;
  const portrait=warning.querySelector('img');
  portrait.hidden=!caster;
  if(caster){
   const source=pictures+caster[1];
   if(portrait.getAttribute('src')!==source)portrait.setAttribute('src',source);
  }
  warning.dataset.hazard=hazard.kind;
  const text=game.enemyTurn?`${hazard.label}落在預警格`:
   caster?`${caster[0]} · ${hazard.label}預警，先避開標記格`:`${hazard.label}預警 · 結束回合前先避開標記格`;
  if(warning.querySelector('span').textContent!==text)warning.querySelector('span').textContent=text;
 }
 if(roster.hidden)return;
 const [sky,wind]=weatherAt(game.turn);
 const upcoming=game.ended?null:weatherAt(game.turn+1);
 const forecast=upcoming?`下回合 ${weatherLabel(upcoming)}。`:'';
 const now=weatherLabel([sky,wind]);
 weather.dataset.sky=sky;
 document.body.classList.toggle('tactics-rain',showWeather&&sky==='下雨');
 weather.textContent=now+(game.fires.size?` · 火 ${game.fires.size}`:'');
 weather.title=forecast||'查看天氣';
 weather.setAttribute('aria-label',`${weather.textContent}。查看天氣預報`);
 $('tactics-weather-forecast').textContent=`現在 ${now}。${forecast}`;
 intel.dataset.phase=game.enemyTurn?'enemy':'player';
 const intelText=mission?(game.ended?(game.won?'過關 · 查看戰報':'戰敗 · 查看戰報'):
  game.enemyTurn?'敵軍行動中':campaignTacticsHint()):game.ended?(game.won?`過關 · 拿下${tacticsGoal()}`:'戰敗 · 查看戰報'):
  game.enemyTurn?'敵軍行動中':
  actorAt(depot)?.side==='ally'?`守住${tacticsGoal()} · 結束回合結算`:
  game.turn===reinforcementTurn?'援兵已到':actorAt(depot)?.boss?`${tacticsGuard()}守著${tacticsGoal()}`:`進駐右側${tacticsGoal()}`;
 if(intel.textContent!==intelText)intel.textContent=intelText;
 for(const [index,card] of [...roster.children].entries()){
  const unit=game.units[index];
  card.setAttribute('aria-pressed',String(game.selected===index));
  card.disabled=game.ended||game.busy||unit.hp<=0;
  card.classList.toggle('spent',unit.spent);
 }
}
function renderTacticsCommand(){
 const wrapper=$('tactics-controls'), dialog=$('tactics-popup'), open=$('tactics-open');
 const pinnedTurn=usesPinnedTacticsHud();
 wrapper.hidden=game.mode!=='tactics'||game.ended;
 $('tactics-hud').hidden=!pinnedTurn||wrapper.hidden;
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
 const attackPreview=skillArmed?null:game.target;
 const protection=attackProtection(game.target);
 $('tactics-name').textContent=`${unit.name} · ${roles[unit.skill]}`;
 if(pinnedTurn){
  $('tactics-hud-name').textContent=unit.name;
  $('tactics-skill-info').disabled=game.busy;
 }
 $('tactics-hp').textContent=`${unit.hp}/${unit.maxHp}`;
 $('tactics-mp').textContent=`${unit.mp}/${startingMp}`;
 $('tactics-hp-bar').max=unit.maxHp;
 $('tactics-hp-bar').value=unit.hp;
 $('tactics-mp-bar').max=startingMp;
 $('tactics-mp-bar').value=unit.mp;
 attackButton.querySelector('b').textContent=attackPreview&&!protection?'確認攻擊':'攻擊';
 attackButton.querySelector('small').textContent=`射程 ${unit.reach} 格`;
 attackButton.setAttribute('aria-pressed',String(attackArmed||!!attackPreview));
 attackButton.disabled=game.busy||unit.spent||!!(attackPreview&&protection);
 skillButton.querySelector('b').textContent=skillArmed&&skill.guard?`施放${skill.name}`:'絕招';
 skillButton.querySelector('small').textContent=`${skill.name} · ${skill.cost} MP`;
 skillButton.setAttribute('aria-pressed',String(skillArmed));
 skillButton.disabled=game.busy||!canUseSkill(unit);
 const strategy=$('tactics-strategy'), duelButton=$('tactics-duel-open'), douse=$('tactics-douse');
 const targets=fireArmed?fireTargets(game.fireTarget):[];
 strategy.hidden=!!tacticsMission()||unit.skill!=='cao'||!!game.target||douseArmed;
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
 let text=pinnedTurn?'綠色虛線可走，紅框敵人可以攻擊。':'綠色虛線可走，紅色準星是普攻射程。';
 if(game.busy)text=game.enemyTurn?'敵軍行動中。':'正在出手或移動。';
 else if(unit.spent)text='這回合已出手。可換人或結束回合。';
 else if(protection){
  text=`${game.target.name} −0 生命（${protection}）。${attackProtectionHint(game.target)}`;
 }
 else if(game.target){
  const target=game.target, {damage,height,cover,shielded,breakShield,sealed,opening}=attackEffect(unit,target,unit.power), counter=counterDamage(unit,target);
  const shieldHint=tacticsMission()==='wind-duel'?'黃旗陣擋住':'符障擋住';
  const modifier=sealed?shieldHint:shielded?'大盾擋住':breakShield?'側擊破盾':opening?'收招多打 2 點':height?'高地加成':cover?'林地減傷':'';
  text=`${target.name} −${damage} 生命${modifier?`（${modifier}）`:''} · ${counter===null?'無反擊':`敵方反擊 −${counter}`}${!duelButton.hidden?'。也可以邀他單挑。':''}`;
 }else if(douseArmed){
  text='點藍框火格滅火。用掉這回合的行動，無需 MP。';
 }else if(fireArmed){
  const weatherHint=weatherAt(game.turn)[0]==='下雨'?'雨天傷害少 2，地面不會留火。':
   weatherAt(game.turn+1)?.[0]==='下雨'?'下回合下雨，會澆熄留火。':'留火會傷到站在火格的友軍和敵軍。';
  text=game.fireTarget===null?`點橘框選火攻中心。樹林多燒 2 點。${weatherHint}`:
   targets.length?`${targets.map(target=>`${target.name} −${fireDamage(target)} 生命`).join('、')}。按確認才出手。${weatherHint}`:'火勢內沒有敵軍。點別格重選。';
 }else if(skillArmed){
  const detail=pinnedTurn?'':skill.detail;
  if(skill.guard)text=`${detail}點「施放」或紫框友軍。`;
  else text=detail+(document.querySelector('.cell.skill-target')?'點紫框敵人。':document.querySelector('.cell.attack-blocked')?'點盾牌看看絕招為什麼會被擋住。':'射程內沒有敵人。');
 }else if(attackArmed){
  if(document.querySelector('.cell.attack'))text=pinnedTurn?'點紅框敵人出手。':'紅色準星是射程。點紅框敵人出手。';
  else if(document.querySelector('.cell.attack-blocked'))text='點盾牌看看攻擊為什麼會被擋住。';
  else text='射程內沒有敵人。可取消後先移動。';
 }else if(game.undoNotice)text=game.undoNotice;
 else if(unit.mp<skill.cost)text=`MP 不足。每個新回合回復 ${mpRecovery} MP。`;
 else if(game.fires.has(unit.position))text='武將站在火格。可以滅火或移開，回合末火格會扣血。';
 else if(unit.skill==='dianwei'&&wanchengRescueArrived())text='典韋留在金格斷後，仍然可以出招。';
 else if(['dun','yuan'].includes(unit.skill)&&coverPair())text='掩護就緒 · 敵軍靠近夏侯惇時，夏侯淵自動補箭。';
 else if(unit.movePath)text='出手前可撤回 · 右鍵或 Esc';
 else if(!tacticsMission()&&unit.skill==='dun')text='掩護射擊 · 夏侯惇站上守位，讓夏侯淵留在兩格內。';
 else if(!tacticsMission()&&unit.skill==='yuan')text='掩護射擊 · 夏侯惇站上守位後，讓夏侯淵留在他兩格內。';
 if(hint.textContent!==text)hint.textContent=text;
}
function renderCommand(){
 renderTacticsCommand();
 const panel=$('defense-command');
 const placed=game.mode==='defense'?game.towers.get(game.selectedTower):null;
 const preview=game.mode==='defense'&&game.previewPad!==null;
 panel.hidden=game.relocating||(!placed&&!preview);
 if(panel.hidden)return;
 const title=$('command-title'), detail=$('command-detail'), button=$('command-action'), cancel=$('command-cancel');
 const change=$('command-change'),relocate=$('command-relocate'),type=towers[placed?.type??game.towerType];
 relocate.hidden=!(placed&&type.general&&game.paused&&game.axe?.phase==='aiming');
 panel.classList.toggle('command-general',!!placed&&!!type.general&&!game.skillPreview);
 change.hidden=!preview;
 change.disabled=game.paused||game.ended;
 cancel.disabled=game.paused||game.ended;
 cancel.hidden=!relocate.hidden;
 button.hidden=game.skillPreview||!relocate.hidden;
 detail.hidden=game.skillPreview;
 if(placed){
  const poor=game.supplies<type.upgradeCost;
  title.textContent=`${type.name} · ${placed.level} 級`;
  detail.textContent=placed.level===2?`已滿級，${type.upgrade}。`:`升級後${type.upgrade}。${poor?'軍資還不夠。':''}`;
  if(!relocate.hidden)detail.textContent='重斧快來了，可以免費調位。';
  button.textContent=placed.level===2?'已滿級':`升級 ${type.upgradeCost} 軍資`;
  button.disabled=game.ended||game.paused||placed.level===2||poor;
  return;
 }
 const deployed=isDeployed(game.towerType), poor=game.supplies<type.cost;
 title.textContent=`預覽 ${type.name}`;
 detail.textContent=deployed?'這位武將已在場上。':poor?'軍資不足，可換選其他塔臺或武將。':
  ridgeRangeBonus(game.previewPad,game.towerType)?'崖台射程 +1 格。亮格是射程。':'亮格是射程。點其他空格可改位置。';
 button.textContent=type.general?`確認部署 ${type.cost}`:`建造 ${type.cost}`;
 button.disabled=game.ended||game.paused||deployed||poor;
}
function renderDefenseSkill(){
 const button=$('defense-skill'), detail=$('defense-skill-detail');
 const tower=game.mode==='defense'?game.towers.get(game.selectedTower):null;
 const skill=defenseSkills[tower?.type];
 button.hidden=!skill||game.ended||(game.paused&&game.axe?.phase==='aiming');
 if(button.hidden){
  detail.hidden=true;
  return;
 }
 const seconds=Math.ceil(tower.skillWait||0);
 const preview=game.skillPreview&&!seconds;
 detail.hidden=!preview;
 const targets=preview?defenseSkillTargets(game.selectedTower,skill):[];
 const support=preview&&tower.type==='dun'&&defenseArrowSupport(game.selectedTower,targets);
 const label=seconds?`${skill.name} · ${seconds} 秒`:preview?`施放${skill.name}`:skill.name;
 if(button.textContent!==label)button.textContent=label;
 const description=preview?(targets.length?`將命中 ${targets.length} 名敵兵。${support?'箭塔會補一箭。':'按「施放」出招。'}`:'射程內還沒有敵兵。取消後可等敵人靠近。'):
  !game.active?'迎敵後可施放。'+skill.tip:skill.tip;
 if(detail.textContent!==description)detail.textContent=description;
 button.disabled=!canAimDefenseSkill(tower)||(preview&&!targets.length);
}
function hasDefenseShortcutDock(){
 return game?.mode==='defense'&&(!campaign||defenseShortcutDockLevels.has(campaign.level));
}
function positionDefenseShortcuts(){
 const layer=$('defense-shortcuts');
 const dock=compactDefense.matches&&hasDefenseShortcutDock();
 const anchor=$(dock?'defense-tools':'tactics-motion');
 if(layer.parentElement===anchor.parentElement)return;
 const focused=document.activeElement;
 anchor.before(layer);
 if(layer.contains(focused))focused.focus({preventScroll:true});
}
function renderDefenseShortcuts(){
 if(game.mode!=='defense')return;
 const layer=$('defense-shortcuts');
 layer.hidden=game.paused&&game.axe?.phase==='aiming';
 if(layer.hidden)return;
 for(const [position,tower] of game.towers){
  const skill=defenseSkills[tower.type];
  if(!skill)continue;
  let button=layer.querySelector(`[data-position="${position}"]`);
  if(!button){
   button=document.createElement('button');
   button.type='button';
   button.className='defense-shortcut';
   button.dataset.position=position;
   button.style.gridColumn=String(position%columns+1);
   button.style.gridRow=String(Math.floor(position/columns)+1);
   button.append(document.createElement('span'));
   if(hasDefenseShortcutDock()){
    const name=document.createElement('small');
    name.textContent=towers[tower.type].name;
    button.append(name);
   }
   button.onclick=()=>previewDefenseSkill(position);
   layer.append(button);
  }
  const remaining=tower.skillWait||0;
  const seconds=Math.ceil(remaining);
  const state=seconds?'cooling':canAimDefenseSkill(tower)?'ready':'waiting';
  const label=`${towers[tower.type].name} ${skill.name}${seconds?`，冷卻 ${seconds} 秒`:state==='ready'?'，可預覽':''}`;
  if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
  const face=seconds?String(seconds):skill.icon;
  if(button.firstElementChild.textContent!==face)button.firstElementChild.textContent=face;
  button.dataset.state=state;
  button.disabled=state!=='ready';
  button.setAttribute('aria-pressed',String(game.skillPreview&&position===game.selectedTower));
  button.style.setProperty('--cooldown-ring',`${100*remaining/skill.cooldown}%`);
 }
}
function renderDefenseWave(){
 const panel=$('defense-wave');
 panel.hidden=game.mode!=='defense'||game.ended;
 if(panel.hidden)return;
 const tip=$('defense-wave-tip');
 if(defenseWithdrawalReady()){
  $('defense-wave-name').textContent='接應隊到了';
  $('defense-wave-enemies').replaceChildren();
  tip.hidden=false;
  tip.textContent='按「全軍撤離」，讓曹仁帶守軍離開。';
  return;
 }
 const index=defenseWaveIndex(), wave=defenseWaves()[index];
 const counts=new Map();
 for(const [kind] of wave.units)counts.set(kind,(counts.get(kind)||0)+1);
 $('defense-wave-name').textContent=`第 ${index+1} 波 · ${wave.name}`;
 tip.hidden=!wave.tip;
 tip.textContent=wave.tip??'';
 $('defense-wave-enemies').innerHTML=[...counts].map(([kind,count])=>
  `<span class="wave-enemy" data-kind="${kind}">${kind==='commander'?defenseCommander():invaderTypes[kind].name} ×${count}</span>`).join('');
}
function positionDefenseCommand(){
 const panel=$('defense-command');
 if(panel.hidden||game?.mode!=='defense')return;
 const position=game.previewPad??game.selectedTower;
 if(position===null)return;
 const board=panel.parentElement.getBoundingClientRect();
 const anchor=cells[position].getBoundingClientRect();
 const width=panel.offsetWidth,height=panel.offsetHeight,gap=8,padding=4;
 const centerX=anchor.left+anchor.width/2,centerY=anchor.top+anchor.height/2;
 const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));
 const withinBoardX=x=>clamp(x,board.left+padding,board.right-width-padding);
 const withinBoardY=y=>clamp(y,board.top+padding,board.bottom-height-padding);
 const choices=[];
 for(const alignment of [.5,.05,.95,.25,.75]){
  const x=withinBoardX(centerX-width*alignment);
  const y=withinBoardY(centerY-height*alignment);
  choices.push(
   {side:'above',x,y:anchor.top-height-gap},{side:'below',x,y:anchor.bottom+gap},
   {side:'right',x:anchor.right+gap,y},{side:'left',x:anchor.left-width-gap,y}
  );
 }
 const point=node=>{
  const rect=node.getBoundingClientRect();
  return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
 };
 const padCenters=[...pads].filter(pad=>pad!==position).map(pad=>point(cells[pad]));
 const avoid=[
  ...padCenters.map(center=>({...center,cost:18})),
  ...Array.from(document.querySelectorAll('.defense-shortcut,.defense-targeted,#defense-support-cue:not([hidden])'),
   node=>({...point(node),cost:85})),
 ];
 const toolbar=Array.from(document.querySelectorAll('#defense-tools button,.defense-dock .defense-shortcut,#retry,#defense-tactics'),
  button=>button.getBoundingClientRect());
 const current=panel.getBoundingClientRect();
 const buttons=Array.from(panel.querySelectorAll('button:not([hidden])'),button=>{
  const rect=button.getBoundingClientRect();
  return {left:rect.left-current.left,right:rect.right-current.left,
   top:rect.top-current.top,bottom:rect.bottom-current.top};
 });
 const overflow=(x,y,rect)=>Math.max(0,rect.left-x)+Math.max(0,x+width-rect.right)+
  Math.max(0,rect.top-y)+Math.max(0,y+height-rect.bottom);
 const viewport={left:padding,top:padding,right:innerWidth-padding,bottom:innerHeight-padding};
 const keepPadsClear=compactDefense.matches&&game.previewPad===null&&!game.skillPreview&&(!campaign||campaign.level===14);
 if(keepPadsClear&&board.right+gap+width<=viewport.right){
  const sideRows=[...choices.map(choice=>choice.y),...toolbar.map(rect=>rect.top-height-gap)];
  for(const y of sideRows)choices.push({side:'right',x:board.right+gap,y:clamp(y,viewport.top,viewport.bottom-height)});
 }
 const coversPoint=(x,y,center)=>buttons.some(rect=>
  x+rect.left<=center.x&&center.x<=x+rect.right&&y+rect.top<=center.y&&center.y<=y+rect.bottom);
 const cost=({x,y})=>{
  let score=overflow(x,y,viewport)*50+overflow(x,y,board)*1.5;
  for(const center of avoid){
   const dx=center.x-x,dy=center.y-y;
   if(dx<0||dx>width||dy<0||dy>height)continue;
   score+=center.cost+(coversPoint(x,y,center)?160:0);
  }
  return score;
 };
 const visible=choices.filter(({x,y})=>overflow(x,y,viewport)===0);
 const inView=visible.length?visible:choices;
 const clear=inView.filter(({x,y})=>!toolbar.some(rect=>
  x<rect.right&&x+width>rect.left&&y<rect.bottom&&y+height>rect.top));
 const usable=clear.length?clear:inView;
 const padClear=keepPadsClear?usable.filter(({x,y})=>!padCenters.some(center=>coversPoint(x,y,center))):[];
 const best=(padClear.length?padClear:usable).map(choice=>({...choice,cost:cost(choice)}))
  .sort((a,b)=>a.cost-b.cost)[0];
 const {side,x,y}=best;
 const vertical=side==='above'||side==='below';
 panel.dataset.side=side;
 panel.style.left=`${x-board.left}px`;
 panel.style.top=`${y-board.top}px`;
 panel.style.setProperty('--order-point',`${clamp(vertical?centerX-x:centerY-y,12,(vertical?width:height)-12)}px`);
}
function render(){
 renderBoard();
 renderCommand();
 renderDefenseSkill();
 renderDefenseShortcuts();
 renderTacticsRoster();
 renderStats();
 renderStatus();
 renderInvaders();
 renderDefenseWave();
 $('defense-tactics').hidden=!!campaign||game.mode!=='defense';
 if(actions.report)actions.report.hidden=!game.ended||!!game.duel||game.busy;
 if(game.mode==='tactics'){
  actions.end.disabled=game.ended||game.busy;
  actions.end.hidden=game.ended;
  actions.next.hidden=!!campaign||!game.won;
  if(actions.mission){
   const unit=game.units[game.selected], task=missionTask(unit);
   const convoy=game.convoy;
   actions.mission.hidden=game.ended||!!game.decoy||!!game.siege?.withdraw||(tacticsMission()==='supply'&&(convoy.launched||convoy.group===convoy.routes.length));
   actions.mission.disabled=game.ended||game.busy||unit.spent||unit.hp<=0||game.order!=='move'||!!game.target||!task.part;
  }
  if(actions.channel){
   const cargo=game.cargo, {label,canSwitch,closed,forecast}=cargoNavigation();
   actions.channel.hidden=game.ended||cargo.delivered===cargo.batches;
   actions.channel.disabled=game.busy||!canSwitch;
   actions.channel.classList.toggle('primary',canSwitch&&(closed||forecast));
   if(actions.channel.textContent!==label)actions.channel.textContent=label;
  }
  if(actions.ambush){
   actions.ambush.hidden=game.ended||game.ambushDone;
   actions.ambush.disabled=game.busy||!ambushReady();
  }
  return;
 }
 actions.wave.disabled=game.active||game.ended;
 const winLabel=campaign?.defense?.withdraw?'撤離完成':`${defenseCount()}波已守住`;
 actions.wave.textContent=game.ended?(game.won?winLabel:game.lines?'防線失守':`${defenseFort()}失守`):
  defenseWithdrawalReady()?'全軍撤離':game.active?`第 ${game.wave} 波${game.paused?'已暫停':'進行中'}`:`迎接第 ${game.wave+1} 波`;
 actions.pause.disabled=!game.active||game.ended;
 actions.pause.textContent=game.paused?'繼續':'暫停';
 positionDefenseCommand();
}
function addAction(id,label,callback,primary=false,container=$('tools')){
 const button=document.createElement('button');
 button.type='button';
 button.dataset.action=id;
 button.textContent=label;
 if(primary)button.className='primary';
 button.onclick=callback;
 container.append(button);
 actions[id]=button;
}
function setMode(mode){
 if($('tactics-help').open)$('tactics-help').close();
 if($('tactics-skill-info-dialog').open)$('tactics-skill-info-dialog').close();
 if($('tactics-duel').open)$('tactics-duel').close();
 if($('defense-picker').open)$('defense-picker').close();
 pickerOpener=null;
 tacticsMotion.clear();
 $('tactics-cover-cue').hidden=true;
 $('defense-shortcuts').replaceChildren();
 const tactics=mode==='tactics';
 game=tactics?createTactics():createDefense();
 document.body.dataset.battle=mode;
 positionDefenseShortcuts();
 document.body.classList.remove('tactics-rain');
 $('cargo-status').hidden=!game.cargo;
 const pinnedTurn=usesPinnedTacticsHud();
 document.body.toggleAttribute('data-pinned-turn',pinnedTurn);
 $('tactics-footer').hidden=!pinnedTurn;
 if(pinnedTurn){
  $('tactics-footer').append($('tools'));
  $('tactics-hud-name').after($('tactics-hp').closest('.unit-vitals'));
  $('tactics-content').scrollTop=0;
  $('tactics-intel').setAttribute('role','status');
 }
 const routeLegend=$('defense-routes'), approaches=campaign?.defense?.approaches;
 routeLegend.hidden=!approaches;
 routeLegend.replaceChildren(...Object.entries(approaches??{}).map(([route,approach])=>{
  const item=document.createElement('li');
  item.dataset.approach=route;
  if(approach.asset){
   const portrait=document.createElement('img');
   portrait.src=`.${approach.asset}`;
   portrait.alt='';
   item.append(portrait);
  }
  item.append(`${approach.label} · ${approach.leader}`);
  return item;
 }));
 if(tactics){
  const squad=game.units.filter(unit=>unit.side==='ally');
  $('roster').dataset.count=squad.length;
  $('roster').replaceChildren(...squad.map(unit=>{
   const card=document.createElement('button');
   card.type='button';
   const icon=unit.skill==='zumao'?'<span class="roster-scarf" aria-hidden="true">赤</span>':`<img src="${unit.art}" alt="">`;
   card.innerHTML=`${icon}<b>${unit.name}</b>`;
   card.onclick=()=>selectTacticsUnit(unit);
   return card;
  }));
 }
 for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
 $('mission-title').textContent=campaign?.title??(tactics?'山道奪糧':'雙路守城');
 $('objective').textContent=tactics?campaign?.tactics?.objective??`在 ${turnLimit} 回合內站上右側${tacticsGoal()}，守過一次敵軍回合。`:
  campaign?.defense?.objective??`點＋佈防，守住${defenseCount()}波。`;
 if(tactics){
  $('tactics-help-objective').textContent=$('objective').textContent;
  $('tactics-help-title').textContent=`${$('mission-title').textContent} · 玩法`;
  $('tactics-weather-forecast').hidden=!!tacticsMission()&&tacticsMission()!=='rescue';
  $('tactics-duel-title').textContent=`${tacticsGoal()}前的單挑`;
  const terrainHelp=game.cargo?'<span>糧船認同一航道一格內的友艦。當前格或下一格有敵船時，糧船會停在原地。糧船只能換到開放的航道，換道時保留已走的格數。友艦仍可穿過封航格。</span>':'<span>山丘 · 遠攻傷害 +1</span><span>巨石 · 無法通行</span><span>樹林 · 移動耗 2，受到的傷害 −1</span><span>營帳 · 新回合回復 3 點生命</span>';
  const attackHelp=pinnedTurn?'淡色準星標出普攻可及的空格，亮紅框標出可以打傷的敵人。':'紅色準星 普攻射程 · 紅框敵人可攻擊。格子有兩種標記時，既可走也在射程內。';
  $('tactics-help-rules').innerHTML=`<span>綠色虛線 可移動</span><span class="key-attack">${attackHelp}</span>`+'<span class="key-skill">紫格 絕招 · 紫框可選</span>'+terrainHelp+'<span>出手或結束回合前，可用「撤回移動」、右鍵、Esc 或藍框原位撤回。</span><span>近戰部隊每回合可反擊一次。絕招消耗 MP，每回合回復 2 MP。</span>' + (tacticsMission()?'':'<span>靠近守將後點他，可攻擊或邀他單挑。單挑用掉該回合行動。</span><span>曹操可用計策「火攻」。命中只傷敵軍，留下的火格在回合末會讓上方的友軍和敵軍都少 2 點生命。</span><span>火可能順風蔓延，樹林較容易燒起來；火也可能自行熄滅。雨天熄滅所有火，火攻傷害少 2 且不留火。</span><span>選武將，靠近火格時點「滅火」再點藍框，可選自身或相鄰一格，花一次行動。</span><span>掩護射擊 · 夏侯惇站在「守位」，夏侯淵留在他兩格內。敵軍靠近夏侯惇時，夏侯淵會對射程內、未貼身的敵軍補一箭。每個敵軍回合一次，不耗 MP。</span><span>第 3 回合敵軍援兵到場。</span>');
  if(tacticsMission()==='rescue')$('tactics-help-rules').insertAdjacentHTML('beforeend',
   '<span>紅格正在燃燒，橘色框可能順風延燒。站在火上會扣血，下雨會滅火。靠近火格，按「滅火」後點藍框。</span>');
  if(tacticsMission()==='hazard-rescue')$('tactics-help-rules').insertAdjacentHTML('beforeend',
   '<span>「火」和「石」是回合末的預警。已起火的格子可繞開，或按「滅火」後點藍框。</span>');
  if(game.siege)$('tactics-help-rules').insertAdjacentHTML('beforeend',
   '<span>郝昭旁的盾牌表示城牆會擋住攻擊。兩面旗子都打勾後，等接應再撤回綠色區域。</span>');
  if(game.ridge)$('tactics-help-rules').insertAdjacentHTML('beforeend',
   '<span>藍色盾牌表示夏侯淵還打不傷。黃忠站上金色高地，守過敵軍回合，法正才會下令。</span>');
  if(game.jiguGuard)$('tactics-help-rules').insertAdjacentHTML('beforeend',
   `<span>金色斷後格由趙雲守，後隊交給鄧芝接應。守住後最快第 ${retreatTurn} 回合開放撤離。綠格是撤離區，金圈標出還沒撤回的武將。</span>`);
 }else{
  const fort=defenseFort(), threat=campaign?.defense?.repairs?'攻城先鋒扣 8 點。':`${defenseCommander()}突破就失守。`;
  $('legend').textContent=campaign?.defense?.loadout?.length===3?`敵兵闖過${fort}會扣 1 點。守完一波再整備。`:
   `普通敵兵扣${fort} 1 點，攻城兵扣 2 點，${threat}`;
 }
 $('tools').replaceChildren();
 $('defense-tools').replaceChildren();
 actions={};
 if(tactics){
  if(tacticsMission()==='ambush')addAction('ambush','鳴金伏擊',springAmbush,true);
  if(game.civilians||game.seals||game.sites||game.decoyPosts||tacticsMission()==='supply')
   addAction('mission',missionTask(game.units[game.selected]).label,performMissionTask,true);
  if(game.cargo){
   addAction('channel','改走沿岸',switchCargoChannel);
   actions.channel.setAttribute('aria-describedby','tactics-intel');
  }
  addAction('end','結束回合',endTurn,true);
  addAction('next','前往雙路守城 →',()=>switchTrial('defense'),true);
 }else{
  addAction('wave','迎接第 1 波',startWave,true,$('defense-tools'));
  addAction('pause','暫停',()=>{
   game.paused=!game.paused;
   game.relocating=false;
   render();
  },false,$('defense-tools'));
  if(campaign?.defense?.repairs)addAction('repair','修補城門',repairDefenseGate,false,$('defense-tools'));
 }
 if(campaign)addAction('report','回營查看戰報 →',reportCampaignResult,true,tactics?$('tools'):$('defense-tools'));
 render();
 if(tactics)window.scrollTo(0,0);
}

$('tactics-weather').onclick=$('tactics-help-open').onclick=()=>$('tactics-help').showModal();
$('tactics-skill-info').onclick=()=>{
 const unit=game.units[game.selected], skill=skills[unit.skill];
 $('tactics-skill-info-title').textContent=`${unit.name}・${skill.name}`;
 $('tactics-skill-info-detail').textContent=skill.detail;
 $('tactics-skill-info-cost').textContent=`消耗 ${skill.cost} MP`;
 $('tactics-skill-info-dialog').showModal();
};
function switchTrial(mode){
 if(campaign)return;
 const url=new URL(location.href);
 if(mode==='defense')url.searchParams.set('mode','defense');
 else url.searchParams.delete('mode');
 history.replaceState(null,'',url);
 setMode(mode);
 window.scrollTo(0,0);
}
$('tactics-defense').onclick=()=>switchTrial('defense');
$('defense-tactics').onclick=()=>switchTrial('tactics');
$('command-action').onclick=confirmDefenseOrder;
$('command-relocate').onclick=event=>{
 game.relocating=true;
 render();
 if(event.detail===0)document.querySelector('.cell.defense-relocate')?.focus({preventScroll:true});
};
$('command-cancel').onclick=cancelDefenseOrder;
$('defense-skill').onclick=useDefenseSkill;
$('command-change').onclick=event=>openDefensePicker(game.previewPad,event.currentTarget);
$('defense-picker-close').onclick=()=>closeDefensePicker();
$('defense-picker').addEventListener('cancel',event=>{event.preventDefault();closeDefensePicker()});
$('tactics-attack').onclick=event=>game.target&&game.order!=='skill'?confirmAttack(game.target):openOrder('attack',event.detail===0);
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
 if(game.mode!=='tactics'||game.ended||$('tactics-help').open||$('tactics-skill-info-dialog').open||game.duel)return false;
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
 if(event.key==='Escape'&&!event.repeat&&!$('defense-picker').open){
  if(game.relocating){
   game.relocating=false;
   render();
   $('command-relocate').focus({preventScroll:true});
   event.preventDefault();
   return;
  }
  const canceled=game.mode==='defense'?!game.paused&&cancelDefenseOrder():cancelTacticsInput(true,true);
  if(canceled)event.preventDefault();
 }
});
document.querySelector('.play').addEventListener('contextmenu',event=>{
 if(cancelTacticsInput())event.preventDefault();
});
const board=$('board');
cells=positions.map(position=>{
 const button=document.createElement('button');
 button.type='button';
 button.className='cell'+((position+Math.floor(position/columns))%2?' alt':'');
 button.onclick=event=>{
  if(game.ended||game.busy)return;
  if(game.mode==='tactics')playTactics(position);
  else useTowerPad(position,event.detail===0);
 };
 board.append(button);
 return button;
});
for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>{if(game.mode!==button.dataset.mode)switchTrial(button.dataset.mode)};
$('retry').onclick=()=>setMode(game.mode);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&game.mode==='defense'&&game.active){game.paused=true;render()}
});
defenseReducedMotion.addEventListener('change',()=>{if(game?.mode==='defense')renderInvaders()});
compactDefense.addEventListener('change',()=>{
 positionDefenseShortcuts();
 positionDefenseCommand();
});
const launch=new URLSearchParams(location.search);
const launchMode=launch.get('mode')==='defense'?'defense':'tactics';
const campaignLevel=Number(launch.get('campaign')),attempt=launch.get('attempt');
if(parent!==window&&campaignLevel&&attempt){
 import('./campaign-variants.mjs?v=story-battle-choices-14').then(({CAMPAIGN_BATTLES})=>{
  const variant=CAMPAIGN_BATTLES[campaignLevel];
  if(variant?.mode===launchMode){
   campaign={...variant,level:campaignLevel,attempt};
   document.body.dataset.campaign=String(campaignLevel);
   if(variant.scene)document.body.style.setProperty('--campaign-scene',`url("../assets/scenes/${variant.scene}")`);
   if(variant.defense){
    const {lead,bow,meleeSkill}=variant.defense;
    towers.dun={...towers.dun,name:lead.name,artwork:lead.artwork,portraitUnit:!!lead.asset,portrait:lead.asset?`.${lead.asset}`:null};
    if(bow)towers.yuan={...towers.yuan,name:bow,artwork:'guard-bow'};
    towers.arrow.tip=`射得快。放在${lead.name}兩格內，可接${meleeSkill.name}補一箭。`;
    defenseSkills.dun={...defenseSkills.dun,...meleeSkill};
    defenseSkills.yuan={...defenseSkills.yuan,name:'三箭齊射'};
   }
  }
  setMode(launchMode);
 }).catch(()=>setMode(launchMode));
}else setMode(launchMode);
const defenseOrderObserver=new ResizeObserver(positionDefenseCommand);
defenseOrderObserver.observe(board);
defenseOrderObserver.observe($('defense-command'));
window.addEventListener('resize',positionDefenseCommand);
let previousFrame;
function frame(now){
 const elapsed=previousFrame===undefined?0:Math.min(.05,(now-previousFrame)/1000);
 previousFrame=now;
 if(game)stepDefense(elapsed);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
