# 打不開？依序檢查這幾點

## 1. 檔案結構必須是「平鋪」在 repo 根目錄
正確（index.html 在最外層）：
```
你的repo/
├─ index.html
├─ .nojekyll
├─ css/style.css
└─ js/main.js ...
```
錯誤（多包了一層資料夾）：
```
你的repo/
└─ factorization-game/
   └─ index.html      ← 網址會變成 /factorization/factorization-game/
```
若你是把整個 zip 解壓後直接拖上去，最常見就是多包了一層。
請把 `factorization-game` 裡面的東西**全部搬到 repo 根目錄**。

## 2. Settings → Pages 的設定
- Source：`Deploy from a branch`
- Branch：`main`，資料夾選 `/ (root)`
- 按 Save 後等 1–2 分鐘，Actions 頁會看到一個綠色勾

## 3. 必須有 .nojekyll
這是空檔案，但 Jekyll 會忽略某些檔案。上傳時若被隱藏，
可在 GitHub 網頁按 Add file → Create new file，檔名輸入 `.nojekyll`，直接 Commit。

## 4. 用瀏覽器主控台確認
開網頁按 F12 → Console。
- 出現 `404 (Not Found)` 指向 `/js/main.js` → 檔案結構問題，見第 1 點
- 出現 `Failed to load module script ... MIME type "text/html"` → 同樣是 404 造成
- 出現 `Cross origin requests are only supported for HTTP` → 你在用 file:// 直接開，必須用 http

## 5. 本機測試
```
python3 -m http.server 8000
```
再開 http://localhost:8000


---

# 混合考場沒出現？（v8.1 已處理）

## 最常見原因：瀏覽器載入了舊版快取
GitHub Pages 會把 js 檔案快取一段時間，改了程式但畫面還是舊的。

**確認方法**：地圖右上角現在會顯示版本號。若不是 `v8.1`，你看到的就是舊版。

**解決方法**（任一）
- 手機：關掉分頁重開，或用無痕視窗
- 電腦：Ctrl+Shift+R（Mac 是 Cmd+Shift+R）強制重新載入
- 確認 GitHub 上的 `js/main.js` 檔案內容真的含有 `jumpexam` 字樣

v8.1 已在 index.html 為 js/css 加上版本參數，之後改版會自動避開快取。

## 主控台這兩個訊息可以忽略
- `feature_collector.js ... deprecated parameters`：來自瀏覽器擴充功能，與遊戲無關
- `favicon.ico 404`：v8.1 已內嵌圖示，不會再出現
