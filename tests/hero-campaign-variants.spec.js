const { test, expect } = require('@playwright/test');

const campaignKey = 'heroLegendProgress_v1';
const testKey = 'heroLegendOnlineTest_v1';
const save = completed => ({
  version: 1,
  completed,
  coins: 400,
  inventory: { herb: 1, grain: 2 },
  heroGrowth: { xiahoudun: { xp: 90, weapon: 2 } },
});
const savedProgress = (page, key = campaignKey) =>
  page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const action = (frame, name) => frame.locator(`[data-action="${name}"]`);

async function openCampaign(page, level) {
  await page.goto('hero/battle-lab/');
  await page.evaluate(([key, fixture]) => localStorage.setItem(key, JSON.stringify(fixture)), [campaignKey, save(level - 1)]);
  await page.goto('hero/');
  await page.locator('#startBtn').click();
  await expect(page.locator('#storyVariant')).toBeVisible();
}

async function openVariant(page, name, title) {
  await expect(page.locator('#storyVariant')).toHaveText(name);
  await page.locator('#storyVariant').click();
  await expect(page.locator('#variantBattle')).toBeVisible();
  const frame = page.frameLocator('#variantFrame');
  await expect(frame.locator('#mission-title')).toHaveText(title);
  await expect(frame.locator('#defense-tactics')).toBeHidden();
  await expect(frame.locator('#tactics-defense')).toBeHidden();
  return frame;
}

async function tapOrClick(info, target) {
  if (info.project.use.hasTouch) await target.tap();
  else await target.click();
}

function boxesOverlap(first, second) {
  return first.x < second.x + second.width && first.x + first.width > second.x &&
    first.y < second.y + second.height && first.y + first.height > second.y;
}

async function fixedEndSlot(page, frame) {
  const [button, board, clip, viewport, footer] = await Promise.all([
    action(frame, 'end').boundingBox(), frame.locator('#board').boundingBox(),
    frame.locator('#tactics-content').boundingBox(), page.locator('#variantFrame').boundingBox(),
    frame.locator('#tactics-footer').boundingBox(),
  ]);
  expect(button.height).toBeGreaterThanOrEqual(44);
  const visibleBoard = { x: Math.max(board.x, clip.x), y: Math.max(board.y, clip.y) };
  visibleBoard.width = Math.max(0, Math.min(board.x + board.width, clip.x + clip.width) - visibleBoard.x);
  visibleBoard.height = Math.max(0, Math.min(board.y + board.height, clip.y + clip.height) - visibleBoard.y);
  if (visibleBoard.width && visibleBoard.height) expect(boxesOverlap(footer, visibleBoard)).toBe(false);
  return { x: button.x - viewport.x, y: button.y - viewport.y };
}

async function attackCues(cell) {
  return cell.evaluate(node => {
    const cross = getComputedStyle(node, '::before');
    const frame = getComputedStyle(node, '::after');
    const [r, g, b] = (frame.borderTopColor.match(/\d+/g) || []).map(Number);
    return {
      crossVisible: cross.content !== 'none' && cross.display !== 'none' && cross.visibility !== 'hidden' && Number(cross.opacity) > 0,
      crossOpacity: Number(cross.opacity),
      redFrame: frame.content !== 'none' && frame.borderTopStyle !== 'none' &&
        parseFloat(frame.borderTopWidth) >= 2 && r > g * 1.18 && r > b * 1.18,
    };
  });
}

async function expectAttackCues(enemy, empty) {
  await expect(enemy).toHaveClass(/\battack\b/);
  await expect(enemy).not.toHaveClass(/attack-blocked/);
  expect((await attackCues(enemy)).redFrame).toBe(true);
  await expect(empty).toHaveClass(/attack-range-empty/);
  const cues = await attackCues(empty);
  expect(cues.crossVisible).toBe(true);
  expect(cues.crossOpacity).toBeLessThan(0.65);
  expect(cues.redFrame).toBe(false);
}

async function leaveExperience(page) {
  const skip = page.locator('#experienceSkip');
  if (await skip.isVisible()) await skip.click();
  const continueSkill = page.locator('#skillIntroContinue');
  while (await continueSkill.isVisible()) await continueSkill.click();
}

async function assertNextStory(page, title) {
  await leaveExperience(page);
  await page.locator('#resultNext').click();
  await expect(page.locator('#camp')).toBeVisible();
  await page.locator('#campContinue').click();
  await page.locator('#storySkip').click();
  await expect(page.locator('#storyTitle')).toContainText(title);
}

const storyBattleChoices = [
  { level: 75, chapter: 13, title: '定軍山爭高地', variant: '戰棋搶定軍山高地', lead: '黃忠', next: '漢中歸劉' },
  { level: 124, chapter: 21, title: '劍閣守關', variant: '塔防守劍閣', lead: '姜維', next: '陰平越險' },
  { level: 31, chapter: 6, title: '宛城退路', variant: '戰棋典韋斷後', lead: '典韋', next: '陳地迎敵' },
  { level: 60, chapter: 11, title: '江陵撤守', variant: '塔防守江陵再撤', lead: '曹操', next: '鄴城新訊' },
  { level: 98, chapter: 17, title: '箕谷收兵', variant: '戰棋趙雲斷後', lead: '趙雲', next: '陳倉糧盡' },
  { level: 138, chapter: 24, title: '西陵守圍', variant: '塔防陸抗守雙線', lead: '陸抗', next: '襄陽交印' },
  { level: 99, chapter: 17, title: '陳倉糧盡', variant: '戰棋攻城再撤', next: '武都陰平' },
  { level: 140, chapter: 24, title: '益州備舟', variant: '水戰戰棋運糧', deployment: '護送三批軍糧', next: '西陵順流' },
];

test('Story choice Dingjun waits for Huang Zhong to hold the high ground before the charge', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const stage = storyBattleChoices[0];
  await openCampaign(page, stage.level);
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const end = action(frame, 'end');
  const stats = frame.locator('#stats');
  const content = frame.locator('#tactics-content');
  const hud = frame.locator('#tactics-hud');
  const hp = hud.locator('#tactics-hp');
  const mp = hud.locator('#tactics-mp');
  const skillInfo = hud.locator('#tactics-skill-info');
  const dialog = frame.locator('#tactics-skill-info-dialog');
  const hint = frame.locator('#tactics-hint');
  const attack = frame.locator('#tactics-attack');
  const skill = frame.locator('#tactics-skill');
  const cancel = frame.locator('#tactics-cancel');
  const defender = cell(31);
  const shield = defender.locator('.tactics-protection-shield');
  const ridge = cell(28).locator('.ridge-mark');
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const useSkill = async index => {
    await press(skill);
    await press(cell(index));
    await expect(end).toBeEnabled();
  };

  await expect(frame.locator('#objective')).toContainText('等法正下令');
  await expect(cell(28)).toHaveAccessibleName(/金色高地/);
  await expect(ridge).toHaveAttribute('data-state', 'waiting');
  await expect(hud.locator('#tactics-hud-name')).toHaveText('黃忠');
  await expect(hp).toHaveText('20/20');
  await expect(mp).toHaveText('10/10');
  await expect(shield).toBeVisible();
  await expect(shield).toHaveText('擋');
  const initialEndSlot = await fixedEndSlot(page, frame);
  await content.evaluate(section => { section.scrollTop = section.scrollHeight; });
  await expect(hud.locator('#tactics-hp-bar')).toBeInViewport({ ratio: 0.95 });
  await expect(hud.locator('#tactics-mp-bar')).toBeInViewport({ ratio: 0.95 });
  await expect(skillInfo).toBeInViewport();
  expect(await fixedEndSlot(page, frame)).toEqual(initialEndSlot);
  await press(cell(28));
  await expect(cell(28)).toHaveAccessibleName(/黃忠/);
  await expect(ridge).toHaveAttribute('data-state', 'holding');
  await expect(stats).toContainText('法正號令 未到');
  await expect(defender).toHaveClass(/attack-blocked/);
  expect(await attackCues(defender)).toMatchObject({ redFrame: false, crossVisible: false });
  expect(await attackCues(cell(30))).toMatchObject({ redFrame: false, crossVisible: true });
  await press(defender);
  await expect(hint).toContainText('−0 生命（等法正下令）');
  await expect(hint).toContainText('讓黃忠在高地守過敵軍回合');
  await expect(frame.locator('#tactics-intel')).toContainText('夏侯淵會擋住攻擊');
  await expect(attack).toBeDisabled();
  await press(cancel);
  await press(attack);
  await press(defender);
  await expect(hint).toContainText('−0 生命（等法正下令）');
  await expect(attack).toHaveAttribute('aria-pressed', 'true');
  await expect(cell(28)).not.toHaveClass(/\bspent\b/);
  await press(cancel);
  await press(skill);
  await expect(defender).not.toHaveClass(/\bskill-target\b/);
  await press(defender);
  await expect(hint).toContainText('−0 生命（等法正下令）');
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(mp).toHaveText('10/10');
  await expect(cell(28)).not.toHaveClass(/\bspent\b/);
  await press(cancel);
  await expect(defender).toHaveAccessibleName(/夏侯淵生命 19\/19/);
  await select('法正');
  await expect(hud.locator('#tactics-hud-name')).toHaveText('法正');
  await expect(hp).toHaveText('18/18');
  await press(cell(19));
  await useSkill(28);
  await select('劉備');
  await press(cell(27));
  await press(end);
  await expect(stats).toContainText('法正號令 已到');
  await expect(frame.locator('#message')).toContainText('法正下令');
  await expect(ridge).toHaveAttribute('data-state', 'done');

  await select('黃忠');
  await expect(shield).toHaveCount(0);
  await expectAttackCues(defender, cell(29));
  expect(await fixedEndSlot(page, frame)).toEqual(initialEndSlot);
  await press(skill);
  await expect(defender).toHaveClass(/\bskill-target\b/);
  await press(skillInfo);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#tactics-skill-info-title')).toHaveText(/黃忠.*高地一箭/);
  await expect(dialog.locator('#tactics-skill-info-detail')).toHaveText(/射程 4 格.*傷害 8.*高地再多打 1 點/);
  await expect(dialog.locator('#tactics-skill-info-cost')).toHaveText('消耗 5 MP');
  await press(dialog.getByRole('button', { name: '關閉', exact: true }));
  await expect(dialog).toBeHidden();
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(mp).toHaveText('10/10');
  await press(defender);
  await expect(end).toBeEnabled();
  await expect(mp).toHaveText('5/10');
  await expect(defender).toHaveAccessibleName(/夏侯淵生命 10\/19/);
  await select('法正');
  await useSkill(28);
  await press(end);
  await select('黃忠');
  await useSkill(31);
  await expect(cell(31)).toHaveAccessibleName(/夏侯淵生命 1\/19/);
  await select('劉備');
  await useSkill(28);
  await press(end);
  await select('黃忠');
  await press(cell(31));
  await press(frame.locator('#tactics-attack'));
  await expect(action(frame, 'report')).toBeHidden();

  // Rotate attacks to clear the surviving guards before they wear down the front line.
  for (let round = 0; round < 4 && await action(frame, 'report').isHidden(); round++) {
    await press(end);
    for (const hero of ['黃忠', '法正', '劉備']) {
      if (await action(frame, 'report').isVisible()) break;
      await select(hero);
      const target = frame.locator('.cell.hostile.attack-range').first();
      if (await target.count()) {
        await press(target);
        await press(frame.locator('#tactics-attack'));
      }
    }
  }
  await expect(action(frame, 'report')).toBeVisible();
  await expect(frame.locator('#message')).toContainText('過關！');
  await press(action(frame, 'report'));
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 75, coins: 480, heroGrowth: { huangzhong: { xp: 20 } } });
  await assertNextStory(page, stage.next);
});

test('Story choice Dingjun withholds the order after undo and when another general holds the ridge', async ({ page }, info) => {
  const stage = storyBattleChoices[0];
  await openCampaign(page, stage.level);
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const stats = frame.locator('#stats');
  const end = action(frame, 'end');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=75'));
  // Keep the skirmish positions stable while testing the action and the enemy round.
  await child.evaluate(() => { for (const foe of game.units.filter(unit => unit.side === 'enemy')) foe.walk = 0; });

  await press(cell(28));
  await expect(cell(28)).toHaveAccessibleName(/黃忠/);
  await press(frame.locator('#tactics-cancel'));
  await expect(cell(25)).toHaveAccessibleName(/黃忠/);
  await select('法正');
  await press(cell(27));
  await press(end);
  await expect(stats).toContainText('回合 2/9');
  await expect(stats).toContainText('法正號令 未到');

  await press(cell(28));
  await expect(cell(28)).toHaveAccessibleName(/法正/);
  await press(end);
  await expect(stats).toContainText('回合 3/9');
  await expect(stats).toContainText('法正號令 未到');

  await press(cell(20));
  await select('黃忠');
  await press(cell(28));
  await press(end);
  await expect(frame.locator('#tactics-intel')).toHaveText('敵軍行動中');
  await expect(stats).toContainText('法正號令 未到');
  await expect(stats).toContainText('回合 4/9');
  await expect(stats).toContainText('法正號令 已到');
});

async function pressJiangeCenter(page, info, target) {
  await target.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await target.boundingBox();
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  if (info.project.use.hasTouch) await page.touchscreen.tap(centerX, centerY);
  else await page.mouse.click(centerX, centerY);
}

test('Story choice Jiange uses the ridge range bonus and Jiang Wei to clear all four waves', async ({ page }, info) => {
  test.setTimeout(125_000);
  const stage = storyBattleChoices[1];
  await openCampaign(page, stage.level);
  const time = new Date('2026-12-10T03:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const wave = action(frame, 'wave');
  const jiangWei = cell(19);
  const shortcut = frame.locator('.defense-shortcut[data-position="19"]');
  const commandAction = frame.locator('#command-action');
  const supplies = frame.locator('#stats span').filter({ hasText: /^軍資 / }).locator('b');
  await expect(frame.locator('.ridge-position')).toHaveCount(2);
  await expect(frame.locator('.defense-choke')).toHaveCount(3);
  await press(cell(17));
  await press(frame.getByRole('dialog').getByRole('button', { name: '箭塔 45', exact: true }));
  await expect(frame.locator('#command-detail')).toContainText('射程 +1 格');
  await expect(cell(20)).toHaveClass(/tower-range/);
  await press(cell(19));
  await expect(cell(22)).not.toHaveClass(/tower-range/);
  await press(cell(17));
  await press(frame.locator('#command-action'));
  await press(frame.locator('#command-cancel'));

  const orders = [ [[19, '姜維 50']], [[36, '破甲弩 60']], [[17], [19]], [[33, '箭塔 45']] ];
  for (const [index, placements] of orders.entries()) {
    const number = index + 1;
    await expect(wave).toHaveText(`迎接第 ${number} 波`);
    for (const [position, name] of placements) {
      if (position !== 19 || name) {
        await placeDefense(frame, press, position, name);
        continue;
      }
      await expect(shortcut).toHaveAttribute('data-state', 'waiting');
      await expect(shortcut).toBeDisabled();
      await expect(shortcut).toHaveCSS('pointer-events', 'none');
      const before = Number(await supplies.textContent());
      await pressJiangeCenter(page, info, jiangWei);
      await expect(frame.locator('#command-title')).toHaveText('姜維 · 1 級');
      await expect(commandAction).toHaveText('升級 30 軍資');
      await press(commandAction);
      await expect(supplies).toHaveText(String(before - 30));
      await expect(commandAction).toBeDisabled();
      await expect(jiangWei).toHaveAccessibleName(/姜維 2 級/);
      await expect(shortcut).toHaveAttribute('data-state', 'waiting');
      await press(frame.locator('#command-cancel'));
    }
    await press(wave);
    if (number === 1) await expect(shortcut).toHaveAccessibleName(/姜維 擋在關口/);
    await finishDefenseWave(page, wave, '四波已守住');
    if (number < orders.length) await expect(action(frame, 'report')).toBeHidden();
  }
  await expect(wave).toHaveText('四波已守住');
  await expect(jiangWei).toHaveAccessibleName(/姜維 2 級/);
  await expect(frame.locator('#stats')).toContainText('擊退 33');
  await expect(frame.locator('#stats')).toContainText('劍閣 8/8');
  await press(action(frame, 'report'));
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 124, coins: 480, heroGrowth: { jiangwei: { xp: 20 } } });
  await assertNextStory(page, stage.next);
});

test('Story choice Jiange ridge arrows hit a moving enemy still on a highlighted edge tile', async ({ page }, info) => {
  const stage = storyBattleChoices[1];
  await openCampaign(page, stage.level);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  await placeDefense(frame, press, 17, '箭塔 45');
  await press(frame.locator('.cell').nth(17));
  await expect(frame.locator('.cell').nth(28)).toHaveClass(/tower-range/);
  await expect(frame.locator('.cell').nth(29)).not.toHaveClass(/tower-range/);
  await press(frame.locator('#command-cancel'));
  await press(action(frame, 'wave'));
  await press(action(frame, 'pause'));
  const child = page.frames().find(candidate => candidate.url().includes('campaign=124'));
  // Keep the enemy near the edge of the highlighted tile, between two tile centers.
  await child.evaluate(() => {
    game.spawnIn = 100;
    game.enemies = [{ kind: 'foot', route: 0, progress: 6.45, hp: 12, maxHp: 12, slows: [] }];
    renderInvaders();
  });
  await page.clock.runFor(400);
  expect(await child.evaluate(() => game.enemies[0].hp)).toBe(12);
  await press(action(frame, 'pause'));
  await page.clock.runFor(20);
  expect(await child.evaluate(() => game.enemies[0].hp)).toBe(8);
});

test('Story choice Jiange ridge crossbow waits until the enemy enters a highlighted tile', async ({ page }, info) => {
  const stage = storyBattleChoices[1];
  await openCampaign(page, stage.level);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const child = page.frames().find(candidate => candidate.url().includes('campaign=124'));
  await child.evaluate(() => { game.wave = 1; render(); });
  await press(cell(36));
  await press(frame.getByRole('dialog').getByRole('button', { name: '破甲弩 60', exact: true }));
  await expect(cell(40)).not.toHaveClass(/tower-range/);
  await expect(cell(41)).toHaveClass(/tower-range/);
  await press(frame.locator('#command-action'));
  await press(frame.locator('#command-cancel'));
  await press(action(frame, 'wave'));
  await child.evaluate(() => {
    game.spawnIn = 100;
    game.enemies = [{ kind: 'foot', route: 1, progress: 0.40, hp: 12, maxHp: 12, slows: [] }];
    renderInvaders();
  });
  await page.clock.runFor(20);
  expect(await child.evaluate(() => game.enemies[0].hp)).toBe(12);
  await page.clock.runFor(300);
  expect(await child.evaluate(() => game.enemies[0].hp)).toBe(6);
});

test('Story choice Jiange Jiang Wei previews, cancels and then slows only the highlighted enemy', async ({ page }, info) => {
  const stage = storyBattleChoices[1];
  await openCampaign(page, stage.level);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  const jiangWei = frame.locator('.cell').nth(19);
  const shortcut = frame.locator('.defense-shortcut[data-position="19"]');
  const marked = frame.locator('.invader.defense-targeted');
  await placeDefense(frame, press, 17, '箭塔 45');
  await placeDefense(frame, press, 19, '姜維 50');
  await press(action(frame, 'wave'));
  const child = page.frames().find(candidate => candidate.url().includes('campaign=124'));
  await child.evaluate(() => {
    game.spawnIn = 100;
    for (const tower of game.towers.values()) tower.wait = 100;
    game.enemies = [0, 1].map(route => ({ kind: 'foot', route, progress: 3, hp: 12, maxHp: 12, slows: [] }));
    renderInvaders();
  });
  await expect(shortcut).toHaveAttribute('data-state', 'ready');
  await expect(shortcut).toHaveCSS('pointer-events', 'auto');
  const { width, height } = page.viewportSize();
  if (width > height && height <= 555) {
    const [tile, badge] = await Promise.all([jiangWei.boundingBox(), shortcut.boundingBox()]);
    expect(Math.abs(badge.x + badge.width / 2 - tile.x - tile.width / 2)).toBeLessThanOrEqual(2);
    expect(badge.y + badge.height / 2).toBeGreaterThan(tile.y + tile.height);
  }
  await pressJiangeCenter(page, info, jiangWei);
  await expect(frame.locator('#command-title')).toHaveText('姜維 · 1 級');
  await expect(frame.locator('#command-action')).toHaveText('升級 30 軍資');
  await expect(shortcut).toHaveAttribute('aria-pressed', 'false');
  await expect(marked).toHaveCount(0);
  await press(frame.locator('#command-cancel'));

  await pressJiangeCenter(page, info, shortcut);
  await expect(shortcut).toHaveAttribute('aria-pressed', 'true');
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute('data-route', '0');
  await expect(frame.locator('#defense-skill-detail')).toContainText('將命中 1 名敵兵。箭塔會補一箭。');
  const combatState = () => child.evaluate(() => game.enemies.map(enemy => ({ hp: enemy.hp, progress: enemy.progress })));
  const before = await combatState();
  await page.clock.runFor(300);
  expect(await combatState()).toEqual(before);
  await press(frame.locator('#command-cancel'));
  await expect(marked).toHaveCount(0);
  await expect(shortcut).toHaveAttribute('data-state', 'ready');
  expect(await combatState()).toEqual(before);

  await pressJiangeCenter(page, info, shortcut);
  await press(frame.getByRole('button', { name: '施放擋在關口', exact: true }));
  await expect(frame.locator('#message')).toContainText('打中 1 名敵兵');
  expect(await combatState()).toEqual([{ ...before[0], hp: 2 }, before[1]]);
  expect(await child.evaluate(() => game.enemies.map(enemy => Math.max(0, ...enemy.slows.filter(Boolean))))).toEqual([2, 0]);
  await expect(shortcut).toHaveAccessibleName(/冷卻 8 秒/);
  await expect(shortcut).toBeDisabled();
  await expect(shortcut).toHaveCSS('pointer-events', 'none');
  await press(action(frame, 'pause'));
  await page.clock.runFor(1300);
  await expect(shortcut).toHaveAccessibleName(/冷卻 8 秒/);
  await press(action(frame, 'pause'));
  await page.clock.runFor(1300);
  await expect(shortcut).toHaveAccessibleName(/冷卻 7 秒/);
  const [slowed, untouched] = await combatState();
  expect(slowed.progress).toBeGreaterThan(before[0].progress);
  expect(slowed.progress).toBeLessThan(untouched.progress);
});

test('Story choice Wancheng holds the rear with Dian Wei and waits for both generals to withdraw', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 31);
  const frame = await openVariant(page, '戰棋典韋斷後', '宛城退路');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const stats = frame.locator('#stats');
  const end = action(frame, 'end');
  const report = action(frame, 'report');
  await expect(cell(28)).toHaveAccessibleName(/典韋的金色守位/);
  await expect(cell(31)).toHaveAccessibleName(/敵軍主將 張繡/);
  await press(cell(17));
  await select('典韋');
  await press(cell(28));
  await press(frame.locator('#tactics-skill'));
  await press(frame.locator('#tactics-skill'));
  await expect(cell(28)).toHaveAccessibleName(/典韋.*有護盾/);
  await press(end);
  await expect(stats).toContainText('斷後 1/2');
  await expect(stats).toContainText('接應 等候');
  await press(end);
  await expect(stats).toContainText('斷後 2/2');
  await expect(stats).toContainText('接應 已到');
  await expect(report).toBeHidden();
  await expect(frame.locator('#tactics-hint')).toContainText('典韋留在金格斷後');
  await press(end);
  await expect(stats).toContainText('回合 4/9');
  await expect(report).toBeHidden();
  await select('曹洪');
  await press(cell(33));
  await expect(cell(33)).toHaveAccessibleName(/曹洪.*左側安全區/);
  await press(end);
  await expect(frame.locator('#message')).toContainText('曹操和曹洪已撤出宛城');
  expect(await savedProgress(page)).toMatchObject({ completed: 30, coins: 400 });
  await press(report);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 31, coins: 480, heroGrowth: { dianwei: { xp: 20 } } });
  await assertNextStory(page, '陳地迎敵');
});

test('Story choice Wancheng resets the hold when Dian Wei leaves and keeps early arrivals waiting', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 31);
  const frame = await openVariant(page, '戰棋典韋斷後', '宛城退路');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const end = action(frame, 'end');
  const stats = frame.locator('#stats');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=31'));
  // Stop pursuit movement so the battle tests position and round gating independently.
  await child.evaluate(() => { for (const foe of game.units.filter(unit => unit.side === 'enemy')) foe.walk = 0; });
  await press(cell(17));
  await select('曹洪');
  await press(cell(33));
  await select('典韋');
  await press(cell(28));
  await press(end);
  await expect(stats).toContainText('斷後 1/2');
  await press(cell(27));
  await press(end);
  await expect(stats).toContainText('斷後 0/2');
  await expect(stats).toContainText('接應 等候');
  await expect(action(frame, 'report')).toBeHidden();
  await press(cell(28));
  await press(end);
  await expect(stats).toContainText('斷後 1/2');
  await press(end);
  await expect(stats).toContainText('接應 已到');
  await expect(action(frame, 'report')).toBeHidden();
  await press(end);
  await expect(action(frame, 'report')).toBeVisible();
});

test('Story choice Wancheng waits for Cao Cao when Cao Hong has already returned', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 31);
  const frame = await openVariant(page, '戰棋典韋斷後', '宛城退路');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const end = action(frame, 'end');
  const stats = frame.locator('#stats');
  const report = action(frame, 'report');
  await select('曹洪');
  await press(cell(33));
  await select('典韋');
  await press(cell(28));
  await press(end);
  await expect(stats).toContainText('斷後 1/2');
  await press(end);
  await expect(stats).toContainText('接應 已到');
  await press(end);
  await expect(stats).toContainText('回合 4/9');
  await expect(cell(19)).toHaveAccessibleName(/曹操/);
  await expect(report).toBeHidden();
  await select('曹操');
  await press(cell(17));
  await expect(cell(17)).toHaveAccessibleName(/曹操.*左側安全區/);
  await expect(report).toBeHidden();
  await press(end);
  await expect(report).toBeVisible();
  await expect(frame.locator('#message')).toContainText('曹操和曹洪已撤出宛城');
});

test('Story choice Jiangling holds three waves and waits for the player to order withdrawal', async ({ page }, info) => {
  test.setTimeout(125_000);
  await openCampaign(page, 60);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守江陵再撤', '江陵撤守');
  const press = target => tapOrClick(info, target);
  const wave = action(frame, 'wave');
  const report = action(frame, 'report');
  const orders = [[[19, '曹仁 50'], [20, '箭塔 45']], [[36, '破甲弩 60']], [[20], [36]]];
  await expect(frame.locator('#objective')).toContainText('城門受損可修兩次');
  for (const [index, placements] of orders.entries()) {
    await expect(wave).toHaveText(`迎接第 ${index+1} 波`);
    for (const [position, name] of placements) await placeDefense(frame, press, position, name);
    await press(wave);
    if (index === 0) await expect(frame.locator('.defense-shortcut[data-position="19"]')).toHaveAccessibleName(/曹仁 鐵盾阻敵/);
    await expect(report).toBeHidden();
    await finishDefenseWave(page, wave, '全軍撤離');
  }
  await expect(frame.locator('#defense-wave-name')).toHaveText('接應隊到了');
  await expect(frame.locator('#stats')).toContainText('波次 3/3');
  const gate = await frame.locator('#defense-gate-hp').getAttribute('value');
  await page.clock.runFor(5000);
  await expect(wave).toHaveText('全軍撤離');
  await expect(frame.locator('#defense-gate-hp')).toHaveAttribute('value', gate);
  await expect(report).toBeHidden();
  expect(await savedProgress(page)).toMatchObject({ completed: 59, coins: 400 });
  await press(wave);
  await expect(wave).toHaveText('撤離完成');
  await press(report);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 60, coins: 480, heroGrowth: { caoren: { xp: 20 } } });
  await assertNextStory(page, '鄴城新訊');
});

test('Story choice Jiangling Cao Ren previews, cancels and slows only the highlighted enemy', async ({ page }, info) => {
  await openCampaign(page, 60);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守江陵再撤', '江陵撤守');
  const press = target => tapOrClick(info, target);
  const cell = position => frame.locator('.cell').nth(position);
  const shortcut = frame.locator('.defense-shortcut[data-position="19"]');
  const marked = frame.locator('.invader.defense-targeted');
  const cast = frame.getByRole('button', { name: '施放鐵盾阻敵', exact: true });
  await placeDefense(frame, press, 19, '曹仁 50');
  await placeDefense(frame, press, 20, '箭塔 45');
  await press(action(frame, 'wave'));
  const child = page.frames().find(candidate => candidate.url().includes('campaign=60'));
  // Isolate one in-range attacker and one outside the skill range from auto-fire.
  await child.evaluate(() => {
    game.spawnIn = 100;
    for (const tower of game.towers.values()) tower.wait = 100;
    game.enemies = [0, 1].map(route => ({ kind: 'foot', route, progress: 3, hp: 12, maxHp: 12, slows: [] }));
    renderInvaders();
  });
  const combatState = () => child.evaluate(() => game.enemies.map(enemy => ({
    hp: enemy.hp, progress: enemy.progress, slow: Math.max(0, ...enemy.slows.filter(Boolean)),
  })));
  const before = await combatState();
  await press(shortcut);
  await expect(cast).toBeEnabled();
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute('data-route', '0');
  await expect(cell(18)).toHaveClass(/defense-skill-range/);
  await expect(cell(34)).not.toHaveClass(/defense-skill-range/);
  await expect(frame.locator('#defense-skill-detail')).toContainText('將命中 1 名敵兵。箭塔會補一箭。');
  await page.clock.runFor(300);
  await press(frame.locator('#command-cancel'));
  await expect(marked).toHaveCount(0);
  await expect(shortcut).toHaveAttribute('data-state', 'ready');
  expect(await combatState()).toEqual(before);

  await press(shortcut);
  await press(cast);
  await expect(marked).toHaveCount(0);
  await expect(frame.locator('#message')).toContainText('曹仁使出「鐵盾阻敵」，打中 1 名敵兵');
  await expect(frame.locator('#defense-support-cue')).toHaveText('曹仁拖慢敵兵，箭塔補射一箭！');
  expect(await combatState()).toEqual([{ ...before[0], hp: 2, slow: 2 }, before[1]]);
  await expect(shortcut).toHaveAccessibleName(/冷卻 8 秒/);
});

test('Story choice Jiangling pauses gate damage, allows two repairs and loses before relief if breached', async ({ page }, info) => {
  await openCampaign(page, 60);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守江陵再撤', '江陵撤守');
  const press = target => tapOrClick(info, target);
  const gate = frame.locator('#defense-gate-hp');
  const wave = action(frame, 'wave');
  const repair = action(frame, 'repair');
  const pause = action(frame, 'pause');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=60'));
  await expect(repair).toBeDisabled();
  await press(wave);
  await press(pause);
  const advancingSiege = () => child.evaluate(() => {
    game.spawnIn = 100;
    game.enemies.push({kind:'siege',route:1,progress:roads[1].length-1.01,hp:20,maxHp:20,slows:[]});
  });
  await advancingSiege();
  await page.clock.runFor(200);
  await expect(gate).toHaveAttribute('value', '10');
  await press(pause);
  await page.clock.runFor(100);
  await expect(gate).toHaveAttribute('value', '8');
  await advancingSiege();
  await page.clock.runFor(100);
  await expect(gate).toHaveAttribute('value', '6');
  await press(repair);
  await expect(gate).toHaveAttribute('value', '9');
  await expect(repair).toHaveText('修補城門 ×1');
  await press(repair);
  await expect(gate).toHaveAttribute('value', '10');
  await expect(repair).toHaveText('修補城門 ×0');
  await advancingSiege();
  await page.clock.runFor(100);
  await expect(gate).toHaveAttribute('value', '8');
  await expect(repair).toBeDisabled();
  await child.evaluate(() => { game.wave = 3; game.gateHp = 2; game.spawned = defenseWaves().at(-1).units.length; });
  await advancingSiege();
  await page.clock.runFor(100);
  await expect(wave).toHaveText('城門失守');
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'defeat');
  await expect(page.locator('#resultEarned')).toHaveText('+0');
  expect(await savedProgress(page)).toMatchObject({ completed: 59, coins: 400 });
});

test('Story choice Jigu covers Deng Zhi through two escorts and waits for Zhao Yun to return', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 98);
  const frame = await openVariant(page, '戰棋趙雲斷後', '箕谷收兵');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const end = action(frame, 'end');
  const escort = action(frame, 'mission');
  const report = action(frame, 'report');
  const stats = frame.locator('#stats');
  const green = frame.locator('.cell.mission-safe');
  const guard = cell(28).locator('.rear-guard-mark');
  const leftBehind = cell(28).locator('.retreat-ring');
  await expect(cell(28)).toHaveAccessibleName(/趙雲的金色守位/);
  await expect(guard).toHaveAttribute('data-state', 'waiting');
  await expect(guard).toHaveText('斷後');
  await expect(cell(19).locator('.escort-army')).toBeVisible();
  await expect(green).toHaveCount(0);
  await expect(leftBehind).toBeHidden();
  await expect(escort).toBeDisabled();
  await press(cell(28));
  await expect(cell(28)).toHaveAccessibleName(/趙雲生命/);
  await expect(guard).toHaveAttribute('data-state', 'holding');
  await select('鄧芝');
  await press(cell(18));
  await press(escort);
  await expect(cell(18)).toHaveAccessibleName(/上方後隊.*跟隨護衛/);
  await expect(cell(18).locator('.escort-army.following')).toBeVisible();
  await press(end);
  await expect(stats).toContainText('趙雲掩護 完成');
  await expect(guard).toHaveAttribute('data-state', 'done');
  await expect(guard).toHaveText('已掩護');
  await expect(green).toHaveCount(0);
  await expect(leftBehind).toBeHidden();
  await press(cell(17));
  await press(end);
  await expect(stats).toContainText('回合 3/10');
  await expect(stats).toContainText('後隊 0/2');
  await expect(green).toHaveCount(12);
  await expect(cell(0).locator('.retreat-exit-label')).toBeVisible();
  await expect(leftBehind).toBeVisible();
  await expect(cell(17)).toHaveClass(/mission-safe/);
  await expect(cell(17).locator('.retreat-ring')).toBeHidden();
  await press(end);
  await expect(stats).toContainText('後隊 1/2');
  await press(cell(34));
  await expect(cell(34)).toHaveAccessibleName(/鄧芝/);
  await press(escort);
  await expect(cell(34)).toHaveAccessibleName(/下方後隊.*跟隨護衛/);
  await expect(cell(34).locator('.escort-army.following')).toBeVisible();
  await expect(cell(34).locator('.retreat-ring')).toBeVisible();
  await press(end);
  await press(cell(33));
  await expect(cell(33).locator('.retreat-ring')).toBeHidden();
  await press(end);
  await expect(stats).toContainText('後隊 2/2');
  await expect(report).toBeHidden();
  await select('趙雲');
  await press(cell(25));
  await expect(cell(25)).toHaveAccessibleName(/趙雲.*左側安全區/);
  await expect(leftBehind).toBeHidden();
  await expect(report).toBeHidden();
  await press(frame.locator('#tactics-cancel'));
  await expect(leftBehind).toBeVisible();
  await expect(report).toBeHidden();
  await press(cell(25));
  await expect(cell(25)).toHaveAccessibleName(/趙雲.*左側安全區/);
  await press(end);
  await expect(frame.locator('#message')).toContainText('趙雲和鄧芝也撤回漢中');
  await press(report);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 98, coins: 480, heroGrowth: { zhaoyun: { xp: 20 }, dengzhi: { xp: 20 } } });
  await assertNextStory(page, '陳倉糧盡');
});

test('Story choice Jigu separates attack cues from the guard and escort and keeps vitals visible', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 98);
  const frame = await openVariant(page, '戰棋趙雲斷後', '箕谷收兵');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const guardPost = cell(28);
  const rearParty = cell(19);
  const pursuer = cell(29);
  const hud = frame.locator('#tactics-hud');
  const hp = hud.locator('#tactics-hp');
  const mp = hud.locator('#tactics-mp');
  const skill = frame.locator('#tactics-skill');
  const infoButton = frame.locator('#tactics-skill-info');
  const dialog = frame.locator('#tactics-skill-info-dialog');
  const content = frame.locator('#tactics-content');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=98'));

  await expect(guardPost).toHaveAccessibleName(/趙雲的金色守位/);
  await expect(guardPost.locator('.rear-guard-mark')).toBeVisible();
  expect((await attackCues(guardPost)).redFrame).toBe(false);
  await expect(rearParty.locator('.escort-army')).toBeVisible();
  expect((await attackCues(rearParty)).redFrame).toBe(false);
  await expect(hp).toHaveText('27/27');
  await expect(mp).toHaveText('10/10');
  const initialSlot = await fixedEndSlot(page, frame);
  await content.evaluate(section => { section.scrollTop = section.scrollHeight; });
  await expect(hud.locator('#tactics-hp-bar')).toBeInViewport({ ratio: 0.95 });
  await expect(hud.locator('#tactics-mp-bar')).toBeInViewport({ ratio: 0.95 });
  expect(await fixedEndSlot(page, frame)).toEqual(initialSlot);
  await press(frame.locator('#tactics-close'));
  await expect(frame.locator('#tactics-popup')).toBeHidden();
  await expect(hud).toBeInViewport();

  await child.evaluate(() => { game.turn = 3; render(); });
  await expect(frame.locator('.cell.mission-safe')).toHaveCount(0);
  await press(guardPost);
  await expect(guardPost).toHaveAccessibleName(/趙雲生命.*趙雲的金色守位/);
  await child.evaluate(() => {
    game.units.find(unit => unit.side === 'enemy').position = cellAt(5, 3);
    render();
  });
  await expectAttackCues(pursuer, cell(20));
  await expect(guardPost.locator('.rear-guard-mark')).toHaveAttribute('data-state', 'holding');
  await expect(rearParty.locator('.escort-army')).toBeVisible();
  await press(frame.locator('#tactics-open'));
  await press(skill);
  await expect(pursuer).toHaveClass(/skill-target/);
  expect((await attackCues(pursuer)).redFrame).toBe(false);
  await press(infoButton);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#tactics-skill-info-title')).toContainText(/趙雲.*子龍開路/);
  await expect(dialog.locator('#tactics-skill-info-detail')).toHaveText(/相距 2 格內.*傷害 7/);
  await expect(dialog.locator('#tactics-skill-info-cost')).toHaveText(/消耗\s*4\s*MP/);
  await press(dialog.getByRole('button', { name: '關閉', exact: true }));
  await expect(dialog).toBeHidden();
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(mp).toHaveText('10/10');
  await press(pursuer);
  await expect(pursuer).toHaveAccessibleName(/魏軍追兵生命 2\/9/);
  await expect(mp).toHaveText('6/10');
  await press(frame.locator('#roster').getByRole('button', { name: '鄧芝', exact: true }));
  await expect(hud.locator('#tactics-hud-name')).toHaveText('鄧芝');
  await expect(hp).toHaveText('22/22');
  await expect(mp).toHaveText('10/10');
  expect(await fixedEndSlot(page, frame)).toEqual(initialSlot);
  await press(action(frame, 'end'));
  await expect(frame.locator('#stats')).toContainText('回合 4/10');
  await expect(frame.locator('#message')).toContainText('可以撤離了');
  await expect(frame.locator('.cell.mission-safe')).toHaveCount(12);
  await expect(guardPost.locator('.rear-guard-mark')).toHaveAttribute('data-state', 'done');
  await press(frame.locator('#roster').getByRole('button', { name: '趙雲', exact: true }));
  await expect(frame.locator('#tactics-intel')).toContainText('撤離已開放');
});

test('Story choice Xiling defends both lines through three real waves with Lu Kang', async ({ page }, info) => {
  test.setTimeout(125_000);
  await openCampaign(page, 138);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防陸抗守雙線', '西陵守圍');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const wave = action(frame, 'wave');
  const report = action(frame, 'report');
  const orders = [[[19, '陸抗 50'], [17, '箭塔 45'], [36, '箭塔 45']], [[37, '破甲弩 60']], [[17], [19]]];
  await expect(cell(15)).toHaveAccessibleName(/內圍防線/);
  await expect(cell(47)).toHaveAccessibleName(/外線防線/);
  await expect(frame.locator('#stats')).toContainText('內圍 6/6');
  await expect(frame.locator('#stats')).toContainText('外線 7/7');
  await expect(frame.locator('#defense-routes')).toContainText('內圍 · 步闡部');
  await expect(frame.locator('#defense-routes')).toContainText('外線 · 晉軍援兵');
  for (const [index, placements] of orders.entries()) {
    await expect(wave).toHaveText(`迎接第 ${index+1} 波`);
    for (const [position, name] of placements) await placeDefense(frame, press, position, name);
    await press(wave);
    if(index===0)await expect(frame.locator('.defense-shortcut[data-position="19"]')).toHaveAccessibleName(/陸抗 西陵固陣/);
    await expect(report).toBeHidden();
    await finishDefenseWave(page, wave, '三波已守住');
  }
  await expect(wave).toHaveText('三波已守住');
  await expect(frame.locator('#stats')).toContainText('波次 3/3');
  expect(await savedProgress(page)).toMatchObject({ completed: 137, coins: 400 });
  await press(report);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 138, coins: 480, heroGrowth: { lukang: { xp: 20 } } });
  await assertNextStory(page, '襄陽交印');
});

test('Story choice Xiling Lu Kang previews and slows enemies on both lines', async ({ page }, info) => {
  await openCampaign(page, 138);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防陸抗守雙線', '西陵守圍');
  const press = target => tapOrClick(info, target);
  await placeDefense(frame, press, 19, '陸抗 50');
  await press(action(frame, 'wave'));
  const child = page.frames().find(candidate => candidate.url().includes('campaign=138'));
  await child.evaluate(() => {
    game.spawnIn = 100;
    game.towers.get(19).wait = 100;
    game.enemies = [[2, 3], [3, 3], [3, 0]].map(([route, progress]) => ({
      kind: 'foot', route, progress, hp: 12, maxHp: 12, slows: [],
    }));
    renderInvaders();
  });
  const shortcut = frame.locator('.defense-shortcut[data-position="19"]');
  const marked = frame.locator('.invader.defense-targeted');
  const combatState = () => child.evaluate(() => game.enemies.map(enemy => ({
    hp: enemy.hp, progress: enemy.progress, slow: Math.max(0, ...enemy.slows.filter(Boolean)),
  })));
  const before = await combatState();
  await press(shortcut);
  await expect(marked).toHaveCount(2);
  await expect(marked.nth(0)).toHaveAttribute('data-route', '2');
  await expect(marked.nth(1)).toHaveAttribute('data-route', '3');
  await page.clock.runFor(300);
  await press(frame.locator('#command-cancel'));
  await expect(marked).toHaveCount(0);
  await expect(shortcut).toHaveAttribute('data-state', 'ready');
  expect(await combatState()).toEqual(before);
  await press(shortcut);
  await press(frame.getByRole('button', { name: '施放西陵固陣', exact: true }));
  await expect(frame.locator('#message')).toContainText('陸抗使出「西陵固陣」，打中 2 名敵兵');
  expect(await combatState()).toEqual([{ ...before[0], hp: 6, slow: 2 }, { ...before[1], hp: 6, slow: 2 }, before[2]]);
  await expect(shortcut).toHaveAccessibleName(/冷卻 8 秒/);
});

test('Story choice Xiling tracks separate breaches and loses when either line falls', async ({ page }, info) => {
  await openCampaign(page, 138);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防陸抗守雙線', '西陵守圍');
  const press = target => tapOrClick(info, target);
  const wave = action(frame, 'wave');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=138'));
  await press(wave);
  // Move active units to the end of their own tracks to exercise each breach.
  const breach = route => child.evaluate(route => {
    game.spawnIn = 100;
    game.enemies.push({kind:'siege',route,progress:defenseRoad(route).length-1.01,hp:20,maxHp:20,slows:[]});
  }, route);
  await breach(2);
  await page.clock.runFor(100);
  await expect(frame.locator('#stats')).toContainText('內圍 4/6');
  await expect(frame.locator('#stats')).toContainText('外線 7/7');
  await breach(3);
  await page.clock.runFor(100);
  await expect(frame.locator('#stats')).toContainText('內圍 4/6');
  await expect(frame.locator('#stats')).toContainText('外線 5/7');
  await breach(2);
  await breach(2);
  await page.clock.runFor(100);
  await expect(wave).toHaveText('防線失守');
  await expect(frame.locator('#message')).toContainText('內圍已失守');
  await expect(frame.locator('#stats')).toContainText('外線 5/7');
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'defeat');
  expect(await savedProgress(page)).toMatchObject({ completed: 137, coins: 400 });
});

test('Story choice Chencang refreshes target cues after movement, undo, and a unit change', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 99);
  const frame = await openVariant(page, '戰棋攻城再撤', '陳倉糧盡');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const attack = frame.locator('#tactics-attack');
  const skill = frame.locator('#tactics-skill');
  const mp = frame.locator('#tactics-hud #tactics-mp');
  const hint = frame.locator('#tactics-hint');
  const shield = cell(31).locator('.tactics-protection-shield');

  await expect(cell(18)).toHaveClass(/\bselected\b/);
  await expect(cell(21)).not.toHaveClass(/(?:^|\s)attack(?:\s|$)/);
  await expect(cell(12)).not.toHaveClass(/attack-range-empty/);
  await expect(cell(20)).toHaveClass(/(?:^|\s)move(?:\s|$)/);
  await expect(shield).toBeVisible();
  expect((await attackCues(cell(31))).redFrame).toBe(false);
  await press(cell(20));
  await expect(cell(20)).toHaveClass(/\bselected\b/);
  await expectAttackCues(cell(21), cell(12));
  const undo = frame.getByRole('button', { name: '撤回移動', exact: true });
  await press(undo);
  await expect(cell(18)).toHaveClass(/\bselected\b/);
  await expect(cell(20)).toHaveClass(/(?:^|\s)move(?:\s|$)/);
  await expect(cell(21)).not.toHaveClass(/(?:^|\s)attack(?:\s|$)/);
  await expect(cell(12)).not.toHaveClass(/attack-range-empty/);
  expect(await attackCues(cell(21))).toMatchObject({ crossVisible: false, redFrame: false });

  await expect(cell(42)).not.toHaveClass(/attack-range-empty/);
  await select('蜀軍弓隊');
  await expect(cell(34)).toHaveClass(/\bselected\b/);
  await expect(frame.locator('#tactics-hud-name')).toHaveText('蜀軍弓隊');
  await expect(cell(42)).toHaveClass(/attack-range-empty/);
  await expect(cell(21)).not.toHaveClass(/(?:^|\s)attack(?:\s|$)/);
  await select('諸葛亮');
  await expect(cell(42)).not.toHaveClass(/attack-range-empty/);
  await press(cell(20));
  await expectAttackCues(cell(21), cell(12));
  await press(cell(21));
  await expect(hint).toContainText('−5 生命');
  await expect(cell(21)).toHaveAccessibleName(/生命 9\/9/);
  await press(attack);
  await expect(cell(21)).toHaveAccessibleName(/生命 4\/9/);
  await expect(cell(20)).toHaveClass(/\bspent\b/);
  await expect(cell(21)).not.toHaveClass(/(?:^|\s)attack(?:\s|$)/);

  await select('蜀軍弓隊');
  await press(cell(19));
  await expectAttackCues(cell(21), cell(12));
  await expect(cell(30)).not.toHaveClass(/(?:^|\s)attack(?:\s|$)/);
  await press(skill);
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(cell(21)).toHaveClass(/\bskill-target\b/);
  await expect(cell(30)).toHaveClass(/\bskill-target\b/);
  await expect(cell(12)).toHaveClass(/\bskill-range\b/);
  await expect(cell(12)).not.toHaveClass(/\bskill-target\b/);
  await expect(frame.locator('.attack-range-empty, .cell.attack')).toHaveCount(0);
  expect((await attackCues(cell(30))).redFrame).toBe(false);

  const skillInfo = frame.locator('#tactics-footer #tactics-skill-info');
  const dialog = frame.locator('#tactics-skill-info-dialog');
  await press(skillInfo);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#tactics-skill-info-title')).toContainText('連射');
  await expect(mp).toHaveText('10/10');
  await press(dialog.getByRole('button', { name: '關閉', exact: true }));
  await expect(dialog).toBeHidden();
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(cell(30)).toHaveClass(/\bskill-target\b/);
  await expect(mp).toHaveText('10/10');
  await press(cell(30));
  await expect(cell(30)).toHaveAccessibleName(/生命 2\/9/);
  await expect(cell(21)).toHaveAccessibleName(/生命 4\/9/);
  await expect(mp).toHaveText('6/10');
  await expect(cell(19)).toHaveClass(/\bspent\b/);
  await expect(frame.locator('.cell.skill-target')).toHaveCount(0);
});

for (const first of ['攻城前陣', '側翼陣地']) {
  test(`Story choice Chencang captures ${first} first and waits for the rear guard`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openCampaign(page, 99);
    const frame = await openVariant(page, '戰棋攻城再撤', '陳倉糧盡');
    const press = target => tapOrClick(info, target);
    const cell = index => frame.locator('.cell').nth(index);
    const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
    const end = action(frame, 'end');
    const claim = action(frame, 'mission');
    const report = action(frame, 'report');
    const intel = frame.locator('#tactics-intel');
    const stats = frame.locator('#stats');
    const flag = index => cell(index).locator('.siege-flag');
    const exit = frame.locator('.retreat-exit-label');
    const pending = frame.locator('.tactics-needs-retreat');
    const content = frame.locator('#tactics-content');
    const attack = async index => {
      await press(cell(index));
      await press(frame.locator('#tactics-attack'));
      await expect(end).toBeEnabled();
    };
    const sideFirst = first === '側翼陣地';
    const order = sideFirst ? ['蜀軍後隊', '諸葛亮'] : ['諸葛亮', '蜀軍後隊'];
    const firstSite = sideFirst ? 29 : 20;
    const secondSite = sideFirst ? 20 : 29;
    await expect(cell(31)).toHaveAccessibleName(/陳倉城牆.*郝昭生命 18\/18.*城牆擋住攻擊/);
    await expect(cell(31).locator('.tactics-protection-shield')).toBeVisible();
    await expect(frame.locator('.siege-site')).toHaveCount(2);
    await expect(flag(20)).toContainText('前陣');
    await expect(flag(29)).toContainText('側翼');
    await expect(flag(20)).toHaveAttribute('data-state', 'ready');
    await expect(flag(29)).toHaveAttribute('data-state', 'ready');
    await expect(exit).toBeHidden();
    await expect(pending).toHaveCount(0);
    const attackSlot = await fixedEndSlot(page, frame);
    await expect(claim).toBeDisabled();
    await press(cell(20));
    await expect(claim).toBeDisabled();
    await expectAttackCues(cell(21), cell(12));
    await attack(21);
    await select('蜀軍弓隊');
    await press(cell(19));
    await attack(21);
    await select('蜀軍後隊');
    await press(cell(28));
    await press(end);
    await expect(cell(29)).toHaveAccessibleName(/魏軍追兵/);
    await select('蜀軍弓隊');
    await attack(29);
    await select('蜀軍後隊');
    await press(cell(29));
    for (const name of order) {
      await select(name);
      await press(claim);
    }
    await press(end);
    await select(order[0]);
    await press(claim);
    await expect(stats).toContainText('陣地 1/2');
    await expect(cell(firstSite)).toHaveAccessibleName(new RegExp(`${first} 2/2.*已守穩`));
    await expect(flag(firstSite)).toHaveAttribute('data-state', 'done');
    await expect(flag(firstSite)).toContainText('✓');
    await expect(flag(secondSite)).toHaveAttribute('data-state', 'ready');
    await select(order[1]);
    await press(claim);
    await expect(stats).toContainText('陣地 2/2');
    await expect(flag(secondSite)).toHaveAttribute('data-state', 'done');
    await expect(flag(secondSite)).toContainText('✓');
    await expect(intel).toContainText('結束回合等接應');
    await expect(frame.locator('.mission-safe')).toHaveCount(0);
    await expect(exit).toBeHidden();
    expect(await fixedEndSlot(page, frame)).toEqual(attackSlot);
    await press(end);
    await expect(intel).toContainText('全員回左側綠格');
    await expect(frame.locator('.mission-safe')).toHaveCount(12);
    await expect(exit).toBeVisible();
    await expect(pending).toHaveCount(3);
    await expect(cell(20)).toHaveAccessibleName(/諸葛亮.*尚未撤回|尚未撤回.*諸葛亮/);
    await expect(cell(19)).toHaveAccessibleName(/蜀軍弓隊.*尚未撤回|尚未撤回.*蜀軍弓隊/);
    await expect(cell(29)).toHaveAccessibleName(/蜀軍後隊.*尚未撤回|尚未撤回.*蜀軍後隊/);
    const [statusBox, rosterBox] = await Promise.all([intel.boundingBox(), frame.locator('#roster').boundingBox()]);
    expect(boxesOverlap(statusBox, rosterBox)).toBe(false);
    const scroll = await content.evaluate(section => {
      const canScroll = section.scrollHeight > section.clientHeight;
      section.scrollTop = section.scrollHeight;
      return { canScroll, top: section.scrollTop };
    });
    if (scroll.canScroll) expect(scroll.top).toBeGreaterThan(0);
    await expect(end).toBeInViewport();
    expect(await fixedEndSlot(page, frame)).toEqual(attackSlot);
    await content.evaluate(section => { section.scrollTop = 0; });
    await select('蜀軍弓隊');
    await press(cell(28));
    const ring = cell(28).locator('.retreat-ring');
    await expect(ring).toBeVisible();
    expect(await ring.evaluate(node => {
      const style = getComputedStyle(node);
      const [red, green, blue] = style.borderTopColor.match(/\d+/g).map(Number);
      return style.borderTopStyle === 'solid' && red > green && green > blue && green > 170;
    })).toBe(true);
    const attackButton = frame.locator('#tactics-attack');
    const skill = frame.locator('#tactics-skill');
    const mp = frame.locator('#tactics-hud #tactics-mp');
    const cancel = frame.locator('#tactics-cancel');
    await expect(cell(31)).toHaveClass(/\battack-blocked\b/);
    await expect(cell(31)).not.toHaveClass(/(?:^|\s)attack(?:\s|$)/);
    expect((await attackCues(cell(31))).redFrame).toBe(false);
    await expect(cell(31).locator('.tactics-protection-shield')).toBeVisible();
    await press(cell(31));
    await expect(frame.locator('#tactics-hint')).toContainText('−0 生命（城牆擋住）');
    await expect(attackButton).toBeDisabled();
    await press(cancel);
    await press(attackButton);
    await press(cell(31));
    await expect(frame.locator('#tactics-hint')).toContainText('−0 生命（城牆擋住）');
    await expect(attackButton).toHaveAttribute('aria-pressed', 'true');
    await expect(cell(28)).not.toHaveClass(/\bspent\b/);
    await press(cancel);
    await press(skill);
    await expect(cell(31)).not.toHaveClass(/\bskill-target\b/);
    await press(cell(31));
    await expect(frame.locator('#tactics-hint')).toContainText('−0 生命（城牆擋住）');
    await expect(skill).toHaveAttribute('aria-pressed', 'true');
    await expect(mp).toHaveText('10/10');
    await expect(cell(28)).not.toHaveClass(/\bspent\b/);
    await press(cancel);
    await expect(cell(31)).toHaveAccessibleName(/郝昭生命 18\/18/);
    await expect(cell(31).locator('.tactics-protection-shield')).toBeVisible();
    await select('諸葛亮');
    await press(cell(17));
    await expect(cell(17)).toHaveAccessibleName(/諸葛亮/);
    await expect(cell(17)).not.toHaveClass(/tactics-needs-retreat/);
    await expect(pending).toHaveCount(2);
    await expect(stats).toContainText('已撤回 1/3 隊');
    await press(end);
    await select('蜀軍弓隊');
    await press(cell(25));
    await expect(cell(25)).toHaveAccessibleName(/蜀軍弓隊/);
    await expect(cell(25)).not.toHaveClass(/tactics-needs-retreat/);
    await expect(pending).toHaveCount(1);
    await expect(stats).toContainText('已撤回 2/3 隊');
    await press(frame.locator('#tactics-cancel'));
    await expect(cell(28)).toHaveClass(/tactics-needs-retreat/);
    await expect(pending).toHaveCount(2);
    await expect(stats).toContainText('已撤回 1/3 隊');
    await press(cell(25));
    await expect(cell(25)).not.toHaveClass(/tactics-needs-retreat/);
    await expect(pending).toHaveCount(1);
    await expect(stats).toContainText('已撤回 2/3 隊');
    await press(end);
    await expect(stats).toContainText('已撤回 2/3 隊');
    await expect(pending.first()).toHaveAccessibleName(/蜀軍後隊/);
    await expect(report).toBeHidden();
    await select('蜀軍弓隊');
    await press(cell(24));
    await select('蜀軍後隊');
    await press(cell(25));
    await expect(pending).toHaveCount(0);
    await expect(stats).toContainText('已撤回 3/3 隊');
    await expect(report).toBeHidden();
    await press(end);
    await expect(frame.locator('#message')).toContainText('陳倉仍由郝昭守著');
    await press(report);
    await expect(page.locator('#resultEarned')).toHaveText('+80');
    expect(await savedProgress(page)).toMatchObject({ completed: 99, coins: 480, heroGrowth: { zhugeliang: { xp: 20 } } });
    await assertNextStory(page, '武都陰平');
  });
}

test('Story choice Yizhou escorts every batch through open water and clears the patrols', async ({ page }, info) => {
  test.setTimeout(130_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 140);
  const frame = await openVariant(page, '水戰戰棋運糧', '益州備舟');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const end = action(frame, 'end');
  const channel = action(frame, 'channel');
  const report = action(frame, 'report');
  const delivered = frame.locator('#cargo-delivered');
  const distance = frame.locator('#cargo-distance');
  const lane = frame.locator('#cargo-channel');
  const intel = frame.locator('#tactics-intel');
  const skill = async (name, tile) => {
    await select(name);
    await press(frame.locator('#tactics-skill'));
    await press(cell(tile));
    await expect(end).toBeEnabled();
  };
  const captain = async tile => {
    await select('王濬');
    await press(cell(tile));
    await expect(cell(tile)).toHaveAccessibleName(/王濬生命/);
  };
  const boat = batch => new RegExp(`第 ${batch} 批糧船`);
  await expect(cell(21)).toHaveAccessibleName(/主航道.*備舟碼頭/);
  await expect(cell(29)).toHaveAccessibleName(/沿岸航道.*備舟碼頭/);
  await expect(cell(17)).toHaveAccessibleName(boat(1));
  await expect(delivered).toHaveText('0／3 批');
  await expect(distance).toHaveText('0／4 格');
  await expect(lane).toHaveText('主航道');
  await skill('晉軍弓船', 13);
  await press(end);
  await expect(intel).toContainText('封航');
  await expect(distance).toHaveText('1／4 格');
  await expect(channel).toHaveText('改走沿岸');
  await expect(cell(26)).toHaveClass(/cargo-switch-target/);
  await press(channel);
  await expect(cell(26)).toHaveAccessibleName(boat(1));
  await expect(lane).toHaveText('沿岸航道');
  await expect(distance).toHaveText('1／4 格');
  await captain(26);
  await skill('王濬', 11);
  await press(end);
  await expect(intel).toContainText(/前面有敵船/);
  await expect(distance).toHaveText('1／4 格');
  await skill('王濬', 27);
  await skill('晉軍弓船', 27);
  await press(end);
  await expect(intel).toContainText('封航');
  await expect(channel).toHaveText('改走主航道');
  await expect(distance).toHaveText('2／4 格');
  await press(channel);
  await captain(19);
  await press(end);
  await expect(cell(20)).toHaveAccessibleName(boat(1));
  await press(end);
  for (const batch of [2, 3]) {
    await expect(delivered).toHaveText(`${batch-1}／3 批`);
    await expect(distance).toHaveText('0／4 格');
    await expect(cell(17)).toHaveAccessibleName(boat(batch));
    await press(channel);
    await captain(24);
    await press(end);
    await expect(cell(26)).toHaveAccessibleName(boat(batch));
    await captain(26);
    await skill('晉軍弓船', 13);
    await press(end);
    await expect(intel).toContainText('封航');
    await expect(channel).toHaveText('改走主航道');
    await expect(cell(19)).toHaveClass(/cargo-switch-target/);
    await press(channel);
    await expect(cell(19)).toHaveAccessibleName(boat(batch));
    await captain(19);
    await skill('王濬', 11);
    await press(end);
    await expect(cell(20)).toHaveAccessibleName(boat(batch));
    await press(end);
  }
  await expect(delivered).toHaveText('3／3 批');
  await expect(distance).toHaveText('4／4 格');
  await expect(frame.locator('#message')).toContainText('王濬整隊');
  await press(report);
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 140, coins: 480 });
  await assertNextStory(page, '西陵順流');
});

test('Story choice Yizhou keeps each batch in place until the channel and escort are ready', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 140);
  const frame = await openVariant(page, '水戰戰棋運糧', '益州備舟');
  const press = target => tapOrClick(info, target);
  const end = action(frame, 'end');
  const channel = action(frame, 'channel');
  const intel = frame.locator('#tactics-intel');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=140'));
  const position = () => child.evaluate(() => [game.cargo.delivered, game.cargo.step, game.cargo.channel]);
  for (const batch of [0, 1, 2]) {
    // Start each batch mid-route with an escort in range of the closed channel.
    await child.evaluate(batch => {
      game.turn = 2;
      Object.assign(game.cargo, { delivered: batch, step: 1, channel: 0 });
      game.units[0].position = cellAt(2,2);
      game.units[2].position = cellAt(0,3);
      for (const unit of game.units.filter(unit => unit.side === 'enemy')) unit.hp = 0;
      render();
    }, batch);
    await expect(intel).toContainText('封航');
    await expect(channel).toHaveText('改走沿岸');
    await press(end);
    expect(await position()).toEqual([batch, 1, 0]);
    await press(channel);
    await expect(intel).toContainText(/等護航.*同一航道/);
    await press(end);
    expect(await position()).toEqual([batch, 1, 1]);
    await press(channel);
    await expect(intel).toContainText(/可以前進|糧船.*前進/);
    await press(end);
    expect(await position()).toEqual([batch, 2, 0]);
  }
  await child.evaluate(() => {
    game.cargo.delivered = game.cargo.batches;
    game.units.find(unit => unit.side === 'enemy').hp = 10;
    checkTactics(true);
    render();
  });
  await expect(intel).toContainText('清退剩下的敵船');
  await expect(action(frame, 'report')).toBeHidden();
  expect(await savedProgress(page)).toMatchObject({ completed: 139, coins: 400 });
});

test('Story choice Yizhou previews the channel switch and leaves the end-turn slot clear', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 140);
  const frame = await openVariant(page, '水戰戰棋運糧', '益州備舟');
  const press = target => tapOrClick(info, target);
  const end = action(frame, 'end');
  const channel = action(frame, 'channel');
  const intel = frame.locator('#tactics-intel');
  const target = frame.locator('.cargo-switch-target');
  const cell = index => frame.locator('.cell').nth(index);
  const child = page.frames().find(candidate => candidate.url().includes('campaign=140'));
  const content = frame.locator('#tactics-content');

  await expect(frame.locator('#cargo-status')).toBeVisible();
  const statusBox = await intel.boundingBox();
  const rosterBox = await frame.locator('#roster').boundingBox();
  expect(statusBox.y + statusBox.height).toBeLessThanOrEqual(rosterBox.y);
  await expect(intel).toContainText(/下回合.*封航/);
  await expect(channel).toHaveText('改走沿岸');
  await expect(target).toHaveCount(1);
  await expect(cell(25)).toHaveClass(/cargo-switch-target/);
  await expect(cell(25)).toHaveAccessibleName(/換道目的格/);
  await press(frame.locator('#roster').getByRole('button', { name: '晉軍弓船', exact: true }));
  await child.evaluate(() => {
    game.units[2].position = cellAt(0, 4);
    render();
  });
  await expectAttackCues(cell(13), cell(12));
  await expect(cell(25)).toHaveClass(/cargo-switch-target/);
  expect((await attackCues(cell(25))).crossVisible).toBe(false);
  await child.evaluate(() => {
    game.units[2].position = cellAt(1, 3);
    render();
  });
  await child.evaluate(() => {
    game.units[0].position = cellAt(0,1);
    render();
  });
  await expect(intel).toContainText(/等護航.*主航道下回合會封航/);
  await expect(cell(25)).toHaveClass(/cargo-switch-target/);
  await child.evaluate(() => {
    game.units[0].position = cargoCell(game.cargo);
    render();
  });
  const forecastSlot = await fixedEndSlot(page, frame);
  const scroll = await content.evaluate(section => {
    const canScroll = section.scrollHeight > section.clientHeight;
    section.scrollTop = section.scrollHeight;
    return { canScroll, top: section.scrollTop };
  });
  if (scroll.canScroll) expect(scroll.top).toBeGreaterThan(0);
  await expect(end).toBeInViewport();
  expect(await fixedEndSlot(page, frame)).toEqual(forecastSlot);
  await content.evaluate(section => { section.scrollTop = 0; });

  await child.evaluate(() => {
    game.turn = 2;
    const blocker = game.units.find(unit => unit.side === 'enemy');
    const escort = actorAt(cargoCell(game.cargo, 1));
    if (escort) escort.position = cellAt(0, 4);
    blocker.position = cargoCell(game.cargo, 1);
    render();
  });
  await expect(intel).toContainText(/另一條航道有敵船/);
  await expect(channel).toBeDisabled();
  await expect(target).toHaveCount(0);
  expect(await fixedEndSlot(page, frame)).toEqual(forecastSlot);

  await child.evaluate(() => {
    game.units.find(unit => unit.side === 'enemy').hp = 0;
    render();
  });
  await expect(channel).toBeEnabled();
  await expect(target).toHaveCount(1);
  await expect(cell(25)).toHaveClass(/cargo-switch-target/);
  await press(channel);
  await expect(frame.locator('#cargo-channel')).toHaveText('沿岸航道');
  await expect(cell(25)).toHaveAccessibleName(/第 1 批糧船/);
  await expect(target).toHaveCount(0);
  expect(await fixedEndSlot(page, frame)).toEqual(forecastSlot);
  await expect(channel).toHaveText('改走主航道');
  await expect(channel).toBeDisabled();
  await expect(intel).toContainText('主航道仍在封航');
  await expect(frame.locator('#cargo-distance')).toHaveText('0／4 格');
  await press(end);
  await expect(channel).toBeEnabled();
  await press(channel);
  await expect(frame.locator('#cargo-channel')).toHaveText('主航道');
  await expect(cell(17)).toHaveAccessibleName(/第 1 批糧船/);
  await expect(frame.locator('#cargo-distance')).toHaveText('0／4 格');
  await press(end);
  await expect(channel).toHaveText('改走沿岸');
  await expect(channel).toBeDisabled();
  await expect(intel).toContainText('沿岸航道仍在封航');
  await expect(frame.locator('#cargo-distance')).toHaveText('1／4 格');
  await expect(target).toHaveCount(0);
});

for (const stage of [
  { level: 99, title: 'Chencang', location: '陳倉糧盡', variant: '戰棋攻城再撤',
    initialHp: '24/24', hero: '諸葛亮', hp: '24/24', skill: '護住撤路', detail: /首擊少 5 點/, ally: '蜀軍弓隊', allyHp: '22/22' },
  { level: 140, title: 'Yizhou', location: '益州備舟', variant: '水戰戰棋運糧',
    initialHp: '28/28', hero: '晉軍弓船', hp: '22/22', skill: '連弩齊射', detail: /射程 4 格.*傷害 7/, target: 13, ally: '王濬', allyHp: '28/28' },
]) {
  test(`Story choice ${stage.title} keeps vitals visible and explains skills without spending MP`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openCampaign(page, stage.level);
    const frame = await openVariant(page, stage.variant, stage.location);
    const press = target => tapOrClick(info, target);
    const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
    const hud = frame.locator('#tactics-hud');
    const hudName = hud.locator('#tactics-hud-name');
    const hp = hud.locator('#tactics-hp');
    const mp = hud.locator('#tactics-mp');
    const content = frame.locator('#tactics-content');
    const popup = frame.locator('#tactics-popup');
    const skill = frame.locator('#tactics-skill');
    const skillInfo = frame.locator('#tactics-footer #tactics-skill-info');
    const dialog = frame.locator('#tactics-skill-info-dialog');
    const closeInfo = dialog.getByRole('button', { name: '關閉', exact: true });

    await expect(hud).toBeInViewport();
    await expect(hp).toHaveText(stage.initialHp);
    await expect(mp).toHaveText('10/10');
    const initialSlot = await fixedEndSlot(page, frame);
    await content.evaluate(section => { section.scrollTop = section.scrollHeight; });
    await expect(hud).toBeInViewport();
    await expect(hud.locator('#tactics-hp-bar')).toBeInViewport({ ratio: 0.95 });
    await expect(hud.locator('#tactics-mp-bar')).toBeInViewport({ ratio: 0.95 });
    await expect(skillInfo).toBeInViewport();
    expect(await fixedEndSlot(page, frame)).toEqual(initialSlot);
    await select(stage.hero);
    await expect(hudName).toHaveText(stage.hero);
    await expect(hp).toHaveText(stage.hp);
    await press(frame.locator('#tactics-close'));
    await expect(popup).toBeHidden();
    await expect(hud).toBeInViewport();
    await expect(hud.locator('#tactics-hp-bar')).toBeInViewport({ ratio: 0.95 });
    await expect(hud.locator('#tactics-mp-bar')).toBeInViewport({ ratio: 0.95 });
    await expect(hp).toHaveText(stage.hp);
    await expect(mp).toHaveText('10/10');
    await press(skillInfo);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('#tactics-skill-info-title')).toContainText(stage.hero);
    await expect(dialog.locator('#tactics-skill-info-title')).toContainText(stage.skill);
    await expect(dialog.locator('#tactics-skill-info-detail')).toHaveText(stage.detail);
    await expect(dialog.locator('#tactics-skill-info-cost')).toHaveText(/消耗\s*4\s*MP/);
    await press(closeInfo);
    await expect(dialog).toBeHidden();
    await expect(popup).toBeHidden();
    await expect(mp).toHaveText('10/10');

    await press(frame.locator('#tactics-open'));
    await press(skill);
    await expect(skill).toHaveAttribute('aria-pressed', 'true');
    await press(skillInfo);
    await expect(dialog).toBeVisible();
    await press(closeInfo);
    await expect(skill).toHaveAttribute('aria-pressed', 'true');
    await expect(mp).toHaveText('10/10');
    await press(stage.target ? frame.locator('.cell').nth(stage.target) : skill);
    await expect(mp).toHaveText('6/10');
    await expect(hud).toBeInViewport();
    await select(stage.ally);
    await expect(hudName).toHaveText(stage.ally);
    await expect(hp).toHaveText(stage.allyHp);
    await expect(mp).toHaveText('10/10');
    expect(await fixedEndSlot(page, frame)).toEqual(initialSlot);
  });
}

for (const stage of storyBattleChoices) {
  test(`Story choice ${stage.title} can return to the original formation and replay without a second reward`, async ({ page }, info) => {
    const old = { ...save(stage.level), weapons: { guanyu: 2 }, battleRecords: { [stage.level]: stage.level === 124 ? 2 : 31 } };
    await page.goto('hero/battle-lab/');
    await page.evaluate(([key, progress]) => localStorage.setItem(key, JSON.stringify(progress)), [campaignKey, old]);
    await page.goto('hero/');
    const press = target => tapOrClick(info, target);
    const select = async () => {
      await page.locator('#chapterPicker').evaluate(node => { node.open = true; });
      await press(page.locator(`#chapterTabs [data-chapter="${stage.chapter}"]`));
      await press(page.locator(`#chapterDots [data-level="${stage.level}"]`));
    };
    await select();
    await openVariant(page, stage.variant, stage.title);
    await press(page.locator('#variantBack'));
    await expect(page.locator('#storySkip')).toHaveText('原版列陣');
    await press(page.locator('#storySkip'));
    if (stage.lead || stage.deployment) {
      await expect(page.locator('#deployment')).toContainText(stage.lead || stage.deployment);
      await press(page.locator('#deploymentStart'));
    }
    await expect(page.locator('#battle')).toBeVisible();
    await expect(page.locator('#battleTitle')).toContainText(stage.title);
    await page.reload();
    await select();
    const frame = await openVariant(page, stage.variant, stage.title);
    const child = page.frames().find(candidate => candidate.url().includes(`campaign=${stage.level}`));
    // Drive only the outcome boundary. The two full battles are exercised above.
    await child.evaluate(() => {
      if (game.mode === 'defense') {
        const waves = defenseWaves();
        game.wave = waves.length;
        game.spawned = waves.at(-1).units.length;
        game.active = true;
        stepDefense(0.016);
      } else if (game.rearGuard) {
        game.rearGuard.held = rearGuardTurns;
        game.rearGuard.heldOn = 2;
        game.turn = 3;
        game.units.find(unit => unit.skill === 'cao').position = cellAt(1,2);
        game.units.find(unit => unit.skill === 'caohong').position = cellAt(1,4);
        checkTactics(true);
        render();
      } else if (game.jiguGuard) {
        game.jiguGuard.covered = true;
        game.turn = retreatTurn;
        for (const party of game.civilians) party.safe = true;
        game.units.find(unit => unit.skill === 'zhaoyun').position = cellAt(1,2);
        game.units.find(unit => unit.skill === 'dengzhi').position = cellAt(1,4);
        checkTactics(true);
        render();
      } else if (game.siege) {
        game.siege.withdraw = true;
        game.units.filter(unit => unit.side === 'ally').forEach((unit, index) => { unit.position = cellAt(1,index+1); });
        checkTactics(true);
        render();
      } else if (game.cargo) {
        game.cargo.delivered = game.cargo.batches;
        for (const unit of game.units.filter(unit => unit.side === 'enemy')) unit.hp = 0;
        checkTactics(true);
        render();
      } else {
        game.ridge.signaled = true;
        for (const unit of game.units.filter(unit => unit.side === 'enemy')) unit.hp = 0;
        checkTactics(true);
        render();
      }
    });
    if (stage.level === 60) await press(frame.getByRole('button', { name: '全軍撤離', exact: true }));
    await press(action(frame, 'report'));
    await expect(page.locator('#resultEarned')).toHaveText('+0');
    await assertNextStory(page, stage.next);
    await page.reload();
    expect(await savedProgress(page)).toMatchObject(old);
  });
}

test('Tong Pass tower defense clears six waves and advances the regular campaign once', async ({ page }, info) => {
  test.setTimeout(125_000);
  await openCampaign(page, 62);
  const time = new Date('2026-12-09T12:30:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守潼關', '潼關相持');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const wave = action(frame, 'wave');
  const place = async (position, name) => {
    await press(cell(position));
    if (name) {
      const picker = frame.getByRole('dialog', { name: '在這格佈防' });
      await press(picker.getByRole('button', { name, exact: true }));
    }
    await press(frame.locator('#command-action'));
    await press(frame.locator('#command-cancel'));
  };
  const buildOrders = [
    [[19, '夏侯惇 50'], [20, '箭塔 45']],
    [[36, '夏侯淵 55'], [19]],
    [[38, '破甲弩 60']],
    [[33, '緩行臺 30'], [20]],
    [[21, '投石塔 55'], [36]],
    [[37, '破甲弩 60'], [38]],
  ];
  expect((await savedProgress(page)).completed).toBe(61);
  for (const [index, orders] of buildOrders.entries()) {
    await expect(wave).toHaveText(`迎接第 ${index + 1} 波`);
    for (const [position, name] of orders) await place(position, name);
    await press(wave);
    if (index === 5) {
      await page.clock.runFor(1700);
      await expect(frame.locator('#defense-commander')).toBeVisible();
      await press(action(frame, 'pause'));
      const hp = await frame.locator('#defense-commander-value').textContent();
      await page.clock.runFor(700);
      await expect(frame.locator('#defense-commander-value')).toHaveText(hp);
      await press(action(frame, 'pause'));
    }
    for (let attempt = 0; attempt < 5 && await wave.isDisabled(); attempt++) {
      if ((await wave.textContent()) === '六波已守住') break;
      await page.clock.runFor(3000);
    }
  }
  await expect(wave).toHaveText('六波已守住');
  await expect(frame.locator('#stats')).toContainText('擊退 66');
  expect((await savedProgress(page)).completed).toBe(61);
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  const progress = await savedProgress(page);
  expect(progress).toMatchObject({ completed: 62, coins: 480, inventory: save(61).inventory });
  expect(progress.heroGrowth.xiahoudun).toEqual({ xp: 110, weapon: 2 });
  expect(progress.heroGrowth.xiahouyuan.xp).toBe(20);
  expect(progress.battleRecords[62]).toBeUndefined();
  await assertNextStory(page, '渡河接應');
  await page.reload();
  await press(page.locator('#startBtn'));
  await expect(page.locator('#storyTitle')).toContainText('渡河接應');
});

test('Yangping Pass tactics wins through the enemy turn and uses campaign save retry', async ({ page }, info) => {
  test.setTimeout(75_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 69);
  const frame = await openVariant(page, '戰棋攻陽平關', '陽平關夜進');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const end = frame.getByRole('button', { name: '結束回合' });
  const move = async (from, to, target) => {
    await press(cell(from));
    await press(cell(to));
    if (target !== undefined) {
      await press(cell(target));
      await press(frame.locator('#tactics-attack'));
    }
  };
  await expect(cell(23)).toHaveAccessibleName(/陽平關守將/);
  await expect(frame.locator('#objective')).toContainText('右側關口');
  await move(33, 42);
  await press(frame.locator('#tactics-skill'));
  await press(cell(20));
  await move(24, 27);
  await move(17, 19, 20);
  await press(end);

  await move(42, 44);
  await move(27, 20);
  await press(frame.locator('#tactics-skill'));
  await press(cell(12));
  await move(19, 29);
  await press(end);

  await move(44, 45);
  await move(20, 22, 23);
  await move(29, 31, 23);
  await press(end);

  await move(22, 23);
  await expect(frame.locator('#tactics-intel')).toContainText('守住關口');
  await expect(action(frame, 'report')).toBeHidden();
  await press(end);
  await expect(action(frame, 'report')).toBeVisible();

  await page.evaluate(key => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new Error('Test save unavailable');
      return setItem.call(this, name, value);
    };
    window.restoreSaveForTest = () => { Storage.prototype.setItem = setItem; };
  }, campaignKey);
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  await expect(page.locator('#resultRetrySave')).toBeVisible();
  expect((await savedProgress(page)).completed).toBe(68);
  await page.evaluate(() => window.restoreSaveForTest());
  await press(page.locator('#resultRetrySave'));
  expect(await savedProgress(page)).toMatchObject({ completed: 69, coins: 480, inventory: save(68).inventory });
  await assertNextStory(page, '南鄭迎使');
});

test('the alternate battle can be cancelled and replay does not pay a second first-clear reward', async ({ page }) => {
  await page.goto('hero/battle-lab/');
  await page.evaluate(([key, fixture]) => localStorage.setItem(key, JSON.stringify(fixture)), [campaignKey, save(62)]);
  await page.goto('hero/test.html?testStage=62&testLevel=1&testMode=story');
  await openVariant(page, '塔防守潼關', '潼關相持');
  await page.locator('#variantBack').click();
  await expect(page.locator('#storyVariant')).toBeFocused();
  await page.locator('#storySkip').click();
  const deployment = page.locator('#deployment');
  await expect(deployment).toBeVisible();
  await page.goto('hero/#variants-replay');
  await page.locator('#chapterPicker').evaluate(node => { node.open = true; });
  await page.locator('#chapterTabs [data-chapter="11"]').click();
  await page.locator('#chapterDots [data-level="62"]').click();
  const frame = await openVariant(page, '塔防守潼關', '潼關相持');
  const child = page.frames().find(frame => frame.url().includes('campaign=62'));
  await child.evaluate(() => {
    game.wave = 6;
    game.spawned = waves[5].units.length;
    game.active = true;
    stepDefense(0.016);
  });
  await action(frame, 'report').click();
  await expect(page.locator('#resultEarned')).toHaveText('+0');
  expect(await savedProgress(page)).toMatchObject({ completed: 62, coins: 400, inventory: save(62).inventory });
  expect((await savedProgress(page, testKey)).completed).toBe(61);
});

async function placeDefense(frame, press, position, name) {
  await press(frame.locator('.cell').nth(position));
  if (name) {
    await press(frame.getByRole('dialog', { name: '在這格佈防' }).getByRole('button', { name, exact: true }));
  }
  await press(frame.locator('#command-action'));
  await press(frame.locator('#command-cancel'));
}

async function finishDefenseWave(page, wave, clearText, duringWave = async () => {}) {
  for (let attempt = 0; attempt < 10 && await wave.isDisabled(); attempt++) {
    if ((await wave.textContent()) === clearText) break;
    await page.clock.runFor(1800);
    await duringWave();
  }
}

test('Xingshi tower defense holds five waves and rejoins the relief story', async ({ page }, info) => {
  test.setTimeout(125_000);
  await openCampaign(page, 111);
  const time = new Date('2026-12-09T14:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防攔截興勢', '興勢守關');
  const press = target => tapOrClick(info, target);
  const wave = action(frame, 'wave');
  await expect(frame.locator('.defense-choke')).toHaveCount(3);
  await expect(frame.locator('#defense-wave-tip')).toContainText('敵兵在山口會走慢');
  await expect(frame.locator('#objective')).toContainText('王平守山口');
  const buildOrders = [
    [[19, '王平 50'], [20, '箭塔 45']],
    [[36, '興勢弓隊 55'], [19]],
    [[21, '破甲弩 60']],
    [[33, '緩行臺 30'], [20]],
    [[22, '破甲弩 60'], [21]],
  ];
  for (const [index, orders] of buildOrders.entries()) {
    const number = index + 1;
    await expect(wave).toHaveText(`迎接第 ${number} 波`);
    for (const [position, name] of orders) await placeDefense(frame, press, position, name);
    if (number === 4) {
      await expect(frame.locator('.defense-flank')).toHaveCount(6);
      await expect(frame.locator('#defense-wave-tip')).toContainText('繞過山口');
    }
    await press(wave);
    if (number === 1) {
      await expect(frame.locator('.defense-shortcut[data-position="19"]')).toHaveAccessibleName(/王平 山口攔截/);
    }
    await finishDefenseWave(page, wave, '五波已守住');
  }
  await expect(wave).toHaveText('五波已守住');
  await expect(frame.locator('#stats')).toContainText('擊退 49');
  await expect(frame.locator('#stats')).toContainText('山口 8/8');
  await expect(frame.locator('.tower[data-type=dun] img')).toHaveAttribute('src', /wang-ping\.webp/);
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  const progress = await savedProgress(page);
  expect(progress).toMatchObject({ completed: 111, coins: 480, inventory: save(110).inventory });
  expect(progress.heroGrowth.wangping.xp).toBe(20);
  expect(progress.heroGrowth.xiahoudun).toEqual(save(110).heroGrowth.xiahoudun);
  await assertNextStory(page, '援軍解圍');
});

test('Luoyang defends two separate approaches and spends exactly two repairs before settling', async ({ page }, info) => {
  test.setTimeout(160_000);
  await page.goto('hero/battle-lab/');
  const old = { ...save(164), battleRecords: { 124: 2 } };
  await page.evaluate(([key, fixture]) => localStorage.setItem(key, JSON.stringify(fixture)), [campaignKey, old]);
  await page.goto('hero/');
  await page.locator('#homeLuoyang').click();
  const time = new Date('2026-12-09T14:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守洛陽', '兩王攻洛');
  const press = target => tapOrClick(info, target);
  const wave = action(frame, 'wave'), repair = action(frame, 'repair');
  const gate = frame.locator('#defense-gate-hp');
  await expect(frame.locator('#defense-routes')).toContainText('鄴路 · 陸機');
  await expect(frame.locator('#defense-routes')).toContainText('長安路 · 張方');
  await expect(frame.locator('#board [data-approach="2"]')).toHaveCount(9);
  await expect(frame.locator('#board [data-approach="3"]')).toHaveCount(9);
  await expect(frame.locator('#stats')).toContainText('城門 12/12');
  await expect(repair).toHaveText('修補城門 ×2');
  await expect(repair).toBeDisabled();
  let repairsUsed = 0;
  const repairIfNeeded = async () => {
    const before = Number(await gate.getAttribute('value'));
    if (before > 8 || !await repair.isEnabled()) return;
    await press(repair);
    repairsUsed++;
    await expect(gate).toHaveAttribute('value', String(before + 4));
    await expect(repair).toHaveText(`修補城門 ×${2 - repairsUsed}`);
  };
  const buildOrders = [
    [[19, '司馬乂 50'], [21, '洛陽弓隊 55'], [20, '緩行臺 30']],
    [[22, '破甲弩 60']],
    [[19]],
    [[17, '箭塔 45']],
    [[21]],
    [],
  ];
  for (const [index, orders] of buildOrders.entries()) {
    await expect(wave).toHaveText(`迎接第 ${index + 1} 波`);
    for (const [position, name] of orders) await placeDefense(frame, press, position, name);
    await press(wave);
    if (index === 0) {
      await page.clock.runFor(100);
      await expect(frame.locator('.invader[data-route="2"]')).toHaveCount(1);
      await expect(frame.locator('.invader[data-route="3"]')).toHaveCount(1);
    }
    if (index === 3) {
      await page.clock.runFor(4500);
      await press(action(frame, 'pause'));
      const hp = await gate.getAttribute('value');
      await expect(repair).toBeDisabled();
      await page.clock.runFor(1000);
      await expect(gate).toHaveAttribute('value', hp);
      await press(action(frame, 'pause'));
    }
    await finishDefenseWave(page, wave, '六波已守住', repairIfNeeded);
  }
  await expect(wave).toHaveText('六波已守住');
  expect(repairsUsed).toBe(2);
  await expect(repair).toBeDisabled();
  await expect(frame.locator('.tower[data-type=dun] img')).toHaveAttribute('src', /sima-yi-changsha\.webp/);
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  await expect(page.locator('.result-company img')).toHaveAttribute('alt', '司馬乂');
  expect(await savedProgress(page)).toMatchObject({ completed: 165, coins: 480, battleRecords: { 124: 2 }, inventory: old.inventory });
  await assertNextStory(page, '洛陽圍城');
});

test('Luoyang repairs cap at full health and remain spent until replay', async ({ page }, info) => {
  const time = new Date('2026-12-09T14:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto('hero/test.html?testStage=165&testLevel=1&testMode=story');
  const frame = await openVariant(page, '塔防守洛陽', '兩王攻洛');
  const press = target => tapOrClick(info, target);
  const repair = action(frame, 'repair');
  const gate = frame.locator('#defense-gate-hp');
  const child = page.frames().find(frame => frame.url().includes('campaign=165'));
  const breach = kinds => child.evaluate(kinds => {
    game.wave = 1;
    game.active = true;
    game.spawnIn = 30;
    game.enemies = kinds.map(kind => ({
      kind, route: 3, progress: roads[3].length - 1.01, hp: 9, maxHp: 9, slows: [],
    }));
    stepDefense(0.05);
  }, kinds);

  await breach(['foot']);
  await expect(gate).toHaveAttribute('value', '11');
  await press(repair);
  await expect(gate).toHaveAttribute('value', '12');
  await expect(repair).toHaveText('修補城門 ×1');
  await expect(repair).toBeDisabled();
  await breach(['siege', 'siege', 'foot']);
  await expect(gate).toHaveAttribute('value', '7');
  await press(repair);
  await expect(gate).toHaveAttribute('value', '11');
  await expect(repair).toHaveText('修補城門 ×0');
  await expect(repair).toBeDisabled();
  await breach(['commander', 'siege', 'foot']);
  await expect(action(frame, 'wave')).toHaveText('城門失守');
  await expect(gate).toHaveAttribute('value', '0');
  await expect(repair).toBeDisabled();
  await press(frame.getByRole('button', { name: '重玩' }));
  await expect(gate).toHaveAttribute('value', '12');
  await expect(repair).toHaveText('修補城門 ×2');
  expect((await savedProgress(page, testKey)).completed).toBe(164);
});

test('Xingshi scouts slow in the pass and bypass it in waves four and five', async ({ page }, info) => {
  const time = new Date('2026-12-09T14:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto('hero/test.html?testStage=111&testLevel=1&testMode=story');
  const frame = await openVariant(page, '塔防攔截興勢', '興勢守關');
  const child = page.frames().find(frame => frame.url().includes('campaign=111'));
  const movement = await child.evaluate(() => {
    const probes = [
      { route: 0, progress: 2.4 },
      { route: 0, progress: 3.4 },
      { route: 0, progress: 5.4 },
      { route: 2, progress: 3.4 },
      { route: 0, progress: 3.4, skillSlow: true },
    ];
    game.wave = 1;
    game.active = true;
    game.spawnIn = 60;
    game.enemies = probes.map(({ route, progress, skillSlow }) => {
      const slows = slowEffects.map(() => 0);
      if (skillSlow) slows[defenseSkills.dun.slowSlot] = 1;
      return { route, progress, kind: 'scout', hp: 50, maxHp: 50, slows };
    });
    const dt = 0.05;
    stepDefense(dt);
    return game.enemies.map((enemy, index) =>
      (enemy.progress - probes[index].progress) / (invaderTypes.scout.speed * dt));
  });
  const expected = [1, 0.73, 1, 1, 0.48];
  for (const [index, speed] of movement.entries()) expect(speed).toBeCloseTo(expected[index], 5);

  for (const waveNumber of [4, 5]) {
    await child.evaluate(waveNumber => {
      setMode('defense');
      game.wave = waveNumber - 1;
      render();
    }, waveNumber);
    await expect(frame.locator('.defense-flank')).toHaveCount(6);
    await tapOrClick(info, action(frame, 'wave'));
    await page.clock.runFor(1800);
    await expect(frame.locator('.invader[data-route="2"]').first()).toBeVisible();
  }
});

for (const battle of [
  { label: 'Xingshi', level: 111, title: '興勢守關', variant: '塔防攔截興勢', general: '王平', skill: '山口攔截', routes: [0, 1] },
  { label: 'Luoyang', level: 165, title: '兩王攻洛', variant: '塔防守洛陽', general: '司馬乂', skill: '守門反擊', routes: [2, 3] },
]) {
  test(`${battle.label} previews, cancels and casts the commander skill from the board`, async ({ page }, info) => {
    const time = new Date('2026-12-09T14:00:00Z');
    await page.clock.install({ time });
    await page.clock.pauseAt(new Date(time.getTime() + 1000));
    await page.goto(`hero/test.html?testStage=${battle.level}&testLevel=1&testMode=story`);
    const frame = await openVariant(page, battle.variant, battle.title);
    const press = target => tapOrClick(info, target);
    await placeDefense(frame, press, 17, '箭塔 45');
    await placeDefense(frame, press, 19, `${battle.general} 50`);
    await press(action(frame, 'wave'));
    const child = page.frames().find(candidate => candidate.url().includes(`campaign=${battle.level}`));
    await child.evaluate(routes => {
      // Isolate one enemy in reach on the upper approach and one beyond the skill on the lower approach.
      game.spawnIn = 100;
      for (const tower of game.towers.values()) tower.wait = 100;
      game.enemies = routes.map(route => ({ kind: 'foot', route, progress: 3, hp: 12, maxHp: 12, slows: [] }));
      renderInvaders();
    }, battle.routes);

    const shortcut = frame.getByRole('button', { name: new RegExp(`^${battle.general} ${battle.skill}`) });
    const marked = frame.locator('.invader.defense-targeted');
    const healthAndSlow = () => child.evaluate(() => game.enemies.map(enemy => ({
      hp: enemy.hp, slow: enemy.slows[defenseSkills.dun.slowSlot] || 0,
    })));
    await press(shortcut);
    await expect(shortcut).toHaveAttribute('aria-pressed', 'true');
    await expect(marked).toHaveCount(1);
    await expect(marked).toHaveAttribute('data-route', String(battle.routes[0]));
    await expect(frame.locator('#defense-skill-detail')).toContainText('將命中 1 名敵兵。箭塔會補一箭。');
    await press(frame.locator('#command-cancel'));
    await expect(shortcut).toHaveAttribute('aria-pressed', 'false');
    await expect(marked).toHaveCount(0);
    expect(await healthAndSlow()).toEqual([{ hp: 12, slow: 0 }, { hp: 12, slow: 0 }]);

    await press(shortcut);
    await press(frame.getByRole('button', { name: `施放${battle.skill}`, exact: true }));
    expect(await healthAndSlow()).toEqual([{ hp: 2, slow: 2 }, { hp: 12, slow: 0 }]);
    await expect(shortcut).toHaveAccessibleName(/冷卻 8 秒/);
    await expect(shortcut).toBeDisabled();
    const pause = action(frame, 'pause');
    await press(pause);
    await page.clock.runFor(1200);
    await expect(shortcut).toHaveAccessibleName(/冷卻 8 秒/);
    await press(pause);
    await page.clock.runFor(1200);
    await expect(shortcut).toHaveAccessibleName(/冷卻 7 秒/);
  });
}

for (const stage of [
  { level: 111, chapter: 19, title: '興勢守關', variant: '塔防攔截興勢', next: '援軍解圍', waves: 5 },
  { level: 165, chapter: 28, title: '兩王攻洛', variant: '塔防守洛陽', next: '洛陽圍城', waves: 6 },
]) {
  test(`${stage.title} returns to original formation and preserves old progress on tower defense replay`, async ({ page }, info) => {
    const fixture = {
      ...save(stage.level),
      battleRecords: stage.level === 165 ? { 111: 6, 165: 74 } : { 111: 6 },
      heroGrowth: { ...save(stage.level).heroGrowth, wangping: { xp: 35, weapon: 2 } },
    };
    const time = new Date('2026-12-09T14:00:00Z');
    await page.clock.install({ time });
    await page.clock.pauseAt(new Date(time.getTime() + 1000));
    await page.goto('hero/battle-lab/');
    await page.evaluate(([key, progress]) => localStorage.setItem(key, JSON.stringify(progress)), [campaignKey, fixture]);
    const press = target => tapOrClick(info, target);
    const selectStage = async () => {
      await page.locator('#chapterPicker').evaluate(node => { node.open = true; });
      await press(page.locator(`#chapterTabs [data-chapter="${stage.chapter}"]`));
      await press(page.locator(`#chapterDots [data-level="${stage.level}"]`));
    };

    await page.goto('hero/');
    await selectStage();
    await openVariant(page, stage.variant, stage.title);
    await press(page.locator('#variantBack'));
    await expect(page.locator('#storyVariant')).toBeFocused();
    await expect(page.locator('#storySkip')).toHaveText('原版列陣');
    await press(page.locator('#storySkip'));
    await expect(page.locator('#deployment')).toBeVisible();
    if (stage.level === 111) await expect(page.locator('#deployment')).toContainText('王平');
    await press(page.locator('#deploymentStart'));
    await expect(page.locator('#battle')).toBeVisible();
    await expect(page.locator('#variantBattle')).toBeHidden();
    if (stage.level === 165) await expect(page.locator('#lives')).toHaveText('城門 100／100');

    await page.reload();
    const migrated = await savedProgress(page);
    expect(migrated).toMatchObject(fixture);
    await selectStage();
    const frame = await openVariant(page, stage.variant, stage.title);
    await expect(frame.locator('#stats')).toContainText(`波次 0/${stage.waves}`);
    if (stage.level === 165) await expect(action(frame, 'repair')).toHaveText('修補城門 ×2');
    const child = page.frames().find(frame => frame.url().includes(`campaign=${stage.level}`));
    // A controlled final wave tests settlement without repeating the full battle above.
    await child.evaluate(() => {
      const waves = defenseWaves();
      game.wave = waves.length;
      game.spawned = waves.at(-1).units.length;
      game.active = true;
      stepDefense(0.016);
    });
    await press(action(frame, 'report'));
    await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
    await expect(page.locator('#resultEarned')).toHaveText('+0');
    await leaveExperience(page);
    await press(page.locator('#resultNext'));
    await expect(page.locator('#camp')).toBeVisible();
    await expect(page.locator('#campCoins')).toHaveText('400');
    await press(page.locator('#campContinue'));
    await press(page.locator('#storySkip'));
    await expect(page.locator('#storyTitle')).toContainText(stage.next);
    await page.reload();
    expect(await savedProgress(page)).toEqual(migrated);
  });
}

test('Early escort tactics brings the cart home with Liu Bei, Guan Yu and Zhang Fei', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 2);
  const frame = await openVariant(page, '戰棋護糧', '糧道遇襲');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const end = action(frame, 'end');
  const at = (x, y) => cell(y * 8 + x);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const slash = async position => {
    await press(frame.locator('#tactics-skill'));
    await press(position);
  };

  await expect(frame.locator('#stats')).toContainText('糧車 0/6');
  await expect(at(1, 3)).toHaveAccessibleName(/糧車/);
  await select('關羽');
  await press(at(3, 2));
  await slash(at(4, 2));
  await select('張飛');
  await press(at(3, 4));
  await slash(at(5, 4));
  await press(end);
  await expect(frame.locator('#stats')).toContainText('糧車 1/6');
  await select('張飛');
  await slash(at(5, 4));
  await expect(frame.locator('#stats')).toContainText('敵軍 0');

  await press(end);
  await expect(frame.locator('#tactics-intel')).toContainText('糧車等護衛');
  await expect(frame.locator('#stats')).toContainText('糧車 1/6');
  for (let step = 2; step <= 6; step++) {
    await select('劉備');
    await press(at(step, 3));
    await expect(at(step, 3)).toHaveAccessibleName(/劉備/);
    await press(end);
    await expect(frame.locator('#stats')).toContainText(`糧車 ${step}/6`);
    if (step < 6) await expect(action(frame, 'report')).toBeHidden();
  }
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  await expect(page.locator('#resultEarned')).toHaveText('+80');
  expect(await savedProgress(page)).toMatchObject({ completed: 2, coins: 480 });
  await assertNextStory(page, '大興山迎敵');
});

test('Early ambush tactics lures Lei Lie and enables both flanks to strike', async ({ page }, info) => {
  await openCampaign(page, 6);
  const frame = await openVariant(page, '戰棋山口伏擊', '三路破黃巾');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const horn = action(frame, 'ambush');
  const end = action(frame, 'end');
  await expect(frame.locator('.ambush-tile')).toHaveCount(1);
  await expect(horn).toBeDisabled();
  await press(end);
  await expect(cell(29)).toHaveAccessibleName(/雷烈/);
  await expect(horn).toBeDisabled();
  await press(end);
  await expect(cell(28)).toHaveAccessibleName(/雷烈生命 22\/22/);
  await expect(horn).toBeEnabled();
  await press(frame.locator('#roster').getByRole('button', { name: '關羽', exact: true }));
  await press(cell(18));
  await expect(cell(18)).toHaveAccessibleName(/關羽/);
  await expect(horn).toBeDisabled();
  await press(frame.locator('#tactics-cancel'));
  await expect(cell(19)).toHaveAccessibleName(/關羽/);
  await expect(horn).toBeEnabled();
  await press(horn);
  await expect(frame.locator('#tactics-motion .motion-actor').first()).toBeVisible();
  await expect(cell(28)).toHaveAccessibleName(/雷烈生命 8\/22/);
  await expect(horn).toBeHidden();
  await expect(action(frame, 'report')).toBeHidden();

  await press(end);
  await press(frame.locator('#roster').getByRole('button', { name: '關羽', exact: true }));
  await press(frame.locator('#tactics-skill'));
  await press(cell(20));
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  expect(await savedProgress(page)).toMatchObject({ completed: 6, coins: 480 });
  await assertNextStory(page, '廣宗拜師');
});

test('Early tower defense unlocks one new tool per wave at the Yellow Banner pass', async ({ page }, info) => {
  test.setTimeout(75_000);
  await openCampaign(page, 14);
  const time = new Date('2026-12-09T14:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守狹口', '黃旗再起');
  const press = target => tapOrClick(info, target);
  const wave = action(frame, 'wave');
  const picker = frame.getByRole('dialog', { name: '在這格佈防' });
  const orders = [
    [[19, '箭塔 45'], [35, '箭塔 45']],
    [[20, '張飛 50']],
    [[21, '破甲弩 60']],
  ];
  for (const [index, order] of orders.entries()) {
    await expect(wave).toHaveText(`迎接第 ${index+1} 波`);
    for (const [position, name] of order) {
      await pressYangrenCenter(page, info, frame.locator('.cell').nth(position));
      await expect(picker.locator('.picker-choice-heading b')).toHaveText(
        ['箭塔', '張飛', '破甲弩'].slice(0, index+1)
      );
      await press(picker.getByRole('button', { name, exact: true }));
      await press(frame.locator('#command-action'));
      await press(frame.locator('#command-cancel'));
    }
    await press(wave);
    await finishDefenseWave(page, wave, '三波已守住');
  }
  await expect(wave).toHaveText('三波已守住');
  await expect(frame.locator('#stats')).toContainText('擊退 18');
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  expect(await savedProgress(page)).toMatchObject({ completed: 14, coins: 480, heroGrowth: { zhangfei: { xp: 20 } } });
  await assertNextStory(page, '燕人震黃旗');
});

test('Yellow Banner Zhang Fei upgrades from the tile center and aims his skill separately', async ({ page }, info) => {
  await openCampaign(page, 14);
  const time = new Date('2026-12-10T04:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守狹口', '黃旗再起');
  const press = target => tapOrClick(info, target);
  const center = target => pressYangrenCenter(page, info, target);
  const cell = position => frame.locator('.cell').nth(position);
  const badge = frame.locator('.defense-shortcut[data-position="20"]');
  const picker = frame.getByRole('dialog', { name: '在這格佈防' });
  const command = frame.locator('#command-action');
  const cancel = frame.locator('#command-cancel');
  const marked = frame.locator('.invader.defense-targeted');
  const supplies = frame.locator('#stats span').filter({ hasText: /^軍資 / }).locator('b');
  const child = page.frames().find(candidate => candidate.url().includes('campaign=14'));
  // Start at the second-wave setup to isolate the upgrade and skill controls.
  await child.evaluate(() => { game.wave = 1; render(); });
  await center(cell(20));
  await press(picker.getByRole('button', { name: '張飛 50', exact: true }));
  await press(command);
  await expect(supplies).toHaveText('55');
  await press(cancel);
  await expect(badge).toHaveAttribute('data-state', 'waiting');
  await expect(badge).toHaveCSS('pointer-events', 'none');
  const { width, height } = page.viewportSize();
  if (width > height && height <= 555) {
    await expect(frame.locator('.defense-dock .defense-shortcut[data-position="20"]')).toBeVisible();
    await expect(badge.locator('small')).toBeVisible();
    await expect(badge.locator('small')).toHaveText('張飛');
    const [board, shortcut] = await Promise.all([frame.locator('#board').boundingBox(), badge.boundingBox()]);
    expect(shortcut.height).toBeGreaterThanOrEqual(44);
    expect(boxesOverlap(board, shortcut)).toBe(false);
  }
  await center(cell(20));
  await expect(frame.locator('#command-title')).toHaveText('張飛 · 1 級');
  await expect(command).toHaveText('升級 30 軍資');
  await press(command);
  await expect(supplies).toHaveText('25');
  await expect(cell(20)).toHaveAccessibleName(/張飛 2 級/);
  await press(cancel);
  await press(action(frame, 'wave'));
  await child.evaluate(() => {
    game.spawnIn = 100;
    game.towers.get(20).wait = 100;
    game.enemies = [0, 1].map(route => ({ kind: 'foot', route, progress: 3, hp: 12, maxHp: 12, slows: [] }));
    renderInvaders();
  });
  await expect(badge).toHaveAccessibleName(/張飛 燕人怒吼.*可預覽/);
  await center(cell(20));
  await expect(frame.locator('#command-title')).toHaveText('張飛 · 2 級');
  await expect(badge).toHaveAttribute('aria-pressed', 'false');
  await press(cancel);
  await center(badge);
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute('data-route', '0');
  await press(cancel);
  await expect(marked).toHaveCount(0);
  await expect(badge).toHaveAttribute('data-state', 'ready');
  expect(await child.evaluate(() => game.enemies.map(enemy => enemy.hp))).toEqual([12, 12]);

  await center(badge);
  await press(frame.getByRole('button', { name: '施放燕人怒吼', exact: true }));
  await expect(frame.locator('#message')).toContainText('張飛使出「燕人怒吼」，打中 1 名敵兵');
  expect(await child.evaluate(() => game.enemies.map(enemy => ({
    hp: enemy.hp, slow: Math.max(0, ...enemy.slows.filter(Boolean)),
  })))).toEqual([{ hp: 6, slow: 2 }, { hp: 12, slow: 0 }]);
  await expect(badge).toHaveAccessibleName(/冷卻 8 秒/);
});

async function pressYangrenCenter(page, info, target) {
  await target.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await target.boundingBox();
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  if (info.project.use.hasTouch) await page.touchscreen.tap(centerX, centerY);
  else await page.mouse.click(centerX, centerY);
}

test('Early Yangren tower defense warns once and lets Sun Jian move before Hua Xiong strikes', async ({ page }, info) => {
  test.setTimeout(125_000);
  await openCampaign(page, 21);
  const time = new Date('2026-12-09T14:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  const frame = await openVariant(page, '塔防守陽人', '陽人破敵');
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const wave = action(frame, 'wave'), pause = action(frame, 'pause');
  const warning = frame.locator('#defense-axe-tip');
  const picker = frame.getByRole('dialog', { name: '在這格佈防' });
  const command = frame.locator('#command-action');
  const supplies = frame.locator('#stats span').filter({ hasText: /^軍資 / }).locator('b');
  const badge = position => frame.locator(`.defense-shortcut[data-position="${position}"]`);
  const generals = { 19: { title: '孫堅', upgrade: 30 }, 20: { title: '程普', upgrade: 35 } };
  const orders = [
    [[19, '孫堅 50'], [20, '程普 55'], [35, '黃蓋 50']],
    [[21, '箭塔 45']],
    [[37, '破甲弩 60']],
    [[19], [20]],
  ];
  for (const [index, order] of orders.entries()) {
    await expect(wave).toHaveText(`迎接第 ${index+1} 波`);
    for (const [position, name] of order) {
      await pressYangrenCenter(page, info, cell(position));
      if (name) {
        await expect(picker).toBeVisible();
        await press(picker.getByRole('button', { name, exact: true }));
        await press(command);
        if (index === 0) {
          await expect(badge(position)).toHaveAttribute('data-state', 'waiting');
          await expect(badge(position)).toBeDisabled();
          await expect(badge(position)).toHaveCSS('pointer-events', 'none');
        }
      } else {
        const { title, upgrade } = generals[position];
        await expect(frame.locator('#command-title')).toHaveText(`${title} · 1 級`);
        await expect(command).toHaveText(`升級 ${upgrade} 軍資`);
        const before = Number(await supplies.textContent());
        await press(command);
        await expect(supplies).toHaveText(String(before - upgrade));
        await expect(frame.locator('#command-title')).toHaveText(`${title} · 2 級`);
        await expect(badge(position)).toHaveAttribute('data-state', 'waiting');
      }
      await press(frame.locator('#command-cancel'));
    }
    await press(wave);
    if (index < orders.length - 1) await expect(action(frame, 'report')).toBeHidden();
    if (index === 3) {
      await page.clock.runFor(3200);
      await expect(warning).toContainText('華雄舉起重斧');
      await expect(pause).toHaveText('繼續');
      await expect(frame.locator('#defense-shortcuts')).toBeHidden();
      await expect(cell(19)).toHaveClass(/axe-risk/);
      const commander = frame.locator('#defense-commander-value');
      const hp = await commander.textContent();
      await page.clock.runFor(500);
      await expect(commander).toHaveText(hp);
      const before = await supplies.textContent();
      await pressYangrenCenter(page, info, cell(19));
      await press(frame.locator('#command-relocate'));
      await expect(frame.locator('#defense-command')).toBeHidden();
      await pressYangrenCenter(page, info, cell(22));
      await expect(cell(22)).toHaveAccessibleName(/孫堅 2 級/);
      await expect(cell(22)).not.toHaveClass(/axe-risk/);
      await expect(supplies).toHaveText(before);
      await press(pause);
      await page.clock.runFor(1800);
      await expect(warning).toContainText('華雄露出破綻');
      await expect(pause).toHaveText('暫停');
      await expect(frame.locator('.defense-shortcut[data-position="19"]')).toHaveCount(0);
      await expect(frame.locator('.defense-shortcut[data-position="22"]')).toBeVisible();
      const skill = badge(20);
      await pressYangrenCenter(page, info, skill);
      await expect(frame.locator('.defense-targeted').first()).toBeVisible();
      await press(frame.locator('#defense-skill'));
      await expect(skill).toHaveAccessibleName(/鐵脊橫掃.*秒/);
    }
    await finishDefenseWave(page, wave, '四波已守住');
  }
  await expect(wave).toHaveText('四波已守住');
  await expect(frame.locator('#stats')).toContainText('波次 4/4');
  await expect(cell(22)).toHaveAccessibleName(/孫堅 2 級/);
  await press(action(frame, 'report'));
  await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
  expect(await savedProgress(page)).toMatchObject({ completed: 21, coins: 480,
    heroGrowth: { sunjian: { xp: 20 }, chengpu: { xp: 20 }, huanggai: { xp: 20 } } });
  await assertNextStory(page, '洛陽餘燼');
});

for (const stage of [
  { level: 2, chapter: 1, title: '糧道遇襲', variant: '戰棋護糧', next: '大興山迎敵' },
  { level: 6, chapter: 1, title: '三路破黃巾', variant: '戰棋山口伏擊', next: '廣宗拜師' },
  { level: 14, chapter: 3, title: '黃旗再起', variant: '塔防守狹口', next: '燕人震黃旗' },
  { level: 21, chapter: 4, title: '陽人破敵', variant: '塔防守陽人', next: '洛陽餘燼' },
]) {
  test(`Early replay of ${stage.title} keeps the original mode, camp and old save`, async ({ page }, info) => {
    const old = { ...save(stage.level), weapons: { liubei: 2 }, battleRecords: { [stage.level]: 25 } };
    await page.goto('hero/battle-lab/');
    await page.evaluate(([key, old]) => localStorage.setItem(key, JSON.stringify(old)), [campaignKey, old]);
    await page.goto('hero/');
    const press = target => tapOrClick(info, target);
    const select = async () => {
      await page.locator('#chapterPicker').evaluate(node => { node.open = true; });
      await press(page.locator(`#chapterTabs [data-chapter="${stage.chapter}"]`));
      await press(page.locator(`#chapterDots [data-level="${stage.level}"]`));
    };
    await select();
    await openVariant(page, stage.variant, stage.title);
    await press(page.locator('#variantBack'));
    await expect(page.locator('#storyVariant')).toBeFocused();
    await expect(page.locator('#storySkip')).toHaveText('原版列陣');
    await press(page.locator('#storySkip'));
    await expect(page.locator('#battle')).toBeVisible();
    await expect(page.locator('#variantBattle')).toBeHidden();

    await page.reload();
    await select();
    const frame = await openVariant(page, stage.variant, stage.title);
    const child = page.frames().find(frame => frame.url().includes(`campaign=${stage.level}`));
    // Drive only the outcome boundary; each full battle is exercised separately.
    if (stage.level === 21) {
      await child.evaluate(() => {
        game.wave = 4;
        game.active = true;
        game.spawnIn = 30;
        game.axe = { phase: 'done' };
        game.enemies = [{
          kind: 'commander', route: 0, progress: roads[0].length - 1.01, hp: 9, maxHp: 9, slows: [],
        }];
        stepDefense(0.05);
      });
      await expect(action(frame, 'wave')).toHaveText('營地失守');
      await expect(frame.locator('#stats')).toContainText('營地 0/10');
      await press(frame.getByRole('button', { name: '重玩' }));
      await expect(frame.locator('#stats')).toContainText('營地 10/10');
    }
    await child.evaluate(() => {
      if (game.mode === 'defense') {
        const waves = defenseWaves();
        game.wave = waves.length;
        game.spawned = waves.at(-1).units.length;
        game.active = true;
        stepDefense(0.016);
      } else {
        if (tacticsMission() === 'escort') game.cart = escortRoad.length - 1;
        else {
          game.units.find(unit => unit.boss).hp = 0;
          game.ambushDone = true;
        }
        checkTactics(true);
        render();
      }
    });
    await press(action(frame, 'report'));
    await expect(page.locator('#resultEarned')).toHaveText('+0');
    await assertNextStory(page, stage.next);
    await page.reload();
    expect(await savedProgress(page)).toMatchObject(old);
  });
}

test('Early escort stalls for enemies ahead or beside the cart and resumes at the same tile', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 2);
  const frame = await openVariant(page, '戰棋護糧', '糧道遇襲');
  const child = page.frames().find(frame => frame.url().includes('campaign=2'));
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  const choose = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const end = action(frame, 'end');
  const stats = frame.locator('#stats');
  const intel = frame.locator('#tactics-intel');

  // Keep the enemies stationary so the reason for each stop can be checked separately.
  await child.evaluate(() => {
    game.cart = 2;
    const locations = [cellAt(3, 4), cellAt(3, 2), cellAt(6, 4), cellAt(4, 2), cellAt(2, 3)];
    game.units.forEach((unit, index) => {
      unit.position = locations[index];
      if (unit.side === 'enemy') Object.assign(unit, { hp: 5, walk: 0, reach: 0 });
    });
    render();
  });

  await expect(intel).toContainText('有敵軍');
  await press(end);
  await expect(stats).toContainText('糧車 2/6');
  await choose('關羽');
  await press(frame.locator('#tactics-skill'));
  await press(cell(20));
  await expect(stats).toContainText('敵軍 1');
  await expect(intel).toContainText('有敵軍');
  await press(end);
  await expect(stats).toContainText('糧車 2/6');

  await choose('關羽');
  await press(cell(18));
  await press(frame.locator('#tactics-skill'));
  await press(cell(26));
  await expect(intel).toContainText('糧車就緒');
  await press(end);
  await expect(stats).toContainText('糧車 3/6');

  await expect(intel).toContainText('糧車等護衛');
  await press(end);
  await expect(stats).toContainText('糧車 3/6');
  await choose('劉備');
  await press(cell(27));
  await expect(intel).toContainText('糧車就緒');
  await press(end);
  await expect(stats).toContainText('糧車 4/6');
  await expect(action(frame, 'report')).toBeHidden();
});

test('Early Yangren moved Sun Jian can counterattack Hua Xiong for bonus damage', async ({ page }, info) => {
  const time = new Date('2026-12-10T10:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await openCampaign(page, 21);
  const frame = await openVariant(page, '塔防守陽人', '陽人破敵');
  const press = target => tapOrClick(info, target);
  const child = page.frames().find(frame => frame.url().includes('campaign=21'));
  const cell = index => frame.locator('.cell').nth(index);
  const warning = frame.locator('#defense-axe-tip');
  const pause = action(frame, 'pause');
  const commander = frame.locator('#defense-commander-value');

  await child.evaluate(() => {
    game.wave = 4;
    game.active = true;
    game.spawnIn = 30;
    game.towers.set(19, { type: 'dun', level: 2, wait: 10, skillWait: 0 });
    game.towers.set(17, { type: 'huanggai', level: 1, wait: 4, skillWait: 0 });
    game.enemies = [{ kind: 'commander', route: 0, progress: 3, hp: 100, maxHp: 100, slows: [] }];
    stepDefense(0.05);
  });

  await expect(warning).toContainText('華雄舉起重斧');
  await expect(pause).toHaveText('繼續');
  await expect(cell(19)).toHaveClass(/axe-risk/);
  await expect(cell(17)).toHaveClass(/axe-risk/);
  await pressYangrenCenter(page, info, cell(19));
  await press(frame.locator('#command-relocate'));
  await pressYangrenCenter(page, info, cell(19)); // Tapping the same general cancels the move.
  await expect(cell(19)).toHaveAccessibleName(/孫堅 2 級/);
  await press(frame.locator('#command-relocate'));
  await pressYangrenCenter(page, info, cell(20));
  await expect(cell(20)).toHaveAccessibleName(/孫堅 2 級/);
  await expect(cell(20)).not.toHaveClass(/axe-risk/);
  await expect(commander).toHaveText('100/100');
  await press(pause);
  await page.clock.runFor(1800);

  await expect(warning).toContainText('多扣 2 點');
  const huang = frame.locator('.defense-shortcut[data-position="17"]');
  await expect(huang).toBeDisabled();
  await expect(huang).toHaveCSS('pointer-events', 'none');
  await expect(huang).toHaveAccessibleName(/冷卻 3 秒/);
  const sun = frame.locator('.defense-shortcut[data-position="20"]');
  await expect(sun).toHaveAttribute('data-state', 'ready');
  await press(frame.locator('#command-cancel'));
  await pressYangrenCenter(page, info, cell(17));
  await expect(frame.locator('#command-title')).toHaveText('黃蓋 · 1 級');
  await expect(frame.locator('.defense-targeted')).toHaveCount(0);
  await press(frame.locator('#command-cancel'));
  await pressYangrenCenter(page, info, cell(19));
  await expect(frame.getByRole('dialog', { name: '在這格佈防' })).toBeVisible();
  await press(frame.locator('#defense-picker-close'));

  const target = frame.locator('.invader[data-kind="commander"]');
  await pressYangrenCenter(page, info, sun);
  await expect(target).toHaveClass(/defense-targeted/);
  await expect(sun).toHaveAttribute('aria-pressed', 'true');
  await expect(commander).toHaveText('100/100');
  await press(frame.locator('#command-cancel'));
  await expect(frame.locator('.defense-targeted')).toHaveCount(0);
  await expect(sun).toHaveAttribute('data-state', 'ready');
  await expect(commander).toHaveText('100/100');
  await pressYangrenCenter(page, info, sun);
  await expect(target).toHaveClass(/defense-targeted/);
  await expect(commander).toHaveText('100/100');
  await press(frame.locator('#defense-skill'));
  await expect(commander).toHaveText('92/100');
  await expect(sun).toHaveAccessibleName(/冷卻 8 秒/);
  await expect(sun).toHaveCSS('pointer-events', 'none');

  await page.clock.runFor(3100);
  await expect(warning).toBeHidden();
  await expect(pause).toHaveText('暫停');
});

const earlyTacticalMissions = {
  5: { chapter: 1, title: '青州告急', variant: '戰棋解青州之圍', next: '三路破黃巾' },
  8: { chapter: 2, title: '長社火光', variant: '火場救援', next: '盧植蒙冤' },
  10: { chapter: 2, title: '義救董卓', variant: '戰棋掩護撤離', next: '雨夜護鄉民' },
  11: { chapter: 3, title: '雨夜護鄉民', variant: '雨夜護送戰棋', next: '迷霧尋陣眼' },
  12: { chapter: 3, title: '迷霧尋陣眼', variant: '迷霧戰棋找真旗', next: '青龍破風雨' },
  13: { chapter: 3, title: '青龍破風雨', variant: '青龍破陣戰棋', next: '黃旗再起' },
  15: { chapter: 3, title: '燕人震黃旗', variant: '燕人破陣戰棋', next: '風雨後的誓言' },
  16: { chapter: 3, title: '風雨後的誓言', variant: '避險撤離戰棋', next: '帝都風變' },
  17: { chapter: 4, title: '帝都風變', variant: '使者接應戰棋', next: '酸棗會盟' },
  18: { chapter: 4, title: '酸棗會盟', variant: '三批軍糧護送戰棋', next: '汴水撤軍' },
  19: { chapter: 4, title: '汴水撤軍', variant: '戰棋撤出汴水', next: '梁東突圍' },
  20: { chapter: 4, title: '梁東突圍', variant: '戰棋赤幘誘敵', next: '陽人破敵' },
  22: { chapter: 4, title: '洛陽餘燼', variant: '整備守洛陽', next: '東郡來信' },
};

async function openEarlyTacticalMission(page, info, level) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, level);
  const stage = earlyTacticalMissions[level];
  const frame = await openVariant(page, stage.variant, stage.title);
  const press = target => tapOrClick(info, target);
  const cell = index => frame.locator('.cell').nth(index);
  return {
    frame, cell, press,
    intel: frame.locator('#tactics-intel'),
    stats: frame.locator('#stats'),
    turn: () => press(action(frame, 'end')),
    work: () => press(action(frame, 'mission')),
    select: name => press(frame.locator('#roster').getByRole('button', { name, exact: true })),
    move: index => press(cell(index)),
    skill: async index => {
      await press(frame.locator('#tactics-skill'));
      await press(cell(index));
    },
    strike: async index => {
      await press(cell(index));
      await press(frame.locator('#tactics-attack'));
    },
    settle: async () => {
      expect(await savedProgress(page)).toMatchObject({ completed: level - 1, coins: 400 });
      await press(action(frame, 'report'));
      await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
      await expect(page.locator('#resultEarned')).toHaveText('+80');
      expect(await savedProgress(page)).toMatchObject({ completed: level, coins: 480, inventory: save(level).inventory });
      await assertNextStory(page, stage.next);
    },
  };
}

test('Early Qingzhou breaks Shi Kui’s shield with coordinated flanking and reaches the city gate', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 5);
  await expect(m.cell(21)).toHaveAccessibleName(/石魁生命 18\/18.*大盾/);
  await expect(m.cell(20)).toHaveAccessibleName(/盾前牽制格/);
  await m.select('關羽');
  await m.move(29);
  await m.skill(21);
  await expect(m.cell(21)).toHaveAccessibleName(/石魁生命 17\/18.*大盾/);

  await m.select('劉備');
  await m.move(20);
  await m.strike(21);
  await expect(m.cell(21)).toHaveAccessibleName(/石魁生命 16\/18.*大盾/);
  await m.select('張飛');
  await m.move(28);
  await m.skill(21);
  await expect(m.cell(21)).toHaveAccessibleName(/石魁生命 10\/18/);
  await expect(m.intel).toContainText('大盾已破');
  await expect(m.frame.locator('.mission-pin')).toHaveCount(0);

  await m.turn();
  await m.select('關羽');
  await m.skill(21);
  await expect(m.intel).toContainText('石魁已退');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.turn();
  await m.select('關羽');
  await m.move(23);
  await expect(m.cell(23)).toHaveAccessibleName(/青州城門.*關羽/);
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.turn();
  await m.settle();
});

test('Early Changshe extinguishes the burning exit route and escorts both civilian groups out', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 8);
  const rescue = action(m.frame, 'mission');
  await expect(m.frame.locator('#tactics-weather')).toContainText('風往東');
  await expect(m.cell(12)).toHaveAccessibleName(/第 1 隊鄉民.*著火/);
  await m.select('劉備');
  await m.move(20);
  await expect(rescue).toBeDisabled();
  await expect(m.intel).toContainText('先滅火');
  await m.press(m.frame.locator('#tactics-douse'));
  await m.press(m.cell(12));
  await expect(m.cell(12)).not.toHaveClass(/fire-active/);
  await expect(rescue).toBeDisabled();
  await expect(m.intel).toContainText('下一回合再接應');
  await m.select('張飛');
  await m.move(45);
  await m.work();
  await expect(m.cell(45)).toHaveAccessibleName(/第 2 隊鄉民，跟隨護衛/);
  await expect(m.stats).toContainText('鄉民 0/2');

  await m.turn();
  await m.select('劉備');
  await m.work();
  await m.select('張飛');
  await m.move(42);
  await m.turn();
  await expect(m.frame.locator('#tactics-weather')).toContainText('下雨');
  await expect(m.frame.locator('.cell.fire-active')).toHaveCount(0);
  await m.select('張飛');
  await m.move(41);
  await expect(m.stats).toContainText('鄉民 0/2');
  await m.turn();
  await expect(m.stats).toContainText('鄉民 1/2');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.select('劉備');
  await m.move(17);
  await m.turn();
  await expect(m.stats).toContainText('鄉民 2/2');
  await m.settle();
});

test('Early Bianshui waits for Cao Hong and every surviving ally to withdraw', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 19);
  await expect(m.intel).toContainText('接應第 3 回合到');
  await m.select('曹操');
  await m.move(17);
  await m.select('曹洪');
  await m.move(41);
  await m.select('夏侯惇');
  await m.move(25);
  await expect(m.stats).toContainText('撤回 3/3');
  await m.turn();
  await expect(m.stats).toContainText('回合 2/9');
  await expect(m.intel).toContainText('接應第 3 回合到');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.turn();
  await expect(m.intel).toContainText('接應已到');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.select('夏侯惇');
  await m.move(26);
  await expect(m.stats).toContainText('撤回 2/3');
  await m.turn();
  await expect(action(m.frame, 'report')).toBeHidden();

  await m.select('夏侯惇');
  await m.move(25);
  await expect(m.stats).toContainText('撤回 3/3');
  await expect(m.frame.getByRole('button', { name: /敵軍主將 徐榮生命/ })).toBeVisible();
  await m.turn();
  await m.settle();
});

test('Early Luoyang restores three sites in a chosen order and resumes work after driving away attackers', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 22);
  await m.select('黃蓋');
  await m.move(37);
  await m.work();
  await expect(m.cell(37)).toHaveAccessibleName(/宗廟 1\/2/);
  await m.select('孫堅');
  await m.move(19);
  await m.work();
  await m.select('程普');
  await m.move(28);
  await m.work();
  await m.turn();

  await m.select('孫堅');
  await m.work();
  await m.select('程普');
  await m.work();
  await expect(m.stats).toContainText('整備 2/3');
  await m.select('黃蓋');
  await expect(action(m.frame, 'mission')).toBeDisabled();
  await expect(m.intel).toContainText('宗廟有敵軍');
  await expect(m.cell(37)).toHaveAccessibleName(/宗廟 1\/2，有敵軍/);
  await m.strike(38);
  await expect(m.cell(37)).toHaveAccessibleName(/宗廟 1\/2$/);
  await expect(action(m.frame, 'mission')).toBeDisabled();
  await expect(m.intel).toContainText('下一回合再整備');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.turn();
  await m.select('黃蓋');
  await m.work();
  await expect(m.stats).toContainText('整備 3/3');
  await m.settle();
});

for (const [number, stage] of Object.entries(earlyTacticalMissions)) {
  const level = Number(number);
  test(`Early replay of ${stage.title} keeps the original mode, camp and old save`, async ({ page }, info) => {
    const fixture = { ...save(level), weapons: { guanyu: 2 }, battleRecords: { [level]: 30 } };
    await page.goto('hero/battle-lab/');
    await page.evaluate(([key, fixture]) => localStorage.setItem(key, JSON.stringify(fixture)), [campaignKey, fixture]);
    await page.goto('hero/');
    const press = target => tapOrClick(info, target);
    const selectStage = async () => {
      await page.locator('#chapterPicker').evaluate(node => { node.open = true; });
      await press(page.locator(`#chapterTabs [data-chapter="${stage.chapter}"]`));
      await press(page.locator(`#chapterDots [data-level="${level}"]`));
    };

    await selectStage();
    await openVariant(page, stage.variant, stage.title);
    await press(page.locator('#variantBack'));
    await expect(page.locator('#storyVariant')).toBeFocused();
    await expect(page.locator('#storySkip')).toHaveText('原版列陣');
    await press(page.locator('#storySkip'));
    if (level >= 17 && level <= 19) await press(page.locator('#deploymentStart'));
    await expect(page.locator('#battle')).toBeVisible();
    await expect(page.locator('#variantBattle')).toBeHidden();

    await page.reload();
    await selectStage();
    const frame = await openVariant(page, stage.variant, stage.title);
    const child = page.frames().find(frame => frame.url().includes(`campaign=${level}`));
    // Seed the completed objective to exercise the legacy-save settlement boundary.
    await child.evaluate(() => {
      switch (tacticsMission()) {
        case 'relief':
          game.units.find(unit => unit.boss).hp = 0;
          game.units[0].position = depot;
          break;
        case 'rescue':
        case 'thunder-rescue':
          for (const party of game.civilians) party.safe = true;
          break;
        case 'rain-escort':
        case 'supply':
          game.convoy.group = game.convoy.routes.length;
          if (tacticsMission() === 'supply') {
            for (const unit of game.units.filter(unit => unit.side === 'enemy')) unit.hp = 0;
          }
          break;
        case 'barrier':
        case 'wind-duel':
          for (const seal of game.seals) seal.broken = true;
          game.units.find(unit => unit.boss).hp = 0;
          break;
        case 'dispatch':
          for (const party of game.civilians) party.safe = true;
          for (const unit of game.units.filter(unit => unit.side === 'enemy')) unit.hp = 0;
          break;
        case 'hazard-rescue':
          for (const party of game.civilians) party.safe = true;
          for (const [index, unit] of game.units.filter(unit => unit.side === 'ally').entries()) unit.position = cellAt(0, index);
          break;
        case 'flags':
          game.flagsFound = game.flagRounds.length;
          for (const unit of game.units.filter(unit => unit.side === 'enemy')) unit.hp = 0;
          break;
        case 'decoy':
          game.decoy = { position: cellAt(4, 5), diverted: true };
          for (const [index, unit] of game.units.filter(unit => unit.side === 'ally').entries()) unit.position = cellAt(0, index);
          break;
        case 'retreat':
          game.turn = retreatTurn;
          for (const [index, unit] of game.units.slice(0, 3).entries()) unit.position = cellAt(0, index);
          break;
        case 'restore':
          for (const site of game.sites) site.work = siteWork;
          break;
      }
      checkTactics(true);
      render();
    });
    await press(action(frame, 'report'));
    await expect(page.locator('#result')).toHaveAttribute('data-outcome', 'victory');
    await expect(page.locator('#resultEarned')).toHaveText('+0');
    await assertNextStory(page, stage.next);
    await page.reload();
    const expectedGrowth = { ...fixture.heroGrowth };
    if (level >= 17 && level <= 19) expectedGrowth.xiahoudun = { ...fixture.heroGrowth.xiahoudun, xp: 110 };
    expect(await savedProgress(page)).toMatchObject({ ...fixture, heroGrowth: expectedGrowth });
  });
}

test('Early Changshe can rescue the reachable group while the other group is blocked by fire', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 8);
  const child = page.frames().find(frame => frame.url().includes('campaign=8'));
  // A group can stop next to the others when its previous escort is defeated.
  await child.evaluate(() => {
    game.units[0].position = cellAt(4, 2);
    game.civilians[1].position = cellAt(5, 2);
    render();
  });

  await expect(m.cell(12)).toHaveAccessibleName(/第 1 隊鄉民.*著火/);
  await expect(m.cell(21)).toHaveAccessibleName(/第 2 隊鄉民/);
  await expect(m.intel).toContainText('第 2 隊鄉民就在旁邊');
  await m.work();
  await expect(m.cell(20)).toHaveAccessibleName(/第 2 隊鄉民，跟隨護衛/);
  await expect(m.cell(12)).toHaveAccessibleName(/第 1 隊鄉民.*著火/);
  await expect(m.stats).toContainText('鄉民 0/2');
  await expect(action(m.frame, 'report')).toBeHidden();
});

test('Early Dong Zhuo rescue telegraphs thunder and requires both army groups to escape', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 10);
  await expect(m.cell(27)).toHaveAccessibleName(/雷擊預警格/);
  await expect(m.cell(12)).toHaveAccessibleName(/董卓隊/);
  await expect(m.cell(37)).toHaveAccessibleName(/官軍後隊/);
  await m.select('關羽');
  await m.move(27);
  await m.select('劉備');
  await m.move(20);
  await m.work();
  await m.select('張飛');
  await m.move(45);
  await m.work();
  await m.turn();
  await expect(m.cell(27)).toHaveAccessibleName(/關羽生命 17\/20/);
  await expect(m.cell(20)).toHaveAccessibleName(/董卓隊，跟隨護衛/);
  await expect(m.cell(20)).toHaveClass(/mission-thunder/);

  await m.select('劉備');
  await m.move(17);
  await m.select('張飛');
  await m.move(42);
  await m.turn();
  await expect(m.stats).toContainText('官軍 1/2');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.select('張飛');
  await m.move(41);
  await m.turn();
  await expect(m.stats).toContainText('官軍 2/2');
  await expect(m.frame.locator('#message')).toContainText('張角收兵退走');
  await m.settle();
});

test('Early fog tactics reveals three flags with no penalty for mistakes and still needs an enemy clear', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 12);
  await expect(m.intel).toContainText('找月旗');
  await expect(m.cell(22)).toHaveAccessibleName(/迷霧，未看清/);
  await expect(m.cell(22)).not.toContainText('敵');
  const clouds = await m.frame.locator('.cell.mission-mist').count();
  expect(clouds).toBeGreaterThan(0);

  await expect(m.cell(27)).toHaveAccessibleName(/山旗，點一下驗旗/);
  await expect(m.cell(27)).not.toHaveClass(/\bmove\b/);
  await m.move(27); // Choosing the marked false flag costs neither blood nor a turn.
  await expect(m.intel).toContainText('山旗是假旗');
  await expect(m.cell(27)).toHaveAccessibleName(/已確認是假旗.*可移動/);
  await expect(m.stats).toContainText('真旗 0/3');
  await expect(m.stats).toContainText('回合 1/9');
  await expect(m.cell(18)).toHaveAccessibleName(/劉備生命 18\/18/);
  await m.move(27);
  await expect(m.cell(27)).toHaveAccessibleName(/劉備生命 18\/18/);
  await m.move(18); // Undo the move to the checked flag and take the other route.
  await expect(m.cell(18)).toHaveAccessibleName(/劉備生命 18\/18/);
  await m.move(20);
  await expect(m.stats).toContainText('真旗 1/3');
  expect(await m.frame.locator('.cell.mission-mist').count()).toBeLessThan(clouds);
  await expect(m.intel).toContainText('找山旗');
  await m.move(35);
  await expect(m.stats).toContainText('真旗 2/3');
  await expect(m.cell(31)).toHaveAccessibleName(/迷霧，未看清/);
  await m.move(31);
  await expect(m.stats).toContainText('真旗 2/3');

  await m.select('關羽');
  await m.move(27);
  await expect(m.cell(31)).toHaveAccessibleName(/水旗/);
  await m.move(31);
  await expect(m.stats).toContainText('真旗 3/3');
  await expect(m.frame.locator('.cell.mission-mist')).toHaveCount(0);
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.select('劉備');
  await m.move(21);
  await m.skill(22);
  await m.select('張飛');
  await m.move(45);
  await m.skill(38);
  await m.turn();
  await m.select('關羽');
  await m.move(30);
  await m.skill(22);
  await m.settle();
});

test('Early Rain Night villagers wait for a guard and a safe path, then all three arrive', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 11);
  const forecast = m.frame.locator('#tactics-hazard');
  await expect(m.cell(18)).toHaveAccessibleName(/第 1 隊鄉民/);
  await expect(m.intel).toContainText('鄉民等護衛');
  await m.turn();
  await expect(forecast).toContainText('張寶舉起符杖');
  await expect(forecast.locator('img')).toBeVisible();
  await expect(m.cell(19)).toHaveAccessibleName(/大雨預警格/);
  await m.select('劉備');
  await m.move(17);
  await m.turn();
  await expect(m.cell(18)).toHaveAccessibleName(/第 1 隊鄉民/);
  await expect(m.frame.locator('#message')).toContainText('前方有大雨 · 鄉民先等');
  await expect(m.intel).toContainText('敵兵靠近');

  await m.select('劉備');
  await m.move(18);
  await m.turn();
  await expect(m.cell(18)).toHaveAccessibleName(/第 1 隊鄉民/);
  await expect(m.frame.locator('#message')).toContainText('敵兵靠近 · 先清開路');
  await m.strike(19);
  await m.select('關羽');
  await m.skill(26);
  await m.turn();
  await expect(m.cell(19)).toHaveAccessibleName(/第 1 隊鄉民/);
  await m.select('劉備');
  await m.move(16);
  await m.turn();
  await expect(m.cell(19)).toHaveAccessibleName(/第 1 隊鄉民/);
  await expect(m.intel).toContainText('鄉民等護衛');
  await m.move(19);
  await m.turn();
  await expect(m.cell(20)).toHaveAccessibleName(/第 1 隊鄉民/);
  await m.move(21);
  await m.turn();
  await expect(m.stats).toContainText('護送 1/3');
  await expect(m.cell(42)).toHaveAccessibleName(/第 2 隊鄉民/);

  await m.turn();
  await m.select('張飛');
  await m.move(44);
  await m.turn();
  await m.turn();
  await expect(m.stats).toContainText('護送 2/3');
  await expect(m.cell(26)).toHaveAccessibleName(/第 3 隊鄉民/);
  await expect(action(m.frame, 'report')).toBeHidden();
  for (const position of [27, 28, 29]) {
    await m.select('關羽');
    await m.move(position);
    await m.turn();
  }
  await expect(m.stats).toContainText('護送 3/3');
  await m.settle();
});

test('Early Green Dragon breaks the two seals before Guan Yu can duel Zhang Bao', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 13);
  const duel = m.frame.locator('#tactics-duel-open');
  await expect(m.cell(23)).toHaveAccessibleName(/張寶生命 25\/25.*有符障/);
  await expect(m.cell(20)).toHaveAccessibleName(/大雨預警格/);
  await m.select('劉備');
  await m.move(20);
  await m.work();
  await expect(m.stats).toContainText('符旗 1/2');
  await m.select('關羽');
  await m.move(29);
  await m.select('張飛');
  await m.move(45);
  await m.turn();
  await expect(m.cell(29)).toHaveAccessibleName(/旋風預警格/);
  await m.select('關羽');
  await m.move(22);
  await m.move(23);
  await expect(duel).toBeHidden();
  await expect(m.frame.locator('#tactics-hint')).toContainText('符障擋住');
  await m.press(m.frame.locator('#tactics-attack'));
  await expect(m.cell(23)).toHaveAccessibleName(/張寶生命 25\/25/);
  await m.select('劉備');
  await m.strike(12);
  await m.select('張飛');
  await m.work();
  await expect(m.stats).toContainText('符旗 2/2');
  await expect(m.cell(23)).not.toHaveAccessibleName(/符障/);
  await m.turn();

  await m.select('關羽');
  await m.move(23);
  await expect(duel).toBeHidden();
  await m.skill(23);
  await expect(m.cell(23)).toHaveAccessibleName(/張寶生命 11\/25/);
  await m.turn();
  await m.select('關羽');
  await m.move(23);
  await m.press(duel);
  await expect(m.frame.locator('#tactics-duel-fighters')).toContainText('關羽');
  await expect(m.frame.locator('#tactics-duel-cue')).toContainText('符杖');
  await m.press(m.frame.locator('#tactics-duel-block'));
  await expect(m.frame.locator('#tactics-duel-cue')).toContainText('張寶收杖退走');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.press(m.frame.locator('#tactics-duel-close'));
  await m.settle();
});

test('Early Oath evacuates around fire and rockfall and waits for all three brothers', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 16);
  await expect(m.cell(20)).toHaveAccessibleName(/火勢預警格/);
  for (const [name, position] of [['劉備', 20], ['關羽', 29], ['張飛', 42]]) {
    await m.select(name);
    if (position !== 42) await m.move(position);
    await m.work();
  }
  await m.turn();
  await expect(m.cell(20)).toHaveAccessibleName(/著火/);
  await expect(m.cell(19)).toHaveAccessibleName(/落石預警格/);
  await m.select('劉備');
  await m.move(19);
  await m.press(m.frame.locator('#tactics-douse'));
  await m.move(20);
  await expect(m.cell(20)).not.toHaveAccessibleName(/著火/);
  await m.select('關羽');
  await m.move(27);
  await m.select('張飛');
  await m.move(41);
  await m.turn();
  await expect(m.stats).toContainText('鄉民 1/3');
  await expect(m.frame.locator('#message')).toContainText('落石落在預警格，波及劉備');
  await m.select('劉備');
  await m.move(17);
  await m.select('關羽');
  await m.move(25);
  await m.select('張飛');
  await m.move(42);
  await m.turn();
  await expect(m.stats).toContainText('鄉民 3/3');
  await expect(m.stats).toContainText('撤回 2/3');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.move(41);
  await m.turn();
  await expect(m.stats).toContainText('撤回 3/3');
  await m.settle();
});

test('Early Yan Warrior breaks both flags with Zhang Fei and defeats Zhang Liang in a duel', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 15);
  const duel = m.frame.locator('#tactics-duel-open');
  const flag = action(m.frame, 'mission');
  await expect(m.cell(39)).toHaveAccessibleName(/張梁生命 26\/26.*有黃旗陣/);
  await expect(m.cell(29)).toHaveAccessibleName(/旋風預警格/);
  await expect(m.frame.locator('#tactics-hazard')).toContainText('張梁抬刀呼風');
  await m.select('張飛');
  await m.work();
  await expect(m.stats).toContainText('黃旗 1/2');
  await m.select('劉備');
  await m.move(20);
  await m.select('關羽');
  await m.move(29);
  await expect(flag).toBeDisabled();
  await m.turn();
  await expect(m.frame.locator('#message')).toContainText('旋風落在預警格，波及關羽');
  await m.select('劉備');
  await m.strike(12);
  await m.select('關羽');
  await m.move(30);
  await m.strike(38);
  await m.select('張飛');
  await m.move(45);
  await m.work();
  await expect(m.stats).toContainText('黃旗 2/2');
  await expect(m.intel).toContainText('張梁收招');
  await m.turn();
  await m.select('張飛');
  await m.move(38);
  await m.move(39);
  await expect(duel).toBeHidden();
  await m.skill(39);
  await expect(m.cell(39)).toHaveAccessibleName(/張梁生命 20\/26/);
  await m.turn();
  await m.select('張飛');
  await m.move(39);
  await expect(m.frame.locator('#tactics-hint')).toContainText('收招多打 2 點');
  await m.press(duel);
  await expect(m.frame.locator('#tactics-duel-cue')).toContainText('環刀');
  await m.press(m.frame.locator('#tactics-duel-block'));
  await m.press(m.frame.locator('#tactics-duel-strike'));
  await m.press(m.frame.locator('#tactics-duel-block'));
  await expect(m.frame.locator('#tactics-duel-cue')).toContainText('張梁收兵退走');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.press(m.frame.locator('#tactics-duel-close'));
  await m.settle();
});

test('Early Chenliu brings three messengers into camp and clears the remaining pursuers', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 17);
  await expect(m.cell(12)).toHaveAccessibleName(/上路使者/);
  await expect(m.cell(28)).toHaveAccessibleName(/中路使者/);
  await expect(m.cell(43)).toHaveAccessibleName(/下路使者/);
  await m.select('曹洪');
  await m.work();
  await m.select('曹操');
  await m.move(20);
  await m.work();
  await m.select('夏侯惇');
  await m.move(27);
  await m.work();
  await m.turn();
  await expect(m.stats).toContainText('使者 0/3');
  await m.select('曹操');
  await m.move(17);
  await m.select('夏侯惇');
  await m.move(25);
  await m.select('曹洪');
  await m.move(41);
  await m.turn();
  await expect(m.stats).toContainText('使者 3/3');
  await expect(m.intel).toContainText('清退餘兵');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.select('曹操');
  await m.move(18);
  await m.strike(19);
  await m.select('夏侯惇');
  await m.move(26);
  await m.skill(27);
  await m.select('曹洪');
  await m.move(42);
  await m.strike(43);
  await m.turn();
  await m.settle();
});

test('Early Suanzao dispatches three carts separately and preserves each cart position when the guard leaves', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 18);
  await expect(m.cell(18)).toHaveAccessibleName(/第 1 批糧車，待發/);
  await m.select('曹操');
  await m.work();
  await m.select('夏侯惇');
  await m.move(28);
  await m.select('曹洪');
  await m.move(44);
  await m.turn();
  await m.select('曹操');
  await m.move(20);
  await m.strike(12);
  await m.select('夏侯惇');
  await m.move(29);
  await m.skill(30);
  await m.select('曹洪');
  await m.strike(45);
  await m.turn();
  await m.select('曹操');
  await m.move(22);
  await m.turn();
  await expect(m.cell(20)).toHaveAccessibleName(/第 1 批糧車/);
  await expect(m.intel).toContainText('糧車等護衛');
  await m.move(21);
  await m.turn();
  await expect(m.stats).toContainText('軍糧 1/3');

  for (const [group, name, start, send, first, away, last, finish] of [
    [2, '夏侯惇', 26, 27, 27, 24, 28, 29],
    [3, '曹洪', 42, 42, 43, 40, 44, 45],
  ]) {
    await expect(m.cell(start)).toHaveAccessibleName(new RegExp(`第 ${group} 批糧車，待發`));
    await expect(action(m.frame, 'report')).toBeHidden();
    await m.select(name);
    await m.move(send);
    await m.work();
    await m.turn();
    await m.move(away);
    await m.turn();
    await expect(m.cell(first)).toHaveAccessibleName(new RegExp(`第 ${group} 批糧車`));
    await expect(m.intel).toContainText('糧車等護衛');
    await m.move(first);
    await m.turn();
    await expect(m.cell(last)).toHaveAccessibleName(new RegExp(`第 ${group} 批糧車`));
    await m.move(finish);
    await m.turn();
    await expect(m.stats).toContainText(`軍糧 ${group}/3`);
  }
  await m.settle();
});

test('Early Suanzao waits for orders before a cart moves and waits for the last enemy after delivery', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 18);
  const child = page.frames().find(frame => frame.url().includes('campaign=18'));
  await child.evaluate(() => {
    // Keep one isolated pursuer alive so the two settlement conditions can be tested separately.
    const [pursuer, ...others] = game.units.filter(unit => unit.side === 'enemy');
    for (const unit of others) unit.hp = 0;
    Object.assign(pursuer, { position: cellAt(0, 0), hp: 1, walk: 0 });
    render();
  });
  await m.turn();
  await expect(m.cell(18)).toHaveAccessibleName(/第 1 批糧車，待發/);
  await expect(m.stats).toContainText('軍糧 0/3');

  await child.evaluate(() => {
    Object.assign(game.convoy, { group: 2, step: 2, launched: true });
    game.units.find(unit => unit.skill === 'caohong').position = cellAt(4, 5);
    render();
  });
  await m.turn();
  await expect(m.stats).toContainText('軍糧 3/3');
  await expect(m.stats).toContainText('敵軍 1');
  await expect(m.intel).toContainText('清退餘兵');
  await expect(action(m.frame, 'report')).toBeHidden();
  await m.select('曹操');
  await m.move(8);
  await m.strike(0);
  await m.settle();
});

test('Early Suanzao each cart waits when its next tile is blocked, then advances from the same tile', async ({ page }, info) => {
  const m = await openEarlyTacticalMission(page, info, 18);
  const child = page.frames().find(frame => frame.url().includes('campaign=18'));
  for (const [group, row] of [2, 3, 5].entries()) {
    await child.evaluate(([group, row]) => {
      // Isolate the enemy blocker from the guard requirement on each route.
      const [pursuer, ...others] = game.units.filter(unit => unit.side === 'enemy');
      for (const unit of others) unit.hp = 0;
      Object.assign(pursuer, { position: cellAt(4, row), hp: 1, walk: 0 });
      const [cao, dun, hong] = game.units.filter(unit => unit.side === 'ally');
      cao.position = cellAt(2, row);
      dun.position = cellAt(0, 0);
      hong.position = cellAt(0, 5);
      Object.assign(game.convoy, { group, step: 1, launched: true });
      render();
    }, [group, row]);
    const blocked = row * 8 + 3;
    const cart = new RegExp(`第 ${group+1} 批糧車`);
    await expect(m.intel).toContainText('敵兵靠近');
    await m.turn();
    await expect(m.cell(blocked)).toHaveAccessibleName(cart);
    await expect(m.frame.locator('#message')).toContainText('敵兵靠近 · 先清開路');
    await m.select('曹操');
    await m.move(blocked);
    await m.strike(blocked+1);
    await m.turn();
    await expect(m.cell(blocked+1)).toHaveAccessibleName(cart);
  }
});

test('Early tactics roster portraits and names fit and respond to taps in narrow landscape', async ({ page }, info) => {
  await page.setViewportSize({ width: 568, height: 320 });
  for (const [level, names] of [
    [15, ['劉備', '關羽', '張飛']],
    [17, ['曹操', '夏侯惇', '曹洪']],
    [18, ['曹操', '夏侯惇', '曹洪']],
  ]) {
    const m = await openEarlyTacticalMission(page, info, level);
    for (const name of names) {
      const card = m.frame.locator('#roster').getByRole('button', { name, exact: true });
      const [button, label, portrait] = await Promise.all([
        card.boundingBox(), card.locator('b').boundingBox(), card.locator('img').boundingBox(),
      ]);
      expect(button.height).toBeGreaterThanOrEqual(44);
      for (const box of [label, portrait]) {
        expect(box.x).toBeGreaterThanOrEqual(button.x);
        expect(box.x + box.width).toBeLessThanOrEqual(button.x + button.width);
      }
      await m.select(name);
      await expect(m.frame.locator('#tactics-name')).toContainText(name);
    }
  }
});

test('Early chapter three hazard warnings stay above the board in landscape', async ({ page }, info) => {
  const { width, height } = page.viewportSize();
  const landscape = { width: Math.max(width, height), height: Math.min(width, height) };
  await page.setViewportSize(landscape);

  for (const [level, warning] of [[11, '大雨'], [13, '大雨'], [16, '火勢']]) {
    const m = await openEarlyTacticalMission(page, info, level);
    if (level === 11) await m.turn();
    const banner = m.frame.locator('#tactics-hazard');
    await expect(banner).toContainText(warning);
    await expect(banner).toBeVisible();
    const bannerBox = await banner.boundingBox();
    const boardBox = await m.frame.locator('#board').boundingBox();
    expect(bannerBox.y + bannerBox.height).toBeLessThanOrEqual(boardBox.y);
    expect(bannerBox.y + bannerBox.height).toBeLessThanOrEqual(landscape.height);
  }
});

for (const post of [19, 44]) {
  test(`Early Liandong escapes after Zu Mao diverts Xu Rong at the ${post === 19 ? 'north' : 'south'} post`, async ({ page }, info) => {
    const m = await openEarlyTacticalMission(page, info, 20);
    const scarf = action(m.frame, 'mission');
    await expect(m.frame.locator('#roster button')).toHaveCount(4);
    await expect(scarf).toBeDisabled();
    await expect(m.cell(post)).toHaveAccessibleName(/燒柱，可掛赤幘/);
    await m.select('孫堅');
    await m.move(17);
    await m.select('程普');
    await m.move(25);
    await m.select('黃蓋');
    await m.move(33);
    await m.select('祖茂');
    await m.move(post);
    await m.work();
    await expect(scarf).toBeHidden();
    await expect(m.intel).toContainText('等徐榮追過去');
    await expect(m.cell(post)).toHaveAccessibleName(/赤幘已掛上/);
    await m.turn();

    for (let turn = 1; turn < 4 && !(await m.intel.textContent()).includes('徐榮已被引開'); turn++) await m.turn();
    await expect(m.intel).toContainText('徐榮已被引開');
    await expect(m.stats).toContainText('撤回 3/4');
    await expect(action(m.frame, 'report')).toBeHidden();
    await expect(m.frame.getByRole('button', { name: /敵軍主將 徐榮生命/ })).toBeVisible();

    if (post === 19) {
      await m.select('孫堅');
      await m.move(16);
    }
    await m.select('祖茂');
    await m.move(post === 19 ? 17 : 41);
    await expect(m.stats).toContainText('撤回 4/4');
    await m.turn();
    await m.settle();
  });
}

test('Story choice Yizhou keeps ship movement, attacks, skills and lane switching separate', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCampaign(page, 140);
  const frame = await openVariant(page, '水戰戰棋運糧', '益州備舟');
  const press = target => tapOrClick(info, target);
  const select = name => press(frame.locator('#roster').getByRole('button', { name, exact: true }));
  const cell = index => frame.locator('.cell').nth(index);
  const enemy = cell(13);
  const laneTarget = cell(25);
  const channel = action(frame, 'channel');
  const currentLane = frame.locator('#cargo-channel');
  const hud = frame.locator('#tactics-hud');
  const name = hud.locator('#tactics-hud-name');
  const hp = hud.locator('#tactics-hp');
  const mp = hud.locator('#tactics-mp');
  const attack = frame.locator('#tactics-attack');
  const skill = frame.locator('#tactics-skill');
  const infoButton = frame.locator('#tactics-skill-info');
  const dialogue = frame.locator('#tactics-skill-info-dialog');

  await select('晉軍護衛船');
  await press(cell(24));
  await expect(cell(24)).toHaveAccessibleName(/晉軍護衛船/);
  await expect(frame.locator('#tactics-cancel')).toHaveAccessibleName('撤回移動');
  await press(frame.locator('#tactics-cancel'));
  await expect(laneTarget).toHaveAccessibleName(/晉軍護衛船/);
  await expect(frame.locator('#tactics-cancel')).toBeHidden();
  await press(cell(24));
  await expect(cell(24)).toHaveAccessibleName(/晉軍護衛船/);

  await select('晉軍弓船');
  await expect(name).toHaveText('晉軍弓船');
  await expect(hp).toHaveText('22/22');
  await expect(mp).toHaveText('10/10');
  await expectAttackCues(enemy, cell(12));
  await expect(laneTarget).toHaveClass(/cargo-switch-target/);
  expect((await attackCues(laneTarget)).crossVisible).toBe(false);

  await press(skill);
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(enemy).toHaveClass(/skill-target/);
  expect((await attackCues(enemy)).redFrame).toBe(false);
  await expect(laneTarget).toHaveClass(/(?=.*cargo-switch-target)(?=.*skill-range)/);
  expect(await laneTarget.evaluate(tile => ({
    outline: getComputedStyle(tile).outlineColor,
    rangeShadow: getComputedStyle(tile).boxShadow,
    rangeDot: getComputedStyle(tile, '::before').content,
  }))).toEqual({ outline: 'rgb(195, 245, 255)', rangeShadow: 'none', rangeDot: 'none' });
  await press(infoButton);
  await expect(dialogue).toBeVisible();
  await expect(dialogue).toContainText('連弩齊射');
  await press(dialogue.getByRole('button', { name: '關閉', exact: true }));
  await expect(dialogue).toBeHidden();
  await expect(skill).toHaveAttribute('aria-pressed', 'true');
  await expect(mp).toHaveText('10/10');
  await expect(enemy).toHaveAccessibleName(/截糧快船生命 10\/10/);

  await press(attack);
  await expect(attack).toHaveAttribute('aria-pressed', 'true');
  await expect(skill).toHaveAttribute('aria-pressed', 'false');
  await expect(enemy).not.toHaveClass(/skill-target/);
  await expectAttackCues(enemy, cell(12));
  await press(laneTarget);
  await expect(currentLane).toHaveText('主航道');
  await expect(cell(17)).toHaveAccessibleName(/第 1 批糧船/);
  await expect(attack).toHaveAttribute('aria-pressed', 'true');
  await press(enemy);
  await expect(enemy).toHaveAccessibleName(/截糧快船生命 5\/10/);
  await expect(mp).toHaveText('10/10');
  await expect(frame.locator('.cell.attack')).toHaveCount(0);

  await select('王濬');
  await expect(name).toHaveText('王濬');
  await expect(hp).toHaveText('28/28');
  await press(cell(19));
  await expect(cell(19)).toHaveAccessibleName(/王濬/);
  await expect(enemy).not.toHaveClass(/\battack\b/);
  await press(skill);
  await expect(enemy).toHaveClass(/skill-target/);
  await press(enemy);
  await expect(enemy).not.toHaveAccessibleName(/截糧快船/);
  await expect(mp).toHaveText('6/10');

  await expect(laneTarget).toHaveClass(/cargo-switch-target/);
  await press(channel);
  await expect(currentLane).toHaveText('沿岸航道');
  await expect(laneTarget).toHaveAccessibleName(/第 1 批糧船/);
  await expect(hud).toBeInViewport();
});
