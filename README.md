# Piano Game - 兒童認音與視譜練習

一個幫助小朋友練習認識音符和看五線譜的互動式小遊戲。畫面上會顯示五線譜上的音符，小朋友需要辨認並回答正確的音名。

## DEMO
https://th8r3p.csb.app/

<img src="./image/image1.png" height="200"> <img src="./image/image2.png" height="200">

## 功能特色

- **高音譜 & 低音譜** — 可自由選擇練習範圍，支援基本音域及延伸音域
- **三種輸入模式** — 螢幕虛擬按鍵、MIDI 鍵盤連接、麥克風聽音辨識
- **計時挑戰** — 每題限時 5 秒，搭配連擊 combo 計分機制
- **答題統計** — 遊戲結束後顯示各音符的正確率與反應時間
- **兩種出題模式** — 循序練習 / 隨機出題

## 快速開始

```bash
npm install
npm run dev
```

## 技術棧

React 19 + Vite + Tailwind CSS + Web MIDI API + Web Audio API

## MIDI Support
- 目前謹支援在ios上用 Web MIDI Browser https://apps.apple.com/us/app/web-midi-browser/id953846217
- 先在browser設定好midi連線(藍芽or有線)
- 輸入方式選擇midi即可
