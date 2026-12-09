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
