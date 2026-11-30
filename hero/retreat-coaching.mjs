import {thirdWaveStarted} from './field-missions.mjs?v=yuesui-wukou-taoxi-1';

export const retreatRoleTips={
 jiangwei:'讓同路追兵停步，替隊友爭取時間。',
 zhangyi:'幫同路隊友加盾，護住撤退的後隊。',
 liaohua:'把同路的敵方小兵推開，讓隊友先走。',
 dongjue:'幫同路傷兵回血，讓後隊撐到撤離。',
 wangping:'幫同路隊友加盾，護住撤離的隊伍。',
 dengzhi:'幫同路傷兵回血，照應後隊。',
 zhaoyun:'打向同路前方的追兵，替隊友開路。',
 xiahouba:'推開同路小兵，替隊友爭取時間。'
};

export const hasRetreatCoaching=level=>[82,97,98,106,118,119,122,128].includes(level);

export function retreatCoaching(b){
 if(!hasRetreatCoaching(b?.level)||b.over||b.paused||b.duel||b.introPending||b.mission?.done)return null;
 const living=b.allies.filter(u=>u.hp>0);
 const ready=(kind,hasTarget)=>living.find(unit=>{
  const general=b.roster[unit.key],skill=general?.skills?.[0],resource=b.heroResources[unit.heroId];
  return skill?.id===kind&&general.heroLevel>=skill.level&&resource?.mp>=skill.mp&&b.time>=(resource.ready[0]||0)&&hasTarget(unit);
 });
 const tip=(unit,text)=>({unit,text:text(b.roster[unit.key].name)});
 const healer=ready('heal',unit=>living.some(u=>u.lane===unit.lane&&u.x>.18&&u.hp<=u.maxHp*.55));
 if(healer)return tip(healer,name=>`同路有人受傷，${name}可以幫忙回血。`);
 if(!thirdWaveStarted(b))return null;
 const pursuers=b.enemies.filter(e=>e.hp>0&&(e.stunnedUntil||0)<=b.time);
 const reach=(b.peachMode||b.sunMode) ? .17 : .18;
 const close=(unit,enemy)=>enemy.lane===unit.lane&&enemy.x>=unit.x-.03&&enemy.x-unit.x<=reach;
 const shield=ready('shield',unit=>living.some(u=>u.lane===unit.lane&&u.x>.18&&!u.shield&&pursuers.some(e=>close(u,e))));
 if(shield)return tip(shield,name=>`追兵靠近，${name}可以幫同路隊友加盾。`);
 const pusher=ready('push',unit=>pursuers.some(e=>!e.boss&&close(unit,e)));
 if(pusher)return tip(pusher,name=>`追兵太近，${name}可以把小兵推開。`);
 const guard=ready('halt',unit=>pursuers.some(e=>close(unit,e)));
 if(guard)return tip(guard,name=>`追兵太近，${name}可以讓他們停一下。`);
 const attacker=ready('pierce',unit=>pursuers.some(e=>close(unit,e)));
 return attacker?tip(attacker,name=>`追兵太近，${name}可以打開一條退路。`):null;
}
