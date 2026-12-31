# GGen 機庫索引

公開網站：https://marcuspt005-stack.github.io/ggen/

收錄 144 部 UR 機體、263 位 UR/SSR 駕駛員及 55 位 UR 支援人員，含本地圖片、詳細資料與標籤篩選。

公開版以 GitHub Pages 提供靜態網頁；手動陣容及自訂標籤儲存在該瀏覽器 localStorage，沒有跨裝置同步。不要清除網站資料，否則本機收藏會遺失。舊版收藏儲存鍵保持原樣。

AI 截圖辨識使用私人電腦的 Python/Claude 服務，不在 GitHub Pages 執行。此 repo 不含私人收藏、帳戶資料、截圖或金鑰。

發布：main 分支根目錄。index.html 為公開入口，data/ 為圖鑑，images/ 為圖片，static-store.js 為瀏覽器收藏儲存層。

已按 Marcus 要求公開本機陣容快照（data/roster.json），包括帳戶名稱、數量、星數及自訂標籤。首次載入會加入瀏覽器收藏，保留該瀏覽器已有修改；此後修改仍不會自動同步。沒有發布匯入紀錄、來源截圖或金鑰。

## 雲端同步版

https://ggen-hangar-sync-marcus.kaspa111.chatgpt.site/

GitHub Pages 保留公開圖鑑；「陣容」及「匯入紀錄」會導向受 ChatGPT 登入保護的同步版。兩台電腦請使用同步網址，資料由 D1 共用儲存，每約 5 秒更新；舊的瀏覽器存檔及 snapshot 留存，不再用來編輯。同步版來源位於本機 sibling ggen-cloud-sync，未將私人雲端初始資料放入此 repo。
