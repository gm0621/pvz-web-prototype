import {expressionPortrait} from './portrait-expressions.mjs?v=five-commanders-1';

const active=(id,name,text,mp,cooldown,level)=>({id,name,text,mp,cooldown,level});
const passive=(name,text,bonus,level)=>({name,text,bonus,level,type:'passive'});

function general(name,faction,role,weapon,{hp,damage,range,cost,rate=1.25,speed=.043,ranged=false},skills,passives,ultimate){
 return {name,short:name,faction,role,weapon,hp,damage,range,cost,rate,speed,ranged,cooldown:5,
  asset:expressionPortrait(name),portraitUnit:true,description:role+' · '+skills[0].text,
  skills:[...skills,{id:'master',level:7,mp:50,cooldown:24,type:'active',...ultimate}],passives};
}

export const STORY_GENERALS={
 huangzhong:general('黃忠','shu','遠距射手','長弓／遠程',{hp:185,damage:24,range:.32,cost:95,ranged:true},[
  active('volley','高地一箭','射中同路最近的敵人，造成 60 傷害。',20,8,1),
  active('rain','箭雨下山','同路射程內的敵人各受 45 傷害。',40,18,3)
 ],[passive('老將手快','普通攻擊間隔縮短 0.15 秒。',{rateReduction:.15},1),passive('力挽強弓','主動攻擊每個目標多受 12 傷害。',{skillDamage:12},5),passive('老當益壯','自己增加 30 生命上限。',{hp:30},10)],
 {name:'穿雲定軍箭',text:'射中同路最近的敵人，造成 115 傷害，讓他停步 2 秒。',effects:{damage:115,nearest:true,stun:2}}),
 fazheng:general('法正','shu','補糧看時機','佩劍／近戰',{hp:200,damage:18,range:.08,cost:80},[
  active('heal','整隊再上','同路友軍回復 35 生命。',20,8,1),
  active('supply','看準時機','補充 60 軍糧，全隊回復 15 生命。',40,18,3)
 ],[passive('算得剛好','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},1),passive('留足糧草','在場每 5 秒多補 4 軍糧。',{foodBonus:4},5),passive('互相照應','主動治療每人額外回復 10 生命。',{healBonus:10},10)],
 {name:'一鼓出陣',text:'補充 70 軍糧，全隊獲得 35 護盾，持續 6 秒。',effects:{food:70,shield:35,allies:'all'}}),
 zhugeliang:general('諸葛亮','shu','調度全隊','佩劍／近戰',{hp:210,damage:18,range:.08,cost:90},[
  active('shield','預備掩護','同路友軍獲得 35 護盾，持續 6 秒。',20,8,1),
  active('supply','各營領糧','補充 60 軍糧，全隊回復 15 生命。',40,18,3)
 ],[passive('預留軍糧','在場每 5 秒多補 4 軍糧。',{foodBonus:4},1),passive('軍令迅速','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},5),passive('護送得宜','主動護盾額外增加 10。',{shieldBonus:10},10)],
 {name:'四方接應',text:'全隊回復 35 生命並獲得 30 護盾，護盾持續 6 秒。',effects:{heal:35,shield:30,allies:'all'}}),
 jiangwei:general('姜維','shu','守關反擊','長槍／稍長',{hp:265,damage:25,range:.11,cost:98},[
  active('halt','擋在關口','同路近敵各受 15 傷害，停步 2 秒。',20,8,1),
  active('sweep','回槍反擊','同路近敵各受 65 傷害，停步 2 秒。',40,18,3)
 ],[passive('佔住高地','戰場每次受擊少 2 傷害。',{damageReduction:2},1),passive('越打越穩','主動攻擊每個目標多受 10 傷害。',{skillDamage:10},5),passive('守關不退','自己增加 35 生命上限。',{hp:35},10)],
 {name:'劍閣不退',text:'同路近敵各受 75 傷害並停步 3 秒，同路友軍獲得 40 護盾，持續 6 秒。',effects:{damage:75,stun:3,shield:40}}),
 xiahouba:general('夏侯霸','shu','推開追兵','長刀／近戰',{hp:268,damage:24,range:.1,cost:95},[
  active('push','回身擋敵','同路近敵各受 20 傷害，停步 1 秒，小兵被推退。',20,8,1),
  active('escape','掩護同伴','同路友軍獲得 45 護盾，持續 6 秒。',40,18,3)
 ],[passive('守住退路','戰場每次受擊少 2 傷害。',{damageReduction:2},1),passive('彼此照應','主動護盾額外增加 10。',{shieldBonus:10},5),passive('越戰越穩','自己增加 30 生命上限。',{hp:30},10)],
 {name:'回馬開路',text:'同路近敵各受 65 傷害，小兵被推退。同路友軍獲得 40 護盾，持續 6 秒。',effects:{damage:65,push:.1,shield:40}}),
 zhangyi:general('張翼','shu','同路護衛','刀盾／近戰',{hp:275,damage:21,range:.08,cost:92},[
  active('shield','架盾護隊','同路友軍獲得 35 護盾，持續 6 秒。',20,8,1),
  active('lock','封住山路','同路近敵停步 3 秒，同路友軍獲得 30 護盾。',40,18,3)
 ],[passive('守在前排','戰場每次受擊少 2 傷害。',{damageReduction:2},1),passive('大盾靠攏','主動護盾額外增加 10。',{shieldBonus:10},5),passive('多守一會','主動護盾延長 2 秒。',{shieldDuration:2},10)],
 {name:'山口盾牆',text:'同路友軍獲得 65 護盾，持續 6 秒。',effects:{shield:65}}),
 liaohua:general('廖化','shu','老將推敵','長刀／近戰',{hp:248,damage:24,range:.09,cost:90},[
  active('push','把敵人推開','同路近敵各受 20 傷害，停步 1 秒，小兵被推退。',20,8,1),
  active('sweep','護住後隊','同路近敵各受 65 傷害，停步 2 秒。',40,18,3)
 ],[passive('老將有力','普通攻擊額外增加 3 傷害。',{damage:3},1),passive('走久不累','在場每 5 秒自己回復 8 生命。',{selfRegen:8},5),passive('愈戰愈穩','戰場每次受擊少 3 傷害。',{damageReduction:3},10)],
 {name:'老將開路',text:'同路近敵各受 75 傷害，小兵被推退。',effects:{damage:75,push:.12}}),
 dongjue:general('董厥','shu','整隊救援','佩劍／近戰',{hp:210,damage:19,range:.08,cost:85},[
  active('heal','照看傷兵','同路友軍回復 35 生命。',20,8,1),
  active('rally','叫大家歸隊','全隊回復 35 生命。',40,18,3)
 ],[passive('冷靜整隊','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},1),passive('互相扶持','主動治療每人額外回復 10 生命。',{healBonus:10},5),passive('備用盾牌','受治療者另獲 15 護盾。',{healShield:15},10)],
 {name:'援隊到齊',text:'全隊回復 45 生命並補充 40 軍糧。',effects:{heal:45,food:40,allies:'all'}}),
 lukang:general('陸抗','sun','布陣護全隊','佩劍／稍長',{hp:255,damage:22,range:.10,cost:92},[
  active('shield','圍線加盾','同路友軍獲得 35 護盾，持續 6 秒。',20,8,1),
  active('fort','各路一起守','全隊獲得 45 護盾，持續 6 秒。',40,18,3)
 ],[passive('先把陣站穩','主動護盾額外增加 5。',{shieldBonus:5},1),passive('留有後手','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},5),passive('圍線更久','主動護盾延長 2 秒。',{shieldDuration:2},10)],
 {name:'西陵固陣',text:'同路近敵各受 55 傷害並停步 2 秒，全隊獲得 55 護盾，持續 6 秒。',effects:{damage:55,stun:2,shield:55,allies:'all'}}),
 zuoyi:general('左奕','sun','近戰開路','長刀／近戰',{hp:240,damage:25,range:.10,cost:88},[
  active('pierce','先斬一步','同路前方近敵各受 45 傷害。',20,8,1),
  active('sweep','掃開敵隊','同路近敵各受 65 傷害，停步 2 秒。',40,18,3)
 ],[passive('先鋒快刀','普通攻擊額外增加 2 傷害。',{damage:2},1),passive('揮刀有力','主動攻擊每個目標多受 10 傷害。',{skillDamage:10},5),passive('趁勢再上','主動技能冷卻縮短 2 秒。',{cooldownReduction:2},10)],
 {name:'前鋒破線',text:'同路近敵各受 85 傷害，小兵被推退。',effects:{damage:85,push:.1}}),
 wuyan:general('吾彥','sun','擋敵護友','刀盾／近戰',{hp:280,damage:21,range:.08,cost:90},[
  active('push','盾牌推敵','同路近敵各受 20 傷害，停步 1 秒，小兵被推退。',20,8,1),
  active('lock','就站這裡','同路近敵停步 3 秒，同路友軍獲得 30 護盾。',40,18,3)
 ],[passive('扛得住','戰場每次受擊少 2 傷害。',{damageReduction:2},1),passive('穩住盾面','主動護盾額外增加 10。',{shieldBonus:10},5),passive('硬挺到底','自己增加 35 生命上限。',{hp:35},10)],
 {name:'一步也不讓',text:'同路近敵各受 45 傷害並停步 3 秒，同路友軍獲得 50 護盾，持續 6 秒。',effects:{damage:45,stun:3,shield:50}}),
 zhuwan:general('朱琬','sun','遠射牽制','弓箭／遠程',{hp:185,damage:20,range:.29,cost:85,ranged:true},[
  active('halt','箭停追兵','同路射程內的敵人各受 15 傷害，停步 2 秒。',20,8,1),
  active('rain','沿線放箭','同路射程內的敵人各受 45 傷害。',40,18,3)
 ],[passive('弓弦熟手','普通攻擊間隔縮短 0.15 秒。',{rateReduction:.15},1),passive('熟悉水路','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},5),passive('看清再射','主動攻擊每個目標多受 12 傷害。',{skillDamage:12},10)],
 {name:'長江連矢',text:'同路射程內的敵人各受 75 傷害並停步 2 秒。',effects:{damage:75,stun:2}}),
 xuhuang:general('徐晃','cao','突破包圍','長斧／稍長',{hp:260,damage:26,range:.11,cost:100},[
  active('pierce','劈開缺口','同路前方近敵各受 45 傷害。',20,8,1),
  active('sweep','大斧解圍','同路前方近敵各受 65 傷害，暈眩 2 秒。',40,18,3)
 ],[passive('整隊開路','普通攻擊額外增加 2 傷害。',{damage:2},1),passive('斧刃先行','主動攻擊技每個目標多受 10 傷害。',{skillDamage:10},5),passive('沉著推進','戰場每次受擊少 3 傷害。',{damageReduction:3},10)],
 {name:'長斧開圍',text:'同路近敵各受 80 傷害，推退小兵；自己獲得 35 護盾。',effects:{damage:80,push:.08,shield:35,allies:'self'}}),
 weiyan:general('魏延','shu','先鋒衝陣','長刀／近戰',{hp:240,damage:29,range:.09,cost:100,speed:.052},[
  active('push','先鋒開道','同路近敵各受 20 傷害並暈眩 1 秒；小兵被推退。',20,8,1),
  active('sweep','刀鋒破隊','同路前方近敵各受 65 傷害，暈眩 2 秒。',40,18,3)
 ],[passive('敢當先鋒','普通攻擊額外增加 4 傷害。',{damage:4},1),passive('先鋒敢戰','自己增加 25 生命上限。',{hp:25},5),passive('趁勢追擊','主動攻擊技每個目標多受 12 傷害。',{skillDamage:12},10)],
 {name:'先鋒破陣',text:'同路近敵各受 90 傷害，並推退小兵。',effects:{damage:90,push:.1}}),
 dianwei:general('典韋','cao','斷後護衛','雙戟／近戰',{hp:305,damage:25,range:.09,cost:110,rate:1.35},[
  active('push','雙戟拒兵','同路近敵各受 20 傷害並暈眩 1 秒；小兵被推退。',20,8,1),
  active('escape','護住退路','同路友軍獲得 45 護盾，持續 6 秒。',40,18,3)
 ],[passive('貼身護衛','戰場每次受擊少 2 傷害。',{damageReduction:2},1),passive('持戟不退','自己普攻加 4。',{damage:4},5),passive('力守營門','自己增加 30 生命上限。',{hp:30},10)],
 {name:'雙戟斷後',text:'同路近敵各受 55 傷害，推退小兵；同路友軍獲得 55 護盾，持續 6 秒。',effects:{damage:55,push:.09,shield:55}}),
 zhaoyun:general('趙雲','shu','救援突圍','長槍／稍長',{hp:245,damage:26,range:.12,cost:95,speed:.052},[
  active('pierce','子龍開路','穿擊同路前方近敵，各受 45 傷害。',20,8,1),
  active('rally','回身救援','全隊回復 35 生命。',40,18,3)
 ],[passive('疾行接應','自己的普攻間隔縮短 0.1 秒。',{rateReduction:.1},1),passive('護送有方','主動治療每人額外回復 10 生命。',{healBonus:10},5),passive('從容收兵','主動治療另給 15 護盾，持續 6 秒。',{healShield:15},10)],
 {name:'白馬護陣',text:'同路近敵各受 70 傷害，暈眩 2 秒；全隊回復 25 生命。',effects:{damage:70,stun:2,heal:25,allies:'all'}}),
 dengzhi:general('鄧芝','shu','接應補給','佩劍／近戰',{hp:205,damage:19,range:.08,cost:85},[
  active('heal','接應傷兵','同路友軍回復 35 生命。',20,8,1),
  active('supply','調糧應援','補充 60 軍糧，全隊回復 15 生命。',40,18,3)
 ],[passive('迅速聯絡','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},1),passive('妥善照料','主動治療額外回復 10 生命。',{healBonus:10},5),passive('有備而來','自己增加 30 生命上限。',{hp:30},10)],
 {name:'整隊回營',text:'全隊回復 40 生命，另補充 60 軍糧。',effects:{heal:40,food:60,allies:'all'}}),
 wangping:general('王平','shu','守線掩護','刀盾／近戰',{hp:285,damage:21,range:.08,cost:100,rate:1.37},[
  active('shield','收攏散兵','同路友軍獲得 35 護盾，持續 6 秒。',20,8,1),
  active('lock','穩陣擋追兵','同路近敵停步 3 秒；同路友軍獲得 30 護盾。',40,18,3)
 ],[passive('沉著守線','戰場每次受擊少 2 傷害。',{damageReduction:2},1),passive('盾陣相扶','主動護盾額外增加 10。',{shieldBonus:10},5),passive('守到最後','自己增加 35 生命上限。',{hp:35},10)],
 {name:'全隊靠攏',text:'全隊獲得 60 護盾，持續 6 秒。',effects:{shield:60,allies:'all'}}),
 chenshi:general('陳式','shu','山路突擊','長刀／近戰',{hp:226,damage:26,range:.1,cost:95},[
  active('pierce','搶先開路','同路前方近敵各受 45 傷害。',20,8,1),
  active('sweep','斬開隘路','同路前方近敵各受 65 傷害，暈眩 2 秒。',40,18,3)
 ],[passive('山道先鋒','普通攻擊額外增加 2 傷害。',{damage:2},1),passive('先登一擊','主動攻擊技每個目標多受 10 傷害。',{skillDamage:10},5),passive('奔走山路','主動技能冷卻縮短 2 秒。',{cooldownReduction:2},10)],
 {name:'翻山破陣',text:'同路近敵各受 85 傷害，暈眩 2 秒。',effects:{damage:85,stun:2}}),
 zhouyu:general('周瑜','sun','水軍指揮','佩劍／近戰',{hp:220,damage:22,range:.09,cost:90},[
  active('halt','旗令截船','同路近敵各受 15 傷害，停步 2 秒。',20,8,1),
  active('fort','護航令','全隊獲得 45 護盾，持續 6 秒。',40,18,3)
 ],[passive('軍令分明','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},1),passive('護航經驗','主動護盾額外增加 10。',{shieldBonus:10},5),passive('指揮有度','主動護盾延長 2 秒。',{shieldDuration:2},10)],
 {name:'江上合陣',text:'同路近敵各受 65 傷害；全隊獲得 45 護盾，持續 6 秒。',effects:{damage:65,shield:45,allies:'all'}}),
 lusu:general('魯肅','sun','盟軍補給','佩劍／近戰',{hp:205,damage:18,range:.08,cost:85},[
  active('heal','照應同路','同路友軍回復 35 生命。',20,8,1),
  active('supply','聯軍補給','補充 60 軍糧，全隊回復 15 生命。',40,18,3)
 ],[passive('懂得分配','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},1),passive('遠近相扶','主動治療每人額外回復 10 生命。',{healBonus:10},5),passive('同舟共濟','受治療者另獲 15 護盾。',{healShield:15},10)],
 {name:'兩岸同心',text:'全隊回復 35 生命，另補充 70 軍糧。',effects:{heal:35,food:70,allies:'all'}}),
 lvmeng:general('呂蒙','sun','旗令控場','長槍／稍長',{hp:230,damage:23,range:.11,cost:95},[
  active('halt','截住敵隊','同路近敵各受 15 傷害，停步 2 秒。',20,8,1),
  active('lock','封住航線','同路近敵停步 3 秒；同路友軍獲得 30 護盾。',40,18,3)
 ],[passive('觀察戰況','主動技能冷卻縮短 1 秒。',{cooldownReduction:1},1),passive('熟習水陣','主動護盾額外增加 10。',{shieldBonus:10},5),passive('水陣成竹','主動護盾延長 2 秒。',{shieldDuration:2},10)],
 {name:'江面封陣',text:'同路近敵各受 40 傷害，停步 4 秒；同路友軍獲得 50 護盾，持續 6 秒。',effects:{damage:40,stun:4,shield:50}})
};

export const STORY_DEPLOYMENTS={
 31:{required:['caocao','dianwei'],choices:['caohong','xiahoudun','caoren','xiahouyuan','yujin','xuhuang'],sizes:[3,4],defaultSize:3,retreatSlots:['liubei','zhangfei'],
  briefing:'曹操領隊、典韋留守退路。再選護衛照應曹操，撤離時曹操、你選的第一位護衛和在場友軍都要回到左側。'},
 57:{required:['zhouyu'],choices:['chengpu','huanggai','lusu','lvmeng'],sizes:[3,4],defaultSize:4,
  briefing:'周瑜帶隊護船。封航時可換路，主船抵達南岸後，再清退剩下的曹軍巡船。'},
 75:{required:['huangzhong'],choices:['fazheng','liubei','zhaoyun','weiyan'],sizes:[3],defaultSize:3,
  briefing:'黃忠帶隊搶高地。看到夏侯淵的紅色預警，就把那一路的友軍移開。最後清完敵軍。'},
 80:{required:['xuhuang'],choices:['caoren','caohong','caocao','xiahoudun'],sizes:[3,4,5],defaultSize:4,
  briefing:'徐晃帶隊解圍。外圍營地、城門圍陣可以任選一處先攻。守穩兩處，再清完敵軍。'},
 97:{required:['wangping'],choices:['weiyan','chenshi','zhugeliang','dengzhi'],sizes:[3,4],defaultSize:3,retreatSlots:['liubei'],
  briefing:'王平收攏散兵。第三波追兵來了才能按「全軍撤離」。王平和所有在場友軍都要回到左側。'},
 98:{required:['zhaoyun','dengzhi'],choices:['wangping','chenshi','weiyan'],sizes:[3,4],defaultSize:3,retreatSlots:['liubei','guanyu'],
  briefing:'趙雲和鄧芝帶隊。第三波到了才能下令撤離，再帶兩人和所有在場友軍回到左側。'},
 111:{required:['wangping'],choices:['zhangyi','liaohua','dongjue'],sizes:[3,4],defaultSize:3,
  briefing:'王平帶隊守興勢。哪一路亮起，就派友軍去守。擋過三波，清完剩下的敵軍。'},
 118:{required:['jiangwei'],choices:['xiahouba','zhangyi','liaohua','dongjue'],sizes:[3],defaultSize:3,
  briefing:'姜維帶隊退往鍾題。第三波追兵到了才能按「全軍撤離」。至少保住一隊，讓所有仍在場的友軍退回左側。'},
 119:{required:['jiangwei'],choices:['zhangyi','liaohua','dongjue'],sizes:[3,4],defaultSize:3,
  briefing:'姜維帶隊從段谷撤兵。第三波追兵到了才能按「全軍撤離」。至少保住一隊，讓所有仍在場的友軍回到左側。'},
 122:{required:['jiangwei'],choices:['liaohua','zhangyi','dongjue'],sizes:[3,4],defaultSize:3,
  briefing:'姜維帶隊從沓中退向陰平。第三波追兵到了才能按「全軍撤離」。至少保住一隊，讓所有仍在場的友軍回到左側。'},
 124:{required:['jiangwei'],choices:['zhangyi','liaohua','dongjue'],sizes:[3,4],defaultSize:3,
  briefing:'姜維帶隊守劍閣。哪一路亮起就派兵去守，擋過三波後清完敵軍。'},
 138:{required:['lukang'],choices:['zuoyi','wuyan','zhuwan'],sizes:[3,4],defaultSize:3,
  briefing:'陸抗帶隊守住圍線。哪一路亮起就派兵去守，擋過三波後清完敵軍。'}
};

export function storyLineup(level,saved){
 const config=STORY_DEPLOYMENTS[level];
 const {required,choices,sizes,defaultSize}=config;
 const count=sizes.includes(saved?.count)?saved.count:defaultSize;
 const optional=Array.isArray(saved?.team)?saved.team.filter(id=>choices.includes(id)):[];
 const team=[...required,...new Set([...optional,...choices])].slice(0,count);
 return {count,team};
}

export function storyLineups(raw){
 return Object.fromEntries(Object.keys(STORY_DEPLOYMENTS).filter(level=>raw?.[level]).map(level=>[level,storyLineup(level,raw[level])]));
}
