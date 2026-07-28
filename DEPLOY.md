# 部署到 GitHub Pages（M1）

1. 在 GitHub 建立新 repo（需 **Public**，免費帳戶才能啟用 Pages）。
2. 把本資料夾**全部內容**（含 `.nojekyll`）上傳到 repo 根目錄。
3. Settings → Pages → Source 選 `Deploy from a branch` → Branch 選 `main` / `(root)` → Save。
4. 等 1–2 分鐘，網址為 `https://<你的帳號>.github.io/<repo名>/`。

## 本機試玩（不上傳）
ES Modules 受 CORS 限制，**不能直接雙擊 index.html**，必須用 http 開啟：
```
cd factorization-game
python3 -m http.server 8000
```
瀏覽器開 http://localhost:8000

## 跑引擎測試
```
node tests/m1.test.mjs
```
預期輸出：`=== M1 引擎測試：31 passed, 0 failed ===`
