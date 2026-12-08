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
