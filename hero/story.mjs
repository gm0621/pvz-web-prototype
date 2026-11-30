import {ALL_GENERALS,SLOTS} from './roster.mjs?v=five-commanders-1';
import {STORY_DEPLOYMENTS,storyLineup} from './story-rosters.mjs?v=five-commanders-1';
import {HISTORICAL_STAGES} from './history-stages.mjs?v=five-commanders-1';
import {FACTIONS,factionFor,stageFactionTitle,archerArtwork} from './factions.mjs?v=five-commanders-1';
import {THIRD_CHAPTER} from './chapter-three.mjs?v=passive-feedback-1';
import {WEATHER_GENERALS} from './weather-generals.mjs?v=passive-feedback-1';
import {SECOND_CHAPTER} from './chapter-two.mjs?v=passive-feedback-1';
import {PEACH_HEROES} from './hero-base.mjs?v=passive-feedback-1';
export const HEROES=PEACH_HEROES;
const ROSTERS=Object.fromEntries(Object.entries(FACTIONS).map(([f,data])=>[f,Object.fromEntries(Object.entries(HEROES).map(([key,hero])=>[key,{...hero,...data.heroes[key],...(key==='archer'?{name:data.title+'弓兵',...archerArtwork(f)}:{})}]))]));
export function heroesForLevel(level){
 const base=ROSTERS[factionFor(level)]||HEROES;
 if(!STORY_DEPLOYMENTS[level])return base;
 const {team}=storyLineup(level);
 const roster=Object.fromEntries(team.map((id,i)=>[SLOTS[i],ALL_GENERALS[id]]));
 const army=level===57?'東吳水軍':STAGES[level-1]?.factionLabel;
 const archer=army?{...base.archer,name:army+'弓兵',short:army+'弓兵'}:base.archer;
 return {...roster,archer};
}
export const ENEMY_ART='./assets/yellow-turban-raider.png';
export const SHIELD_ART='./assets/yellow-turban-shield.png';
export const BOSS_ART='./assets/deng-mao-bandit.png';
export const DENG_MAO_ART='./assets/deng-mao-bandit.png';
export const CHENG_YUANZHI_ART='./assets/cheng-yuanzhi-commander.png';
export function enemyArt(name){if(WEATHER_GENERALS[name])return WEATHER_GENERALS[name].asset;const chapterBoss=SECOND_CHAPTER.find(s=>s.bossName===name);if(chapterBoss)return chapterBoss.bossArt;return name==='張角'?'./assets/zhang-jiao.png':name==='石魁'?'./assets/shi-kui.png':name==='雷烈'?'./assets/lei-lie.png':name==='鄧茂'?DENG_MAO_ART:name==='程遠志'?CHENG_YUANZHI_ART:BOSS_ART}
export const STAGES=[
 {name:'義軍初成',place:'涿縣・桃園',enemyCount:8,interval:4.1,bossName:'黃巾前哨',bossHp:145,
  scene:"./assets/scenes/peach-garden.jpg",
  opening:[["張飛", "二位，方才看了招募義兵的榜文，怎麼都皺著眉頭？"], ["劉備", "黃巾起事，鄉里不安。我想為百姓出一分力，只恨手中無兵無糧。"], ["劉備", "我在樓桑村織席販履，尚且只能奉養老母。如今四方告急，怎能只顧一家？"], ["張飛", "俺張翼德家有莊田，願出資招募鄉勇。你有救民之志，俺便陪你做！"], ["張飛", "有心救人，還怕起不了頭？俺莊上有些積蓄，願拿出來招募鄉勇！"], ["關羽", "方才聽二位談吐，志向與關某相同。這一路，算我一人。"], ["關羽", "關某河東解良人，因不平豪強欺人，流落江湖。今日入城，正為應募討賊。"], ["劉備", "萍水相逢，竟能得二位相助。若能同心做事，便不再是孤身一人了。"], ["張飛", "俺莊後有一片桃園，花開得正好！咱們就在這裡結為兄弟，如何？"], ["關羽", "不論前路安危，關某願與二位共進退。"], ["劉備", "今日結義，願同心協力，救困扶危，不負百姓，也不負兄弟。"], ["張飛", "今日大哥居長，雲長為次，俺做三弟。往後上陣，誰也不許撇下誰！"], ["劉備", "結義不是只求同生共死，更要使鄉里百姓少受兵禍。這句話，請二位時時提醒我。"], ["關羽", "園外有鄉親來報，黃巾前哨已逼近村口。義軍初成，先護住這一方人家。"], ["張飛", "弟兄們，拿起兵器！桃園的誓言，就從眼前這一戰做起！"]],
  ending:[["張飛", "村口的賊兵退了！方才還握不穩刀的鄉勇，這回也敢向前了。"], ["關羽", "先收攏隊伍，救護傷者。初戰得勝，更不可追入不明之地。"], ["劉備", "我們聚得鄉勇，卻仍缺馬匹、器械。光憑一腔熱血，走不了遠路。"], ["張飛", "莊外來了兩位販馬客商，一位張世平，一位蘇雙，聽說咱們要討賊安民。"], ["關羽", "二人願助良馬、金銀與鑌鐵。亂世之中，仍有人肯為義舉出力。"], ["劉備", "這份情義當記在心裡。請良匠備妥雙股劍、青龍刀與丈八矛，明日往見鄒靖。"]],
  victory:'三兄弟立下桃園之誓，鄉勇也漸漸站穩陣腳。兩位商人送來馬匹與軍械，義軍終於可以出發。',note:'結義依演義改編；村口前哨戰為遊戲補寫。'},
 {name:'糧道遇襲',place:'涿郡・運糧小徑',enemyCount:10,interval:3.8,bossName:'攔路頭目',bossHp:175,
  scene:"./assets/scenes/supply-road.jpg",
  opening:[["張飛", "大哥，這一車車糧草看著就踏實！俺再叫幾個人，天黑前便能送回營裡。"], ["劉備", "張世平、蘇雙相助之物已裝車，五百餘鄉勇也已聚齊。先將物資送妥，再去聽鄒靖校尉調遣。"], ["關羽", "兵器有了，軍心卻還要一仗一仗練成。行軍途中，糧草尤其不可有失。"], ["關羽", "先停一停。前面的林子太靜，路旁還繫著黃布。"], ["劉備", "鄉親省下口糧才湊出這些物資。無論如何，不能讓他們白白挨餓。"], ["張飛", "果然有人攔路！想拿鄉親的糧，先問過俺的蛇矛！"], ["關羽", "三弟別只顧中路。林子兩側也有動靜，三條路都要有人照應。"], ["劉備", "弓手留後接應，前鋒清開道路。我在後面照料受傷的兄弟。"], ["張飛", "好！咱們把路打通，讓這些糧草平平安安回營！"]],
  ending:[["關羽", "林中敵軍已退，道路暫時安全。"], ["張飛", "糧袋一個沒少！大哥，你看，鄉勇們也敢抬頭走路了。"], ["劉備", "勇氣不是不害怕，而是知道有人站在自己身旁。先將糧草安置妥當。"], ["關羽", "前方又有軍報。程遠志率軍來犯涿郡，鄧茂正領著先鋒逼近大興山。"], ["劉備", "鄒靖已帶我們見過劉焉太守。太守命我們隨軍迎敵，這次不能再只算鄉間械鬥。"], ["張飛", "五百人也好，五千人也罷，既領了軍令，俺便不退！"]],
  victory:'攔路敵軍退去，起兵物資安全送達。前方傳來軍報：黃巾軍正向涿郡逼近。',note:'糧道遭遇是遊戲改編情節。'},
 {name:'大興山迎敵',place:'大興山・義軍前陣',enemyCount:12,interval:3.5,bossName:'鄧茂',bossHp:240,duelHero:'zhangfei',
  scene:"./assets/scenes/mountain-front.jpg",
  opening:[["劉備", "前面便是大興山。敵軍人多，我們的鄉勇才剛成軍，務必穩住陣腳。"], ["關羽", "軍報說程遠志統率五萬黃巾而來。我們人少，若先亂了，還未接敵便會自潰。"], ["劉備", "我居中，雲長在左，翼德在右。先讓眾人看見，我們三兄弟同在陣前。"], ["張飛", "人多怎麼了？只要大哥一聲令下，俺便上前！"], ["關羽", "三弟，你看前陣那面旗。鄧茂已經出來叫陣了。"], ["張飛", "原來就是他！一路搶掠百姓，今日俺要替鄉親討個公道！"], ["劉備", "翼德勇猛，我自然放心。但你身後這些人，也都把性命交給了我們。"], ["張飛", "大哥放心，俺不只顧自己痛快。弓手跟好，俺來擋住前面！"], ["關羽", "左右兩路由我照應。你若遇上鄧茂，放手與他一戰。"], ["張飛", "鄧茂！燕人張翼德在此！且聽俺一聲怒吼，再來交手！"]],
  ending:[["張飛", "鄧茂已被俺一矛討取！大哥，前陣的黃巾旗正在後退！"], ["劉備", "先照料傷者，莫追得太遠。我們要的是平定亂事，不是逞一時之勇。"], ["關羽", "大哥說得是。程遠志正在重整人馬，這場仗尚未結束。"], ["張飛", "那就再來！二哥，你握刀的手可已經等不及了？"], ["關羽", "程遠志見副將被殺，已親自提刀衝來。三弟收住矛勢，讓我迎他。"], ["劉備", "左右兩翼不可追散！眼前將戰未了，全軍穩住陣形！"]],
  victory:'鄧茂落敗，張飛初顯勇猛。敵軍主將程遠志卻已整軍，準備親自迎戰。',note:'張飛接近鄧茂時，會自動展開短暫單挑。'},
 {name:'關羽初揚名',place:'大興山・敵軍本陣',enemyCount:13,interval:3.3,bossName:'程遠志',bossHp:270,duelHero:'guanyu',
  bossIntro:'程遠志：「折我先鋒，還敢直闖本陣？黃巾眾軍，隨我壓上！」\n關羽：「關雲長在此。你我陣前決勝，休再驅兵送命！」',
  scene:"./assets/scenes/enemy-camp.jpg",
  opening:[["張飛", "程遠志見鄧茂身死，提刀直奔俺來了！來得好，俺還有力氣！"], ["關羽", "翼德且歇，關某在此！休叫敵將以為我軍只有一桿蛇矛。"], ["劉備", "雲長，敵軍雖亂，兩側仍有兵卒。切莫被他們分斷了隊形。"], ["關羽", "關某明白。只要兄弟在身旁，便沒有退縮的道理。"], ["張飛", "大哥，俺守住側路！總不能讓二哥比武時，背後還有人搗亂！"], ["關羽", "此刀雖重，重不過肩上所負。大哥顧住鄉勇，我來擋住程遠志。"], ["劉備", "好。弓手壓住前陣，翼德護住兩側，我照應後隊。"], ["關羽", "程遠志！你的先鋒已敗，何苦再讓兵卒枉送性命？"], ["張飛", "二哥，他提刀過來了！"], ["關羽", "來得好。且看關某青龍一斬，掃開前陣！"]],
  ending:[["張飛", "好刀！程遠志倒了，賊陣也跟著散了！"], ["關羽", "首惡已除，棄械者莫殺。收住刀矛，不可因勝忘義。"], ["劉備", "引軍回報劉焉太守，點清傷亡，也讓鄉親知道涿郡暫且平安。"], ["張飛", "太守犒軍，俺本想與二哥痛飲，怎麼又有急使入帳？"], ["劉備", "是青州太守龔景求援。城池被黃巾圍困，已到了危急之時。"], ["關羽", "涿郡雖解圍，青州百姓仍在等救兵。大哥可是已決定了？"], ["劉備", "備願往救。劉焉太守命鄒靖帶五千兵與我們同行，即刻整軍。"]],
  victory:'程遠志敗，涿郡之危暫解。三兄弟初立戰功，卻又收到青州的求援急信。',note:'關羽接近程遠志時，會自動展開短暫單挑。'},
 {name:'青州告急',place:'青州・城外山道',enemyCount:15,interval:3.1,bossName:'石魁',bossHp:290,duelHero:'liubei',duelHpRatio:.65,bossTitle:'鐵壁頭目',
  bossIntro:'石魁：「青州的路，由我這面鐵壁封死！」\n劉備：「城中百姓待援。讓開道路，莫再逼我拔劍！」',bossTip:'巨盾擋箭；盾擊會逼退近戰。單挑條件：先把石魁生命打到 65% 以下，破掉盾勢；再讓劉備同路近身，即可自動單挑。',
  scene:"./assets/scenes/qingzhou-road.jpg",
  opening:[["劉備", "龔景的求援書說，青州城外黃巾勢盛，城池旦夕可破。鄒靖將軍率兵與我們同來，不能耽擱。"], ["關羽", "城牆就在前方，敵軍卻分兵堵住各路。他們要趁援軍立足未穩，把我們逐路截斷。"], ["張飛", "俺看見一面大盾，連弓箭都被擋下！那賊將躲在盾後，好不張狂！"], ["劉備", "他叫石魁，是守山道的黃巾頭目。先照應三路，不可全擠在盾前。"], ["關羽", "盾能擋箭，卻不能同時擋住左右。近戰牽住他，弓手壓住後隊。"], ["張飛", "大哥，待俺砸開那面盾！"], ["劉備", "翼德守住側路。他以盾護身，舉錘時必有空隙，待盾勢一亂，我親自迎他。"], ["關羽", "大哥平日多照料傷者，敵將便以為你只有仁心，卻忘了你腰間還有雙劍。"], ["劉備", "若能不戰，自是最好。若有人攔著救民的路，劉備也不會避劍。"], ["張飛", "俺和二哥替你守住身後！"], ["劉備", "諸軍聽令，先破盾勢，再開道路。莫戀戰，城中百姓還在等我們。"]],
  ending:[["張飛", "大哥的雙劍破開巨盾，石魁再也攔不住路了！"], ["劉備", "收住追兵，先將傷者送回後隊。殺敗一將，還不等於解了全城之圍。"], ["關羽", "敵軍主力又圍上來了。我們雖打開山道，人數終究不及，硬攻只會愈陷愈深。"], ["劉備", "傳令有序退軍，至三十里外下寨。今日先保住隊伍，明日再尋取勝之法。"], ["張飛", "好不容易殺到城外，竟還要退？俺心裡實在不甘！"], ["劉備", "賊眾我寡，必須用奇兵。山口左右可以伏兵，我與鄒靖引敵，二位待鳴金再出。"], ["關羽", "正面示弱，兩翼合圍。大哥是要把今日的退路，變成明日的勝地。"], ["張飛", "俺明白了！這回退，是為了把他們引進來！"]],
  victory:'劉備擊敗石魁，護住退路；敵軍主力仍多，援軍有序退至三十里外，準備設伏破敵。',note:'青州救援依原著改編；石魁及劉備單挑為遊戲原創補寫。'},
 {name:'三路破黃巾',place:'青州・伏兵山口',enemyCount:18,interval:2.85,bossName:'雷烈',bossHp:340,bossTitle:'黃天渠帥',duelHero:'guanyu',duelPartner:'zhangfei',
  bossIntro:'雷烈：「三路伏兵？我便劈開你們的包圍！」\n劉備：「鳴金為號！雲長、翼德，今日就在此處解青州之圍！」',bossTip:'聯手交鋒：關羽、張飛都在場時，讓關羽與雷烈同路近身，即可觸發二打一！張飛可從另一路趕來掩護。未觸發前留意紅色重擊預警，換路閃避。',
  scene:"./assets/scenes/ambush-valley.jpg",
  opening:[["劉備", "昨夜已定計：雲長領一軍伏山左，翼德領一軍伏山右。鳴金為號，不可提前殺出。"], ["關羽", "敵軍過嶺後，前後便難相顧。大哥與鄒靖將軍只須將他們引到此地。"], ["張飛", "俺定會忍住。沒聽見金聲，便是那賊頭從眼前過，也不動一矛！"], ["劉備", "此番誘敵，退而不亂最要緊。敵軍若不追，便不能急著亮出伏兵。"], ["關羽", "雷烈親自領軍來了。他以為我們昨日兵敗，今日必然一觸即潰。"], ["張飛", "那把大斧倒是嚇人，就是不知他看不看得見兩邊的山！"], ["劉備", "鄒靖將軍，隨我鼓噪而進；接敵之後，依計退過山嶺。"], ["關羽", "敵軍已追進山口，雷烈與後隊拉開了距離。"], ["劉備", "鳴金！諸軍回身再戰！"], ["張飛", "燕人張翼德在此！這一聲金，俺等得好久！"], ["關羽", "左軍出擊，截住退路！翼德，你我聯手會一會雷烈！"], ["劉備", "三路夾攻，莫讓他逐路擊破。兄弟同心，今日解青州之圍！"]],
  ending:[["張飛", "雷烈倒下了！賊眾向城下逃去，咱們趁勢追擊！"], ["關羽", "保持隊形，切莫各自追散。城門已開，龔景太守率民兵出城接應了。"], ["劉備", "內外相應，青州之圍總算解了。先安撫百姓，再點收軍士。"], ["張飛", "昨日還退了三十里，今日竟能得勝。大哥，這用計的本事，俺服了！"], ["劉備", "若無雲長、翼德守信候令，再好的計也不能成。勝在眾人同心，並非一人之功。"], ["關羽", "龔景已備下犒軍之物。鄒靖將軍將回涿郡，我們也一同回去嗎？"], ["劉備", "我聽聞恩師盧植正在廣宗與張角相持。受業之恩未報，天下之亂未平，我想率本部五百人前往相助。"], ["張飛", "桃園說好同生共死，大哥去哪裡，俺便去哪裡！"], ["關羽", "收整行裝，再往廣宗。這條路，兄弟同行。"]],
  victory:'三路夾攻，青州守軍也出城接應，城外黃巾終於退去。三兄弟救下百姓，再次踏上征途：下一站，前往協助恩師盧植。桃園同心，第一章完成。',note:'三路設伏依原著改編；雷烈為遊戲原創頭目。'}
];

STAGES.push(...SECOND_CHAPTER,...THIRD_CHAPTER,...HISTORICAL_STAGES);
export function chapterInfo(level){const chapter=STAGES[level-1]?.chapter||1;return {chapter,number:STAGES[level-1]?.number||level,count:STAGES.filter(s=>(s.chapter||1)===chapter).length,title:['','桃園同心','烽火與義氣','風雨破黃巾','群雄討董','兗州風雲','迎駕與下邳','官渡風雲','河北爭戰','北征與歸途','荊州與赤壁','江陵與關中','隴右與漢中','漢中爭雄','襄樊風雲','夷陵之戰','託孤與南征','北伐初征','五丈原秋風','興勢守漢中','姜維北伐','劍閣守關','成都受降','成都餘波','西晉一統','太康之後','東宮風雲','諸王討趙','洛陽風雲','長安西行'][chapter]}}

export const UNLOCKS={healing:2,roar:3,cleave:4,shields:5,oath:6};
export const FEATURES=[
 {name:'初陣・三路布陣',text:'先選兵卡，再點路線。武將各限一位，退場整備 12 秒後可召回。'},
 {name:'照應傷者・仁德',text:'劉備的仁心會自動小量回復；同伴受傷時，點劉備再按「仁德回春」。'},
 {name:'主動技・燕人怒吼',text:'敵軍近身時，點張飛再按「燕人怒吼」，震退小兵並暈眩近敵。'},
 {name:'主動技・青龍斬',text:'敵軍聚在同路近處時，點關羽再按「青龍斬」，一次斬擊多名敵人。'},
 {name:'新敵軍・黃巾盾兵',text:'盾兵能擋下部分箭傷，派近戰武將迎擊更有效。'},
 {name:'合擊・桃園同心',text:'劉、關、張同時在場，自動回復全軍生命；本場只觸發一次。'},
 {name:'廣宗・奉師命',text:'三路開道，擊退外圍黃巾，前往盧植軍前。'},
 {name:'長社・戰後接應',text:'清開道路，阻止持械敗兵衝破防線。'},
 {name:'驛道・保全義軍',text:'盧植已被押走；清退黃巾追兵，保住本部隊伍。'},
 {name:'決戰・天公將軍',text:'半血後兩路蓄力；點地換路閃避，合力擊退張角。'}
];
FEATURES.push(...THIRD_CHAPTER.map(s=>({name:s.name,text:s.bossTip||s.opening[1][1]})));
FEATURES.push(...HISTORICAL_STAGES.map(s=>({name:`${s.year} 年・${stageFactionTitle(s)}`,text:s.bossTip||s.quiz.reply})));
export function heroDescription(key,level=1){
 if(factionFor(level))return heroesForLevel(level)[key].description;
 if(key==='archer')return '遠程支援・可重複出兵';
 if(key==='liubei')return '仁心自動回復・仁德回春手動施放';
 if(key==='zhangfei')return '耐打前鋒・怒吼手動震退近敵';
 return '強力斬擊・青龍斬手動施放';
}

