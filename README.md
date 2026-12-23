# 積塵（Cleaner Simulator）

拿一支粗得誇張的工業吸管，把積了幾十年的灰塵整片扯進去，露出底下發亮的地板。

純靜態網頁，Three.js（已放在 `vendor/`），沒有建置步驟。

本機執行：`python3 -m http.server`，再開 `http://localhost:8000`。

## 場景

閣樓、地下車庫、倉庫、廢棄工廠。一開始就全部開放，可在暫停選單切換。

## 部署

把整個資料夾原封不動放上任何靜態網站空間即可，路徑都是相對的。
換網址時，記得改 `index.html` 裡 `og:url` 和 `og:image` 兩行，分享預覽圖才會正確。

本 repo 由 GitHub Pages 從分支根目錄直接發佈：https://shift67.github.io/Cleaner_Simulator/
