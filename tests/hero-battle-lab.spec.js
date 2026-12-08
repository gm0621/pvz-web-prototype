const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/hero/battle-lab/');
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
