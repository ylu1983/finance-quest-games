# finance-quest-games

財商破關遊戲：老闆版（布衣→皇帝）、上班族版、兒童版。網頁遊戲，手機、電腦都能玩。

| 遊戲 | 對象 | 主題 | 狀態 |
| --- | --- | --- | --- |
| 老闆財報科舉 | 企業主、老闆 | 古代官場：布衣 → 秀才 → … → 皇帝 | 30 關可玩 |
| 上班族財富自由之路 | 上班族、社會新鮮人 | 現代職場：月光族 → 財務自由 | 24 關可玩 |
| 小小商店大冒險 | 7～12 歲兒童 | 小鎮擺攤：存錢筒 → 小商店老闆 | 18 關可玩 |

課程規劃見 [docs/curriculum.md](docs/curriculum.md)。

## 開發

```bash
npm install
npm run dev      # 本機開發
npm run lint
npm run build    # 輸出到 dist/
```

- 技術：Vite + React + TypeScript，純前端，進度存在瀏覽器 localStorage。
- 玩法：劇情對話（場景＋角色立繪＋打字機對話框），NPC 在劇情中出題，過關拿寶物（寶物袋＝重點筆記），已過關卡可重玩、對話可「上一步」。
- 關卡內容都是資料檔：`src/games/*.ts`（老闆版拆成 `bossA.ts`、`bossB.ts`），用 `src/engine/dsl.ts` 的 `say / ask / note` 撰寫。角色與場景都是 SVG 程式繪製（`Portrait.tsx`、`Scene.tsx`），不需要圖檔。
- 評估報告：[docs/market-evaluation.md](docs/market-evaluation.md)
- 推送到 `main` 後，GitHub Actions 自動部署到 GitHub Pages。

內容僅供教育用途，不構成投資、稅務或法律建議。
