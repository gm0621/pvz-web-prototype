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

async function previewDefense(page, cell, name, press) {
  await press(cell);
  await press(page.getByRole('dialog', { name: '在這格佈防' }).getByRole('button', { name, exact: true }));
}

async function pressDefenseCenter(page, target, hasTouch) {
  await target.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await target.boundingBox();
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  if (hasTouch) await page.touchscreen.tap(centerX, centerY);
  else await page.mouse.click(centerX, centerY);
}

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
  await expect(cell(19)).toHaveAttribute('aria-disabled', 'true');
  const positions = await page.locator('.invader').evaluateAll(enemies => enemies.map(enemy => enemy.style.cssText));
  const blockedPad = await cell(19).boundingBox();
  await page.mouse.click(blockedPad.x + blockedPad.width / 2, blockedPad.y + blockedPad.height / 2);
  await page.clock.runFor(1000);
  await expect(page.locator('#defense-picker')).toBeHidden();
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

test('upgrade arrow and slow towers and face different enemies in the opening waves', async ({ page }, info) => {
  test.setTimeout(90_000);
  const time = new Date('2026-12-09T12:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.reload();
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const action = name => page.locator(`[data-action=${name}]`);
  const cell = index => page.locator('.cell').nth(index);
  const upgrade = page.locator('#command-action');
  const wave = action('wave');
  const stats = page.locator('#stats');

  await press(page.getByRole('button', { name: /雙路守城/ }));
  await previewDefense(page, cell(19), '箭塔 45', press);
  await expect(upgrade).toHaveText('建造 45');
  await press(upgrade);
  await expect(upgrade).toHaveText('升級 35 軍資');
  await press(upgrade);
  await expect(cell(19)).toHaveAccessibleName(/箭塔 2 級/);
  await expect(upgrade).toBeDisabled();
  await expect(stats).toContainText('軍資 50');

  await previewDefense(page, cell(35), '緩行臺 30', press);
  await press(upgrade);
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

  await previewDefense(page, cell(36), '箭塔 45', press);
  await press(upgrade);
  await press(wave);
  await page.clock.runFor(1800);
  await expect(page.locator('.invader[data-kind=shield]').first()).toBeVisible();
  await page.clock.runFor(12000);
  await expect(wave).toHaveText('迎接第 3 波');

  await press(cell(36));
  await press(upgrade);
  await press(cell(20));
  const picker = page.getByRole('dialog', { name: '在這格佈防' });
  const arrow = picker.getByRole('button', { name: '箭塔 45' });
  await expect(arrow).toBeDisabled();
  await expect(arrow).toContainText('軍資不足');
  await press(picker.getByRole('button', { name: '取消' }));
  await press(wave);
  await page.clock.runFor(15000);
  await expect(wave).toHaveText('迎接第 4 波');
  await expect(stats).toContainText('城門 8/8');
  await expect(stats).toContainText('擊退 24');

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
  await previewDefense(page, cell(19), '箭塔 45', press);
  await press(upgrade);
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
  await previewDefense(page, cell(19), '緩行臺 30', press);
  await press(upgrade);
  const basicSlow = await towerSamples(slowTargets);
  expect(basicSlow[0].speed).toBeCloseTo(1.65);
  expect(basicSlow[1].speed).toBeCloseTo(1.65 * 0.56);
  await press(upgrade);
  const upgradedSlow = await towerSamples(slowTargets);
  expect(upgradedSlow[0].speed).toBeCloseTo(1.65 * 0.37);
  expect(upgradedSlow[1].speed).toBeCloseTo(1.65 * 0.37);

  await previewDefense(page, cell(35), '緩行臺 30', press);
  await press(upgrade);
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

test('Cao Cao previews the fire area and spends MP only when confirming', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const plan = page.locator('#tactics-strategy');
  const hint = page.locator('#tactics-hint');

  await expect(cell(23)).toHaveAccessibleName(/山寨主將 石魁生命 10\/10/);
  await press(cell(19));
  await expect(plan).toBeEnabled();
  await press(plan);
  await press(cell(21));
  await expect(page.locator('.fire-zone')).toHaveCount(5);
  await expect(cell(21)).toHaveClass(/fire-center/);
  await expect(hint).toContainText('山道弓手 −4 生命、山道斥候 −4 生命');
  await expect(page.locator('#tactics-mp')).toHaveText('10/10');
  await press(page.getByRole('button', { name: '取消', exact: true }));
  await expect(page.locator('.fire-zone')).toHaveCount(0);
  await expect(cell(20)).toHaveAccessibleName(/生命 8\/8/);

  await press(plan);
  await press(cell(18));
  await expect(plan).toBeDisabled();
  await expect(hint).toContainText('火勢內沒有敵軍');
  await press(cell(21));
  await press(plan);
  await expect(page.locator('#tactics-mp')).toHaveText('5/10');
  await expect(cell(13)).toHaveAccessibleName(/生命 3\/7/);
  await expect(cell(20)).toHaveAccessibleName(/生命 4\/8/);
  await expect(cell(19)).toHaveAccessibleName(/曹操生命 15\/15/);
  await expect(page.locator('#tactics-cancel')).toBeHidden();
  await press(cell(24));
  await expect(plan).toBeHidden();
});

test('the depot commander can be challenged without changing the level objective', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const end = page.getByRole('button', { name: '結束回合' });
  const skill = page.locator('#tactics-skill');
  const attack = page.locator('#tactics-attack');
  const challenge = page.locator('#tactics-duel-open');
  const duel = page.getByRole('dialog', { name: '糧倉前的單挑' });
  const next = page.getByRole('button', { name: /前往雙路守城/ });
  const march = async (from, to) => {
    await press(cell(from));
    await press(cell(to));
  };

  await march(33, 42);
  await press(skill);
  await press(cell(20));
  await march(24, 27);
  await march(17, 19);
  await press(cell(20));
  await press(attack);
  await press(end);

  await march(42, 44);
  await march(27, 20);
  await press(skill);
  await press(cell(12));
  await march(19, 29);
  await press(end);

  await march(20, 22);
  await press(cell(23));
  await expect(challenge).toBeVisible();
  await press(challenge);
  await expect(duel).toBeVisible();
  await expect(duel).toContainText('準備重擊');
  await page.keyboard.press('Escape');
  await expect(duel).toBeHidden();
  await expect(attack).toBeEnabled();
  await press(challenge);
  await press(duel.getByRole('button', { name: /架招反擊/ }));
  await expect(duel).toContainText('血量 6/10');
  await expect(duel).toContainText('試探，可以趁機出擊');
  await press(duel.getByRole('button', { name: /揮擊/ }));
  await expect(duel).toContainText('單挑勝利');
  await press(duel.getByRole('button', { name: '回戰場' }));
  await expect(cell(23)).not.toHaveAccessibleName(/石魁/);
  await expect(cell(22)).toHaveAccessibleName(/夏侯惇/);
  await expect(attack).toBeDisabled();
  await expect(next).toBeHidden();

  await march(29, 31);
  await press(end);
  await march(22, 23);
  await expect(next).toBeHidden();
  await press(end);
  await expect(page.getByRole('status')).toContainText('過關');
});

test('fire leaves visible hazards and an ally can put one out for an action', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const weather = page.locator('#tactics-weather');
  const plan = page.locator('#tactics-strategy');
  const douse = page.getByRole('button', { name: '滅火', exact: true });

  await expect(weather).toHaveText(/^(晴|多雲) · (風往|無風)/);
  await press(cell(19));
  await press(plan);
  await press(cell(20));
  await press(plan);
  await expect(cell(28)).toHaveAccessibleName(/著火/);
  await expect(weather).toContainText('火 5');
  await expect(cell(19)).toHaveAccessibleName(/曹操生命 15\/15/);

  await press(cell(24));
  await press(cell(27));
  await press(douse);
  await expect(cell(28)).toHaveClass(/douse-target/);
  await expect(cell(20)).not.toHaveClass(/douse-target/);
  await page.keyboard.press('Escape');
  await expect(cell(28)).toHaveAccessibleName(/著火/);
  await expect(cell(28)).not.toHaveClass(/douse-target/);
  await press(douse);
  await press(cell(28));
  await expect(weather).toContainText('火 4');
  await expect(cell(28)).not.toHaveAccessibleName(/著火/);
  await expect(cell(27)).toHaveAccessibleName(/夏侯惇生命 17\/17.*MP 10\/10/);
  await expect(page.locator('#tactics-attack')).toBeDisabled();

  await press(page.getByRole('button', { name: '重玩' }));
  await expect(page.locator('.fire-active')).toHaveCount(0);
  await expect(weather).toHaveText(/^(晴|多雲) · (風往|無風)/);
  await expect(douse).toBeHidden();
});

test('wind spreads fire to forest, flames can die out, and rain clears the map', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const weather = page.locator('#tactics-weather');
  const end = page.getByRole('button', { name: '結束回合' });
  const plan = page.locator('#tactics-strategy');
  await page.evaluate(() => {
    Math.random = () => 0.5;
    game.weather.splice(0, 4, ['晴', winds.east], ['多雲', winds.east], ['晴', winds.south], ['下雨', winds.calm]);
    game.fires = new Map([[8, 2], [17, 2], [25, 2], [22, 2], [39, 2]]);
    game.units[3].position = 39;
    game.units.filter(unit => unit.side === 'enemy').forEach(unit => unit.walk = 0);
    render();
  });
  await press(end);
  await expect(weather).toContainText('多雲 · 風往東 →');
  await expect(cell(9)).toHaveAccessibleName(/樹林.*著火/);
  for (const index of [18, 23, 26, 40]) {
    await expect(cell(index)).not.toHaveClass(/fire-active/);
  }
  await expect(cell(17)).toHaveAccessibleName(/曹操生命 13\/15/);
  await expect(cell(39)).toHaveAccessibleName(/山道斥候生命 6\/8/);

  await page.evaluate(() => { Math.random = () => 0.05; });
  await press(end);
  await expect(weather).toContainText('晴 · 風往南 ↓');
  await expect(page.locator('.fire-active')).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('自行熄滅');
  await page.evaluate(() => { game.fires.set(17, 3); render(); });
  await press(end);
  await expect(weather).toHaveText('下雨 · 無風');
  await expect(page.locator('.fire-active')).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('雨水澆熄所有火格');

  await press(cell(19));
  await press(plan);
  await press(cell(21));
  await expect(page.locator('#tactics-hint')).toContainText('山道弓手 −2 生命');
  await expect(page.locator('#tactics-hint')).toContainText('雨天傷害少 2');
  await press(plan);
  await expect(cell(13)).toHaveAccessibleName(/山道弓手生命 5\/7/);
  await expect(page.locator('.fire-active')).toHaveCount(0);
});

test('each replay draws new weather and the visible forecast matches the next turn', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const weather = page.locator('#tactics-weather');
  const replay = page.getByRole('button', { name: '重玩' });
  const help = page.getByRole('dialog', { name: /玩法/ });
  const forecast = page.locator('#tactics-weather-forecast');
  const end = page.getByRole('button', { name: '結束回合' });

  await page.evaluate(() => { Math.random = () => 0.05; });
  await press(replay);
  await expect(weather).toHaveText('晴 · 風往東 →');
  await press(weather);
  await expect(forecast).toHaveText('現在 晴 · 風往東 →。下回合 下雨 · 無風。');
  await press(help.getByRole('button', { name: '關閉', exact: true }));

  await page.evaluate(() => { Math.random = () => 0.78; });
  await press(page.locator('.cell').nth(19));
  await press(page.getByRole('button', { name: '撤回移動' }));
  await expect(weather).toHaveText('晴 · 風往東 →');
  await press(end);
  await expect(weather).toHaveText('下雨 · 無風');
  await expect(page.locator('body')).toHaveClass(/tactics-rain/);
  await press(weather);
  await expect(forecast).toHaveText('現在 下雨 · 無風。下回合 晴 · 風往東 →。');
  await press(help.getByRole('button', { name: '關閉', exact: true }));

  await press(replay);
  await expect(weather).toHaveText('多雲 · 風往北 ↑');
  await expect(page.locator('body')).not.toHaveClass(/tactics-rain/);
  await press(weather);
  await expect(forecast).toHaveText('現在 多雲 · 風往北 ↑。下回合 多雲 · 風往北 ↑。');
  await press(help.getByRole('button', { name: '關閉', exact: true }));

  const rainTurns = await page.evaluate(() => game.weather.flatMap(([sky], index) => sky === '下雨' ? [index+1] : []));
  expect(rainTurns).toEqual([4,8]);
  await press(page.getByRole('button', { name: '雙路守城' }));
  await expect(weather).toBeHidden();
  await expect(page.locator('body')).not.toHaveClass(/tactics-rain/);
});

test('placing Xiahou Dun at a marked pass triggers Xiahou Yuan’s animated cover shot', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const hint = page.locator('#tactics-hint');
  const cue = page.locator('#tactics-cover-cue');
  const arrow = page.locator('#tactics-motion .motion-cover-arrow');
  const end = page.getByRole('button', { name: '結束回合' });

  await expect(page.locator('.cover-post')).toHaveCount(0);
  await press(cell(24));
  await expect(page.locator('.cover-post')).toHaveCount(2);
  await expect(cell(27)).toHaveAccessibleName(/山口守位.*可移動/);
  await press(cell(27));
  await expect(hint).not.toContainText('掩護就緒');
  await press(cell(33));
  await press(cell(26));
  await expect(hint).toContainText('掩護就緒');

  await press(end);
  await expect(cue).toHaveText('夏侯惇守住山口，夏侯淵補上一箭！');
  await expect(cue).toBeVisible();
  await expect(arrow).toBeVisible();
  await expect(end).toBeEnabled();
  await expect(page.getByRole('status')).toContainText('掩護射擊！夏侯淵打中山道斥候');
  await expect(cell(26)).toHaveAccessibleName(/夏侯淵.*MP 10\/10/);
  await expect(cue).toBeHidden();
});

test('cover shoots once per enemy turn, stops a defeated enemy, and only introduces itself once', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const cue = page.locator('#tactics-cover-cue');
  const end = page.getByRole('button', { name: '結束回合' });
  const report = page.getByRole('status');
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.evaluate(() => {
    game.units[1].position = 27;
    game.units[2].position = 26;
    game.units[2].mp = 4;
    game.units[2].spent = true;
    game.units[3].position = 28;
    game.units[3].hp = 3;
    game.units[4].position = 19;
    game.units[4].walk = 0;
    render();
  });
  await press(end);
  await expect(end).toBeEnabled();
  await expect(cue).toBeVisible();
  await expect(cell(28)).not.toHaveAccessibleName(/山道斥候/);
  await expect(report).not.toContainText('山道斥候打中');
  await expect(cell(19)).toHaveAccessibleName(/山道弓手生命 7\/7/);
  await expect(cell(26)).toHaveAccessibleName(/夏侯淵.*MP 6\/10/);
  await expect(cue).toBeHidden();

  await press(end);
  await expect(end).toBeEnabled();
  await expect(report).toContainText('掩護射擊！夏侯淵打中山道弓手');
  await expect(cell(19)).toHaveAccessibleName(/山道弓手生命 4\/7/);
  await expect(cue).toBeHidden();

  await press(page.getByRole('button', { name: '重玩' }));
  await expect(cue).toBeHidden();
  await expect(page.locator('.cover-post')).toHaveCount(0);
  await expect(page.locator('#stats')).toContainText('回合 1/9');
});

test('defense previews position and reach without spending, then splash and piercing work', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const confirm = page.locator('#command-action');
  const stats = page.locator('#stats');
  await page.goto('hero/battle-lab/?mode=defense');
  await expect(page.locator('#mission-title')).toHaveText('雙路守城');
  await expect(page.locator('#defense-wave-enemies')).toContainText('步兵 ×5');

  await previewDefense(page, cell(19), '緩行臺 30', press);
  const shortRange = await page.locator('.tower-range').count();
  await expect(cell(19)).toHaveAccessibleName(/預覽位置/);
  await expect(stats).toContainText('軍資 130');
  await expect(page.locator('.tower:not(.tower-preview)')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.tower-range')).toHaveCount(0);

  await previewDefense(page, cell(35), '投石塔 55', press);
  await press(cell(19));
  await expect(cell(35)).not.toHaveClass(/preview-pad/);
  await expect(cell(19).locator('.tower-preview')).toBeVisible();
  await expect(stats).toContainText('軍資 130');
  await press(confirm);
  await expect(stats).toContainText('軍資 75');
  await expect(cell(19)).toHaveAccessibleName(/投石塔 1 級/);

  await previewDefense(page, cell(35), '破甲弩 60', press);
  expect(await page.locator('.tower-range').count()).toBeGreaterThan(shortRange);
  await press(confirm);
  await expect(cell(35)).toHaveAccessibleName(/破甲弩 1 級/);
  await expect(stats).toContainText('軍資 15');

  const hits = await page.evaluate(() => {
    game.wave = 2;
    game.active = true;
    game.spawnIn = 60;
    const make = (kind, route, progress) => ({kind, route, progress, hp:20, maxHp:20, slows:[]});
    const lead = make('foot',0,2.9), group = make('foot',0,2.4), distant = make('foot',1,0);
    const shield = make('shield',1,2.3);
    game.towers.get(35).wait=20;
    game.enemies=[lead,group,distant];
    stepDefense(.01);
    game.towers.get(19).wait=20;
    game.towers.get(35).wait=0;
    game.enemies=[shield];
    stepDefense(.01);
    const siege = make('siege',1,roads[1].length-1-.01);
    game.enemies=[siege];
    stepDefense(.04);
    game.active=false;
    return [lead.hp, group.hp, distant.hp, shield.hp, game.gateHp];
  });
  expect(hits).toEqual([15,17,20,11,6]);
});

test('two optional generals can defend the first three waves without building towers', async ({ page }, info) => {
  test.setTimeout(100000);
  await page.clock.install();
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const confirm = page.locator('#command-action');
  const stats = page.locator('#stats');
  const wave = page.locator('[data-action=wave]');
  const deploy = async (name,index) => {
    await previewDefense(page, cell(index), name, press);
    await press(confirm);
  };

  await page.goto('hero/battle-lab/?mode=defense');
  await deploy('夏侯惇 50',19);
  await press(cell(35));
  const picker = page.getByRole('dialog', { name: '在這格佈防' });
  const dun = picker.getByRole('button', { name: '夏侯惇 50' });
  await expect(dun).toBeDisabled();
  await expect(dun).toContainText('已出戰');
  await press(picker.getByRole('button', { name: '取消' }));
  await deploy('夏侯淵 55',20);
  await expect(stats).toContainText('軍資 25');

  await press(wave);
  await page.clock.runFor(12500);
  await expect(wave).toHaveText('迎接第 2 波');
  await expect(page.locator('#defense-wave-enemies')).toContainText('盾兵 ×2');
  await press(cell(20));
  await press(confirm);
  await press(cell(19));
  await press(confirm);
  await expect(cell(20)).toHaveAccessibleName(/夏侯淵 2 級/);

  await press(wave);
  await page.clock.runFor(15000);
  await expect(wave).toHaveText('迎接第 3 波');
  await expect(page.locator('#defense-wave-enemies')).toContainText('攻城兵 ×2');
  await press(wave);
  await page.clock.runFor(1200);
  await expect(page.locator('.invader[data-kind=siege]').first()).toBeVisible();
  await page.clock.runFor(18000);
  await expect(wave).toHaveText('迎接第 4 波');
  await expect(stats).toContainText('城門 8/8');
  await expect(stats).toContainText('擊退 24');
  await expect(page.locator('.tower')).toHaveCount(2);
  await expect(page.locator('.tower[data-type=dun],.tower[data-type=yuan]')).toHaveCount(2);

  await page.reload();
  await expect(page.locator('#mission-title')).toHaveText('雙路守城');
  await expect(wave).toHaveText('迎接第 1 波');
  await expect(page.locator('.tower')).toHaveCount(0);
});

test('defense uses illustrated towers and full-body generals and resolves manual skills', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const action = page.locator('#command-action');
  const skill = page.locator('#defense-skill');
  const report = page.getByRole('status');
  await page.clock.install();
  await page.goto('hero/battle-lab/?mode=defense');
  await previewDefense(page, cell(19), '箭塔 45', press);
  const art = cell(19).locator('.tower-art');
  await expect(art).toHaveCSS('background-image', /defense-towers\.webp/);
  expect(await art.evaluate(async node => {
    const image = new Image();
    image.src = getComputedStyle(node).backgroundImage.slice(5, -2);
    await image.decode();
    return image.naturalWidth;
  })).toBeGreaterThan(0);
  await press(page.locator('#command-change'));
  await press(page.getByRole('button', { name: '夏侯惇 50' }));
  await expect(cell(19).locator('.tower-preview .battle-sprite')).toBeVisible();
  await press(action);
  await expect(cell(19).locator('.defense-general .battle-sprite')).toHaveCSS('background-image', /factions\/cao\.png/);
  await expect(skill).toHaveText('斷路斬');
  await expect(skill).toBeDisabled();
  await previewDefense(page, cell(20), '夏侯淵 55', press);
  await press(action);
  await expect(cell(20).locator('.defense-general .battle-sprite')).toHaveCSS('background-image', /archer-identity\.png/);
  await expect(page.locator('#stats')).toContainText('軍資 25');

  await page.evaluate(() => {
    for (const tower of game.towers.values()) tower.wait = 60;
    game.wave = 1;
    game.spawnIn = 60;
    game.active = true;
    game.enemies = [3.05,3.55].map(progress => ({kind:'foot', route:0, progress, hp:30, maxHp:30, slows:[]}));
    render();
  });
  await expect(page.locator('.invader .battle-sprite').first()).toBeVisible();
  await press(cell(19));
  await press(skill);
  await expect(skill).toHaveText('施放斷路斬');
  expect(await page.locator('.defense-skill-range').count()).toBeGreaterThan(1);
  expect(await page.evaluate(() => game.enemies.map(unit => unit.hp))).toEqual([30,30]);
  await press(page.locator('#command-cancel'));
  await expect(skill).toHaveText('斷路斬');
  await expect(page.locator('.defense-skill-range')).toHaveCount(0);
  await press(skill);
  await press(skill);
  await expect(report).toContainText('夏侯惇使出「斷路斬」，打中 2 名敵兵');
  await expect(skill).toBeDisabled();
  expect(await page.evaluate(() => game.enemies.map(unit => [unit.hp, unit.slows[4] > 0]))).toEqual([[24,true],[24,true]]);

  await press(page.locator('[data-action=pause]'));
  const cooling = await skill.innerText();
  const remaining = await page.evaluate(() => game.towers.get(19).skillWait);
  await page.clock.runFor(1300);
  await expect(skill).toHaveText(cooling);
  expect(await page.evaluate(() => game.towers.get(19).skillWait)).toBe(remaining);
  await expect(skill).toBeDisabled();
  await press(page.locator('[data-action=pause]'));

  await page.evaluate(() => {
    game.enemies = [2.1,2.4,2.7,3].map(progress => ({kind:'foot', route:0, progress, hp:30, maxHp:30, slows:[]}));
    render();
  });
  await press(cell(20));
  await press(skill);
  await expect(skill).toHaveText('施放穿雲連射');
  await press(skill);
  await expect(report).toContainText('夏侯淵使出「穿雲連射」，打中 3 名敵兵');
  expect(await page.evaluate(() => game.enemies.map(unit => unit.hp))).toEqual([30,23,23,23]);
  await expect(page.locator('#stats')).toContainText('軍資 25');

  await press(page.getByRole('button', { name: '重玩' }));
  await expect(skill).toBeHidden();
  await expect(page.locator('.defense-impact')).toHaveCount(0);
  await expect(page.locator('.tower')).toHaveCount(0);
});

test('tapping an empty defense tile opens one picker and pauses the wave until it closes', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const picker = page.getByRole('dialog', { name: '在這格佈防' });
  const stats = page.locator('#stats');
  const wave = page.locator('[data-action=wave]');
  await page.clock.install();
  await page.goto('hero/battle-lab/?mode=defense');

  await press(cell(19));
  await expect(picker).toBeVisible();
  await expect(picker.locator('[data-defense-type]')).toHaveCount(6);
  await expect(picker.locator('.battle-sprite')).toHaveCount(2);
  await expect(picker.locator('.tower-art')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(cell(19)).toBeFocused();
  await expect(stats).toContainText('軍資 130');

  await press(wave);
  await page.clock.runFor(800);
  await press(cell(19));
  await expect(picker).toContainText('選擇時暫停戰鬥');
  const snapshot = () => page.evaluate(() => JSON.stringify([game.enemies, game.spawnIn, game.supplies]));
  const frozen = await snapshot();
  await page.clock.runFor(1400);
  expect(await snapshot()).toBe(frozen);

  await press(picker.getByRole('button', { name: '夏侯惇 50' }));
  await expect(picker).toBeHidden();
  await expect(cell(19)).toHaveAccessibleName(/預覽位置/);
  await expect(stats).toContainText('軍資 130');
  await expect(page.locator('#command-action')).toHaveText('確認部署 50');
  await page.clock.runFor(600);
  expect(await snapshot()).not.toBe(frozen);
  await press(page.locator('#command-action'));
  await expect(cell(19)).toHaveAccessibleName(/夏侯惇 1 級/);
  const spent = await page.evaluate(() => 130 + game.killed*5 + (game.active ? 0 : 25) - game.supplies);
  expect(spent).toBe(50);
});

test('battlefield skill buttons preview only the targets that will be hit and show cooldown', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const pressCenter = target => pressDefenseCenter(page, target, info.project.use.hasTouch);
  const viewport = page.viewportSize();
  const compact = viewport.width > viewport.height && viewport.height <= 555;
  const cell = index => page.locator('.cell').nth(index);
  const command = page.locator('#defense-command');
  const confirmBuild = page.locator('#command-action');
  const confirmSkill = page.locator('#defense-skill');
  const cancel = page.locator('#command-cancel');
  const picker = page.getByRole('dialog', { name: '在這格佈防' });
  const dun = page.locator('.defense-shortcut[data-position="19"]');
  const yuan = page.locator('.defense-shortcut[data-position="20"]');
  const targets = page.locator('.invader.defense-targeted');
  const state = () => page.evaluate(() => ({
    health: game.enemies.map(enemy => enemy.hp),
    cooldown: [...game.towers.values()].map(tower => tower.skillWait),
    shots: game.shots.length,
  }));
  const markedEnemies = () => page.locator('.invader').evaluateAll(enemies =>
    enemies.map(enemy => enemy.classList.contains('defense-targeted')),
  );
  const pause = page.locator('[data-action=pause]');
  const deployBoth = async () => {
    for (const [position, name] of [[19, '夏侯惇 50'], [20, '夏侯淵 55']]) {
      await pressCenter(cell(position));
      await expect(picker).toBeVisible();
      await press(picker.getByRole('button', { name, exact: true }));
      await press(confirmBuild);
      await press(cancel);
    }
  };
  const time = new Date('2026-12-09T12:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto('hero/battle-lab/?mode=defense');
  await deployBoth();
  await expect(dun).toBeDisabled();
  await expect(yuan).toBeDisabled();
  await expect(dun).toHaveCSS('pointer-events', 'none');
  await expect(yuan).toHaveCSS('pointer-events', 'none');
  if (compact) {
    const dock = page.locator('.defense-dock #defense-shortcuts');
    await expect(dock.getByText('夏侯惇', { exact: true })).toBeVisible();
    await expect(dock.getByText('夏侯淵', { exact: true })).toBeVisible();
    const [board, shortcuts] = await Promise.all([page.locator('#board').boundingBox(), dock.boundingBox()]);
    expect(shortcuts.x).toBeGreaterThanOrEqual(board.x + board.width);
  }
  await pressCenter(cell(19));
  await expect(page.locator('#command-title')).toHaveText('夏侯惇 · 1 級');
  await expect(confirmBuild).toHaveText('升級 30 軍資');
  await expect(confirmBuild).toBeDisabled();
  await press(cancel);
  await expect(command).toBeHidden();

  await page.evaluate(() => {
    for (const tower of game.towers.values()) tower.wait=60;
    for (const kind of Object.values(invaderTypes)) kind.speed=0;
    game.wave=1;
    game.spawnIn=60;
    game.active=true;
    game.enemies=[0,1.6,2.1,2.65,3.15].map((progress,index) => ({
      kind:['foot','scout','foot','shield','siege'][index],route:0,progress,hp:30,maxHp:30,slows:[]
    }));
    render();
  });
  await expect(dun).toBeEnabled();
  await expect(yuan).toBeEnabled();
  await pressCenter(cell(21));
  await expect(picker).toBeVisible();
  await press(page.locator('#defense-picker-close'));
  await expect(targets).toHaveCount(0);
  await pressCenter(yuan);
  await expect(yuan).toHaveAttribute('aria-pressed','true');
  await expect(confirmSkill).toHaveText('施放穿雲連射');
  await expect(targets).toHaveCount(3);
  await expect(targets.first()).toHaveAttribute('data-kind','foot');
  await expect(targets.last()).toHaveAttribute('data-kind','siege');
  await expect(page.locator('#defense-skill-detail')).toContainText('將命中 3 名敵兵');
  const aimingState = await page.evaluate(() => JSON.stringify([game.enemies,game.spawnIn]));
  await page.clock.runFor(1100);
  expect(await page.evaluate(() => JSON.stringify([game.enemies,game.spawnIn]))).toBe(aimingState);
  expect(await page.evaluate(() => game.enemies.map(unit => unit.hp))).toEqual([30,30,30,30,30]);

  if (compact && info.project.use.hasTouch) {
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(page.locator('.arena #defense-shortcuts')).toBeVisible();
    await expect(yuan).toHaveAttribute('aria-pressed', 'true');
    await expect(targets).toHaveCount(3);
    await page.setViewportSize(viewport);
    await expect(page.locator('.defense-dock #defense-shortcuts')).toBeVisible();
    await expect(yuan).toHaveAttribute('aria-pressed', 'true');
    await expect(targets).toHaveCount(3);
  }
  await pressCenter(dun);
  await expect(yuan).toHaveAttribute('aria-pressed','false');
  await expect(dun).toHaveAttribute('aria-pressed','true');
  await expect(confirmSkill).toHaveText('施放斷路斬');
  await expect(targets).toHaveCount(4);
  await press(cancel);
  await expect(targets).toHaveCount(0);
  await expect(dun).toHaveAttribute('aria-pressed', 'false');
  expect(await state()).toEqual({ health:[30,30,30,30,30], cooldown:[0,0], shots:0 });

  await press(dun);

  await page.evaluate(() => {
    for(const unit of game.enemies)unit.progress=0;
    render();
  });
  await expect(targets).toHaveCount(0);
  await expect(confirmSkill).toBeDisabled();
  await expect(dun).toHaveAttribute('data-state','ready');

  await page.evaluate(() => {
    [0,3.8,2.1,2.65,3.15].forEach((progress,index)=>{game.enemies[index].progress=progress});
    render();
  });
  await press(yuan);
  await expect(targets).toHaveCount(3);
  await expect(targets.first()).toHaveAttribute('data-kind','scout');
  const yuanTargets = await markedEnemies();
  expect(yuanTargets).toEqual([false,true,false,true,true]);
  await press(confirmSkill);
  const afterYuan = await state();
  expect(afterYuan.health).toEqual(yuanTargets.map(marked => marked ? 23 : 30));
  await expect(targets).toHaveCount(0);
  await expect(yuan).toHaveAttribute('data-state','cooling');
  await expect(yuan).toHaveAccessibleName(/冷卻 [89] 秒/);
  await expect(yuan).toBeDisabled();
  await expect(yuan).toHaveCSS('pointer-events', 'none');
  await pressCenter(cell(20));
  await expect(page.locator('#command-title')).toHaveText('夏侯淵 · 1 級');
  await expect(confirmBuild).toHaveText('升級 35 軍資');
  await expect(targets).toHaveCount(0);
  expect(await state()).toEqual(afterYuan);

  await pressCenter(dun);
  const dunTargets = await markedEnemies();
  expect(dunTargets).toEqual([false,true,true,true,true]);
  await press(pause);
  await expect(confirmSkill).toBeDisabled();
  const whilePaused = await state();
  await page.clock.runFor(1600);
  expect(await state()).toEqual(whilePaused);
  expect(await markedEnemies()).toEqual(dunTargets);
  await press(pause);
  await expect(confirmSkill).toBeEnabled();
  expect(await state()).toEqual(whilePaused);
  await press(confirmSkill);
  expect((await state()).health).toEqual(afterYuan.health.map((hp, index) => dunTargets[index] ? hp - 6 : hp));
  await expect(dun).toHaveAttribute('data-state', 'cooling');
  await expect(dun).toHaveAccessibleName(/冷卻 [78] 秒/);

  await press(pause);
  const ring = button => button.evaluate(node => parseFloat(node.style.getPropertyValue('--cooldown-ring')));
  const rings = await Promise.all([ring(dun), ring(yuan)]);
  await page.clock.runFor(1600);
  expect(await Promise.all([ring(dun), ring(yuan)])).toEqual(rings);
  await press(pause);
  await page.clock.runFor(1600);
  expect(await ring(dun)).toBeLessThan(rings[0]);
  expect(await ring(yuan)).toBeLessThan(rings[1]);
  await expect(dun).toHaveAttribute('data-state', 'cooling');
  await expect(yuan).toHaveAttribute('data-state', 'cooling');

  await press(page.getByRole('button', { name: '重玩' }));
  await expect(page.locator('.defense-shortcut')).toHaveCount(0);
  await deployBoth();
  await expect(dun.locator('span')).toHaveText('斬');
  await expect(yuan.locator('span')).toHaveText('箭');
  await press(page.locator('[data-action=wave]'));
  await expect(dun).toBeEnabled();
  await expect(yuan).toBeEnabled();
  expect((await state()).cooldown).toEqual([0,0]);
});

test('dismissing the defense picker returns to the same skill preview without casting', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const shortcut = page.locator('.defense-shortcut[data-position="19"]');
  const confirm = page.locator('#defense-skill');
  const targets = page.locator('.defense-targeted');
  const picker = page.getByRole('dialog', { name: '在這格佈防' });
  await page.clock.install();
  await page.goto('hero/battle-lab/?mode=defense');
  await previewDefense(page, cell(19), '夏侯惇 50', press);
  await press(page.locator('#command-action'));
  await press(page.locator('[data-action=wave]'));
  await page.evaluate(() => {
    game.towers.get(19).wait = 60;
    game.spawnIn = 60;
    game.enemies = [{ kind: 'foot', route: 0, progress: 3, hp: 30, maxHp: 30, slows: [] }];
    render();
  });

  await press(shortcut);
  await expect(targets).toHaveCount(1);
  const position = await targets.first().getAttribute('style');
  const frozenProgress = await page.evaluate(() => game.enemies[0].progress);
  await press(cell(21));
  await expect(picker).toBeVisible();
  await page.clock.runFor(500);
  await press(page.locator('#defense-picker-close'));
  await expect(picker).toBeHidden();
  await page.clock.runFor(500);
  await expect(shortcut).toHaveAttribute('aria-pressed', 'true');
  await expect(confirm).toHaveText('施放斷路斬');
  await expect(targets.first()).toHaveAttribute('style', position);
  expect(await page.evaluate(() => game.enemies[0].hp)).toBe(30);

  await press(page.locator('#command-cancel'));
  await expect(targets).toHaveCount(0);
  await expect(shortcut).toHaveAttribute('data-state', 'ready');
  await page.clock.runFor(500);
  expect(await page.evaluate(() => game.enemies[0].hp)).toBe(30);
  expect(await page.evaluate(() => game.enemies[0].progress)).toBeGreaterThan(frozenProgress);
});

test('arrow tower follows Severing Slash once, with a first-use cue and its own shot', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const shortcut = page.locator('.defense-shortcut[data-position="19"]');
  const wave = page.locator('[data-action=wave]');
  const pause = page.locator('[data-action=pause]');
  const build = page.locator('#command-action');
  const confirm = page.locator('#defense-skill');
  const cue = page.locator('#defense-support-cue');
  const arrow = page.locator('.defense-projectile[data-effect="support"]');
  const place = async (position, name) => {
    await previewDefense(page, cell(position), name, press);
    await press(build);
  };
  const seed = enemies => page.evaluate(enemies => {
    game.spawnIn = 60;
    game.enemies = enemies.map(([kind, progress, hp]) =>
      ({ kind, route: 0, progress, hp, maxHp: hp, slows: [] }),
    );
    for (const tower of game.towers.values()) tower.wait = 60;
    game.towers.get(19).skillWait = 0;
    render();
  }, enemies);
  const read = () => page.evaluate(() => ({
    hp: game.enemies.map(enemy => enemy.hp),
    waits: [...game.towers.values()].map(tower => tower.wait),
    cue: game.supportCue,
    support: game.shots.filter(shot => shot.effect === 'support').map(shot => shot.position),
  }));

  const time = new Date('2026-12-09T10:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto('hero/battle-lab/?mode=defense');
  await page.evaluate(() => { game.supplies = 250; render(); });
  await place(19, '夏侯惇 50');
  await place(20, '箭塔 45');
  await place(21, '箭塔 45');
  await press(wave);
  const enemies = [
    ['foot', 1.6, 25], ['foot', 3.5, 25], ['shield', 5.4, 25],
    ['foot', 5.8, 6], ['foot', 7.8, 25],
  ];
  await seed(enemies);
  await press(shortcut);
  await expect(page.locator('#defense-skill-detail')).toContainText('箭塔會補一箭');
  await expect(cue).toBeHidden();
  await press(page.locator('#command-cancel'));
  expect(await read()).toMatchObject({ hp: [25, 25, 25, 6, 25], cue: null, support: [] });

  await press(shortcut);
  await press(confirm);
  expect(await read()).toEqual({ hp: [19, 19, 16, 0, 25], waits: [60, 60, 60], cue: 3, support: [20] });
  await expect(cue).toHaveText('夏侯惇拖慢敵兵，箭塔補射一箭！');
  await expect(cue).toBeVisible();
  await expect(arrow).toHaveCount(1);
  const pathStart = await arrow.getAttribute('style');
  await page.clock.runFor(150);
  await expect(arrow).not.toHaveAttribute('style', pathStart);
  await press(pause);
  const frozen = await read();
  const pathPaused = await arrow.getAttribute('style');
  await page.clock.runFor(3300);
  expect(await read()).toEqual(frozen);
  await expect(arrow).toHaveAttribute('style', pathPaused);
  await expect(cue).toBeVisible();
  await press(pause);
  await page.clock.runFor(3000);
  await expect(cue).toBeHidden();
  await expect(arrow).toHaveCount(0);

  await press(cell(20));
  await press(build);
  await seed([['shield', 5.4, 25]]);
  await press(shortcut);
  await press(confirm);
  expect(await read()).toMatchObject({ hp: [13], cue: 0, support: [20] });
  await expect(cue).toBeHidden();

  await press(page.getByRole('button', { name: '重玩' }));
  await expect(arrow).toHaveCount(0);
  await expect(cue).toBeHidden();
  await place(19, '夏侯惇 50');
  await place(20, '箭塔 45');
  await press(wave);
  await seed([['foot', 1.6, 25], ['foot', 5.4, 6]]);
  await press(shortcut);
  await expect(page.locator('#defense-skill-detail')).not.toContainText('補一箭');
  await press(confirm);
  expect(await read()).toMatchObject({ hp: [19, 0], cue: null, support: [] });
  await seed([['foot', 5.4, 10]]);
  await press(shortcut);
  await press(confirm);
  expect(await read()).toMatchObject({ hp: [0], cue: 3, support: [20] });
  await expect(cue).toBeVisible();
});

test('defense order buttons stay beside the selected tile and let players change positions', async ({ page }, info) => {
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const panel = page.locator('#defense-command');
  const action = page.locator('#command-action');
  const stats = page.locator('#stats');
  const viewport = page.viewportSize();
  const expectBeside = async index => {
    await expect(panel).toBeInViewport({ ratio: 0.99 });
    const [popup, tile, button] = await Promise.all([
      panel.boundingBox(), cell(index).boundingBox(), action.boundingBox(),
    ]);
    expect(popup.x).toBeGreaterThanOrEqual(0);
    expect(popup.x + popup.width).toBeLessThanOrEqual(viewport.width);
    const horizontalGap = Math.max(0, popup.x - tile.x - tile.width, tile.x - popup.x - popup.width);
    const verticalGap = Math.max(0, popup.y - tile.y - tile.height, tile.y - popup.y - popup.height);
    expect(horizontalGap + verticalGap).toBeCloseTo(8, 0);
    expect(button.height).toBeGreaterThanOrEqual(44);
  };

  await page.goto('hero/battle-lab/?mode=defense');
  await previewDefense(page, cell(1), '箭塔 45', press);
  await expect(action).toHaveText('建造 45');
  await expectBeside(1);
  await press(action);
  await expect(action).toHaveText('升級 35 軍資');
  await expectBeside(1);
  await press(action);
  await expect(cell(1)).toHaveAccessibleName(/箭塔 2 級/);

  await previewDefense(page, cell(38), '夏侯惇 50', press);
  await expect(action).toHaveText('確認部署 50');
  await expectBeside(38);
  await expect(stats).toContainText('軍資 50');
  await press(cell(35));
  await expect(cell(35)).toHaveClass(/preview-pad/);
  await expectBeside(35);
  await press(action);
  await expect(cell(35)).toHaveAccessibleName(/夏侯惇 1 級/);
  await expect(stats).toContainText('軍資 0');

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(cell(35)).toBeFocused();
  await cell(1).press('Enter');
  await expect(page.locator('#command-cancel')).toBeFocused();
  await expect(action).toHaveText('已滿級');
  await expectBeside(1);
});

test('a mixed defense adapts to the flanks and holds all six waves', async ({ page }, info) => {
  test.setTimeout(120_000);
  const time = new Date('2026-12-09T12:00:00Z');
  const progressKey = 'heroLegendProgress_v1';
  const oldProgress = JSON.stringify({ armyWeapons: { sun: { sunjian: 2 } }, completed: 22, coins: 418 });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [progressKey, oldProgress]);
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto('hero/battle-lab/?mode=defense');
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const cell = index => page.locator('.cell').nth(index);
  const wave = page.locator('[data-action=wave]');
  const pause = page.locator('[data-action=pause]');
  const stats = page.locator('#stats');
  const supplies = stats.locator('span').filter({ hasText: /^軍資 / }).locator('b');
  const action = page.locator('#command-action');
  const picker = page.getByRole('dialog', { name: '在這格佈防' });
  const upgradeCost = { 19: 30, 20: 35, 36: 35, 38: 40 };
  const place = async (position, name) => {
    const tile = cell(position);
    await pressDefenseCenter(page, tile, info.project.use.hasTouch);
    let cost;
    if (name) {
      await expect(picker).toBeVisible();
      await press(picker.getByRole('button', { name, exact: true }));
      cost = Number(name.split(' ').at(-1));
    } else {
      cost = upgradeCost[position];
      await expect(action).toHaveText(`升級 ${cost} 軍資`);
    }
    const before = Number(await supplies.textContent());
    await press(action);
    await expect(supplies).toHaveText(String(before - cost));
    await expect(tile).toHaveAccessibleName(name ? /1 級/ : /2 級/);
    await press(page.locator('#command-cancel'));
  };
  const fortify = [
    [[19, '夏侯惇 50'], [20, '箭塔 45']],
    [[36, '夏侯淵 55'], [19]],
    [[38, '破甲弩 60']],
    [[33, '緩行臺 30'], [20]],
    [[21, '投石塔 55'], [36]],
    [[37, '破甲弩 60'], [38]],
  ];

  await expect(page.locator('#objective')).toContainText('守住六波');
  await expect(stats).toContainText('波次 0/6');
  await expect(page.locator('.defense-flank')).toHaveCount(0);
  for (const [index, orders] of fortify.entries()) {
    const number = index + 1;
    await expect(wave).toHaveText(`迎接第 ${number} 波`);
    for (const [position, name] of orders) await place(position, name);
    if (number === 4) {
      await expect(page.locator('#defense-wave-name')).toContainText('雙路夾攻');
      await expect(cell(12)).toHaveClass(/defense-flank/);
      await expect(cell(44)).toHaveClass(/defense-flank/);
    } else if (number === 5) {
      await expect(page.locator('#defense-wave-name')).toContainText('盾兵開路');
      await expect(cell(12)).toHaveClass(/defense-flank/);
      await expect(cell(44)).not.toHaveClass(/defense-flank/);
    } else if (number === 6) {
      await expect(page.locator('#defense-wave-tip')).toContainText('最後三格開始加速');
      await expect(cell(44)).toHaveClass(/defense-flank/);
      await expect(cell(12)).not.toHaveClass(/defense-flank/);
    }

    await press(wave);
    if (number === 4) {
      await page.clock.runFor(80);
      await expect(page.locator('.invader[data-kind=scout][data-route="2"]')).toHaveCount(1);
      await expect(page.locator('.invader[data-kind=scout][data-route="3"]')).toHaveCount(1);
    }
    if (number === 6) {
      await page.clock.runFor(1700);
      const chief = page.locator('.invader[data-kind=commander]');
      await expect(chief).toHaveAttribute('data-route', '3');
      await expect(page.locator('#defense-commander')).toBeVisible();
      await press(pause);
      const hp = await page.locator('#defense-commander-value').textContent();
      const spot = await chief.getAttribute('style');
      await page.clock.runFor(900);
      await expect(page.locator('#defense-commander-value')).toHaveText(hp);
      await expect(chief).toHaveAttribute('style', spot);
      await press(pause);
    }
    for (let attempt = 0; attempt < 5 && await wave.isDisabled(); attempt++) {
      if ((await wave.textContent()) === '六波已守住') break;
      await page.clock.runFor(3000);
    }
  }
  await expect(wave).toHaveText('六波已守住');
  await expect(stats).toContainText('擊退 66');
  await expect(stats).toContainText('城門 8/8');
  await expect(page.locator('#defense-commander')).toBeHidden();
  await expect(page.locator('#message')).toContainText('六波都守住了，城門平安');
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBe(oldProgress);
  await press(page.getByRole('button', { name: '重玩' }));
  await expect(wave).toHaveText('迎接第 1 波');
  await expect(stats).toContainText('波次 0/6');
  await expect(page.locator('.defense-flank')).toHaveCount(0);
  await expect(page.locator('.tower')).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBe(oldProgress);
});

test('an unblocked commander visibly rushes and breaks a fully healthy gate', async ({ page }, info) => {
  const time = new Date('2026-12-09T12:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto('hero/battle-lab/?mode=defense');
  const press = target => info.project.use.hasTouch ? target.tap() : target.click();
  const wave = page.locator('[data-action=wave]');
  await page.evaluate(() => {
    game.wave = 6;
    game.active = true;
    game.spawned = waves[5].units.length;
    game.enemies = [{ kind: 'commander', route: 3, progress: 5.9, hp: 108, maxHp: 108, slows: [] }];
    render();
  });
  await expect(page.locator('#defense-commander-label')).toHaveText('攻城主將');
  await page.clock.runFor(300);
  await expect(page.locator('#defense-commander-label')).toHaveText('主將衝門！');
  await expect(page.locator('.invader-rushing')).toHaveCount(1);
  await page.clock.runFor(2200);
  await expect(wave).toHaveText('城門失守');
  await expect(page.locator('#message')).toContainText('攻城主將闖進了城門');
  await expect(page.locator('#stats')).toContainText('城門 0/8');
  await press(page.getByRole('button', { name: '重玩' }));
  await expect(wave).toHaveText('迎接第 1 波');
  await expect(page.locator('#stats')).toContainText('城門 8/8');
});
