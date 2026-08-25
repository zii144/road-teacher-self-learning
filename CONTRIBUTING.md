# 貢獻與維護

本倉庫是給需求單位承辦的靜態測驗教材。變更應保持「開檔即用」：不要引入打包器、框架或後端，除非產品方向明確改變。

## 開發環境

- Python 3（`python3 -m http.server 8765`）
- Node.js 18+（僅 Playwright）
- 首次測試：`npm install` 後 `npx playwright install chromium`

```bash
python3 -m http.server 8765
npm run test:e2e
```

## 變更範圍

| 你要改的 | 檔案 | 注意 |
|----------|------|------|
| 題目、解析、章節名 | `questions.js` | 維持單選；`answer` 為選項 **0-based** 索引 |
| 作答流程、進度、鍵盤 | `app.js` | `STORAGE_KEY` 變更會讓舊進度失效 |
| 版面、斷點、動效 | `index.html` 內 `<style>` | 緊湊殼 `< 1100px`；桌面 ≥ 1100px |
| 自動化契約 | `e2e/quiz.spec.js` | 文案、題數、選擇器變更時一併改 |
| 示範影片腳本 | `e2e/demo-walkthrough.spec.js` | 僅 `RECORD_VIDEO=1` 時執行 |
| 錄影專案／viewport | `playwright.config.mjs` | `tablet-landscape` 不進 `record:videos` |

## 新增或修改題目

`questions.js` 匯出兩個全域：

```js
const QUESTIONS = [ /* ... */ ];
const SECTION_TITLES = { A: '…', /* B–J */ };
```

單題形狀：

```js
{
  section: 'A',           // 必須對應 SECTION_TITLES 的鍵
  id: 'A1',               // 畫面題號，建議與章節一致
  type: '觀',              // 觀 | 操 | 情 | 陷
  question: '…',
  options: ['…', '…', '…', '…'],  // 通常四選一
  answer: 1,              // 正確選項索引，從 0 起算
  explanation: '…',       // 送出後顯示
}
```

- `type` 對應畫面標籤：觀→觀念題、操→操作題、情→情境題、陷→常見錯誤題
- `index.html` 首頁指標（76 題、10 章）與 `e2e/quiz.spec.js` 的「已完成 n / 76」會隨題數變動，請同步
- 題庫為內部教材，請勿把真實個資、未公開帳號或內部網址寫進選項

## 測試約定

- 四個 Playwright 專案：`mobile`（390×844）、`tablet`（768×1024）、`tablet-landscape`（1024×768）、`desktop`（1280×800）
- 寬度 `< 1100` 視為緊湊殼（底部分頁）；`≥ 1100` 為桌面側欄
- 測試以 `/?e2e=1` 進入，略過手機提示 modal
- 每則測試會清掉 `org-training-quiz-v1`
- `workers: 1`、`fullyParallel: false`，避免共用靜態伺服器與 localStorage 互相干擾

錄示範影片：

```bash
npm run record:videos
```

輸出 `videos/phone.webm`、`videos/tablet.webm`、`videos/web.webm`；有 ffmpeg 再轉 MP4。勿把影片提交進 git（見 `.gitignore`）。

## 送出前檢查

1. 手動走一題：選項、確認、解析、上一題／下一題、重新開始
2. 手機寬與桌面寬各看一次導覽是否仍可用
3. `npm run test:e2e` 全綠
4. 若改了題數或品牌文案，更新 README 與 spec 中的硬編碼字串
