const {test,expect}=require('@playwright/test');
const normal=JSON.stringify({completed:5,coins:777,heroGrowth:{liubei:{xp:65}}});
async function setup(page){const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(value=>{if(!localStorage.getItem('heroLegendProgress_v1'))localStorage.setItem('heroLegendProgress_v1',value)},normal);await page.goto('/hero/test.html');return errors}
async function launch(page,stage,level,mode){await page.locator('#testStageSelect').selectOption(String(stage));await page.locator('#testLevelSelect').selectOption(String(level));await page.locator('#testModeSelect').selectOption(mode);await page.locator('#testLaunch').click()}
test('jump to 18 and 20 with real factions, selected XP, isolated save and reset on refresh',async({page},info)=>{const errors=await setup(page);await expect(page.locator('#testStageSelect option')).toHaveCount(172);await launch(page,18,3,'battle');await expect(page.locator('#deployment')).toBeVisible();await page.locator('#deploymentStart').click();await expect(page.locator('#battle')).toBeVisible({timeout:25000});await expect(page.locator('#battleTitle')).toContainText('酸棗會盟');await page.locator('[data-hero=liubei]').click();await page.locator('.lane').first().click();await expect(page.locator('.ally')).toHaveCount(1);await expect(page.locator('#skillIntro')).toBeHidden();await page.locator('#localTestButton').click();await expect(page.locator('#pauseBtn')).toContainText('繼續');await launch(page,20,7,'battle');await expect(page.locator('#battle')).toBeVisible({timeout:25000});await expect(page.locator('#battleTitle')).toContainText('孫堅軍');await page.locator('#localTestButton').click();await page.screenshot({path:info.outputPath('test-panel.png')});await page.locator('#testCancel').click();const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('heroLegendOnlineTest_v1')));expect(saved.completed).toBe(19);expect(saved.heroGrowth.sunjian.xp).toBe(405);expect(await page.evaluate(()=>localStorage.getItem('heroLegendProgress_v1'))).toBe(normal);await page.reload();await expect(page.locator('#battle')).toBeVisible({timeout:25000});expect(await page.evaluate(()=>localStorage.getItem('heroLegendProgress_v1'))).toBe(normal);expect(errors).toEqual([])});
test('story and camp entries work, invalid parameters open the picker safely',async({page})=>{const errors=await setup(page);await launch(page,100,10,'camp');await expect(page.locator('#camp')).toBeVisible();await expect(page.locator('#campHeroes')).toContainText('Lv.10');await page.keyboard.press('F8');await launch(page,7,1,'story');await expect(page.locator('#story')).toBeVisible();await expect(page.locator('#battle')).toBeHidden();await page.goto('/hero/test.html?testStage=999&testLevel=99&testMode=battle');await expect(page.locator('#localTestDialog')).toBeVisible();await expect(page.locator('#testStatus')).toContainText('無效');expect(await page.evaluate(()=>localStorage.getItem('heroLegendProgress_v1'))).toBe(normal);expect(errors).toEqual([])});
test('compact deployment skills open real demonstrations and return without losing selected team',async({page},info)=>{const errors=await setup(page);await launch(page,18,3,'battle');await expect(page.locator('#deployment')).toBeVisible();await expect(page.locator('#deployment .skill-copy')).toHaveCount(0);await expect(page.locator('#deployment .compact-skill-list')).toHaveCount(6);const chosen=await page.locator('#deployment [data-choose][aria-pressed=true]').count();await page.locator('#deployment .deployment-skill-picker summary').first().click();await page.locator('#deployment [data-preview="caocao:active:3"]').click();await expect(page.locator('#skillPreview')).toContainText('整備再戰');await expect(page.locator('#skillPreview .practice-report')).toContainText('軍糧 +60');await expect(page.locator('#skillPreview [data-close]')).toHaveText('返回選將');await page.locator('#skillPreview [data-close]').click();await expect(page.locator('#deployment')).toBeVisible();expect(await page.locator('#deployment [data-choose][aria-pressed=true]').count()).toBe(chosen);await page.locator('#deployment .deployment-skill-picker summary').first().click();await page.screenshot({path:info.outputPath('compact-deployment.png')});await page.locator('#deploymentStart').click();await expect(page.locator('#battle')).toBeVisible({timeout:25000});await page.locator('#battleMenuButton').click();await page.locator('#skillGuideButton').click();await page.locator('#skillGuide [data-preview="caocao:active:3"]').click();await expect(page.locator('#skillPreview [data-close]')).toHaveText('返回技能介紹');await page.locator('#skillPreview [data-close]').click();await expect(page.locator('#skillGuide')).toBeVisible();await expect(page.locator('#pauseBtn')).toContainText('繼續');await page.locator('#skillGuide header button').click();await expect(page.locator('#pauseBtn')).toContainText('暫停');expect(errors).toEqual([])});
for(const stage of [11,16])test(`jump stage ${stage} renders one small villager sprite with cached mission styles`,async({page})=>{
 await page.route('**/chapter-three.css?*',async route=>{
  const response=await route.fetch();
  const stylesheet=(await response.text()).split('#civilianGroup span{white-space:nowrap}')[0];
  await route.fulfill({response,body:stylesheet});
 });
 await page.goto(`/hero/test.html?testStage=${stage}&testLevel=1&testMode=battle`);
 await expect(page.locator('#battle')).toBeVisible({timeout:15000});
 const group=page.locator('#civilianGroup');
 const sprite=group.locator('img');
 await expect(sprite).toHaveCount(1);
 await expect(group.locator('svg')).toHaveCount(0);
 await expect.poll(()=>sprite.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 const size=await sprite.boundingBox();
 expect(size.width).toBe(60);
 expect(size.height).toBe(40);
 await page.reload();
 await expect(sprite).toBeVisible({timeout:25000});
 await expect(group.locator('svg')).toHaveCount(0);
 await page.locator('[data-hero=liubei]').click();
 await page.locator('.lane[data-lane="1"]').click({position:{x:40,y:24}});
 await page.locator('.ally[data-kind=liubei]').click();
 await page.locator('#missionDrawerButton').click();
 await page.locator('#missionChoices [data-choice="2"]').click();
 await expect(page.locator('#missionChoices [data-choice="2"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('#missionDrawerClose').click();
 const [marker,lowerLane,missionBar]=await Promise.all([
  group.boundingBox(),page.locator('.lane[data-lane="2"]').boundingBox(),page.locator('#missionQuick').boundingBox()
 ]);
 const center=marker.y+marker.height/2;
 expect(center).toBeGreaterThan(lowerLane.y);
 expect(center).toBeLessThan(lowerLane.y+lowerLane.height);
 expect(marker.y+marker.height).toBeLessThan(missionBar.y);
});
