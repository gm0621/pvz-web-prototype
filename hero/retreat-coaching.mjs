import {thirdWaveStarted} from './field-missions.mjs?v=yuesui-wukou-taoxi-1';

export const retreatRoleTips={
 jiangwei:'讓同路追兵停步，替隊友爭取時間。',
 zhangyi:'幫同路隊友加盾，護住撤退的後隊。',
 liaohua:'把同路的敵方小兵推開，讓隊友先走。',
 dongjue:'幫同路傷兵回血，讓後隊撐到撤離。'
};

export const hasRetreatCoaching=level=>level===119||level===122;

export function retreatCoaching(b){
 if(!hasRetreatCoaching(b?.level)||b.over||b.paused||b.duel||b.introPending||b.mission?.done)return null;
 const living=b.allies.filter(u=>u.hp>0);
 const ready=id=>{
  const ally=living.find(u=>u.heroId===id),resource=b.heroResources[id];
  return ally&&resource?.mp>=b.roster[ally.key].skills[0].mp&&b.time>=(resource.ready[0]||0)?ally:null;
 };
 const healer=ready('dongjue');
 if(healer&&living.some(u=>u.lane===healer.lane&&u.x>.18&&u.hp<=u.maxHp*.55))return {unit:healer,text:'同路有人受傷，董厥可以幫忙回血。'};
 if(!thirdWaveStarted(b))return null;
 const pursuers=b.enemies.filter(e=>e.hp>0&&(e.stunnedUntil||0)<=b.time);
 const close=(u,e)=>e.lane===u.lane&&e.x>=u.x-.03&&e.x-u.x<=.18;
 const shield=ready('zhangyi');
 if(shield&&living.some(u=>u!==shield&&u.lane===shield.lane&&u.x>.18&&!u.shield&&pursuers.some(e=>close(u,e))))return {unit:shield,text:'追兵靠近後隊，張翼可以幫大家加盾。'};
 const veteran=ready('liaohua');
 if(veteran&&pursuers.some(e=>!e.boss&&close(veteran,e)))return {unit:veteran,text:'追兵太近，廖化可以把小兵推開。'};
 const leader=ready('jiangwei');
 if(leader&&pursuers.some(e=>close(leader,e)))return {unit:leader,text:'追兵太近，姜維可以讓他們停一下。'};
 return null;
}
