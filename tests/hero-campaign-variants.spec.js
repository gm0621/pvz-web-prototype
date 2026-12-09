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
