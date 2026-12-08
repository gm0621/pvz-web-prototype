const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('hero/battle-lab/');
});

test('tactics explains spent actions and restores them on the next turn', async ({ page }) => {
  const cell = index => page.locator('.cell').nth(index);
  const message = page.getByRole('status');

  await cell(19).click();
  await cell(18).click();
  await expect(cell(19)).toHaveAccessibleName(/曹操/);
  await expect(message).toContainText('本回合已移動');

  await cell(20).click();
  await cell(20).click();
  await expect(cell(20)).toHaveAccessibleName(/生命 3\/8/);
  await expect(message).toContainText('本回合已攻擊');

  await page.getByRole('button', { name: '結束回合' }).click();
  await expect(page.locator('#stats')).toContainText('回合 2');
  await expect(cell(20)).toHaveAccessibleName(/可攻擊/);
});

test('defense labels the merging road, prevents building while paused and shows the result', async ({ page }) => {
  await page.clock.install();
  await page.getByRole('button', { name: /雙路守城/ }).click();
  const cell = index => page.locator('.cell').nth(index);
  const wave = page.locator('[data-action=wave]');
  const pause = page.locator('[data-action=pause]');

  await expect(cell(26)).toHaveText('›');
  await wave.click();
  await page.clock.runFor(900);
  await pause.click();
  await expect(wave).toHaveText('第 1 波已暫停');
  await expect(page.getByRole('button', { name: '箭塔 45' })).toBeDisabled();
  const positions = await page.locator('.invader').evaluateAll(enemies => enemies.map(enemy => enemy.style.cssText));
  await cell(19).click();
  await page.clock.runFor(1000);
  await expect(page.locator('.tower')).toHaveCount(0);
  expect(await page.locator('.invader').evaluateAll(enemies => enemies.map(enemy => enemy.style.cssText))).toEqual(positions);

  await pause.click();
  await page.clock.runFor(16000);
  await expect(wave).toHaveText('迎接第 2 波');
  await wave.click();
  await page.clock.runFor(16000);
  await expect(wave).toBeDisabled();
  await expect(wave).toHaveText('城門失守');
});

test('each general has a distinct skill and shows its targeting range', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const skill = page.locator('#command-action');
  const title = page.locator('#command-title');
  const message = page.getByRole('status');
  const endTurn = page.getByRole('button', { name: '結束回合' });
  const retry = page.getByRole('button', { name: '重玩' });

  await press(cell(24));
  await press(skill);
  await expect(page.locator('#command-detail')).toContainText('沒有可打的敵人');
  await expect(title).toHaveText('破陣斬 · 射程 1 格');
  await expect(page.locator('#command-detail')).toBeInViewport();
  await expect(page.locator('.skill-target')).toHaveCount(0);
  await press(skill);
  await expect(skill).toHaveText('用破陣斬');
  await expect(cell(25)).toHaveAccessibleName(/可移動/);

  await press(skill);
  await press(endTurn);
  await expect(page.locator('#stats')).toContainText('回合 2');
  await expect(page.locator('.skill-range')).toHaveCount(0);
  await expect(skill).toHaveText('用破陣斬');
  await expect(skill).toBeEnabled();

  await press(retry);
  await expect(title).toHaveText('曹操 · 普攻 1 格');
  await press(cell(19));
  await expect(cell(20)).toHaveAccessibleName(/可攻擊/);
  await press(skill);
  await expect(cell(19)).toHaveAccessibleName(/有護盾/);
  await expect(skill).toHaveText('本場已用完');
  await press(endTurn);
  await expect(message).toContainText('護隊令擋下 2 點');
  await expect(page.locator('.unit-guard')).toHaveCount(0);
  await expect(skill).toBeDisabled();

  await press(retry);
  await press(cell(33));
  await expect(title).toHaveText('夏侯淵 · 普攻 3 格');
  await expect(cell(27)).toHaveAccessibleName(/普攻範圍/);
  await expect(cell(20)).not.toHaveAccessibleName(/可攻擊/);
  await press(skill);
  await expect(cell(20)).toHaveAccessibleName(/可用技能/);
  await expect(title).toHaveText('穿雲箭 · 射程 5 格');
  await expect(page.locator('#command-detail')).toHaveText('點紫框裡的敵人出招。');
  await press(cell(13));
  await expect(cell(13)).toHaveAccessibleName(/生命 7\/7/);
  await expect(skill).toHaveText('取消瞄準');
  await press(skill);
  await expect(cell(20)).not.toHaveAccessibleName(/可用技能/);
  await press(skill);
  await press(cell(20));
  await expect(cell(20)).toHaveAccessibleName(/生命 3\/8/);
  await expect(message).toContainText('穿雲箭');
  await expect(skill).toBeDisabled();

  await press(retry);
  await press(cell(19));
  await press(cell(24));
  await press(cell(27));
  await press(endTurn);
  await press(cell(28));
  await expect(title).toHaveText('夏侯惇 · 普攻 1 格');
  await press(skill);
  await expect(cell(20)).toHaveAccessibleName(/可用技能/);
  await press(cell(20));
  await expect(cell(20)).toHaveAccessibleName(/生命 1\/8/);
  await expect(message).toContainText('破陣斬');
  await expect(skill).toHaveText('本場已用完');
});

test('upgrade both towers and face all three enemy types across three waves', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.clock.install();
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const action = name => page.locator(`[data-action=${name}]`);
  const cell = index => page.locator('.cell').nth(index);
  const upgrade = page.locator('#command-action');
  const wave = action('wave');
  const stats = page.locator('#stats');

  await press(page.getByRole('button', { name: /雙路守城/ }));
  await press(cell(19));
  await press(cell(19));
  await expect(upgrade).toHaveText('升級 35 軍資');
  await press(upgrade);
  await expect(cell(19)).toHaveAccessibleName(/箭塔 2 級/);
  await expect(upgrade).toBeDisabled();
  await expect(stats).toContainText('軍資 50');

  await press(action('slow'));
  await press(cell(35));
  await press(cell(35));
  await expect(upgrade).toHaveText('升級 25 軍資');
  await expect(upgrade).toBeDisabled();
  await expect(page.locator('#command-detail')).toContainText('軍資還不夠');

  await press(wave);
  await page.clock.runFor(1600);
  await expect(page.locator('.invader[data-kind=foot]').first()).toBeVisible();
  await expect(page.locator('.invader[data-kind=scout]').first()).toBeVisible();
  await page.clock.runFor(900);
  await press(action('pause'));
  await expect(upgrade).toBeDisabled();
  await expect(cell(35)).toHaveAccessibleName(/緩行臺 1 級/);
  const battleSnapshot = () => page.evaluate(() => JSON.stringify({
    enemies: game.enemies, towers: [...game.towers], spawned: game.spawned, spawnIn: game.spawnIn,
    supplies: game.supplies, gateHp: game.gateHp
  }));
  const paused = await battleSnapshot();
  await page.clock.runFor(1000);
  expect(await battleSnapshot()).toBe(paused);
  await press(action('pause'));
  await page.clock.runFor(11000);
  await expect(wave).toHaveText('迎接第 2 波');
  await expect(upgrade).toBeEnabled();
  await press(upgrade);
  await expect(cell(35)).toHaveAccessibleName(/緩行臺 2 級/);

  await press(action('arrow'));
  await press(cell(36));
  await press(wave);
  await page.clock.runFor(1800);
  await expect(page.locator('.invader[data-kind=shield]').first()).toBeVisible();
  await page.clock.runFor(12000);
  await expect(wave).toHaveText('迎接第 3 波');

  await press(cell(36));
  await press(upgrade);
  await press(action('arrow'));
  await press(cell(20));
  await press(wave);
  await page.clock.runFor(15000);
  await expect(wave).toHaveText('三波已守住');
  await expect(stats).toContainText('城門 8/8');
  await expect(stats).toContainText('擊退 21');

  await press(page.getByRole('button', { name: '重玩' }));
  await expect(wave).toHaveText('迎接第 1 波');
  await expect(page.locator('.tower')).toHaveCount(0);
  await expect(stats).toContainText('軍資 130');
});

test('tower upgrades improve actual shots and overlapping slow effects expire separately', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const upgrade = page.locator('#command-action');
  const towerSamples = targets => page.evaluate(targets => {
    game.wave = 2;
    game.spawnIn = 60;
    game.active = true;
    const hits = targets.map(target => {
      const unit = { ...target, route: 0, maxHp: target.hp, slows: [0, 0] };
      game.enemies = [unit];
      game.towers.get(19).wait = 0;
      stepDefense(0.04);
      return { damage: target.hp - unit.hp, speed: (unit.progress - target.progress) / 0.04 };
    });
    game.active = false;
    game.enemies = [];
    return hits;
  }, targets);

  const arrowTargets = [
    { kind: 'foot', progress: 0.5, hp: 11 },
    { kind: 'foot', progress: 1, hp: 11 },
    { kind: 'scout', progress: 1, hp: 9 },
    { kind: 'shield', progress: 1, hp: 17 }
  ];
  await press(page.getByRole('button', { name: /雙路守城/ }));
  await press(cell(19));
  await press(cell(19));
  const basic = await towerSamples(arrowTargets);
  expect(basic.map(hit => hit.damage)).toEqual([0, 4, 4, 3]);
  expect(basic[2].speed).toBeGreaterThan(basic[1].speed);
  expect(basic[1].speed).toBeGreaterThan(basic[3].speed);

  await press(upgrade);
  const upgraded = await towerSamples(arrowTargets);
  expect(upgraded.map(hit => hit.damage)).toEqual([7, 7, 7, 6]);

  await press(page.getByRole('button', { name: '重玩' }));
  const slowTargets = [
    { kind: 'scout', progress: 1, hp: 9 },
    { kind: 'scout', progress: 1.5, hp: 9 }
  ];
  const slowType = page.getByRole('button', { name: '緩行臺 30' });
  await press(slowType);
  await press(cell(19));
  await press(cell(19));
  const basicSlow = await towerSamples(slowTargets);
  expect(basicSlow[0].speed).toBeCloseTo(1.65);
  expect(basicSlow[1].speed).toBeCloseTo(1.65 * 0.56);
  await press(upgrade);
  const upgradedSlow = await towerSamples(slowTargets);
  expect(upgradedSlow[0].speed).toBeCloseTo(1.65 * 0.37);
  expect(upgradedSlow[1].speed).toBeCloseTo(1.65 * 0.37);

  await press(slowType);
  await press(cell(35));
  const results = await page.evaluate(() => {
    game.wave = 1;
    game.spawnIn = 60;
    game.active = true;
    const runner = { kind: 'scout', route: 0, progress: 4.1, hp: 7, maxHp: 7, slows: [0, 0] };
    game.enemies = [runner];
    const basic = game.towers.get(35);
    const upgraded = game.towers.get(19);
    basic.wait = 60;
    upgraded.wait = 0;
    const measure = () => {
      const before = runner.progress;
      stepDefense(0.05);
      return (runner.progress - before) / 0.05;
    };

    const whileUpgraded = measure();
    upgraded.wait = 60;
    for (let i = 0; i < 29; i++) stepDefense(0.05);
    basic.wait = 0;
    const whileBoth = measure();
    basic.wait = 60;
    stepDefense(0.05);
    stepDefense(0.05);
    const afterUpgraded = measure();
    for (let i = 0; i < 22; i++) stepDefense(0.05);
    const afterBoth = measure();
    game.active = false;
    return { whileUpgraded, whileBoth, afterUpgraded, afterBoth };
  });
  expect(results.whileUpgraded).toBeCloseTo(1.65 * 0.37);
  expect(results.whileBoth).toBeCloseTo(1.65 * 0.37);
  expect(results.afterUpgraded).toBeCloseTo(1.65 * 0.56);
  expect(results.afterBoth).toBeCloseTo(1.65);
});
