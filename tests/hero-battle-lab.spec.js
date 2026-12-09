const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('hero/battle-lab/');
});

test('the order dialog shows vitals, highlights attacks and can strike directly or preview first', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const menu = page.getByRole('dialog', { name: /曹操/ });
  const attack = page.locator('#tactics-attack');
  const hint = page.locator('#tactics-hint');

  await expect(menu).toBeVisible();
  await expect(page.locator('#tactics-hp')).toHaveText('15/15');
  await expect(page.locator('#tactics-mp')).toHaveText('10/10');
  await expect(attack).toHaveAccessibleName(/攻擊.*射程 1 格/);
  await expect(attack).toBeInViewport();
  await press(attack);
  await expect(hint).toContainText('射程內沒有敵人');
  await expect(cell(18)).toHaveClass(/attack-range/);
  await expect(cell(20)).not.toHaveClass(/attack-range/);
  await press(page.locator('#tactics-cancel'));

  await press(page.locator('#tactics-close'));
  await expect(menu).toBeHidden();
  await press(cell(17));
  await expect(menu).toBeVisible();
  await press(cell(19));
  await expect(page.getByRole('status')).toContainText('已移動');

  await press(cell(20));
  await expect(hint).toContainText('−5 生命 · 敵方反擊 −2');
  await expect(cell(20)).toHaveAccessibleName(/生命 8\/8/);
  await press(page.locator('#tactics-cancel'));
  await expect(attack).toHaveAccessibleName(/^攻擊/);
  await expect(cell(19)).toHaveAccessibleName(/生命 15\/15/);

  await press(attack);
  await expect(cell(20)).toHaveClass(/attack-range/);
  await expect(cell(20)).toHaveAccessibleName(/可攻擊/);
  await expect(cell(21)).not.toHaveClass(/attack-range/);
  await press(cell(20));
  await expect(cell(20)).toHaveAccessibleName(/生命 3\/8/);
  await expect(page.locator('#tactics-hp')).toHaveText('13/15');
  await expect(page.locator('#tactics-mp')).toHaveText('10/10');
  await expect(attack).toBeDisabled();

  await press(page.getByRole('button', { name: '結束回合' }));
  await expect(page.locator('#stats')).toContainText('回合 2');
  await expect(attack).toBeEnabled();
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

test('skill targeting uses MP only on a cast and recovers MP on the next turn', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const skill = page.locator('#tactics-skill');
  const title = page.locator('#tactics-name');
  const hint = page.locator('#tactics-hint');
  const mp = page.locator('#tactics-mp');
  const message = page.getByRole('status');
  const endTurn = page.getByRole('button', { name: '結束回合' });
  const retry = page.getByRole('button', { name: '重玩' });

  await press(cell(24));
  await press(skill);
  await expect(hint).toContainText('射程內沒有敵人');
  await expect(skill).toHaveAccessibleName(/破陣斬 · 5 MP/);
  await expect(page.locator('.skill-target')).toHaveCount(0);
  await press(page.locator('#tactics-cancel'));
  await expect(mp).toHaveText('10/10');
  await expect(cell(25)).toHaveAccessibleName(/可移動/);
  await press(skill);
  await press(endTurn);
  await expect(page.locator('#stats')).toContainText('回合 2');
  await expect(page.locator('.skill-range')).toHaveCount(0);
  await expect(mp).toHaveText('10/10');

  await press(retry);
  await expect(title).toHaveText('曹操 · 指揮');
  await press(cell(19));
  await press(skill);
  await expect(cell(19)).toHaveAccessibleName(/可用絕招/);
  await expect(hint).toContainText('護住 2 格內友軍');
  await press(skill);
  await expect(cell(19)).toHaveAccessibleName(/有護盾/);
  await expect(mp).toHaveText('4/10');
  await press(endTurn);
  await expect(message).toContainText('護隊令擋下 2 點');
  await expect(page.locator('.unit-guard')).toHaveCount(0);
  await expect(mp).toHaveText('6/10');
  await expect(skill).toBeEnabled();
  await press(skill);
  await press(skill);
  await expect(mp).toHaveText('0/10');
  await press(endTurn);
  await expect(mp).toHaveText('2/10');
  await expect(hint).toContainText('MP 不足');
  await expect(skill).toBeDisabled();

  await press(retry);
  await press(cell(33));
  await expect(title).toHaveText('夏侯淵 · 弓手');
  await expect(cell(27)).toHaveAccessibleName(/普攻範圍/);
  await expect(cell(20)).not.toHaveAccessibleName(/可攻擊/);
  await press(skill);
  await expect(cell(20)).toHaveAccessibleName(/可用絕招/);
  await expect(hint).toContainText('射程 5 格');
  await expect(cell(13)).not.toHaveClass(/skill-range/);
  await press(cell(13));
  await expect(cell(13)).toHaveAccessibleName(/生命 7\/7/);
  await expect(mp).toHaveText('10/10');
  await press(page.locator('#tactics-cancel'));
  await expect(cell(20)).not.toHaveAccessibleName(/可用絕招/);
  await press(skill);
  await press(cell(20));
  await expect(cell(20)).toHaveAccessibleName(/生命 3\/8/);
  await expect(message).toContainText('穿雲箭');
  await expect(mp).toHaveText('4/10');

  await press(retry);
  await press(cell(19));
  await press(cell(24));
  await press(cell(27));
  await press(endTurn);
  await press(cell(28));
  await expect(title).toHaveText('夏侯惇 · 前衛');
  await press(skill);
  await expect(cell(20)).toHaveAccessibleName(/可用絕招/);
  await press(cell(20));
  await expect(cell(20)).not.toHaveAccessibleName(/山道斥候/);
  await expect(message).toContainText('扣 7 點生命');
  await expect(mp).toHaveText('5/10');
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

test('high ground, forest movement and the supply post affect play', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const command = page.locator('#tactics-attack');
  const end = page.getByRole('button', { name: '結束回合' });
  const atlas = await page.request.get('hero/battle-lab/terrain-atlas.webp');
  expect(atlas.ok()).toBe(true);
  const terrainTiles = [
    { index: 2, name: '高地', position: /^0(?:%|px) 0(?:%|px)$/ },
    { index: 3, name: '石壁', position: /^100% 0(?:%|px)$/ },
    { index: 10, name: '樹林', position: /^0(?:%|px) 100%$/ },
  ];
  for (const { index, name, position } of terrainTiles) {
    const tile = cell(index);
    const art = tile.locator('.terrain-art');
    await expect(tile).toHaveAccessibleName(new RegExp(name));
    await expect(tile).toHaveText('');
    await expect(art).toBeVisible();
    await expect(art).toHaveCSS('background-image', /terrain-atlas\.webp/);
    await expect(art).toHaveCSS('background-position', position);
  }
  await expect(cell(10)).toHaveAccessibleName(/樹林.*可移動/);
  await expect(cell(2)).not.toHaveAccessibleName(/可移動/);
  await expect(cell(3)).not.toHaveAccessibleName(/可移動|可攻擊/);
  await expect(cell(26).locator('.camp-tent')).toBeVisible();
  await expect(cell(26)).toHaveAccessibleName(/補給營帳/);

  await press(cell(19));
  await press(page.locator('#roster').getByRole('button', { name: /夏侯淵/ }));
  await press(cell(26));
  await press(end);

  await press(cell(26));
  await press(cell(28));
  await press(cell(12));
  await expect(page.locator('#tactics-hint')).toContainText('−5 生命（高地加成）');
  await press(command);
  await expect(cell(12)).toHaveAccessibleName(/生命 2\/7/);

  await press(cell(19));
  await press(cell(26));
  await expect(cell(26)).toHaveAccessibleName(/補給營帳.*曹操/);
  await expect(cell(26).locator('.camp-tent')).toBeVisible();
  await press(end);
  await expect(page.getByRole('status')).toContainText('曹操在補給營帳回復');
  await expect(page.getByRole('status')).toContainText('山寨援軍到了');
});

test('a full mountain battle requires holding the depot through the enemy turn', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const end = page.getByRole('button', { name: '結束回合' });
  const finishMove = async (from, to, target) => {
    await press(cell(from));
    await press(cell(to));
    if (target !== undefined) {
      await press(cell(target));
      await press(page.locator('#tactics-attack'));
    }
  };

  await finishMove(33, 42);
  await press(page.locator('#tactics-skill'));
  await press(cell(20));
  await finishMove(24, 27);
  await finishMove(17, 19, 20);
  await press(end);

  await finishMove(42, 44);
  await finishMove(27, 20);
  await press(page.locator('#tactics-skill'));
  await press(cell(12));
  await finishMove(19, 29);
  await press(end);
  await expect(page.locator('#stats')).toContainText('回合 3/9');
  await expect(page.getByRole('status')).toContainText('山寨援軍到了');

  await finishMove(44, 45);
  await finishMove(20, 22, 23);
  await finishMove(29, 31, 23);
  await press(end);

  const next = page.getByRole('button', { name: /前往雙路守城/ });
  await expect(next).toBeHidden();
  await expect(page.locator('#stats')).toContainText('敵軍 1');
  await finishMove(22, 23);
  await expect(page.locator('#tactics-intel')).toContainText('守住糧倉');
  await expect(next).toBeHidden();
  await press(page.getByRole('button', { name: '撤回移動' }));
  await expect(cell(22)).toHaveAccessibleName(/夏侯惇/);
  await expect(page.locator('#tactics-intel')).toContainText('進駐右側糧倉');
  await press(cell(23));
  await expect(page.locator('#tactics-intel')).toContainText('守住糧倉');
  await press(end);
  await expect(page.getByRole('status')).toContainText('過關');
  await press(next);
  await expect(page.locator('#mission-title')).toHaveText('雙路守城');
  await expect(page.locator('#roster')).toBeHidden();
});

test('battle animations lock input and apply damage at contact before playing the counter', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const actor = page.locator('.motion-actor');
  const end = page.getByRole('button', { name: '結束回合' });
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      return animate.call(this, frames, { ...options, duration: options.duration * 2 });
    };
  });

  await press(cell(19));
  await expect(actor).toBeVisible();
  await expect(end).toBeDisabled();
  await expect(cell(17)).toHaveAccessibleName(/曹操/);
  await expect(cell(19)).toHaveAccessibleName(/曹操/);

  await press(cell(20));
  await press(page.locator('#tactics-attack'));
  await expect(page.locator('.motion-actor[data-cue=melee]')).toBeVisible();
  await expect(cell(20)).toHaveAccessibleName(/生命 8\/8/);
  await expect(page.locator('.motion-number')).toHaveText('−5');
  await expect(cell(20)).toHaveAccessibleName(/生命 3\/8/);
  await expect(page.locator('.motion-actor[data-cue=counter]')).toBeVisible();
  await expect(cell(19)).toHaveAccessibleName(/生命 15\/15/);
  await expect(page.locator('.motion-number')).toHaveText('−2');
  await expect(cell(19)).toHaveAccessibleName(/生命 13\/15/);
  await expect(end).toBeEnabled();
  await expect(actor).toHaveCount(0);
});

test('replaying during an arrow animation cancels the old shot', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await press(cell(33));
  await press(page.locator('#tactics-skill'));
  await press(cell(20));
  await expect(page.locator('.motion-skill-arrow')).toBeVisible();
  await press(page.getByRole('button', { name: '重玩' }));
  await expect(page.locator('#tactics-motion > *')).toHaveCount(0);
  await expect(page.locator('#tactics-name')).toHaveText('曹操 · 指揮');
  await expect(cell(20)).toHaveAccessibleName(/生命 8\/8/);
  await expect(page.getByRole('button', { name: '結束回合' })).toBeEnabled();
  expect(errors).toEqual([]);
});

test('the board and orders fit together while reference information stays in help', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const board = page.locator('#board');
  const popup = page.locator('#tactics-popup');
  const help = page.getByRole('dialog', { name: /山道奪糧.*玩法/ });
  await expect(page.locator('.cover')).toBeHidden();
  await expect(page.locator('#objective')).toBeHidden();
  await expect(page.locator('#legend')).toBeHidden();
  await expect(board).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#tactics-attack')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#tactics-skill')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-action=end]')).toBeInViewport({ ratio: 1 });

  const [field, orders] = await Promise.all([board.boundingBox(), popup.boundingBox()]);
  const viewport = page.viewportSize();
  expect(field.height).toBeGreaterThan(viewport.height / 2);
  expect(field.y + field.height).toBeLessThan(orders.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);

  const sprite = await page.locator('.cell').nth(17).locator('.battle-sprite').elementHandle();
  await press(page.locator('#tactics-skill'));
  await expect(page.locator('.cell').nth(17)).toHaveClass(/skill-target/);
  expect(await sprite.evaluate(element => element.isConnected)).toBe(true);
  await press(page.locator('#tactics-cancel'));

  await press(page.getByRole('button', { name: '玩法', exact: true }));
  await expect(help).toBeVisible();
  await expect(help).toContainText('9 回合內');
  await expect(help).toContainText('第 3 回合山寨援兵');
  await press(help.getByRole('button', { name: '關閉' }));
  await expect(help).toBeHidden();
  await expect(page.locator('#tactics-attack')).toBeEnabled();
});

test('selecting a general shows both ranges and an unspent move can be undone', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const undo = page.getByRole('button', { name: '撤回移動' });
  const attack = page.locator('#tactics-attack');

  await press(cell(17));
  await expect(cell(18)).toHaveClass(/\bmove\b/);
  await expect(cell(18)).toHaveClass(/attack-range/);
  await expect(cell(18)).toHaveAccessibleName(/普攻範圍.*可移動/);
  const markers = await cell(18).evaluate(tile => {
    const crosshair = getComputedStyle(tile, '::before');
    const frame = getComputedStyle(tile, '::after');
    return { target: crosshair.borderRadius, lines: crosshair.backgroundImage, movement: frame.borderTopStyle };
  });
  expect(markers.target).toBe('50%');
  expect(markers.lines.match(/linear-gradient/g)).toHaveLength(2);
  expect(markers.movement).toBe('dashed');
  await expect(cell(19)).toHaveClass(/\bmove\b/);
  await expect(cell(19)).not.toHaveClass(/attack-range/);

  await press(cell(19));
  await expect(cell(19)).toHaveAccessibleName(/曹操生命 15\/15/);
  await expect(cell(20)).toHaveClass(/attack-range/);
  await expect(page.locator('.cell.move')).toHaveCount(0);
  await expect(cell(17)).toHaveAccessibleName(/原本位置，可撤回/);

  await press(attack);
  await expect(undo).toBeHidden();
  await press(page.getByRole('button', { name: '取消', exact: true }));
  await press(undo);
  await expect(cell(17)).toHaveAccessibleName(/曹操生命 15\/15.*MP 10\/10/);
  await expect(cell(19)).toHaveClass(/\bmove\b/);
  await expect(cell(20)).not.toHaveClass(/attack-range/);

  await press(cell(18));
  await expect(undo).toBeVisible();
  await press(cell(17));
  await expect(cell(17)).toHaveAccessibleName(/曹操/);
  await expect(undo).toBeHidden();

  await press(cell(19));
  await press(attack);
  await press(cell(20));
  await expect(page.locator('#tactics-hint')).toContainText('這回合已出手');
  await expect(undo).toBeHidden();
  await expect(cell(17)).not.toHaveClass(/move-origin/);

  await press(page.getByRole('button', { name: '重玩' }));
  await press(cell(19));
  const skill = page.locator('#tactics-skill');
  await press(skill);
  await press(skill);
  await expect(page.locator('#tactics-mp')).toHaveText('4/10');
  await expect(undo).toBeHidden();
});

test('undo cannot overwrite a teammate, and an ended turn keeps the new position', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const undo = page.getByRole('button', { name: '撤回移動' });
  await press(cell(19));
  await press(cell(24));
  await press(cell(17));
  await press(cell(19));
  await press(undo);
  await expect(page.locator('#tactics-hint')).toContainText('原位有人');
  await expect(cell(17)).toHaveAccessibleName(/夏侯惇/);
  await expect(cell(19)).toHaveAccessibleName(/曹操/);

  await press(cell(17));
  await press(undo);
  await press(cell(19));
  await press(undo);
  await expect(cell(17)).toHaveAccessibleName(/曹操/);
  await expect(cell(24)).toHaveAccessibleName(/夏侯惇/);

  await press(cell(18));
  await expect(undo).toBeVisible();
  await press(page.getByRole('button', { name: '結束回合' }));
  await expect(page.locator('#stats')).toContainText('回合 2');
  await expect(cell(18)).toHaveAccessibleName(/曹操/);
  await expect(undo).toBeHidden();
  await expect(cell(17)).not.toHaveClass(/move-origin/);
});

test('right click and Escape cancel a move in progress or undo an unspent move', async ({ page }) => {
  const cell = index => page.locator('.cell').nth(index);
  const undo = page.getByRole('button', { name: '撤回移動' });
  const attack = page.locator('#tactics-attack');
  const activeMove = page.locator('#tactics-motion .motion-actor');
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      return animate.call(this, frames, { ...options, duration: options.duration * 3 });
    };
  });

  await cell(19).click();
  await expect(activeMove).toBeVisible();
  const destination = await cell(19).boundingBox();
  await page.mouse.click(destination.x + destination.width / 2, destination.y + destination.height / 2, { button: 'right' });
  await expect(page.getByRole('status')).toContainText('已取消移動');
  await expect(cell(17)).toHaveAccessibleName(/曹操/);
  await expect(cell(19)).toHaveAccessibleName(/可移動/);

  await cell(19).click();
  await expect(activeMove).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(activeMove).toHaveCount(0);
  await expect(cell(17)).toHaveAccessibleName(/曹操/);

  await cell(19).click();
  await expect(undo).toBeEnabled();
  await expect(undo).toHaveText('撤回移動');
  expect((await undo.boundingBox()).width).toBeGreaterThanOrEqual(64);
  await cell(18).click({ button: 'right' });
  await expect(cell(17)).toHaveAccessibleName(/曹操/);

  await cell(19).click();
  await attack.click();
  await page.keyboard.press('Escape');
  await expect(attack).toHaveAttribute('aria-pressed', 'false');
  await expect(cell(19)).toHaveAccessibleName(/曹操/);
  await expect(undo).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(cell(17)).toHaveAccessibleName(/曹操/);
  await expect(undo).toBeHidden();
});

test('enemies face the nearest ally and turn to the actual opponent during an attack', async ({ page }) => {
  const cell = index => page.locator('.cell').nth(index);
  const scout = cell(20).locator('.token');
  const bow = cell(13).locator('.token');
  await expect(scout).toHaveCSS('--facing', '1');
  await expect(bow).toHaveCSS('--facing', '-1');

  await page.evaluate(() => {
    game.units[0].position = 21;
    game.units[1].position = 19;
    game.units[2].position = 41;
    render();
  });
  await expect(scout).toHaveCSS('--facing', '-1');
  await cell(22).click();
  await expect(cell(22)).toHaveAccessibleName(/曹操/);
  await expect(bow).toHaveCSS('--facing', '1');

  await page.getByRole('button', { name: '撤回移動' }).click();
  await cell(19).click();
  await page.locator('#tactics-attack').click();
  await cell(20).click();
  await expect(page.locator('.motion-actor[data-cue=melee]')).toBeVisible();
  await expect(scout).toHaveCSS('--facing', '1');
  await expect(page.locator('.motion-actor[data-cue=counter] .token')).toHaveCSS('--facing', '1');
});
