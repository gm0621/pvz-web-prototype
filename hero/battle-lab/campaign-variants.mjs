export const CAMPAIGN_BATTLES = {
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
