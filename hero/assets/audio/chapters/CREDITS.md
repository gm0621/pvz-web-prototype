# 英雄演義章回配樂

29 個原創主題依章回編號排列。每章的 `story` 檔用於劇情和出陣準備，`battle` 檔用於戰場，`coda` 檔用於章末。主選單、單挑、營地和一般勝利使用各自的場景曲。

曲譜及編曲程式在 `tools/compose-hero-chapters.py`。器樂音色來自 S. Christian Collins 的 [GeneralUser GS 2.0.3](https://www.schristiancollins.com/generaluser)，使用 [GeneralUser GS 授權 2.0](https://github.com/mrbumpy409/GeneralUser-GS/blob/main/documentation/LICENSE.txt) 允許的音樂錄製方式。遊戲只隨附混音成品。

需要 Python 3、FluidSynth 和 FFmpeg。請在專案根目錄執行以下指令。

```sh
python3 tools/compose-hero-chapters.py /path/to/GeneralUser-GS.sf2
python3 tools/compose-hero-chapters.py /path/to/GeneralUser-GS.sf2 --chapter 10
```

本版使用的音色庫 SHA-256 為 `9575028c7a1f589f5770fccc8cff2734566af40cd26ed836944e9a5152688cfe`。
