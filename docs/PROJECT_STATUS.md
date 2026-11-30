## 可直接貼給下一台電腦的開場指令

> 請接手 GitHub 專案 `gm0621/pvz-web-prototype` 的「英雄演義」。先檢查工作區和目前分支，保留未提交修改，再拉取最新的 `main`。讀取最新版的 `AGENTS.md`，依指示在 Obsidian 的 `GM_Book` 保管庫開啟 `交接／英雄演義／英雄演義開發交接.md`。
>
> 請核對筆記中的版本與 GitHub `main`，並區分最新程式提交和正式遊戲發布版本。如果 Obsidian 還沒同步、無法讀取或版本較舊，先以最新版 `main` 裡的 `docs/PROJECT_STATUS.md` 接手。確認目前進度和注意事項後，再依我接下來的需求繼續開發。
>
> 每次完成修改或發布後，請將修改內容、實際測試結果、版本和接手注意事項同步更新到專案交接紀錄與 Obsidian。若 Obsidian 暫時無法存取，先更新專案紀錄並註明待同步。

## Obsidian 尚未同步時，從這裡接手

1. **確認版本。** 在剛拉下來的 `main` 執行 `git status --short --branch`、`git log -1 --oneline`。`git log` 顯示目前 checkout 的提交。正式遊戲版本另看下方最新一筆含「已發布」及 Pages 工作的功能紀錄。正式遊戲主程式版本為 `e24f403`（主篇 142 關，《西晉後日談》18 關，《洛陽風雲》6 關，《長安西行》6 關）。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e24f403) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46347614532) 人物圖鑑的最新已驗證版本為 `e24f403`。 [正式人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e24f403) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46347614532)
2. **安裝並做基本驗證。** 在專案根目錄用 Node.js 20 以上與 npm。執行下列指令可驗證引擎、桌面滑鼠／鍵盤及手機平板觸控。更多測試和本機預覽見 [開發指南](DEVELOPMENT.md)。Playwright 會啟動 4174 埠的測試服務，先關閉佔用該埠的手動預覽。
3. **開工前看目前進度。** 先讀 [AGENTS.md](../AGENTS.md) 的「重要約束」及下方與任務相關的紀錄。英雄演義是獨立的 `/hero/` 遊戲，關卡上限見 `hero/campaign-config.mjs`。正式存檔 `heroLegendProgress_v1` 與本機、線上跳關測試的存檔分開。跨電腦時瀏覽器存檔和未提交的檔案需另外移轉。保留滑鼠、鍵盤與觸控操作，也要保留首勝軍資、重玩及暫停的既有規則。 [跳關工具和存檔說明](hero-local-testing.md)
4. **繼續當次工作。** 依使用者的新需求從最新 `main` 開分支，保留原工作區修改。完成後把變更、實際測試結果、版本與注意事項記在本檔。Obsidian 未同步時註明待補，能讀取後再更新。正式發布依當次授權。

```sh
npm ci
npx playwright install chromium webkit
npm run test:hero:engine
npx playwright test --config=playwright.hero-input.config.js
```

## 2026-11-30 段谷與沓中的關鍵時刻暫停

- 已發布 `e24f403`，資源版本 `key-moment-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e24f403) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e24f403) · [部署紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46347614532)
- 第 119、122 關只在第三波第一隊追兵（第 9 隊）到場時暫停一次。提示可撤離並列出尚在前方的友軍路線，戰場保持可辨識。玩家按「繼續戰鬥」後再自行下令撤離。重玩是新的一場，可再次提醒。
- 戰場「更多」可切換「關鍵時刻停一下」，預設開啟。使用 `heroKeyMomentPause_v1` 在同一瀏覽器保存設定，與進度分開。若在第三波開始後才打開設定，等下一場才會提醒。
- 461 項引擎測試、本機 22 項手機和平板瀏覽器測試通過。正式站 Chromium 320×568 與 WebKit 390×844、820×1180 共通過 15 項暫停、設定及回歸檢查與 6 項正常敵波首勝、重玩和存檔測試。核對 5 份正式站資源，另確認 667×375 橫向手機的提醒與繼續按鈕可完整操作。另以 WebKit 手機通過第 118 關接至劍閣的連續舊存檔回歸。

## 2026-11-30 慢慢玩與點選接應武將

- 已發布 `3f1acb5`，資源版本 `slow-play-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=3f1acb5) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=3f1acb5) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46346554056)
- 戰鬥速度新增「慢慢玩」0.75×。同一瀏覽器透過 `heroBattleSpeed_v1` 保存上次速度，與戰役進度分開。無有效設定時使用 1×，瀏覽器阻擋保存時仍可在當前分頁使用。單挑節奏照舊。
- 第 119、122 關的接應提示是可觸控、可鍵盤操作的按鈕。點一下選中當下對應的在場武將並標亮第一招，玩家再自行施放。點提示本身不扣 MP、不回血、不下令撤離。暫停時收起，繼續戰鬥後依現況顯示。
- 460 項引擎測試、本機 15 項手機和平板模擬通過。正式站 12 項回歸涵蓋速度、重整、舊存檔、點提示、技能與撤離，另有 6 項正常敵波首勝和重玩。核對 10 份發布資源。使用 320×568 Chromium、390×844 與 820×1180 WebKit。

## 2026-11-30 武將短示範與撤離接應提示

- 已發布 `4d476a3`，功能提交 `a13d52d`，資源版本 `teamwork-tips-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=4d476a3) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=4d476a3) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46345593458)
- 點將卡加入「看一招」，直接示範第一個主動技能，使用獨立練習場。姜維、張翼、廖化、董厥各加一句選將提示，細節收在「全部技能」。
- 第 119、122 關依同路傷勢、第三波追兵、武將 MP 和冷卻顯示一則接應提示。提供停步、護盾、推退或回血建議，技能由玩家操作。選將、任務及存檔沿用既有規則。
- 董厥與吾彥的頭像原先誤用四格素材，已從原始 ImageGen 圖分別匯出左上、左下的單人圖。詳見人物頭像紀錄。
- 460 項引擎測試與 17 項本機手機、平板瀏覽器測試通過，包含 320×568、390×844、820×1180 直向與 667×375 橫向。核對彈窗播放、回焦、存檔、提示與暫停、撤離、營地和圖鑑。
- 發布後在 Chromium 320×568 手機、WebKit 390×844 手機及 WebKit 820×1180 平板模擬共通過 9 項選將、接應提示、撤離與圖鑑檢查，以及 6 項正常敵波首勝和重玩。三種尺寸都逐一試看姜維、張翼、廖化、董厥的招式，關閉後回到原武將卡，且進度未改動。董厥與吾彥的單人頭像已在圖鑑解碼確認。比對 53 份正式站發布資源。

## 2026-11-30 段谷與沓中流程複測

- 確認正式遊戲與圖鑑資源維持 `e5914aa`。複測提交 `e4ede84` 已完成 Pages 部署。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e5914aa) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e5914aa) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46342498802)
- 第 119、122 關都確認姜維固定在出戰名單、四路、可派三或四將。第三波首隊到場才開放撤離，所有在場友軍回到左側才結算。核對戰前與戰場行軍圖、圖鑑、營地與接第 120、123 關；首勝發 80 軍資，重玩不重發。
- 同一份舊存檔從第 118 關跑到第 124 關，確認姜維每場成功出戰加 20 經驗，第 119 關營地購買的兵器隨武將進入第 122、124 關。劍閣結算後解鎖「回槍反擊」，重玩可使用。另驗證儲存失敗重試與重整。引擎回歸涵蓋這四關的三項主動技能、被動、MP 和傷害。
- 459 項引擎測試通過。正式站用 Chromium 320×568、WebKit 390×844 手機與 WebKit 820×1180 平板模擬，通過 15 項關卡與圖鑑檢查、6 項正常敵波全程觸控，以及 2 項連續舊存檔流程。部署後另跑 4 項第 119、122 關的手機和平板驗證，並核對 49 份發布資源。程式庫更新包含回歸測試與交接紀錄。

## 2026-11-30 段谷與沓中劇情選將

- 已發布 `e5914aa`，資源版本 `duangu-tazhong-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e5914aa) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e5914aa) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46340361035)
- 第 119 關「段谷撤兵」、第 122 關「沓中脫身」固定姜維帶隊、四路。可以選三或四名武將，候選為張翼、廖化、董厥，圖鑑標為遊戲出戰配置。依關保存隊伍，兵器、經驗與技能沿用第 118／124 關的姜維。
- 兩關第三波第一隊追兵到場才開放撤離。至少一隊存活，所有仍在場的友軍都退回左側才結算。已核對戰前與戰場行軍圖的鍾題 → 段谷、沓中 → 陰平，營地後分別接第 120、123 關。
- 使用含舊欄位的存檔，核對姜維跨關技能效果、營地強化、經驗累積、重整與重玩，首次通關軍資只領一次。
- 458 項引擎測試與正式站 9 項手機及平板瀏覽器模擬通過，核對 49 份發布資源。使用 Chromium 320×568、WebKit 390×844 與 WebKit 820×1180。正式站用受控敵軍與時鐘核對實際按鈕、技能、任務及存檔。本機另有 6 項正常敵波觸控測試，兩關各測首勝、重玩、重整和下一關。另用 WebKit 手機從第 118 關跑到劍閣，確認第 124 關結算出現新技能彈窗時，關閉後可重試儲存，重玩不重領軍資。

## 2026-11-30 興勢與洮西流程複測

- 已發布 `1be511a`，資源版本 `xingshi-taoxi-audit-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=1be511a) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=1be511a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46338521104)
- 修正技能停步時間。姜維用「擋在關口」後，夏侯霸的「回身擋敵」仍能推退追兵，並保留先前較長的停步時間。夏侯霸的「掩護同伴」只加盾給同路友軍，經驗、兵器和 MP 各自計算；另核對減傷與 Lv.7「回馬開路」。
- 第 111 關固定王平、四路，測過三／四將點選、三波預警、清退餘兵後經營地接 112。第 118 關固定姜維、三路，測過第三波之前不能撤離，友軍還在前方時不能結算，全部退回後經章末接 119。行軍圖與圖鑑同步核對。
- 用含舊欄位的存檔重玩，驗證王平在 111／98、姜維在 118／124 的經驗可累積、兵器強化對應同一武將。重整後候選名單和強化保留，重玩只加出戰經驗，首勝軍資只領一次。
- 456 項引擎測試與正式站 9 項手機及平板瀏覽器模擬通過，核對 16 份發布資源。使用 Chromium 320×568、WebKit 390×844 與 WebKit 820×1180。瀏覽器用受控敵軍與時鐘核對實際按鈕、技能效果、任務與存檔；預設陣容的自然通關由引擎套件覆蓋。

## 2026-11-30 興勢與洮西劇情選將

- 已發布 `fb18245`，資源版本 `xingshi-taoxi-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=fb18245) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=fb18245) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46337795933)
- 第 111 關「興勢守關」由王平帶隊，固定四路，可派三或四將。張翼、廖化、董厥可選。依三波預警守關、清完餘兵，過關後接第 112 關「援軍解圍」。候選隊伍是遊戲搭配，史實仍由原劇情與史料交代。
- 第 118 關「洮西收兵」由姜維帶隊，固定三路、三名武將。夏侯霸、張翼、廖化、董厥可選。第三波到場後可下令撤軍，至少一隊存活，且所有在場友軍須回到左側。章末接第 119 關「段谷撤兵」。
- 王平第 97、98、111 關共用同一身分，姜維第 118、124 關同理。沿用原招式、經驗和兵器。夏侯霸沿用現有萌將頭像，開放出戰和招式展示。圖鑑從關卡名單產生可出戰關卡；人物總數 159 人。
- 455 項引擎測試通過。正式站 9 項手機、平板瀏覽器模擬通過，核對 41 份發布資源。使用 Chromium 320×568、WebKit 390×844 與 WebKit 820×1180。確認預警、第三波才開放撤離、全員退回才結算、戰術技能、戰場地圖、營地購買、下一關、舊存檔及重整後的跨關裝備。瀏覽器以受控敵軍和時鐘測操作，引擎套件涵蓋預設陣容的自然通關。本次使用模擬裝置。

## 2026-11-30 五關劇情主將與任務複測

- 已發布 `44f7b8f`，資源版本 `commander-audit-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=44f7b8f) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=44f7b8f) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46336981507)
- 修正小螢幕的任務抽屜擋住「繼續戰鬥」按鈕。暫停畫面在戰場範圍內蓋住抽屜，恢復後仍可在原面板接著操作。修正第 138 關戰術面板顯示「東吳軍」，劇情選將關卡沿用各關的軍隊稱呼，赤壁沿用「東吳水軍」。
- 驗證第 75、80、97、124、138 關的固定主將、名額與路數、武將招式的傷害／護盾、MP 與冷卻、行軍圖、圖鑑、營地及下一關。樊城兩種據點順序都從實際任務按鈕操作，暫停時保留佔領進度。街亭在第九名敵兵出場後開放撤離，王平與在場友軍都須回左側；第 124、138 關依序預告三波並等待清退餘兵。
- 以含舊欄位的存檔重玩，驗證徐晃跨第 31、80 關，王平跨第 97、98 關。武將經驗與兵器跟著人物保存，重玩不重複領首勝軍資。重整後各關仍保留玩家選好的候選武將。
- 455 項引擎測試通過。正式站共 53 項觸控瀏覽器流程通過，核對 19 份發布資源。使用 Chromium 320×568、WebKit 390×844、WebKit 820×1180 與 WebKit 568×320 橫向手機模擬。瀏覽器以受控敵軍與時鐘驗證實際任務操作、暫停及保存；預設陣容的自然通關由引擎測試覆蓋。本次未做手機或平板實機測試。

## 2026-11-30 魏、蜀、吳五關劇情主將

- 已發布 `30965a2`，資源版本 `five-commanders-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=30965a2) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=30965a2) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46335597419)
- 第 75 關黃忠帶隊，三路三將。第 80 關徐晃解圍，五路可選三至五將。第 97 關王平收攏散兵，四路可選三或四將，第三波才開放撤離，王平及所有在場友軍都須回到左側。第 124 關姜維守劍閣，五路可選三或四將。第 138 關陸抗守西陵，四路可選三或四將。
- 新增 11 名可出戰武將。徐晃、王平的出戰範圍擴大，同一位武將跨關沿用自己的經驗和兵器。每人有可試招的主動技能與被動特色。舊三軍兵器、軍資及進度照常讀取，局部名單保存於 `storyTeams`。候選陣容屬遊戲改編。
- 人物圖鑑共 159 人。補入董厥、左奕、吾彥、朱琬四位史實人物的萌將頭像、短故事、史料出處和遊戲技能。第 75 關行軍圖主將換黃忠，第 97 關換王平，原歷史戰果仍保留。各關名單見 [全關卡巡查](https://github.com/gm0621/pvz-web-prototype/blob/main/docs/hero-campaign-roster-audit.md)。
- 455 項本機引擎測試通過。第 35～172 關以預設 Lv.1 陣容、三組種子、兩種兵種搭配自然完成，另測替換人選、王平與全軍撤離、徐晃及王平跨關強化。正式站 48 項手機／平板瀏覽器模擬流程通過，核對 61 份發布資源。包含點將、技能展示、實際部署、戰後營地、下一關、舊存檔與圖鑑。瀏覽器結算採受控戰局，手機平板實機未測。

## 2026-11-30 依劇情與難度固定戰線數

- 已發布 `ed95234`，資源版本 `fixed-fronts-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=ed95234) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=ed95234) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46333937977)
- 全 172 關的戰線由關卡配置決定。142 關為三路，21 關為四路，9 關為五路。第 31 關宛城四路、第 57 關赤壁水戰五條航道、第 98 關箕谷四路、第 124 關劍閣五路、第 138 關西陵四路。多數傳令、整備與運糧保留三路。點將頁顯示本關路數，可選名額及名單依各關規則。
- 舊存檔繼續讀取通關、軍資、名單、經驗及兵器，略過舊的戰線欄位。曹軍重玩窄關會暫時保留額外武將名額的人選。修改戰線數請從 `hero/battle-layout.mjs` 與全關卡巡查對照，再驗證任務、敵波和各路提示。
- 453 項本機引擎測試通過。第 35～172 關以預設 Lv.1 陣容、三組種子、兩種兵種搭配完成引擎戰鬥。正式站核對 60 份發布資源，以 Chromium 320px 手機、WebKit 390px 手機及 WebKit 820px 平板模擬通過 36 項流程，涵蓋四／五路選將、保留較寬關卡的名單、分兵、結算、營地、重整重玩和人物圖鑑。結算畫面使用受控戰局，本次未做實機測試。

## 2026-11-30 劇情選將與全關卡出戰名單檢查

- 已發布 `4dae53b`，資源版本 `story-rosters-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=4dae53b) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=4dae53b) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46332553944)
- 第 31 關曹操領隊、典韋掩護，玩家自選接應護衛；第 57 關「江上聯盟」改由周瑜指揮東吳水軍護航，第 58 關切回曹操軍撤離；第 98 關由趙雲、鄧芝帶隊，第三波開放撤離。三場各有可選戰線和武將名額。新增典韋、徐晃、周瑜、魯肅、呂蒙、趙雲、鄧芝、王平、陳式、魏延 10 位可操作武將。人物圖鑑與戰場指南顯示技能與可用關卡。局部名單以 `storyTeams` 按關儲存，武將成長沿用 `heroGrowth`，舊兵器與軍資可繼續使用。
- 逐關核對 172 關的行軍圖主事者、預設名單和戰線，共列出 89 關主事者與預設陣容不同。名單差異也包含使者、君主等劇情視角，後續先確認戰鬥角色再調整。第 75、80、97、111、124、138 關列為下一批候選，並優先處理蜀漢後期與西晉沿用的早期陣容。 [全關卡巡查](https://github.com/gm0621/pvz-web-prototype/blob/main/docs/hero-campaign-roster-audit.md)
- 本機 453 項單元測試及 27 項瀏覽器流程通過。正式站 27 項流程通過，55 份發布資源一致。使用 320×568 Chromium 手機、390×844 WebKit 手機及 820×1180 WebKit 平板模擬，驗證選將、四／五路、暫停、技能指南、結算、營地購買、下關銜接、舊存檔重整與重玩、人物圖鑑。另以手機和平板模擬確認線上跳關入口可用、正式存檔隔離。三個改版關卡另由引擎以每關三組種子、正常敵波與合法部署自然結算。瀏覽器結算以受控戰局測 UI 和存檔。其他關卡完成資料核對，逐關手動遊玩與實機試讀待驗。

## 2026-11-29 英雄演義章回配樂

- 已發布 `f6053dd`，快取 `hero-chapter-score-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f6053dd) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46260895761)
- 29 章各有獨立主旋律，按劇情與出陣準備、戰場、章末編為 87 段循環。劇情進選將延續播放，跨章改用新主題。單挑、營地與一般勝利接各自場景曲，音樂與音效設定沿用同一份存檔。主篇結局和三段番外尾聲各用自己的章末編曲。
- 音檔為 44.1 kHz 立體聲 AAC，各約 23～61 秒、211～562 KB，按場景載入。87 份檔案都可解碼、內容各異，整體響度 −20.2 至 −19.8 LUFS。重製由 FluidSynth 與 FFmpeg 讀取原創曲譜，授權、音色庫版本與指令見 `hero/assets/audio/chapters/CREDITS.md`。
- 本機 448 項英雄演義單元測試、69 個配樂和音效瀏覽器情境及 3 項第 22→23 關配樂銜接通過。以 Chromium 手機、WebKit 手機及 WebKit 平板模擬，涵蓋前背景續播、選將、重玩、音樂及音效獨立開關、單挑、章末、結局與番外。首輪一項平板測試在 AAC 起播前取樣，調整成等音訊匯流排有訊號後，三種尺寸各複測兩次。
- 擴大回歸時，兩個早期任務測試遇到舊任務面板定位和出兵教學擋住操作，未列入配樂通過數。第 22→23 關的配樂測試已改從戰場「更多」操作音樂開關並通過。
- 正式站 72 項瀏覽器流程通過，使用 320×568 Chromium 手機、390×844 WebKit 手機及 820×1180 WebKit 平板模擬。核對劇情、選將、戰場、一般勝利、章末、營地與下一章，以及主篇結局和三段番外。測試確認換曲時只播放目標配樂、暫停與背景期間靜音、恢復後有訊號且音量在預期範圍。分別關閉音樂和音效，驗證重玩、切關、重整和前景恢復時的獨立設定。104 份前端資源比對一致，含 87 個章回音檔。正式站的音檔分段請求回傳 HTTP 206。iPhone／iPad 實機聽感待確認。

## 2026-11-29 人物圖鑑短故事查核

- 已發布 `0ced4ae`，圖鑑快取 `hero-people-audit-1`。 [正式人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=0ced4ae) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46251466749)
- 逐一核對 155 位人物的短故事、類別、關卡及史料。簡化難懂的敘述，補上王濬（士治）／王浚（彭祖）及荀彧（文若）／荀攸（公達）的辨識提示。修正韓旌、焦魯、杜衡的登場誤列；單純沿用武將的關卡標「隊伍」。孟獲、黃崇、孫桓補上對應史料並保留原有連結，另補呂蒙勸學來源，以及鄧茂、程遠志的小說原文。
- 本機 446 項英雄演義單元測試及 20 項圖鑑瀏覽器流程通過。正式站 15 項流程通過，使用 320×568 Chromium 手機、390×844 WebKit 手機與 820×1180 WebKit 平板模擬。核對時間軸、同名搜尋、史實／演義／原創標示、窗內捲動、關閉回原卡、史料另開與存檔唯讀。6 份正式資源與提交一致，75 個來源連結與段落位置查核無誤。文字採編輯閱讀檢查，未安排兒童試讀或實機測試。

## 2026-11-28 155 位人物的短故事

- 已發布 `ceeb981`，圖鑑快取 `hero-all-people-stories-1`。 [正式人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=ceeb981) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46101701093)
- 補寫原先 131 位尚未分段的人物，現在 155 位人物都有至少兩段帶小標題的短故事，共 315 段。沿用關卡歷史和人物原稿，保留 148 位史實、2 位演義與 5 位遊戲原創的分類、史料連結與登場關卡。
- 本機 5 項單元測試、16 項圖鑑流程，以及新增演義彈窗的 3 項手機／平板複驗通過。正式站 12 項觸控流程通過，使用 320×568 Chromium 手機、390×844 WebKit 手機及 820×1180 WebKit 平板模擬。核對全部 155 位的標題及三種類型，實際打開史實、演義、原創的故事窗與史料分頁，比對 4 份前端資源，重新查核 71 個不同史料連結與段落位置。

## 2026-11-28 人物圖鑑時間軸

- 時間軸提交 `2a0304f`。圖鑑依 155 位人物首次在遊戲中出現的關卡排序，按章分組。卡片顯示首次出現的年份（有標示時）、關數與關名，展開後按時間查看其他登場或提及。早期未標年份的章回沿用劇情時期標示，第三章明列原創支線。
- 3 項圖鑑單元測試與 12 項 Playwright 流程通過，涵蓋桌面 Chromium、320px Chromium 手機、390px WebKit 手機和 820px WebKit 平板。確認排序、頭像、別名與類別搜尋、跨章出現、圖鑑另開及存檔唯讀。圖鑑快取 `hero-people-timeline-1`。

- 詳細歷史提交 `c627379`，當時快取 `hero-people-details-1`。加入串起各章的時間軸線與節點。人物卡預設收合詳細歷史及可出戰人物的遊戲技能。148 位史實人物至少有一筆附出處的事蹟，沿用各關史料並補足早期黃巾人物及關平；演義與原創人物用各自的故事標籤。長篇可開啟「更多史料」。完整姓名或別名先找該人物。
- 4 項圖鑑單元測試與 28 項本機桌面／手機／平板瀏覽器測試通過，覆蓋所有圖鑑人物的史料分類、時間軸線、各區塊獨立收合、史料連結、別名、頭像及原有存檔流程。使用模擬裝置。

- 彈窗提交 `f842b94`，當時快取 `hero-people-dialog-1`。詳細歷史、演義故事、遊戲故事與技能改為彈窗，長內容在窗內捲動，關閉回原卡片。24 位主要人物採短場景改寫，其餘人物將既有介紹拆成短段。史料與登場關卡保留在故事窗，可另行展開。
- 5 項單元測試及 28 項桌面、手機和平板模擬流程通過。確認彈窗開關、內部捲動、焦點和頁面原位置、史料與技能、搜尋與章回人物卡。查看 320px、390px 與 820px 彈窗截圖。

- 已發布 `e308e63`，圖鑑快取 `hero-people-sources-1` 與 `hero-people-dialog-1`。 [正式人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e308e63) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/46100796510)
- 本次發布前 5 項單元測試與 16 項瀏覽器流程通過。正式站 12 項觸控流程通過，使用 320×568 Chromium 手機、390×844 WebKit 手機與 820×1180 WebKit 平板模擬。核對時間軸、歷史與技能彈窗、窗內捲動、關閉後的焦點及原卡片位置、另開史料分頁。比對 5 份圖鑑發布資源。逐一檢查圖鑑的 71 個不重複史料連結及可定位的段落，修正《三國志》卷九網址及《晉書》王浚所在的段落錨點。

## 2026-11-27 音樂與音效開關保存

- 已發布 `99ddf95`，快取 `hero-audio-settings-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=99ddf95) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45974346232)
- 音樂與音效各自保存在本機瀏覽器的 `heroLegendAudio_v1`。重整立即顯示開關狀態，已開啟的音樂在首次操作後播放。停用音效會取消等候中的試聽，戰鬥從背景回來仍須按「繼續」。
- 本機 443 項引擎／音訊單元測試、320px 手機 2 項開關測試通過。音訊回歸首輪 69 項有 5 項未通過，已校正觸控與滑鼠解鎖事件、章末淡入的取樣條件，相關 18 項複驗通過。正式站 12 項開關與四／五路音訊流程通過，19 份發布資源比對一致。使用 390×844 Chromium、390×844 WebKit 手機與 820×1180 WebKit 平板模擬。以受控戰局驗證第 2 關「糧道遇襲」的重玩及營地接第 3 關「大興山迎敵」。兩種單開設定分別測重整、背景恢復、音訊各自輸出與戰場「更多」面板。實機聽感待確認。
- 重跑指令 `npx playwright test --config=playwright.hero-dispatch-supply.config.js tests/hero-audio.spec.js --project=small-phone --project=webkit-phone --project=webkit-tablet --grep 'independent audio setting'`。

## 2026-11-27 三個番外末關配樂複查

- 第 160 關「齊王輔政」、第 166 關「洛陽圍城」和第 172 關「長安西行」從戰鬥切到各自的章末曲，進營地切營地曲，回尾聲接章末曲，再回主選單。第 160、166 關結算後各自開放下一個番外入口，玩家可自行選擇。第 172 關尾聲回到主選單。三關都能從選關重玩，配樂從頭播放。首勝 +80 軍資，重玩 +0，原有兵器與道具留在舊格式存檔中。
- 回歸測試提交 `a162151` 已由 Pages 發布。正式遊戲程式版本為 `2e4b011`，快取 `hero-finale-audio-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=a162151) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45972087432)
- 本機 12 項番外末關測試通過。正式站 21 項結局／番外音訊測試通過，其中 9 項為三個番外末關流程。另比對 19 份發布資源。測試核對播放曲目、錄音開始位置、重疊、波形峰值與主選單淡入時程，涵蓋完整閱讀與略過尾聲。以受控戰局觸發正常結算，使用 390×844 Chromium、390×844 WebKit 手機與 820×1180 WebKit 平板模擬。本機另驗證 320×568 Chromium 手機。實機聽感待確認。
- 重跑指令 `npx playwright test --config=playwright.hero-dispatch-supply.config.js tests/hero-finale-audio.spec.js --project=small-phone --project=webkit-phone --project=webkit-tablet --grep 'bonus finale'`。

## 2026-11-27 主篇結局與番外配樂銜接

- 已發布 `2e4b011`，快取 `hero-finale-audio-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=2e4b011) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=2e4b011) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45970295787)
- 修正從背景回來時，快速由結局回主選單並選番外可能漏播的問題。恢復音訊時使用最後選到的場景。進出章末和全篇回顧使用較慢的淡入，主選單與劇情配樂降低播放音量。第 142 關戰後劇情進入全篇回顧時，同一首章末曲接著播放。
- 本機 441 項引擎／音訊單元測試及 58 項瀏覽器測試通過，含 320px 手機的 4 項結局／番外流程。正式站 21 項瀏覽器流程及 19 份發布資源比對通過。第 142 關由受控整備進入正常結算、回營、五幕回顧和通關紀念。用已到第 142、160、166 關的舊格式存檔重看結局，核對既有進度、軍資與道具，再經主選單進《西晉後日談》、《八王之亂外傳：洛陽風雲》或《八王之亂外傳：長安西行》的開場和戰場。模擬由背景回來立即選《長安西行》，確認配樂不需再點一下才播放。驗證播放曲目、匯流排波形峰值與淡入時程。使用 390×844 Chromium、390×844 WebKit 手機及 820×1180 WebKit 平板模擬。實機聽感待確認。
- 回歸指令 `npx playwright test --config=playwright.hero-dispatch-supply.config.js tests/hero-finale-audio.spec.js --project=small-phone --project=webkit-phone --project=webkit-tablet`。

## 2026-11-27 單挑、結算、營地與章末配樂銜接

- 已發布 `b5a40ce`，快取 `hero-scene-music-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=b5a40ce) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=b5a40ce) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45968880392)
- 場景切換時先把上一首淡出，再淡入新曲。離開場景會停止舊音效，避免混戰尾音帶到結算。重玩時錄音從開頭播放，單挑結束若戰鬥也已結束則直接轉入結算。依音檔量測調低整軍、單挑、勝利與營地的播放音量。
- 結算、營地和章末在切回前景時接續當前配樂，單挑和戰場維持暫停，按繼續才恢復。媒體元素拒絕播放時，嘗試由 Web Audio 播同一首錄音並保存進度。快速換場景時取消過時播放。
- 本機 440 項引擎／音訊單元測試及 45 項瀏覽器測試通過，含 320px 手機的 3 項配樂銜接測試。正式站 42 項音訊流程及 19 份發布資源比對通過。第 3 關觸發單挑、返回戰場、結算、重玩同關與進營地。第 6 關測結算章末曲、回營、回章末並接第 7 關「廣宗拜師」。第 62 關驗證五路混戰收尾後只播放勝利曲。另在三種設定確認重新進入單挑從頭播放。首輪三項舊回歸斷言假設即時換曲，改等淡出完成後重測通過。核對音樂匯流排波形峰值、錄音開頭與續播位置、前景事件及受控媒體播放被拒絕後的備援。使用 390×844 Chromium 手機、390×844 WebKit 手機及 820×1180 WebKit 平板模擬，結算為受控戰局，實機聽感待確認。
- 配樂銜接回歸可用 `npx playwright test --config=playwright.hero-dispatch-supply.config.js tests/hero-scene-music.spec.js --project=small-phone --project=webkit-phone --project=webkit-tablet`。

## 2026-11-27 四／五路混戰音訊

- 已發布 `0a49671`，快取 `hero-battle-mix-1`。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=0a49671) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=0a49671) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45967177135)
- 敵軍預警優先，武將技能各自播放，配樂與普通戰鬥聲在預警或技能期間短暫降低，再平順回到原音量。敵我放弦共用短間隔，連射不會疊成一團。
- 手動暫停或切到背景立即停止戰鬥配樂與進行中的音效。回到前景須按「繼續」，音樂接續，已播放的音效不會補播。音樂與音效開關依原設定，技能展示可單獨試聽。
- 本機 438 項引擎／音訊測試、39 項手機及平板模擬瀏覽器測試通過，含技能試聽與敵將預警回歸。正式站 33 項瀏覽器測試及 19 份發布資源比對通過。第 40 關四路用敵將蓄力、第 62 關五路用來敵波次驗證。兩關均以受控戰局讓弓兵連射與曹操奧義同時遇到預警，核對混音輸出和音量恢復，並驗證手動暫停、切到背景、回前景維持暫停及按「繼續」後恢復。一項 WebKit 手機的單挑回歸測試因等候戰場圖超時，單獨重測通過。裝置設定為 390×844 Chromium 手機、390×844 WebKit 手機與 820×1180 WebKit 平板。切換前景以瀏覽器事件模擬，實機聽感待確認。
- 重跑四／五路驗證可使用 `npx playwright test --config=playwright.hero-dispatch-supply.config.js tests/hero-battle-audio-mix.spec.js --project=small-phone --project=webkit-phone --project=webkit-tablet`。

## 2026-11-27 配樂與實錄戰鬥音效

- 已發布 `10ef97e`，包含音訊功能提交 `3f61ed1` 與格擋音效修正，快取 `hero-audio-mix-2`。核對 31 份正式站前端資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=10ef97e) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=10ef97e) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45965885704)
- 戰前、單挑與一般勝利各有原創配樂。172 關戰鬥依各關旋律加入八小節編曲，敵軍聚集、來襲或敵將蓄力時增加戰鼓。29 個章末使用較舒緩的收尾。場景轉換停止上一段配樂，音樂與音效可各自關閉。
- 揮刀、近戰命中、格擋、射箭改用四種 CC0 實錄。揮刀在武器動作開始時播放，命中聲只跟隨成功命中，射箭使用放弦聲。新增出兵及來敵提示，密集的普通攻擊限制重複播放。 [錄音來源](../hero/assets/audio/combat/CREDITS.md)
- 修正普通箭矢命中也播放金屬格擋聲的問題。依護盾是否實際吸收傷害，播放箭矢命中或格擋，敵方近戰命中也依吸收結果選擇音效。
- 本機 436 項引擎與音訊單元測試、9 項針對戰鬥音效與結算配樂的瀏覽器測試通過。正式站 36 項音訊測試通過，使用 390×844 的 Chromium 手機、390×844 的 WebKit 手機及 820×1180 的 WebKit 平板模擬觸控。第 2 關驗證揮刀先於命中、射箭放弦、未格擋的箭矢命中、護盾吸收後的格擋聲及一般勝利曲。第 3 關確認進入單挑後配樂實際播放。第 6 關完成結算，確認切到章末曲且其他配樂停止。另檢查戰前曲、獨立靜音和音訊暫停恢復。初跑三項 WebKit 測試等候戰場圖片超過 10 秒，延長等候並逐項重測通過。音效及結算以受控戰局驗證，實機聽感待測。
- 可用 `node tests/support/static-server.js` 啟動本機預覽，在遊戲主選單開啟「音樂」並點「試聽音效」。回歸指令 `npx playwright test --config=playwright.hero-dispatch-supply.config.js tests/hero-audio.spec.js --project=small-phone --project=webkit-phone --project=webkit-tablet`。重製三首場景配樂使用 `tools/compose-hero-interludes.py`，需要 Python、NumPy 與 afconvert 或 ffmpeg。播放時直接使用專案內的音檔。

## 2026-11-27 越巂分波守備、巫口分段護糧與洮西撤離

- 已發布 `9a38088`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=9a38088) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=9a38088) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45963102939)
- 第 93 關南征越巂改為越巂山道守備。上、下、中依序預警，三波十二隊都從對應路線出現，清完餘兵才結算，接南中收兵。
- 第 85 關巫口進兵分三批護送糧車經巫縣營地、沿江驛站和秭歸營地。逐批確認護衛離開時停在原處，回到原路後從相同位置和百分比繼續。三批抵達並清完餘兵後結算，接猇亭對峙。
- 第 118 關洮西收兵要等第三波第一隊追兵到場才能撤離。至少保住一隊，所有在場友軍都退回左側才結算。保留陳泰解圍與姜維退駐鍾題的劇情，經第二十章尾聲接第二十一章「段谷撤兵」。
- 三關從舊格式存檔驗證暫停恢復、營地對話、下一關、重整與重玩。兵器、物資及個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試、9 項關卡觸控及第十五、十六、二十、二十一章的 4 項手機銜接測試通過。使用瀏覽器模擬觸控。快取版 `yuesui-wukou-taoxi-1`，觸控指令 `npx playwright test --config=playwright.hero-yuesui-wukou-taoxi.config.js`。

## 2026-11-27 酸棗、白帝、南安玩法複查

- 回歸測試提交 `5ebee71` 已完成 Pages 部署。正式遊戲沿用 `0ade896`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=0ade896) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45961232873)
- 第 18 關三批糧車逐批測試。護衛離開時位置與百分比凍結，回到原路後從原進度續行，前兩批交付沒有寫入過關存檔。三批送達且清完餘兵才結算，回營後能完成曹操軍選將並實際進入第 19 關「汴水撤軍」。重整後從首頁繼續也接到第 19 關，進入下一關不會提前寫入通關進度。
- 第 89 關上、下、中路依序預警，三波十二隊都從正確路線出現。餘兵數隨清場下降，清完才結算。營地可與李嚴對話，接到劉禪即位。
- 第 117 關第八隊到場時仍鎖住撤離，第三波第一隊出場才開放。只留一隊在前方時不結算也不寫入過關存檔，最後一隊回到左側才過關，再接洮西收兵。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整及重玩。兵器、物資及個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試及 9 項觸控測試通過。使用瀏覽器模擬觸控。快取版 `baidi-suanzhao-nanan-1`，觸控指令 `npx playwright test --config=playwright.hero-baidi-suanzhao-nanan.config.js`。

## 2026-11-27 白帝分波守備、酸棗分段護糧與南安撤離

- 已發布 `0ade896`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=0ade896) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=0ade896) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45959787493)
- 第 89 關白帝託孤改為永安驛道守備。上、下、中依序預警，三波十二隊都從對應路線出現，清完餘兵後接劉禪即位。
- 第 18 關酸棗會盟分三批護送糧車經酸棗營外、糧道驛站和聯軍營地。逐批確認護衛離開時停在原處，回到原路後從相同位置和百分比繼續。三批抵達並清完餘兵後才結算，接第 19 關汴水撤軍。
- 第 117 關南安糧盡要等第三波第一隊追兵到場才能撤離。至少保住一隊，所有在場友軍都退回左側才結算。保留姜維退兵與南安仍屬魏國的戰後劇情，再接洮西收兵。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整與重玩。兵器、物資及個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試、9 項關卡觸控及第十八關提示、第十六與二十章銜接的 3 項手機測試通過。使用瀏覽器模擬觸控。快取版 `baidi-suanzhao-nanan-1`，觸控指令 `npx playwright test --config=playwright.hero-baidi-suanzhao-nanan.config.js`。

## 2026-11-27 白帝、雨阻漢中、成都亂起玩法複查

- 回歸測試提交 `971e1e9` 已完成 Pages 部署。正式遊戲沿用 `e207f06`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e207f06) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45958424932)
- 第 88 關三批糧車逐批測試。護衛離開時位置與百分比保持固定，回到原路後從原進度續行，前兩批交付沒有寫入過關存檔。回營後逐頁讀完第十五章尾聲，可接到第十六章第一關「白帝託孤」，並實際進入第 89 關的永安驛道接應戰場。重整後從首頁繼續也接到同一關。
- 第 101 關上、下、中路依序預警，三波十二隊的實際出兵位置一致。餘兵數隨清場下降，清完才結算。
- 第 134 關第八隊到場時仍鎖住撤離，第三波第一隊出場才開放。刻意留一隊在前方時沒有結算或寫入過關存檔，最後一隊退到左側才完成。
- 三關從舊格式存檔驗證暫停恢復、營地對話、下一關、重整及重玩。兵器、物資及個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試及 9 項觸控測試通過。裝置使用瀏覽器模擬觸控。快取版 `hanzhong-baidi-chengdu-1`，觸控指令 `npx playwright test --config=playwright.hero-hanzhong-baidi-chengdu.config.js`。

## 2026-11-27 雨阻漢中分波守備、白帝分段護糧與成都撤離

- 已發布 `e207f06`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e207f06) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e207f06) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45949583574)
- 第 101 關雨阻漢中改為漢中守備。上、下、中依序預警，三波共十二隊皆從對應路線出現，清完餘兵才結算，接祁山運糧。
- 第 88 關白帝收兵分三批護送糧車經秭歸營地、山路驛站、永安營地。逐批測過護衛離開時停在原處，回到原路後從原進度繼續。三批送達並清完餘兵後，經第十五章尾聲接白帝託孤；重整也可從首頁續至同一關。
- 第 134 關成都亂起在第三波第一隊追兵到場才開放撤離。至少保住一隊，最後一隊回到左側才結算。保留成都兵變的戰後劇情，再接安樂公入洛。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整與重玩。兵器、物資及個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試、9 項關卡觸控及第十五、十六、十八、二十三章的 4 項手機銜接測試通過。第十五章測試的麥城前置情境已依第三波開放撤離的規則更新。使用瀏覽器模擬觸控。快取版 `hanzhong-baidi-chengdu-1`，觸控指令 `npx playwright test --config=playwright.hero-hanzhong-baidi-chengdu.config.js`。

## 2026-11-27 南中、隴右、木門玩法複查

- 回歸測試提交 `0e56f80` 已完成 Pages 部署。正式遊戲沿用 `7563132`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=7563132) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45946778995)
- 第 94 關逐批測試三輛糧車。護衛離開時，糧車位置與百分比保持固定；護衛回到原路後，糧車從原進度接著走。前兩批交付沒有寫入過關存檔。回營後逐頁讀完第十六章尾聲，按「下一段故事」進入第十七章第一關「漢中出師」；重整後從首頁繼續也進同一關。
- 第 96 關上、下、中三路依序預警，三波共十二隊皆從對應路線出現。餘兵數隨清場下降，清完才結算。
- 第 103 關第八隊追兵出現時仍鎖住撤離，第三波第一隊出現後才開放。刻意留一隊在前方時未結算或寫入過關存檔，最後一隊回到左側才過關。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整與重玩。兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試及 9 項觸控測試通過。裝置使用瀏覽器模擬觸控。快取版 `longyou-nanzhong-mumen-1`，觸控指令 `npx playwright test --config=playwright.hero-longyou-nanzhong-mumen.config.js`。

## 2026-11-27 隴右分波守備、南中分段護糧與木門撤離

- 已發布 `7563132`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=7563132) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=7563132) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45945063324)
- 第 96 關隴右響應依上、下、中路預警擋住三波。預警與出兵一致，清完餘兵才結算，接街亭撤離。
- 第 94 關南中收兵分三批護送糧車經越巂營地、山路驛站、滇池營地。逐批確認護衛離開後停在原處，回到原路後從原進度繼續。三批送達並清完餘兵，從第十六章尾聲接到第十七章漢中出師。
- 第 103 關木門收兵在第三波第一隊追兵出場才開放撤離。至少保住一隊，所有仍在場的友軍都回到左側才結算。保留張郃在木門中箭身亡的戰後劇情，接斜谷再出。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整與重玩。保留既有兵器、物資及個人最佳，首勝軍資只發一次。
- 本機 434 項引擎測試、9 項關卡觸控及第十六、十七、十八章的 3 項手機銜接測試通過。使用瀏覽器模擬觸控。快取版 `longyou-nanzhong-mumen-1`，觸控指令 `npx playwright test --config=playwright.hero-longyou-nanzhong-mumen.config.js`。

## 2026-11-27 馬鳴閣道、漢中歸劉、箕谷玩法複查

- 回歸測試提交 `74a33e9` 已完成 Pages 部署。正式遊戲沿用 `5d7b557`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 51 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5d7b557) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45935809017)
- 第 74 關從選將介面選五路，三波分別在第 1、5、3 路預警，首隊實際出兵位置一致。確認餘兵數逐步下降，清完才結算，重玩亦同。
- 第 76 關逐批測試護衛離開停車，回到原路後糧車從相同位置與百分比繼續。回營後經第十三章尾聲進入第十四章第一關「沔陽傳令」；重整後從首頁繼續故事也會進同一關。
- 第 98 關第八隊到場時仍鎖住撤離，第三波第一隊出場才開放。刻意留一隊在前方時不結算或寫入過關存檔，最後一隊回到左側才過關。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整與重玩。兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試及 9 項觸控測試通過。裝置使用瀏覽器模擬觸控。快取版 `maming-hanzhong-jigu-1`，觸控指令 `npx playwright test --config=playwright.hero-maming-hanzhong-jigu.config.js`。

## 2026-11-27 馬鳴閣道分波守備、漢中分段護糧與箕谷撤離

- 已發布 `5d7b557`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 51 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5d7b557) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=5d7b557) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45934879722)
- 第 74 關馬鳴閣道改為閣道守備。預警路線與實際出兵一致，清完三波餘兵才結算，再進定軍山爭高地。章節測試另涵蓋五路。
- 第 76 關漢中歸劉分三批護送糧車經定軍山營地、山路驛站、沔陽營地。逐批確認護衛離開後停在原處，回到原路後從原進度繼續。送完三批、清完餘兵，經第十三章尾聲接沔陽傳令。
- 第 98 關箕谷收兵在第三波第一隊追兵出場才開放撤離。至少保住一隊，所有仍在場的友軍都回到左側才結算。保留趙雲和鄧芝收兵回漢中的史實結局，再接陳倉糧盡。
- 三關從舊格式存檔驗證暫停恢復、營地、下一關、重整與重玩。保留既有兵器、物資及個人最佳，首勝軍資只發一次。
- 本機 434 項引擎測試、9 項關卡觸控及第十三、十七章的手機與平板 4 項銜接測試通過。使用瀏覽器模擬觸控。快取版 `maming-hanzhong-jigu-1`，觸控指令 `npx playwright test --config=playwright.hero-maming-hanzhong-jigu.config.js`。

## 2026-11-27 宕渠、武都陰平、漢壽玩法複查

- 回歸測試提交 `71a6d2e` 已完成 Pages 部署，正式遊戲沿用 `fc9fd7c`。正式站手機 Chromium（320px、390px）8 項、平板 WebKit（820×1180）4 項觸控流程通過，核對 52 份遊戲資源。宕渠另用 6 個全新手機瀏覽器工作階段測首次進關與重整進關，皆正常，未再出現上次的 HTTP 503。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=fc9fd7c) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45933436334)
- 第 71 關第八隊追兵到場時仍鎖住撤離。第三波第一隊出場才開放。刻意讓一隊留在前方、其餘退回左側時，未結算也未寫存檔。最後一隊退回才完成。
- 第 100 關三批糧車逐批驗證護衛離開時停在原處，回到同路後保留位置及進度百分比。前兩批交付未寫入過關存檔，引擎另驗證第三批抵達後仍需清完餘兵。
- 第 123 關上、下、中路的三波預警與實際出兵一致，餘兵計數隨清場下降，清完才結算。
- 三關均從舊格式存檔測暫停恢復、營地、下一關、重整和重玩。兵器、物資與個人最佳保留，首勝軍資只發一次。
- 本機 434 項引擎測試及 12 項瀏覽器模擬觸控測試通過。快取版 `hanshou-wudu-dangqu-1`，觸控指令 `npx playwright test --config=playwright.hero-hanshou-wudu-dangqu.config.js`。

## 2026-11-27 漢壽分波守備、武都陰平分段護糧與宕渠撤離

- 已發布 `fc9fd7c`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項觸控流程通過，核對 52 份發布資源。首輪宕渠手機首頁載入時，GitHub Pages 的一份模組短暫回傳 HTTP 503；同一網址恢復 HTTP 200 後，以全新瀏覽器重跑該關完整流程通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=fc9fd7c) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=fc9fd7c) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45932314112)
- 第 123 關漢壽會師改為會師守備，上、下、中路分三波來敵，波次預警與實際出兵一致，清完餘兵才結算，再進劍閣守關。
- 第 100 關武都陰平分三批護送糧車經武都營地、山路驛站、陰平營地。逐批測試護衛離開後停在原處，回到同路後從原進度繼續。三批送達並清完餘兵後接到雨阻漢中。
- 第 71 關宕渠收兵在第三波第一隊追兵出場才開放撤離。保住至少一隊，所有仍在場的友軍回到左側後結算。曹軍選將時可用自己派出的隊伍，沿用張郃退回南鄭、張飛贏得瓦口之戰的劇情。
- 三關從舊格式存檔測過暫停恢復、營地、下一關、重整和重玩。既有兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及第十三、十七、二十一章手機銜接測試通過。裝置使用瀏覽器模擬觸控。快取版 `hanshou-wudu-dangqu-1`，觸控指令 `npx playwright test --config=playwright.hero-hanshou-wudu-dangqu.config.js`。

## 2026-11-27 段谷、芒水、遷洛玩法複查

- 回歸測試提交 `d4d5b53` 已合併並完成 Pages 部署。遊戲資源沿用 `96ea285`；段谷額外以 5 個全新平板 WebKit 工作階段驗證首頁首次開啟與重整後可進入。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項觸控流程通過，核對 51 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=96ea285) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=96ea285) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45931257385)
- 第 119 關段谷撤兵確認第八隊到場時仍鎖住撤離，第三波第一隊出現才開放。刻意讓一隊在前方駐守、其餘隊伍退回左側時，結算與存檔不變；全員回左側才過關。第 120 關芒水相持上、下、中路預警與實際出兵一致，餘兵數隨清場下降，清完才結算。第 135 關安樂公入洛逐批測試移出和移回護衛，確認原路線、糧車位置、百分比與存檔正確，第三批送達才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。裝置使用瀏覽器模擬觸控；快取版 `mangshui-qianluo-duangu-1`，觸控指令 `npx playwright test --config=playwright.hero-mangshui-qianluo-duangu.config.js`。

## 2026-11-27 芒水分波守備、遷洛分段護糧與段谷撤離

- 已發布 `96ea285`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 51 份發布資源。段谷平板首輪首頁未進入關卡，獨立重跑通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=96ea285) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=96ea285) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45930458975)
- 第 120 關芒水相持依序預警上、下、中路，守住三波再清完餘兵。第 135 關安樂公入洛分三批經成都城外、途中驛站、洛陽城門；逐批驗證護衛離開停車，回到同路後從原進度繼續。第 119 關段谷撤兵第三波第一隊追兵出現才可撤離；至少保住一隊，全員回左側才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及第二十一、二十三章手機銜接測試通過。裝置使用瀏覽器模擬觸控；快取版 `mangshui-qianluo-duangu-1`，觸控指令 `npx playwright test --config=playwright.hero-mangshui-qianluo-duangu.config.js`。

## 2026-11-27 漢中、沓中、孫皓入洛玩法複查

- 已發布 `fbd8f2b`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 50 份發布資源。正式站另外通過 6 項暫時／持續圖片失敗的恢復測試。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=fbd8f2b) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=fbd8f2b) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45929448597)
- 曾在正式站 320px 孫皓入洛遇到戰場圖片載入失敗。戰場準備畫面現在會自動補載一次失敗的圖片，仍失敗時保留「重試載入」和「返回」。第 109 關漢中整軍驗證上、下、中路亮起與實際出兵一致，餘兵數同步遞減，清完才結算。第 122 關沓中脫身確認第三波第一隊到場方可撤離，故意留一隊在前方時結算與存檔不變，全員退回左側才過關。第 143 關孫皓入洛逐批驗證護衛離開時糧車位置與百分比停住、回到同路後續走；在營地把黃蓋兵器從 2 級升到 3 級，重整和重玩後仍保存，曹軍與蜀軍兵器維持原數值。下一關太康裁兵可進入曹軍選將。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及 6 項圖片失敗重試測試通過。裝置使用瀏覽器模擬觸控；快取版 `hanzhong-sunhao-tazhong-2`，觸控指令 `npx playwright test --config=playwright.hero-hanzhong-sunhao-tazhong.config.js`。

## 2026-11-27 漢中分波守備、孫皓入洛護糧與沓中撤離

- 已發布 `b70574a`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=b70574a) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=b70574a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45928019664)
- 第 109 關漢中整軍依序預警上、下、中路，三波守住並清退餘兵才結算。第 143 關孫皓入洛分三批護送，依序經石頭城外、途中驛站、洛陽城門；逐批驗證護衛離開停車，回到同路後從原進度繼續，吳軍兵器仍獨立保存。第 122 關沓中脫身等第三波追兵出現才可撤離；至少保住一隊，所有在場友軍都回左側才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及第十九、二十一、二十五章手機銜接測試通過。裝置使用瀏覽器模擬觸控；快取版 `hanzhong-sunhao-tazhong-1`，觸控指令 `npx playwright test --config=playwright.hero-hanzhong-sunhao-tazhong.config.js`。

## 2026-11-27 洛陽、湨水、長安玩法複查

- 回歸測試提交 `94cb5eb` 已合併並完成 Pages 部署。遊戲資源沿用 `f9a7bab`；正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項觸控流程通過，核對 51 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f9a7bab) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=f9a7bab) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45926686428)
- 第 148 關洛陽再變確認第八隊敵兵時仍不能撤離，第三波第一隊出現才開放。故意留一隊在前方時，結算與存檔不變，重新下令並全員退回左側才過關。第 158 關湨水反擊上、下、中路預警與實際出兵相符，餘兵數隨清場下降且和場上相符，清完才結算。第 172 關長安西行逐批調離和調回護衛，驗證糧車位置與百分比停在原地、回隊後續走。第三批送達後完成尾聲，按「回主選單」確認外傳 6／6 關與重玩入口。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關或外傳完結、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。裝置使用瀏覽器模擬觸控；快取版 `jushui-changan-luoyang-1`，觸控指令 `npx playwright test --config=playwright.hero-jushui-changan-luoyang.config.js`。

## 2026-11-27 湨水分波守備、長安分段護糧與洛陽撤離

- 已發布 `f9a7bab`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 51 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f9a7bab) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=f9a7bab) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45925743174)
- 第 158 關湨水反擊依序預警上、下、中路，守住三波並清完餘兵才過關。第 172 關長安西行分三批走西行路口、途中驛站、長安城門，各批驗證護衛離開停車、歸隊後以原進度續走；看完外傳尾聲仍回主選單。第 148 關洛陽再變第三波追兵出現才可撤離，至少保住一隊，並讓所有還在場的友軍退回左側。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關或外傳完結、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及第二十五、二十七、二十九章手機銜接測試通過。裝置使用瀏覽器模擬觸控；快取版 `jushui-changan-luoyang-1`，觸控指令 `npx playwright test --config=playwright.hero-jushui-changan-luoyang.config.js`。

## 2026-11-27 淮南、潁陰、河橋玩法複查

- 回歸測試提交 `89d4181` 已合併並完成 Pages 部署。遊戲資源沿用 `e33ec1e`；潁陰 320px 額外以 5 個全新瀏覽器工作階段驗證首頁初次載入、重整和繼續番外。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項觸控流程通過，核對 52 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e33ec1e) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e33ec1e) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45924995089)
- 第 153 關淮南王起兵在第八隊敵兵時仍鎖住撤離，第九隊也就是第三波第一隊出現才開放。刻意留一隊在前方時，結算與存檔都未變；重新下令、全員退回左側才結算。第 156 關潁陰守營的上、下、中路預警與實際出兵相符，清完畫面所示餘兵後才過關。第 169 關河橋護駕逐批驗證護衛離開時車輛和百分比停止，護衛回同一路後從原地繼續，第三批送達才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。裝置使用瀏覽器模擬觸控；快取版 `yingyin-heqiao-huainan-1`，觸控指令 `npx playwright test --config=playwright.hero-yingyin-heqiao-huainan.config.js`。

## 2026-11-27 潁陰分波守營、河橋分段護糧與淮南撤離

- 已發布 `e33ec1e`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 52 份發布資源。潁陰 320px 首輪首頁載入逾時，獨立重跑通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e33ec1e) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e33ec1e) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45924011395)
- 第 156 關潁陰守營從上、下、中路依序預警，守住三波並清完餘兵才結算。第 169 關河橋護駕分三批護送，經出城路口、河畔驛站、河橋營地；逐批驗證護衛離開時停車、回來後從原地繼續。第 153 關淮南王起兵第三波追兵抵達才開放撤離，至少保住一隊且全員退回左側才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及第二十六、二十七、二十九章手機銜接測試通過。裝置使用瀏覽器模擬觸控；快取版 `yingyin-heqiao-huainan-1`，觸控指令 `npx playwright test --config=playwright.hero-yingyin-heqiao-huainan.config.js`。

## 2026-11-27 許昌、賈后被廢、黃橋玩法複查

- 回歸測試提交 `0693ae1` 已合併並完成 Pages 部署。遊戲資源沿用 `e740a9e`；正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項觸控流程通過，核對 51 份遊戲資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e740a9e) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e740a9e) · [回歸測試部署](https://github.com/gm0621/pvz-web-prototype/actions/runs/45922842998)
- 第 151 關許昌幽居三次調離護衛，糧車位置與百分比都停在原處，護衛回來後續走，第三批送達才結算。第 152 關賈后被廢的上、下、中路三次預警與出兵路線相符，餘兵數與場上相同，清完後才結算。第 157 關黃橋收兵第三波第一隊追兵出現才開放撤離；故意留一隊駐守前方時未結算，重新下令後所有在場友軍撤回左側才勝利。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。裝置使用瀏覽器模擬觸控；快取版 `xuchang-jia-huangqiao-1`，觸控指令 `npx playwright test --config=playwright.hero-xuchang-jia-huangqiao.config.js`。

## 2026-11-27 許昌分段運糧、賈后分波守備及黃橋撤離

- 已發布 `e740a9e`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項完整觸控流程通過，核對 51 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e740a9e) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e740a9e) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45922152538)
- 第 151 關許昌幽居沿出城路口、路上驛站、許昌城門分三批護送補給，每批均驗證護衛離開停車、回到同一路便從原地繼續，三批送達就完成。第 152 關賈后被廢由上、下、中路依序預警，守住三波、清退餘兵後結算。第 157 關黃橋收兵等第三波追兵現身才可撤離；至少留一隊，所有在場友軍退回左側才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及第二十六、二十七章手機銜接測試通過。裝置使用瀏覽器模擬觸控；快取版 `xuchang-jia-huangqiao-1`，觸控指令 `npx playwright test --config=playwright.hero-xuchang-jia-huangqiao.config.js`。

## 2026-11-27 涪城、楊駿之變、蕩陰玩法複查

- 已發布 `8a40d40`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項正常敵波觸控流程通過，核對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=8a40d40) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=8a40d40) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45919666829)
- 正式站 320px 手機重現涪城停車指示被截斷。已把護衛指示放到戰場提示開頭，保留已送批數；詳細任務仍顯示路線及百分比。第 110 關的三批糧車各驗證離路、停車、回路，從相同位置續走。第 146 關驗證上、下、中路預警，顯示的餘兵數與場上相符，確認清完才結算。第 170 關驗證第九名追兵出現才可下令；下令後讓一隊在前方駐守，其他友軍已退回時仍未結算，重新下令並全員退回才過關。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試和 9 項觸控流程通過。裝置使用瀏覽器模擬觸控；快取版 `yang-fu-tang-2`，觸控指令 `npx playwright test --config=playwright.hero-yang-fu-tang.config.js`。

## 2026-11-27 楊駿分波守備、涪城分段護糧與蕩陰撤離

- 已發布 `bd67761`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項正常敵波觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=bd67761) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=bd67761) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45918667496)
- 第 146 關楊駿之變改成街巷分波守備，上、下、中路依序預警，守住防線並清退三波餘兵。第 110 關涪城轉運依序經山路口、接應站、涪縣營地；三批糧車均驗證護衛離開會停車、歸隊從原地繼續，送完再清場。第 170 關蕩陰撤離等第三波追兵實際出場才開放，至少保住一隊，並讓所有在場友軍回到左側。保留三關原結局。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試、9 項觸控流程及三章手機銜接測試通過。裝置使用瀏覽器模擬觸控；快取版 `yang-fu-tang-1`，觸控指令 `npx playwright test --config=playwright.hero-yang-fu-tang.config.js`。

## 2026-11-27 麥城、侯和、西陵新玩法複查

- 已發布 `6384d43`。正式站手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項正常敵波觸控流程通過，核對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=6384d43) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=6384d43) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45916461580)
- 第 82 關麥城出走三次預警期間都不能撤離，第三波追兵現身才開放。即使其他友軍已在左側，仍要等關羽歸隊才結算；任務提示現在會點名關羽。第 121 關侯和退屯三批糧車都用觸控調離再調回護衛，離開時停在原地，回來後從同一進度前進。第 138 關西陵守圍的預警依序亮起上、下、中路；第三波出場後顯示剩餘兵數，清完才結算。
- 三關均從舊格式存檔驗證首勝、暫停恢復、原劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。裝置使用瀏覽器模擬觸控；快取版 `xiling-houhe-maicheng-2`，觸控指令 `npx playwright test --config=playwright.hero-xiling-houhe-maicheng.config.js`。

## 2026-11-27 西陵分波守備、侯和分段護糧、麥城掩護撤離

- 11 月 26 日發布 `cc252dc`，11 月 27 日補完正式站平板驗證。手機 Chromium（320px、390px）6 項、平板 WebKit（820×1180）3 項正常敵波觸控流程均通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=cc252dc) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=cc252dc) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45800194665)
- 第 138 關西陵守圍按上、下、中路預警守住三波，清退餘兵並至少保住一道防線。第 121 關侯和退屯依序派兵護送三批糧車通過山口、谷道、沓中營地，再清退餘兵。護衛離開會停車，歸隊從原地繼續。第 82 關麥城出走從第三波追兵出現才開放全軍撤離，關羽必須和所有存活友軍一起退回左側；戰後仍交代關羽與關平被俘遇害。
- 保留原劇情與舊存檔。三關都驗證首勝、暫停恢復、營地、下一關、重整與重玩，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。快取版 `xiling-houhe-maicheng-1`，觸控指令 `npx playwright test --config=playwright.hero-xiling-houhe-maicheng.config.js`。

## 2026-11-26 潼關、陰平、綿竹新玩法複查

- 已發布 `5b94922`。手機 Chromium（320px、390px）和平板 WebKit（820px）正式站 9 項正常關卡觸控流程通過，核對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5b94922) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=5b94922) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45776947506)
- 第 62 關五路預警依序亮起第 1、5、3 路。最後一波出場後顯示剩餘敵兵，清退末兵後立即結算，取消額外等待。第 125 關三批糧車皆用觸控調離再調回護衛，停車時進度不動，歸隊後從原地繼續，第三批送達才結算。第 128 關確認第三波實際出場才開放撤離，暫停期間撤離位置保持，所有存活友軍回到左側才完成。
- 三關均驗證首勝、劇情、營地、下一關、重整和重玩。舊兵器、物資和個人最佳保留，首勝軍資只發一次。
- 本機 433 項引擎測試及 9 項觸控流程通過。快取版 `tong-yin-mian-2`，觸控指令 `npx playwright test --config=playwright.hero-tong-yin-mian.config.js`。

## 2026-11-26 潼關分波守備、陰平分段護糧、綿竹掩護撤離

- 已發布 `c8975b9`。手機 Chromium（320px、390px）和平板 WebKit（820px）正式站 9 項正常關卡觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=c8975b9) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=c8975b9) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45775090030)
- 第 62 關改為按亮路預警守備三波，每波四名游兵，清退餘兵並至少保住一道防線。第 125 關依序派兵護送三批糧車通過山口、木橋、谷道，護衛調離再回來仍從原地繼續，第三批送達後結算。第 128 關按三波預警掩護，第三波追兵到來才開放全軍撤離，至少保住一隊並把所有存活友軍撤回左側。
- 保留舊劇情及存檔。三關均驗證首勝、劇情、營地、下一關、重整和重玩，首勝軍資只發一次；潼關與陰平另驗證五路下的預警與護送位置。
- 本機 433 項引擎、9 項觸控流程與第二十二章 2 項手機和平板回歸通過。快取版 `tong-yin-mian-1`，觸控指令 `npx playwright test --config=playwright.hero-tong-yin-mian.config.js`。

## 2026-11-26 祁山、五丈原、洛陽新玩法複查

- 已發布 `f9cb9ad`。手機 Chromium（320px、390px）和平板 WebKit（820px）正式站 9 項正常敵波觸控流程通過，核對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f9cb9ad) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=f9cb9ad) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45773754832)
- 第 102 關以觸控把第一批護衛調離再調回，糧車從原地繼續，三批依序送達且清退餘兵後才結算。停車提示現在分辨缺護衛和敵兵擋路。第 106 關確認上、下、中路三波預警時都不能提早撤，第三波出現後可下令，前方友軍回左側才完成。第 166 關用正常敵波測試耐久扣減、兩次修補用完和第三次受損後無法再修，倒數結束才可撤離；尾聲回主選單，玩家自行選進《長安西行》第 167 關。
- 三關在首次過關與重玩都檢查營地、下一關與重整。舊兵器、物資和個人最佳保留，重玩不重發首勝軍資。
- 本機 433 項引擎測試及 9 項觸控流程通過。快取版 `qishan-escort-2`，觸控指令 `npx playwright test --config=playwright.hero-qishan-escort.config.js`。

## 2026-11-26 祁山分段運糧、五丈原分波撤離、洛陽城門守備

- 已發布 `af233de`。手機 Chromium（320px、390px）和平板 WebKit（820px）正式站共 9 項正常敵波觸控流程通過，核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=af233de) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=af233de) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45771830888)
- 第 102 關依序護送三批糧車通過上路山口、中路棧道、下路前營。派友軍守亮起的那一路再發車，失去護衛就停車，保留進度；三批送完且清退餘兵才過關。第 106 關三波追兵從上、下、中路來，第三波出現後可下令全軍撤離。第 166 關城門有耐久，可修補兩次，守滿 40 秒再帶存活友軍撤回。《長安西行》仍由玩家自行進入。
- 原劇情與存檔格式保留。三關皆驗證首勝、營地、章節銜接、重整和重玩，首勝軍資只發一次，舊兵器、道具與個人最佳保留。
- 本機 433 項引擎測試、9 項觸控流程及第十八、二十八章合計 4 項手機和平板回歸通過。快取版 `qishan-escort-1`，觸控指令 `npx playwright test --config=playwright.hero-qishan-escort.config.js`。

## 2026-11-26 江陵、陳倉、益州新玩法複查

- 已發布 `25c6b7c`。手機 Chromium（320px、390px）和平板 WebKit（820px）正式站 9 項觸控流程均通過，核對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=25c6b7c) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=25c6b7c) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45770048915)
- 第 60 關保留上路敵波到達城門，逐次檢查扣耐久、修補兩次及第三次受損後禁止再修。守備倒數歸零後仍可在任務面板看到剩餘次數；撤離須等前方友軍退回左側。第 99 關首勝與重玩各用一種攻城順序，兩處陣地都站穩後仍要等後隊接應，再下令撤離。第 140 關第二批途中分別改走北岸及南岸，已送達批次與當前航程均保留，第三批抵達才結算。
- 原劇情與存檔格式保留。手機和平板均驗證首勝、營地、下一關、重整及重玩，首勝軍資只發一次，舊兵器、庫存及個人最佳保留。
- 本機 432 項引擎測試及 9 項觸控流程通過。快取版 `gate-siege-cargo-2`，觸控指令 `npx playwright test --config=playwright.hero-gate-siege-cargo.config.js`。

## 2026-11-26 江陵城門守備、陳倉掩護撤離、益州水路運糧

- 已發布 `3a6ad8a`。手機 Chromium（320px、390px）和平板 WebKit（820px）正式站 9 項觸控流程均通過，核對 53 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=3a6ad8a) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=3a6ad8a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45768678017)
- 第 60 關江陵守城門 40 秒，可修兩次，接應後帶領隊、護衛及在場友軍退回左側；第 99 關陳倉先站穩兩處城外陣地，可任選順序，掩護後隊接應 8 秒後按全軍撤離，郝昭仍守住陳倉；第 140 關益州送三批軍糧到備舟碼頭，換航道保留已送達批次與當前航程。
- 原劇情與存檔格式保留。手機和平板均驗證首勝、營地、下一關、重整及重玩，首勝軍資只發一次，舊兵器、庫存及個人最佳保留。
- 本機 432 項引擎測試、9 項觸控流程及 6 項手機和平板章節回歸通過。快取版 `gate-siege-cargo-1`，觸控指令 `npx playwright test --config=playwright.hero-gate-siege-cargo.config.js`。

## 2026-11-26 陽平關、漢水、街亭流程與重玩複查

- 已發布 `e42a159`。手機 Chromium（320px、390px）與平板 WebKit（820px）在正式站共通過 9 項正常敵波觸控流程，每項含首勝及重玩；核對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e42a159) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e42a159) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45766387880)
- 第 69 關每種尺寸都使用兩種攻關順序，守將撤退後經營地繼續完成第 70 關、核對張魯歸降和第 71 關解鎖。第 79 關驗證預警換北岸及首批送達後改走南岸，已送達批次與當批航程都保留，三批送完正常結算。第 97 關核對上、下、中路預警，前兩波不可撤，第三波出現後仍要等前方友軍回到左側才結算。
- 漢水的糧船標示現在顯示第幾批，街亭撤離中的友軍以「隊」計數。營地、下一關、第 69、79、97 關重玩均正常，重玩零軍資，重整保留兵器、物資及個人最佳。
- 本機 431 項引擎測試與 9 項觸控流程通過；快取版 `pass-river-2`，觸控指令 `npx playwright test --config=playwright.hero-pass-river.config.js`。

## 2026-11-26 陽平關攻關、漢水運糧、街亭分波撤離

- 已發布 `7b7f2c3`。手機 Chromium（320px、390px）與平板 WebKit（820px）各以正式站正常敵波完成第 69、79、97 關，9 項觸控測試通過。另核對 53 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=7b7f2c3) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=7b7f2c3) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45765307712)
- 第 69 關「陽平關夜進」選一處先攻，守住對應路線拿下關前哨點和側路關卡，再擊退守將與餘兵。劇情保留張魯先退巴中，下一關才迎使。
- 第 79 關「漢水暴漲」護送三批糧船到安全渡口，換航道保留本批進度，已送達的批次也會保留。三批都抵達並清退餘船後結算。大雨、于禁投降、龐德結局及曹仁守樊城照原劇情。
- 第 97 關「街亭撤離」前兩波依預警守上、下路，第三波開始從中路出兵時可下令全軍撤回左側，至少保住一隊。保留王平收攏散兵及魏軍取勝的劇情。
- 本機 431 項引擎測試、9 項正常敵波觸控通關及第十二、十四、十七章共 6 項手機／平板整章回歸通過。核對舊存檔的進度、軍資、兵器、道具與個人最佳，營地、下一關和重整均正常。快取版 `pass-river-1`，觸控指令 `npx playwright test --config=playwright.hero-pass-river.config.js`。

## 2026-11-26 烏巢、濡須、樊城流程與重玩複查

- 已發布 `4b008fe`。手機 Chromium（320px、390px）與平板 WebKit（820px）正式站共通過 9 項正常敵波觸控流程，每項含首勝及重玩。核對 49 份變更資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=4b008fe) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=4b008fe) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45763809348)
- 第 40 關兩處糧屯點火後仍要擊退淳于瓊，核對軍旗催陣及袁紹退回河北。第 73 關分別測試預警時轉北岸與封航後轉南岸，航程保留；靠岸後要清退餘船。第 80 關在每種尺寸驗證兩種攻城順序、暫停保留佔領、守將撤退演出與關羽撤圍劇情。
- 水戰任務卡在靠岸後提示「主船已靠岸 · 清退餘船」，避免誤以為已通關。由營地讀取戰後劇情並接到第 41、74、81 關。首勝發 80 軍資、重玩不重發，重整後舊軍資、兵器、道具及個人最佳保留。
- 本機 429 項引擎與 9 項觸控流程通過。快取版 `three-battles-2`，複查指令 `npx playwright test --config=playwright.hero-three-battles.config.js`。

## 2026-11-26 烏巢火攻、濡須水戰與樊城解圍

- 已發布 `fa0b749`。正式站在 320px／390px 手機 Chromium 與 820px 平板 WebKit，從舊存檔用正常敵波完成第 40、73、80 關，共 9 項觸控測試，核對 54 份變更資源。測試涵蓋營地、下一關銜接及重整保留軍資、兵器、道具和個人最佳。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=fa0b749) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=fa0b749) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45760914763)
- 第 40 關「烏巢奇襲」派友軍守住兩處糧屯，逐處選「點火」。兩處點火與清退淳于瓊及餘兵都要完成，袁紹仍退回河北。320px 的據點標籤已縮短，點火後的任務卡提示繼續作戰。
- 第 73 關「濡須對峙」派友軍護船到回營渡口，換航道保留航程，最後清退餘船。保留孫權遣使修好的劇情。
- 第 80 關「樊城解圍」選一處先攻，讓友軍守住那一路，拿下外圍營地和城門圍陣，再擊退守將與餘兵。關羽撤圍的結局沿用。
- 本機 428 項引擎、9 項正常敵波觸控及第十三、十四章的 4 項手機／平板整章回歸通過。共用快取版 `three-battles-1`，觸控指令 `npx playwright test --config=playwright.hero-three-battles.config.js`。

## 2026-11-26 下邳、赤壁、興勢流程與重玩複查

- 已發布 `dbf3085`。正式站手機 Chromium（320px、390px）及平板 WebKit（820px）共通過 12 項正常敵波觸控流程，核對 50 份變更資源。390px 的興勢測試曾在載圖時提早逾時，改等戰場出現後已單獨重跑通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=dbf3085) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=dbf3085) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45755474994)
- 三種尺寸各自驗證下邳先拿箭樓及先拿補給點、續打第 34 關的俘虜演出與章末劇情。赤壁驗證換航道保留航程、暫停和開路一次、帶指定武將撤離。興勢三波守關後，經營地與戰後劇情接到第 112 關，完成使者接應。
- 第 34 關勝利結算補上「呂布與陳宮被俘」。測試覆蓋四關首勝 80 軍資、重玩 0 軍資、保留或改善個人最佳，以及重整後舊軍資、兩軍兵器、道具和既有紀錄。
- 本機 426 項引擎測試與 12 項觸控測試通過。快取版 `historical-battles-2`，複查指令 `npx playwright test --config=playwright.hero-historical-battles.config.js`。

## 2026-11-26 下邳攻城、赤壁水戰與火攻、興勢分波守關

- 已發布 `be0132d`。正式站 320px／390px 手機 Chromium 與 820px 平板 WebKit 各從舊存檔完成第 33、57、58、111 關，12 項正常敵波觸控測試通過。核對 54 份變更資源，確認結算、營地、下一關解鎖及重整後舊有軍資、兵器、道具均保留。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=be0132d) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=be0132d) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45754051542)
- 第 33 關「下邳合圍」先選箭樓或補給點，兩處都拿下並清退敵軍。第 34 關仍由原劇情交代呂布被俘。
- 第 57 關「江上聯盟」派友軍護送主船，主航道預警時可以改走岸邊，航程保留。船到北岸接應點、清退剩餘敵船後過關。
- 第 58 關「赤壁撤軍」各路會預警、起火及恢復安全，火路有友軍時可開路一次。出戰名單第一與第三位武將及所有在場友軍撤回左側才算完成，劇情保留曹軍敗退。
- 第 111 關「興勢守關」依預警守住上、下、中路的三波敵軍，清完敵軍且防線未失守即可過關。第 112 關維持援軍解圍。
- 本機 426 項引擎測試、12 項正常敵波觸控及第十九章在手機／平板的 2 項流程回歸通過，另以正常敵波核對第 141～142 關與主篇結局。共用快取版 `historical-battles-1`，觸控指令 `npx playwright test --config=playwright.hero-historical-battles.config.js`。

## 2026-11-26 四項戰鬥玩法與個人成績複查

- 已發布 `ae0507b`。在正式站的 320px、390px 手機 Chromium 和 820px 平板 WebKit，各用正常敵波通過第 45 關兩種據點順序、第 87 關預警到燃燒、開路一次與撤離、第 124 關上／下／中三波及暫停恢復。共 12 項觸控測試通過，並核對舊存檔的關卡、軍資、兵器、道具，以及重整後個人最佳。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=ae0507b) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=ae0507b) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45748836076)
- 第 45 關把城外據點標籤移到各路上方，避免窄螢幕任務卡遮住補給點。重玩測試依序建立紀錄、以較快成績更新、以較慢成績保留最佳，重玩仍為零軍資。
- 本機 425 項引擎測試及 12 項觸控測試通過，另核對平手、不改善和較高剩餘防線。正式站兩份遊戲資源與提交內容一致。樣式版本 `battle-variety-2`，複查指令 `npx playwright test --config=playwright.hero-battle-variety.config.js`。

## 2026-11-26 攻城、火路撤離、分波守關與個人成績

- 已發布 `1853d4d`。正式站手機 Chromium、平板 WebKit 用正常敵波與起始軍糧通過第 45、87、124 關，核對據點兩種順序、火路開路和撤離、三波來路及重整保留紀錄。另通過第 141～142 關主篇回顧、第 165 關實際受損後修補與重玩零軍資，核對 54 份變更資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=1853d4d) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=1853d4d) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45743796760)
- 本機通過 425 項引擎測試、9 項正常敵波觸控通關及 9 項觸控版面檢查，涵蓋 320px、390px 手機 Chromium 與 820px 平板 WebKit。另通過第十五、二十一章 4 項整章觸控回歸，涵蓋暫停、營地、舊檔以及存檔失敗後重試。
- 第 45 關先選攻箭樓或補給點。拿下箭樓會停止射擊，拿下補給點會加快軍糧補充。兩處都拿下並清退敵軍可過關。
- 第 87 關的戰場各路顯示「安全／快起火／燃燒中」。火路仍有友軍時，每場可開路一次，撤離時顯示還有幾隊在場。
- 第 124 關依序從上、下、中路來敵。戰前與戰場顯示來路預警，守住防線並擊退三波可過關。
- 每關勝利結算顯示本次與個人最佳。一般關卡記通關時間，第 87 關記損失隊數，第 124 關記剩餘防線，第 165 關記城門耐久。舊存檔下次完成關卡時會建立新紀錄。首勝軍資及重玩獎勵規則沿用。劇情、營地、行軍圖及第 142 關主篇結局沿用。
- 快取版 `battle-variety-1`。觸控驗證指令 `npx playwright test --config=playwright.hero-battle-variety.config.js`。

## 2026-11-26 第 141 關水戰與第 165 關守城戰

- 已發布 `eda99ca`。正式站手機 Chromium 和平板 WebKit 以正常敵波及起始軍糧通過第 141、142、165 關。核對換航道保留進度、主篇回顧、城門受損與修補、第 165 關重玩及舊存檔。另核對四種尺寸操作、155 張圖鑑頭像及 51 份變更資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=eda99ca) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=eda99ca) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45741335229)

- 第 141 關「西陵順流」改為護送主船。必須有友軍護航，主航道較快、有封航預警，岸邊較慢但不受封航影響。換航道保留進度，主船抵達並清退剩餘敵軍後過關。第 165 關「兩王攻洛」顯示下一波來路，普通敵軍突破扣城門 25，重兵扣 35。城門從 100 起，每場可修 2 次，每次最多補 30。城門失守即敗戰，守住並清退全部敵軍即過關。
- 本機通過 421 項引擎測試與西晉一統、洛陽風雲的 9 項觸控回歸。手機 Chromium 和平板 WebKit 另以正常敵波與軍糧通過兩關，驗證換航道、第 141→142 關至主篇回顧、城門實際受損後修補、舊存檔與第 165 關重玩零軍資。四種尺寸檢視航道、預警、修補和觸控版面。受控測試另核對封航、暫停、修補用完與城門失守。
- 劇情、行軍圖、營地對話、關卡編號和正式存檔格式沿用。第 142 關仍是主篇結局，兩關仍可選三至五路。航程、耐久與修補次數只屬當場戰鬥。快取版 `river-gate-1`。回歸設定 `playwright.hero-twenty-four.config.js` 和 `playwright.hero-twenty-eight.config.js`。

## 2026-11-26 《八王之亂外傳：長安西行》流程複查

- 已發布 `530e2c4`。正式站手機 Chromium、平板 WebKit 各完成第 166～172 關及末關重玩。另用原始引擎核對第 141～142 關首勝、五幕回顧與舊存檔回看，核對第 166、171 關舊檔、四種尺寸的六關行軍圖、155 張圖鑑頭像及 49 份變更資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=530e2c4) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=530e2c4) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45739356018)

- 第 168 關「鄴城傳詔」的戰前信封、無障礙路線名稱及戰場地圖統一標示「傳詔使者／傳詔目的地」。第 155、162 關的檄文仍標示「傳檄」。補測第 170、171 關尾聲逐頁讀完後接到下一關，核對第 172 關惠帝被帶往長安及尾聲回主選單。
- 本機通過 419 項引擎測試、320px／390px 手機 Chromium 與 820px 平板 WebKit 的整章觸控 3 項，以及主篇結局、洛陽風雲和圖鑑回歸 12 項。整章使用隔離存檔、正常敵波和起始軍糧，加快測試時鐘。另以四種尺寸核對六關的戰前及戰場地圖。
- 第 142 關仍是主篇結局。完成第 166 關後可從主選單自選外傳，舊存檔可續玩。營地、過關存檔重試及第 172 關重玩零軍資均通過。快取版 `changan-bonus-2`，測試設定 `playwright.hero-twenty-nine.config.js`。

## 2026-11-26 《八王之亂外傳：長安西行》

- 已發布 `d74052d`。正式站手機 Chromium、平板 WebKit 各用正常敵波和起始軍糧完成第 166～172 關及末關重玩；另核對第 166、171 關存檔續玩、第 141～142 關首勝與主篇回顧，四種尺寸的六關戰前、戰場行軍圖，全部 155 張圖鑑頭像及 57 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=d74052d) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=d74052d) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45735831850)

- 新增第 167～172 關「洛陽清點、鄴城傳詔、河橋護駕、蕩陰撤離、鄴城返洛、長安西行」，依 304 年史事推進。保留新版行軍圖、歷史小檔案和各關營地。第 166 關尾聲回主選單，玩家可自選新外傳，既有第 166 關存檔也能直接進入。第 142 關仍是主篇結局。 [長安西行規格](hero-history-chapter-twenty-nine.md)
- 新增羊獻容、司馬覃、嵇紹、石超及幽州王浚的萌將頭像，圖鑑共 155 人。幽州王浚字彭祖，與伐吳的王濬（士治）有獨立的頭像和登場索引。搜尋「王浚」可看見兩張卡。
- 本機通過 419 項引擎測試、14 項主篇與前兩個番外和圖鑑回歸，以及 4 項本機跳關工具測試。在 320px、390px 手機 Chromium 及 820px 平板 WebKit 通過整章觸控，從第 165 關舊檔開始正常完成第 166～172 關及末關重玩。使用正式引擎的原始資源和敵波，加快測試時鐘。涵蓋第 166 關尾聲、自選外傳、新版行軍圖、三處整備、使者改路、兩關運糧、蕩陰撤離、尾聲完整文字、存檔失敗重試、營地購買、重整和重玩零軍資。測試設定 `playwright.hero-twenty-nine.config.js`。
- 第 170 關完成代表接應隊撤回，史實仍是蕩陰戰敗、嵇紹遇害、惠帝被帶到鄴城。第 171 關是車駕從鄴回洛，第 172 關才是張方迫使惠帝前往長安。新存檔上限 172，快取版 `changan-bonus-1`。

## 2026-11-25 《八王之亂外傳：洛陽風雲》流程複查

- 已發布 `12a8c09`。正式站手機 Chromium、平板 WebKit 各完成第 160～166 關整章及第 166 關重玩，另以原始引擎完成第 141～142 關、第 163、165、166 關，核對主篇結局回看與第 160、165 關舊檔續玩、四種尺寸的戰前及戰場行軍圖、150 張圖鑑頭像及 5 份變更資源。行軍圖第一次等待章節載入逾時，補上就緒等待後，四種尺寸均通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=12a8c09) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=12a8c09) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45583128552)

- 第 165 關「兩王攻洛」的戰前標題及戰場行軍路線摘要都明列「鄴城 → 洛陽」與「長安 → 洛陽」，與雙路行軍圖一致。第 160、166 關尾聲末頁標示「回主選單」，第 142 關末頁標示「觀看全篇回顧」，對應按鈕實際目的地。
- 本機通過 417 項引擎測試、320px／390px 手機 Chromium 與 820px 平板 WebKit 的整章觸控測試 3 項，以及第 142 關主篇結局、《西晉後日談》和圖鑑回歸 12 項，另通過 6 項劇情翻頁回歸。翻頁測試在按鈕按壓動畫結束後檢查定位。整章使用隔離存檔和受控敵波，逐頁讀完第 160、166 關尾聲，檢查第 162 關信封動畫、使者換路和暫停、第 165 關雙路及守備、第 166 關等待撤離與存檔重試、營地購買、重整和重玩零軍資。快取版 `luoyang-bonus-2`，測試設定 `playwright.hero-twenty-eight.config.js`。
- 第 142 關仍是主篇結局。第 160 關尾聲回主選單，從選單自行進入第 161～166 關外傳。第 166 關結算和尾聲分別呈現遊戲中的撤隊及司馬乂被送到金墉城後遇害。

## 2026-11-25 《八王之亂外傳：洛陽風雲》

- 已發布 `00f1d91`。正式站手機 Chromium、平板 WebKit 各完成第 160～166 關及末關重玩，第 163、165、166 關另用正常敵波通關。原始模組以第 160、165 關存檔續玩，四種畫面尺寸核對六關的戰前及戰場行軍圖，兩種裝置各解碼 150 張頭像，另比對 58 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=00f1d91) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=00f1d91) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45577743789)

- 新增第 161～166 關「齊府勸諫、河間傳檄、宮城三日、長沙輔政、兩王攻洛、洛陽圍城」。從司馬冏掌權接到敗亡、司馬乂掌政與兩王攻洛，末關交代司馬乂被送到金墉城、後遭張方部下帶走並遇害。保留營地及新版行軍圖，兩王攻洛分別標示鄴城與長安兩路。 [洛陽風雲規格](hero-history-chapter-twenty-eight.md)
- 新增司馬乂、鄭方、李含、陸機、張方、司馬越與董艾七張表情各異的萌將頭像，圖鑑共 150 人。
- 本機通過 417 項引擎測試、320px、390px 手機 Chromium 及 820px 平板 WebKit 整章觸控 3 項，以及主篇結局、西晉後日談及圖鑑回歸 12 項。整章用模擬裝置、隔離存檔和受控敵波，第 163、165、166 關另以正常敵波及起始軍糧通關。涵蓋第 160 關首勝後回主選單、可選外傳、換路、整備、守備、撤離、末關保存重試、重整和重玩零軍資。快取版 `luoyang-bonus-1`，測試設定 `playwright.hero-twenty-eight.config.js`。
- 第 142 關維持主篇結局。第 143～160 關為《西晉後日談》，完成後在主選單另選《洛陽風雲》。第 160 關的舊存檔可直接進新外傳。第 166 關有自己的尾聲，原本的存檔、軍資、首勝與重玩規則沿用。

## 2026-11-25 主篇結局與番外流程複查

- 已發布 `5602527`。正式站手機 Chromium、平板 WebKit 各通過主篇結局與舊存檔流程；用原始引擎走完第 141 關首勝接第 142 關，核對通關畫面、自選番外、營地回看後回到原戰局、重玩與重整。兩種裝置各解碼 143 張圖鑑頭像，比對 46 份發布資源。 一輪手機測試初次等待戰場圖像逾時，讓測試明確等待戰場開啟後，手機和平板均在無重試下通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5602527) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=5602527) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45574807041)

- 修正回看通關畫面後造訪第 142 關營地的返回流程。由通關畫面進營地時，按「回通關畫面」直接返回，保留暫停中的番外戰鬥、選將與已部署部隊。由第 142 關結算進營地時，仍經過主篇尾聲與五幕回顧。
- 本機通過 414 項引擎測試、320px／390px 手機 Chromium 及 820px 平板 WebKit 的主篇整章與舊存檔測試 6 項，另有番外第 25～27 章與圖鑑回歸 12 項。涵蓋第 141→142 關、五幕回顧、可選番外、戰鬥暫停後回看結局、從營地返回、暫停戰局續玩、圖鑑、營地購買與重玩保存。另用原始引擎完成第 141、142 關首勝。快取版 `main-finale-2`，整章設定 `playwright.hero-twenty-four.config.js`。
- 第 142 關為主篇終點，番外從第 143 關起由玩家自行進入。戰局可在同一頁面暫停、回看與繼續。跨頁重整沿用原本以通關進度、軍資及整備為主的存檔。

## 2026-11-25 主篇結局與西晉後日談

- 已發布 `16a2f4a`。正式站手機 Chromium 與平板 WebKit 均通過第 136～142 關、全篇回顧、番外入口、重玩和第 148、160 關的舊存檔測試。另以原始引擎在兩種裝置上完成第 142 關整備並進入正式結局。兩種裝置各核對 143 張圖鑑頭像，比對 49 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=16a2f4a) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=16a2f4a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45572629355)

- 第 142 關改名「孫皓受降」，成為主篇正式終點。從結算進營地、閱讀戰後劇情後，觀看五幕萌將回顧與「英雄演義・全篇通關」。主選單可重看，通關畫面可回第 142 關營地、選關重玩、開啟人物圖鑑或選擇番外。第 143～160 關收錄於「西晉後日談」，番外接續原存檔進度。
- 本機通過 414 項引擎測試、320px／390px 手機 Chromium 及 820px 平板 WebKit 的第 24 章與舊存檔測試共 6 項，另有番外第 25、27 章與圖鑑回歸 10 項。正式引擎未替換的觸控測試自第 141 關存檔完成三處整備、軍資結算、完整回顧和番外選擇。整章測試另涵蓋存檔失敗後重試、重整、重玩以及舊的第 148、160 關存檔。快取版 `main-finale-1`，驗證設定 `playwright.hero-twenty-four.config.js`。
- 存檔上限仍是 160，主篇完成由舊存檔的 completed ≥ 142 判定，觀看回顧本身不寫存檔。既有已通關玩家可直接回看主篇結局。未來的八王之亂等內容採番外形式，主篇通關點固定在第 142 關。

## 2026-11-25 第二十七章完整流程複查

- 已發布 `68535a1`。正式站手機 Chromium、平板 WebKit 各完成第 154～160 關及末關重玩，第 156～158 關另用正常敵波通關。以原始模組從第 154、159 關續玩，四種畫面尺寸核對六關戰前與戰場地圖，兩種裝置各解碼 143 張頭像，並比對 47 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=68535a1) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=68535a1) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45569941150)

- 第 155 關的戰前與戰場行軍圖以信封標示傳檄使者，分別標出許昌發信、鄴城收信。司馬冏、司馬穎的頭像在圖例中呈現各自角色。第 156、158 關的戰前提示明列守備 24 秒及等敵軍全數出場後清退兩項過關條件。 [第二十七章規格](hero-history-chapter-twenty-seven.md)
- 本機通過 414 項引擎測試、320px、390px 手機 Chromium 與 820px 平板 WebKit 的整章觸控 3 項，以及前章和圖鑑回歸 8 項。從第 153 關存檔驗證第 154 關首勝及跨章解鎖，另測使者換路、兩關最後一波、黃橋全員撤離與暫停、惠帝回宮、三處整備、營地對話和購買、末關保存失敗重試、重整和重玩。整章用模擬裝置、隔離存檔及受控敵波，第 156～158 關另以正常敵波與起始軍糧通關。快取版 `chapter-twenty-seven-2`，測試設定 `playwright.hero-twenty-seven.config.js`。
- 後續章節可從齊王掌管朝政後的政局發展銜接。第 157 關的完成條件是保住至少一隊、讓所有在場友軍撤回左側。

## 2026-11-25 第二十七章「諸王討趙」

- 已發布 `e54784b`。正式站手機 Chromium、平板 WebKit 各完成第 154～160 關及末關重玩。第 156～158 關另以正常敵波通關，原始模組自第 154、159 關存檔續玩。四種畫面尺寸核對六關的戰前與戰場行軍圖，兩種裝置各解碼 143 張頭像，另比對 55 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e54784b) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=e54784b) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45568252749)

- 新增第 155～160 關「許昌傳檄、潁陰守營、黃橋收兵、湨水反擊、惠帝復位、齊王輔政」。沿 301 年史實，保留司馬顒先助趙後轉向、黃橋前鋒失利及湨水反擊、司馬衷復位與司馬倫結局，最後交代司馬冏任大司馬、司馬穎返鄴。沿用新版行軍圖、營地與西晉篇兵器存檔。 [第二十七章規格](hero-history-chapter-twenty-seven.md)
- 新增司馬冏、司馬穎、司馬顒、盧志、王輿、張泓和孫會七張表情各異的萌將頭像，圖鑑共 143 人。
- 本機通過 414 項引擎測試、320px 和 390px 手機 Chromium、820px 平板 WebKit 的整章觸控 3 項，以及前章與圖鑑回歸 8 項。涵蓋第 154 關首勝解鎖、使者換路、兩關守備、黃橋撤離、惠帝復位、入洛整備、營地購買、末關存檔失敗重試、重整與重玩零軍資。整章使用模擬裝置、隔離存檔與受控敵波，第 156～158 關另用正常敵波與起始軍糧通關。快取版 `chapter-twenty-seven-1`，測試設定 `playwright.hero-twenty-seven.config.js`。
- 接續章節請從齊王主政後的政局發展開始。第 155 關路線以使者行程示意。第 156、158 關守備 24 秒後還須清退敵兵。第 157 關達到撤離時機後，須讓所有存活友軍回到左側。

## 2026-11-25 第二十六章完整流程複查

- 已發布 `5c442d9`。正式站手機 Chromium、平板 WebKit 各完成第 148～154 關及重玩。第 148、152、153 關另以正常敵波通關，確認第 148 關首勝軍資與跨章解鎖，原始模組從第 148、153 關進度續玩。四種畫面尺寸核對六關的戰前與戰場行軍圖，兩種裝置各解碼 136 張頭像，另比對 46 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5c442d9) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=5c442d9) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45559879755)

- 第 150、151、154 關在戰前和戰場行軍圖上改用「被廢太子」「赴許昌幽居」「被迫遷居」，讓頭像與劇情身分一致。暫停撤離時，任務欄與任務面板會顯示「已暫停，保留進度」，並保留尚未回到左側的友軍人數。 [第二十六章規格](hero-history-chapter-twenty-six.md)
- 本機通過 411 項引擎測試、320px 與 390px 手機 Chromium、820px 平板 WebKit 整章觸控 3 項，以及前章和圖鑑回歸 8 項。涵蓋 148→149 首勝解鎖、東宮使者暫停後換路、三批糧車與缺路補位、守備滿 24 秒後等最後一波並清退、全員撤回、營地對話與購買、末關儲存失敗重試、重整與重玩零軍資。整章採模擬裝置、隔離存檔和受控敵波，第 148、152、153 關另以正常敵波操作。快取版 `chapter-twenty-six-2`，整章設定 `playwright.hero-twenty-six.config.js`。
- 續開新章前請以第 154 關結算與營地尾聲為銜接點。第 152 關等最後一波清退才過關，第 153 關可在仍有追兵時撤離，須至少留一隊友軍並讓所有存活友軍撤回。

## 2026-11-25 第二十六章「東宮風雲」

- 已發布 `f6fe49c`。正式站手機 Chromium 和平板 WebKit 各走完第 148～154 關與末關重玩。兩種裝置另跑第 152、153 關正常敵波，並以原始模組從第 148、153 關進度續玩，各驗證 136 張圖鑑頭像。四種畫面尺寸核對六關戰前及戰場路線，另比對 54 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f6fe49c) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=f6fe49c) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45557632895)

- 新增第 149～154 關「賈后掌權、東宮廢立、許昌幽居、賈后被廢、淮南王起兵、趙王篡位」。沿 291～301 年史實，分開交代司馬遹被廢與許昌結局，保留司馬允敗亡、司馬倫篡位及惠帝遷往金墉城。六關沿用新版行軍圖、營地、兵器強化和首勝規則。 [第二十六章規格](hero-history-chapter-twenty-six.md)
- 新增張華、裴頠、司馬遹、司馬倫、孫秀和司馬允六張表情各異的萌將頭像，圖鑑共 136 人。補上司馬衷、賈南風及司馬瑋的登場關卡。
- 本機 411 項引擎測試，320px 與 390px 手機 Chromium、820px 平板 WebKit 整章觸控 3 項，前章和圖鑑回歸 8 項。涵蓋 148→149、東宮傳令、許昌運糧、護送守備、淮南王撤離、末關重整、儲存失敗重試及零重複獎勵。整章觸控採模擬裝置、隔離存檔與受控敵波，第 152、153 關另以正常敵波通關。快取版 `chapter-twenty-six-1`，整章設定 `playwright.hero-twenty-six.config.js`。

## 2026-11-25 第二十五章完整流程複查

- 已發布 `ec49e98`。正式站手機 Chromium、平板 WebKit 都走完第 142～148 關及重玩。第 146、148 關另以正常敵波通關，原始模組從第 142、147 關進度續玩。以四種畫面尺寸核對六關行軍圖，兩種裝置各解碼 130 張頭像，另比對 45 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=ec49e98) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=ec49e98) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45555920298)

- 修正歷史運糧、接應使者的暫停提示。任務欄和任務面板會顯示「已暫停，保留進度」，並保留已送糧批次、備車百分比、使者路線及進度。運糧備妥時，暫停也會保留原按鈕文字。 [第二十五章規格](hero-history-chapter-twenty-five.md)
- 本機 408 項引擎測試、320px 與 390px 手機 Chromium、820px 平板 WebKit 整章觸控 3 項，前章與圖鑑回歸 8 項。涵蓋第 142 關結算接第 143 關、三批糧車、兩關整備中途暫停、即位使者換路、楊駿之變守備達標後仍須清退敵軍、洛陽撤離、末關儲存重試與重玩。第 143 關營地實際強化黃蓋，切到晉軍後各軍升級獨立，重整後回玩第 143 關仍裝備新兵器。整章採模擬裝置、隔離存檔與受控敵波，第 146、148 關另用正常敵波通關。快取版 `chapter-twenty-five-2`，整章設定 `playwright.hero-twenty-five.config.js`。

## 2026-11-25 第二十五章「太康之後」

- 已發布 `f529363`。正式站手機 Chromium、平板 WebKit 各走完第 142～148 關和末關重玩。兩種裝置另以正常敵波完成第 146、148 關，並從第 142、147 關的存檔直接續玩，各解碼圖鑑 130 張頭像。四種畫面尺寸檢查六關路線，共比對 53 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f529363) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=f529363) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45552988365)

- 新增第 143～148 關「孫皓入洛、太康裁兵、惠帝即位、楊駿之變、汝南王入朝、洛陽再變」。承接石頭城受降，沿 280～291 年史實，保留孫皓受封歸命侯、州郡裁兵、惠帝即位、楊駿被殺及兩位輔政大臣遇害的結局。洛陽城內撤離路線和任務為改編。沿用新版行軍圖、分軍強化、營地與首勝規則。 [第二十五章規格](hero-history-chapter-twenty-five.md)
- 新增司馬衷、楊駿、賈南風、司馬亮、司馬瑋五張萌將頭像，圖鑑共 130 人，並補上孫皓、司馬炎與衛瓘的新登場關卡。
- 本機 408 項引擎測試，320px 與 390px 手機 Chromium、820px 平板 WebKit 整章觸控 3 項，前章與圖鑑回歸 8 項。四種畫面尺寸檢查六關戰前與戰場地圖，整章涵蓋 142→143、入洛運糧、換軍與兵器、裁兵整備、即位傳令、洛陽守備和撤離、輔政交接、末關存檔失敗重試和重玩。整章觸控使用模擬裝置及受控敵波，兩場洛陽政變另以正常敵波通關。快取版 `chapter-twenty-five-1`。整章測試設定為 `playwright.hero-twenty-five.config.js`。

## 2026-11-25 第二十四章完整流程複查

- 已發布 `476ae71`。正式站手機 Chromium 和平板 WebKit 各通過第 136～142 關、末關重玩，以及第 138、141 關的正常敵波觸控測試。以原始模組確認從第 136、141 關續玩，兩種裝置各解碼 125 張頭像。四種畫面尺寸核對六關戰前及戰場行軍圖，另比對 45 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=476ae71) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=476ae71) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45544802688)

- 兩場西陵的波次改顯示「晉軍援兵」和「吳軍沿江守兵」，敵軍出齊後也沿用當關名稱。無主將關卡在失敗結算時會直接提示本關任務，第 138 關已用手機和平板核對。 [第二十四章規格](hero-history-chapter-twenty-four.md)
- 405 項引擎測試、320px 與 390px 手機 Chromium、820px 平板 WebKit 整章觸控 3 項，前章與圖鑑回歸 8 項。檢查 136→137、襄陽三處整備、兩場西陵完成條件、益州三批軍糧、石頭城交接、營地及末關儲存重試。實際為晉方曹操和吳方黃蓋各買兵器一次，確認換軍、重整與重玩各自保留。第 138 關派友軍離開下路時暫停守備計時。兩場西陵即使任務完成，仍須等最後一名敵軍入場並清退才結算。整章觸控使用模擬裝置、隔離存檔和受控敵波，兩場西陵另以正常敵波驗證。快取版 `chapter-twenty-four-2`，整章設定 `playwright.hero-twenty-four.config.js`。

## 2026-11-25 第二十四章「西晉一統」

- 已發布 `9b434e6`。正式站手機 Chromium 和平板 WebKit 都通過第 136～142 關、末關重玩，以及兩場西陵的正常敵波觸控測試。以原始模組確認從第 136、141 關續玩，兩種裝置各解碼 125 張頭像。四種畫面尺寸核對六關戰前及戰場行軍圖，另比對 54 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=9b434e6) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=9b434e6) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45543466293)

- 新增第 137～142 關「襄陽屯田、西陵守圍、襄陽交印、益州備舟、西陵順流、石頭城受降」。沿 269～280 年的史實，分清 272 年東吳守住西陵與 280 年晉軍攻下西陵，最後孫皓在建業石頭城投降。保留新版行軍圖、歷史時間軸、分軍強化、營地與首勝存檔。 [第二十四章規格](hero-history-chapter-twenty-four.md)
- 新增羊祜、陸抗、步闡、杜預、王濬、孫皓六張表情各異的萌將頭像，圖鑑共 125 人。
- 本機 405 項引擎測試，320px 與 390px 手機 Chromium、820px 平板 WebKit 整章觸控 3 項，前章與圖鑑回歸 8 項，四種畫面尺寸含手機橫向核對六關行軍圖。測試涵蓋 136→137、換軍與兵器、兩場西陵的不同完成條件、備舟補給、受降交接、營地、末關儲存失敗重試、重整及重玩。觸控整章使用模擬裝置、隔離存檔和受控敵波，兩場西陵另用引擎跑三組正常敵波。快取版 `chapter-twenty-four-1`，整章測試設定 `playwright.hero-twenty-four.config.js`。

## 2026-11-25 第二十三章完整流程複查

- 已發布 `21c7b70`。正式站手機 Chromium 和平板 WebKit 都通過整章觸控、末關重玩，以及原始模組第 134 關正常敵波撤離。第 130、135 關存檔可續玩，四種尺寸核對六關戰前與戰場行軍圖，兩種裝置各解碼 119 張頭像，並比對 46 份已發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=21c7b70) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=21c7b70) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45542002129)

- 修正第 131～136 關的行軍圖人物卡、營旗與出征提示。鍾會受降、鄧艾被收押、胡烈被扣等角色的圖卡與地圖標記使用同一個身分，第 133 關點將畫面提示接應三隊使者。營旗配合當關視角，第 136 關結算後掛「晉」。 [第二十三章規格](hero-history-chapter-twenty-three.md)
- 本機 402 項引擎測試、320px 和 390px 手機 Chromium 與 820px 平板 WebKit 三項整章觸控測試，以及前章和圖鑑回歸 8 項。涵蓋第 130 關結算接第 131 關、涪城與成都使者、鄧艾收押和洛陽交接整備、成都撤離、遷洛三批糧車、營地對話和第 136 關儲存失敗重試。另在營地模擬藥包購買儲存失敗，軍資和道具先還原，重試後重整與重玩的資料一致。完整觸控測試使用模擬裝置、隔離存檔與受控敵波；第 134 關另用原始模組正常出兵完成撤離。快取版 `chapter-twenty-three-2`。

## 2026-11-25 第二十三章「成都餘波」

- 已發布 `314fa4a`。正式站手機 Chromium 與平板 WebKit 各通過第 130～136 關和末關重玩；用原始模組確認從第 130、135 關續玩，兩種裝置各解碼 119 張頭像。四種畫面尺寸核對六關戰前及戰場行軍圖的位置、箭頭和暫停恢復，另比對 53 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=314fa4a) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=314fa4a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45540539122)

- 新增第 131～136 關「涪城繳兵、鄧艾被徵、成都閉署、成都亂起、安樂公入洛、洛陽建晉」。保留姜維向鍾會投降、鍾會與姜維死於兵變、劉禪遷洛和東吳仍在的史實。新版行軍圖含原地交接和受禪的專用地點標籤。營地、歷史時間軸和 136 關存檔上限同步接入。 [第二十三章規格](hero-history-chapter-twenty-three.md)
- 新增衛瓘、胡烈、郤正、司馬炎四張表情各異的萌將頭像，人物圖鑑共 119 人。
- 402 項引擎測試，320px 與 390px 手機 Chromium、820px 平板 WebKit 全章觸控 3 項，以及前章與圖鑑回歸 8 項。涵蓋 130→131、接應使者、兩處整備、成都撤離、遷洛運糧、營地、儲存失敗重試、重整及末關重玩。觸控測試使用模擬裝置和隔離存檔，完整旅程採受控敵波，並另以三組種子驗證第 134 關的正常敵波。快取版 `chapter-twenty-three-1`，整章測試設定為 `playwright.hero-twenty-three.config.js`。

## 2026-11-25 第二十二章完整流程複查

- 已發布 `70e560a`。正式站手機 Chromium 和平板 WebKit 各走完第 124～130 關及末關重玩。第 124、129 關的存檔以原始模組成功續玩，兩種裝置各解碼圖鑑中的 115 張萌將頭像。四種尺寸核對戰前及戰場六幅行軍圖的地名、箭頭、頭像和暫停恢復，並比對 45 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=70e560a) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=70e560a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45538625847)

- 修正所有選將畫面的任務提示。第 125 關提醒各路照應、備車後送出三批軍糧，第 126 關列出關門、道路、糧冊及對應路線。撤軍關才顯示撤離規則。快取版為 `chapter-twenty-two-2`。 [第二十二章規格](hero-history-chapter-twenty-two.md)
- 本機 399 項引擎測試通過，另用三組隨機種子各跑完第 127、128 關的正常敵波，以及驗證第 125、126 關的五路規則。320px、390px 手機 Chromium 和 820px 平板 WebKit 各走完 124→125～130。涵蓋運糧、交接暫停、涪縣使者、綿竹撤離、議降與受降、魏蜀營地各買一件兵器、過關儲存失敗重試、重整與零重複獎勵。四種畫面尺寸含手機橫向另行驗證戰前和戰場行軍圖。
- 完整觸控測試使用模擬裝置、隔離存檔與受控敵波。原始模組的續玩與正常敵波另行驗證。重跑整章用 `npx playwright test --config=playwright.hero-twenty-two.config.js`。

## 2026-11-25 第二十二章「成都受降」

- 已發布 `bd8aad7`。正式站手機 Chromium 與平板 WebKit 各走完第 124～130 關和末關重玩。用原始模組確認第 124、129 關存檔可直接續玩，兩種裝置各解碼 115 張頭像。另用四種尺寸含手機橫向逐關核對戰前與戰場圖，並核對 52 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=bd8aad7) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=bd8aad7) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45537408923)

- 新增第 125～130 關「陰平越險、江由開城、涪縣急報、綿竹撤兵、成都議降、成都受降」。延續 263 年史實，保留綿竹失守與劉禪投降。前兩關切到魏軍視角，第 127 關切回蜀軍，沿用獨立強化、營地及新版行軍圖。成都朝議顯示單一議事地，城北受降標示鄧艾；運補及交接關無敵波。 [第二十二章規格](hero-history-chapter-twenty-two.md)
- 新增諸葛瞻、黃崇、諸葛尚、譙周四張神情各異的萌將頭像，人物圖鑑共 115 人。
- 399 項引擎測試，320px 與 390px 手機 Chromium 及 820px 平板 WebKit 完整觸控 3 項，前章與圖鑑回歸 8 項。涵蓋第 124 關接第 125 關、魏蜀強化、備車、江由交接、涪縣使者、綿竹撤離、成都議降及受降，並驗證營地、過關保存重試、重整及末關重玩。觸控用模擬裝置、隔離存檔與受控敵波，引擎另驗證正常敵波和非交戰任務。快取版 `chapter-twenty-two-1`，回歸設定為 `playwright.hero-twenty-two.config.js`。

## 2026-11-25 第二十一章完整流程複查

- 已發布 `a0e2042`。正式站手機 Chromium 與平板 WebKit 各完成第 118～124 關和末關重玩。用原始模組確認第 118、123 關存檔可直接續玩，兩種裝置各解碼 111 張頭像。另用四種尺寸含手機橫向逐關驗證戰前與戰場地圖的可讀性及暫停恢復，核對 46 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=a0e2042) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=a0e2042) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45535188585)

- 修正侯和等較接近南北向的行軍路段會讓頭像遮住方向箭頭的問題。把金色箭頭放到路線旁，以短虛線連接。戰前行軍頭像改走微弧線，避開路線上的金色箭頭。
- 396 項引擎測試，320px、390px 手機 Chromium 與 820px 平板 WebKit 完整觸控流程皆通過。覆蓋第 118 關結算接續第 119 關、段谷與沓中撤離、芒水守營、侯和運糧、漢壽會師、劍閣補位守關、四位萌將的圖鑑與營地、末關保存重試、重整和重玩。戰前與戰場地圖逐關核對，每條動畫路徑取樣 41 個位置檢查頭像和箭頭間距。全章觸控使用模擬裝置、隔離存檔和受控敵波，引擎另測正常敵波。資源版本 `chapter-twenty-one-4`、`jiange-map-3`。

## 2026-11-25 第二十一章行軍圖加強對比

- 已發布 `8e86ddf`。第 119～124 關的戰前與戰場行軍圖改用較粗的深綠路線、大金色方向箭頭和高對比地名牌。起點用深綠，終點用朱紅。南北向路段把牌面分到兩側，地形線退到背景。資源版本為 `chapter-twenty-one-3`、`jiange-map-2`。
- 396 項引擎測試通過。320×568、390×844、667×375 的 Chromium 與 820×1180 的 WebKit 模擬觸控都逐關打開六張戰前與戰場圖，核對地名、頭像與邊界。正式站用 320×568、390×844、667×375 的手機 Chromium 與 820×1180 的平板 WebKit 模擬觸控，逐關驗證第 119～124 關的戰前與戰場地圖，每種尺寸 12 張。地名在牌面內，牌面與頭像無重疊或裁切，方向箭頭與新版配色正確。開啟戰場地圖時暫停，關閉後可恢復戰鬥。核對 46 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=8e86ddf) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=8e86ddf) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45533730969)

## 2026-11-25 第二十一章「劍閣守關」

- 已發布 `008caab`。正式站手機 Chromium 與平板 WebKit 各完成第 118～124 關和末關重玩。用原始模組確認第 118、123 關存檔可直接續玩，兩種裝置各解碼 111 張圖鑑頭像，並核對 53 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=008caab) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=008caab) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45528824304)

- 新增第 119～124 關「段谷撤兵、芒水相持、侯和退屯、沓中脫身、漢壽會師、劍閣守關」。接續狄道撤軍及 256～263 年史實。保留段谷與侯和失利，魏軍在劍閣受阻與鄧艾另走陰平。沿用歷史小檔案、營地與蜀漢三路養成。六關地圖放大路線並標示起點、終點、北方與方向箭頭，對手頭像另放圖下方。 [第二十一章規格](hero-history-chapter-twenty-one.md)
- 新增鄧艾、鍾會、廖化、張翼四張各有神情的萌將頭像，圖鑑共 111 人。可用士載、士季、元儉、伯恭搜尋，並修正「張翼德」被列作張翼登場的問題。
- 本機 396 項引擎測試，320px、390px 手機 Chromium 與 820px 平板 WebKit 的 3 項完整觸控流程，前章與圖鑑回歸 8 項。確認手機和平板地圖地名、頭像和路線可辨讀。覆蓋第 118 關接第 119 關、段谷和沓中撤離、侯和運糧、漢壽使者、劍閣缺路暫停計時與補位、首勝和重玩、末關存檔重試與營地購物。觸控使用模擬裝置、隔離存檔及受控敵波，引擎另有正常敵波。快取版 `chapter-twenty-one-2`，回歸設定為 `playwright.hero-twenty-one.config.js`。

## 2026-11-25 第二十章複查

- 已發布 `f40f388`。正式站手機 Chromium 與平板 WebKit 各從第 112 關走完第 118 關和末關重玩。用原始遊戲模組確認第 112、117 關存檔可直接續玩，兩種裝置各解碼 107 張圖鑑頭像，並核對 45 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=f40f388) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=f40f388) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45525286187)

- 修正第 117、118 關的戰前說明，交代接應完成後按「全軍撤離」，所有存活的武將與士兵都須回到左側，且至少有一隊友軍平安撤回。修正第 118 關行軍動畫和戰場地圖的洮西標籤，與狄道、鍾題一起顯示。 [第二十章規格](hero-history-chapter-twenty.md)
- 394 項引擎測試、320px 和 390px 手機 Chromium 與 820px 平板 WebKit 的 3 項完整觸控流程、第十九章與圖鑑回歸 8 項。核對第 112 關接第 113 關、陰平備車暫停及缺路時保留備車進度、補位後送完三批糧、南安和狄道的弓兵撤離與暫停、營地購物、末關重整及重玩。確認空場不能撤離、最後存活的一隊士兵也可完成撤離。檢查四位新人物的表情與所有登場關卡。觸控使用模擬裝置、隔離存檔及受控敵波，引擎另有正常敵波。快取版 `chapter-twenty-2`，回歸設定為 `playwright.hero-twenty.config.js`。

## 2026-11-25 第二十章「姜維北伐」

- 已發布 `4e9593c`。正式站手機 Chromium 與平板 WebKit 各從第 112 關接到第 113 關，完成六關與末關重玩。用原始模組確認第 112、117 關存檔可直接續玩，兩種裝置各解碼 107 張頭像。核對 51 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=4e9593c) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=4e9593c) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45523821553)

- 新增第 113～118 關「涪城新訊、洮西接應、陰平迎將、漢壽新訊、南安糧盡、洮西收兵」。沿 246～255 年史事，從興勢解圍後的政務交接到姜維出兵、南安退軍與狄道解圍。保留行軍圖、歷史小檔案、營地及蜀漢三路選將養成。 [第二十章規格](hero-history-chapter-twenty.md)
- 新增夏侯霸、郭循、陳泰、王經四張各有神情的萌將頭像，圖鑑共 107 人。四位可用仲權、郭脩、玄伯、彥緯搜尋，對應各自的登場關卡。
- 引擎 393 項。320px、390px 手機 Chromium 與 820px 平板 WebKit 完整觸控 3 項，第十九章與人物圖鑑回歸 8 項。覆蓋第 112 關接第 113 關、整備及使者暫停恢復、糧車缺路、南安與狄道撤離、末關保存重試、營地購物、重整和重玩。觸控使用模擬裝置、隔離存檔及受控敵波，引擎另有正常敵波。快取版 `chapter-twenty-1`，回歸設定為 `playwright.hero-twenty.config.js`。

## 2026-11-25 第十九章複查與全圖鑑人物表情

- 已發布 `cfe426f`。正式站手機 Chromium 與平板 WebKit 各完成第 106～112 關和末關重玩，並各解碼 103 張頭像，核對 148 份變更資源。 另用原始遊戲模組確認第 106、111 關存檔可直接續玩。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=cfe426f) · [人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=cfe426f) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45521411607)

- 更新目前圖鑑收錄的 103 位人物頭像。每位保留頭飾、服色和萌將比例，以眉形、視線、嘴型及頭部角度表現性格。圖鑑、劇情、行軍圖、營地和兵卡共用新版頭像。戰場逐格動畫沿用既有畫面。 [表情紀錄](hero-portrait-expressions.md)
- 從第 106 關結算接第 107 關，成都接任暫停並開關地圖後保留整備，涪城糧車缺一路接應時保留備車進度。守關提示顯示缺接應或受阻的路，補位後延續累計。援軍解圍驗證使者改路、暫停恢復和曹爽退兵的結算。第 112 關可重試保存，重整後保留營地購買，重玩不重複發軍資。
- 391 項引擎，本機 320px 與 390px 手機和 820px 平板完整觸控流程 3 項，第十八章與全圖鑑回歸 8 項，較早章節人物圖鑑回歸 10 項、單挑開場回歸 8 項。逐組查看 40px 縮圖，檢查 103 張圖片的透明度與角色對應。引擎包含正常敵波，觸控使用模擬裝置、隔離存檔及受控敵波。快取版 `chapter-nineteen-2`，回歸設定為 `playwright.hero-nineteen.config.js`。

## 2026-11-24 第十九章「興勢守漢中」

- 已發布 `5a6d345`。2026-11-25 正式站以 390px 手機 Chromium 和 820px 平板 WebKit 模擬觸控，各由第 106 關結算接入第 107 關，再走完六關。興勢守關的接應、援軍解圍的使者與曹爽退兵結局、末關存檔失敗重試、營地購物、重整及重玩皆通過。重玩第 112 關不重複發軍資。瀏覽器流程使用隔離存檔與受控敵波。另用原始遊戲模組確認第 106、111 關存檔可直接續玩，核對 50 份發布資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5a6d345) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45517799290)
- 新增第 107～112 關「棧道爭路、成都接任、漢中整軍、涪城轉運、興勢守關、援軍解圍」。沿 234～244 年史事，保留蜀軍撤兵內部爭端、蔣琬與費禕交接及曹爽撤軍結果。 [第十九章規格](hero-history-chapter-nineteen.md)
- 新增魏延、蔣琬、費禕、曹爽的萌將頭像與圖鑑，保留六關行軍圖、史料、營地及蜀漢三路養成。
- 391 項引擎、320px 與 390px 手機和 820px 平板觸控完整流程 3 項、第十八章與圖鑑回歸 8 項通過。觸控用模擬裝置、隔離存檔和受控敵波，引擎另用正常敵波。確認第 106 關過關接第 107 關、交接暫停不掉進度、涪縣糧車缺一路接應時不能發車、末關存檔失敗重試、營地購買及重玩無重複軍資。快取版 `chapter-nineteen-1`，回歸設定為 `playwright.hero-nineteen.config.js`。

## 2026-11-24 第十八章完整流程複查

- 已發布 `39aece7`。正式站手機 Chromium 與平板 WebKit 各完成第 100～106 關及末關重玩。另用未修改遊戲模組的瀏覽器驗證第 100、105 關存檔可直接續玩，核對 44 份變更資源。輔助檢查初次戰場載入逾時，重跑兩種裝置均通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=39aece7) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45371619806)

- 修正渭濱屯田的戰場提示。選擇田畦、水渠或糧棚時，提示、任務面板和完成訊息使用同一份關卡資料。首頁章數與關數改由戰役資料產生，避免擴充後仍顯示舊數字。
- 從第 100 關結算接第 101 關。祁山糧車備妥後，調走一路守軍會暫停發車，補回接應即可延續。木門、五丈原須等在場友軍回到左側才結算。渭濱屯田暫停中打開及關閉行軍圖，仍保留暫停與整備進度。六關頭像、史料、行軍圖與營地複驗通過，包含圖鑑搜尋、末關存檔失敗重試、營地購買、重整與重玩。
- 389 項引擎、本機 320px 和 390px 手機及 820px 平板完整流程 3 項、第十六章與圖鑑的手機和平板回歸 8 項通過。引擎含正常敵波，觸控使用模擬裝置、隔離存檔與受控敵波。快取版 `chapter-eighteen-3`，回歸設定為 `playwright.hero-eighteen.config.js`。

## 2026-11-24 第十八章「五丈原秋風」

- 已發布 `1a830de`。正式站手機 Chromium 與平板 WebKit 各完成第 100～106 關及末關重玩，也以未修改遊戲模組的瀏覽器確認第 100、105 關存檔可直接續玩，核對 48 份變更資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=1a830de) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45369525554)

- 新增第 101～106 關「雨阻漢中、祁山運糧、木門收兵、斜谷再出、渭濱屯田、五丈原歸途」，延續 230～234 年。祁山仍因糧運不繼收兵，張郃在木門戰死，諸葛亮在五丈原病逝後由楊儀帶隊撤回漢中。 [第十八章規格](hero-history-chapter-eighteen.md)
- 新增司馬懿、楊儀兩張萌將頭像與圖鑑，可搜尋仲達、威公。六關都有年份、史料、行軍路線、營地與問答。三路兵卡、兵器、道具及首勝 80 軍資沿用原存檔。
- 389 項引擎、本機 320px 和 390px 手機與 820px 平板完整流程 3 項、第十七章與圖鑑的手機和平板回歸 8 項、線上跳關回歸 4 項。引擎正常敵波驗證六關；觸控使用模擬裝置、隔離存檔及受控敵波。驗證武都陰平接新章、運糧、屯田暫停續作、兩次撤離、末關存檔重試、營地購買、重整與重玩無重複軍資。回歸設定為 `playwright.hero-eighteen.config.js`，快取版 `chapter-eighteen-1`。

## 2026-11-24 第十七章完整流程複查

- 已發布 `55402c0`。正式站手機 Chromium 與平板 WebKit 各完成第 94～100 關及末關重玩。核對 44 份變更資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=55402c0) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45366933541)

- 修正備車後即使有路失守仍可送糧。送出時各路都須有活著的友軍接應，且敵兵未逼近。路線失去接應時保留備車進度，恢復安全即可送出。任務按鈕和實際判定共用條件。
- 第 94 關結算接第 95 關，街亭無友軍時不可結算，陳倉需等待全員回到左側。第 100 關驗證備好糧車後換路、補回接應、送完三批、存檔失敗重試、營地購買藥包，再重整並重玩，軍資不重複領取。六關地圖、萌將頭像、圖鑑與營地複驗通過。
- 387 項引擎、本機 320px 和 390px 手機與 820px 平板完整流程 3 項、第十六章與圖鑑回歸 8 項。觸控測試用模擬裝置、隔離存檔與受控敵波。快取版本 `chapter-seventeen-2`，回歸用 `playwright.hero-seventeen.config.js`。

## 2026-11-24 第十七章「北伐初征」

- 已發布 `8dae1f5`。正式站手機 Chromium、平板 WebKit 各由重玩第 94 關結算接第 95 關，再完成第 100 關。確認街亭與陳倉撤離、末關存檔重試與重整復原，並核對 52 份更新資源。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=8dae1f5) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45365321491)

- 新增第 95～100 關「漢中出師、隴右響應、街亭撤離、箕谷收兵、陳倉糧盡、武都陰平」，延續 227～229 年史實。 [第十七章規格](hero-history-chapter-seventeen.md)
- 街亭和箕谷失利，陳倉未克，武都、陰平取得。街亭及陳倉以至少一隊存活友軍和全員撤回左側為結算條件。新增姜維、馬謖、王平、曹真、郝昭、郭淮六張萌將頭像與圖鑑，保留各關行軍圖、營地與養成。
- 386 項引擎測試通過。模擬觸控以隔離存檔和受控敵波驗證 320px、390px 手機與 820px 平板的完整六關。手機和平板另複驗第 94 關結算接第 95 關及圖鑑。第 100 關存檔失敗後重試，重整仍保留進度、軍資與兵器。引擎另用正常敵波測試。快取版本 `chapter-seventeen-1`，回歸用 `playwright.hero-seventeen.config.js`。

## 2026-11-24 萌將頭像複查

- 已發布 `a055aae`。正式站手機和平板各通過一次圖鑑、地圖和營地複驗。核對 56 份更新資源。第 88 關直接續玩檢查首輪逾時，重跑通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=a055aae) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45358807611)

- 全圖鑑複查 91 張頭像。第十六章六張已先改為萌將風格，這批另重畫 12 張，含第十三章張郃、陳式、黃忠、法正，第十四章龐德、呂蒙、陸遜、關平，第十五章吳班、馮習、黃權、孫桓。保留其他角色已辨識的風格，遊戲資料沿用原設定。 [頭像名單與重畫提示](hero-portrait-style-audit.md)
- 383 項引擎測試與 3 項圖鑑回歸通過。以 Chromium 手機和 WebKit 平板模擬環境各解碼 91 張頭像與所用圖集，確認 18 張新版、圖鑑無橫向溢出，並抽查第 71、74、81、85 關戰前地圖、第 85 關戰場地圖和第 75、81、85、86 關營地。跳關採隔離存檔，確認一般存檔一致。模組快取版 `moe-portraits-1`，18 張新圖用 `moe-1`。

## 2026-11-24 第十六章完整流程複查

- 已發布 `2698b30`。正式站手機 Chromium 與平板 WebKit 各完成一次第 88～94 關及重玩，核對 53 份變更資源。另以未攔截模組的手機環境從第 88 關舊存檔直接續玩。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=2698b30) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45357850970)

- 歷史小檔案改用當關史料人物，問答採當關營地人物頭像。第 91 關把孫權標為會談對象、鄧芝標為蜀漢使者，戰役地圖標題顯示實際地點。完成清場後，使者提示仍會標示缺乏接應。農務整備顯示選定地點、暫停狀態和保留百分比。依使用者提醒，把第十六章六張頭像重畫成萌將風格，並在 AGENTS.md 記下後續頭像應沿用大頭、簡化五官與清楚配色。
- 從第 88 關結算經第十五章尾聲進第 89 關，複查託孤、即位及出使的劇情、問答和頭像。第 91 關改走無友軍的路時保留進度，換到有友軍的路即繼續。第 92 關手動暫停、開關地圖仍保持暫停，恢復後完成三處。第 94 關測三批運糧、章末返成都、存檔失敗重試、營地購買失敗回復及重買，重整後重玩不重領軍資。
- 383 項引擎測試、320px 與 390px 手機和 820px 平板的完整觸控流程 3 項、劇情閱讀與人物圖鑑回歸 12 項通過。第一章手機閱讀的按鈕位置在平行首輪偏差約 2.3px，單獨重跑通過。觸控採模擬裝置、隔離存檔與受控敵波。快取版本 `chapter-sixteen-3`，回歸用 `npx playwright test --config=playwright.hero-sixteen.config.js`。

## 2026-11-24 第十六章「託孤與南征」

- 已發布 `57810fd`。正式站手機 Chromium 與平板 WebKit 各走完一次新章，並核對 52 份更新資源。另用未攔截模組的手機環境確認第 88 關存檔可直接續玩。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=57810fd) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45355209046)

- 第 89～94 關依序為白帝託孤、劉禪即位、使吳修好、務農息民、南征越巂、南中收兵。史實從 223 年接到 225 年十二月諸葛亮回成都。 [第十六章規格](hero-history-chapter-sixteen.md)
- 各關有行軍圖、營地及配樂。新增劉禪、李嚴、鄧芝、高定、李恢、孟獲的頭像與圖鑑，更新諸葛亮介紹。保留三路兵卡與原有養成。第 92 關照應田間道路、水渠與糧倉。「七擒孟獲」有史書注文出處，任務使用運糧。
- 383 項引擎測試通過，本機第十六章觸控 3 項通過，涵蓋 320px、390px Chromium 手機和 820px WebKit 平板。6 關以模擬觸控、隔離存檔及受控敵波驗證。從第 88 關直接續玩，檢查歷史來源、頭像、營地、地圖暫停、農務整備及第 94 關存檔失敗重試。重整後仍保留第 94 關、軍資和兵器。
- 第十五章尾聲接第 89 關的手機和平板複驗各通過一次。本機跳關 12 項、線上跳關入口本機回歸 9 項、圖鑑 9 項通過。模組快取版 `chapter-sixteen-1`，回歸用 `npx playwright test --config=playwright.hero-sixteen.config.js`。

## 2026-11-24 第十五章完整流程複查

- 已發布 `e22291a`。正式站手機 Chromium 與平板 WebKit 各完成一次第 82～88 關與重玩複驗，並核對 46 份變更資源。另以未攔截模組的手機環境直接從第 82 關存檔續玩。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e22291a) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45351457505)

- 第 87 關的敵將欄在蓄力和燃燒期間標出危險路線，任務提示提前列出劉備及友軍須退回左側，使用上移／下移閃避後會繼續執行撤離。第十五章戰敗營地改由當關人物提供整備建議。
- 第 82 關舊存檔重玩後能接第 83 關。第 87 關實測地圖暫停與恢復、同路受火傷與換路避傷、撤離中換路，以及未召回劉備時無法結算。第 88 關驗證空路不備車、三批運糧、存檔失敗後重試、白帝戰後對話、營地藥包購買及重整後重玩不重領軍資。六關行軍圖與人物圖鑑均複查。
- 380 項引擎測試通過。第十五章 3 項觸控流程通過，涵蓋 320px、390px Chromium 手機及 820px WebKit 平板。另有 8 項第十四章與人物圖鑑回歸。觸控以模擬螢幕、隔離存檔和受控敵波驗證，另以引擎測試戰鬥。指令為 `npx playwright test --config=playwright.hero-fifteen.config.js`。 快取版本 `chapter-fifteen-2`。

## 2026-11-24 第十五章「夷陵之戰」

- 已發布 `d63e75c`。正式站手機 Chromium 與平板 WebKit 各走完第 82 關舊存檔接第 83～88 關，並核對 50 份變更資源與發布提交一致。另用未攔截模組的手機環境直接按「繼續故事」，確認第 82 關存檔進入成都即位。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=d63e75c) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45349700376)

- 新增第 83～88 關，從麥城後的成都即位、閬中噩耗、巫口進兵，走到猇亭對峙、夷陵撤退與白帝收兵。陸遜火攻取勝，劉備退秭歸後入永安，戰後另交代黃權降魏與孫權請和。 [第十五章規格](hero-history-chapter-fifteen.md)
- 吳班、馮習、黃權、孫桓新增原創頭像和圖鑑。各關有行軍圖、營地、史料與配樂。戰鬥保留劉備軍三路與原有養成，史實登場另由劇情與營地交代。
- 380 項引擎測試通過，含六關零經驗戰鬥模擬、第 87 關撤離必須帶回劉備，以及追兵主將在撤離任務中存活。6 項圖鑑、本機跳關 12 項、線上跳關入口本機回歸 9 項通過。模組快取版本 `chapter-fifteen-1`。
- 本機 Playwright 三項通過，覆蓋 320px、390px 手機及 820px WebKit 平板。以隔離存檔和可控敵波走完第 82 關接第 83 關到第 88 關，驗證營地行軍圖、夷陵火路預警與撤離、白帝存檔失敗後重試、重新載入與圖鑑。指令為 `npx playwright test --config=playwright.hero-fifteen.config.js`。

## 2026-11-24 第十四章完整流程複查

- 已發布 `277c7e9`。正式站手機 Chromium 與平板 WebKit 各完成一次第 76～82 關複驗。46 份變更資源與發布提交內容一致。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=277c7e9) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45348233844)

- 襄樊的戰前路線及戰場圖補顯示襄陽。江陵「查看後方消息」直接翻到故事，地圖仍標示取得江陵的呂蒙。麥城戰後營地改用劉備與「戰後消息」作為對話入口。
- 377 項引擎測試、6 項圖鑑與 9 項線上跳關入口本機回歸通過。劇情翻頁回歸 6 項重跑通過，首輪第一章在平行測試時有約 2.7px 的按鈕位置偏差，獨立重跑未再出現。模組快取版本 `chapter-fourteen-2`。
- 兩種 Chromium 手機尺寸與 WebKit 平板的第 76～82 關流程共 3 項通過。驗證第 80 關曹操兵器購買失敗回復與重買、換回劉備軍後關羽強化保留、重整再進第 80 關讀回曹操強化、第 82 關缺關羽時必須補回、戰後消息與尾聲、存檔失敗重試。瀏覽器使用隔離存檔和受控敵波。

## 2026-11-24 第十四章「襄樊風雲」

- 已發布 `a2de3b5`。GitHub Pages 部署成功，正式站 50 份變更資源與提交逐位元一致。Chromium 手機和 WebKit 平板各重跑第 76～82 關，2 項通過。平板首輪遇到 Pages 腳本 HTTP 503，重新請求確認檔案一致後重跑通過。未加測試鉤子的正式入口也確認第 76 關存檔可進第 77 關。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=a2de3b5) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45346622087)

- 第 77～82 關延續沔陽封王、關羽圍樊、漢水暴漲、徐晃解圍、江陵失守、麥城出走。第 80 關切曹操軍可選三至五路，其餘用劉備軍原有三路。麥城的撤離是出走途中一幕，結算與章末保留關羽、關平被俘後遇害。 [第十四章規格](hero-history-chapter-fourteen.md)
- 新增龐德、呂蒙、陸遜、關平頭像和圖鑑介紹，補于禁襄樊戰事。各關有行軍圖、史料、營地與配樂。第 81 關在地圖上呈現江陵後方消息，不將關羽標成已進城。
- 377 項引擎測試通過，含六關合法操作的零經驗戰鬥模擬、第 80 關敵將技能與第 82 關關羽撤離條件。圖鑑回歸 6 項，跳關入口本機 12 項、線上入口本機 9 項通過。模組快取版本 `chapter-fourteen-1`。
- 320px、390px Chromium 手機與 820px WebKit 平板共 3 項完整流程通過。確認重玩第 76 關銜接、換軍的兵器、行軍圖暫停恢復、各關營地、第 82 關存檔失敗重試及重整後進度。瀏覽器使用隔離存檔、受控敵波。回歸指令為 `npx playwright test --config=playwright.hero-fourteen.config.js`。

## 2026-11-24 第十三章完整流程複查

- 已發布 `918c655`。正式站 Chromium 手機與 WebKit 平板各重跑第 70～76 關，2 項通過。45 份變更資源與發布提交逐位元一致。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=918c655) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45344888587)

- 修正第 75、76 關劉備軍營地打開武器商後仍顯示道具的問題。劉備軍顯示自己的強化，三兄弟在場會顯示「桃園同心」。
- 第 71 關撤離前顯示這場必須撤回的兩位武將。第 76 關行軍圖呈現劉備到沔陽的行程，曹操撤回長安的消息與頭像顯示在人物欄。
- 372 項引擎測試通過，含第 75 關實際普攻套用劉備三級兵器。人物圖鑑 6 項及線上跳關入口本機回歸 9 項通過。快取版本為 `chapter-thirteen-2`。
- 320px、390px Chromium 手機和 820px WebKit 平板的第 70～76 關流程共 3 項通過。驗證重玩第 70 關、撤離時補回缺將、定軍山結算與黃忠營地對話、武器商購買失敗及重買、第 76 關存檔重試和重整。瀏覽器使用隔離存檔與受控敵波。

## 2026-11-24 第十三章「漢中爭雄」

- 已發布 `9968383`。GitHub Pages 部署成功，正式站 50 份變更資源與發布提交逐位元一致。Chromium 手機與 WebKit 平板各重跑第 70～76 關流程，2 項通過。另以未加測試鉤子的正式入口確認，第 70 關存檔可直接進第 71 關。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=9968383) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45343454407)

- 新增第 71～76 關，從張魯歸降後的宕渠撤離、鄴城封魏王、濡須對峙、馬鳴閣道，接到定軍山與漢中易手。第 75 關起切回劉備軍與原有三路編制，曹操軍保留三至五路。張郃、陳式、黃忠與法正加入劇情、行軍圖或營地與人物圖鑑。各關附史料連結，保留章末和各關各自的配樂。 [第十三章規格](hero-history-chapter-thirteen.md)
- 原有存檔自動銜接第 71 關。武將經驗、兵器、軍資及道具保留，首勝與重玩沿用原規則。第 71 關以保全撤離完成，第 75 關保留黃忠戰功及夏侯淵戰死，第 76 關由章末交代曹操撤軍與劉備受推為漢中王。
- 371 項引擎測試通過，含新增六關的零經驗實戰模擬。跳關入口本機 12 項、線上入口本機回歸 9 項通過，涵蓋第 76 關營地與存檔隔離。Chromium 手機與 WebKit 平板完整流程 2 項、圖鑑回歸 6 項通過。流程涵蓋第 70 關重玩、章末銜接、曹操軍換劉備軍、撤離、地圖暫停恢復、各關營地與末關存檔失敗重試。關卡 UI 使用隔離存檔與受控敵波，回歸指令為 `npx playwright test --config=playwright.hero-thirteen.config.js`。模組快取版本為 `chapter-thirteen-1`。

## 2026-11-24 第十二章完整流程複查

- 已發布 `da10520`。GitHub Pages 部署成功，正式站 13 份資源與發布提交逐位元一致。手機 Chromium 及平板 WebKit 各重跑第 64～70 關流程，2 項通過。 [正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=da10520) · [發布紀錄](https://github.com/gm0621/pvz-web-prototype/actions/runs/45341435473)

- 陽平守軍退場改用撤軍演出，與結算的擊退目標一致。修正部分敵兵名稱重複接上「步兵」。模組快取版本為 `chapter-twelve-2`。
- 366 項引擎測試通過，涵蓋陽平守軍預警、有標示的受傷路線及暫停恢復，以及六個新關卡的 108 場戰鬥模擬。線上跳關入口的本機回歸 9 項通過。
- 320px 與 390px Chromium 手機、820px WebKit 平板共 3 項完整流程測試通過。從重玩第 64 關開始，檢查營地與章末銜接第 65 關、陽平關與南鄭的行軍圖和暫停、陽平守軍撤退、張魯歸降，以及首勝軍資、重玩軍資、第 70 關存檔失敗重試與重整。瀏覽器使用隔離存檔及受控敵波。

## 2026-11-24 第十二章「隴右與漢中」

- 在 `codex/chapter-twelve` 開發第 65～70 關，時間為 212～215 年，曹操軍可選三至五路。舊第 64 關存檔直接銜接長安，第 70 關營地進入章末尾聲。
- 長安運糧、鄴城接應、祁山解圍、散關送糧、陽平關守軍、南鄭迎使沿用既有任務和存檔。史料另分辨封魏公、馬超退回漢中、張魯退巴中後才歸降。補行軍地圖、營地對話、張魯原創頭像與圖鑑、各關與章末配樂。 [第十二章規格](hero-history-chapter-twelve.md)
- 364 項引擎測試通過，包含新增六關三種路數、混合兵種與種子的 108 場合法戰鬥模擬。跳關工具本機 12 項、線上入口的本機回歸 9 項通過，包含直達第 70 關營地。另用手機瀏覽器確認第 64 關營地經尾聲接到第 65 關，以及陽平關地圖上的張魯頭像。裝置為瀏覽器模擬。

- 六關連續流程在兩種手機尺寸與 WebKit 平板共 3/3 通過。從完成 64 關的隔離存檔起跑，使用正常選將、運糧、護送、接應計時及尾聲，核對首勝軍資與重整後進度。敵波受控，陽平守將出場後用測試條件結算；自然戰鬥由引擎模擬覆蓋。早期測試修正史料入口、選將名額、出場介紹及經驗動畫的等待。

## 2026-11-23 無 Obsidian 的接手驗證

- 從 GitHub `main`（基底 `e580a69`）淺層 clone 到獨立目錄，從 `AGENTS.md` 和專案開場指令開始，未用 Obsidian 或舊本機交接檔。補上本頁版本定位、測試指令與接手注意事項，並核對站內相對連結及正式入口。
- 全新 checkout 執行 `npm ci`、Playwright Chromium／WebKit 安裝指令，接著通過 362 項引擎測試及 12 項瀏覽器測試。瀏覽器測試包含桌面與手機／平板模擬的四／五路調動、技能和暫停恢復。使用同一台電腦既有的工具環境。本次更動為交接文件。

## 2026-11-23 Obsidian 交接同步規則

- `21a4756` 已推送 GitHub `main`。在 `AGENTS.md` 記下每次完成英雄演義修改或正式發布後，更新專案交接紀錄及 Obsidian《英雄演義開發交接》，包含修改、實際測試結果、版本與接手注意事項。保管庫根目錄依裝置而異。
- 已核對遠端規則並同步 Obsidian。這次只更新文件，已通過 `git diff --check`，未執行遊戲測試。

## 2026-11-22 夏侯淵與弓兵陣營辨識

- 已發布 `84020f7`，[Pages 45017589567](https://github.com/gm0621/pvz-web-prototype/actions/runs/45017589567) 成功；44 份正式資源逐位元一致，正式站手機三軍出兵驗證 3 案通過。線上測試工具回歸另 9 案通過。

- 使用者反映夏侯淵像小兵、曹操軍弓兵仍穿綠色。確認 story roster 只改弓兵名稱，圖片沿用義軍。新增原創透明 3×3 圖集：夏侯淵（紅纓、藍金甲、披風、雕弓）、曹軍藍黑弓兵、孫軍赤色弓兵；劉備軍保留綠色。各列待機／拉弓／放箭。使用內建 image_gen，完整提示保存在 `hero/assets/factions/archer-identity-prompt.txt`。
- 選將、兵卡、戰場、營地及技能展示共用角色設定；曹／孫軍戰場預載新圖集。普通弓兵按 lastAttack 推進三姿勢，依戰鬥時間暫停；敵弓手保持原素材，避免友軍透明佔位圖造成消失。練習場友軍也跟隨武將陣營。純美術，未改傷害、射程、存檔。
- 驗證：362 項單元測試、桌面／手機三陣營共 6 項 UI 測試通過。確認第 18 關選夏侯淵後出陣與藍色弓兵、第 20 關赤色弓兵、第 1 關綠色弓兵，人工檢視手機畫面。資源引用版本統一 archer-identity-1，音效仍沿用同一既有版本。

## 2026-11-22 獨立線上跳關入口

- 已發布 `b3e654b`，[Pages 44985520252](https://github.com/gm0621/pvz-web-prototype/actions/runs/44985520252) build／deploy 成功。正式 test.html、loader、共用 hook 三份資源逐位元相符；網址 https://gm0621.github.io/pvz-web-prototype/hero/test.html 。

- 使用者澄清需要直接打開的線上測試網址，授權發布。新增 `/hero/test.html` 與測試 loader；沿用本機 hook 的 64 關、Lv.1～10、劇情／戰鬥／營地與 F8 換關。正式遊戲不加入口，知道測試網址的人可使用，並非管理者驗證。
- 線上獨立存檔 `heroLegendOnlineTest_v1`，不讀寫正式存檔；重新整理重建測試條件。動態讀取正式 HTML／app 的目前版本，只在測試入口替換存檔鍵並載入 hook，避免複製引擎逐漸不同步。入口標記變動會顯示錯誤，無法連線也明示載入失敗。
- 驗證：Chromium 桌面／手機、WebKit 平板共 9 案通過：18／20 關軍隊與等級、64 關營地、7 關劇情、重載、正式存檔逐字不變、非法參數、技能展示與返回。沒有修改引擎；未重跑引擎測試。正式部署後 Chromium 手機 3 案通過，含 GitHub Pages 子路徑、三種進入方式、正式存檔隔離與技能返回。

## 2026-11-22 精簡技能、任務演出與測試工具上傳

- 使用者授權將本機工具上傳 GitHub，並要求技能改為點選介紹／展示，以及更醒目的任務提醒和操作回饋。基底 `81310d9`；包含本機工具提交 `9d35fb1`。正式遊戲不注入跳關入口；工具原始碼可下載後在本機執行。
- 選將技能預設收合，營地與技能指南改為短招式按鈕；點擊開啟既有說明與真實練習場，返回原介面並保留選將、暫停狀態。
- 所有帶任務的關卡顯示金色常駐提示；需要操作時上方顯示「任務！」。送糧有糧車移動、批次確認及音效；誘餌、撤軍、整備、破陣與護送換路各有操作回饋。只在原操作成功後顯示，不修改任務條件；送糧動畫是原本立即送達的確認，不新增護送規則。最後一批若直接結算則進戰報。動畫由戰鬥時間驅動，暫停凍結，支援降低動態。
- 驗證：362 項單元測試、六尺寸任務 UI 18 案、三裝置本機工具及精簡選將 12 案通過；精簡技能另有原預覽 18 案、營地 12 案通過。涵蓋送糧移動／暫停、三批原計時、誘餌與撤軍後徐榮存活、技能展示實際補糧及返回。瀏覽器模擬／受控敵波，非實機或自然通關。人工檢視 320px，調低任務回饋標題，避免遮到原軍糧提示。
- 發布：`405beb7` 已推送 main，[Pages 44980211627](https://github.com/gm0621/pvz-web-prototype/actions/runs/44980211627) build／deploy 成功。24 份正式資源逐位元一致；正式站 Chromium 手機受控第 18～20 關三案通過，驗證三批運糧、誘餌、撤軍與徐榮存活。320px 調整提示位置後另 1 案通過。本機工具 `9d35fb1` 已隨本次上傳；正式站沒有測試注入。

## 2026-11-22 本機跳關測試工具（初版僅本機）

- 使用者選擇電腦本機方案；基底 `81310d9`，分支 `codex/local-stage-tester`。新增 `tools/hero-test-server.py`、本機注入 hook、macOS 可雙擊啟動檔及 [使用說明](hero-local-testing.md)。正式 hero 檔案未修改，不推送／發布到正式站。
- Python 3.9+、無第三方套件，僅監聽 127.0.0.1，預設 4188。Host 僅接受 loopback 名稱及目前埠，檔案只提供 hero／assets。HTTP/1.1 與較大連線佇列處理模組／圖檔並行載入。app 傳送時才切換獨立存檔鍵 `heroLegendLocalTest_v1` 並追加面板；正式 `heroLegendProgress_v1` 不讀寫。
- 64 關／Lv.1～10／戰前劇情、直接開戰、戰後營地；可選是否顯示首次學招介紹。每次開始或重整帶參數網址會重建測試進度，前面關卡標完成、軍資 200、兵器零強化。沿用正式戰鬥規則，曹操軍仍選將。畫面「測試 · 換關」與 F8 開啟面板，取消恢復原暫停狀態；有其他對話時先關閉對話。
- 驗證：Chromium 桌面／手機尺寸、WebKit 平板共 9 案通過，另 3 案 F8 重驗通過。涵蓋 18／20 關軍隊、等級、64 關營地、7 關劇情、重載、原存檔逐字不變、非法參數、外部 Host／非遊戲檔案拒絕、正式 app 無 hook。人工檢視桌面面板。首輪查明 Python 預設連線佇列過小造成 Chromium 模組連線重設，已修正；浮動按鈕遮住桌面兵卡，改放原工具列。未重跑戰鬥引擎測試（未修改遊戲）。
- 本次已啟動 http://127.0.0.1:4188/hero/ 供使用者測試；服務結束後可雙擊 `啟動英雄測試.command` 重新啟動。此為本機測試工具，不是線上管理者驗證，也不能阻止玩家自行修改公開前端。

## 2026-11-21 技能預覽練習場（已發布）

- 發布：`d6cb624` 已上線，[Pages 44886355836](https://github.com/gm0621/pvz-web-prototype/actions/runs/44886355836) build／deploy 成功。17 份正式資源逐位元一致，正式站手機 Chromium 隔離存檔、受控結算後從營地驗證張飛怒吼使練習兵 200→180 並推退，以及護盾試打後生命不減，流程通過。
- 使用者授權完成後直接發布；基底 `59e32c1`，分支 `codex/skill-practice`。主動技能預覽加入兩名練習敵兵、同路受傷友軍與另一路友軍；武將採正式攻擊圖集出手，命中時才更新傷害、擊退、暈眩、回血及護盾。整段約 3.2 秒，保留重播、固定底部操作、關閉／背景停止及降低動態偏好。
- `skill-practice.mjs` 建立獨立戰局，共用 `rosterFor`／`castActive` 與實際等級被動加成，不讀寫玩家進度。引擎只額外匯出既有 `damageAlly`；護盾示範試打 12，按原規則先減傷再扣盾，顯示護盾與生命變化。軍糧、同路／全隊、最近目標與自身盾也按實際技能計算。練習戰局不跑波次、獎勵或自動戰鬥；被動技能維持提示示意。新入口 `skill-practice-1`，相關引擎及模組引用同步更新，音效仍共用 `skill-preview-1`。
- 驗證：362 項引擎測試通過，新增全部 36 主動技在解鎖級與 Lv.10 的真實施放／MP／生命上限／護盾測試，以及傷害、擊退、同路及全隊治療、最近目標與補糧斷言。六尺寸 12 項練習場 UI 與 18 項原預覽回歸通過；涵蓋命中前不扣血、重播重置、關閉後不更新、背景停止、固定按鈕、實際音效與靜音、所有技能配方。人工檢視 320px 傷害及護盾畫面，修正敵兵圖集列數與推退後邊界。首次測試修正練習部署軍糧不足、以及減傷後護盾吸收不必等於 12 的斷言。瀏覽器模擬及獨立練習 fixture，非實機或自然通關。

## 2026-11-21 營地技能預覽（已發布）

- 發布：`4178e6d` 已上線，[Pages 44878551251](https://github.com/gm0621/pvz-web-prototype/actions/runs/44878551251) build／deploy 成功。18 份正式資源逐位元相符；正式站 Chromium 手機隔離存檔、受控結算後進營地，Lv.5 被動與未學會的 Lv.7 主動預覽／關閉通過。
- 使用者授權完成後直接發布；基底 `f9a0c25`，分支 `codex/camp-skill-preview`。營地下一招旁可直接預覽，展開全部技能後可預覽十二武將的 36 主動／36 被動；尚未學會標明解鎖等級，不改進度或解鎖狀態。
- 主動預覽沿用 `skillArtwork`／`masterArtwork` 與正式音效配方、色彩及時長，Lv.1／3／7 大小有區別；獨立彈窗顯示武將、招式名稱及效果，不操作戰局、MP 或軍資。被動為小提示／光環示意，明示戰鬥中不播放音效。完整技能入口在可展開區塊，下一學招目標旁直接可點。
- 固定高度彈窗與底部重播／返回按鈕，說明區可捲動；Escape 可返回並恢復焦點。預覽音效使用獨立支線輸出並受原音效開關控制；關閉、結束、背景停止輸出，待解鎖的非同步音效也可取消，不關閉營地音樂。降低動態偏好去除位移縮放。快取入口及所有音效消費模組統一 `skill-preview-1`。
- 驗證：360 引擎測試、六尺寸 18 項預覽測試與 12 項營地回歸通過。覆蓋全部 72 個技能預覽配方、已鎖定標記、重播／關閉／焦點、固定按鈕位置、背景停止、唯讀、真實音效波形、停止預覽後一般音效仍可播放、靜音與延遲解鎖取消；人工檢視 320px。瀏覽器模擬／營地 fixture／受控戰後結算，非實機及自然通關驗證。

## 2026-11-21 營地成長卡（已發布）

- 發布：`cb5fa7c` 已上線，[Pages 44877541821](https://github.com/gm0621/pvz-web-prototype/actions/runs/44877541821) build／deploy 成功；6 份正式資源逐位元相符。正式站 Chromium 手機尺寸隔離存檔、受控結算驗證戰後進營地顯示 Lv.3、10／60 經驗與 Lv.5 下一招通過。
- 使用者授權開發並直接發布；基底 `daaad3b`，分支 `codex/camp-growth`。
- 進入戰後營地預設顯示成長卡，依當前軍隊列出劉備軍三將、曹操軍六將或孫堅軍三將。每位顯示真實等級、本級經驗條、升下一級差額，以及下一學招等級、名稱、主動／被動與效果。若下一級未學新招，另說明先提升體力與普攻；滿級顯示全部學會，不計算不存在的下一級。完整技能說明放在可展開區塊。
- 共用正式成長門檻與技能定義，僅改顯示，保留各軍獨立 XP／兵器、商店、對話及繼續故事操作。入口／營地／點將模組快取 `camp-growth-1`。
- 驗證：360 項引擎測試通過；12 項六尺寸 UI 測試通過（Chromium 320／390／橫向／桌面、WebKit 手機／平板）。檢查三軍全部卡片、Lv.2→3、Lv.5→7、滿級、唯讀不改進度、商店切換、戰後 XP 65→85 後營地 Lv.3 顯示 10／60、繼續故事；人工檢視 320px 卡片。使用隔離存檔、受控結算及營地展示 fixture，非自然通關或實機。首輪展示 fixture 未加 active class 導致六案隱藏，補正測試入口後全數通過。

## 2026-11-21 戰後經驗條與升級演出（已發布）

- 發布：功能提交 `c9ac596` 已推送 main；[Pages 44869355448](https://github.com/gm0621/pvz-web-prototype/actions/runs/44869355448) build／deploy 成功。12 份正式前端資源逐位元相符，正式站 Chromium 390×844 隔離存檔／受控結算驗證經驗條、Lv.3 升級、新招介紹與 XP 85 保存通過（測試攔截引擎以控制結算、音效以記錄事件，非自然通關）。
- 使用者授權先發布任務提示修正，再完成成長演出並直接發布。基底為已上線的 `784de01`，分支 `codex/experience-celebration`。
- 保留原 XP 計算、軍資及一次結算保護，先保存再演出；各參戰武將經驗條從戰前值增加，填滿後亮起金色光暈與升級提示、播放獨立升級和弦，再補上剩餘經驗。約 3.2 秒後依序開啟既有新招介紹，支援十二位成長武將及 Lv.3／5／7／10 學招。
- 可略過動畫直接查看新招；離開戰報取消待開介紹；背景暫停演出、回前景接續；降低動態偏好關閉放大光暈。滿級不產生假升級；存檔失敗保留原重試按鈕。音效共用原開關，更新所有音效消費模組快取版本，避免多個 AudioContext。入口 `experience-1`。
- 驗證：360 項引擎／成長計算測試通過；六尺寸 36 項新增 UI 測試通過（30 項主流程＋6 項三人結算／Lv.5 被動介紹），含經驗逐步增加、升級後介紹、保存／重試／重載、略過、離開取消、失敗 +5、滿級、音效波形／靜音與背景演出接續。人工檢視 320px 升級畫面。測試為隔離存檔與受控結算，非自然通關或實機。
- 舊成長回歸套件另嘗試執行，第一案仍找舊版 `data-skill` 面板（專注版已替換），因此停止，不宣稱舊套件通過；其中兩處升級等待已調整為新演出時間。新測試使用現行畫面與真實結算流程。

## 2026-11-21 第 18 關卡關回報與徐榮關卡檢查（已發布）

- 使用者先回報徐榮關卡過不了，後補充可能是第 18 關；已以遠端 `5261efd` 建立 `codex/xurong-audit`，保留原未追蹤 node_modules。正式站 index、app、history-missions、battle-focus 四檔與該 main 一致。
- 確認第 18 關為酸棗會盟（無大將），需要三路接應、每批備車 10 戰鬥秒、手動送出三批；第 19／20 關才是徐榮撤軍／赤幘誘敵。最新專注版面將任務文字與必要按鈕移進預設關閉的任務面板，主畫面沒有常駐進度／必要操作，重現清退敵軍後仍需進面板送糧的可發現性問題。尚未取得玩家存檔／操作重現，不能斷定為唯一原因；未重現引擎永遠無法通關。
- 本機新增 `mission-quick.mjs` 與戰場常駐任務提示，運糧顯示批次、缺人／受阻／備車狀態，可直接發送糧車；撤軍顯示接應倒數、誘餌入口與全軍撤離快捷按鈕。快捷按鈕轉交原任務按鈕，不更動任務規則、軍資或存檔。提示文字不攔截下路部署點擊，只有按鈕接收操作；暫停／劇情／單挑沿用原鎖定。新入口版本 `mission-guidance-1`，提交 `784de01` 已發布；Pages 44868545928 成功，正式站手機瀏覽器已確認運糧進度、缺人提示與操作入口。
- 此修正發布後，接續完成戰後經驗與升級演出，見上方最新紀錄。

- 驗證：引擎 357/357 通過（含新增第 18～20 關各三種子、現行零 XP／零兵器隊伍以正常傷害與部署完成任務；固定操作策略不代表兒童勝率）。新 UI 18/18 通過（Chromium 320×568、390×844、667×375、1440×900；WebKit 390×844、820×1180），第 18 關三批備車使用正式計時／按鈕後勝利，第 19／20 關等待接應、誘餌與撤離成功且徐榮存活；確認暫停鎖定及畫面內可點。UI 敵波／敵將位置受控，不是自然通關；非實機。人工檢視 320px 送糧畫面。首次補驗發現小螢幕提示文字攔截下路點擊，已改文字穿透；測試的暫停恢復另需推進一格才能更新鎖定狀態。

## 2026-11-18 四／五路鍵盤、滑鼠與觸控複核

- 基底 `8bdea15`，分支 `codex/mixed-input-audit`。擴充回歸測試，經選將入口分別進入四／五路。點選武將後交替按畫面按鈕、方向鍵與點地移動，檢查換路冷卻與邊界。以畫面按鈕治療、以快捷鍵施放第二招，核對同一武將生命、MP 與冷卻。暫停時檢查畫面按鈕鎖定、鍵盤輸入無效及戰局凍結，恢復後繼續操作。
- 本機 348 項引擎及 12 項瀏覽器測試通過（44 秒，零重試）。涵蓋桌面 Chromium 滑鼠、手機直橫向和 WebKit 手機／平板觸控模擬。使用隔離存檔、受控波次與測試時鐘。未發現需要變更遊戲程式的問題。測試提交 `ad1163f` 已發布，[Pages 工作 44224035761](https://github.com/gm0621/pvz-web-prototype/actions/runs/44224035761) 成功。正式站 5 份相關前端資源與本機逐位元一致。首輪 5/6，桌面四路在進場前遇到 app.mjs HTTP 503。桌面四／五路原案例重跑 2/2 通過，六個案例均已驗證。

## 2026-11-18 滑鼠調動與鍵盤並存

- 使用者要求新增鍵盤操作後保留原本滑鼠前進、後退、換列。已讀 AGENTS／交接、fetch 遠端；基底 `c13070d`，分支 `codex/mouse-keyboard-controls`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 查明前次版面把原調動按鈕收進「調動」面板，事件並未移除。現在寬度 ≥900px、高度 >500px 的桌面戰場，選友軍後直接顯示上移／後退／駐守／前進／下移／自動前進；窄螢幕保留原面板，點地移動與鍵盤保留。
- 快捷按鈕轉交原調動按鈕處理，沿用選取單位 ID、暫停／敵將介紹／單挑鎖定與換路冷卻；不新增獨立移動規則。快取入口、battle-focus 模組與樣式 `mouse-orders-1`。
- 修正前桌面新增直接按鈕的斷言失敗。修正後引擎 348/348 通過；原六尺寸回歸與新增滑鼠／鍵盤混用共 48/48 通過（55.5 秒），六尺寸補驗觸控按鈕／觸控地面及桌面滑鼠 6/6 通過（20.7 秒），零重試。涵蓋前後進、上下換路、冷卻／邊界、鍵盤交替、暫停恢復、五路與旋轉、戰場不溢出，人工檢視桌面五路與直接調動列。均為瀏覽器模擬與受控戰局，非實機或自然通關測試。
- 修正提交 `1f835ec` 已發布 main；[Pages 工作 44223036963](https://github.com/gm0621/pvz-web-prototype/actions/runs/44223036963) 成功且 SHA 相符，4 份變動前端與正式站逐位元一致。正式桌面 Chromium、手機 Chromium 觸控、平板 WebKit 觸控共 12 案：首輪 11 通過、1 平板進戰場等待超過 5 秒；trace 顯示停在「正在載入本關圖片」，與移動斷言無關，未改程式或測試的原案例補驗 1/1 通過（9.9 秒）。滑鼠／鍵盤混用三裝置皆首輪通過；人工檢視正式桌面五路與六個直接調動按鈕。
- 本次修正、測試與正式驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=1f835ec)。後續僅補交接紀錄，未另改前端。

## 2026-11-15 首頁圖片與戰場預載優化

- 首頁人物新增 400／640px WebP，背景新增 720／1440px WebP，原始素材保留。低解析主圖合計 281,464 bytes；高解析人物搭配手機背景為 471,566 bytes，依裝置像素密度選圖。
- 首頁移除約 4.98 MiB 的四張攻擊圖預載，改進故事時預載本關；直接開戰前等待必要圖片解碼完成，失敗可重試或返回，不提前建立戰局。
- 隱藏劇情／結算圖片 lazy load，兵卡改在戰場建立，音樂不在首頁預抓全部檔案。首頁預載背景與響應式 CSS 對齊。
- 新增首頁圖片請求、選圖、載入失敗與返回／重試的瀏覽器驗證；保留戰場與首頁回歸。檔案大小為靜態下載量比較，不代表實測行動網路秒數。

## 2026-11-15 首頁封面整理

- 首頁改為米白／墨綠／細金線的封面層次，縮短介紹，以三兄弟主視覺及繼續故事為主。
- 移除首頁長串章節名稱；保留 11 章完整目錄於原生 details，新增「選擇章回」跳轉展開。
- 保留開始／續玩、存檔、圖鑑與選關行為；修改僅限首頁結構與樣式。
- PR #17：CI 43685161838 通過 348 項引擎與 30 項瀏覽器測試；已檢視手機及桌面首頁截圖。涵蓋六種尺寸、首頁橫向溢出、目錄收合、故事入口與既有戰場操作。

## 2026-11-15 三軍特色戰術更新

- 新增同袍救援、設伏誘敵、全軍突擊；三軍共用但強項不同，軍勢與冷卻採戰鬥時鐘。
- 12 位現役武將新增有效施技連動；原單挑、關卡數、歷史結果與存檔欄位保留。
- 入口在「更多 → 戰術（T）」，不佔用額外戰場高度。詳見 [玩法規格](hero-army-playstyles.md)。
- 本機 348 項引擎測試通過；含新增戰術、暫停、目標、軍勢上限、突破去重與關羽後續傷害檢查。手機／桌面瀏覽器測試與正式發布驗證在 PR 執行。
- 限制：孫策、諸葛亮、趙雲仍未列入可操作名單，登場玩法已記錄，未改寫原 64 關年代。未宣稱整個遊戲已完成新平衡調整。

# 開發交接狀態

## 戰場專注版面與快捷鍵（2026-11-15，PR #15）

- 使用者要求戰場放大、減少上下拖動、整合技能操作與桌機快捷鍵。分支 `codex/battle-focus-layout`，基底 `46d0425`；只改 `/hero/`。
- 固定 viewport 戰場，直向精簡底部操作列、低高度橫向側邊操作；任務、調動、地圖、音效與長篇說明收進可展開面板。選中的友軍與技能為同一人；未解鎖技能放在完整介紹查看。
- 1–5 選出戰武將，方向鍵調動，A 自動前進、S 駐守，Q/W/E 手動技能，F 切換該將自動技能，空白鍵暫停。輸入欄、選單、彈窗與修飾鍵不攔截；普通攻擊沿用自動。
- 自動技能每將預設關閉、只於本場保留；沿用正常 MP／冷卻／射程／目標檢查，每半戰鬥秒檢查，不在暫停／單挑／敵將介紹／結算期間運作。
- 引擎單元測試 343/343 PASS；遠端 Chromium／WebKit 六尺寸 UI 18/18 PASS，涵蓋 320×568、390×844、667×375、1440×900、WebKit 390×844 與 820×1180，另檢查旋轉到 844×390。驗證版 `060f789`，Actions：https://github.com/gm0621/pvz-web-prototype/actions/runs/43658747841 。含暫停、技能、調動、地圖與詳情；受控戰局／模擬 viewport，非實機及全關卡平衡驗證。
- PR：https://github.com/gm0621/pvz-web-prototype/pull/15 。功能與測試已完成；正式發布以該 PR 合併狀態、Pages 工作及正式站實際載入為準。

## 被動技能輕量提示（2026-11-14）

- 使用者要求被動生效時有簡單提示／小特效，完成直接發布。基底 `560a6b7`；分支 `codex/passive-feedback`。
- 十二位武將出場顯示被動就緒；當前技能欄增加可展開的「被動 N 項 · 自動生效」，列出已學名稱與條件，未學不混入。常駐普攻、生命、攻速、射程等加成沿用原數值，出場提示與清單確認，不每次普攻洗版。
- 實際回血／補糧／減傷／MP 加速回復與主動技能受被動強化時，在武將附近顯示小圖示、被動名與簡短效果。回血／補糧按實際增加量，滿值時不誤報；治療加成被上限吃掉、治療附盾弱於原主動盾時不報那項加成。護盾強化依實際護盾／持續時間增加辨識。
- 每位每種提示至少間隔 3 戰鬥秒、MP 提示至少 5 秒；同路只顯示最新一則，避免重疊。1.5 戰鬥秒自動淡出，跟隨武將換路；暫停凍結、單挑／敵將介紹隱藏，減少動態效果取消漂移。沒有額外音效、彈窗、捲動畫面或保存欄位。新增 `passive-feedback.mjs`、`passive-view.mjs`、`passive-feedback.css`，快取統一 `passive-feedback-1`。

- 單元 340/340 通過：十二將 Lv.1／5／10 已學提示、回血／補糧／MP 實際增量、上限、減傷／節流／暫停、主動被動加成與不誤報。七尺寸 UI 21/21 通過（Chromium 320×568、390×844、667×375、768×1024、1024×768；WebKit 390×844、820×1180），驗證顯示、戰場邊界、靜止滿值、暫停凍結、被動清單、減傷數值與重複受擊節流；人工檢視手機仁心小提示。三軍成長回歸 18/18 通過（手機 Chromium、平板 WebKit）。均為瀏覽器模擬／受控戰局，非實機或全關卡平衡驗證。

- 功能提交 `42124a9` 已發布；[Pages 工作 43607017349](https://github.com/gm0621/pvz-web-prototype/actions/runs/43607017349) 成功，41 份變動前端與正式站逐位元一致。正式 Chromium 390×844 等待曹操實際補糧，顯示「屯糧有方 · 軍糧 +8」；WebKit 820×1180 曹仁實際施放護盾，顯示「固若金湯 · 招式強化」。兩者出場提示、暫停凍結與被動清單均通過、無頁面錯誤；人工檢視正式手機補糧小提示。使用獨立測試存檔，沒有攔截／修改正式程式。後續僅補此發布紀錄，未改前端。

## Lv.1／Lv.3 技能分級演出（2026-11-14）

- 使用者要求 12 位武將的 Lv.1／Lv.3 技能各有動畫與音效、強度小於 Lv.7，完成直接發布。基底 `f437d39`，分支 `codex/skill-tier-effects`。
- 新增 `skill-presentation.mjs` 集中 24 招的圖形與聲音配置，按技能用途區分花瓣／花環、單斬／交叉斬、震波／護盾、軍旗／補給、突刺／橫掃、震退／護翼、單盾／城陣、單箭／箭雨、阻擋／盾陣、單爪／雙爪、鎖環／護陣、盾擊／壁壘；沿用各武將識別色。
- Lv.1 小型圖形＋招式名、無頭像，0.65 戰鬥秒；Lv.3 中型圖形＋小頭像，1.05 戰鬥秒；Lv.7 原有大特寫與大型圖形仍為 1.65 戰鬥秒。早期音效的聲部、時長、音量低於大招，保留靜音與背景保護。成功施放才發一次事件並抑制同次通用聲；MP 不足／無目標／冷卻時不播放。沒有改傷害、治療、護盾、等級、MP、冷卻與存檔。
- 新演出由戰鬥時間驅動，暫停凍結、單挑／敵將介紹期間隱藏；減少動態效果取消縮放及描線。Lv.7 在短時間重疊時保有視覺優先權；技能條不攔截操作，手機戰場離開視野時成功放招會帶回觀看。快取統一 `skill-tiers-1`。

- 單元 336/336 通過，新增逐招事件／等級／MP／冷卻／失敗不播放檢查。新演出 UI 50/50 通過（Chromium 320×568、WebKit 820×1180）：24 招身份、畫面內提示、尺寸小於大招、動畫暫停與單次音效；每個瀏覽器均量測 24 招音訊非零及靜音近零。Lv.7 回歸 13/13 通過（Chromium 667×375，十二將＋音效）。人工檢視關羽 Lv.1／3 對照。上述為瀏覽器模擬與受控敵軍，不是實機或全關卡平衡測試。

- 功能提交 `2e00a51` 已發布；[Pages 工作 43602656730](https://github.com/gm0621/pvz-web-prototype/actions/runs/43602656730) 成功。39 份變動前端檔與正式站逐位元一致。正式 Chromium 390×844／WebKit 820×1180 用獨立存檔實際部署曹仁，分別施放 Lv.1 堅城護軍、Lv.3 不動堅陣；技能條、圖形、聲音、自動退場及 Lv.3 減少動態效果皆通過，音訊峰值約 0.074／0.192。沒有攔截正式程式、沒有頁面錯誤，人工檢視正式平板畫面。後續僅補本紀錄，未改前端。

## 十二武將大招特寫與專屬演出（2026-11-14）

- 使用者要求新學大招各有動畫、音效、武將特寫與招式名，完成直接發布。基底 `f6e5b72`；分支 `codex/master-skill-cinematics`。
- 十二位 Lv.7 第三主動技各配專屬色彩／圖形／音色：劉備花瓣療癒、關羽青龍刀光、張飛震波、曹操軍旗、夏侯惇槍芒、曹洪護翼、曹仁八方盾、夏侯淵連矢、于禁封陣、孫堅虎爪、程普連環、黃蓋城壁。沿用原有角色圖集，不新增歷史宣稱。`master-style.mjs` 集中配置，`master-cutin.mjs/css` 負責短特寫與戰場 SVG 演出。
- 成功施放才建立一次演出事件；傷害／護盾／MP／冷卻沿用原效果。動畫以戰鬥時間推進，暫停凍結、單挑／敵將介紹期間隱藏，離開戰場與結束不殘留。減少動態效果設定取消位移、縮放和圖形描線。手機在戰場捲出視野後放大招，會帶回戰場觀看。
- 12 組 Web Audio 音色使用不同頻率、波形、滑音、打擊濾波；遵守音效開關與背景靜音，單次演出只播放一次，抑制同次大招既有通用聲避免疊音。新快取 `master-cinema-1`。本次為 Lv.7 大招演出，沒有更改 Lv.1／3 技能與被動數值。

- 單元 335/335 通過，包含十二將成功大招事件、效果／MP／冷卻與暫停。新增 UI 39/39 通過（Chromium 320×568、667×375；WebKit 820×1180），逐將驗證身份、圖像、招式名、特效、暫停凍結與單次音效；每個瀏覽器量測十二組非零音訊波形、靜音後近零。三軍成長回歸 18/18 通過（Chromium 手機、WebKit 平板）。人工檢視關羽／曹仁手機特寫。初測修正特寫置中 CSS，測試退場等待改按既有 0.7 倍戰鬥時鐘計算。測試為瀏覽器模擬及受控敵軍，非實機／全關卡平衡實測。

- 功能提交 `8506acc` 已發布；[Pages 工作 43601918119](https://github.com/gm0621/pvz-web-prototype/actions/runs/43601918119) 成功，38 份變動前端檔與正式站逐位元一致。正式 Chromium 390×844 劉備與 WebKit 820×1180 曹仁，以獨立高等級測試存檔實際部署並施放，特寫／圖形／招式名／自動退場皆通過，音效波形峰值分別約 0.076／0.342；曹仁另驗證減少動態效果。無頁面錯誤，未攔截正式程式，人工檢視正式手機劉備畫面。後續僅補發布紀錄，未改前端。

## 十二武將後續技能成長（2026-11-14）

- 使用者要求 Lv.3 後繼續學主動／被動，完成直接發布。基底 `c1ff35a`，分支 `codex/hero-skill-milestones`。
- 十二位武將各新增 Lv.5 被動、Lv.7 第三主動、Lv.10 被動，共 36 招；詳細設計與效果見 `docs/hero-advanced-skills.md`。第三主動 50 MP／基礎冷卻 24 秒，包含攻擊、治療、護盾、軍糧、控場等個別定位。原 Lv.1／3 招式與 Lv.10 上限保留。
- 被動實際影響技能傷害、治療、護盾、減傷、回復、攻速與冷卻；技能按鈕和介紹顯示已學被動加成後的數字。營地與戰場顯示下一招等級及尚需經驗；學招時短卡介紹、固定高度與底部按鈕，閱讀暫停戰鬥。
- 舊高等級存檔補介紹未讀的新招，不重置 XP 或兵器；已讀鍵支援 1／3／5／7／10，保存失敗可重試。技能維持撤軍敵將與未破陣屏障的生命保護，不藉高傷害跳過任務。全模組快取 `hero-milestones-1`。
- 單元 335/335 通過；新升級 UI 28/28 通過：Chromium 320×568、390×844、667×375、768×1024、1024×768；WebKit 390×844、820×1180。涵蓋實際效果／MP／冷卻、未解鎖、保存重試、舊滿級補課、暫停、手機第三招與固定按鈕。人工檢視 320px 加成後技能數字及排版。
- 劉備／曹操／孫堅軍回歸 18/18 通過（手機 Chromium、平板 WebKit）。UI 升級採受控清場觸發正式結算，非全 64 關自然通關或實機測試；未宣稱完整高等級平衡實測。

- 功能提交 `6b59f41` 已發布；[Pages 工作 43600319285](https://github.com/gm0621/pvz-web-prototype/actions/runs/43600319285) 成功，37 份變動前端與正式站逐位元一致。正式 Chromium 390×844 驗證關羽 Lv.7 加成後 105 傷害介紹；WebKit 820×1180 驗證黃蓋舊 Lv.10 存檔依序補三張新招卡。兩者實際出兵、閱讀暫停／軍糧凍結、按鈕在視窗內、手冊、XP 保留與重整不重複介紹皆通過，無頁面錯誤。正式驗證使用獨立測試存檔，沒有攔截或修改正式程式。後續僅補發布紀錄，未改前端。

## 孫堅軍成長與技能介紹（2026-11-14）

- 使用者要求孫堅軍加入經驗、等級、主動／被動與首次出場／學招介紹，完成直接發布。基底 `bf25b19`；分支 `codex/sun-hero-growth`。
- 孫堅、程普、黃蓋新增獨立人物 ID 與成長，沿用 Lv.1 第一招＋被動、Lv.3 第二招、MP／冷卻／XP 結算。破陣、控場、護軍三種定位；具體招式見 `docs/hero-roster-growth.md` 與 `SUN_GENERALS`。不增加虛構歷史事件或新單挑。
- 三路固定隊伍、原兵器 `armyWeapons.sun`、孫堅每階 +3／程普黃蓋 +4 普攻保留。既有劉備與曹操軍經驗、強化不挪用；舊存檔三位孫堅軍從零 XP 起，不虛構舊參戰紀錄。正式戰鬥不再額外觸發舊自動招式。
- 共十二位成長武將共用簡短介紹及已讀保存，孫堅軍手冊、營地等級／經驗／技能、人物圖鑑同步更新。三人同時跨過 Lv.3 時依序介紹，固定高度與按鈕；閱讀凍結戰鬥，保存失敗仍可重試。手冊補充重玩可練 XP、首次通關才發軍資。前端快取 `sun-growth-1`。
- 單元 318/318 通過。新增三軍身份／舊裝備隔離、成長保存、技能效果／範圍／MP／暫停與 20～22 關零 XP／零兵器正常部署與任務模擬（種子 42）；梁東完成時徐榮仍存活，沒有把撤軍改成擊殺。固定策略模擬不代表玩家勝率。
- 孫堅軍 UI 七尺寸 14/14 通過（Chromium 320×568、390×844、667×375、768×1024、1024×768；WebKit 390×844、820×1180）。涵蓋首次介紹、暫停、重整已讀、手動技、圖鑑、三將學招順序與固定位置、失敗保存重試、營地兵器與重玩解鎖。升級 UI 以受控清場觸發正式結算，非自然通關。人工檢視 320px 黃蓋學招圖。
- 劉備／曹操軍手機 Chromium／平板 WebKit 回歸 14/14 通過。初次測試把按鈕按壓的 3px 動畫當成位置偏移，後改等待按壓動畫恢復再驗證；另修正回歸測試執行設定，觸控測試需 hasTouch。未為此更改玩家按鈕動畫。上述皆為瀏覽器模擬，非實機。
- 功能提交 `7eb1b98` 已發布；[Pages 工作 43579162486](https://github.com/gm0621/pvz-web-prototype/actions/runs/43579162486) 成功。35 份變動前端與正式站逐位元一致；正式 Chromium 手機 390×844／WebKit 平板 820×1180 的孫堅實際出兵、介紹、閱讀暫停、關閉恢復、三人技能手冊、舊兵器保存與重整已讀均通過，無頁面錯誤。正式驗證以獨立測試瀏覽器存檔進入第 20 關，未改動使用者存檔。後續僅補此紀錄，未改前端。

## 三兄弟個別成長與首次技能介紹（2026-11-14）

- 依使用者新增要求，劉備、關羽、張飛加入個別 XP／Lv.1～10／MP，Lv.1 第一主動＋被動，Lv.3 第二主動。基底 `a74f7d0`，分支 `codex/peach-hero-growth`。原三路固定隊伍、兵器強化、單挑與合擊保留，不併入曹操軍六選三。
- 三兄弟正式戰鬥使用新主動技能，關閉舊自動招式以免雙重效果。仁德回春／仁德援軍為同路／全隊治療；青龍斬／青龍破陣為近距離範圍傷害；燕人怒吼／燕人護陣為震退／同路護盾。被動分別為同路小量回復、普攻 +2、生命 +25。詳細數值見 `hero/roster.mjs` 與成長規格。
- 曹操軍加三兄弟共九位成長武將：首次實際出場簡短介紹、結算學新招介紹、戰場隨時重看、營地與圖鑑技能說明。視窗固定高度、底部操作提示與繼續按鈕，背景切換不自動恢復；讀取時暫停同一戰鬥時鐘。已讀以 `skillSeen` 保存，保存失敗不偽裝已持久化；戰報原本的 XP／軍資重試仍可用。
- 原三兄弟兵器仍讀寫 `weapons`，XP 在 `heroGrowth`；不臆造舊關卡參戰經驗、不轉移其他軍隊強化。孫堅軍維持原玩法。全模組快取更新為 `peach-growth-1`，人物圖鑑入口同步更新。
- 單元 312/312 通過，含三兄弟成長、舊存檔與兵器、技能範圍／MP／鎖定／暫停、保存還原；前六關以零 XP／零兵器、正常部署／傷害與每秒操作一次的固定策略皆完成（種子 42，非真人勝率）。
- 新 UI 七尺寸 21/21 通過（Chromium 320×568、390×844、667×375、768×1024、1024×768；WebKit 390×844、820×1180）；第一關教學與第六關雙人單挑桌機／手機 6/6 通過；曹操軍選將、MP、四／五路、營地保存與圖鑑桌機／手機 8/8 通過。已人工檢視 320px 首次技能卡；UI 升級測試以受控清場觸發正式結算，非自然通關。皆為瀏覽器模擬，非實機。
- 功能提交 `b9bee32` 已發布；[Pages 工作 43554396015](https://github.com/gm0621/pvz-web-prototype/actions/runs/43554396015) 成功，37 份前端檔與正式站逐位元一致。正式 Chromium 手機 390×844／WebKit 平板 820×1180 的真實出兵、首次技能卡、暫停補糧、關閉恢復、技能手冊與重整後不重複提示皆通過，無頁面錯誤。後續僅補本發布紀錄，未改前端。

## 劇情閱讀簡化與固定對話高度（2026-11-14）

- 以遠端 `668aabb` 的十一章 64 關為基底，分支 `codex/story-dialogue-flow`；未沿用舊工作樹的 22 關版本，原殭屍遊戲不變。
- 劇情改成「行軍 → 短篇序幕 → 互動問答 → 人物對話」，共用固定底部的上一步／下一步。問答仍可作答或直接下一步；歷史背景、改編說明及人物圖鑑收進「歷史補充」，關閉後保留閱讀位置。
- 人物對話框桌機固定 196px、手機直向 188px；矮橫向使用固定剩餘畫面高度，文字長短不影響尺寸。人物台詞最多 40 字分頁（保留句末引號），序幕最多 64 字分頁，文字完整保留；低高度或放大文字時內容可獨立捲動。上一頁／下一頁位置不隨內容移動。
- 新增 `story-reader.mjs/css`、`story-pages.mjs`；入口與模組快取統一 `story-reader-1`，避免音訊／引擎重複載入。
- 實測單元 301/301（包含全 64 關分頁還原），閱讀 UI 21/21、既有故事演出回歸 2/2，均通過。UI 包含 Chromium 320×568、390×844、667×375、768×1024、1024×768，WebKit 390×844、820×1180；驗證固定高度／按鈕位置、點擊命中、文字不溢出、問答、補充閱讀、回主選單、取消出戰與旋轉後繼續閱讀。已人工檢視手機／平板圖片。
- 上述為瀏覽器裝置模擬，非 iPhone／iPad 實機；本次未重新驗證全部關卡自然通關與戰鬥平衡。功能提交 `b195a06` 已發布；[Pages 工作 43552375682](https://github.com/gm0621/pvz-web-prototype/actions/runs/43552375682) 成功，36 份變動前端檔與正式站逐位元相同。正式 Chromium 390×844／WebKit 820×1180 閱讀操作 6/6 通過（16.2 秒）；首次線上檢查因測試絕對路徑忽略 GitHub Pages 專案前綴而中止，已修正測試網址再驗證。後續提交僅補測試網址與本交接，未改前端。

## 第 19～22 關撤軍、換軍與配樂完整複核（2026-11-14）

- 使用者授權完整流程、徐榮撤軍、曹操轉孫堅、洛陽整備、保存及各關／章末配樂，手機平板通過後直接發布。基底 `e4b7c3c`，已 fetch；分支 `codex/coalition-music-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 更新既有四關連續測試以符合曹操選將與新版營地兵器欄位，改用觸控操作；加入四關精確配樂名稱、營地／戰後／章末與 22→23 切曲；保留兩軍獨立兵器、購買保存失敗回滾、最終保存重試／重整及重玩零獎勵。
- 第 19／20 關改用正常 18 戰鬥秒接應等待，檢查未就緒按鈕禁用、赤幘一次使用、撤離途中技能介紹暫停，以及徐榮仍存活的撤離結算；洛陽三處整備逐一檢查暫停不推進。單元仍涵蓋護衛缺席／撤軍同 tick 死亡、敵將突破優先敗戰及第四章合法部署模擬。
- 未發現需要修改遊戲程式的新問題；前端沿用 `25d427a`／`dispatch-supply-1`。單元 299/299 通過；窄手機新連續流程 1/1 通過（1.1 分鐘）；最終六尺寸 60/60 通過（5.5 分鐘、零重試），包含實際音訊輸出／靜音、單挑切曲及既有接應回歸。人工複核 320px 重玩梁東突圍的孫堅軍結算、零軍資與營地入口。
- 裝置為 Chromium 320×568／667×375／768×1024／1024×768、WebKit 390×844／820×1180 瀏覽器模擬。UI 波次、敵將位置及華雄擊退受控；撤軍與整備計時使用正式邏輯，不等同實機或真人自然通關。檢查提交 `c0ce326` 已發布 main；[Pages 工作 43546911286](https://github.com/gm0621/pvz-web-prototype/actions/runs/43546911286) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，20/20 通過（3.1 分鐘、零重試），人工複核正式平板孫堅軍重玩撤離結算、零軍資及營地入口。
- 本次完整檢查、測試補強、發布及線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=c0ce326)。最後僅補交接結果，未另改前端。

## 第 17／18 關接應、運糧與配樂完整複核（2026-11-14）

- 使用者授權兩關完整流程、接應／運糧／保存與關卡、章末配樂，手機平板通過後直接發布。基底 `3be20c1`，已 fetch；分支 `codex/dispatch-supply-flow-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現跳過故事直接選將仍播放「桃園說書」；進入選將切整軍配樂，出發才切當關行軍曲。取消選將（返回或 Escape）恢復原故事／整備／營地配樂，音樂關閉狀態不變；返回按鈕改稱「返回上頁」，也適用營地重新出戰。
- 重現劇情頂部音樂按鈕僅 32px 高，改為最低 44px，音效按鈕一併適用。入口／模組及 novel-camp.css 快取 `dispatch-supply-1`。未再修改接應、運糧、過關或獎勵規則。
- 補同一存檔 17→18→19：使者敵軍阻擋／手動換路續行、三隊完成仍需清後續敵軍；運糧換路缺人／敵軍逼近時保留備車進度、三批須逐次按發送；暫停恢復、兩關保存失敗重試、重整、18 關重玩零軍資。沿用清場僅剩一名弓兵接應、22→23 章末配樂、音樂／音效實際輸出與背景靜音回歸。
- 完整單元 299/299 通過（含既有第四章合法部署及正常戰鬥模擬）。修正前選將配樂斷言失敗；初次連續測試在凍結時鐘恢復後未等待渲染而卡於選兵選單，已停止該輪並補 100ms 渲染。第二輪另修正測試誤認重整會保留音樂開啟，並由 44px 斷言發現實際 32px 問題。最終六尺寸 66/66 通過（6.0 分鐘、零重試）；人工複核 320px 運糧 2／3、100% 備車與發送按鈕。
- 瀏覽器採 Chromium 320×568／667×375／768×1024／1024×768、WebKit 390×844／820×1180 模擬；UI 使用受控波次與阻路兵，接應及備車依正式計時完成，不等同實機或真人自然通關。修正提交 `25d427a` 已發布 main；[Pages 工作 43537057513](https://github.com/gm0621/pvz-web-prototype/actions/runs/43537057513) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，22/22 通過（3.1 分鐘、零重試）。人工複核正式手機運糧 2／3、發送按鈕、路線與配樂名稱。
- 本次完整檢查、修正、測試與線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=25d427a)。最後僅補交接結果，未另改前端。

## 第 17 關接應停滯與關卡／章末配樂（2026-11-14）

- 使用者回報第 17 關清敵後未過關，並要求章末與進關配樂不同；沿本次工作脈絡測試後直接發布。基底 `ff876e3`，已 fetch；分支 `codex/level17-music-fix`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現一種清場停滯：使者所選路線無友軍，即使其他路線尚有友軍仍停住。清完所有波次後自動轉往有存活友軍的安全路線，保留旅程進度；戰鬥中仍手動選路，沒友軍時明示派兵。保留三隊接應與清敵雙重條件，暫停不推進，沒有無條件清場通關。使用者後續回覆不記得當時使者隊數，因此不宣稱涵蓋其未提供的所有現場狀態。
- 原戰鬥全關使用同一錄音，且合成曲僅十關；改為 64 關變奏行軍旋律與 11 章較慢、無戰鼓的收尾曲，章末結算及尾聲自動切換；其他錄音與音樂關閉／背景靜音沿用。入口／模組快取 `dispatch-score-1`。
- 修正前接應單元 14/16，兩個新增回歸失敗；修正後完整單元 299/299 通過（含既有正常戰鬥模擬及第四章三種種子合法部署）。初版旋律有三組重複，已修正為 64 組獨立音符序列並驗證。
- 六尺寸首輪 47/48 通過（1.6 分鐘、零重試），WebKit 平板一項直接讀音量過早；改為輪詢音量實際生效，連同新增第 17／18 關與章末實際音訊輸出，六尺寸補驗 12/12 通過（12.5 秒、零重試）。共涵蓋 54 個案例，包含清場剩一名弓兵接應、暫停、保存失敗重試／重整、22→23 配樂銜接、音效／音樂靜音及單挑切曲。人工複核 320px 接應提示與路線按鈕。
- 瀏覽器裝置模擬；UI 清場／章末結算使用受控戰局，接應本身依正式計時完成；音訊以輸出波形驗證，不等同實機音質或真人完整通關。修正提交 `c0eb4a0` 已發布 main；[Pages 工作 43532731772](https://github.com/gm0621/pvz-web-prototype/actions/runs/43532731772) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，18/18 通過（1.0 分鐘、零重試），包含實際音訊輸出與存檔重整。人工複核正式平板接應提示、路線按鈕與使者位置。
- 本次修正、配樂更新、測試及正式驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=c0eb4a0)。最後僅補交接結果，未另改前端。

## 四／五路加高後完整操作複核（2026-11-13）

- 使用者授權檢查人物點選、兵卡部署、換路、技能、捲動、暫停及過關保存，手機平板通過後直接發布。基底 `376a7c5`，已 fetch；分支 `codex/multilane-controls-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現同路三名友軍疊在一起時刀兵遮住曹仁，觸控無法可靠選到後方個體。保留人物站位及直接點選，新增戰場下方「選擇場上友軍」選單，列出每名存活友軍與路線，同名小兵分開編號，以單位 ID 選取／換路；暫停、敵將介紹、單挑及結算時禁止操作。快取 `multilane-controls-1`。
- 補四／五路逐將觸控、同路三兵精確選取、刀兵單獨換路、技能 MP、跨畫面捲動、暫停與撤軍保存失敗重試／重整；另補兩名弓兵獨立調動。沿用改路數重玩與敵將預警／護衛撤軍回歸。測試初建語法漏括號已修正；暫停斷言等待下一個渲染 frame，不改遊戲時間設定。
- 單元 285/285 通過（含 468 場正常戰鬥模擬）；六尺寸 42/42 通過（2.8 分鐘、零重試），人工複核 320px 友軍選單、刀兵路線與曹仁技能 MP 顯示；正式站驗證見下方。裝置採瀏覽器模擬，部分 UI 戰局為受控狀態，不代表實機或真人自然通關。

- 修正提交 `e70ce56` 已發布 main；[Pages 工作 43372975808](https://github.com/gm0621/pvz-web-prototype/actions/runs/43372975808) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，14/14 通過（1.3 分鐘、零重試），人工複核正式平板兩名弓兵分路與選單顯示。
- 正式截圖發現 WebKit 選單偏矮，補高度斷言後本機重現實際 22px（min-height 未生效）。改為自訂選單外觀與明確 44px 高度，並更新 troop-controls.css 入口快取；六尺寸選兵／存檔與 44px 斷言補測 18/18 通過（1.5 分鐘、零重試），補充修正提交 `0a76f03` 已發布 main；[Pages 工作 43373881692](https://github.com/gm0621/pvz-web-prototype/actions/runs/43373881692) 成功、SHA 相符。74 份前端／圖集逐位元一致，正式手機 Chromium／平板 WebKit 最終 14/14 通過（1.2 分鐘、零重試），包含實際 44px 高度斷言；人工複核正式平板選單高度與兩名弓兵分路。
- 本次檢查、修正、測試及線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=0a76f03)。最後僅補交接結果，未另改前端。

## 四／五路使者、運糧與整備複核（2026-11-13）

- 使用者授權檢查各路任務條件、換路進度、暫停與過關保存，手機平板通過後直接發布。基底 `cee955f`，已 fetch；分支 `codex/multilane-logistics-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現使者選路仍限前三路，改為所有啟用戰線，自動接續路線也依四／五路循環。三隊使者／三批軍糧／三處整備目標數不變；整備仍對應第一至第三路，文字改用實際編號。任務按鈕重建比對戰線數，運糧駐守提示改為友軍，包含新兵種。快取 `multilane-logistics-1`。
- 單元補第四／五路使者接受選路、進度保留、三隊完成不重複，以及運糧／整備友軍離開、敵軍逼近與暫停不推進，285/285 通過，含既有 468 場正常戰鬥模擬。
- UI 檢查第 35／36／46 四路與第 48／49／52 五路，正常任務計時、點選換路後中斷／恢復、敵軍阻擋、暫停、任務先完成但不得提前過關、結算保存失敗重試與重整；首輪六尺寸 33/36 通過；3 項五路整備在橫向手機／Chromium 平板點不到于禁，追查為 flex 戰場被壓到約 225px、相鄰武將遮擋。補四／五路最低高度 440／540px，並補重玩改路數按鈕重建測試；六尺寸五路整備重測及四路重玩改五路共 12/12 通過（1.3 分鐘、零重試），原 3 項失敗均已修復；合計涵蓋 42 個六尺寸案例。人工複核平板五路人物分離與整備標示。正式站驗證見下方。UI 使用受控敵軍波次與位置，任務本身未強制完成；裝置為瀏覽器模擬，不代表實機或真人自然通關。

- 修正提交 `992f466` 已發布 main；[Pages 工作 43364770006](https://github.com/gm0621/pvz-web-prototype/actions/runs/43364770006) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式站首輪因對話中斷停止，確認程序結束後重跑，手機 Chromium 390×844／平板 WebKit 820×1180 最終 14/14 通過（3.8 分鐘、零重試）。人工複核正式平板五路人物分離、整備標示與完成條件。
- 本次檢查、修正、測試及線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=992f466)。最後僅補交接結果，未另改前端。

## 四／五路敵將預警與撤軍複核（2026-11-13）

- 使用者授權檢查敵將預警、換路避傷、不同隊伍、暫停與撤軍，手機平板通過後直接發布。基底 `0d02ad9`，已 fetch；分支 `codex/multilane-boss-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 四／五路範圍只有第 40 關淳于瓊有實際敵將（強化號令）；其他多路關卡為 noBoss，不增加虛構敵將。重現第四路預警顯示「上路、undefined 路」，改用共用 laneLabel；號令提示由「守住三路」改為各路。快取 `multilane-boss-1`。
- 單元補六位武將在四路號令預警中換路、暫停不推進、敵軍全域強化仍成立；四／五路六將閃過已蓄勢普通攻擊、換路冷卻與滿路限制。279/279 通過，含既有 468 場正常戰鬥模擬。號令不是直接傷害技能，換路不會取消全軍強化。
- UI 補第四路激怒預警跨接第一路、紅色路線、暫停／恢復及點選換路，第 58 四路／60 五路不同領隊與護衛、缺將提示、全軍撤離中暫停及過關保存；沿用技能重玩／強化解鎖與兵種撤軍檢查。六尺寸 42/42 通過（2.4 分鐘、零重試），人工複核 320px 預警與第四路換至第二路；正式站驗證見下方。瀏覽器為裝置模擬；UI 使用受控敵將位置／波次與任務狀態，不代表真人自然通關。

- 修正提交 `6008b80` 已發布 main；[Pages 工作 43361648705](https://github.com/gm0621/pvz-web-prototype/actions/runs/43361648705) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，14/14 通過（1.7 分鐘、零重試），人工複核正式平板第四路號令預警與于禁換至第二路。
- 本次檢查、修正、測試及線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=6008b80)。最後僅補交接結果，未另改前端。

## 四／五路戰鬥平衡複核（2026-11-13）

- 使用者授權檢查敵軍路線、兵種、技能／MP、撤軍與過關條件，手機平板通過後直接發布。基底 `bcb4ef0`，已 fetch；分支 `codex/multilane-balance-audit`；保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現四路盾兵固定第四路、疾行兵只對三路取餘數的分布偏斜。普通波次每輪走遍各路，後續輪次移動起點；多路突襲依關卡／波次選擇另一條啟用路線。修正突襲、突破、撤軍提示，快取 `multilane-balance-1`。保留三路排程與所有兵種／技能數值。
- 初版只改突襲取餘數仍未涵蓋第五路；曾嘗試按關卡改五路首輪起點，468 場中有 6 場固定部署策略失敗，故保留首輪由第一路開始，改為後續輪替。最終修正前後各 468 場 Lv.1／零兵器／兩種兵種搭配／三種種子均完成，正常資源與傷害、不強制結算；詳見選將規格的平衡表。這不是玩家勝率或所有陣容的平衡保證。
- 最終單元 277/277 通過（含 468 場模擬）；最終六尺寸 66/66 通過（2.6 分鐘、零重試），人工複核 320px 五路敵軍與突襲提示；正式站驗證見下方。首輪 MP UI 測試把牆鐘秒數當戰鬥秒數，已依既有 0.7 倍戰鬥時鐘調整等待；未修改遊戲速度。裝置為瀏覽器模擬，UI 另含受控波次／撤軍測試。

- 修正提交 `7ba8cec` 已發布 main；[Pages 工作 43360341870](https://github.com/gm0621/pvz-web-prototype/actions/runs/43360341870) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，22/22 通過（2.1 分鐘、零重試），人工複核正式平板五路戰場、突襲提示與兵卡。
- 本次檢查、修正、測試及線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=7ba8cec)。最後僅補交接結果，未另改前端。

## 選將與成長跨章／三軍複核（2026-11-13）

- 使用者授權檢查各章銜接、三軍切換、重玩經驗與獨立強化、四／五路營地與存檔，手機平板通過後直接發布。基底 `3de3cff`，已 fetch；分支 `codex/roster-chapter-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現五路敗戰提示固定寫「三路」，改為依本場實際戰線顯示三／四／五路；快取更新 `roster-chapters-1`。目前未發現成長或兵器跨人物／跨軍隊混用。
- 新增非預設隊伍的 11 個章節／軍隊邊界，驗證人物經驗、兵器、解鎖、營地與重整；四／五路重玩零軍資但出戰者獲經驗、結算保存失敗重試、營地交易失敗回滾及再次重玩。另補同一存檔由曹軍五路往返孫／劉軍再回曹軍的累積成長，沿用全 64 關連續與亂序重玩回歸。
- 單元 272/272 通過；六尺寸 84/84 通過（2.2 分鐘、零重試）；手機 Chromium／平板 WebKit 同存檔三軍往返及全 64 關連續／亂序重玩回歸 30/30 通過（4.2 分鐘、零重試）。正式站驗證見下方。人工複核 320px 五路戰後武器商與購買結果。瀏覽器為裝置模擬，UI 結算使用受控戰局，不代表實機或真人自然通關。

- 修正提交 `5162f65` 已發布 main；[Pages 工作 43358595493](https://github.com/gm0621/pvz-web-prototype/actions/runs/43358595493) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，30/30 通過（3.4 分鐘、零重試），人工複核正式平板五路戰後營地武器商與購買結果。
- 本次檢查、修正、測試及線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5162f65)。最後僅補交接結果，未另改前端。

## 選將與成長完整複核（2026-11-13）

- 使用者授權檢查換將／獨立強化、經驗解鎖、MP、撤軍、多戰線與新兵種，手機平板通過後直接發布。基底 `36ca5ca`，已 fetch；分支 `codex/hero-roster-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現同隊伍同等級重玩後技能按鈕仍引用上一場戰局，按下不扣 MP／不施放；技能面板現在比對戰局物件，重新建立按鈕並重設選取追蹤。另重現夏侯淵連射按敵人生成順序選目標，改為依距離取最近者。入口與模組快取更新 `roster-audit-1`。
- 補同隊伍敗戰重試、三將換位置仍保持不同兵器等級、Lv.2→3 經驗保存失敗重試／重整解鎖、未出戰者不加經驗，以及四／五路缺于禁護衛與三種增援未撤回時不得過關。沿用既有 MP／暫停／召回／圖鑑與全部招式測試。
- 單元 272/272 通過；兩項修正都有修正前失敗證據。最初重玩案例的寬鬆選擇器撞到技能橫幅，已限定兵卡，再確認實際技能不扣 MP。六尺寸 48/48 通過（1.8 分鐘、零重試），含 Chromium 四尺寸與 WebKit 手機／平板；人工複核 320px 五路撤軍結算與按鈕，正式站驗證見下方。瀏覽器為裝置模擬，受控 UI 戰局不等同真人自然通關。

- 修正提交 `5f567cc` 已發布 main；[Pages 工作 43356597147](https://github.com/gm0621/pvz-web-prototype/actions/runs/43356597147) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，16/16 通過（1.6 分鐘、零重試），人工複核手機 Lv.3 技能與 MP／冷卻。
- 本次檢查、修正、測試及線上驗證已完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=5f567cc)。最後僅補交接結果，未另改前端。

## 曹操軍選將、成長、MP 技能與多戰線（2026-11-13）

- 使用者明確選擇本次全部完成：曹仁／夏侯淵／于禁可出戰、戰前選將、人物經驗等級與獨立兵器、被動／手動主動技、MP、新兵種及四／五路；手機平板通過後直接發布。基底 `a72f7eb`，已 fetch；分支 `codex/hero-roster-growth`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 曹操軍六選三；第 35／47 關後可選四／五路及四／五將，保留三路。新增盾兵、刀兵、伏兵。角色按人物 ID 保存，舊曹軍三欄遷入原三將，新三將從零；劉備／孫堅保留原玩法和強化。撤軍使用選定隊伍的第一／第三位職責，運糧與守補給檢查全部啟用戰線。
- 六將各有被動與兩個 MP 主動技，Lv.3 解鎖第二技；MP／冷卻隨戰鬥時鐘，退場不重置，沒有目標不扣攻擊技 MP。僅實際出戰者增加經驗，同次結算只計一次；失敗保存可重試，購買／選將失敗回滾。技能說明同步選將、戰場、營地、圖鑑（72 人）。詳見 [規格與史料／素材紀錄](hero-roster-growth.md)。
- imagegen 產出兩張透明 3×3 友軍圖集，已加入專案；快取更新 `roster-growth-1`。手機首輪修正新兵卡未套用圖集，技能區改為一次選看一位，顯示效果／MP／冷卻。
- 單元 271/271 通過，含新六將各招式、遷移／成長／失敗交易、護盾／MP／召回與 12 個新隊伍合法部署模擬（三／四／五路）。六尺寸首輪新功能 18/18 通過；補 Lv.3 與圖鑑操作後最終矩陣 24/24 通過（44.2 秒、零重試），全 64 關連續／亂序重玩與跨章保存回歸手機 Chromium／平板 WebKit 28/28 通過（4.2 分鐘）。人工複核窄手機主動技與平板新將／兵卡，補強未就緒技能的文字對比，WebKit 平板補驗 1/1 通過（5.2 秒）。瀏覽器為裝置模擬；受控 UI 結算不等同真人自然通關或完整平衡驗證。
- 功能提交 `71acd5b` 已發布 main；[Pages 工作 43354052997](https://github.com/gm0621/pvz-web-prototype/actions/runs/43354052997) 成功、SHA 相符。74 份前端／圖集逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，新功能 8/8 通過（49.4 秒、零重試）。首次截圖尚在載圖，補測試等待圖集解碼後，正式手機／平板 Lv.3 與圖鑑 2/2 通過（41.7 秒），人工確認新三將、兵卡與技能畫面正常，無須再改前端。
- 本次全部授權範圍已實作、測試、發布並線上驗證；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=71acd5b)。最後僅補交接紀錄與截圖等待檢查。後續可根據小朋友實玩回饋調整平衡，尚無真人勝率資料。

## 第 41～46 關與獨立強化複核（2026-11-13）

- 使用者授權檢查第七章接第八章、河北／鄴城、強化／技能介紹、營地與保存，手機平板通過後直接發布。基底 `229f470`，已 fetch；分支 `codex/hero-eight-upgrades-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 新增 40→41→46→47 連續銜接：六關曹操三將獨立強化、技能介紹凍結戰局、逐關購買與失敗回滾、最終保存失敗重試、重整及重玩零獎勵；劉備／孫堅軍等級不變。
- 沿用六關任務、行軍、營地與圖鑑唯讀，第四～八章史料時間軸、六關劇情往返及勝敗營地逐句頭像比對；新增鄴城三處整備中途開技能介紹暫停恢復。舊地圖 58／圖鑑 66 改為現行 64／71；規格同步第 46→47 關銜接、上限與各軍獨立強化。
- 單元 254/254 通過，含六關三種種子的合法部署引擎模擬。六尺寸首輪 60/66 通過（5.0 分鐘）；6 項舊營地頭像測試直接掛載營地，缺少 armyWeapons 欄位，未走正式入口的 normalizeProgress。改用相同正規化後，六尺寸補驗 6/6 通過（24.9 秒、零重試），無須修改遊戲程式。六尺寸為 320×568、667×375、768×1024、1024×768 Chromium，390×844／820×1180 WebKit；人工複核窄手機鄴城戰後劇情與按鈕。裝置為瀏覽器模擬，任務 UI 含受控戰局，非實機或完整自然通關。
- 檢查提交 `dc16227` 已發布 main；[Pages 工作 43343948645](https://github.com/gm0621/pvz-web-prototype/actions/runs/43343948645) 成功、SHA 相符。70 份前端檔案逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，22/22 通過（3.3 分鐘、零重試）。人工複核正式平板第 46 關重玩結算、零獎勵及營地入口。
- 本次未發現需修改遊戲程式的新問題；回歸測試、規格更新、發布與線上驗證完成。前端沿用 `d318602`；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=dc16227)。最後僅補本段交接驗證紀錄。

## 第 35～40 關與獨立強化複核（2026-11-13）

- 使用者授權檢查第六章接第七章、官渡／烏巢、強化／技能介紹、營地與保存，手機平板通過後直接發布。基底 `e2313eb`，已 fetch；分支 `codex/hero-seven-upgrades-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 新增 34→35→40→41 連續銜接：六關曹操三將獨立強化、技能介紹與暫停、逐關購買、購買失敗回滾、最終保存失敗重試、重整及重玩零獎勵；劉備／孫堅軍等級不變。
- 沿用六關逐頁人物、行軍、任務、營地對話及圖鑑唯讀檢查，補官渡部分補給進度與烏巢軍旗催陣預警期間開技能介紹凍結戰局。舊地圖 58／圖鑑 66 改為現行 64／71；規格同步第 40→41 關銜接、現有上限與各軍獨立強化。
- 單元 254/254 通過，含六關三種種子的合法部署引擎模擬。六尺寸 48/48 通過（3.0 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844／820×1180 WebKit。人工複核窄手機烏巢劇情與操作。裝置為瀏覽器模擬，任務 UI 含受控戰局，非實機或完整自然通關。
- 檢查提交 `e41f110` 已發布 main；[Pages 工作 43339864492](https://github.com/gm0621/pvz-web-prototype/actions/runs/43339864492) 成功、SHA 相符。70 份前端檔案逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，16/16 通過（2.5 分鐘、零重試）。人工複核正式平板烏巢行軍圖、曹操／淳于瓊頭像與返回操作。
- 本次未發現需修改遊戲程式的新問題；回歸測試、規格更新、發布與線上驗證完成。前端沿用 `d318602`；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=e41f110)。最後僅補本段交接驗證紀錄。

## 第 29～34 關與獨立強化複核（2026-11-13）

- 使用者授權檢查第五章接第六章、宛城撤軍、呂布被俘、強化／技能介紹、營地與保存，手機平板通過後直接發布。基底 `4958445`，已 fetch；分支 `codex/hero-six-upgrades-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 新增 28→29→34→35 連續銜接：六關曹操軍三將獨立強化、技能介紹與暫停、逐關兵器購買與失敗回滾、最終保存失敗重試、重整及重玩零獎勵；其他軍隊強化保留。另補宛城缺曹洪、增援未撤回與重新下令撤離，確認張繡仍存活。
- 沿用六關史料／行軍／任務／營地／圖鑑唯讀與保存，以及張繡／橋蕤／呂布技能傷害、呂布被俘效果暫停且清退餘兵才過關。舊測試地圖 58／圖鑑 66 改為現行 64／71；第六章規格同步第 35 關銜接與各軍獨立強化。
- 單元 254/254 通過（含第六章三種種子的合法部署引擎模擬）；六尺寸 54/54 通過（3.2 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844／820×1180 WebKit。人工複核窄手機呂布被俘及餘兵提示。裝置為瀏覽器模擬，任務 UI 含受控戰局，非實機或完整自然通關。
- 檢查提交 `2d0ba49` 已發布 main；[Pages 工作 43338232235](https://github.com/gm0621/pvz-web-prototype/actions/runs/43338232235) 成功、SHA 相符。70 份前端檔案逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，18/18 通過（2.6 分鐘、零重試）。人工複核正式平板宛城撤離結算、軍資保存與營地入口。
- 本次未發現需修改遊戲程式的新問題；回歸測試、規格更新、發布與線上驗證完成。前端沿用 `d318602`；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=2d0ba49)。最後僅補本段交接驗證紀錄。

## 第 23～28 關與獨立強化複核（2026-11-12）

- 使用者授權檢查第五章完整流程、孫堅切回曹操、呂布技能／撤軍、獨立強化／技能介紹、營地與保存，手機平板通過後直接發布。基底 `fa595c8`，已 fetch；分支 `codex/hero-five-upgrades-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 新增 22→23→28→29 連續銜接：曹／孫不同強化等級、六關曹操三將技能介紹與暫停、逐關各武將購買及失敗回滾、最終保存失敗重試、重整、跨章與重玩零獎勵。另補濮陽缺曹洪、增援未撤回與重新下令撤離，確認呂布存活。
- 沿用六關小說／史料／行軍圖／任務／營地／保存，以及呂布兩種激怒技能危險路線、實際傷害、火焰持續與換路避傷測試。舊測試地圖總數 58 改為現行 64；第五章規格同步目前章末接第 29 關與各軍獨立強化。
- 單元 254/254 通過。初輪新增撤軍測試在關閉技能介紹後未推進模擬時鐘，兵卡未取得下一幀更新；補等待 close 狀態與 100ms 畫面更新後重跑完整六尺寸。未因此改遊戲程式。最終六尺寸 60/60 通過（3.4 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844／820×1180 WebKit；人工複核窄手機濮陽撤軍結算。正式站驗證見下方。裝置為瀏覽器模擬，任務 UI 含受控戰局，非實機或完整自然通關。

- 第五章檢查提交 `326eb1f` 已發布 main；[Pages 工作 43249543021](https://github.com/gm0621/pvz-web-prototype/actions/runs/43249543021) 成功、SHA 相符。70 份前端檔案逐位元一致。正式手機 Chromium 390×844／平板 WebKit 820×1180 首輪 19/20 通過（2.7 分鐘）；手機第 23 關的 history-view.mjs 與 first-guide.mjs 請求回應 HTTP 503，未完成初始化。未改程式或斷言，單 worker 補驗 1/1 通過（6.5 秒、零重試）。人工複核正式手機呂布兩路火焰提示。
- 本次未發現需修改遊戲程式的新問題；回歸測試、規格更新、發布與線上驗證完成。前端沿用 `d318602`；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=326eb1f)。最後只補交接驗證紀錄；首次寫入因文字編碼失敗，已補寫完成。

## 第 19～22 關完整流程複核（2026-11-12）

- 使用者授權檢查曹操軍切換孫堅軍、徐榮撤軍、武將技能／獨立強化、營地與過關保存，手機平板通過後直接發布。基底 `ac443a3`，已 fetch；分支 `codex/hero-four-finale-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 新增 19→20→21→22→23 連續流程：曹／孫兵器獨立、技能介紹預設軍隊、徐榮存活撤離、赤幘誘敵、華雄不觸發虛構單挑、洛陽三處實際整備計時、各軍營地人物、購買失敗重試、最後通關寫入失敗重試、重整進度與重玩零獎勵。覆核曹操軍已滿三階時，孫堅仍從零階購買，章末切回曹操軍保留原等級。
- 沿用徐榮／華雄普通與激怒預警、換路避傷、缺護衛／尚有友軍未撤的提示、暫停與重玩；三軍招式數值與洛陽受阻／切換／恢復測試。修正第四章規格中過時的共用兵器敘述；目前未發現需改動遊戲程式的新問題。
- 單元 254/254 通過（含第四章三種種子合法部署引擎模擬）。六尺寸首輪 53/54 通過（4.0 分鐘、零重試）；窄手機連續流程在載入本機引擎時發生 ECONNRESET，尚未進入遊戲。未改程式或斷言，單 worker 補驗 1/1 通過（26.2 秒、零重試）。六尺寸為 320×568、667×375、768×1024、1024×768 Chromium，390×844／820×1180 WebKit；正式站驗證見下方。人工複核橫向手機孫堅重玩撤軍結算及零獎勵。裝置採瀏覽器模擬，UI 任務含受控戰局，非實機或完整自然通關。
- 檢查提交 `7be3a4e` 已發布 main；[Pages 工作 43244130631](https://github.com/gm0621/pvz-web-prototype/actions/runs/43244130631) 成功，SHA 相符。70 份前端模組／樣式／入口逐位元一致（首次比對遇 HTTP 503，降低併發補驗成功）。正式手機 Chromium 390×844／平板 WebKit 820×1180，18/18 通過（2.6 分鐘、零重試）。人工複核正式平板徐榮技能預警。
- 本次未發現需修改遊戲程式的新問題；新增回歸測試、更新規格及發布後驗證完成。前端沿用 `d318602`；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=7be3a4e)。最後僅補本段交接紀錄。

## 三軍強化與第 17、18 關完整檢查（2026-11-12）

- 使用者授權檢查三軍切換、九位武將強化、技能介紹、第 17／18 關操作及保存，手機平板測試後直接發布。基底 `a574844`；已 fetch，分支 `codex/hero-coalition-audit`，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現技能介紹在頁面切離後，關閉介紹會意外恢復戰鬥。修正為保留離頁／背景暫停，需玩家再按繼續；另對全螢幕關閉後立即重開的對話框忽略延遲 close 事件，避免介紹仍開著時戰局推進。只改技能介紹與入口快取 `coalition-audit-1`，經濟與任務條件不變。
- 新增三組瀏覽器測試：頁面中斷及全螢幕對話框重掛載；第 17 關三路接應、技能介紹凍結整份戰局、通關寫入失敗重試並重整進第 18 關；九位武將不同強化等級、營地顯示、三軍往返及重整保存。沿用第 18 關三次實際發車與獨立強化舊存檔測試。
- 單元 254/254 通過（含第 17／18 關三種種子的合法部署引擎模擬）。完整六尺寸首輪 35/36 通過（2.9 分鐘）；唯一失敗為窄手機在非同步 close 事件完成前讀取暫停狀態，測試改為等待狀態更新。窄手機三輪補測 6/6 通過（19 秒），六尺寸暫停／外觀補測 12/12 通過（25.1 秒）；三軍招式、人物、營地及單挑手機 Chromium／平板 WebKit 回歸 12/12 通過（27.1 秒），皆零重試。人工複核橫向手機第 17 關結算。瀏覽器為裝置模擬，接應／運糧 UI 含受控戰局，不宣稱真人自然通關或實機測試。
- 已提交並發布 `d318602`；[Pages 工作 43232921959](https://github.com/gm0621/pvz-web-prototype/actions/runs/43232921959) 成功，SHA 相符。三份修改前端及原入口共四份正式檔案逐位元一致。正式手機 Chromium 390×844／平板 WebKit 820×1180，12/12 通過（1.6 分鐘，零重試），包含全部六組流程。
- 本次檢查、修正、測試、發布與線上驗證完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=d318602)。最後只補交接紀錄，不再改前端。

## 討董畫面、獨立強化、技能介紹與第 18 關（2026-11-12）

- 使用者回報曹操軍弓兵變色、董卓軍倒退、換軍沿用強化、缺技能介紹及第 18 關清敵後未過關。基底 `2b721bd`，分支 `codex/hero-coalition-fixes`；保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 移除整張弓兵圖的換色濾鏡，恢復自然膚色與原圖；董卓軍朝右圖集改為朝左顯示，保留兗州／袁軍原本朝左的圖集。退場圖也依原始朝向處理。
- 使用者明確選擇：舊三欄強化保留給劉備、關羽、張飛；曹操與孫堅軍從零開始。新增 `armyWeapons.cao/sun`，每軍三將獨立，戰鬥、營地、購買與保存使用同一查詢；失敗購買回滾。軍資與行囊仍共用。
- 新增戰場「武將技能介紹」，可切換三軍查看九位出戰武將頭像、招式、冷卻與學會關卡；開啟暫停，關閉恢復先前暫停狀態。說明兵器強化與自動招式差別。
- 第 18 關仍需三批運糧；補上清敵後尚未完成、缺哪一路接應、敵軍阻擋及備車完成發送的明確指示。未把清敵直接改成勝利；已驗證三路駐守、三次發送後結算及保存。
- 單元 254/254 通過；六尺寸新增瀏覽器測試 18/18 通過（1.5 分鐘，零重試）。初輪測試等待未計入戰鬥 0.7 倍速，已調整測試等待。人工檢視窄手機技能介紹。另手機 Chromium／平板 WebKit 回歸 46/46 通過（4.5 分鐘，零重試），包含全 64 關連續銜接、亂序重玩、三軍招式、11 個跨章邊界、營地交易與最終關存檔。測試為裝置模擬、含受控戰局，非實機或完整自然通關。
- 修正提交 `3aaa939` 已發布 main；[Pages 工作 43229166767](https://github.com/gm0621/pvz-web-prototype/actions/runs/43229166767) 成功、SHA 相符。正式站修改前端與原入口共 33 份逐位元一致；正式手機 Chromium 390×844／平板 WebKit 820×1180，6/6 通過（1.2 分鐘，零重試）。人工複核手機第 18 關結算與平板技能介紹。
- 本次修正、測試、發布與線上驗證已完成；[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=3aaa939)。最後僅補交接驗證紀錄，不改前端。


## 第十一章完整流程檢查（2026-11-12）

- 使用者授權檢查第十一章六關、58→59、江陵撤守、人物／圖鑑／行軍／營地／存檔與手機平板，有問題修正、測試後直接發布。基底 `2cea9f8`，分支 `codex/hero-eleven-review`，fetch 相符；保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 沿用完整六關與人物逐句測試，新增六關地圖目前位置、捲到底觸控返回、重開回頂端；江陵撤守驗證暫停禁止下令、缺護衛不能完成、晚增援仍須撤回、全員回位後保全撤離並保存 80 軍資。
- 單元 252/252 通過；六尺寸完整矩陣 120/120 通過（8.7 分鐘、零重試、兩 worker）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。涵蓋六關、58→59、逐句頭像／圖鑑、歷史小檔案、營地／購買／重整、最終保存與新增地圖／撤守邊界。
- 正式站 35 份相關前端與原入口逐位元相符；手機 Chromium 390×844／平板 WebKit 820×1180，40/40 通過（6.8 分鐘、零重試、兩 worker）。線上臨時測試副本的六關長案例時限設為 240 秒，避免已知網路重整時間累積，不改斷言或遊戲。人工複核橫向手機及正式平板江陵撤守結算、軍資與營地入口。
- 本次未發現需修改遊戲程式的新問題，只新增回歸測試與交接文件（提交 `62bd91e`）。正式遊戲沿用已發布、且本次重新驗證的 `b7388cc` 前端；未修改存檔、經濟、人物或史實結局。首次寫入最終交接摘要因文字編碼失敗，已補正本段驗證紀錄。
- 測試為瀏覽器裝置模擬，任務 UI 含受控戰局，非實機或真人自然通關。


## 第十一章江陵與關中（2026-11-12）

- 使用者授權新增 59～64 關、沿史實、保留頭像／行軍／營地、更新圖鑑，手機平板測試後直接發布。基底 `6f3f306`，分支 `codex/hero-chapter-eleven`；已 fetch，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 新六關為譙縣整備、江陵撤守、鄴城新訊、潼關相持、渡河接應、渭南戰後（209～211）。江陵切到留守消息，曹操未回城；曹仁撤守，馬超韓遂敗退均保留。詳見 [規格](hero-history-chapter-eleven.md)。
- 新五人圖集與 71 人圖鑑；曹丕改為普通冠帽。64 關上限、十一章標題、史料時間軸與分段路線同步。兵卡與營地經濟不變，快取 `chapter-eleven-1`。
- 單元 252/252 通過，含新六關三種種子合法部署。初輪失敗均為舊上限／名單期待，已更新。初次瀏覽器啟動因沙盒禁止本機埠失敗；以已授權測試權限執行。
- 首輪窄手機 15/16 通過（1.4 分鐘）；新營地資料誤用不支援的「說書人」發言者，畫面回退曹洪，已改由曹洪講述，避免資料與畫面不一致。修正後窄手機 16/16 通過（1.5 分鐘）。人工檢視發現關中地圖範圍太大，已按分段縮小視窗。最終六尺寸 108/108 通過（6.8 分鐘、零重試，兩 worker）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。單元重測 252/252 通過；人工複核窄手機渭南地圖與 WebKit 平板曹丕圖鑑。
- 手機 Chromium／平板 WebKit 回歸 80/82 通過（7.4 分鐘）；兩項為舊劇情發言者白名單缺新五人，已更新，針對性補驗 2/2 通過（2.6 秒、零重試）。其餘涵蓋全 64 關連續銜接、亂序重玩、十一個跨章／換軍保存邊界、第十章六關、前十章地圖與原入口／戰鬥動畫。本機驗證完成，發布及線上驗證續記於下方。
- 已提交 `b7388cc` 並推送 main；[Pages 工作 43194407745](https://github.com/gm0621/pvz-web-prototype/actions/runs/43194407745) 成功，部署 SHA 相符。新增／修改前端（含頭像 PNG）及原入口共 35 份，正式站逐位元符合提交。
- 正式站手機 Chromium 390×844／平板 WebKit 820×1180 原輪 35/36 通過（7.5 分鐘、零重試）；手機六關道具測試在第 63 關重整等待超過 120 秒時限，當時操作效果檢查已通過。在臨時線上測試副本把此案例時限提高至 240 秒後，單 worker 補驗 1/1 通過（58.9 秒、零重試），未修改遊戲程式。涵蓋新六關、58→59、逐句頭像、71 人圖鑑、行軍動畫／地圖／暫停、營地交易、最終結算／重玩／存檔失敗恢復。
- 人工複核正式手機江陵曹仁與曹洪對話、正式平板渭南行軍圖。開發、修正、測試、發布與線上驗證已完成。[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=b7388cc)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=b7388cc)；內建 imagegen 提示與素材見 [美術紀錄](hero-chapter-eleven-art.md)。
- 裝置採瀏覽器模擬；任務 UI 測試含受控戰局，不等於實機或真人自然通關。


## 第十章完整流程檢查（2026-11-12）

- 使用者授權檢查第十章六關、52→53、赤壁撤軍、人物／圖鑑／行軍／營地／保存與手機平板，有問題修正、測試後直接發布。基底 `e4b13dd`，分支 `codex/hero-ten-audit`；fetch 相符，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現窄手機開啟長行軍圖時「目前位置」位於畫面外；把位置與現代地名移至地圖上方，返回標題列設為 sticky，捲至底部仍可直接返回。另在每次開圖時重設捲動位置，避免固定返回列使重開仍停在底部。修改 HTML／CSS、開圖邏輯及相依入口共五份前端，地理節點、路線與戰局不變，快取 `ten-audit-1`。
- 新增兩項瀏覽器補驗：六關初次及重新開圖即見目前位置、捲到底後真實觸控返回；赤壁暫停時不得下令，缺曹洪或增援未撤回不得結算，全部撤回後保全撤離並保存 80 軍資。
- 初次重現地圖案例失敗；中間編輯誤漏位置容器，立即恢復。撤軍測試假時鐘需在暫停／恢復後推進 100ms 更新畫面，已修正測試等待，未改戰鬥計時。重開地圖保留底部位置亦先重現失敗後修正；中止中間版矩陣。最終窄手機補驗 2/2 通過（31.3 秒、零重試），單元 245/245 通過；人工確認目前位置在長地圖上方。六尺寸完整矩陣 118/120 通過（16.9 分鐘）；兩個 WebKit 撤軍長案例超過預設 30 秒，快照已顯示正確任務提示。將該案例時限設為 90 秒後，六尺寸撤軍補測 6/6 通過（3.5 分鐘、零重試），未改遊戲邏輯。前九章手機／平板地圖回歸 18/18 通過（1.0 分鐘、零重試）。發布前 fetch 確認 main 仍為 e4b13dd，差異檢查通過。
- 修正提交 `c35e3ab` 已推送 main；[Pages 工作 43187431867](https://github.com/gm0621/pvz-web-prototype/actions/runs/43187431867) 成功，部署 SHA 相符。五份修改前端及原入口共六份檔案，正式站逐位元符合提交。
- 正式站手機 Chromium 390×844／平板 WebKit 820×1180：40/40 通過（10.9 分鐘、零重試），涵蓋 52→53、六關任務、人物／圖鑑／路線、營地、重玩、保存失敗恢復、長圖觸控返回及撤軍邊界。人工確認手機地圖及平板保全撤離結算畫面。
- 已完成本次檢查、修正、發布及線上驗證。[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=c35e3ab)。
- 裝置為瀏覽器模擬，任務流程含受控戰局，非實機或真人自然通關。


## 第十章荊州與赤壁（2026-11-12）

- 使用者授權新增第 53～58 關、同步圖鑑、手機／平板通過後直接發布。基底 `3d4f7c8`，分支 `codex/hero-chapter-ten`；fetch 相符，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 208 年六關：鄴城整軍、襄陽歸降、長坂消息、江陵備糧、江上聯盟、赤壁撤軍。最後使用保全撤離，不改寫曹軍敗戰；詳見 [規格](hero-history-chapter-ten.md)。
- 六位新人物頭像與圖鑑、58 關上限、十章顯示、歷史小檔案、南方行軍與舊存檔已接入；跨軍敘事補登記劉備、張飛、程普、黃蓋。快取 `chapter-ten-1`。
- 單元 245/245 通過，包含新六關各三種種子的合法部署，以及撤離的存活／全員回位／暫停條件。首輪失敗為舊關卡／人物上限與地圖範圍預期，已依新內容更新。
- 窄手機首輪發現長坂對方頭像缺劉備登記，已修正；地圖測試仍期待第九章路線，已新增第十章期待。中止中間版測試後重跑；第二輪 17/18 通過，撤離測試只推進 23 秒牆鐘（約 16.1 秒戰鬥時間），不足 18 秒接應，已調整測試等待並重跑，不改遊戲計時。最終窄手機 18/18 通過（1.8 分鐘、零重試），六尺寸 108/108 通過（13.9 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。人工複核窄手機赤壁黃蓋／周瑜對話、平板趙雲／劉備對話、WebKit 手機魯肅圖鑑。手機／平板舊章回歸原輪 88/90 通過（13.0 分鐘）。兩個失敗為亂序重玩結尾仍期待舊 52 關軍資 3,740，改為 58 關 4,220（初始 4,640 扣本案例購買 420）；逐關交易、進度與庫存檢查均通過，修正後針對性補測 2/2 通過（2.2 分鐘、零重試）。回歸涵蓋全 58 關連續銜接、亂序重玩、十個跨章／換軍保存邊界、第九章六關、前九章地圖、原入口及動畫／版面。瀏覽器為隔離存檔與受控戰局，非真人自然通關或實機。


- 發布前重新 fetch，遠端 main 仍為基底 `3d4f7c8`。本機開發、修正與驗證完成。
- 第十章已提交 `89a5849` 並推送 main；[Pages 工作 43177247947](https://github.com/gm0621/pvz-web-prototype/actions/runs/43177247947) 成功，部署 SHA 相符。35 份新增／修改前端（含人物 PNG）及原入口共 36 份檔案，正式站逐位元符合提交。
- 正式站手機 Chromium 390×844／平板 WebKit 820×1180 36/36 通過（10.1 分鐘、零重試），包含六關任務、保全撤離、52→53、營地、購買、結算／重玩、保存失敗恢復、66 人圖鑑、逐句頭像、路線與實際觸控事件。人工確認正式手機通關首頁顯示第十章與新章重玩入口。
- 本次開發、修正、測試、發布與線上驗證全部完成。[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=89a5849)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=89a5849)。頭像與內建 imagegen 提示見 [美術紀錄](hero-chapter-ten-art.md)。裝置為瀏覽器模擬，非實體手機／平板；新關合法出兵由單元測試驗證，完整銜接採受控戰局。

## 第九章完整流程檢查（2026-11-12）

- 使用者要求檢查第八章接第九章、六關、人物／圖鑑／行軍／營地／存檔與手機平板，發現問題修正、測試後直接發布。基底 `2345478`，分支 `codex/hero-nine-audit`；已 fetch，遠端相符，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 沿用既有六關完整案例，新增真正觸控事件檢查：六關行軍動畫自然抵達與略過、反覆開關地圖、保留原暫停狀態及 Escape 返回；藥包／糧袋寫入失敗時庫存與戰鬥效果不變、重試儲存不額外給效果，恢復後使用及重整驗庫存。
- 單元 237/237 通過；窄手機補驗 2/2 通過（26.2 秒）。首輪地圖關閉後立即讀取暫停狀態，因測試假時鐘尚未處理瀏覽器 close 事件而失敗；推進 100ms 處理事件後符合預期，未修改遊戲程式。
- 六尺寸 108/108 通過（12.5 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。涵蓋 46→47、六關任務／劇情／營地／購買／重整、最終結算及保存失敗回復、60 人圖鑑與逐句人物、歷史小檔案、路線／對手，以及新增觸控案例。
- 人工複核窄手機柳城地圖、平板高幹對話與 207 年小檔案、WebKit 手機公孫康圖鑑及平板柳城行軍圖，未發現新產品問題。正式站 36 份相關前端與本機逐位元一致。裝置為瀏覽器模擬，任務流程含受控戰局，非實機或真人自然通關。正式站手機 Chromium 390×844／平板 WebKit 820×1180 36/36 通過（10.0 分鐘、零重試），涵蓋同套完整流程與新增觸控補驗。
- 本次未修改遊戲程式，只新增測試與交接文件；發布前再次 fetch，遠端 main 仍為 `2345478`。正式遊戲沿用已驗證的 `9a96366` 前端內容。

## 第九章北征與歸途（2026-11-12）

- 使用者授權新增第 47～52 關，沿史實保留人物、行軍、營地並更新圖鑑，手機／平板通過後直接發布。基底 `d46e807`，分支 `codex/hero-chapter-nine`；已 fetch，遠端相符，保留未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 六關為南皮決戰、壺關山道、北征備糧、盧龍引路、白狼山相遇、柳城戰後（205～207）；沿用曹操軍與既有任務。主戰及人物結局用文字交代，外圍遭遇皆為游兵，不新增單挑或操作角色。史實與行程界線見 [規格](hero-history-chapter-nine.md)。
- 內建 imagegen 生成五人 3×2 圖集：高幹、袁熙、田疇、蹋頓、公孫康，最後格空白。人物圖鑑 60 人；同步更新既有角色結局。提示與素材見 [美術紀錄](hero-chapter-nine-art.md)。
- 52 關上限、46→47、首頁／劇情／營地／最終結算與歷史小檔案同步，舊購買與軍資保留，首勝 80、重玩 0；快取 `chapter-nine-1`。北方地圖擴大視窗，允許行軍小圖上緣為負坐標避免頭像裁切；舊章排除新北方節點。
- 單元 237/237 通過，含六關各三種種子的合法部署與任務操作。初輪失敗均為既有 46 關／55 人／舊地圖範圍測試上限，已更新；新增章節文字包含的名字也會計入圖鑑，確認測試期待符合可見內容。
- 窄手機 320×568 16/16 通過（1.3 分鐘、零重試），含六關任務／暫停／營地／購買／重整、跨章保存失敗、最終關卡、逐句前後翻頁頭像、歷史小檔案、地圖與圖鑑。人工檢視窄手機柳城地圖。六尺寸 96/96 通過（9.5 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。人工複核窄手機田疇對話、WebKit 手機 207 年小檔案及平板公孫康圖鑑；前八章回歸已完成；瀏覽器為隔離存檔與受控戰局，非實機或真人自然通關。


- 手機 Chromium 390×844／平板 WebKit 820×1180 回歸原輪 72/74 通過（11.3 分鐘）。兩個失敗是同一舊劇情案例限定至少四句與舊人物名單；保留舊章標準，加入第九章三句與新增人物後，針對性補測 2/2 通過（2.8 秒）。遊戲程式未因此修改。合計涵蓋全 52 關同存檔連續銜接、亂序重玩、九個跨章／換軍保存失敗邊界、第八章六關、前八章地圖、原入口與戰鬥動畫。首輪回歸在查到舊 46 關總數預期後先中止，補齊上限才重跑，上述為重跑結果。
- 發布前再次 fetch，遠端 main 仍為 `d46e807`，無其他新提交。開發與本機驗證完成，發布及正式站驗證續記於下方。
- 已提交 `82084e7` 並推送 main；[Pages 工作 43166304139](https://github.com/gm0621/pvz-web-prototype/actions/runs/43166304139) 成功，部署 SHA 相符。35 份新增／修改前端（含頭像圖集）及原遊戲入口共 36 份檔案，正式站逐位元符合提交。線上手機／平板 32/32 通過（6.3 分鐘、零重試），包含新六關完整流程、地圖、圖鑑、逐句頭像、保存失敗恢復及最終結算。
- 人工複核正式平板圖時另發現舊標題仍寫「三十四關」，北方路線也被舊裝飾海岸誤導為海上地點。改為「查看所有關卡戰役位置」，第九章不顯示舊海岸裝飾；節點、路線與戰局不變。四份前端以 `chapter-nine-map-1` 更新相依快取，其餘沿用 `chapter-nine-1`；單元重測 237/237 通過，第九章六尺寸地圖 6/6（21.4 秒）及第一／八章手機平板 4/4（17.2 秒）通過。補測第一輪選取器誤選頭像內層 SVG，改為主 SVG 後完整重跑；未因此改遊戲程式。人工確認 WebKit 平板柳城畫面不再有海上位置誤導，已完成修正版發布。
- 修正版 `9a96366` 已推送 main；[Pages 工作 43167635135](https://github.com/gm0621/pvz-web-prototype/actions/runs/43167635135) 成功，SHA 相符。36 份正式檔案再次逐位元相符；正式站手機／平板各驗六關地圖，2/2 通過（12.7 秒、零重試），人工確認平板柳城畫面已更新。
- 本次開發、修正、測試、發布及線上驗證全部完成。[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=9a96366)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=9a96366)。裝置驗證為瀏覽器模擬，非實體手機／平板；新章合法部署由單元驗證，全章銜接採受控戰局。

## 第八章完整流程檢查（2026-11-12）

- 使用者授權檢查第八章六關、七八章銜接、人物／圖鑑／行軍／營地／保存及手機平板，有問題修正，測試通過直接發布。基底 `d58b825`，分支 `codex/hero-eight-audit`；遠端相符，保留本機未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 重現歷史小檔案的兩項錯誤：第七／八章誤用第四章 189～191 年時間軸；出處連結因 `details div` 選取範圍錯誤，被加到時間軸而非內層出處欄。另驗出窄手機時間軸只有 10px。新增瀏覽器案例分別先重現失敗。
- 改為依章節產生不同數量的時間軸項目：第七章 199～200、第八章 201～204，當前年份提供樣式及 aria-current。出處使用專用容器，收合時隱藏、展開才顯示；小檔案／出處開關與來源連結至少 44px，手機時間軸至少 12px。只改呈現，不改任務、軍資、裝備、史實結局或存檔格式。
- 修改四份前端：history-view、history-coalition.css、app 的相依版本及 HTML 入口，快取 `eight-audit-1`，未修改的其他模組沿用 `chapter-eight-1`。完整單元 230/230 通過；最終窄手機新增檢查 3/3 通過（17.3 秒）。人工檢視 202 年黎陽小檔案，四個年份可見、202 年正確標示，連結不再擠入時間軸。發現出處問題後中止中間版矩陣，以下為最終重測結果。
- 最終六尺寸 108/108 通過（9.8 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。包含第八章六關完整任務／暫停／營地／購買／重整、七八章保存失敗與回滾、最終結算與未保存恢復、55 人圖鑑、新人物格位、每關行軍起訖／路線／對手／SVG 邊界；新增六關所有序幕與戰前逐句前後翻頁、勝敗營地頭像比對、探望傷兵清除舊頭像，以及第四～八章歷史小檔案時間軸、來源連結收合／展開及至少 44px 觸控區。
- 人工檢視窄手機與平板修正後小檔案；未再發現關卡銜接、人物、營地或保存問題。營地逐句案例為掛載資料檢查，任務／購買／存檔另由完整流程驗證；瀏覽器為隔離存檔與受控戰局，非實機或真人自然通關。發布前 fetch，遠端 main 仍為基底。發布驗證續記於下方。

- 已提交 `ffc69d0` 並推送 main；[Pages 工作 43154897133](https://github.com/gm0621/pvz-web-prototype/actions/runs/43154897133) 成功，部署 SHA 相符。四份修改前端及原遊戲入口共五份檔案，正式站逐位元符合提交；線上手機／平板 30/30 通過（7.4 分鐘、零重試），含六關任務／暫停／營地／購買／重整、40→41 保存失敗回滾、最終結算／重玩／未保存恢復、55 人圖鑑及逐句頭像對照。

- 正式站補驗頭像圖集解碼後截圖 2/2 通過（51.8 秒、零重試），人工確認手機／平板曹操、夏侯惇、曹洪及手機行軍袁尚頭像正常；補強測試等待 CSS 背景圖載入，避免擷取載入中畫面。僅測試調整，未再改正式前端。
- 本次檢查、修正、發布及線上驗證完成。[正式遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=ffc69d0)。上述裝置驗證為瀏覽器模擬，非實體手機／平板。

## 第八章河北爭戰（2026-11-12）

- 使用者確認新增第 41～46 關，手機／平板通過後直接發布。基底 `7e82508`，分支 `codex/hero-chapter-eight`；保留本機 `docs/ACCOUNT_HANDOFF.md`，帶入前次尚未提交的測試／交接修改。
- 六關為倉亭再戰、黎陽軍前、黎陽轉進、西平來信、鄴城合圍、鄴城戰後（201～204）。既有補給／使者／運糧／整備任務，史實主戰由文字交代，無新單挑。鄴城飢餓與審配結局不改寫；袁譚、袁尚仍在世，未稱河北全定。詳見 [第八章規格](hero-history-chapter-eight.md)。
- 內建 imagegen 製作五人 3×2 頭像，新增袁譚、袁尚、審配、辛毗、劉表，圖鑑共 55 人。地圖新增行程途經點，標示對方主事者為劇情人物；SVG 依 atlasRows 顯示 3×2 頭像。素材與完整提示見 [美術紀錄](hero-chapter-eight-art.md)。
- 關數上限 46，舊軍資、裝備、行囊不重置；40→41 與最終關卡同步。模組快取 `chapter-eight-1`。原殭屍遊戲入口與經濟未改。
- 單元 230/230 通過，含六關各三組種子的合法部署／任務操作、暫停恢復及敵兵圖集。窄手機首輪 13/14：整備測試假時鐘只等 9 秒，未累積引擎所需 8 秒，改用既有整備測試的 12 秒等待；未更動產品計時。新增劉表介紹原本使「劉協」搜尋同時命中，精簡辨識提示後保留直接搜尋結果。
- 複核修正首頁漏列第八章，以及西平／鄴城戰後的普通游兵與退場圖像誤用袁軍造型；中止初輪矩陣，兩關窄手機針對性補測 2/2（18.2 秒）。最終六尺寸 84/84 通過（7.7 分鐘、零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit，含六關完整流程、人物圖鑑、40→41 保存失敗與最終結算。人工檢視窄手機劇情、平板地圖後另移開官渡地名，避免鄰近節點遮住文字；地圖六尺寸與舊章回歸續驗。瀏覽器為模擬尺寸與受控戰局，非實機或真人勝率驗收。
- 官渡標籤調整後，六尺寸逐關行軍圖 6/6 通過（19.1 秒、零重試），各驗六關的行軍起訖、完整章內路線、對方主事者／遭遇敵兵、講者頭像格位、圖片載入與 SVG 邊界；人工檢視 WebKit 平板鄴城地圖，官渡標籤已與鄰近節點分開。
- 最終手機 Chromium 390×844／平板 WebKit 820×1180 回歸 70/70 通過（10.1 分鐘、零重試）：同一存檔 1～46 關連續結算、全關亂序重玩、八個跨章／換軍保存失敗邊界、第六章呂布被俘、第七章六關、原入口、舊存檔隔離與戰鬥動畫。新章合法出兵由單元驗證，瀏覽器全章流程採受控結算；不宣稱全 46 關真人自然通關。遠端發布前重新 fetch，main 仍為基底，無其他新提交。發布及線上驗證續記於下方。

- 已提交 `4cbc518` 並推送 main；[Pages 工作 43146552050](https://github.com/gm0621/pvz-web-prototype/actions/runs/43146552050) 成功，部署 SHA 相符。35 份新增／修改前端（含頭像 PNG）及原遊戲入口共 36 份檔案，正式站逐位元符合提交。
- 發布後正式站手機 Chromium 390×844／平板 WebKit 820×1180 共 30/30 通過（9.3 分鐘、零重試）：新六關劇情、行軍對手、敵兵造型、任務與暫停、營地對話、購買與重整；五人圖集格位及提及關卡、55 人圖鑑；同一存檔 1～46 關連續銜接、第 40→41 關保存失敗與購買回滾、最終結算與重玩、未保存重整與恢復。採隔離存檔、瀏覽器模擬和受控戰局，不是實體裝置或真人自然通關驗收。
- 本次開發、發布及線上驗證已完成。[遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=4cbc518)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=4cbc518)。後續新功能另依使用者需求決定；不可將本次直接發布授權當作未來工作的永久授權。

## 七章銜接與最後一關檢查（2026-11-12）

- 使用者要求檢查銜接是否順暢、有無 bug。基底 `7e82508`，分支 `codex/seven-flow-audit`；保留既有未追蹤 `docs/ACCOUNT_HANDOFF.md`。
- 檢查首頁／章節選擇／戰前／結算／營地／戰後／下一關的跳轉、40 關上限、換軍與重玩；目前未發現產品問題。發現 `hero-final-chapter.spec.js` 的最終關卡仍停在 34，已更新為 40，補上第七章全通、回首頁、重玩、未保存重整與保存恢復的驗證。
- 新增 `playwright.hero-seven-flow.config.js`，手機 Chromium 390×844／平板 WebKit 820×1180 整合全 40 關連續銜接、亂序重玩、七個跨章／換軍保存失敗邊界與最終關卡測試。完整單元 221/221 通過；手機／平板 26/26 通過（2.9 分鐘、零重試）。正式站手機／平板另 8/8 通過（1.3 分鐘、零重試），涵蓋第 34→35 關保存失敗與購買回滾、最終結算／營地／章節重玩、離開結算後保存恢復、未保存重整與失敗再戰不重領獎勵。
- 本次檢查完成，未發現銜接、解鎖、軍資或保存的產品 bug。只更新測試與紀錄，未更動遊戲程式；正式網站無須重新部署。本次檔案保留在工作分支，尚未提交。瀏覽器採隔離存檔與受控結算，非實機或自然通關驗收。

## 第七章官渡風雲開發（2026-11-12）

- 使用者授權新增第 34 關後六關、延續史實、保留人物頭像／行軍／營地、同步圖鑑，手機平板通過後直接發布。基底 `e5b0002`，分支 `codex/hero-chapter-seven`。開始時有未追蹤的 `docs/ACCOUNT_HANDOFF.md`，保留該交接摘要，不將它當作他人程式改動。
- 第 35～40 關為 199～200 年許都整軍、官渡布防、白馬解圍、延津轉運、官渡相持、烏巢奇襲，六章尾聲接第七章。任務為補給、使者、守備與淳于瓊陣地戰；史實功勞與兵卡抽象職能明示，尤其白馬關羽斬顏良、文醜未指定斬殺者、曹洪留守、袁紹敗退。詳見 [第七章規格](hero-history-chapter-seven.md)。
- 內建 imagegen 製作六人 3×2 頭像圖集及淳于瓊／袁軍／游兵透明 3×3 動作圖集，原圖保留；素材與完整提示見 [美術紀錄](hero-chapter-seven-art.md)。圖鑑 50 人：史實 43、演義 2、虛構 5。新增六人與既有人物新關提及自動對應；更新夏侯淵官渡勝後督糧，賈詡第 35 關正式登場。
- 保存上限 40；舊軍資、裝備、行囊與獎勵不重置。第 40 關才為全通。父子模組版本統一 `chapter-seven-1`，不更改原殭屍入口或共用雲端經濟。
- 完整單元 221/221 通過，含六關各三種種子正常部署通關。初版守備／陣地戰任務鍵不符既有引擎已修正；窄手機初驗 6/9，另三例是測試使用未提及的袁紹、未更新賈詡登場預期、假時鐘等待不足，修正測試後 9/9 通過（35 秒）。新增六人圖集格位與跨章保存案例，六尺寸最終 66/66 通過（4.4 分鐘，零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。六尺寸全六關行軍圖另 6/6 通過（22.9 秒），驗路線、講者圖集格位與 SVG 頭像／文字邊界。
- 史料複核確認夏侯淵督運三州軍糧在袁紹敗後，已從第 39 關當下敘事移至第 40 關尾聲，第 39 關明示時間差；新增單元契約防止提前。中止初輪矩陣，以上為修正後完整重測。
- 手機地圖官渡一帶地名密集，已隱藏目前位置附近的其他地名標籤，保留路線節點、當前地名與詳細列表；修正新區域視窗避免上緣頭像裁切。瀏覽器採隔離存檔與受控戰局，非實機或真人勝率驗收。桌機／手機回歸 44/44 通過（3.9 分鐘、零重試）：含一份存檔 1～40 關連續銜接、全 40 關亂序重玩、七個跨章／換軍邊界保存失敗恢復、第六章任務與呂布被俘、既有曹仁夏侯淵對話與圖鑑。臨時設定首次缺少伺服器工作目錄，補正後執行；非產品問題。正式發布與線上驗證結果如下。

- 已提交 `4a14676` 並推送 main；[Pages 工作 43137279042](https://github.com/gm0621/pvz-web-prototype/actions/runs/43137279042) 成功，部署 SHA 相符。36 份新增／修改前端（含兩張 PNG）及原遊戲入口共 37 份檔案，正式站逐位元符合提交。
- 發布後正式站手機 Chromium 390×844／平板 WebKit 820×1180 共 24/24 通過（6.7 分鐘、零重試）：各驗六關劇情／地圖／任務／暫停／淳于瓊技能／營地／購買／重整、新六人圖集格位與提及關卡、50 人圖鑑，以及一份存檔 1～40 關連續銜接和第 34→35 關保存失敗／購買回滾恢復。測試為瀏覽器模擬與受控戰局，不是實體裝置或真人自然通關驗收。
- 本次第七章開發、發布與線上驗證已完成。[遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=4a14676)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=4a14676)。

## 曹仁、夏侯淵加入後的完整流程檢查（2026-11-12）

- 使用者授權檢查第五、六章劇情／營地／人物頭像與圖鑑一致性、手機和平板操作，有問題修正、通過後直接發布。基底 `71b9594`，分支 `codex/cao-companion-audit`；遠端與工作區開始時相符且乾淨。
- 新增 `hero-companion-audit.spec.js`：十二關序幕與戰前全部逐頁前進／返回，逐一比對講者與提及人物的頭像、圖集位置和圖鑑；十二關勝利與戰敗營地逐句比對，檢查換面板、探望鄉民清除頭像、對話不改本機存檔。營地此案例直接掛載各關資料；完整任務與結算另由兩章既有案例驗證。
- 新增 `playwright.hero-companion-audit.config.js`，整合人物、新增對話、第五六章任務／呂布技能／撤軍／被俘／營地／購買／重整存檔，六種手機平板設定。窄手機營地首輪測試夾具漏啟用 active 畫面樣式，修正夾具後通過（10.6 秒），非產品問題。完整單元 213/213 通過。
- 六尺寸最終 150/150 通過（14.8 分鐘，零重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。人工檢視窄手機曹仁戰前／營地與平板夏侯淵圖鑑，姓名、對照卡與按鈕完整可讀。未發現產品問題，無前端修改，未新增素材、可出戰人物或改動經濟與存檔格式；本次發布回歸測試及紀錄。

- 已提交 `aaf9a6d` 並推送 main；[Pages 工作 43133759826](https://github.com/gm0621/pvz-web-prototype/actions/runs/43133759826) 成功，部署 SHA 相符。人物擴充相關前端／兩張頭像與原遊戲入口共 29 份檔案，正式站逐位元符合本機。
- 發布後手機 Chromium 390×844／平板 WebKit 820×1180 共 22/22 通過（3.4 分鐘、零重試）：新增四關對話與保存、十二關勝敗營地逐句比對圖鑑、十二關序幕／戰前來回翻頁頭像、圖鑑 44 人／別名／分類／登場關卡／另開分頁，以及第 28→29 關保存失敗與購買回滾恢復。瀏覽器模擬與受控戰局，不是實體手機平板或真人自然通關驗收。
- 本次檢查與發布後驗證已完成；未發現產品問題。[遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=aaf9a6d)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=aaf9a6d)。

## 曹仁、夏侯淵與虛構人物標示（2026-11-12）

- 使用者授權加入曹仁、夏侯淵頭像／圖鑑／第五六章適合的劇情與營地對話，暫不增加出戰操作；遊戲原創改標「遊戲原創（虛構人物）」。手機／平板通過後直接發布。基底 `5944399`，分支 `codex/cao-ren-xiahou-yuan`。
- 新增兩張獨立頭像，內建 imagegen 生成、原圖保留；素材、完整提示、來源與敘事範圍見 [人物擴充紀錄](hero-cao-companions.md)。圖鑑共 44 位：史實 37、演義 2、原創 5；分類按鈕、卡片與說明皆明示虛構，內部分類鍵沿用。
- 第 25 關營中相認，曹仁／曹洪、夏侯淵／夏侯惇分清姓名與字；第 28 關交代曹仁的句陽另一戰線；第 29 關迎天子時認識曹仁；第 30 關夏侯淵與同伴談糧食，屯田功勞仍歸棗祗、韓浩等人。營中碰面與台詞明示改編，不提前套用官渡、漢中、樊城事蹟。
- 序幕、戰前及營地支援非出戰人物作為講者，使用自己的名字與頭像；營地另顯示對話提及人物，並在切換／探望鄉民時清掉舊提示。可搜尋子孝、子廉、妙才、元讓，正確人物優先。四張兵卡、三個武將與裝備欄位、數值及存檔格式維持。
- 完整單元 213/213 通過；窄手機首驗 8/8 通過（14.3 秒），再補對照頭像及四個字的搜尋驗證。六尺寸最終 48/48 通過（1.6 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit；驗序幕／戰前／營地逐句頭像、關卡標示、虛構標示、無新增兵卡或武器商品、對話不改保存、重整保留進度與軍資。人工檢視窄手機營地與平板人物圖鑑，名字、對照圖與操作可讀可點。
- 新增 `playwright.hero-cao-people.config.js`，相依模組快取同步 `cao-people-1`。瀏覽器採隔離存檔與受控結算，非實機 iOS 或自然通關驗收。桌機／手機回歸 40/40 通過（3.9 分鐘、無重試），涵蓋第五六章、兩章全關頭像與地圖、前十關營地、同一存檔 1～34 關連續銜接及劇情規格。正式發布結果如下。


- 已提交 `cab6733` 並推送 main；[Pages 工作 43130664793](https://github.com/gm0621/pvz-web-prototype/actions/runs/43130664793) 成功，部署 SHA 相符。含兩張新頭像的 28 份前端檔案及原遊戲入口共 29 份，正式站逐位元符合提交。
- 線上首輪測試在新頭像下載完成前立即讀取 naturalWidth 而失敗；改成等待圖片完成載入的斷言，未更動產品。最終正式站手機 Chromium 390×844／平板 WebKit 820×1180 共 18/18 通過（1.7 分鐘、無重試），涵蓋四關新增劇情／營地講者頭像與對照人物、兵卡與商品維持、進度與軍資重整保存、第五→六章保存失敗回滾／恢復，以及 44 人圖鑑搜尋／分類／圖片／關卡標示。仍為瀏覽器模擬與受控戰局，非實機驗收。
- 本次功能、發布與線上驗證已完成。[遊戲](https://gm0621.github.io/pvz-web-prototype/hero/?v=cab6733)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=cab6733)。

## 第六章與人物圖鑑完整流程檢查（2026-11-12）

- 使用者授權檢查第五→六章、六關任務、呂布被俘、人物頭像與提及關卡、營地及保存，手機／平板通過後直接發布。基底 `1787ff2`，分支 `codex/hero-six-flow-audit`。
- 修正呂布被俘後任務欄仍要求「制服呂布」：改以戰局 `bossCaptured` 顯示已被俘、守住三路並清退餘兵；短暫圖像消失後仍保留正確目標。被俘不是立即結算，餘兵未清不發獎勵。
- 修正人物圖鑑漏算序幕／歷史小札／互動問答／營地的提及，同時排除僅出現在史料連結標題的姓名。以實際可見內容計算：例如張角第 1 關、盧植第 8 關補入；第 34 關不因《典韋傳》連結誤列典韋，第 30 關不因《呂布傳》誤列呂布。賈詡維持「延伸認識的人物」。頭像素材、戰鬥傷害、經濟數值與存檔格式未改。
- 兩個新增單元案例先重現失敗，修正後完整 212/212 通過（含新章六關各三種種子的合法出兵測試）。窄手機 14/14 通過（53.1 秒、無重試）；補驗九人圖集格位、圖鑑關卡正反例、各關營地另開圖鑑後保持存檔並繼續購買、被俘圖像消失後目標仍正確，以及第 28→29 關保存失敗／購買回滾與最後一關重玩保存。
- 新增 `playwright.hero-six-audit.config.js` 整合六關、圖鑑、跨章邊界與最終結算，模組父子快取同步 `six-audit-1`。六尺寸 84/84 通過（6.0 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit；人工檢視窄手機被俘提示與頭像。瀏覽器使用隔離存檔及受控戰局，非實機 iOS 或真人難度驗收。正式發布結果如下。

- 已提交 `52def85` 並推送 main；[Pages 工作 43127839709](https://github.com/gm0621/pvz-web-prototype/actions/runs/43127839709) 成功，部署 SHA 相符。14 份修改前端與原遊戲入口共 15 份檔案，正式站逐位元符合提交。
- 正式站手機 Chromium 390×844／平板 WebKit 820×1180 共 28/28 通過（3.6 分鐘、無重試），各自完成六關任務／技能／撤離／營地開圖鑑與購買／重整、呂布被俘與暫停後持續目標、第五→六章保存失敗回滾與重試、最終結算／重玩／未保存重整，以及 42 人圖片載入、九人圖集格位、姓名別名搜尋、分類與正反向關卡標示。測試使用隔離存檔與受控戰局，非實機 iOS 或真人自然通關驗收。
- 本次檢查、修正及正式發布驗證均已完成。入口：[英雄演義](https://gm0621.github.io/pvz-web-prototype/hero/?v=52def85)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=52def85)。

## 第六章六關與人物圖鑑（2026-11-11）

- 使用者授權接續第 28 關新增六關、沿史實時間線、保留人物圖像／行軍／營地，手機和平板通過後直接發布；後續追加小學生也能看懂的人物介紹頁。基底 `29a762c`，分支 `codex/hero-chapter-six`。
- 第六章「迎駕與下邳」為 196～198 年曹操軍：洛陽接駕、許縣屯田、宛城退路、陳地迎敵、下邳合圍、白門樓前。保留宛城敗退與遇害者；袁術未在陳地被殺；下邳呂布轉為被俘，後續處死僅以文字交代，不沿用定陶撤走或虛構史實單挑。規格與來源見 [第六章](hero-history-chapter-six.md)。
- 地圖加入許縣、宛城、陳地、下邳，陳地／下邳前明示回許整軍；總關數 34，第 28 關尾聲銜接第六章，第 34 關才為全通。舊 28 關存檔、裝備與行囊保留；首勝 80、重玩 0，原殭屍遊戲入口與存檔未改。
- 內建 imagegen 新增透明張繡／橋蕤／游兵 3×3 動作圖集，以及漢獻帝、袁術、典韋、曹昂、曹安民、賈詡、郭嘉、荀攸、棗祗 3×3 半身圖集。原圖保留，提示與專案路徑見 [美術紀錄](hero-chapter-six-art.md)。
- 新增 `/hero/people.html` 人物圖鑑，42 位角色、姓名／別名／線索搜尋，精確姓名優先；史實 35、演義 2、原創 5 分類。短介紹、記憶提示、改編提醒及提及關卡；首頁、戰前序幕與營地可另開。圖鑑唯讀，不改存檔或解鎖。設計與維護見 [人物圖鑑](hero-people.md)。
- 完整單元 210/210 通過，六個新關各三組種子以合法出兵及任務操作通關，未增加血量或跳過敵軍；另驗舊存檔六關只領一次獎勵、行軍路線、人物、呂布被俘與餘兵未清不結算。搜尋測試促使精確姓名優先，避免張繡排在內容提及他的賈詡之後。
- 六尺寸新章／圖鑑 48/48 通過（4.5 分鐘）；最終圖鑑與地圖／被俘暫停補驗 24/24 通過（42.9 秒），皆無重試：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。人工檢視窄手機、平板圖鑑、下邳地圖與被俘畫面。瀏覽器採隔離存檔與受控戰局，不宣稱實機 iOS 或真人難度驗收。
- 前期單元地圖範圍斷言未涵蓋新宛城座標，已更新；宛城 UI 夾具原只等一幀，鉤擊會把隊友拉離撤離線，改為等實際退回後再斷言。兩者屬測試規格／夾具調整，不是產品錯誤。模組父子快取同步 `chapter-six-1`，圖鑑／入口樣式 `people-1`。
- 桌機／手機舊章回歸 88/88 通過（8.2 分鐘、無重試）：包含同一存檔 1～34 關連續銜接、全 34 關亂序重玩、六個跨章／換軍邊界保存失敗、最終結算與營地購買、第五章呂布、第四章撤軍、原遊戲入口與既有動作。正式發布與上線驗證結果如下。

- 已提交 `2915701` 並推送 main；[Pages 工作 43003879701](https://github.com/gm0621/pvz-web-prototype/actions/runs/43003879701) 成功，部署 SHA 相符。35 份新增／修改前端（含兩張 PNG）與原遊戲入口共 36 份檔案，正式站逐位元符合提交。
- 正式站手機 Chromium 390×844、平板 WebKit 820×1180 共 30/30 通過（5.1 分鐘、無重試）：兩端各驗新章六關故事、頭像、任務、技能預警／傷害、撤離、暫停、營地、重整，行軍圖六關、呂布被俘呈現與凍結、同一存檔 1～34 關連續銜接、第 28→29 關保存失敗／購買回滾、最終結算／重玩／未保存重整，以及圖鑑圖片、姓名別名搜尋、分類、另開分頁與存檔不變。這些是瀏覽器模擬與受控戰局，不是實機 iOS 或真人自然通關驗收。
- 正式入口：[英雄演義](https://gm0621.github.io/pvz-web-prototype/hero/?v=2915701)、[人物圖鑑](https://gm0621.github.io/pvz-web-prototype/hero/people.html?v=2915701)。本次功能及上線驗證已完成。

## 第一至第五章完整銜接檢查（2026-11-11）

- 使用者授權檢查五章跨章解鎖、換軍、重玩、營地與存檔，手機／平板通過後直接發布。基底 `c4877e0`，分支 `codex/hero-five-chapter-transitions`。
- 補測全通後打亂順序重玩全部 28 關，在曹操／劉備／孫堅營地先後購買同一裝備欄位並升至三階，每次換關核對軍隊、兵卡、營地人物、對話及下一關視角；買三袋糧並在後續戰鬥透過 UI 使用，每次重玩 +0，逐關重整保持 28 關完成。起始 2,240，三次強化共 360、三袋糧共 60，最後 1,820 軍資、主將兵器三級、糧袋零。
- 將保存失敗驗證擴及第 6／10／16／19／22 關，涵蓋所有跨章與換軍邊界；軍資獎勵留在當頁、武器及道具購買回滾，進入下一段劇情後重試保存、重整核對解鎖及下一關獎勵。原先同一存檔 1～28 關連續流程保留，全通後早期招式鎖定測試更新為 28 關存檔。
- 首輪窄手機 7/8 通過，亂序重玩時實際使用糧袋重現按鈕高度只有 32px；已將戰鬥藥包與糧袋按鈕提高至 44px，樣式快取 `five-transitions-1`。修正後 8/8 通過（41.7 秒、無重試）。測試講者依原有劇情核對，前兩章關羽兩句皆為本人，非一律由主將回話。未修改經濟數值、戰鬥技能、存檔格式或原遊戲。
- 完整單元 201/201 通過。六種螢幕設定 48/48 通過（5.2 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。每種設定均完成一次 1～28 關連續結算及一次 28 關亂序重玩。正式站結果如下；瀏覽器以隔離存檔與受控結算檢查流程，非自然通關或實機 iOS 驗收。

- 已提交 `2b9cdc2` 並推送 main；[Pages 工作 42995308608](https://github.com/gm0621/pvz-web-prototype/actions/runs/42995308608) 成功，部署 SHA 一致。正式站兩份修改前端（HTML 與道具樣式）以及原遊戲入口逐位元符合提交。
- 發布後手機 Chromium／平板 WebKit 16/16 通過（7.3 分鐘、無重試），兩端各完成同一存檔 1～28 關連續銜接、全通後早期招式鎖定、五個邊界的保存失敗／購買回滾與重試、全部 28 關亂序重玩／三軍購買／道具消耗／逐關重整。正式站未發現額外解鎖、重複獎勵、裝備遺失或軍隊人物錯配；測試仍為隔離存檔與受控結算，非實機 iOS 或自然通關驗收。

## 第五章完整流程檢查（2026-11-11）

- 使用者授權檢查第 22→23 關、第五章六關、呂布技能／撤軍、營地與存檔，手機和平板測試通過後直接發布。基底 `0f4cfa4`，分支 `codex/hero-five-flow-audit`。
- 重現兩項狂攻預警與效果不一致：火路預警兩路但只在主路留下持續火焰；鉤擊預警兩路但只傷害原路鎖定目標。修正火焰依實際預警路線各自建立，鉤擊只標示目標所在路；燃燒期間危險路線持續標示，熄滅後解除。一般火焰仍單路，技能傷害、冷卻、撤軍／史實結局與存檔格式未改。
- 新增單元測試先重現兩項失敗，修正後完整 201/201 通過；驗證狂攻火焰兩路各 16 初擊與三次 6 點持續傷害、暫停不扣血，鉤擊換路能躲開。原六關各三種種子的合法出兵通關測試仍通過，並非真人勝率評估。
- 瀏覽器補測實際狂攻起手、預警、火焰暫停及消退、觸控上移閃避鉤擊；另新增第 22→23 關孫堅換曹操時保存失敗、營地購買回滾、離開結算後重試、重整及第 23 關獎勵。窄手機首驗 8/8 通過（40.5 秒、無重試）。
- 新增 `playwright.hero-five-audit.config.js`，六種設定整合第五章、1～28 連續銜接、保存失敗與最後一關結算／營地購買／重玩測試。測試使用隔離存檔與受控戰局，非實機 iOS 或自然通關驗收。前端及相依父模組快取更新 `five-flow-1`。人工檢視窄手機截圖又發現燃燒期間仍顯示「蓄力」，已改成「火焰」，並將手機敵將狀態字體從 9px 提高至 12px。中止尚未完成的初輪矩陣，重新以最終版本執行；最終六種設定 90/90 通過（8.0 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。第四章徐榮／華雄預警、傷害、閃避與撤軍桌機／手機回歸 10/10 通過（32.8 秒、無重試）。

- 已提交 `d3fd8d2` 並推送 main；[Pages 工作 42993052149](https://github.com/gm0621/pvz-web-prototype/actions/runs/42993052149) 成功，部署 SHA 一致。正式站九份修改前端與原遊戲入口共十份檔案，逐位元符合提交。
- 發布後手機 Chromium／平板 WebKit 共 24/24 通過（3.3 分鐘、無重試），兩端各自覆蓋六關完整流程、兩種呂布狂攻預警與傷害／換路／暫停、第 22→23 關保存失敗與購買回滾後重試、最終結算／營地購買／重玩／保存失敗重整。已確認正式站正常；仍為瀏覽器模擬與受控戰局，非實機 iOS 驗收。

## 第五章「兗州風雲」第 23～28 關開發（2026-11-11）

- 使用者選定「新增六關、延續史實時間線」，以曹操軍接續 192～195 年。基底 `b850a7f`，分支 `codex/hero-chapter-five`。規格與來源見 [第五章規格](hero-history-chapter-five.md)。
- 新增東郡來信、壽張迎敵、濟北安營、鄄城接應、濮陽退路、定陶再起。每關都有序幕、戰前／後對話、歷史與改編說明、問答、地圖與營地談話；王允、董卓、荀彧、程昱、陳宮、鮑信與呂布有可辨識圖像。
- 第 23 關由孫堅切回曹操，明示地點與視角變更。新章敵兵名稱、頭像與兵種圖不再誤用董軍；第 26 關接應需三路安全累計 24 秒，受阻保留、暫停凍結。第 27 關保留濮陽失利，撤軍成功需曹操／曹洪存活、全員回左側；呂布保留至少 35% 生命。第 28 關呂布退走，不斬殺、不安排虛構史實單挑。
- 上限擴至 28，原 22 關存檔接第 23 關，軍資、行囊、兵器欄位不重置；首次每關 80、重玩不重領。歷史章節彙整為 `history-stages.mjs`；章節尾聲依邊界判斷，第 22 關讀完接第五章，第 28 關才為全通。原遊戲入口不變。
- 內建 imagegen 生成兩張專案素材：`hero/assets/factions/yan.png`（呂布與敵兵透明 3×3 動作圖集）、`hero/assets/portraits/chapter-five.png`（六人 3×2 提示圖卡）；原圖未刪除。最終提示與用途見 [美術紀錄](hero-chapter-five-art.md)。背景及音樂沿用現有素材。
- 新增 10 項單元案例，完整 199/199 通過。六關各三種種子以合法出兵與任務操作通關，未改高血量或跳過波次；另驗證舊存檔新關獎勵、換軍／地圖、鄄城部分進度與暫停、濮陽撤離最後一刻致命傷不誤判成功。
- 新手機 UI 測試首輪抓到既有暫停按鈕僅 32px，已提高至 44px。測試另修正兩個夾具假設：呂布用動作圖集而非六人提示圖；假時鐘恢復／更改撤軍時間後需跑一幀再點按鈕。這些夾具修正不當成產品錯誤。窄手機六關 6/6 通過（33.5 秒、無重試）。
- 人工檢視窄手機呂布火路截擊預警截圖，角色圖、招式名、路線與「不需擊倒呂布」提示可辨識。瀏覽器測試以受控戰局檢查 UI 與保存；正常出兵通關另由引擎多種子測試驗證，不宣稱實機 iOS 或真人難度驗收。
- 前端模組父子依賴與新樣式快取同步 `chapter-five-1`。六尺寸初驗 30/36 通過，手機橫向因地圖入口高度 38px 未達觸控目標失敗；修正矮螢幕規則至 44px 後，橫向六關 6/6 通過（32.3 秒、無重試），六種設定各六關皆已通過。新章地圖六尺寸另 6/6 通過（23.4 秒），驗證實際圖像載入及 SVG 頭像／文字無裁切；測試原有孫堅路線預期已改為第五章曹操獨立起點。桌機／手機舊章回歸首輪 74/78 通過，另四例因測試章名只列到四、劇情長度與講者名單未納入第五章而失敗；已更新測試規格，四例重跑 4/4 通過（36.3 秒、無重試），涵蓋同一存檔連續完成 1～28 關及劇情人物規格。合併首輪未受影響的 74 例，78 項回歸皆已通過；已發布及驗證，結果如下。

- 已提交 `2f4d4d8` 並推送 main；[Pages 工作 42990049599](https://github.com/gm0621/pvz-web-prototype/actions/runs/42990049599) 成功，部署 SHA 與提交一致。正式站 31 份新增／修改前端（含兩張 PNG）及原遊戲入口，共 32 份檔案逐位元符合本機提交。
- 發布後手機 Chromium／平板 WebKit 18/18 通過（3.9 分鐘、無重試）：兩端各驗六個新關的故事、頭像、地圖、接應／糧車／撤離／呂布預警與傷害、暫停、營地、結算及重整；並完成同一存檔 1～28 關連續銜接、跨章與三次換軍、購買與進度保存、早期重玩技能鎖定、跨章保存失敗與購買回滾後恢復。測試採隔離存檔與受控戰局，非實機 iOS 或真人自然通關驗收。

## 第一至第四章連續銜接檢查（2026-11-11）

- 使用者授權檢查四章完整銜接、解鎖、換軍、營地與存檔，手機／平板測試通過後直接發布。基底 `667cb54`，分支 `codex/hero-chapter-transitions`。
- 修正營地招式表以全存檔最高進度判定解鎖的錯誤：通完第四章再重玩第 1～3 關時，原本會顯示當關不能施放的招式已解鎖。現在依目前關卡判定，明示「本關招式」，與引擎及兵卡一致；兵器強化、行囊與軍資仍跨關沿用。未改戰鬥技能、數值、存檔格式或原遊戲。
- 新增 `tests/hero-chapter-transitions.spec.js` 與六尺寸設定 `playwright.hero-transitions.config.js`。同一份隔離存檔依序跑 1～22 關的開場、兵卡、受控戰局結算、營地、尾聲；第 6／10／16 關跨章、第 16／19 關換軍均逐句完成尾聲，並於各邊界及第 22 關重整，核對可進入關卡與鎖定關卡。
- 四次營地購買累計消耗 380 軍資；22 次首次通關共 1,760 軍資，最終餘額 1,380，兵器欄位為 2／1／1，糧袋 4。逐關比對存檔、下一戰兵器、曹操／孫堅換軍名稱及人物 alt。另測全通後重玩早期關卡的招式鎖定，以及第 16 關保存失敗、購買回滾、進入曹操劇情後重試保存和重整。
- 首輪窄手機案例重現營地解鎖問題；另有一項測試誤將第一張弓兵卡當成劉備，已改用 data-hero 定位，與產品問題分開處理。修正後窄手機 3/3 通過（13.0 秒）。完整單元 189/189 通過。
- 人工檢視 320px 第一關營地截圖，本關招式鎖定、解鎖關卡文字與整備／離營控制均完整顯示。測試採受控戰局與隔離本機存檔，不宣稱自然通關、難度平衡或實機 iOS 驗收。
- app、camp-view 與 HTML 模組快取同步 `chapter-transitions-1`。六種螢幕設定 18/18 通過（1.8 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。既有 army-identity、final-chapter、novel-camp 桌機／手機回歸 24/24 通過（49.3 秒、無重試）。
- 已提交 `cef15f0` 並推送 main；[Pages 工作 42985276994](https://github.com/gm0621/pvz-web-prototype/actions/runs/42985276994) 成功，SHA 與修正一致。正式站三份修改前端逐位元符合提交，原遊戲入口亦與未修改原檔一致。
- 發布後手機 Chromium／平板 WebKit 共 6/6 通過（1.9 分鐘、無重試），兩端各自完成同一存檔 22 關連續結算、營地購買、跨章尾聲、換軍與重整、早期重玩技能鎖定，以及跨章保存失敗與購買回滾後重試。正式驗證同樣為隔離存檔與受控戰局。

## 第四章通關、營地與最終進度檢查（2026-11-11）

- 使用者授權檢查第四章結算、營地、重玩、章節切換及最後一關保存，測試通過直接發布。基底 `0bad0ce`，分支 `codex/hero-final-chapter-flow`。
- 修正結算保存失敗後離開結算畫面便無重試入口的缺口：新增全頁「重試保存進度與軍資」，營地、尾聲、主選單均可重試；成功後同步收起警告與重試按鈕。讀取失敗仍禁止覆寫原存檔；交易失敗仍回滾，重試只保存目前資料，不重發獎勵。
- 第 22 關營地明示「第四章完成」與「第四章尾聲」，尾聲後回主選單重溫。沒有新增第 23 關，也未更動獎勵、存檔格式或原遊戲。
- 新增 `tests/hero-final-chapter.spec.js` 與 `playwright.hero-final.config.js`：最後通關 +80、購買兵器／糧袋、尾聲返回、重整、連續重玩 +0、劉備／曹操／孫堅跨章切換、失敗不扣款、未保存重整回復舊進度、離開結算後重試及保存後不重複領獎。
- 六尺寸首輪 17/18 通過，1024×768 橫向平板實際重現營地黏附底列遮住兵器攤位；已將離營列統一置於正常頁面流，不再蓋住攤位或面板。修正後完整 18/18 通過（48.8 秒、無重試）：320×568、667×375、768×1024、1024×768 Chromium，390×844、820×1180 WebKit。檢查按鈕至少 44px 及中心命中、首頁不橫向溢出；人工檢視窄手機未保存首頁截圖，警告與重試入口完整可見。
- 完整引擎單元測試 189/189 通過。瀏覽器案例使用隔離存檔及受控最後戰局，不宣稱自然通關、平衡測試或實機 iOS 驗收。
- 本次 app、camp-view、settlement、troop-controls 與 HTML 快取參數同步 `final-chapter-1`。既有 economy-persistence、settlement、novel-camp、history 桌機／手機回歸 52/52 通過（2.5 分鐘、無重試）。
- 已提交 `db26d19` 並推送 main；[Pages 工作 42983855620](https://github.com/gm0621/pvz-web-prototype/actions/runs/42983855620) 成功，SHA 相符。正式站五份修改前端逐位元符合提交，原遊戲入口亦與未修改原檔一致。
- 正式站手機 Chromium／平板 WebKit 6/6 通過（57.1 秒、無重試）：最後通關、營地購買與尾聲、重整保留 22 關進度及裝備／道具／軍資、重玩不重領、跨章換軍、失敗保存離開結算後重試、未保存重整及再次通關。均使用隔離存檔與受控戰局。

## 第四章使者、運糧與洛陽整備檢查（2026-11-11）

- 使用者授權檢查第 17／18／22 關的完成條件、暫停恢復與手機／平板操作，修正測試後直接發布。基底 `d627e2a`，分支 `codex/hero-coalition-objectives`；原遊戲、敵軍數值、存檔格式與首次通關獎勵規則不變。
- 運糧第三批送達時立即標記任務完成，停止無用的第四批備車累積；接應／運糧／整備完成後鎖住任務進度與操作。僅凍結這三類完成任務，保留撤軍在傷害後重新檢查存活與位置的既有保護。
- 三種任務完成後，改顯示「任務已完成」，區分仍有後續波次與需要清退剩餘敵軍，不再顯示 0% 備車或要求再選整備地點。任務完成不等於立即通關，仍須等波次結束並清空敵軍；同一步防線失守仍優先敗戰。
- 洛陽按鈕明示「道路・上路」「水井・中路」「宗廟・下路」，整備提示列出目前地點／路線，以及等候友軍、敵軍逼近暫停或整備中。軍糧備車滿額時明示按「發送糧車」。沒有改接應八秒、備車十秒、各處整備八秒的規則。
- 新增 14 項單元案例：缺乏活躍接應與敵軍阻擋、切換路線／地點保留部分進度、不可重送未備妥糧車、第三批完成不再備車、各地整備獨立、暫停／登場／單挑操作鎖、完成任務與清退波次雙重條件、最後突破優先敗戰。修正前 9 通過、5 項重現完成狀態與提示問題；修正後完整 189/189 通過。
- 新增 `tests/hero-coalition-objectives.spec.js` 與 `playwright.hero-objectives.config.js`，檢查觸控按鈕至少 44px、阻擋時保留進度、暫停與回首頁後續戰、路線與地點選擇、任務完成後仍需清敵、+80 軍資及實際本機保存。窄手機初驗 3/3 通過（17.3 秒）。人工檢視 320px 洛陽任務完成截圖，三處路線與進度完整可見。
- 六種螢幕設定 18/18 通過（2.1 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，及 390×844、820×1180 WebKit。三種任務均完成觸控、暫停／回首頁續戰、清敵條件與保存驗證。
- 既有 `hero-history.spec.js` 與 `hero-coalition-enemies.spec.js` 桌機／手機回歸 28/28 通過（1.6 分鐘、無重試），涵蓋第四章任務、預警傷害、兩場撤軍、最後一刻致命命中及重玩。
- 測試使用隔離存檔、受控敵軍與接近完成的任務進度，配合單元測試驗證完整計時；不宣稱自然通關、平衡驗證或實機 iOS 驗收。模組與父層快取統一 `coalition-objectives-1`，樣式未改。
- 已提交 `3fcb3a5` 並推送 main；[Pages 工作 42982068471](https://github.com/gm0621/pvz-web-prototype/actions/runs/42982068471) 成功，工作 SHA 與本次提交相符。正式站十一份修改前端與提交逐位元一致，原遊戲入口與未修改原檔一致。
- 發布後手機 Chromium／平板 WebKit 共 6/6 通過（53.8 秒、無重試），各自完成接應、運糧、整備的阻擋與部分進度、暫停／回首頁續戰、操作命中區、完成後清退後續／剩餘敵軍、+80 軍資與本機保存檢查。正式測試同樣為隔離存檔與受控戰局，未宣稱實機或自然通關。

## 第四章敵將預警與撤軍操作檢查（2026-11-11）

- 使用者授權檢查徐榮／華雄等敵將技能預警、傷害與撤軍，手機／平板通過後直接發布。基底 `3406431`，分支 `codex/hero-coalition-enemies`。沒有修改敵將數值、傷害公式、預警時間、撤軍勝負規則或存檔格式；原遊戲不變。
- 修正第 19／20 關撤軍 HUD 誤用「趁破綻反擊」「先誘出大招」指示，改為避開追擊、拉開距離、等接應後全軍撤離，明示徐榮無須擊倒；華雄戰仍保留破綻反擊提示。
- 下令撤軍後，任務文字不再停留「按全軍撤離」：顯示尚未回到左側的友軍人數；曹操／曹洪或孫堅／黃蓋缺席時直接列名，提示整備召回。撤軍按鈕改為「重新下令撤離」，保留必要時重新召集的功能。
- 新增 16 項單元案例，涵蓋三關實際生成主將普攻 23／間隔 1.6 秒、普通／狂攻技能 28／34、2.5 秒預警、2 秒破綻、暫停、躲避範圍、半血後不追加未預警路線、蓄力中禁用誘餌、誘餌一次限制、接應等待、全員撤回、缺將與突破優先敗戰。另確認第 17／18／22 關不生成虛構敵將。完整 175/175 通過。
- 修正前撤軍提示單元重現 2 項失敗，其餘 10 項通過；窄手機基準 1 通過、4 項重現撤軍 HUD／進度文字問題。修正後窄手機預警三項通過，兩項重玩檢查因測試誤以為「再玩本關」直接進戰鬥而失敗，已改按既有流程先進劇情再開戰，未改遊戲重玩流程。
- 新增 `tests/hero-coalition-enemies.spec.js` 與 `playwright.hero-enemies.config.js`，涵蓋三關普通／狂攻預警、實際扣血、觸控換路、暫停、誘餌禁用、撤軍按鈕命中區、缺將召回、結算與重玩狀態。使用隔離存檔與受控敵軍／軍糧，不代表自然通關、平衡評估或實機 iOS 驗收。人工檢視 320px 的敵將預警與撤軍進度，文字完整可見。
- 六種螢幕設定 30/30 通過（2.0 分鐘、無重試）：320×568、667×375、768×1024、1024×768 Chromium，及 390×844、820×1180 WebKit。
- 既有 `hero-history.spec.js` 與 `hero-boss-cutin.spec.js` 桌機／手機回歸 26/26 通過（1.2 分鐘、無重試），含預警音效只播放一次、多人施法、減少動態、換路、暫停、撤軍最後一刻致命命中與第四章流程。
- 修改模組及其相依父層快取統一 `coalition-enemies-1`，樣式沒有更動。
- 已提交 `4b984eb` 並推送 main，遠端 main 已核對。觀察到 [Pages 工作 42979791686](https://github.com/gm0621/pvz-web-prototype/actions/runs/42979791686) 成功，但工作／deployment metadata 的 SHA 仍標示上一版 `3406431`；因此未只依該標籤判定發布。實際正式站十一份修改前端均與 `4b984eb` 逐位元一致，入口載入 `coalition-enemies-1`，原遊戲入口與未修改原檔一致。
- 發布後手機 Chromium／平板 WebKit 共 10/10 通過（1.4 分鐘、無重試），各自驗證第 19／20／21 關兩種預警及實際傷害、觸控換路、暫停、誘餌禁用，並完成兩場撤軍的缺將召回、全員返回、徐榮存活、結算與重玩。正式測試沿用隔離存檔及受控敵軍，不代表實機或自然通關。

## 曹操／孫堅軍技能與兵器數值檢查（2026-11-11）

- 使用者授權檢查換軍後技能、兵器強化與戰鬥效果，修正測試後直接發布。基底 `d0f09f6`，分支 `codex/hero-army-skills`；保留三個共用強化欄位、存檔格式、原遊戲與第四章史實結果。
- 修正孫堅「虎威奮擊」空場也消耗五秒冷卻、未揮擊就立即扣血：有近敵才起招，沿用 `pendingCleave` 與既有普通攻擊命中時點；命中按當前武將技能資料造成 22 基礎傷害（保留敵將護甲倍率），不會套用程普 42 或關羽 45。暫停凍結、換路／調動取消待命中技能。沒有改普通攻擊速度與引擎時間倍率。
- 曹操「整軍號令」同路回復 10、另補 4 軍糧的數值原本正確；補糧但全員滿血時現在也有技能提示。董軍主將半血提示改為「破陣狂攻」，前章保留「黃天狂攻」。窄手機技能提示框改依文字寬度取景，避免短技能名稱被擠成兩行；長文字仍可在戰場寬度內換行。
- 新增 17 項單元案例，涵蓋六關各三將的 0～3 級兵器（72 組）、各軍生命／普攻基礎值、技能傷害與冷卻、範圍與換路取消、孫堅不治療／不額外補糧、曹操補糧提示、同袍合陣一次回復 55 與五秒普攻 +20%、換軍不帶入舊冷卻與待命中攻擊。強化只加普攻，每級三個欄位仍為 +3／+4／+4，未發現跨軍數值錯配。
- 修正前新單元案例 13 通過、4 項重現上述問題；修正後完整 159/159 通過。最初測試以單步 0.24 秒推進，但引擎既定上限為 0.1 秒，已先修正測試為分步推進，未把該測試誤判當成程式缺陷。
- 新增 `tests/hero-army-skills.spec.js` 與 `playwright.hero-skills.config.js`，使用隔離存檔及受控敵軍驗證實際畫面、技能動畫、數值與凍結。首輪測試選取器誤選技能提示與兵卡、推進時間漏算既有 0.7 倍率，已修正；版面判斷改驗實際文字行數，不以固定高度誤判平板較大字型。這些流程不代表自然通關、平衡評估或實機 iOS 驗收。
- 引擎與相依父模組、技能提示樣式及入口快取同步 `army-skills-1`。檢視 320px 手機技能截圖，短名稱完整單行顯示。
- 最終六種設定的技能 UI 12/12 通過（48.2 秒、無重試）：320×568、667×375、768×1024、1024×768 Chromium，加上 390×844、820×1180 WebKit。驗證曹操三關與孫堅三關切換後的治療／傷害／軍糧數值、武器等級、專屬技能名稱，以及孫堅待機保留冷卻、揮擊前無傷害、暫停凍結與實際文字單行顯示。
- 既有 `hero-history.spec.js` 與 `hero-standalone.spec.js` 桌機／手機回歸 38/38 通過（4.3 分鐘、無重試），涵蓋撤軍、華雄、洛陽整備、原遊戲入口、第一關實際 UI 出兵通關、暫停／回首頁與透明攻擊圖格。
- 已提交 `2bc4e21` 並推送 main；[Pages 工作 42977948719](https://github.com/gm0621/pvz-web-prototype/actions/runs/42977948719) 部署成功。正式站九份修改前端與提交逐位元一致，原遊戲入口與未修改原檔一致。發布後手機 Chromium／平板 WebKit 技能驗收 4/4 通過（25.4 秒、無重試），覆蓋曹操／孫堅六關及切回劉備、專屬技能數值與提示、兵器等級、傷害動畫和暫停凍結；使用隔離存檔及受控敵軍，非實機或自然通關驗證。

## 曹操／孫堅軍人物一致性檢查（2026-11-11）

- 使用者授權檢查換軍後劇情、營地、兵卡、單挑的人物名稱與圖像，手機／平板通過後直接發布。基底 `373d613`，分支 `codex/hero-army-identity`；原遊戲、戰鬥規則、史實結果與存檔格式不變。
- 第 17～22 關序幕、戰前／戰後逐句對話、營地兩位同伴與主將回話、三人整備及兵器名稱均核對正確；同頁反覆切換曹操軍、孫堅軍及前章，沒有發現可見人物錯配。補上兵卡、營地人物與聊天圖像的替代名稱，隨軍隊及發言者更新。第 22 關末句按鈕由「回到桃園」改為符合實際操作的「回主選單」。
- 第四章原本沒有安排單挑，保留軍隊作戰與徐榮撤軍結果；驗證徐榮、華雄近身仍不觸發虛構單挑，切回第 3 關後張飛／鄧茂開場、對話圖與生命名稱正確。沒有替曹操或孫堅增加單挑劇情。
- 新增 `tests/hero-army-identity.spec.js`、`playwright.hero-army.config.js`：320px 手機、667×375 橫向手機、768×1024 平板、1024×768 橫向平板、390×844 WebKit 手機、820×1180 WebKit 平板，共 24/24 通過（1.1 分鐘、無重試）。檢查圖集檔案與列位、圖片載入、人物名稱、營地對話、兵器購買、敗戰重試、結尾與水平溢出；人工檢視窄手機營地及平板兵卡截圖。
- 首輪窄手機 1 通過、3 項指出圖片缺少人物替代名稱；補強後續測試曾在同一兵器跨軍購買超過三次上限時等待，已中止並修正測試資料，只於兩軍首次營地各買一次，未修改商品上限。最終六種設定全部通過。戰後流程採隔離存檔與受控結算，非自然通關／平衡測試或實機 iOS 驗收。
- 既有九組單挑開場、暫停／略過、橫向版面及劇情／營地回歸，桌機與手機 18/18 通過（39.9 秒、無重試）。
- 完整單元測試 142/142 通過。執行方式：`npm run test:hero:engine`、`PW_TEST_SCREENSHOT_NO_FONTS_READY=1 npx playwright test --config=playwright.hero-army.config.js --retries=0`。前端 app 與 camp-view 快取更新 `army-identity-1`。
- 已提交 `90bc4ec` 並發布 main；[Pages 工作 42956557964](https://github.com/gm0621/pvz-web-prototype/actions/runs/42956557964) 成功。正式站三份修改前端與提交逐位元一致，原遊戲入口與未改原檔一致。發布後手機 Chromium／平板 WebKit 共 8/8 通過（3.0 分鐘、無重試），涵蓋全部六關的小說、戰前／戰後、兵卡、營地與跨軍購買，以及敗戰重試、無虛構單挑與切回前章。正式測試沿用隔離存檔、受控戰局、圖片解碼斷言，導覽上限 60 秒、截圖不等待字型；未跳過功能驗證。

## 全關卡人物、路線與手機平板核對（2026-11-11）

- 使用者授權檢查所有關卡人物頭像、行軍路線、對手與手機／平板顯示，修正通過後直接發布。基底 `af988e1`，分支 `codex/hero-all-stage-map-audit`；保留原遊戲、戰鬥規則與存檔。
- 逐關核對 22 關主將、目的地、起點與對手，整理 [全關卡核對表](hero-all-stage-map-audit.md)。第 17、20 關明確使用曹操／孫堅的洛陽／魯陽起點，未誤串上一軍位置；沒有更動關卡座標或史實／原創區分。
- 修正第 8 關只顯示焦魯、漏列實際出場的張梁／張寶：序幕與戰場地圖補上「支援將・上路／下路」。第 11、12、14、16 關沒有主將，改用引擎的普通黃巾兵圖，避免鄧茂頭目圖造成誤解。
- 序幕行軍圖依本回起終點取景，保留人物與名稱空間；前三章戰役總圖減少空白、放大姓名與經過地點字體。背景涵蓋取景範圍，避免南側留白。依然可在戰場查看完整行軍路線。
- 新增六種螢幕設定與全關卡瀏覽器檢查：320px 手機、667×375 橫向手機、768×1024 平板、1024×768 橫向平板、WebKit 手機、WebKit 平板。24 項分章案例全過，合計 132 次關卡檢查，無重試；逐句檢查全部戰前發言頭像、圖集格位，並檢查圖片載入、對手、起終點、SVG 可見邊界、水平溢出與地圖暫停。檢視窄手機與平板截圖。這是瀏覽器模擬，不是實機驗收或自然通關平衡測試。
- 完整單元測試 142/142 通過；修正前窄手機基準在第二／三章重現漏列支援將及錯圖。最初 SVG 邊界判斷誤把圖集被裁掉的格子算進來，已改按嵌套 SVG 的實際 viewport 計算，沒有把該測試誤判當成遊戲缺陷。前端及父層快取版本統一 `map-audit-1`。
- 既有人物卡、四段實際行軍動畫、減少動態、地圖開關／暫停與背景中斷回歸，桌機／手機 12/12 通過，無重試。
- 已提交 `adca52b` 並推送 main；[Pages 工作 42954356201](https://github.com/gm0621/pvz-web-prototype/actions/runs/42954356201) 部署成功。正式站八份修改前端檔案與提交逐位元一致，原遊戲入口仍與未修改原檔一致。
- 發布後手機 Chromium／平板 WebKit 各跑完 22 關，共 8/8 分章案例、44 次關卡檢查通過（3.4 分鐘、無重試）。另外加強完整行軍路線文字比對，確認曹操／孫堅切換不串入上一軍行程；該斷言已同步保留在儲存庫。沿用截圖不等待字型的測試設定及 60 秒導覽上限，沒有略過功能、圖片載入或頭像邊界斷言。這是隔離存檔的瀏覽器模擬，非實機驗收。

## 人物圖像與三軍行軍頭像（2026-11-11）

- 使用者在存檔修正發布期間追加需求：盧植、皇甫嵩等人物要有圖像，劉備／曹操／孫堅要以頭像在地圖上移動，清楚表示地點與交戰雙方。分支 `codex/hero-character-map`，基底 `a819f38`。
- 新增盧植、皇甫嵩、朱儁三張透明圖像；對話與序幕提到名字（盧植也辨識「盧公」）時，顯示人物小記，姓名、圖像與一句身分說明。沿用曹操、孫堅、張角、張梁、張寶圖像。卡片不取代說話者，不添加新劇情分支。素材使用內建 imagegen，提示詞、檔案與維護方式見 [人物地圖紀錄](hero-character-map.md)；圖像是美術想像，非歷史肖像。
- 行軍旗幟改為本關主將頭像，移向本關地點，目的地顯示實際對手頭像。地圖置於序幕最前方，抵達後保留；減少動態設定立即抵達。第四章沿用軍隊起點與視角切換，第 19、20 關明示保全撤離；地點標籤避開相近城市，保留區域示意及原創支線說明。
- 戰場地圖同步顯示雙方姓名、圖像與完整 22 關列表。平板驗證捕捉到全螢幕完成時重開 dialog 的舊競態：排隊的 close 事件會誤恢復戰鬥；現在 dialog 仍開啟就忽略該事件，單元測試涵蓋相同事件順序。
- 驗證：完整單元 140/140；初步人物／地圖／營地回歸 22/22；第三／四章及人物地圖回歸 39 通過、1 個手機不適用鍵盤案例略過。手機 320px、平板 768px、WebKit 手機／平板最終 12/12，無重試；前輪 11 通過、1 項抓到上述全螢幕競態，修正後重跑全過。檢視窄手機人物卡與 WebKit 平板地圖截圖；沒有實機 iOS 驗證。
- 初版 `b384de2` 已由 [Pages 工作 42949158773](https://github.com/gm0621/pvz-web-prototype/actions/runs/42949158773) 部署。11 份修改前端與圖像逐位元一致，原遊戲入口也與未修改原檔一致。正式三種瀏覽器的行軍／地圖／減少動態六項通過。人物案例先因即時檢查尚未載入的圖片失敗；改為等待真實圖片載入後，桌機通過，手機與 WebKit 仍遇 30 秒載入逾時。診斷確認圖片回應 200 且可完整載入，沒有將逾時案例算作通過。
- 後續保留三張 PNG 原圖，新增無損 WebP 給網頁載入，總下載量由 6,194,581 降到 4,128,830 bytes（約 33%）。圖片變體及所有父層模組更新 `character-map-2`；桌機／手機兩項、320px／平板／WebKit 四項圖片測試均通過。沒有重新繪製或改動角色外觀。
- `cd25090` 無損版部署後，正式手機全三項通過，WebKit 圖片與減少動態通過；WebKit 行軍案例截圖等待字型逾時，使用 Playwright 既有 `PW_TEST_SCREENSHOT_NO_FONTS_READY=1` 重驗後通過，功能斷言不變。桌機皇甫嵩／朱儁圖片仍有下載逾時：診斷回應 200、`naturalWidth=1312` 但 `complete=false`；一張盧植約 47 秒才完成 1.4 MB 下載，並非解碼失敗。
- 最終網頁圖像改採 quality 85 WebP，保留 alpha 與原尺寸、原始 PNG；三張共 786,254 bytes，比 PNG 少約 87%。這一版彩色部分為有損壓縮，已檢視畫質；不可沿用先前「完全無損」說法。模組版本 `character-map-3`，圖像 `portrait-web-1`。四種手機／平板圖片測試 4/4 通過。
- 最終提交 `d4b7c93` 已由 [Pages 工作 42951616861](https://github.com/gm0621/pvz-web-prototype/actions/runs/42951616861) 成功發布，十份修改前端／WebP 與提交逐位元一致。桌機／手機圖片補驗 2/2 通過；最終正式桌機、手機、WebKit 平板共 9/9 通過（1.7 分鐘、無重試），涵蓋三位人物實際圖片完整下載、翻頁、三軍行軍、對手、視角切換、地圖暫停／恢復及減少動態。最終線上測試沿用截圖跳過字型等待設定、導覽及圖片載入等待上限；不跳過任何功能或圖片解碼斷言。

## 存檔、軍資與營地交易失敗保護（2026-11-11）

- 使用者授權檢查重整、重玩與儲存失敗，修正並測試後直接發布。分支 `codex/hero-save-transactions`，基底 `ab80922`，已核對遠端。
- 修正營地購買忽略保存失敗：寫入失敗回復扣款與商品／強化級數，顯示未購買原因。戰鬥藥包／糧袋先確認消耗已保存，再套用效果；失敗不消耗也不補血／補糧。
- 通關獎勵保存失敗仍留在當頁，結算新增「重試保存」；成功後隱藏警告，同關重玩不重領。重整前未成功保存的進度仍會遺失，畫面明確提示。
- 讀取拋錯或 JSON 損壞時，顯示警告並阻止本頁所有進度寫入，避免以新玩家狀態覆寫舊檔；重新整理再嘗試讀取。只使用英雄演義獨立本機 key，沒有改動原遊戲或帳號資料。
- 前端相依模組版本完整更新為 `economy-save-1`。新增七項失敗交易單元案例，修正前 0/7、修正後 7/7；完整單元測試 138/138 通過。
- 桌機／手機 Chromium 回歸 52/52；補強重整未保存獎勵、讀取恢復後新案例 12/12。檢視截圖發現固定保存警告遮住結算，改為結算／營地內順流顯示，重試按鈕獨立一列；最終保存及結算 24/24 通過，無重試。手機截圖確認文字與按鈕完整可見。受控快速結算用於流程驗證，不代表自然通關平衡；未使用真實玩家存檔。
- 已提交並發布 `a819f38`；[Pages 工作 42947496362](https://github.com/gm0621/pvz-web-prototype/actions/runs/42947496362) 成功，正式站 11 份前端檔案逐位元一致。正式桌機／手機六種保存流程共 12 項完成：首輪 7 項通過、5 項在 20 秒導覽上限逾時；將導覽上限放寬到 60 秒後單獨重驗五項全部通過，功能斷言未改。未定位網路延遲根因；未宣稱實機驗證。

## 手機與平板操作版面修正（2026-11-11）

- 使用者授權檢查手機／平板劇情、單挑、營地，修正與測試後直接發布。分支 `codex/hero-touch-layout`，基底 `5cf5df0`。
- 重現窄手機營地浮動「繼續故事」遮住商店商品與購買區；開啟商店、人物對話或整備面板時，出發列現在排在內容之後，關閉面板仍保留原入口行為。商店返回鍵增至至少 44px 高。
- 320px 劇情上一句被擠成兩行；360px 以下改成兩列導航，保留完整按鈕文字、頁數與觸控面積。
- 手機橫向單挑原本只能捲動切換人物、血條與控制鍵。新增 `duel-landscape.css`：矮螢幕一對一／二打一左右分欄，左側戰鬥與血條、右側台詞與招式，底部控制鍵；支援 568×320 與 667×375。僅改 CSS，不改單挑時鐘、動作、傷害或存檔。
- 新增 `playwright.hero-touch.config.js` 與 `hero-touch-layout.spec.js`，涵蓋七種 Chromium 尺寸及四種 WebKit 設定，共 33 項全過、無重試。驗證三軍劇情、前後句點按、商店購買／返回、營地對話／整備、單挑血條／控制鍵可見與旋轉後戰局不變。WebKit 是桌面引擎模擬，不等於 iPhone／iPad 實機驗收。
- 既有劇情全部戰前／戰後文案、營地經濟、單挑開場、血條與二打一回歸 36/36 通過。修正前窄手機測試重現兩項失敗，修正後通過。人工檢視窄手機劇情、橫向單挑與 WebKit 平板營地截圖。語法與 `git diff --check` 通過。
- 修改樣式版本統一 `touch-layout-1`，模組版本與原殭屍遊戲不變。已依本次授權提交 `15a8109` 並推送 main；[Pages 工作 42945046562](https://github.com/gm0621/pvz-web-prototype/actions/runs/42945046562) 部署成功。正式入口與四份修改樣式共五檔與提交逐位元一致。

### 正式手機／平板驗證

- 正式站 320×568、568×320 Chromium 的劇情／營地／單挑六項通過；820×1180 WebKit 的三項分開重跑通過，合計九項。包含三軍劇情前後句、商店購買／返回、營地對話／整備、一對一及二打一血條與控制鍵、旋轉不改戰局。
- 首輪正式 WebKit 程序在劇情案例停滯且未正常回報，已中止該執行；單獨重跑時加上操作／導覽／截圖上限並關閉 trace 與失敗自動截圖，保留相同功能斷言及正常截圖，劇情 1/1、營地與單挑 2/2 通過。未確認停滯根因，不將中止案例計為通過。正式測試只用隔離的本機存檔，沒有更動使用者資料；仍未宣稱實機 iOS 驗收。

## 其他章節與單挑回歸檢查（2026-11-11）

- 使用者要求繼續檢查其他關卡與單挑，發現問題即修正，通過後發布。分支 `codex/hero-duel-regression`，基底 `404fd7f`；遠端已核對。此次未發現新的遊戲邏輯缺陷，未修改前端或玩家資料。
- 修正第三章頭目雙路預警測試的時序誤判：原 fixture 在單路大招起手後才降低血量，卻期待當次變兩路。現在在出兵前設定半血並凍結測試時鐘，驗證狂攻起手的兩路預警；另新增單元案例保證蓄力途中進狂攻仍維持當次已公布路線、下一招才擴至兩路，避免未預警傷害。
- 新增十場單挑完整生命週期單元測試（九場一對一及第六關二打一）：反擊只扣一次、暫停拒絕指令、三路時間／資源／冷卻與位置凍結、飛箭延後到回戰場才命中、清理未完成攻擊、張角／張寶／張梁撤退、餘兵存活不提前結算。
- 新增第 3／6／13 關桌機與手機 UI 回歸：模擬 pagehide 暫停、恢復單挑、回戰場清餘兵後才給 80 軍資與進度。使用受控 fixture，不代表自然通關或實機鎖屏驗收。
- 驗證：`npm run test:hero:engine` 131/131 通過（包含 22 關各三種子的合法部署樣本）。戰役、第三章、單挑、開場、二打一及地圖首輪 49 通過、2 預警 fixture 失敗、1 手機鍵盤略過；修正後第三章與新增生命週期 UI 以 `--retries=0` 執行，21 通過、1 手機鍵盤略過。合計不重複 57 項瀏覽器案例通過，1 項按設計略過。語法與 `git diff --check` 通過。
- 本批僅測試與交接文件，因此不更動前端快取版本；保留正式 `withdrawal-settlement-1`。已依本次授權提交 `d39d2b0` 並推送 main；[Pages 工作 42942973439](https://github.com/gm0621/pvz-web-prototype/actions/runs/42942973439) 部署成功。正式入口、引擎與交接紀錄已逐位元核對一致。發布後第 3／6／13 關的六項桌機／手機生命週期 UI 測試全部通過、無重試及頁面程式錯誤；仍使用受控戰局與模擬 pagehide，不宣稱實機 iOS 或自然通關。

## 現有問題修正：撤軍最後一刻的存活判定（2026-11-11）

- 使用者確認先檢查並修正現有問題；沿用 `codex/hero-handoff-review`，基底 `ad6894f`。
- 重現第 19／20 關的結算時序錯誤：主將與護衛已在撤離區，任務先標記完成，同一戰鬥步驟內飛箭擊倒必要武將後仍會勝利。現在在傷害、移動與退場清理後，以零時間增量重查撤離條件，主將或護衛陣亡不再誤領通關與軍資；既有整備後召回仍可完成撤軍。
- 新增四項單元回歸，涵蓋兩關的主將／護衛致命命中與整備召回。修正前 4/4 重現失敗，修正後標準 `npm run test:hero:engine` 共 120/120 通過。
- Chromium 桌機／手機尺寸：`hero-history`、`hero-novel-camp`、`hero-settlement`、`hero-standalone` 既有 56 項通過，包含第一關真實 UI 出兵通關；修正後第四章既有 14 項再次通過。新增四項 UI 案例確認錯誤結算不會顯示、存檔與軍資不變，使用 `--grep 'does not award progress' --retries=0` 全部通過。首輪新案例因 `clock.pauseAt` 取到稍早時間而失敗，已將暫停時刻設為下一秒後重跑；不是遊戲失敗。第 19／20 關致命命中與正常撤軍使用受控 fixture，不當作自然通關／平衡驗證。
- 初次瀏覽器啟動受沙箱本機監聽限制，改以核准的執行權限完成。語法、資源版本一致性及 `git diff --check` 通過；檢視手機結算截圖，未做實機 iOS 或兒童遊玩驗收。
- 引擎及其載入鏈的版本參數更新為 `withdrawal-settlement-1`，原殭屍遊戲未修改。使用者於 2026-11-11 授權提交與正式發布；發布前已 fetch，遠端 main 仍為 `ad6894f`。部署與正式站驗證結果見下段。

### 正式發布驗證（2026-11-11）

- 功能提交 `eb73b2494c79d3d0ef4b7e1235d28d55d4948aab` 已快轉推送 main；[Pages 工作 42940526845](https://github.com/gm0621/pvz-web-prototype/actions/runs/42940526845) 建置與部署成功。
- 正式兩個入口與七份相關模組，共九份檔案與提交逐位元一致。使用者原網址 `/hero/?v=d2e2064` 也已載入 `app.mjs?v=withdrawal-settlement-1`。
- 正式站 Chromium 桌機／手機尺寸共 16 項通過、無重試：第 19／20 關正常撤軍與主將在撤離瞬間陣亡不領獎、獨立首頁、實際出兵、原殭屍入口、第一關真實 UI 出兵通關與保存。撤軍案例透過正式引擎的受控 fixture 加速，不代表自然通關／平衡驗收；獨立瀏覽器 context 的 localStorage 不影響使用者存檔。
- 首輪正式測試等待完整 `load` 事件逾時，當時畫面已顯示首頁；正式測試改等 `domcontentloaded` 並由實際 UI 斷言確認可操作後，以上 16 項完成。未宣稱已定位特定資源的延遲原因，亦未宣稱實機 iOS 驗證。正式測試暫存設定僅調整 GitHub Pages 子路徑與導覽等待方式，未加入專案預設。

## 接手檢查：完整單元測試入口與文件校正（2026-11-11）

- 基底 `ad6894f`，分支 `codex/hero-handoff-review`。已讀 AGENTS.md、開發指南與本交接；重新取得遠端專案，保留另一份本機舊副本。
- `npm run test:hero:engine` 原先僅執行 `hero-engine.cjs` 的 83 項，現改為執行 `tests/unit/hero-*.cjs`，一併涵蓋第三／四章、地圖與背景音訊；共 116 項。開發指南同步修正四章導覽與 22 關存檔上限。
- 實際驗證：修改後標準測試指令 116/116 通過，無略過；`git diff --check` 通過。本次未執行瀏覽器或實機驗收，沒有修改遊戲玩法或存檔。
- 正式網址（含使用者提供的 `?v=d2e2064`）目前 HTML 已列四章，入口載入 `app.mjs?v=history-coalition-1`；網址參數本身不固定 Git 版本。此檢查僅確認入口內容，不代表全站逐檔或互動驗收。
- 本批尚未提交、推送或發布。下一步依使用者指定的功能範圍接續；如修改戰鬥／畫面，執行相應瀏覽器回歸，保留原殭屍模式與玩家資料。

## 最新修改：第四章群雄討董與多軍視角（2026-11-08）

- 承接正式版 `a7b7a0f`／本機發布紀錄 `0adae90`，分支 `codex/historical-coalition`。新增 17～22 關，189～191 年：帝都風變、酸棗會盟、汴水撤軍、梁東突圍、陽人破敵、洛陽餘燼。全作四章 22 關、285 段戰前／後對話；原 `/` 殭屍遊戲不變。
- 曹操／夏侯惇／曹洪與孫堅／程普／黃蓋可操作，獨立數值、技能、三格攻擊素材；徐榮、華雄與董卓軍士兵有新造型及攻擊圖。主角卡、對話、營地、結算、行軍旗號全部隨軍隊切換。新軍使用「同袍合陣」，兵器整備沿用三個舊角色欄位，對外不顯示舊人名。新增洛陽廢墟場景。
- 六關加入使者護送、三路備糧發車、撤軍、赤幘誘敵、華雄軍戰、城內整備。徐榮最低保留 35% 生命，兩場歷史敗戰只以保全撤退完成任務；接應須等待主將出場後 18 戰鬥秒，指定主將與護衛存活，全體友軍回到左側。主將突破仍立即敗戰；原九場一對一與第六關二打一不變。
- 每關有小說序幕、往返對話、歷史問答、可展開史書／改編小檔案、來源連結及營地聊天。明示關羽斬華雄屬演義，史書為孫堅軍破敵；董卓 190 年迫遷／焚城與孫堅 191 年入洛分開說明。第 20 關明示換軍視角，不串成曹操一路走到孫堅陣地。詳見 [史料與玩法規格](hero-history-chapter-four.md)。
- 舊 16 關進度接第 17 關，軍資／行囊／兵器保留，首次通關 80、重玩不重領。模組快取 `history-coalition-1`。暫停、劇情與單挑不推進任務。沿用音樂與技能音效，未新增錄製配樂或人聲。
- 驗證：108 項引擎／地圖／存檔測試通過，含 22 關各三種子合法部署通關樣本。14 項新章桌機／手機 UI 通過（史料、問答、對話、部署、糧車、誘敵、撤退結算、華雄蓄力／揮擊／暫停、洛陽整備）。舊戰役、第三章、二打一與特寫 35 項通過，手機鍵盤案例略過；已確認原入口、第一關實際 UI 出兵通關與技能音效波形。營地／結算 22 項案例已完成回歸，最後 4 項滿列／儲存失敗恢復獨立重跑通過。修正武器圖超出單位範圍攔截鄰路點擊、儲存警告攔截兵卡及頭目狀態列文字對比。初輪新測試未計入既有 0.7 戰鬥時間倍率與部署軍糧、舊快速通關 fixture 未匹配新射手 HP 表達式，已修正；不把加速結算 fixture 宣稱為自然通關。人工檢視桌機／手機角色、對話、營地與特寫。未做實機 iOS 或兒童遊玩驗收。
- 發布：本機檢查完成，準備推送；部署結果另補記，不以本段代表正式站已更新。

## 最新修改：敵將大招特寫與預警聲（2026-11-08）

- 承接 `dd25c82`／本機發布紀錄 `3bf2ff3`。大將與第八關支援將開始蓄力時顯示 0.85 戰鬥秒的橫幅：角色半身特寫、姓名、招式名稱、危險路線；法術依風雨／雷／火配色。退場後保留既有路線預警，不改技能傷害及出招時間。
- 橫幅不攔截點擊，仍可換路與操作；取同一戰鬥時間，暫停凍結，單挑／結算／離開戰場隱藏。減少動態偏好取消滑入、縮放與流光。多將同時蓄力顯示其他施法者，不疊多張橫幅。
- 新增短促鼓／鑼預警，兵器與風雨雷採不同頻率／音色；與後續命中音效分開。每次施法只播放一次，遵守音效開關、瀏覽器解鎖與背景靜音；沒有加入角色人聲。現有立繪裁切特寫，未生成新素材。模組快取統一 `boss-cutin-1`。
- 驗證：98 項引擎／第三章／地圖測試通過；8 項桌機／手機特寫測試（含實際戰局自動觸發、換路、暫停、同時施法、減少動態、每招單次音效）及 2 項實際音效波形／靜音測試通過；既有 12 項場景音訊回歸通過。人工檢視桌機／手機截圖。初版測試的獨立戰局被主畫面時鐘覆寫、頻率取樣讀到排程前預設值，已修正測試並重跑通過。未宣稱實機 iOS 或真人聽感驗收。
- 發布：`a7b7a0f32892682605441e5c1f6343feca852665` 已推送 main，[Pages 工作 42487119626](https://github.com/gm0621/pvz-web-prototype/actions/runs/42487119626) 建置及部署成功。正式站 22 份程式／HTML／樣式與提交逐位元一致；手機尺寸正式站透過加速出場測試確認韓旌「黃旗號令」特寫、暫停凍結與返回戰場，沒有頁面程式錯誤。


## 最新修改：第三章、行軍演出與大將交戰（2026-11-08）

- 分支 `codex/chapter-three`，已整合正式版 `68714b2`（合併提交 `a392356`），保留原二打一、1／1.5／2 倍速、錄製配樂、背景靜音與敵兵動作。修改限 `/hero/` 及對應測試／文件。
- 新增第三章 11～16 關：護送鄉民、符旗破霧、關羽戰張寶、三波黃旗衝鋒、張飛戰張梁及三兄弟合力救援。明示為黃巾背景的遊戲原創支線，不當作史實。每關有序幕、對話、問答與營地內容；二張再戰後撤退。進度與軍資擴至 16 關，首次通關仍 80，舊十關存檔接第十一關。
- 戰前自動播放前站 → 本關的行軍旗與路線，約 4.2 秒收合，可略過；新增原創地點不冒充實際地理路線。桌機選單位後方向鍵移動，A 自動前進、S 駐守，彈窗／輸入欄位／暫停不誤觸。
- 雷烈新增透明三格斧擊素材，蓄力、劈下、收斧與反擊時鐘同步，不再靠旋轉立繪；保持雙雄三血條與實際扣血。敵將登場的策略提示改成金色「破敵要訣」、編號步驟、明示血量與指定武將，手機可捲動且迎戰鍵可操作。
- 主將加入開場護身減傷、大招後兩秒破綻增傷、第三關起半血一次狂攻與兩路預警。支援將不套減傷／狂攻，單挑規則保留；前兩關減傷較輕。光色及 HUD 提示與戰鬥暫停同步。
- 驗證：98 項 Node 引擎／地圖測試通過（含 16 關各三種子合法部署通關樣本、任務門檻、護身／狂攻／破綻、進度與軍資）。桌機／手機新功能、舊戰役、二打一首輪 25 項通過，手機鍵盤案例略過。新增大將兩路預警與破綻 UI、舊存檔與新增說話者的回歸已通過；營地、音樂、九組單挑開場、第一關實際 UI 出兵通關、原遊戲入口回歸完成；測試原先寫死十關與只有三位說話者，已更新契約並針對四項桌機／手機案例重新通過。發布提交 `dd25c825c865032a982658eac1f714cb328c5121`，已推送 main，由 [Pages 工作 42486332221](https://github.com/gm0621/pvz-web-prototype/actions/runs/42486332221) 成功建置與部署。正式站 28 份 HTML／模組／CSS／圖片與提交逐位元一致；手機尺寸正式站確認十六關目錄、舊十關存檔接續、自動行軍、護送出兵與第七關破敵要訣，無頁面程式錯誤。未宣稱實機 iOS 驗收或兒童實際遊玩測試。
- 版本參數統一 `chapter-three-1`，使用同一音訊與引擎模組。未新增角色人聲。


## 最新修改：第六關雙雄聯手（2026-11-08）

- 基底 main `4661962098e4ec61ce0c6cf5aa7455feb11f698b`；限英雄演義。關羽與張飛都存活在場時，關羽同路近身雷烈觸發二打一；張飛可在另一路。未部署或已退場的武將不會憑空加入。頭目開場與戰場提示說明條件。
- 專屬二打一開場、三個實際 HP 血條、關羽試刀、雷烈反撲、張飛架矛救援、繞背轉向、兩段連擊與「青龍蛇矛・雙雄破陣」收尾。最後命中後 0.6 秒才倒地，19 秒結束。七場既有一對一編排保持不變。提示未來也可能一打二，本次僅實作第六關二打一。
- 雷烈反擊關羽、張飛各一次、各最大 HP 3%，最低留 1 HP。單挑期間三路時間、資源與攻擊凍結；結束清理兩將未完成攻擊，保留原位置，剩餘敵軍仍須清除。演出由單挑時間取樣，暫停同步凍結動作、特效、扣血。
- 沿用兩將六格攻擊圖與雷烈立繪，不新增雷烈骨骼／逐格素材。字幕置於演出區下方，三血條在上方；窄畫面可捲動面板，控制列固定於面板底部。模組版本 `team-duel-1`。
- 實際驗證：引擎 83/83 通過，含十關三種子合法部署樣本及四項二打一測試（觸發、雙目標反擊、暫停、合擊傷害／回戰場、轉向）。桌機／手機 UI 測試新增 2 項並完成收集，未實跑：此環境 Chromium 先前因 socket 權限無法啟動，不能宣稱實機 iPad 或視覺驗收通過。發布後另驗證 Pages 工作與正式檔案內容。


更新：2026-11-08（Asia/Taipei）。目前規格見 [英雄演義獨立版](hero-standalone.md)，下方舊紀錄僅供追溯。

## 本次修改：交接校正、勝負與保存、七組單挑及雙方血條（已發布）

- 基底 main：`66a940883759060d6c09db649a0b7382b44993c0`。本批限英雄演義，原殭屍遊戲入口、程式、帳號、商城、季度及存檔未修改。
- 主將突破立即敗戰；普通敵軍／支援將仍扣防線。張角被擊敗的劇情撤退保持勝利條件。新增敗戰說明，防止主將突破後因敵軍清空誤判勝利。
- 保存函式回傳成功與否；結算失敗顯示僅本頁暫存，不宣稱已保存。後續保存成功清除警告。
- 七組單挑有不同攻防順序、時間、招式文字與武器位移。新增雙方實際 HP 數字及血條，保留受傷比例；敵將反擊命中我將，每次最大 HP 的 3%、兩次共 6%、至少保留 1 HP。沿用自動單挑及張角撤退，不增加玩家選招。
- 所有命中、血條、動作依同一單挑時間；暫停凍結。快取版本 `duel-variety-1`。
- 已更新獨立版規格、開發指南、README 對話數及共用入口的英雄規則；舊動畫交接明示歷史適用範圍。舊紀錄中的六關、無裝備、人聲、待發布與測試數不代表目前狀態。
- 實際驗證：Node 引擎 61/61 通過，涵蓋原十關三種子通關樣本、新主將突破規則、七組編排、反擊延遲命中／只扣一次／暫停／最低生命及張角撤退。瀏覽器案例已補入，尚未實跑：前次標準 Chromium 下載無效，現有 Chromium 因系統 socket 限制無法啟動。不可宣告桌機／手機、實機 Safari 或視覺驗收通過。
- 發布：使用者於 2026-11-08 明確要求發布，PR #7 已合併。正式功能提交 `94d0036847c50337a62e82528661760f8f82be21`，由 [Pages 工作 42455802631](https://github.com/gm0621/pvz-web-prototype/actions/runs/42455802631) 成功部署。27 份正式 HTML／模組／CSS 與該提交 Git blob 雜湊全部一致；正式入口確認雙方血條節點及 `duel-variety-1` 資源。這是下載內容驗證，不等同瀏覽器互動或手機視覺驗收。本提交僅補記發布結果。
- 待補驗證：在可啟動瀏覽器的環境執行英雄模式回歸，驗證手機直橫向雙血條與控制鍵、受傷回戰場、儲存失敗／恢復，以及既有第一關 UI 通關。瀏覽器環境阻礙仍未解除，不宣告通過。

## 歷史紀錄的閱讀方式

以下依原順序保留舊版本內容，包括當時測試、發布與限制，不應直接當成今日待辦或現行規格。

# 歷史開發紀錄

更新日期：2026-11-08（Asia/Taipei）。以當前程式與 GitHub 部署為準，本文件不是未來操作授權。

## 歷史：本次開發：輕快戰鬥曲、疾行兵突襲、移除人聲與敵將動作（已發布）

- 功能提交 `b294f01` 已快轉推送至 `main`，由 [Pages 工作 42447231173](https://github.com/gm0621/pvz-web-prototype/actions/runs/42447231173) 成功建置、部署。正式站十份入口／程式／樣式／圖片／音訊與提交逐位元一致；舊戰鬥曲及抽查的三段人聲網址均回傳 404，確認不再部署。

- 依使用者要求，完整移除劉備、關羽、張飛的六段人聲檔、預載／解碼程式、出陣戰吼與單挑勝利觸發。保留背景配樂及 WebAudio 兵器、法術、風雨雷等非人聲效果。前端音訊模組更新為 `scene-audio-3`；被刪檔案仍可由 Git 歷史還原，但不再由遊戲請求。
- 張梁、張寶不再旋轉整張靜態立繪假裝攻擊。以 imagegen built-in 依既有角色圖製作兩張 2172 × 724、三欄一列透明動作圖：張梁舉刀／斬落／收刀，張寶蓄杖／揮杖施符／收杖。第一版張梁帶灰白底，已用同一技能精準去背；最終素材與生成規格記錄於 `hero/assets/yellow-turban-generals-prompts.md`。
- 二張的三格切換直接取 2.5 秒技能預警的戰鬥時間：前段蓄力、命中前 0.45 秒出手、技能發動後收招；暫停與單挑會自然凍結。新瀏覽器測試檢查兩名武將各自的素材路徑、0／1／2 三格、風雨效果及暫停凍結。
- 一般戰鬥曲換為 32 秒循環的〈晴野行軍〉：126 BPM、明亮笛聲、琵琶、輕鼓與木魚，降低原曲的沉重戰鼓感；單挑仍保留獨立的激昂〈陣前爭鋒〉。新檔 `battle-light.m4a` 為 44.1 kHz 雙聲道 AAC，舊 `battle-lively.m4a` 已移除。
- 第三關起每關在一般敵軍約 35%／70% 進度各加入一名「黃巾疾行兵」。疾行兵由不同路線高速突入，畫面有紅金姓名牌與「急」徽記，並顯示換路補位提示；生命較普通刀兵低，重點是迫使玩家跨路調度，不靠堆高血量拖長戰鬥。額外敵兵不重複推進原波次計數，也不影響頭目出場與單挑。
- 驗證完成：49 項引擎案例通過，包含十關各三種子合法出兵通關與新增跨路突襲；音樂、戰役、單挑、疾行兵、張梁／張寶與風雨雷共 36 項桌機／手機案例通過，突襲提示追加後另以桌機實景複驗；此前主要戰役／結算／小說／獨立流程 50 項亦全數通過。JavaScript 語法與 `git diff --check` 通過。

## 歷史紀錄：營地商店返回鍵（已發布）與當時的人聲規劃

- 道具商與武器商面板右上新增「← 返回營地」。不購買即可關閉商店、清除攤位選取狀態，焦點回到剛才的商店入口；不扣軍資、不改行囊。`camp-view.mjs`、`app.mjs`、`novel-camp.css` 與入口快取版本統一為 `camp-return-1`。功能提交 `60b41cc`，使用者於 2026-11-08 明確要求只先發布返回鍵，已由 [Pages 工作 42445317981](https://github.com/gm0621/pvz-web-prototype/actions/runs/42445317981) 成功部署。
- 新增桌機／手機測試，依序進入武器商、道具商後直接返回，確認兩次都關閉面板、焦點正確且存檔與 80 軍資不變。營地、章節目錄、購物、戰後流程、出兵控制與手機版面合計 22 項通過；另有返回鍵集中測試 2 項通過。人工檢視手機商店長頁，返回鍵與標題並排可見，未擠壓商品卡。部署後手機尺寸實站再次操作兩間商店，面板可關閉、焦點返回、軍資維持 80，無頁面程式錯誤。
- 劉備／關羽／張飛新版系統語音試聽當時被使用者判定太機械，未整合、未發布。此段為歷史規劃；使用者後續決定全數拿掉人聲，已由本次 `b294f01` 移除，勿再補回。

## 歷史：本次開發：七段場景配樂、單挑專曲與三兄弟戰吼（已發布）

- 分支 `codex/scene-music-hero-voices`，基底為 `ba3c82c`，功能提交 `0f54e87`。使用者於 2026-11-08 明確要求發布；發布前確認遠端 `main` 仍為基底，已快轉推送。正式版本由 [Pages 工作 42443909396](https://github.com/gm0621/pvz-web-prototype/actions/runs/42443909396) 成功部署。
- 保留首頁錄製版〈桃園歡宴〉，新增故事〈桃園說書〉、整軍〈整軍出發〉、一般戰鬥〈義軍疾行〉、單挑〈陣前爭鋒〉、營地〈軍帳小聚〉及勝利〈凱歌同樂〉。畫面切換會自動換曲，單挑開始改用 152 BPM 急鼓、號角與快撥弦，單挑結束回到一般戰鬥曲；音樂關閉時不會自行重開。
- 劉備、關羽、張飛各有一段短戰吼與一段「武將討取！」。三人成功出陣時播放各自戰吼；單挑終結一擊只播放當前武將的勝利語音一次。語音沿用音效開關，靜音、頁面隱藏或音訊未解鎖時不強制播放。
- 人聲為本批自行合成及後製的遊戲化角色聲線，沒有模仿特定演員、引用影視／遊戲台詞錄音或宣稱為歷史人物真聲。配樂同為原創程式編曲與合成音色，不宣稱使用真人國樂實錄。
- 音訊以同一 WebAudio 音樂／音效匯流排管理，錄製檔播放失敗時仍保留原十關合成戰鬥配樂作為備援。前端快取版本為 `scene-audio-2`。
- 驗證完成：76 項不重複桌機／手機案例通過，涵蓋七種場景配樂、實際單挑切曲、三人出陣戰吼、六段人聲解碼與非零波形、單挑勝利語音、音樂／音效靜音、結算／營地、故事、戰役、單挑開場及第一關真實 UI 流程；另有 4 項單挑曲集中複驗通過。JavaScript 語法與 `git diff --check` 通過。部署後 17 份正式程式／音訊檔與提交逐位元一致；手機尺寸實站操作通過首頁、故事、戰鬥切曲、劉備出陣戰吼及單挑曲播放，無頁面程式錯誤。音訊波形與瀏覽器播放已自動驗證，未取代真人對音樂風格與角色音色的主觀驗收。

## 歷史：本次開發：戰鼓配樂、同路部署與黃巾三將法術（待發布）


- 分支 `codex/battle-music-yellow-turbans`，承接已發布近戰距離版本。沿用使用者完成後直接發布偏好。
- 十關 WebAudio 戰鬥配樂重編為八分音符脈動、重鼓／副鼓、低音持續節奏、撥弦與號角應答；四個樂句交替強弱和收尾鼓花，各關保留不同旋律與速度。主選單錄製版〈桃園歡宴〉保留。新增風／雨／雷專屬音效。仍為合成編曲，沒有宣稱使用實錄國樂；音樂與音效各自開關，單挑共用同一音訊模組。
- 三兄弟可各一位同路。修正先選待部署兵卡再點到既有友軍時被切換選取的問題，現在會直接部署到該路。保留每路總共三人上限、軍糧與武將唯一規則；軍糧不足提示在專注戰鬥模式也可見。三將合計需 300 軍糧，起始 220，需等待補給。
- 使用者追加確認保留石魁 65% 破盾設定。出場提示明列「先打到 65% 以下，再讓劉備同路近身」，血條旁常駐條件，劉備提早近身另提示六秒。獨立提示不被頭目蓄力訊息覆蓋；破盾後顯示可單挑，技能、單挑及暫停仍用戰鬥時間。
- 張梁／張寶原本僅在對話提及，現在第八關（第二章第二回「長社火光」）分別在第六／十二次出兵時於上／下路登場，有各自血量、名字及新透明立繪；主將焦魯及既有單挑保留。二張敗後撤走，不提前結算關卡、不取代主將單挑。出陣和呼風喚雨為遊戲改編，故事註記明示；未更改第一章六關時間線。
- 張梁「呼風裂陣」預警後同路傷害 12、擊退；張寶「喚雨迷陣」傷害 8、移動減速三秒。均可在 2.5 秒預警期間換路閃避。張角既有符雷改為整路雷光、雙落雷與地面符陣，保留半血後兩路攻擊。風雨雷視覺均依戰鬥時間，暫停／單挑凍結，減少動態偏好停用位移。
- 新立繪由 imagegen built-in 生成，提示記錄在 `hero/assets/yellow-turban-generals-prompts.md`；新模組 `weather-generals.mjs`、樣式 `weather-battle.css`。音訊／資料／樣式快取 `storm-battle-1`，app／引擎／單挑載入鏈 `storm-battle-2`，原殭屍遊戲與存檔格式未修改。
- 引擎 48 項通過，含十關各三種子合法出兵通關、三將同路、風雨預警／閃避／暫停、二張生成及撤退、石魁門檻與提示。桌機／手機共 32 項不同 UI 案例通過；最終 18 項音訊、同路部署、破盾提示、風雨雷視覺檢查全部通過。已檢視手機雷陣及桌機／手機風雨畫面。UI 敵將使用受控生成 fixture，非自然通關；音訊 analyser 驗證實際訊號及靜音，非主觀聽感評分。破盾當下同步清除舊提示，追加回歸 48 項引擎與桌機／手機 2 項破盾案例均通過。正式發布已完成。

## 歷史：本次調整：近戰兵器距離與早期反擊（已發布）

- 正式版本 `0d39afcdd0384eab0e483f80c2c143adafea2d89`，由 [Pages 工作 42440135033](https://github.com/gm0621/pvz-web-prototype/actions/runs/42440135033) 成功部署。本完成紀錄為本機交接提交。

- 分支 `codex/melee-reach-balance`。關羽普攻距離由戰場寬度 14% 調為 9%，張飛由 22% 調為 11%；劉備 8%、弓兵 29% 保留。選取範圍直接使用同一數值，兵卡／整備文字改為大刀近戰、長矛稍長。未改普攻傷害、攻速、血量、技能或敵軍數值。
- 45 項引擎測試通過，含十關各三種子合法出兵通關、矛兵近距離後排協作及前兩關兩將各三種子的敵兵反擊回歸。新增回歸使用實際生成的首名敵兵，停止後續生成以隔離單兵交戰，非完整關卡難度評分。
- 種子 42 的單兵比較：第一／二關關羽由無傷改為受傷 8／9，張飛由無傷改為受傷 16／18；皆能擊敗敵兵。第三關關羽受傷 20；張飛已解鎖怒吼，仍可能無傷打敗單名普通敵兵，保留技能用途，不保證每次戰鬥都會受傷。
- 快取版本 `melee-reach-1`，同步更新 app、共用故事資料、引擎及單挑載入鏈。24 項桌機／手機檢查通過，包含第一關實際 UI 通關、三將揮擊、雙方單挑與既有存檔；正式站七份前端檔案逐位元一致，桌機／手機實際選取關羽與張飛分別顯示 9%／11% 範圍，無頁面錯誤。

## 歷史：本次開發：凱旋軍資結算與滿員提示（已發布）

- 正式版本 `80272a9da9b5b1c22f2d7f3fe9f7df5167f0d4d6` 已由 [Pages 工作 42438669777](https://github.com/gm0621/pvz-web-prototype/actions/runs/42438669777) 成功部署。六份正式前端檔案與本機逐位元一致；手機實站受控首勝驗證 +80、持有 80、軍資動畫、重玩 +0、營地持有數一致，無頁面程式錯誤。最終行動版按鈕排版調整後另重跑十項結算測試全數通過。本完成紀錄為本機文件提交，正式遊戲版本仍為上述 80272a9。

- 分支 `codex/battle-settlement`，承接已發布 `5ee8425` 與完成紀錄。使用者確認每路上限並要求關卡收尾，追加「多一點特效和動畫」；沿用完成後直接發布偏好。
- 保留每路三名友軍上限。集中 `LANE_CAPACITY`／`laneCount`，路線持續顯示人數（0／3 至已滿 3／3），換路按鈕標示該路已滿；嘗試移入時顯示可見的原因及「先調走一名友軍」提示，集中戰鬥模式也看得到。滿路內的現有單位仍可前後移位，移出一人後可正常換入。
- 戰鬥結束顯示獨立軍資戰報：勝負、三兄弟、故事收尾、本次實際入帳、目前持有軍資與獎勵原因。首次過關通常 +80；重玩、敗戰 +0 並說明不重領／不扣已有軍資；接近 99,999 上限時顯示真正增加的差額。軍資仍於勝利時一次入帳，畫面及動畫不二次領取。玩家按前往營地才繼續，保留再玩本關和回首頁。
- 凱旋動畫包含戰報展開、印章落下、三將錯開入場、捷報橫幅、六枚軍資、十二個光點、掃光與數字彈出，沿用慶功音效；重玩無軍資掉落，敗戰平靜收尾。動畫約兩秒，不阻擋操作；減少動態偏好停用動畫。純 CSS 與既有人物素材，沒有新生成圖片。
- 驗證：44 項引擎測試通過；24 項桌機／手機主流程檢查通過，追加動畫及減少動態後 10 項結算檢查全數通過，合計 26 項不同 UI 案例。涵蓋首勝／重玩／敗戰／軍資上限、再次結算不重領、營地、原小兵操作／敵兵三格、滿路說明、移出後換入及減少動態立即繼續。結果測試使用受控頭目／敗戰 fixture，非自然戰鬥平衡驗證。已檢視手機戰報與滿員提示截圖。
- 快取版本 `settlement-1`；未修改獎勵金額／商店規則、存檔格式、原殭屍遊戲。待發布後補記實站確認。

## 歷史：本次開發：小兵調動、敵兵揮擊與營地出發按鈕（已發布）

- 發布完成：正式提交 `5ee84259406be578e4b48f2eeb6d1207c0c45b07`，由 [Pages 工作 42437334202](https://github.com/gm0621/pvz-web-prototype/actions/runs/42437334202) 成功建置、部署。八份正式程式／圖檔與本機逐位元一致；手機實站通過兩名弓兵個別前進、再點本人駐守、射程新樣式、敵兵完整三格、營地購物時出發按鈕留在視窗內與繼續回呼，無頁面程式錯誤。實站使用受控生成敵兵與營地 mount fixture，非自然通關；本機完整第一關另已正常 UI 通關。本完成紀錄為本機交接提交，正式遊戲版本仍為上述 5ee8425。

- 分支 `codex/troop-controls`，使用獨立 worktree 保留另一工作區；基底含已發布錄製配樂 `6629e57` 及完成紀錄 `236320c`。沿用使用者本次開發「完成後直接發布」要求，待正式站確認後補記版本。
- 友軍弓兵可點場上個體選取，再點地面或使用前進／後退／駐守／上下換路／自動前進。選取用單位 ID，不會同時命令所有弓兵；再點本人立即駐守，原兵卡仍負責付費增援。預設駐守、三人一路、換路冷卻、暫停／單挑禁止調動與原武將唯一規則保持。弓兵手動前進時先移位，抵達或被敵方阻住後駐守射擊，避免有敵人在射程內就無法執行前進。
- 刀賊、盾賊新增三格手繪揮擊（蓄力／出刀／收招），不是整張立繪旋轉。`ENEMY_SWING` 為 .66 秒、.24 秒命中，姿勢／傷害／刀光使用同一戰鬥時間，暫停及單挑凍結；敵兵被擊倒／暈眩或目標換路、離開命中範圍時取消傷害。大將既有技能與單挑不變。
- 射程顯示改為淡金色地面弧線和漸層，移除虛線框／文字牌；提示終點仍依真實兵種射程。選取改為腳底光圈與深綠姓名牌。
- 營地新增底部 sticky 出發列：淺紙底、金色大按鈕、下一步提示，購物時也能看見「繼續故事」。仍可跳過購物與聊天，敗戰顯示重新出戰；原回戰後故事流程不變。
- 新素材 `hero/assets/attacks/yellow-turban-troops.png`（1536×1024，三欄兩列），使用 imagegen skill built-in；提示與初稿修正記錄在同目錄 `yellow-turban-troops-prompts.md`。第二版修正武器跨格，瀏覽器 canvas 已確認 alpha 與分格透明邊界，未新增 CLI 或去背依賴。
- 已通過 44 項引擎檢查，含個別弓兵命令、射程內前進、敵軍延遲命中／閃避／暫停，以及十關合法出兵樣本；首批 UI 20 項最終通過，其中舊測試以單一時間點等待短暫命中格造成一次重試，已改用 MutationObserver 記錄完整三格；後續 34 項桌機／手機回歸全數通過，涵蓋真實第一關出兵通關、原三將姿勢、音訊開關、教學、換路、小說與營地。盾賊兩平台補驗證亦通過，合計 50 項不重複 UI 案例。受控敵軍生成與營地 mount fixture 不代表自然通關驗證。
- 前端快取版本 `troop-control-1`。同步對齊單挑開場的音訊 import 到既有 `menu-bgm-1`，避免產生第二份音效開關；未修改原殭屍遊戲／雲端／玩家存檔格式。

## 歷史：本次開發：錄製版主選單配樂〈桃園歡宴〉（已發布）

- 發布完成：正式功能版本 `6629e579dc27605b93a896a9432515da4336e0a0`，由 [Pages 工作 42436469157](https://github.com/gm0621/pvz-web-prototype/actions/runs/42436469157) 成功建置、部署。實站確認 `app.mjs?v=menu-bgm-1`、M4A／WAV 兩種來源與循環屬性；點音樂後 M4A `readyState=4` 且實際播放，按鈕顯示「桃園歡宴」。從主選單進入目前第 4 關時錄製曲停止並切為「青龍長吟」，返回主選單後錄製曲恢復播放；正式站同時保留最新單挑對峙動畫。
- 分支 `codex/menu-recorded-bgm`，開始時基底為 `62f4c24`；開發期間遠端 `main` 新增單挑對峙動畫 `932593a`，本批已重播到該正式基底並保留其程式、測試及快取版本。使用者於 2026-11-08 明確要求發布本批音樂。加入本次原創的 64 秒歡樂慶典配樂，M4A 主檔與 WAV 相容備援位於 `hero/assets/audio/`；只套用於 `/hero/` 主選單，十關既有 WebAudio 戰鬥配樂不變。
- 音樂仍由玩家點既有按鈕啟動，以符合瀏覽器自動播放限制。主選單循環〈桃園歡宴〉；進入故事／戰鬥切回該關合成曲；回主選單恢復錄製曲；從主選單續戰也會恢復正確關卡曲。音樂關閉、快速切換、音效匯流排及頁面隱藏處理沿用原契約。若瀏覽器無法播放錄製檔，退回第一關的合成桃園曲，不讓音樂按鈕失效。
- 新增桌機／手機錄製曲切換測試，確認兩種音訊來源、循環、主選單／關卡往返與按鈕曲名。重播到最新 `main` 後，音訊、單挑開場與原單挑演出 20 項全數通過；`tests/hero-standalone.spec.js` 與 `tests/hero-campaign.spec.js` 桌機／手機 30 項全數通過；`node --check` 與 `git diff --check` 通過。

## 歷史：本次開發：單挑前雙將對峙動畫（已發布 932593a）

- 使用者在本次發布工作中追加單挑亮相畫面需求，沿用「完成後直接發布」授權。已完成的章回目錄／軍帳版正式提交為 `62f4c24`。因原工作區同時出現獨立背景音樂修改，本功能改於獨立 worktree、分支 `codex/duel-versus-effects` 開發，沒有覆蓋或納入其未完成音樂檔案。
- 七組既有單挑新增約四秒雙將對峙：兩側立繪衝入、斜向金色刀光、放大的「對決」字樣、碰撞震波、十四道火星、移動速度線、姓名／稱號／兵器、角色叫陣與退場轉場。使用既有遊戲立繪與程式動態，不複製參考圖片；不顯示虛構武力數值。三將與七位敵將各用對應素材及兵器名稱，鄧茂為山賊大刀。
- `duel-entrance.mjs` 與 `duel-entrance.css` 管畫面；引擎 `entranceElapsed` 為獨立的 3.2 秒單挑時間（既有播放倍率 .805，約 4 秒現實時間）。開場先凍結戰場、補糧、傷害、波次、技能及正式單挑進度，結束才開始原本 15 秒單挑時間線。略過只結束亮相，不跳過對打或提前造成傷害。
- 動畫全部取自戰局時間，沒有獨立 CSS animation／timer；暫停即凍結。提供暫停／繼續與略過按鈕；系統減少動態偏好改成靜態對峙，仍自動接入戰鬥。桌機、手機直向與橫向均保留控制按鈕。鼓點、揮擊、碰撞、轉場重擊沿用音效總開關，音樂模組未修改。
- 驗證：41 項引擎測試通過，包含新增開場暫停／略過／零額外傷害及十關各種子合法出兵樣本；32 項不重複桌機／手機檢查通過（首批 30、追加橫向 2，開場案例另重跑 6 項）。包含七組肖像解碼、不同兵器、正常／減少動態自動轉場、暫停、略過、原單挑雙方反擊與終結、十關小說／問答、營地購買與接續結算。單挑以受控敵將 fixture 驗證，非自然出戰觸發的平衡驗證。人工檢視桌機、手機直向／橫向截圖。
- 前端快取版本 `duel-entrance-1`，待發布完成後補記正式版本及實站檢查。

## 歷史：本次開發：章回目錄與戰後互動軍帳（已發布）

- 發布完成：正式版本 `62f4c24c219c3072ba7bc69da5c41c8d3e4eaa63`，由 [Pages 工作 42435060329](https://github.com/gm0621/pvz-web-prototype/actions/runs/42435060329) 成功建置、部署。六份正式前端檔案與本機逐位元一致；手機實站通過章回分頁／鎖定、對話配色、受控結算進營地、張飛與劉備接話、兵器購買／扣款、軍議桌、接回戰後故事及原遊戲入口，無頁面程式錯誤。此完成紀錄為本機交接，正式遊戲版本仍為上述提交。

- 分支 `codex/chapter-book-camp`，承接未發布的對話配色修正 `e11823a`。開始前 fetch 確認遠端 main 仍為 `3ae32cc`；使用者於 2026-11-08 追加明確要求「完成後，直接幫我發佈」；待檢查通過後發布並驗證正式站。
- 首頁改為可收合的「章回目錄」，章節分頁、可捲動的關卡名稱列表與已完成／下一站／未解鎖狀態，一次只顯示一章。原本的繼續故事、舊進度與重玩規則保留；章節按鈕由關卡資料產生。
- 移除首頁「回營地逛商店」。營地只由戰後結算進入（保留敗戰整備重試）；以既有人物素材和 CSS 軍帳、地毯、軍議桌、旗幟呈現可點場景，無新增第三方圖片。
- 點關羽／張飛可開啟每關不同的兩段對話，張飛的談話由劉備或關羽接話，共十關二十組；敗戰另有鼓勵與戰術提示。全部為遊戲原創補寫，並非歷史引文。可自由略過，不影響獎勵。
- 點中央軍議桌可看三將兵器強化、射程、已解鎖絕招及行囊；兩側道具商、武器商保留實際購買／裝備／補給機制。整備完成接回該關戰後故事，再往下一關。未新增編隊存檔或自由走動系統。
- 新模組 `hero/camp-talk.mjs`、樣式 `hero/chapter-camp.css`；app／camp-view／新增資源快取版本 `chapter-camp-2`。原引擎與本機經濟規則未修改，原殭屍遊戲未修改。
- 已通過 12 項桌機／手機主要檢查：章節切換與鎖定、十關兩位人物互動、購物與重載、補給使用、結算進營地及回到故事、小說開場與雙方單挑。商店獨立檢查使用 mount fixture，結算使用受控頭目 fixture，非自然戰鬥平衡驗證。首次新 fixture 漏加 active 顯示 class，修正測試後全部通過。
- 人工檢視桌機／手機章回目錄與營地截圖，修正商店與人物標籤的重疊。追加 48 項既有流程／新版營地回歸全數通過，合計 56 項不重複案例；包含桌機與手機第一關實際 UI 通關、第二章續玩／章末結算、暫停／換路、雙方單挑、故事問答、三將攻擊動畫及原遊戲入口。未改動引擎，未重跑純引擎測試。使用者已授權完成後直接發布，正式站驗證待部署完成。

## 歷史：本次修正：淺色對話框文字對比（已隨 62f4c24 發布）

- 使用者回報戰前人物對話看不清楚。原因為 `novel-camp.css` 換成淺色紙張背景後，仍繼承 `game.css` 原深色對話框的米白文字、淺色頁碼與上一句按鈕。
- 對話改為深墨綠、頁碼改深灰綠、上一句按鈕改淺底深字；紙張底色不再透明，避免背後人物干擾閱讀。保持名稱金色標籤與下一句按鈕。
- 桌機 1280×800、手機 390×844 實際重現第一關第 6／15 句，驗證三項 computed color 並人工檢視截圖，字句、頁碼及上一句按鈕皆可清楚閱讀。純樣式修正未新增測試或重跑戰鬥測試。CSS 快取版本 `dialogue-contrast-1`；尚未發布。

## 歷史：本次開發：小說式故事、同路協作、雙方單挑對話與營地商店（已發布）

- 分支 `codex/novel-camp-combat`；基底為正式 `90b1e91` 與其發布完成紀錄。使用者於 2026-11-08 新增商店／武器需求，優先於 AGENTS 原本不做裝備的範圍，已同步更新規則。功能提交 `7f2c635`。使用者於 2026-11-08 明確要求發布，已 fetch 確認遠端 main 仍為 `90b1e91`，無新增修改；正式版本 `3ae32ccfb8fa9a8f1b0b6d7680e4e32f629fc88a` 已由 [Pages 工作 42431639622](https://github.com/gm0621/pvz-web-prototype/actions/runs/42431639622) 成功部署。10 份正式前端檔案與本機逐位元一致；手機實站檢查通過序幕翻頁、互動題、舊存檔軍資遷移、武器與糧袋購買、重載保存、道具消耗、出兵／射程帶及原遊戲入口。雙方單挑採正式引擎與畫面的受控 fixture 驗證，不宣稱自然通關。此完成紀錄是本機交接提交，正式遊戲版本仍為上述 3ae32cc。
- 十關在 `hero/novel.mjs` 各有三頁原創序幕：場景旁白、角色提問、另一角色接話；可前後翻頁、直接進問答／既有完整戰前對話或開戰。原歷史長段落改為說書人的三頁歷史小札，保留歷史／演義區別。問答答錯可重試，不扣分。舊戰前與戰後對話加入說話者立繪。這些對話與旁白為遊戲補寫，沒有新增史實主張或聲優配音。
- 修正同路友軍的優先順序阻擋：下令移動可錯身通過友軍；友軍各有畫面上下偏移，仍是三路。駐守不會自行追敵。射程：劉備雙劍 .08、關羽大刀 .14、張飛長矛 .22、弓兵 .29（戰場寬度比例）；選將顯示距離帶，張飛命中帶長矛直刺光。單挑距離沿武將射程觸發，避免長矛站遠後永遠無法進單挑。
- 單挑上下兩方頭像與對話框，同時保留敵方叫陣和我方最近一句；新增 1.5 秒答話與 9.1 秒第二次反擊、我方連擊姿勢。播放倍率 .805，相對原 .7 快 15%，約 18.6 秒完成，仍可暫停。戰局／軍糧／技能冷卻凍結規則不變。張角勝後仍撤退。
- 每場結算可進營地（敗戰也可整備重試）；每關有不同營火旁白，兩個可點攤位。`campaign.mjs` 管本機經濟、`camp-view.mjs` 顯示商店。首次通關 80 軍資，重玩不重領。藥包 25（全軍 +60 HP）、糧袋 20（+80 糧，最多 300）；兵器自動裝備，前三次強化價 60／120／180，劉備每級普攻 +3，關羽／張飛 +4。單種道具最多 9。沒有裝備也可用原策略通關。
- 沿用 `heroLegendProgress_v1`，新增 coins/inventory/weapons；舊進度按已過關數一次性對應可用軍資，首次新保存後不重複補領。兵器在新戰局建立時取快照，道具使用後即保存；暫停、出場劇情、單挑、結算不能用道具，滿血／滿糧不耗用。家頁可回營，但未完成戰局期間不開放商店，避免正在戰鬥的裝備快照與購買狀態混用。不連接原殭屍遊戲的錢包或雲端。
- `skills.mjs` 整理三將現有絕招的名稱、解鎖關卡、冷卻、威力與說明，營地可查看；引擎依設定執行。為後續增加絕招保留獨立資料入口，本批沒有宣稱已製作更多未實作絕招。
- 驗證完成：40 項引擎測試已通過（含兩名同路武將同時命中、短兵器錯身、商店遷移／扣款／重載／上限、裝備真實傷害、道具與暫停）；合計 64 項不重複桌機／手機故事、商店、單挑、戰役、教學、換路、保存及動作檢查通過，包含兩平台完整第一關 UI 出兵通關。新增營地入口使舊首頁按鈕總數測試失敗，已改為檢查可見入口並補跑兩平台通過；最終故事／商店／單挑／首頁集中回歸 14 項也通過。強制頭目 fixture 只驗證結算與商店流程，不是自然通關；十關三種種子的引擎通關樣本沿用未強化數值。
- 畫面採既有手繪背景及人物，加程式製作的營地攤位／小說書頁／上下對話框，未複製參考遊戲素材。已人工檢視手機序幕、雙方單挑以及桌機／手機營地整頁截圖；閱讀模式收起大型頁首，保留音樂控制。前端版本 `novel-camp-1`。

## 歷史：本次開發：出兵預設駐守與第一關教學（已發布）

- 分支 `codex/hold-and-first-guide`，接在正式版本 `e42ac0b` 與其發布完成紀錄之後。使用者要求出擊後先駐守，並加入第一關簡易教學；功能提交 `6d3827b`。使用者於 2026-11-07 明確要求發布，遠端 main 仍為 `e42ac0b`，無其他新增修改。正式版本 `90b1e918290b9e1b7ec430e43d0d6e100934cdcb` 已由 [Pages 工作 42385430953](https://github.com/gm0621/pvz-web-prototype/actions/runs/42385430953) 成功部署。6 份變更前端資源與本機逐位元一致；手機正式站操作通過出兵原地等待、五步教學、指令前進、再次點將停止、關閉教學及第二關不顯示教學。此完成紀錄為本機交接提交，遊戲正式版本仍為上述 90b1e91。
- 所有新部署的武將、弓兵均設 `order: hold`、目標為出兵位置；駐守仍會攻擊射程內敵人。武將經點地、前進／後退或自動前進指令才移動。弓兵維持既有不可單獨調動規則，原地提供遠程支援。
- `hero/first-guide.mjs` 提供第一關五步操作提示：選武將卡、選路出兵、點場上武將、點前方移動、再點本人駐守。每步由實際操作推進、對應區域高亮，可隨時略過；完成後補充換路、後退、射程與軍糧。重玩第一關會重新顯示，其他關不顯示。教學不修改資源或戰鬥時間，也不停止敵軍，可使用原暫停按鈕。
- 36 項引擎測試通過，含所有兵種預設駐守、明確下令才移動、十關各三種種子的合法部署勝利樣本。前線駐守測試改成明確下令自動前進，不能再依賴舊的出兵自動行軍。
- 桌機／手機共 26 項檢查通過：第一關五步教學及略過、其他關隱藏、預設原地等待、手動移動與駐守、保存／暫停／換路、第一關實際 UI 出兵通關及三將攻擊圖。初次動畫測試仍假設出兵自動前進，已改成明確點選自動前進後補跑兩平台通過；已人工檢視桌機與手機教學截圖。版本參數更新為 `hold-guide-1`。保留既有 `heroLegendProgress_v1`，不增設強制教學或存檔欄位。

## 歷史：本次開發：第二章武將與兒童互動故事（已發布）

分支 `codex/chapter-two-generals`，基底為已發布 `d649127`（開場背景介紹，Pages 工作 `42381569767`）。功能提交 `a0c1d6f`。使用者於 2026-11-07 明確要求「發佈」，已確認遠端 main 仍為基底，開始發布。35 項引擎與 32 項桌機／手機檢查已通過；正式提交 `e42ac0b22e4fbebc54feaf7bbd023d9c29a29fbf` 已部署成功：[Pages 工作 42383447354](https://github.com/gm0621/pvz-web-prototype/actions/runs/42383447354)。16 份正式程式／圖檔與本機內容逐位元一致；實站手機檢查通過答錯提示、答對回應、進入對話與戰場、出兵、舊存檔進第二章、四將名單及原遊戲入口。首次瀏覽器等待所有資源 load 超時，改以 DOM ready 加逐步 UI 操作確認成功；未忽略頁面程式錯誤。此完成紀錄提交為交接文件，遊戲正式版本仍為上述 e42ac0b。

- 第 7～10 關敵將獨立設定於 `hero/chapter-bosses.mjs`：韓旌持黃旗長矛、號令強化敵兵；焦魯持火紋雙刀、留下可換路避開的火路；杜衡蒙面持鉤鐮、鎖定拉近並中斷攻擊；張角持符杖、半血兩路符雷。
- 四關各有出場對話、技能提示、三格敵方反擊與專屬單挑台詞。關羽對韓旌、張飛對焦魯、劉備對杜衡／張角；需先削弱到指定血量。張角單挑為破陣撤退，不使用斬殺文案或倒地旋轉。
- 韓旌、焦魯、杜衡為遊戲原創，已在關卡備註與故事小任務中說明。主線仍取材《三國演義》第一回，張角符雷等為遊戲想像。
- 十關開場加入 `hero/story-play.mjs` 圖像小任務：人物浮動、短情境、三個選項、答錯線索、答對角色回應。無扣分、可重試，隨時可進對話或直接開戰；每次進關重新開始，不新增存檔欄位。原長背景保留於「想多知道一點」。標籤分為歷史記載／演義故事／遊戲想像。減少動態偏好會停止人物浮動。
- 故事來源沿用《三國演義》第一回與《後漢書》卷七十一；長社題目特別指出火攻由皇甫嵩指揮，非劉備策劃。未把小說結義或原創頭目當作史實。
- 新圖使用 imagegen skill 的 built-in 模式，提示記錄於 `hero/assets/chapter-boss-prompts.md`。韓旌動作初稿白底被 alpha 檢查攔下，改用 `attacks/han-jing-alpha.png`；其餘動作為同名 3 欄 × 1 列圖。原始工具輸出保留。
- 驗證：35 項引擎測試通過，包含十關各三個種子的合法出兵通關樣本、號令到期、火路閃避／暫停、鉤鐮中斷／換路失效及四關單挑凍結。指定策略樣本不是玩家勝率。
- 瀏覽器檢查包含桌機／手機互動答題、十關切換、介紹／對話／直接開戰、四將單挑反擊圖與透明度、張角撤退、舊存檔、駐守、換路和結算。單挑採引擎 fixture，不能宣稱是 UI 自然通關。修正白底後，共 32 項桌機／手機檢查通過（介紹 4、既有單挑 4、新互動及第二章單挑 12、戰役與操作 12），並人工檢視手機互動卡、韓旌與張角單挑截圖。
- 限制：故事目前為文字對話加人物動畫／選擇互動，沒有角色語音或完整過場影片。新圖不是骨骼動畫；武器使用三格反擊姿勢。一般攻擊節奏與音樂系統沿用上一版。

## 歷史：本次追加發布：開場背景介紹

- 兩章十關版 `5fcd149` 已於 Pages 工作 `42381015321` 成功部署，14 份正式資源逐一比對一致；實站已檢查音效試聽、點將駐守、十關選單及舊存檔續進廣宗。
- 使用者在發布進行中追加開場介紹，本批接續同次發布。每關戰前先顯示「時代背景／演義故事／這一回」，按「進入故事」後顯示人物對話；可直接開戰，戰後不重複介紹。
- 時代背景參考《後漢書》卷七十一：https://zh.wikisource.org/zh-hant/後漢書/卷71 。故事主線依《三國演義》第一回。兩章背景與十關前情在 `hero/prologue.mjs`；畫面註明演義與遊戲補寫不等同史實。
- 桌機／手機介紹、續章、直接開戰、頭目、章末存檔及原對話導覽共 16 項通過。已檢視手機版面，介紹可捲動閱讀。

## 歷史：當時最新發布：黃巾造型、劉備單挑與第二章

使用者於 2026-11-07 授權發布。發布前已 fetch，遠端 main 與基底一致；正式結果以本次提交的 Pages 工作與線上檢查為準。

- 工作分支 `codex/yellow-turbans-hold`，基底為已發布 `70e9c45`；此前 Pages 工作 `42377793253` 成功且正式腳本、素材雜湊與實站操作已確認。
- 敵方刀賊／盾賊使用全新黃巾透明圖，移除舊偵察兵／盾將代用；退場同樣保留盾賊身份。一般頭目使用黃巾大將造型。
- 點場上武將選取後，再點本人立即駐守；點地可重新指定移動。保留按鈕及鍵盤，不依賴快速雙擊。
- 第五關原創石魁：巨盾擋箭、盾擊逼退；生命降到 65% 後劉備近身觸發有對話的雙劍單挑，石魁另有三格舉錘／砸落素材。第六關原創雷烈：半血狂攻、兩路蓄力預警。大將出場有立繪，戰場有專屬血條與狀態。
- 配樂改為各關不同主奏／鼓型，包含琴、笛、弓弦與號角風格的合成編曲。音效提高輸出、加風切／金屬／低頻層及壓縮器；音訊暫停時重試啟動，不再直接丟棄首擊。首頁可「試聽音效」，開啟音效也有提示聲；裝置硬體音量仍由使用者控制。
- 第一章劇情擴為 109 段戰前／戰後對話；新增第二章四個可玩關卡（7–10），依原著從廣宗拜師到義救董卓。原 v1 進度不變，已完成 6 關者直接續第 7 關；關卡界線、章名、重玩與結算以 STAGES 長度為準。
- 第二章使用既有場景插圖，新增張角專屬立繪。張角不安排斬殺單挑；長社火攻、盧植被押的主線按原著，遭遇戰為補寫。來源與改編界線見 `docs/hero-standalone.md`。
- 素材與完整生成提示：`hero/assets/yellow-turban-prompts.md`（內建 image_gen）。未改原殭屍遊戲、帳號及雲端。
- 驗證：引擎 32 項通過（含十關各三個種子的合法出兵樣本、劉備破盾單挑、兩路預警、安全路線、張角撤退及 v1 續章）。桌機／手機 42 個相關瀏覽器案例分批通過；初次 38/40 過，舊調動測試的寬泛 data-order 選擇器與武將新狀態屬性重名，限縮至 button 後重跑通過。章末新增測試初次因測試初始化於 reload 重設進度為 9 失敗，改為僅空存檔初始化後桌機／手機 2 項重跑通過。
- 音訊測試以 Analyser 實測揮擊／大招非零波形、暫停後恢復、靜音後歸零；不是對真人音色喜好的判斷。章末通關、頭目登場與單挑瀏覽器檢查含受控 fixture，不等同十關真人 UI 自然通關。第一關仍有正常 UI 出兵通關檢查。
- 已目視桌機／手機劉備單挑與石魁登場／戰場截圖；修正 fullscreen top-layer 時序可能遮住立即出現的 dialog，並收住邊緣大將的立繪，避免手機出場裁切。`git diff --check` 通過。

## 歷史：當時最新更新：程遠志、單挑對話、音訊與直接選將

### 歷史：當時最新發布：敵將揮擊、點地調動、分關配樂與滿版慢節奏

使用者於 2026-11-07 授權發布本批更新。發布前遠端 main 仍為 `6b4dd12`，無新增差異；驗證紀錄如下。正式部署以本次提交對應 Pages 工作及線上資源為準。

- 單挑敵將改為準備／舉刀／揮下三姿勢，我方在反擊階段側身後撤；同步敵刀光與戰鬥時間。
- 修正張飛單挑使用已知貼邊第五格的問題，沿用戰場第四格替代策略；單挑人物改為比例寬度，保留揮擊空間，避免手機裁切。
- 點選武將後可直接點戰場目的地，一次指定前後位置與路線；目的地圈提示，移動後保留選取。換路冷卻縮為兩秒，手動前進速度為自動行軍 1.2 倍；保留容量、敵軍阻擋、暫停與單挑限制。

- 全局戰鬥時間倍率降為 0.7；攻擊、移動、資源與波次同速放慢，單挑約 21.4 秒實際時間。手動前進的實際速度仍低於上一版。
- 六關獨立五聲音階旋律、調性與鼓點，改用撥弦模型、低鼓和笛聲感高音；仍為原創 WebAudio 合成配樂，非錄製國樂。關卡切換不會重新打開已關閉的音樂。
- 治療、怒吼、青龍斬、桃園同心使用不同音效，同一畫格同類技能只播放一次，避免全軍合擊重疊過響。
- 開戰／續戰嘗試瀏覽器全螢幕；被拒絕或不支援時仍採滿版戰場。隱藏章節說明及技能長文，保留音樂、音效、暫停、軍糧、防線與出兵卡。結算／回主選單退出由遊戲開啟的全螢幕。
- 圖像來源與提示：`hero/assets/attacks/enemy-counter-prompt.txt`。手機單挑截圖已檢視：敵將揮擊、我方側身與完整武器可見。

- 驗證：引擎 24 項通過；桌機／手機 28 個相關瀏覽器案例均已通過。首次批次 26 過、2 個三武將動畫案例因舊 30 秒上限逾時；放慢後延長觀察及測試上限，針對動畫與真實第一關通關重跑 4 項全部通過。通關案例亦驗證結算退出滿版／全螢幕。音樂輸出關閉、六首不同旋律、全螢幕拒絕備援、點地換路與手機卡牌均在檢查範圍；桌機及手機滿版／單挑截圖已目視檢查。未做真人音樂喜好或實機 Safari 驗收。

### 歷史：本次發布：單挑對話、音訊與直接選將

使用者於 2026-11-07 授權將本節與程遠志角色設計一起發布。音樂關閉直接斷開輸出並清除排程；快速切換以序號防止過期的播放請求重新接通。發布前檢查與正式部署結果見本次提交及對應 Pages 工作。

發布前驗證：引擎 23 項通過；桌機／手機單挑演出、直接選將調動與音樂開關共 6 項通過（零重試）。

- 單挑延長至 15 秒，張飛／鄧茂及關羽／程遠志加入分段對話，11.8 秒終結斬殺。引擎與演出仍共用單挑時間。
- 直接點戰場武將或鍵盤 Enter／空白即可選取調動，保留兵卡操作。
- 新增獨立音樂／音效開關；移除英雄演義舊 audio 元素，改用原創五聲音階撥弦、低鼓與低音循環（WebAudio 合成，非錄製國樂）。攻擊與單挑交鋒加上合成音效。關閉音樂立即將音樂匯流排歸零並清除排程，序號隔離快速切換的非同步回應。
- 張飛怒吼、關羽刀光、劉備治療與桃園同心增加光圈與醒目技能文字，特效延長至一秒並維持戰鬥時間凍結。

### 同批角色設計：程遠志（codex/cheng-yuanzhi-design）

- 第四關敵將程遠志新增專屬透明人物圖：鐵盔黃巾、厚重札甲、深赭披風、長柄戰刀；主將輪廓與山賊先鋒鄧茂區分。
- `enemyArt` 對應戰場、單挑與退場圖片；單挑朝向關羽，保留新圖原色。新增程遠志與關羽的登場對話。
- 保留旋風斬與關羽單挑規則，本次不改戰鬥數值。生成方式與提示保存在 `hero/assets/cheng-yuanzhi-prompt.txt`。

### 歷史發布：單挑終結演出與山賊鄧茂（codex/hero-duel-finisher）

使用者已授權發布。發布前引擎 23 項、桌機／手機單挑演出與調動 4 項通過；正式部署以本次提交的 Pages 工作與實際網站內容為準。

- 鄧茂新增專屬山賊頭目透明 PNG：黃巾、短鬍、刀疤、獸皮與拼接皮甲、缺口大刀。戰場、單挑與退場統一使用 `hero/assets/deng-mao-bandit.png`，其他敵將保持原素材。

- 第三／四關原有指定武將近身單挑改為 6.2 秒：搶攻、敵將反擊、格擋、連擊、蓄勢、終結與討取。使用既有透明攻擊影格、刀光、火花、震動及敵將血條；敵將仍使用既有立繪。
- 單挑獨立 elapsed 驅動畫面與傷害，其他戰鬥時間凍結；支援暫停與背景凍結。終結於 4.85 秒實際斬殺敵將，餘兵仍需清除。首輪及連擊分別削去入場生命 12%／18%，最後一擊清零。
- 本次引擎 23 項通過，包含定點命中、凍結、斬殺與餘兵結算。新增瀏覽器演出測試採受控單挑場景，非自然通關證據。

### 歷史：當時最新發布工作：敵將戰術、自由調動與重玩（codex/hero-boss-tactics）

使用者已於 2026-11-07 授權發布本次功能；正式部署結果需以對應提交的 Pages 工作與網站內容確認。

- 追加武將位置指令：選擇已出戰武將後，可前進／後退一段、上下換路、就地駐守或恢復自動前進。到達指定位置後駐守並自動迎敵；撤退優先移動且取消待命中攻擊。上下換路仍受六秒冷卻及路線容量限制。暫停、劇情與單挑凍結操作。弓兵仍採原有自動操作。

- 敵將登場兩句短劇情與技能說明，確認後才繼續；登場期間凍結戰鬥。
- 鄧茂加入先鋒台詞、金色輪廓與將領標示；仍沿用既有角色底圖。各敵將有命名招式，目前共用 1.8 秒蓄力、同路近距離傷害規則，技能間隔 9 秒。
- 已出戰武將點卡後可免費換路，冷卻 6 秒、遵守每路三人；取消未命中攻擊，遇敵時落在敵軍前方。
- 結算可再玩本關，首頁可選已完成與下一關，重玩保留進度。
- 發布前驗證：引擎 22 項通過（含六關三種種子通關樣本、換路、前後移動及敵將技能閃避）；Playwright 獨立版與戰術操作桌機／手機共 22 項通過。使用 Node 24.11.0 與鎖檔 Chromium。部署識別以本次提交及 Pages 工作為準。

- 工作分支 `codex/hero-attack-frames`，基底正式版 `244cae15`。
- 劉備雙劍、關羽劈斬、張飛突刺改為重新繪製的連續姿勢，使用獨立透明攻擊圖；手臂、武器與身體實際變換，不再靠整張立繪旋轉。
- 近戰及青龍斬延後至約 0.24 秒命中點才扣血及顯示刀光；整次動作約 0.58 秒，暫停／單挑完全凍結。攻擊者先退場則取消尚未命中的傷害。
- 接手指南：[攻擊動畫交接](hero-attack-animation.md)，含檔案導覽、時間契約、測試命令與後續限制；AGENTS／DEVELOPMENT 皆有連結。
- 新圖僅用於戰場，首頁／故事人物及殭屍遊戲不變。素材提示見 [攻擊素材說明](../hero/assets/attacks/README.md)。
- 驗證：19 項引擎測試、20 項桌機／手機獨立版檢查通過。包含三位武將不同影格、透明背景、命中時點、暫停與第一關合法 UI 通關；六關各三種種子的合法出兵樣本仍全數通過。未宣稱真人勝率或全面平衡。

## 歷史：本次方向

使用者決定將英雄演義拆成獨立簡單遊戲，不再共用原本選單。原遊戲維持 `/`，英雄演義位於 `/hero/`；未來遊戲入口可連結兩個網址，本次不建立入口平台。

## 整合原遊戲的同期更新

保留主版本 `4f60d0f` 的手動續玩與放棄戰局：登入／重整不自動返回舊戰場，放棄只刪目前身分的該場暫存，保留帳號隔離、通關與獎勵。原遊戲首頁及選關頁的兩個放棄入口都保留，獨立演義仍不讀寫這些存檔。舊共用演義的 helper 相容測試保留，但不恢復共用首頁入口。

## 已完成

- `hero/` 全新獨立首頁、短劇情、三路戰場、四卡出兵、戰果與六關進度。自己的樣式與 ES modules，不載入原引擎、帳號、商城或雲端。
- 自動補糧、移動、攻擊；劉備治療、張飛怒吼、關羽青龍斬、盾兵與桃園同心依第 2～6 關逐步加入，第一關維持普通攻擊。第三／四關指定武將接近敵將時自動短單挑，期間戰局凍結。
- 六關從桃園結義、起兵、鄧茂／程遠志到青州解圍。簡化糧道為清路遭遇，不增加護送／伏擊操作系統。規格見 [獨立版設計](hero-standalone.md)。
- 依使用者追加要求，新增六張 AI 場景圖，首頁從桃園場景開始；戰前／戰後共 77 段人物對話取代旁白，加入說話者高亮、上一句與跳過，手機雙人同框。戰場隨關卡換景。
- 劉備、張飛以使用者喜歡的關羽畫風重新設計，完整雙劍與蛇矛，透明背景；首頁、對話、卡牌、戰場、單挑共用同一套新圖。原遊戲圖片不變。
- 武將各限一位，退場後整備 12 秒才能支付軍糧召回；弓兵可重複出兵。卡牌明示出戰中與整備倒數。
- 新增分層踏步、揮擊、弓箭、受擊與技能特效；三路邊界／方向／出兵區加強。抵達前線改為駐守，不再消失；敗退與突破有退場特效。
- 原遊戲首頁直接顯示「萌將守城」「屍軍攻城」，不再有共同遊戲選單。第一／二季、新手教學、帳號與商城仍保留。
- 更新 AGENTS、Claude 共用入口依據、README 與開發指南。換電腦請先讀 AGENTS.md；不依賴聊天記憶。

## 保存界線與限制

- 新版只用 `heroLegendProgress_v1` 保存已完成關數，不按帳號隔離、不跨裝置、不搬移舊版演義進度，也不碰殭屍 profile。
- 回主選單可繼續同頁暫停戰局；重整後從尚未完成關卡重玩。
- 黃巾軍與敵將仍用現有人類素材代用；第二章尚未開放；沒有裝備、升級、帳號、商城、金幣／XP 或多重難度。
- `js/romance-*.js` 為舊共用版相容程式，首頁入口已移除；原引擎仍引用部分 helper，不應貿然刪檔。後續演義開發以 `hero/` 為準。
- 舊 PR #2 的共用演義與 #4 的登入入口修正屬歷史版本；舊章節設計文件不是新版實作規格。

## 實際驗證

- 引擎 Node 測試：17 項通過。包括費用、冷卻、路線容量、暫停／單挑凍結、自然失敗，以及六關各三個種子的合法出兵通關樣本（18 場，已採武將唯一與逐關技能的新版規則）。不是全面平衡或真人勝率評估。
- Playwright：獨立遊戲、新手教學、原戰役進度與選關導覽，桌機／手機共 68 項通過。獨立版第一關透過真正 UI 選卡出兵完成，沒有強制結算。
- 原首頁命名、帳號、商城購買、存檔身份與返回戰局另 20 項桌機／手機檢查通過。
- 整合最新主版本後，獨立版、手動續玩／放棄、原選關／季度導覽與第二季保存，桌機／手機共 82 項通過。
- 最終獨立版 Playwright 18 項桌機／手機檢查通過，涵蓋場景對話、真正 UI 通關、戰後對話、連續踏步／揮擊動畫、暫停、武將唯一及六關能力提示。
- 已檢視桌機及 390×844 手機首頁與戰場截圖，確認新人物正常顯示、四卡與三路可操作。
- 本次環境 macOS、Node 24、Playwright 1.65 與本機 Chrome，使用未提交的本機設定。儲存庫鎖檔為 Playwright 1.62.1，其他電腦應 `npm ci` 並依標準設定驗證。

## 發布

工作分支 `codex/standalone-hero`，發布前基底 main：`27be55380866932be5c62e2edfbefdd6b2c09baf`（包含手動續玩修正與發布紀錄）。使用者已在本次對話授權通過後合併正式版；網站實際更新需另外確認，不能用提交成功取代上站驗證。

先前 `4f60d0f` 的 [Pages 工作](https://github.com/gm0621/pvz-web-prototype/actions/runs/42346954019) 曾在 `syncing_files` 階段逾時，主版本 `27be553` 已記錄並觸發重新發布。本次發布也必須實際檢查正式網址，不能將合併成功當成上站完成。

正式位置：[大戰殭屍](https://gm0621.github.io/pvz-web-prototype/)、[英雄演義](https://gm0621.github.io/pvz-web-prototype/hero/)。下一位 Agent 先 fetch 確認最新 PR／main，再接續工作。


## 2026-11-08｜iPad 劇情遮擋與首頁選單調整

- 使用者回報戰後字幕遮住人物；新增 `hero/story-layout.css`，對話模式以正常流分開標題、人物、字幕，取消固定最大高度。長文字及矮螢幕可捲動；序幕保持原版。
- 新增 `hero/home-menu.css`：加大主要入口、章回目錄卡片與觸控區域，保留進度、鎖關及選關邏輯。只修改英雄演義。
- HTML 新樣式均有版本參數。新增六種尺寸的劇情布局回歸測試，使用所有戰前／戰後文案檢查人物、姓名牌與字幕不重疊、字幕不裁切、無水平溢出。
- 本機語法檢查與 Playwright 測試收集通過（兩專案共 12 個案例）；此環境瀏覽器無法啟動，雲端瀏覽器也無法連本機預覽，因此未宣稱 iPad 自動測試或實機驗收通過。發布後另以正式站檢查。


## 2026-11-08｜單挑絕技演出與換位朝向

- 七場專屬招式名與動線：雷霆穿陣、回身絕影斬、十字破盾、斷旗落月、震地破焰、迴風連斬、破雷開天。新增 duel-cinematic.mjs/CSS，蓄力光環、刀光／矛影、十字斬、放射線、命中火花全部使用單挑時鐘取樣，非獨立 CSS 計時動畫。
- 關羽對程遠志繞背換位；劉備對杜衡左右換位；雙方朝向以當下相對位置決定。落刀、連刺、破符有不同位置軌跡；減少動態設定關閉震動、飛躍及粒子飛散。
- 單挑戰鬥段從 15 秒改為 19 秒（開場另計），11.5 秒顯示絕技名，12.7 秒起換位，13～15 秒分段連擊；累積先扣開始單挑時生命 70%，15.1～15.6 秒最後命中才歸零，17.2 秒結果。敵將命中後保留姿勢 0.5 秒再倒下或撤退，張角不改成死亡。原本兩次反擊與英雄生命規則維持。
- 驗證：69 項 Node 測試通過（含七場逐段 HP、停頓、暫停、七種動線與雙方朝向）；瀏覽器回歸測試更新並收集 6 個案例，未執行，原因仍為此環境瀏覽器限制。不可宣稱 iPad 實機或視覺回歸通過。
- 所有受影響模組及樣式版本改為 duel-cinema-1；只改 /hero/ 與相關測試／文件，沿用首頁與字幕修正。


## 2026-11-08｜一般戰鬥倍速

- 戰鬥頂列增加 1×／1.5×／2× 選單，預設 1×，本次開啟頁面期間保留選擇；不寫入存檔。1× 保留原有 .7 模擬秒／實秒節奏，倍率套用一般戰鬥共用時鐘，因此行軍、攻擊、補糧、冷卻、波次與特效同步。
- 新增 battle-speed.mjs，按引擎 .1 秒上限拆步，避免 2× 在低幀率被截斷；每步重新判斷是否進入單挑。單挑／開場保留原 .805 節奏，暫停及主將介紹完全不推進。
- 驗證：75 項 Node 測試通過，包含 10/30/60 FPS 三倍率、切換、暫停、介紹、單挑及跨入單挑的剩餘時間。UI 尚未在 iPad 實機驗證。app 入口及新資源版本 battle-speed-1。


## 2026-11-08｜手機／平板背景音訊暫停

- 使用者回報切背景仍播音樂；原本只有 AudioContext.suspend。現在 visibilitychange(hidden)、pagehide、freeze 直接 pause 所有錄音元素、停止合成節拍 timer、靜音音效並 suspend context，保留使用者開關偏好。
- 回前景／pageshow 不自動播放；既有 pointerdown 與新增 keydown 解鎖在下一次互動才恢復原先開啟的聲音。音樂原先關閉則仍關閉。pagehide 同時暫停戰鬥。
- 防止背景期間切場景、尚未完成的 resume/play 請求重新啟動音樂；所有呼叫端共用 background-audio-1 的音訊模組實例，同步更新入口版本。
- 驗證：8 項音訊生命週期單元測試通過（模擬媒體／AudioContext），包括可見性、pagehide/pageshow、偏好保留、兩種非同步競態、未初始化與合成音樂 timer。語法檢查通過；未宣稱 iPhone/iPad 鎖屏實機驗證。


## 2026-11-08｜黃巾遠程兵與後續單挑方向

- 第 4 關起，每六名主波次普通敵兵中的第五名替換為黃巾弓手，避開盾兵配置，維持總波次數。生命 58～64、傷害 8、間隔 2.6 秒、射程 .27；我方弓兵 .29 可還擊。先瞄準 .55 秒，箭飛行 .38 秒後才命中同路且仍在落點附近的原目標；可換路閃避，暈眩或退場取消未發射箭。已發射箭按戰鬥時鐘飛行，暫停／單挑凍結。
- 現階段重用義軍弓兵輪廓，敵側鏡像朝左並套黃褐配色、黃巾弓手名稱及瞄準提示；退場也維持弓兵輪廓。新箭頭朝左。
- 驗證：79 項 Node 測試通過，含 10 關各 3 種子既有合法出兵通關、瞄準／飛行／扣血、換路、暫停、取消及出現關卡。未宣稱手機／平板實機美術驗證。
- 使用者新指示：已完成的單挑演出保留，後續新增單挑再參考更多「有來有回」攻防往返。參考連結 https://www.facebook.com/share/v/18Wktzetum/?mibextid=wwXIfr ，本次讀取失敗，尚未觀看影片，不能將推測寫成影片已確認細節。後續取得影片後再核對動作。本次無修改既有單挑編排。


## 2026-11-08｜戰役地圖

- 新增 campaign-map.mjs/CSS，十關戰鬥上方顯示小地圖與當前地點；點開「三國行軍圖」可看北向戰區圖、當前旗標、累積劇情路線、現代地名、各關位置列表。
- 依現有劇情：1～4 涿郡附近，5～6 青州，7 廣宗，8 長社，9 北返驛道，10 廣宗近郊。大興山及山道／山口／驛道明確標示位置示意；不畫假定精確疆界，不將公元 184 年畫成魏蜀吳割據。地圖是本篇戰區方位示意，不代表史實行軍軌跡。
- 打開地圖暫停戰局；關閉恢復原先狀態。原本暫停、地圖開啟期間切背景或 pagehide，關閉後保持暫停。單挑／主將介紹期間不能開啟。位置只在換關更新，不逐幀重建 SVG。
- 驗證：3 項資料與暫停生命週期單元測試通過；六個瀏覽器尺寸案例收集成功，環境限制未執行，不能宣稱 iPad 實機驗收。
- 地名核對來源（2026-11-08）：涿州 https://www.visitbeijing.com.cn/article/47QlC84XKqF ，廣宗黃巾背景 https://www.visitbeijing.com.cn/article/4DK2sAtZHeC ，青州 https://shandong-chorography.org/database/a/section/70/article/449/ ，長社歷史沿革 https://www.changge.gov.cn/zjzg/016005/subpagesingle.html 。只取城郡方位背景；地圖路線仍以遊戲劇情為準。
