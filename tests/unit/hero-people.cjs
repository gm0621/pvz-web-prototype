const {test}=require('node:test'),assert=require('node:assert/strict');
test('people book covers named portraits and separates story inventions from historical people',async()=>{
 const {readFile}=require('node:fs/promises'),{createHash}=require('node:crypto');
 const {expressionPortrait}=await import('../../hero/portrait-expressions.mjs');
 const {PEOPLE,searchPeople}=await import('../../hero/people-data.mjs'),{STORY_PEOPLE}=await import('../../hero/characters.mjs');
 assert.equal(new Set(PEOPLE.map(p=>p.name)).size,159);for(const p of STORY_PEOPLE)assert.ok(PEOPLE.some(x=>x.name===p.name),p.name);
 const assets=PEOPLE.map(p=>expressionPortrait(p.name));
 assert.ok(assets.every(Boolean),'every named character has a dedicated expression portrait');
 assert.equal(new Set(assets).size,PEOPLE.length);
 const hashes=await Promise.all(assets.map(async url=>createHash('sha256').update(await readFile(require('node:path').resolve(__dirname,'../../hero',url.split('?')[0]))).digest('hex')));
 assert.equal(new Set(hashes).size,PEOPLE.length);
 for(const p of PEOPLE){assert.ok(p.portrait.asset,p.name);assert.ok(p.intro&&p.remember&&p.note,p.name);assert.ok(p.levels.every(n=>n>=1&&n<=172));}
 assert.deepEqual(searchPeople(' 盧公 ').map(p=>p.name),['盧植']);assert.deepEqual(searchPeople('劉協').map(p=>p.name),['漢獻帝']);assert.equal(searchPeople('','遊戲原創').length,5);assert.deepEqual(searchPeople('','演義人物').map(p=>p.name),['鄧茂','程遠志']);assert.equal(searchPeople('呂布','遊戲原創').length,0);assert.ok(searchPeople('張繡')[0].levels.includes(31));
});
test('people appearances include the visible history notes and quiz',async()=>{
 const {PEOPLE}=await import('../../hero/people-data.mjs');const levels=name=>PEOPLE.find(p=>p.name===name).levels;
 assert.ok(levels('張角').includes(1),'chapter one history and quiz mention Zhang Jiao');assert.ok(levels('盧植').includes(8),'chapter two history notes mention Lu Zhi');assert.ok(levels('董卓').includes(12),'chapter three story notes mention Dong Zhuo');assert.ok(!levels('典韋').includes(34),'source title is not a story appearance');assert.ok(!levels('呂布').includes(30),'exclude reference-only mention');assert.ok(!levels('漢獻帝').includes(30),'chapter six background is not shown in place of stage history');
});
test('new narrative companions have distinct identities and retain distinct narrative portraits',async()=>{
 const {PEOPLE,searchPeople}=await import('../../hero/people-data.mjs'),{STAGES,heroesForLevel}=await import('../../hero/story.mjs');
 for(const [query,name] of [['子孝','曹仁'],['子廉','曹洪'],['妙才','夏侯淵'],['元讓','夏侯惇']])assert.equal(searchPeople(query)[0].name,name);
 const ren=PEOPLE.find(p=>p.name==='曹仁'),yuan=PEOPLE.find(p=>p.name==='夏侯淵');assert.notEqual(ren.portrait.asset,yuan.portrait.asset);for(const p of [ren,yuan]){assert.equal(p.kind,'史實人物');assert.deepEqual(p.levels.filter(n=>n<=58),p.name==='曹仁'?[25,28,29,30,31,36,39,53,54,55,56,58]:[25,28,29,30,31,37,39,40,41]);}
 for(let n=1;n<=172;n++)if(n!==80)assert.ok(Object.values(heroesForLevel(n)).every(p=>!['曹仁','夏侯淵'].includes(p.name)));
 for(const n of [25,28,29,30])assert.match(STAGES[n-1].adaptation,/對話為人物介紹改編/);
});

test('every historical figure has a sourced entry and fictional characters have no historical entries',async()=>{
 const {PEOPLE}=await import('../../hero/people-data.mjs');
 const {historyEntries}=await import('../../hero/people-history.mjs');
 const {STAGES}=await import('../../hero/story.mjs');
 for(const person of PEOPLE){
  const entries=historyEntries(person,STAGES);
  if(person.kind==='史實人物'){
   assert.ok(entries.length,person.name);
   assert.ok(entries.every(({label,text,source})=>label&&text&&source?.url.startsWith('https://')),person.name);
   assert.equal(new Set(entries.map(entry=>entry.text)).size,entries.length,person.name);
  }else assert.deepEqual(entries,[],person.name);
 }
 const find=name=>historyEntries(PEOPLE.find(person=>person.name===name),STAGES);
 assert.ok(find('劉備').some(entry=>entry.text.includes('盧植')&&entry.source.title.includes('先主傳')));
 assert.ok(find('關平').some(entry=>entry.text.includes('臨沮')));
 assert.ok(!find('王浚').some(entry=>entry.label.includes('第 142 關')));
 assert.ok(find('王浚').some(entry=>entry.source.url.endsWith('/卷039#子浚')));
 assert.ok(find('曹真').some(entry=>entry.source.url.endsWith('/卷09')));
 assert.ok(!find('曹真').some(entry=>entry.source.url.endsWith('/卷9')));
});

test('each character has a distinct retelling with short titled scenes',async()=>{
 const {PEOPLE}=await import('../../hero/people-data.mjs');
 const {storyScenes}=await import('../../hero/people-stories.mjs');
 const scenes=PEOPLE.map(storyScenes);
 for(const [i,story] of scenes.entries()){
  assert.ok(story.length>=2&&story.every(([heading,text])=>heading.trim()&&text.trim()),PEOPLE[i].name);
 }
 const headings=scenes.flatMap(story=>story.map(([heading])=>heading));
 assert.equal(new Set(headings).size,headings.length);
});

test('same-name people, game-only roster entries and story sources stay distinct',async()=>{
 const {PEOPLE,searchPeople}=await import('../../hero/people-data.mjs');
 const {historyEntries,novelSource}=await import('../../hero/people-history.mjs');
 const {STAGES}=await import('../../hero/story.mjs');
 const person=name=>PEOPLE.find(p=>p.name===name);
 const sourceAt=(name,level)=>historyEntries(person(name),STAGES).find(entry=>entry.label.includes(`第 ${level} 關`));
 assert.deepEqual(searchPeople('王浚').map(p=>p.name),['王浚','王濬']);
 for(const [query,name] of [['彭祖','王浚'],['士治','王濬'],['文若','荀彧'],['公達','荀攸']]){
  assert.equal(searchPeople(query)[0].name,name);
 }
 assert.deepEqual(person('王濬').levels,[140,141,142]);
 assert.deepEqual(person('王浚').levels,[171]);
 for(const [name,level] of [['石魁',5],['雷烈',6],['韓旌',7],['焦魯',8],['杜衡',9]]){
  assert.equal(person(name).firstAppearance,level);
  assert.deepEqual(person(name).levels,[level]);
 }
 assert.ok(person('曹操').rosterOnlyLevels.includes(172));
 assert.ok(!person('曹操').rosterOnlyLevels.includes(19));
 assert.match(sourceAt('孟獲',94).source.title,/諸葛亮傳及裴松之注/);
 assert.match(sourceAt('孟獲',94).relatedSource.title,/後主傳/);
 assert.match(sourceAt('黃崇',127).source.url,/#黃權$/);
 assert.match(sourceAt('孫桓',86).source.title,/陸遜傳/);
 assert.match(historyEntries(person('呂蒙'),STAGES)[0].source.url,/卷066$/);
 assert.match(novelSource.url,/三國演義\/第001回$/);
});
