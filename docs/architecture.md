# 架構

本應用是**單一靜態來源**上的客戶端測驗：瀏覽器載入三個檔案後，所有讀寫都在本機完成。

```
瀏覽器
  ├─ index.html     標記 + 內嵌 CSS + 空殼節點
  ├─ questions.js   QUESTIONS[]、SECTION_TITLES
  └─ app.js         狀態、渲染、事件、localStorage
         │
         └─ localStorage['org-training-quiz-v2']
              { current, answers, submitted }
```

沒有建置步驟。正式環境與本機差異只在「誰提供這三個檔案」（磁碟、`python3 -m http.server`、或任意靜態 CDN）。

## 執行路徑

1. HTML 解析並套用 CSS 變數與斷點。
2. 依序載入 `questions.js`、`app.js`（相對路徑，必須同目錄）。
3. `app.js` 嘗試還原 `localStorage`；失敗則使用空白狀態。
4. `renderNav()` 依 `SECTION_TITLES` 產生章節按鈕；`render()` 畫出當前題。
5. 作答寫入 `state.answers`；「確認答案」寫入 `state.submitted` 並立刻 `save()`。
6. 全部題目都已確認後，延遲顯示結果卡與錯題列表。
7. 網址沒有 `?e2e=1` 時，短暫延遲後開啟「建議用手機開啟」對話框。

## 狀態

```js
state = {
  current: 0,          // QUESTIONS 索引
  answers: {},         // { [index]: optionIndex }
  submitted: {},       // { [index]: true } 已鎖定、顯示解析
}
```

- **尚未開始**：該章無任何 `submitted`
- **進行中**：已確認題數 < 該章總數（章節列顯示進度條）
- **全對**：該章全數確認且無錯
- **需複習**：該章全數確認且至少一題錯

`resetAll()` 將狀態重設並 `removeItem(STORAGE_KEY)`。

## 版面

| 條件 | 殼 | 導覽 |
|------|----|------|
| 寬度 `< 1100px` | 緊湊：共用頁首 + 底部分頁 | 章節 / 說明 / 作答；測驗操作列 `position: fixed` |
| 寬度 `≥ 1100px` | 桌面：側欄 + 主欄 | `.guide-head`；操作列隨文件流 |

平板（含橫向 1024×768）仍走緊湊殼，避免寬度落在「像桌面卻點不到分頁」的死角。`--browser-chrome-bottom` 由 `visualViewport` 計算，把底欄抬高到瀏覽器工具列之上。

過場 class（`tab-enter`、`quiz-enter`）在 `prefers-reduced-motion: reduce` 時不套用。

## 測試如何對準產品

`playwright.config.mjs` 啟動同一個 Python 靜態伺服器（`127.0.0.1:8765`），以 Chromium 模擬四種 viewport。產品契約（品牌文案、題數 79、分頁切換、localStorage、重設）寫在 `e2e/quiz.spec.js`。示範影片是另一份 spec，預設 skip，僅 `RECORD_VIDEO=1` 時跑 mobile／tablet／desktop 三條。

## 明確不做的事

- 帳號、伺服器批改、成績上傳
- 題庫加密或防複製（內容在客戶端明文）
- Service Worker／PWA 快取（避免教材更新後學員仍看到舊題）
- TypeScript 或模組 bundler（保持零建置部署）
