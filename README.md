# finance-quest-games

財商破關遊戲：老闆版（布衣→皇帝）、上班族版、兒童版。網頁遊戲，手機、電腦都能玩。

| 遊戲 | 對象 | 主題 | 狀態 |
| --- | --- | --- | --- |
| 老闆財報科舉 | 企業主、老闆 | 古代官場：布衣 → 秀才 → … → 皇帝 | 可遊玩（10 關） |
| 上班族財富自由之路 | 上班族、社會新鮮人 | 現代職場：月光族 → 財務自由 | 8 關可玩 |
| 小小商店大冒險 | 7～12 歲兒童 | 小鎮擺攤：存錢筒 → 小商店老闆 | 6 關可玩 |

課程規劃見 [docs/curriculum.md](docs/curriculum.md)。

## 開發

```bash
npm install
npm run dev      # 本機開發
npm run lint
npm run build    # 輸出到 dist/
```

- 技術：Vite + React + TypeScript，純前端，進度存在瀏覽器 localStorage。
- 關卡內容都是資料檔：`src/games/*.ts`。新增題目只需編輯資料，不必改引擎（`src/engine/`）。
- 推送到 `main` 後，GitHub Actions 自動部署到 GitHub Pages。

內容僅供教育用途，不構成投資、稅務或法律建議。
