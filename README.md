# 因式分解訓練場（HKDSE S3）

M1 核心引擎版。純前端、無外部依賴、ES Modules。

## 本地執行
ES Modules 需以 http 開啟，不能直接雙擊 index.html：
```
python3 -m http.server 8000
```
然後開 http://localhost:8000

## 目錄
- `js/engine/poly.js` — 多變數整數多項式：解析、加減乘、整除、渲染
- `js/engine/verify.js` — 雙重驗證：恆等 + 完全分解，錯誤四分類
- `js/generators/index.js` — 10 家族逆向生成器
- `js/data/hints.js` — 三層提示
- `tests/m1.test.mjs` — 引擎測試（node tests/m1.test.mjs）

## M1 範圍
題目生成、判分、括號填空 + 虛擬鍵盤、三層提示。
不含：闖關地圖、星級、Boss、localStorage、Google Sheet 回傳、像素美術。
