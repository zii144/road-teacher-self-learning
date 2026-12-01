# 路老師自學系統｜需求單位教學

[![Live](https://img.shields.io/badge/GitHub%20Pages-live-2ea44f?style=flat&logo=github)](https://zii144.github.io/road-teacher-self-learning/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2015+-F7DF1E?style=flat&logo=javascript&logoColor=111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Playwright](https://img.shields.io/badge/Playwright-1.62-2EAD33?style=flat&logo=playwright&logoColor=white)](https://playwright.dev)
[![Node.js](https://img.shields.io/badge/Node.js-dev-339933?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-http.server-3776AB?style=flat&logo=python&logoColor=white)](https://docs.python.org/3/library/http.server.html)
[![locale](https://img.shields.io/badge/locale-zh--Hant-2457d6?style=flat)](#)
[![storage](https://img.shields.io/badge/storage-localStorage-667085?style=flat)](#)
[![license](https://img.shields.io/badge/license-Proprietary-182235?style=flat)](#授權)

對應「需求單位操作認證課程」的互動式單選測驗。承辦人員可在瀏覽器中自學、隨堂測驗、上線前自我檢核；**無需帳號、無需後端、無需資料庫**。

本教材由**智晟資訊服務股份有限公司**開發與維護。

**線上測驗：** https://zii144.github.io/road-teacher-self-learning/

## 這是什麼

靜態網頁應用：`index.html` 承載畫面與樣式，`questions.js` 存放題庫，`app.js` 處理作答、回饋與本機進度。開啟檔案或用任意靜態伺服器即可上線。

| 指標 | 內容 |
|------|------|
| 題數 | 79 題單選 |
| 章節 | 10（A–J） |
| 題型 | 觀念、操作、情境、常見錯誤 |
| 對象 | 監理所（站）、公路局、各級需求單位承辦窗口 |
| 進度 | 保存在此裝置 `localStorage`（鍵名 `org-training-quiz-v2`） |

章節：帳號與單位資料 → 單筆／批次派課 → 日曆與管理 → 匹配與邀約 → 找路老師（個資）→ 計畫宣講 → 成果報表 → 綜合情境。

## 功能

- 選答後立即顯示對錯與說明，完成全卷可看成績與錯題複習
- 章節導覽與狀態（尚未開始／進行中／全對／需複習）
- 手機／平板底部分頁（章節、說明、作答）；桌面側欄 + 測驗區
- 鍵盤：`A`–`D` 選項、`Enter` 確認、`←` `→` 換題
- `prefers-reduced-motion` 時關閉過場動畫
- 固定底欄會依 `visualViewport` 上移，避開 iPad／Safari 瀏覽器工具列
- Playwright 涵蓋手機、平板直橫、桌面；可錄製操作示範影片

## 技術棧

| 層 | 技術 | 用途 |
|----|------|------|
| 標記 | HTML5 | 單頁結構、語意區塊、對話框 |
| 樣式 | CSS3（自訂屬性、Grid、Flex、`@media`） | 響應式：緊湊殼 `< 1100px`，桌面側欄 ≥ 1100px |
| 邏輯 | 原生 JavaScript（無框架、無打包） | 作答狀態、渲染、鍵盤、本機儲存 |
| 題庫 | `questions.js` | `QUESTIONS` + `SECTION_TITLES` |
| 執行期 | 瀏覽器 | 離線可讀；進度僅留在本機 |
| 本機伺服 | Python 3 `http.server` | 開發與 E2E 的靜態站（埠 `8765`） |
| 測試 | Playwright `1.62`（Chromium） | 四個專案：mobile、tablet、tablet-landscape、desktop |
| 影片 | Playwright video + 可選 ffmpeg | `npm run record:videos` → WebM，有 ffmpeg 再轉 MP4 |

執行期**沒有** Node 模組、bundler、TypeScript、後端 API 或遠端同步。`package.json` 只服務測試與錄影。

## 快速開始

需要瀏覽器。本機用靜態伺服器時需要 **Python 3**。跑測試需要 **Node.js 18+**。

```bash
python3 -m http.server 8765
```

瀏覽器開啟 http://127.0.0.1:8765

也可直接開啟 `index.html`（部分瀏覽器對 `file://` 的限制較寬鬆；正式訓練請用 HTTP）。

E2E 會帶 `?e2e=1` 以略過「建議用手機開啟」提示。

## 測試與示範影片

```bash
npm install
npx playwright install chromium   # 首次
npm run test:e2e                  # 四個 viewport，不錄影
npm run test:e2e:ui               # Playwright UI
npm run record:videos             # 手機 390×844、平板 768×1024、桌面 1280×800
```

錄影寫入 `videos/phone`、`videos/tablet`、`videos/web`（WebM）。本機有 `ffmpeg` 時，`scripts/encode-videos.mjs` 會再輸出 H.264 MP4。一般 `npm run test:e2e` 不錄影。

詳細測試契約見 [CONTRIBUTING.md](CONTRIBUTING.md)；畫面與狀態流見 [docs/architecture.md](docs/architecture.md)。

## 部署

正式環境由 GitHub Actions 發佈到 GitHub Pages（僅上傳 `index.html`、`app.js`、`questions.js`）。推送到 `main` 即部署。

任何其他靜態託管亦可：將這三個檔案放在同一目錄，維持相對路徑 `./questions.js`、`./app.js`。

建議：

- 以 HTTPS 提供（`localStorage` 在安全來源下行為一致）
- 快取：題庫更新後請讓 `questions.js` / `app.js` 立即失效（檔名雜湊或短 `Cache-Control`）
- 不要提交 `node_modules/`、`test-results/`、`videos/*.webm|mp4`

無需建置步驟、無需環境變數、無需伺服器渲染。

## 儲存與隱私

作答進度只寫入**目前瀏覽器、目前來源**的 `localStorage`，不上傳、不跨裝置同步。清除網站資料或按「重新開始」即刪除。題目與解析皆在客戶端，請依內部教材規範控管發佈範圍。

## 授權

專有教材。版權歸智晟資訊服務股份有限公司。未經授權不得轉載、改作或對外公開題庫。
