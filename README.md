# 積塵（Cleaner Simulator）

拿一支粗得誇張的工業吸管，把積了幾十年的灰塵整片扯進去，露出底下發亮的地板。

純靜態網頁，Three.js（已放在 `vendor/`），沒有建置步驟。

本機執行：`python3 -m http.server`，再開 `http://localhost:8000`。

## 場景

共 19 個，一開始就全部開放，可在主選單切換。清單在 `js/main.js` 的 `SCENES`，每關一個檔案放在 `js/scenes/`，共用零件在 `js/kit.js` 與 `js/room.js`。

## 部署

推上 `main` 就會更新兩個網址：

- https://shift67.github.io/Cleaner_Simulator/ ：GitHub Pages 直接從 `main` 根目錄發佈。
- https://cleaner-simulator.pages.dev/ ：由 `.github/workflows/deploy.yml` 部署到現有的 Cloudflare Pages 專案。

部署前會先跑 `tools/check-deploy.mjs`，線上有的頁面、`ev.js`、隱私頁、`ads.txt`、廣告碼或徽章，新版少一個就停止。
金鑰只放在 GitHub Secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。
