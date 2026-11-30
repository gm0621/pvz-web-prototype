import {stageLaneCount} from './battle-layout.mjs?v=fixed-fronts-1';
import {STORY_DEPLOYMENTS,storyLineup} from './story-rosters.mjs?v=teamwork-tips-1';
import {previewSkill,skillButtons} from './skill-preview.mjs?v=teamwork-tips-1';
import {retreatRoleTips} from './retreat-coaching.mjs?v=retreat-coaching-2';
import {campGrowthCard} from './camp-growth.mjs?v=teamwork-tips-1';
import {learnedPassives,passiveName} from './passive-feedback.mjs?v=five-commanders-1';
import {GENERALS,ALL_GENERALS,DEFAULT_TEAM,SLOTS,heroLevel,growthHint,growthBonuses,nextLesson,activeText,caoLineupForStage,buyHeroWeapon,weaponRank} from './roster.mjs?v=teamwork-tips-1';
import {paintPortrait} from './factions.mjs?v=teamwork-tips-1';
import {HISTORICAL_STAGES} from './history-stages.mjs?v=duangu-tazhong-1';
import {restorationSites} from './history-missions.mjs?v=teamwork-tips-1';
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
export function skillSummary(g,level){const bonus=growthBonuses(g,level);return [...g.skills.map(s=>({...s,type:'active'})),...g.passives].sort((a,b)=>a.level-b.level).map(s=>`${level<s.level?'🔒 Lv.'+s.level:s.type==='active'?'主動':'被動'}｜${s.name}：${s.type==='active'?activeText(g,s,level):s.text}${s.type==='active'?`（${s.mp} MP／${Math.max(1,s.cooldown-(bonus.cooldownReduction||0))} 秒）`:''}`).join('\n')}

function deploymentTip(level){
 const stage=HISTORICAL_STAGES[level-17];
 if(['naval','siege','outposts','pass-defense','fire-raid'].includes(stage?.mission))return stage.bossTip;
 if(stage?.mission==='dispatch')return '派友軍接應三隊使者。可在任務面板選擇有友軍的路線。';
 if(stage?.supplyStops)return stage.bossTip;
 if(stage?.mission==='supply')return '各路都要有友軍接應。備車完成後按「發送糧車」，共送三批。';
 if(stage?.mission==='restoration')return `派友軍照應對應路線，完成${restorationSites(level).join('、')}整備。`;
 if(stage?.gateHold||stage?.fireRoutes)return stage.bossTip+(stage.retreatKeys?'':' 出戰名單的第一位與第三位武將都要撤回。');
 if(stage?.mission==='withdraw'||stage?.mission==='decoy'){
  if(stage.retreatKeys){
   const required=stage.retreatKeys.map(key=>`第 ${SLOTS.indexOf(key)+1} 位武將`).join('、');
   return `撤軍時，${required?required+'及':''}所有在場友軍都必須回到左側。`;
  }
  return '撤軍時，第一位為領隊、第三位為護衛，兩人與所有在場友軍都必須平安撤回。';
 }
 return '';
}

export function openDeployment({level,progress,save,onStart,onCancel}){
 let dialog=document.getElementById('deployment');if(!dialog){dialog=el('dialog');dialog.id='deployment';dialog.className='deployment';document.body.append(dialog)}
 const config=STORY_DEPLOYMENTS[level];
 const generals=config?[...config.required,...config.choices]:Object.keys(GENERALS);
 const defaults=config?storyLineup(level,progress.storyTeams[level]):null;
 const lanes=stageLaneCount(level);
 let team=defaults?.team??caoLineupForStage(level,progress.caoTeam);
 let count=team.length;
 const required=new Set(config?.required);
 dialog.replaceChildren();
 const title=el('h2','點將出征');
 const intro=el('p','點「看一招」看武將怎麼出手。'+(config?'劇情主將會固定在隊伍裡。其他人選是遊戲搭配。':''));
 const status=el('p'),grid=el('div');grid.className='roster-grid';
 const error=el('p');error.setAttribute('role','status');
 const go=el('button','出發 →');go.id='deploymentStart';go.className='gold-button';
 const cancel=el('button','返回上頁');cancel.className='quiet-button';
 const cancelDeployment=()=>{dialog.close();onCancel?.()};
 cancel.onclick=cancelDeployment;
 dialog.oncancel=event=>{event.preventDefault();cancelDeployment()};
 function select(labelText,options,value,text,change){
  const label=el('label',labelText+' '),input=el('select');
  input.setAttribute('aria-label',labelText);
  for(const option of options){const node=el('option',text(option));node.value=option;input.append(node)}
  input.value=value;
  input.onchange=()=>{change(Number(input.value));render()};
  label.append(input);return label;
 }
 const sizes=config?.sizes??Array.from({length:lanes-2},(_,i)=>i+3);
 const sizeLabel=sizes.length>1?select('武將名額',sizes,count,n=>`${n} 位武將`,n=>{count=n;team=team.slice(0,count)}):null;
 const cards=generals.map(id=>{
  const g=ALL_GENERALS[id],card=el('article'),img=el('img');
  paintPortrait(img,g);img.alt=g.name;
  const h=progress.heroGrowth[id],lv=heroLevel(h.xp);
  const name=el('h3',`${g.name} · ${g.role}`);
  const stats=el('p',`Lv.${lv} · 經驗 ${h.xp} · 兵器 ${weaponRank(progress,id)}/3 · MP 60 · ${growthHint(g,h.xp)}`);
  const skills=el('details');skills.className='deployment-skill-picker';
  skills.append(el('summary','全部技能 ▸'),skillButtons(id,g,lv));
  const button=el('button');button.dataset.choose=id;
  button.onclick=()=>{team=team.includes(id)?team.filter(x=>x!==id):[...team,id];render()};
  const demo=el('button','看一招 ▸');
  demo.type='button';demo.className='quiet-button deployment-demo';
  demo.setAttribute('aria-label',`看${g.name}出招`);
  demo.onclick=()=>previewSkill(id,g.skills[0],false,lv,demo);
  card.append(img,name);
  if(retreatRoleTips[id])card.append(el('p',retreatRoleTips[id]));
  card.append(demo,stats,skills,button);grid.append(card);
  return {id,button};
 });
 function render(){
  status.textContent=`已選 ${team.length} / ${count} 位：`+team.map(id=>ALL_GENERALS[id].name).join('、');
  go.disabled=team.length!==count;
  for(const {id,button} of cards){
   const selected=team.includes(id),fixed=required.has(id);
   button.textContent=fixed?'劇情出戰':selected?'已選 ✓':'選擇';
   button.disabled=fixed||(!selected&&team.length>=count);
   button.setAttribute('aria-pressed',String(selected));
  }
 }
 go.onclick=()=>{
  if(team.length!==count)return;
  const old=config?progress.storyTeams[level]:progress.caoTeam;
  if(config)progress.storyTeams[level]={team:[...team],count};
  else{
   const storedReserves=count===lanes?old.filter(id=>!team.includes(id)).slice(0,Math.max(0,old.length-lanes)):[];
   progress.caoTeam=[...team,...storedReserves];
  }
  if(!save()){
   if(config){if(old)progress.storyTeams[level]=old;else delete progress.storyTeams[level]}
   else progress.caoTeam=old;
   error.textContent='無法保存選將，請重試；原隊伍未變動。';return;
  }
  dialog.close();onStart();
 };
 const layout=el('p',`本關戰線：${lanes} 路`);layout.className='deployment-layout';
 dialog.append(title,intro,layout);
 if(sizeLabel)dialog.append(sizeLabel);
 const tip=config?.briefing??deploymentTip(level);
 if(tip)dialog.append(el('p',tip));
 dialog.append(status,grid,error,go,cancel);
 render();dialog.showModal();dialog.scrollTop=0;
}
export function renderHeroCamp({progress,save,shop,refresh,ids=Object.keys(GENERALS),storyMode=false}){
 const root=document.getElementById('campHeroes');
 root.replaceChildren(...ids.map(id=>{
  const g=ALL_GENERALS[id],h=progress.heroGrowth[id];
  return campGrowthCard(id,g,h.xp,weaponRank(progress,id),skillSummary(g,heroLevel(h.xp)));
 }));
 if(shop!=='weapons')return;
 document.getElementById('shopGoods').replaceChildren(...ids.map(id=>{
  const g=ALL_GENERALS[id],card=el('article'),rank=weaponRank(progress,id);
  const button=el('button',rank===3?'已滿':`購買 · ${(rank+1)*60} 軍資`);
  button.className='gold-button';button.dataset.buyHero=id;
  if(!storyMode&&DEFAULT_TEAM.includes(id))button.dataset.buy=SLOTS[DEFAULT_TEAM.indexOf(id)];
  button.disabled=rank===3||progress.coins<(rank+1)*60;
  button.onclick=()=>{const message=buyHeroWeapon(progress,id,save);document.getElementById('campMessage').textContent=message||g.name+'兵器已強化並裝備！';refresh()};
  card.append(el('h4',g.name+'・兵器整備'),el('p','每級提升這位武將的普通攻擊，技能傷害照原值計算。'),el('small',`已強化 ${rank} / 3`),button);
  return card;
 }));
}
export function mountActiveSkills({getBattle,cast,refresh,getSelected}){
 const root=el('section');root.id='activeSkills';root.setAttribute('aria-label','目前武將技能');document.getElementById('cards').before(root);
 let signature='';
 return ()=>{
  const b=getBattle(),u=getSelected?.(),g=u?.heroId&&b?.roster[u.key];
  root.hidden=!g;if(!g){signature='';return}
  const sig=u.id+':'+g.heroLevel;
  if(sig!==signature){signature=sig;root.replaceChildren();const card=el('article');card.dataset.skillHero=u.heroId;
   card.append(el('strong'),el('small'));
   g.skills.forEach((s,index)=>{const button=el('button');button.dataset.skill=index;button.title=activeText(g,s,g.heroLevel);button.onclick=()=>{cast(getBattle(),u.key,index);refresh()};card.append(button)});root.append(card);
  }
  const card=root.firstElementChild,r=b.heroResources[u.heroId];
  card.querySelector('strong').textContent=g.name+' · Lv.'+g.heroLevel;
  card.querySelector('small').textContent='MP '+Math.floor(r.mp)+'/60';
  for(const button of card.querySelectorAll('[data-skill]')){const n=Number(button.dataset.skill),s=g.skills[n],locked=g.heroLevel<s.level,cool=Math.max(0,Math.ceil((r.ready[n]||0)-b.time));
   button.hidden=locked;button.disabled=b.paused||b.over||!!b.duel||!!b.introPending||cool>0||r.mp<s.mp;
   button.textContent=s.name+' '+(cool?cool+'秒':s.mp+' MP');button.setAttribute('aria-label',`${['Q','W','E'][n]}：${button.textContent}。${activeText(g,s,g.heroLevel)}`);
  }
 }
}
