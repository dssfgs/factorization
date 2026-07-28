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
