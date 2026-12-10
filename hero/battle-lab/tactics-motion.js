'use strict';

const tacticsMotion = (() => {
 const layer = document.getElementById('tactics-motion');
 const minimal = matchMedia('(prefers-reduced-motion: reduce)');
 const skip = () => minimal.matches || typeof layer.animate!=='function';
 const blueArmy = '../assets/factions/cao.png';
 const raiders = '../assets/attacks/yellow-turban-troops.png';
 const sheets = {
  cao:{src:blueArmy,row:0,rows:3,frames:[0,1,2],faces:1},
  dun:{src:blueArmy,row:1,rows:3,frames:[0,1,2],faces:1},
  caohong:{src:blueArmy,row:2,rows:3,frames:[0,1,2],faces:1},
  yuan:{src:'../assets/factions/archer-identity.png',row:0,rows:3,frames:[0,1,2],faces:1},
  'guard-bow':{src:'../assets/factions/archer-identity.png',row:2,rows:3,frames:[0,1,2],faces:1},
  liubei:{src:'../assets/attacks/liubei.png',row:0,rows:2,frames:[0,1,2],faces:1},
  guanyu:{src:'../assets/attacks/guanyu.png',row:0,rows:2,frames:[0,1,2],faces:1},
  zhangfei:{src:'../assets/attacks/zhangfei.png',row:0,rows:2,frames:[0,1,2],faces:1},
  leilie:{src:'../assets/attacks/lei-lie.png',row:0,rows:1,frames:[0,1,2],faces:1},
  sunjian:{src:'../assets/factions/sun.png',row:0,rows:3,frames:[0,1,2],faces:1},
  chengpu:{src:'../assets/factions/sun.png',row:1,rows:3,frames:[0,1,2],faces:1},
  huanggai:{src:'../assets/factions/sun.png',row:2,rows:3,frames:[0,1,2],faces:1},
  xurong:{src:'../assets/factions/dong.png',row:0,rows:3,frames:[0,1,2],faces:1},
  'dong-guard':{src:'../assets/factions/dong.png',row:2,rows:3,frames:[0,1,2],faces:1},
  jiaolu:{src:'../assets/attacks/jiao-lu.png',row:0,rows:1,frames:[0,1,2],faces:1},
  huaxiong:{src:'../assets/factions/dong.png',row:1,rows:3,frames:[0,1,2],faces:1},
  zhangjiao:{src:'../assets/attacks/zhang-jiao.png',row:0,rows:1,frames:[0,1,2],faces:1},
  zhangbao:{src:'../assets/attacks/zhang-bao.png',row:0,rows:1,frames:[0,1,2],faces:1},
  zhangliang:{src:'../assets/attacks/zhang-liang.png',row:0,rows:1,frames:[0,1,2],faces:1},
  zumao:{src:raiders,row:0,rows:2,frames:[2,0,1],faces:-1},
  raider:{src:raiders,row:0,rows:2,frames:[2,0,1],faces:-1},
  shield:{src:raiders,row:1,rows:2,frames:[2,0,1],faces:-1},
  boss:{src:'../assets/attacks/shi-kui.png',row:0,rows:1,frames:[0,1,2],faces:1}
 };
 const artwork = unit => sheets[unit.artwork || unit.skill || (unit.boss?'boss':unit.reach===1?'raider':'')];
 function sprite(unit){
  if(unit.boat)return `<span class="token river-boat" data-side="${unit.side}" style="--facing:${unit.facing}" aria-hidden="true"><i></i></span>`;
  const sheet=artwork(unit), flip=unit.facing/(sheet?.faces??1);
  return sheet?`<span class="token battle-sprite${unit.skill==='zumao'?' decoy-warrior':''}" style="--facing:${flip};--sheet:url('${sheet.src}');--sheet-rows:${sheet.rows*100}%;--sprite-row:${sheet.rows===1?0:sheet.row*100/(sheet.rows-1)}%;--sprite-col:${sheet.frames[0]*50}%"></span>`:
   `<img class="token" src="${unit.art}" style="--facing:${flip}" alt="">`;
 }
 function poseSprite(figure,unit,frame,facing){
  const sheet=artwork(unit);
  if(sheet)figure.style.setProperty('--sprite-col',`${sheet.frames[frame]*50}%`);
  figure.style.setProperty('--facing',String(facing/(sheet?.faces??1)));
 }
 function pose(actor,unit,frame,facing){
  poseSprite(actor.firstElementChild,unit,frame,facing);
 }
 function point(cell){
  const board=layer.getBoundingClientRect(), tile=cell.getBoundingClientRect();
  return {x:tile.left-board.left+tile.width/2,y:tile.top-board.top+tile.height/2,size:Math.min(tile.width,tile.height)};
 }
 function locate(element,{x,y,size}){
  element.style.left=`${x}px`;
  element.style.top=`${y}px`;
  element.style.setProperty('--tile',`${size}px`);
 }
 function actor(unit,cell){
  const figure=document.createElement('span');
  figure.className='motion-actor';
  figure.innerHTML=sprite(unit);
  locate(figure,point(cell));
  layer.append(figure);
  cell.classList.add('motion-source');
  return figure;
 }
 function removeActor(figure,cell){
  if(!figure.isConnected)return;
  figure.remove();
  cell.classList.remove('motion-source');
 }
 const offset = (x=0,y=0) => `translate(${x}px,${y}px)`;
 const wait = (node,frames,duration,easing='linear') =>
  node.animate(frames,{duration,easing}).finished.catch(()=>{});
 function effect(type,at,label=''){
  const node=document.createElement('span');
  node.className=`motion-effect motion-${type}`;
  node.textContent=label;
  locate(node,at);
  layer.append(node);
  return node;
 }

 async function move(unit,source,steps){
  if(skip())return;
  const figure=actor(unit,source);
  try{
   let current=point(source), facing=unit.facing;
   for(const cell of steps){
    if(!figure.isConnected)return;
    const next=point(cell), x=next.x-current.x, y=next.y-current.y;
    if(x)facing=Math.sign(x);
    pose(figure,unit,0,facing);
    await wait(figure,[
     {transform:offset()},
     {transform:offset(x*.28,y*.28-4)},
     {transform:offset(x*.53,y*.53-1)},
     {transform:offset(x*.79,y*.79-4)},
     {transform:offset(x,y)}
    ],120);
    locate(figure,next);
    current=next;
   }
  }finally{removeActor(figure,source)}
 }

 async function strike(unit,source,target,{ranged,skill,counter,support},hit){
  if(skip()){hit();return}
  const figure=actor(unit,source), from=point(source), to=point(target);
  figure.dataset.cue=support?'cover':counter?'counter':ranged?'bow':'melee';
  const x=to.x-from.x, y=to.y-from.y;
  const facing=Math.sign(x)||unit.facing;
  const direction=Math.atan2(y,x);
  const rotation=`rotate(${direction}rad)`;
  const retreat=offset(-Math.cos(direction)*from.size*.12,-Math.sin(direction)*from.size*.12);
  const lunge=ranged?offset():offset(x*.48,y*.48);
  try{
   pose(figure,unit,1,facing);
   await wait(figure,[{transform:offset()},{transform:retreat}],125,'ease-out');
   if(!figure.isConnected)return;
   pose(figure,unit,2,facing);
   if(ranged){
    const arrow=effect(support?'cover-arrow':skill?'skill-arrow':'arrow',from);
    try{
     await wait(arrow,[
      {transform:`${offset()} ${rotation}`},
      {transform:`${offset(x,y)} ${rotation}`}
     ],Math.min(270,100+Math.hypot(x,y)*.7),'ease-in');
    }finally{arrow.remove()}
   }else{
    await wait(figure,[{transform:retreat},{transform:lunge}],90,'ease-in');
   }
   if(!figure.isConnected)return;
   const damage=hit();
   const flash=effect(ranged?'impact':skill?'skill-slash':'slash',to);
   const count=effect('number',to,damage===0?'格擋':`−${damage}`);
   const targetFigure=target.querySelector('.token');
   try{
    await Promise.all([
     wait(figure,[{transform:lunge},{transform:offset()}],220,'ease-out'),
     wait(flash,[{opacity:1,transform:`${rotation} scale(.65)`},{opacity:0,transform:`${rotation} scale(1.35)`}],230),
     wait(count,[{opacity:1,transform:offset(0,-3)},{opacity:0,transform:offset(0,-23)}],280,'ease-out'),
     targetFigure&&wait(targetFigure,[{filter:'brightness(1)'},{filter:'brightness(2)'},{filter:'brightness(1)'}],170)
    ]);
   }finally{flash.remove();count.remove()}
  }finally{removeActor(figure,source)}
 }

 async function guard(cells){
  if(skip())return;
  await Promise.all(cells.map(async cell=>{
   const ring=effect('shield',point(cell));
   try{await wait(ring,[{opacity:0,transform:'scale(.65)'},{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.2)'}],310)}
   finally{ring.remove()}
  }));
 }
 async function fire(cells,hit){
  if(skip()){hit();return}
  const flames=cells.map(cell=>effect('fire',point(cell)));
  try{
   await Promise.all(flames.map(flame=>wait(flame,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.1)'}],190,'ease-out')));
   if(!flames[0]?.isConnected)return;
   hit();
   await Promise.all(flames.map(flame=>wait(flame,[{opacity:1,transform:'scale(1.1)'},{opacity:0,transform:'scale(1.5)'}],290,'ease-out')));
  }finally{for(const flame of flames)flame.remove()}
 }
 async function weather(cells,kind,mark){
  if(skip())return;
  const flashes=cells.map(cell=>effect(kind,point(cell),mark));
  try{
   await Promise.all(flashes.map(flash=>wait(flash,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],320)));
  }finally{for(const flash of flashes)flash.remove()}
 }
 const lightning=cells=>weather(cells,'lightning','ϟ');
 function clear(){
  for(const animation of (layer.getAnimations?.({subtree:true})||[]))animation.cancel();
  layer.replaceChildren();
  for(const cell of document.querySelectorAll('.motion-source'))cell.classList.remove('motion-source');
 }
 return {sprite,poseSprite,move,strike,guard,fire,lightning,weather,clear};
})();
