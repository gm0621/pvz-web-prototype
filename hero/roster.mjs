import {stageLaneCount} from './battle-layout.mjs?v=fixed-fronts-1';
import {STORY_GENERALS,STORY_DEPLOYMENTS,storyLineup} from './story-rosters.mjs?v=five-commanders-1';
import {ADVANCED_GROWTH,growthBonuses,learningLevels} from './skill-growth.mjs?v=passive-feedback-1';
export {growthBonuses,learningLevels,activeText} from './skill-growth.mjs?v=passive-feedback-1';
import {PEACH_HEROES} from './hero-base.mjs?v=passive-feedback-1';
import {FACTIONS,BLANK_PORTRAIT,ARCHER_ATLAS,factionFor} from './factions.mjs?v=five-commanders-1';
export const SLOTS=['liubei','guanyu','zhangfei','hero4','hero5'];
export const DEFAULT_TEAM=['caocao','xiahoudun','caohong'];
const skill=(id,name,text,mp,cooldown,level=1)=>({id,name,text,mp,cooldown,level});
const extra=(name,row,stats,weapon)=>({name,short:name,faction:'cao',asset:BLANK_PORTRAIT,atlas:'./assets/factions/cao-reinforcements.png',row,cost:100,speed:.043,cooldown:5,...stats,weapon});
export const GENERALS={
 caocao:{...FACTIONS.cao.heroes.liubei,cost:90,speed:.043,cooldown:5,role:'補給',passive:'軍糧小幫手：在場每 5 秒補充 4 軍糧。',skills:[skill('heal','整軍號令','同路友軍回復 35 生命。',20,8),skill('supply','整備再戰','補充 60 軍糧，全隊回復 15 生命。',40,18,3)]},
 xiahoudun:{...FACTIONS.cao.heroes.guanyu,cost:100,speed:.05,cooldown:5,role:'穿擊',passive:'勇猛：普通攻擊額外 +2 傷害。',skills:[skill('pierce','奮槍突進','穿擊同路前方近處敵人，各造成 45 傷害。',20,8),skill('sweep','破陣長槍','同路前方近處敵人各受 65 傷害，暈眩 2 秒。',40,18,3)]},
 caohong:{...FACTIONS.cao.heroes.zhangfei,cost:110,speed:.04,cooldown:6,role:'擊退',passive:'護衛體魄：生命上限額外 +25。',skills:[skill('push','捨身斷後','同路近敵受到 20 傷害並暈眩 1 秒；小兵被推回。',20,8),skill('escape','護軍撤離','同路友軍獲得 45 護盾，持續 6 秒。',40,18,3)]},
 caoren:{...extra('曹仁',0,{hp:290,damage:20,range:.08},'劍盾／近戰'),rate:1.4,role:'守護',passive:'堅守：生命上限額外 +35。',skills:[skill('shield','堅城護軍','同路友軍獲得 35 護盾，持續 6 秒。',20,8),skill('fort','不動堅陣','全隊獲得 45 護盾，持續 6 秒。',40,18,3)]},
 xiahouyuan:{...extra('夏侯淵',1,{hp:155,damage:22,range:.31},'弓箭／遠程'),atlas:ARCHER_ATLAS,row:0,rate:1.2,ranged:true,role:'遠射',passive:'鷹眼：射程比普通弓兵更遠。',skills:[skill('volley','疾風連射','射擊同路射程內最近敵人，造成 60 傷害。',20,8),skill('rain','箭雨支援','射程內同路敵人各受到 45 傷害。',40,18,3)]},
 yujin:{...extra('于禁',2,{hp:230,damage:23,range:.11},'槍盾／近戰'),rate:1.3,role:'阻擋',passive:'紀律：每秒恢復 4 MP，比其他武將快。',skills:[skill('halt','列陣止步','同路近敵各受 15 傷害，停步 2 秒。',20,8),skill('lock','整軍固守','同路近敵停步 3 秒，同路友軍獲得 30 護盾。',40,18,3)]}
};
for(const g of Object.values(GENERALS))g.description=g.role+' · '+g.skills[0].text;
export const PEACH_GENERALS={
 liubei:{...PEACH_HEROES.liubei,role:'療癒',passive:'仁心：在場每 5 秒，同路友軍回復 5 生命。',skills:[skill('heal','仁德回春','同路友軍回復 35 生命；受傷時再使用。',20,8),skill('rally','仁德援軍','全隊回復 35 生命，照應不同路的夥伴。',40,18,3)]},
 guanyu:{...PEACH_HEROES.guanyu,role:'斬擊',passive:'武勇：普通攻擊額外 +2 傷害。',skills:[skill('pierce','青龍斬','斬擊同路前方近敵，各造成 45 傷害。',20,8),skill('sweep','青龍破陣','同路前方近敵各受 65 傷害，暈眩 2 秒。',40,18,3)]},
 zhangfei:{...PEACH_HEROES.zhangfei,role:'護衛',passive:'勇將體魄：生命上限額外 +25。',skills:[skill('push','燕人怒吼','同路近敵受 20 傷害、暈眩 1 秒；小兵被推回。',20,8),skill('escape','燕人護陣','同路友軍獲得 45 護盾，持續 6 秒；敵人逼近時使用。',40,18,3)]}
};
export const SUN_GENERALS={
 sunjian:{...PEACH_HEROES.liubei,...FACTIONS.sun.heroes.liubei,role:'破陣',passive:'江東猛虎：普通攻擊額外 +2 傷害。',skills:[skill('pierce','虎威奮擊','斬擊同路前方近敵，各造成 45 傷害。',20,8),skill('sweep','猛虎破陣','同路前方近敵各受 65 傷害，暈眩 2 秒。',40,18,3)]},
 chengpu:{...PEACH_HEROES.guanyu,...FACTIONS.sun.heroes.guanyu,role:'控場',passive:'老練：每秒恢復 4 MP，比其他武將快。',skills:[skill('halt','鐵脊止步','同路近敵各受 15 傷害，停步 2 秒，替同伴爭取時間。',20,8),skill('lock','鐵脊護陣','同路近敵停步 3 秒，同路友軍獲得 30 護盾，持續 6 秒。',40,18,3)]},
 huanggai:{...PEACH_HEROES.zhangfei,...FACTIONS.sun.heroes.zhangfei,role:'護軍',passive:'老將體魄：生命上限額外 +25。',skills:[skill('push','堅陣震退','同路近敵受 20 傷害、暈眩 1 秒；小兵被推回。',20,8),skill('fort','老將護軍','全隊獲得 45 護盾，持續 6 秒；多路受壓時使用。',40,18,3)]}
};
export const ALL_GENERALS={...GENERALS,...PEACH_GENERALS,...SUN_GENERALS,...STORY_GENERALS};
for(const g of Object.values({...PEACH_GENERALS,...SUN_GENERALS}))g.description=g.role+' · '+g.skills[0].text;
for(const [id,g] of Object.entries({...GENERALS,...PEACH_GENERALS,...SUN_GENERALS})){g.passives=[{level:1,name:'天賦',text:g.passive,type:'passive'},...ADVANCED_GROWTH[id].filter(s=>s.type==='passive')];g.skills.push(...ADVANCED_GROWTH[id].filter(s=>s.type==='active'))}
export function nextLesson(g,level){return learningLevels(g).find(n=>n>level)}
export function growthHint(g,xp){const next=nextLesson(g,heroLevel(xp));return next?`下一招 Lv.${next} · 還差 ${LEVEL_XP[next-1]-xp} 經驗`:'全部招式已學會'}
function prepareStageLayout(b){
 const lanes=stageLaneCount(b.level);
 if(b.laneTotal===undefined)b.food=Math.min(300,b.food+60*(lanes-3));
 b.laneTotal=lanes;
}
export function configurePeachRoster(b,progress){b.heroMode=true;b.peachMode=true;prepareStageLayout(b);b.team=Object.keys(PEACH_GENERALS);b.roster={...rosterFor(b.team,progress.heroGrowth),archer:PEACH_HEROES.archer,...(b.laneTotal>3?TROOPS:{})};b.weapons={...progress.weapons};b.participants=[];b.heroResources={};return b}
export function configureSunRoster(b,progress,archer){b.heroMode=true;b.sunMode=true;prepareStageLayout(b);b.team=Object.keys(SUN_GENERALS);b.roster={...rosterFor(b.team,progress.heroGrowth),archer,...(b.laneTotal>3?TROOPS:{})};b.weapons={...progress.armyWeapons.sun};b.participants=[];b.heroResources={};return b}
export const LEVEL_XP=[0,30,75,135,210,300,405,525,660,810];
export const heroLevel=xp=>1+LEVEL_XP.slice(1).filter(n=>xp>=n).length;
const number=(v,max)=>Number.isFinite(Number(v))?Math.max(0,Math.min(max,Math.floor(Number(v)))):0;
export function growthState(raw){return Object.fromEntries(Object.keys(ALL_GENERALS).map(id=>[id,{xp:number(raw?.[id]?.xp,810),weapon:number(raw?.[id]?.weapon,3)}]))}
export function validTeam(team){return Array.isArray(team)&&team.length>=3&&team.length<=5&&new Set(team).size===team.length&&team.every(id=>Object.hasOwn(GENERALS,id))}
export function selectedTeam(raw){return validTeam(raw)?[...raw]:[...DEFAULT_TEAM]}
export function rosterFor(team,growth){return Object.fromEntries(SLOTS.slice(0,team.length).map((slot,i)=>{const id=team[i],g=ALL_GENERALS[id],level=heroLevel(growth[id].xp),bonus=growthBonuses(g,level);return [slot,{...g,heroId:id,heroLevel:level,...bonus,rate:Math.max(.45,g.rate-(bonus.rateReduction||0)),hp:g.hp+(level-1)*5+(bonus.hp||0)+(id==='caoren'?35:['caohong','zhangfei','huanggai'].includes(id)?25:0),damage:g.damage+(level-1)+(bonus.damage||0)+(['xiahoudun','guanyu','sunjian'].includes(id)?2:0),heal:undefined}]}))}
export function configureRoster(b,progress,archer){b.heroMode=true;prepareStageLayout(b);b.team=caoLineupForStage(b.level,progress.caoTeam);b.roster={...rosterFor(b.team,progress.heroGrowth),archer,...TROOPS};b.weapons=Object.fromEntries(SLOTS.slice(0,b.team.length).map((key,i)=>[key,progress.heroGrowth[b.team[i]].weapon]));b.participants=[];b.heroResources={};return b}
const ranksFor=(progress,id)=>{
 const peach=Object.keys(PEACH_GENERALS).indexOf(id),sun=Object.keys(SUN_GENERALS).indexOf(id);
 if(peach>=0)return [progress.weapons,SLOTS[peach]];
 if(sun>=0)return [progress.armyWeapons.sun,SLOTS[sun]];
 const cao=DEFAULT_TEAM.indexOf(id);
 return cao<0?[]:[progress.armyWeapons.cao,SLOTS[cao]];
};
export function weaponRank(progress,id){
 const [legacy,key]=ranksFor(progress,id);
 return PEACH_GENERALS[id]||SUN_GENERALS[id]?legacy[key]:progress.heroGrowth[id].weapon;
}
export function configureStoryRoster(b,progress,archer){
 const config=STORY_DEPLOYMENTS[b.level];
 const {team}=storyLineup(b.level,progress.storyTeams?.[b.level]);
 prepareStageLayout(b);
 Object.assign(b,{storyMode:true,storyArmy:factionFor(b.level)||'shu',heroMode:true,team,retreatSlots:config.retreatSlots,
  roster:{...rosterFor(team,progress.heroGrowth),archer,...TROOPS},
  weapons:Object.fromEntries(team.map((id,i)=>[SLOTS[i],weaponRank(progress,id)])),participants:[],heroResources:{}});
 return b;
}
export function awardExperience(progress,b){if(!b.heroMode||b.experienceAwarded)return [];b.experienceAwarded=true;if(!b.won&&b.time<10)return [];return (b.participants||[]).map(id=>{const hero=progress.heroGrowth[id],before=heroLevel(hero.xp),amount=Math.min(b.won?20:5,810-hero.xp);hero.xp+=amount;return {id,amount,before,level:heroLevel(hero.xp)}})}
export function buyHeroWeapon(progress,id,save){
 if(!Object.hasOwn(ALL_GENERALS,id))return '找不到武將';
 const h=progress.heroGrowth[id],rank=weaponRank(progress,id);
 if(rank>=3)return '已強化到最高級';
 const price=(rank+1)*60;
 if(progress.coins<price)return '軍資不足';
 const [legacy,key]=ranksFor(progress,id),oldRank=legacy?.[key],oldGrowth=h.weapon;
 progress.coins-=price;h.weapon=rank+1;
 if(legacy)legacy[key]=h.weapon;
 let ok=false;try{ok=save(progress)!==false}catch{}
 if(!ok){progress.coins+=price;h.weapon=oldGrowth;if(legacy)legacy[key]=oldRank;return '無法保存，這次未購買；軍資與強化未變動。'}
 return '';
}
export const TROOPS={
 shield:{name:'盾兵',short:'盾兵',cost:65,hp:200,damage:8,rate:1.5,range:.07,speed:.03,cooldown:4,description:'盾牆：耐打，替後排擋敵人。',weapon:'刀盾／近戰',asset:'./assets/yellow-turban-shield.png',troop:true},
 sword:{name:'刀兵',short:'刀兵',cost:45,hp:100,damage:19,rate:1.1,range:.08,speed:.05,cooldown:3,description:'近戰：便宜、出手快。',weapon:'刀／近戰',asset:'./assets/yellow-turban-raider.png',troop:true},
 ambush:{name:'伏兵',short:'伏兵',cost:75,hp:85,damage:14,rate:1.2,range:.09,speed:.05,cooldown:6,description:'伏擊：第一次普攻額外 +35 傷害。',weapon:'短刀／近戰',asset:'./assets/yellow-turban-raider.png',troop:true}
};
export function caoLineupForStage(level,team){
 return selectedTeam(team).slice(0,stageLaneCount(level));
}

for(const [row,g] of Object.values(TROOPS).entries()){g.asset=BLANK_PORTRAIT;g.atlas='./assets/factions/cao-troops.png';g.row=row}
