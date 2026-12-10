const peachHeroes = { liubei: 'liubei', guanyu: 'guanyu', zhangfei: 'zhangfei' };

export const CAMPAIGN_BATTLES = {
  2: {
    mode: 'tactics',
    label: '戰棋護糧',
    title: '糧道遇襲',
    scene: 'supply-road.jpg',
    heroes: peachHeroes,
    tactics: {
      mission: 'escort',
      objective: '有武將在車旁，糧車和前面一格都安全時，結束回合就向營地走一格。',
    },
  },
  5: {
    mode: 'tactics',
    label: '戰棋解青州之圍',
    title: '青州告急',
    scene: 'qingzhou-road.jpg',
    goal: '青州城門',
    heroes: peachHeroes,
    tactics: {
      mission: 'relief',
      objective: '一人站到石魁盾前牽制，另一人從側面攻擊。破盾擊退石魁後，派人到右邊城門再結束回合。',
      squad: [['liubei', 2, 2], ['guanyu', 2, 3], ['zhangfei', 2, 4]],
      foes: [['shikui', 5, 2], ['yellow', 6, 1]],
    },
  },
  6: {
    mode: 'tactics',
    label: '戰棋山口伏擊',
    title: '三路破黃巾',
    scene: 'ambush-valley.jpg',
    heroes: peachHeroes,
    tactics: {
      mission: 'ambush',
      objective: '劉備靠近金色山口引雷烈過來。關羽、張飛各守一側，等雷烈進金格再按「鳴金伏擊」。',
    },
  },
  8: {
    mode: 'tactics',
    label: '火場救援',
    title: '長社火光',
    scene: 'enemy-camp.jpg',
    heroes: peachHeroes,
    tactics: {
      mission: 'rescue',
      objective: '靠近鄉民按「接應」，帶他們回左側綠格後結束回合。火格可繞開，也可以靠近後按「滅火」。',
      squad: [['liubei', 2, 2], ['guanyu', 2, 3], ['zhangfei', 2, 5]],
      foes: [['yellow', 7, 0], ['jiaolu', 7, 4]],
      civilians: [[4, 1], [5, 4]],
      fires: [[4, 1], [4, 3], [6, 3]],
    },
  },
  14: {
    mode: 'defense',
    label: '塔防守狹口',
    title: '黃旗再起',
    scene: 'ambush-valley.jpg',
    heroes: { dun: 'zhangfei' },
    defense: {
      fort: '狹口',
      maxHp: 7,
      supply: 105,
      objective: '點「＋」建箭塔，守住三波。每波結束都能整備。',
      lead: { name: '張飛', artwork: 'zhangfei' },
      meleeSkill: { name: '燕人怒吼', icon: '吼' },
      loadout: ['arrow', 'dun', 'bolt'],
      waves: [
        { name: '步兵探路', tip: '先建箭塔。綠色亮格是射程，放在兩路會合的地方能照應兩邊。', available: 1, interval: 1.0, units: [
          ['foot', 0], ['foot', 1], ['foot', 0], ['foot', 1],
        ] },
        { name: '快兵衝鋒', tip: '可以部署張飛了！把他放在路口砍慢快兵，再用「燕人怒吼」拖住一群。', available: 2, interval: 0.76, units: [
          ['scout', 1], ['foot', 0], ['scout', 0], ['scout', 1], ['foot', 1], ['scout', 0],
        ] },
        { name: '盾兵壓陣', tip: '破甲弩已開放。盾兵怕破甲弩，張飛吼住他們時，附近的箭塔也會補射。', available: 3, interval: 0.62, units: [
          ['shield', 0, 0], ['foot', 1], ['shield', 1], ['scout', 0], ['shield', 0, 0], ['shield', 1], ['foot', 0], ['scout', 1],
        ] },
      ],
    },
  },
  19: {
    mode: 'tactics',
    label: '戰棋撤出汴水',
    title: '汴水撤軍',
    scene: 'supply-road.jpg',
    heroes: { cao: 'caocao', dun: 'xiahoudun', caohong: 'caohong' },
    tactics: {
      mission: 'retreat',
      objective: '第三回合接應到場。讓曹操、曹洪和還在場的隊友一起退回左側綠格，再按「結束回合」。',
      squad: [['cao', 4, 2], ['dun', 4, 3], ['caohong', 4, 5]],
      foes: [['xurong', 7, 3], ['dong', 6, 2], ['dong', 6, 5]],
    },
  },
  21: {
    mode: 'defense',
    label: '塔防守陽人',
    title: '陽人破敵',
    scene: 'ambush-valley.jpg',
    heroes: { dun: 'sunjian', chengpu: 'chengpu', huanggai: 'huanggai' },
    defense: {
      fort: '營地',
      maxHp: 10,
      supply: 175,
      commander: '華雄',
      commanderArtwork: 'huaxiong',
      axeWarning: true,
      objective: '部署孫堅、程普、黃蓋和塔臺，守四波。華雄蓄力時會停一下，可把武將調離紅格。',
      lead: { name: '孫堅', artwork: 'sunjian' },
      meleeSkill: { name: '虎威奮擊', icon: '斬' },
      loadout: ['dun', 'chengpu', 'huanggai', 'arrow', 'slow', 'stone', 'bolt'],
      waves: [
        { name: '董軍探營', tip: '孫堅守路口；程普的長矛能打到遠一點的敵人。', interval: 0.86, units: [
          ['foot', 0], ['foot', 1], ['scout', 0], ['foot', 1], ['foot', 0],
        ] },
        { name: '盾兵跟進', tip: '盾兵走上方，快兵走下方。黃蓋能拖慢跑得快的敵人。', interval: 0.7, units: [
          ['shield', 0, 0], ['scout', 1], ['foot', 0], ['shield', 0], ['scout', 1], ['shield', 0], ['foot', 1],
        ] },
        { name: '繞側突襲', tip: '快兵會沿金色箭頭從下方繞行。留一處能打到小路的塔臺。', interval: 0.58, units: [
          ['scout', 3, 0], ['shield', 0], ['scout', 3], ['foot', 1], ['siege', 0], ['scout', 3, 0], ['shield', 1], ['foot', 0], ['scout', 3],
        ] },
        { name: '華雄壓陣', tip: '華雄從上路來。看到紅格可按「調位」，準備好再繼續。華雄闖進營地就失守。', interval: 0.54, units: [
          ['foot', 0, 0], ['shield', 1], ['commander', 0], ['shield', 0], ['scout', 3], ['siege', 1, 0],
          ['shield', 0], ['foot', 1], ['scout', 3], ['foot', 0], ['shield', 0], ['foot', 1],
        ] },
      ],
    },
  },
  22: {
    mode: 'tactics',
    label: '整備守洛陽',
    title: '洛陽餘燼',
    scene: 'luoyang-ruins.png',
    heroes: { sunjian: 'sunjian', chengpu: 'chengpu', huanggai: 'huanggai' },
    tactics: {
      mission: 'restore',
      objective: '站上道路、水井或宗廟後按「整備」。每處做兩次，順序自選。敵兵靠近時先清敵，再接著做。',
      squad: [['sunjian', 2, 2], ['chengpu', 2, 3], ['huanggai', 3, 5]],
      foes: [['dong', 7, 1], ['dong', 7, 5]],
      sites: [['道路', '路', 3, 2], ['水井', '水', 4, 3], ['宗廟', '廟', 5, 4]],
    },
  },
  62: {
    mode: 'defense',
    label: '塔防守潼關',
    title: '潼關相持',
    scene: 'mountain-front.jpg',
    heroes: { dun: 'xiahoudun', yuan: 'xiahouyuan' },
  },
  69: {
    mode: 'tactics',
    label: '戰棋攻陽平關',
    title: '陽平關夜進',
    scene: 'ambush-valley.jpg',
    goal: '關口',
    guard: '陽平關守將',
    enemyArmy: '守關',
    heroes: { cao: 'caocao', dun: 'xiahoudun', yuan: 'xiahouyuan' },
  },
  111: {
    mode: 'defense',
    label: '塔防攔截興勢',
    title: '興勢守關',
    scene: 'mountain-front.jpg',
    heroes: { dun: 'wangping' },
    defense: {
      fort: '山口',
      choke: true,
      commander: '魏軍先鋒',
      objective: '王平守山口，撐過五波。青綠亮格會拖慢敵兵。',
      lead: { name: '王平', asset: './assets/portraits/wang-ping.webp' },
      bow: '興勢弓隊',
      meleeSkill: { name: '山口攔截', icon: '截' },
      waves: [
        { name: '駱谷探路', tip: '兩路在青綠格會合。敵兵在山口會走慢，可在旁邊佈防。', interval: 0.76, units: [
          ['foot', 0], ['foot', 1], ['scout', 0], ['foot', 1], ['foot', 0], ['scout', 1],
        ] },
        { name: '棧道急行', tip: '快跑兵從下方來。山口附近的緩行臺可以爭取時間。', interval: 0.64, units: [
          ['scout', 1, 0], ['shield', 0], ['scout', 1], ['foot', 0], ['scout', 1, 0],
          ['foot', 1], ['shield', 0], ['foot', 1],
        ] },
        { name: '盾隊逼近', tip: '盾兵聚在山口時，投石塔可同時打中幾隊。', interval: 0.57, units: [
          ['shield', 0, 0], ['shield', 1], ['shield', 0], ['foot', 1, 0], ['scout', 0],
          ['siege', 1], ['shield', 0, 0], ['shield', 1], ['foot', 1], ['scout', 0],
        ] },
        { name: '上坡繞行', tip: '金色箭頭是繞過山口的上坡小路。兩邊都要照應。', interval: 0.52, units: [
          ['scout', 2, 0], ['foot', 1], ['scout', 2], ['shield', 0, 0], ['shield', 1],
          ['scout', 2], ['foot', 1, 0], ['scout', 2], ['siege', 1], ['shield', 2, 0], ['foot', 0], ['scout', 2],
        ] },
        { name: '魏軍闖關', tip: '魏軍先鋒也走上坡小路。最後三格會加速，闖過山口便失守。', interval: 0.48, units: [
          ['shield', 2, 0], ['shield', 1], ['scout', 2], ['siege', 0], ['shield', 2, 0], ['commander', 2],
          ['scout', 2, 0], ['shield', 1], ['siege', 1], ['scout', 2, 0], ['foot', 0], ['shield', 2], ['scout', 0],
        ] },
      ],
    },
  },
  165: {
    mode: 'defense',
    label: '塔防守洛陽',
    title: '兩王攻洛',
    scene: 'enemy-camp.jpg',
    heroes: {},
    defense: {
      fort: '城門',
      maxHp: 12,
      repairs: 2,
      repairPower: 4,
      supply: 145,
      commander: '攻城先鋒',
      objective: '守住鄴路與長安路的六波來敵。城門受損後可修兩次。',
      lead: { name: '司馬乂', asset: './assets/portraits/sima-yi-changsha.webp' },
      bow: '洛陽弓隊',
      meleeSkill: { name: '守門反擊', icon: '守' },
      approaches: {
        2: { label: '鄴路', leader: '陸機', asset: './assets/portraits/lu-ji-jin.webp' },
        3: { label: '長安路', leader: '張方', asset: './assets/portraits/zhang-fang-jin.webp' },
      },
      waves: [
        { name: '兩軍試探', tip: '兩路各有敵軍。先在上下兩邊各放一處防守。', interval: 0.72, units: [
          ['foot', 2, 0], ['foot', 3], ['foot', 2], ['scout', 3], ['scout', 2, 0], ['foot', 3],
        ] },
        { name: '鄴路快兵', tip: '鄴路快跑兵先到，長安路的盾兵緊跟而來。', interval: 0.61, units: [
          ['scout', 2, 0], ['shield', 3], ['scout', 2], ['foot', 3], ['shield', 2, 0], ['scout', 3],
          ['scout', 2], ['shield', 3],
        ] },
        { name: '長安撞門', tip: '長安路攻城兵每漏一隊，城門就會損失 2 點。', interval: 0.54, units: [
          ['siege', 3, 0], ['shield', 2], ['scout', 2], ['shield', 3], ['siege', 3, 0],
          ['foot', 2], ['shield', 2], ['siege', 3, 0], ['scout', 2], ['foot', 3],
        ] },
        { name: '雙路合擊', tip: '兩邊會同時出兵。城門低於一半時，留意修補按鈕。', interval: 0.48, units: [
          ['shield', 2, 0], ['shield', 3], ['scout', 2, 0], ['scout', 3], ['siege', 2, 0], ['foot', 3],
          ['shield', 2, 0], ['siege', 3], ['scout', 2, 0], ['scout', 3], ['siege', 2, 0], ['shield', 3],
        ] },
        { name: '城外攻城隊', tip: '破甲弩善打盾兵和攻城兵，兩條路都要留人守。', interval: 0.45, units: [
          ['siege', 2, 0], ['shield', 3], ['shield', 2, 0], ['siege', 3], ['scout', 2, 0], ['scout', 3],
          ['siege', 2, 0], ['shield', 3], ['shield', 2, 0], ['siege', 3], ['scout', 2, 0], ['scout', 3],
          ['shield', 2, 0], ['siege', 3],
        ] },
        { name: '死守城門', tip: '攻城先鋒從長安路衝門，突破扣 8 點。鄴路的攻城隊也還在前進。', interval: 0.42, units: [
          ['shield', 2, 0], ['shield', 3], ['scout', 2, 0], ['siege', 3], ['siege', 2, 0], ['shield', 3, 0],
          ['commander', 3], ['scout', 2, 0], ['scout', 3], ['siege', 2, 0], ['siege', 3], ['shield', 2, 0],
          ['scout', 3], ['siege', 2, 0], ['shield', 3], ['scout', 2, 0], ['shield', 3],
        ] },
      ],
    },
  },
};
