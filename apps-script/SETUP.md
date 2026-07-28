# M3 成績回傳設定（老師端，約 5 分鐘）

## 步驟一：建立試算表與後端
1. 新建一個 Google Sheet，命名例如「因式分解訓練場 成績」
2. 上方選單 **Extensions → Apps Script**
3. 刪掉編輯器裡原有的內容，貼上 `Code.gs` 全部內容，按存檔
4. 在函式下拉選單選 `selfTest`，按 **Run**
   - 首次會要求授權：Review permissions → 選你的帳戶 → Advanced → Go to project (unsafe) → Allow
   - 成功後回到試算表，應該會看到自動建好的 `attempts` 與 `sessions` 兩個工作表，各有一列測試資料
   - 確認無誤後可以手動刪掉那兩列測試資料

## 步驟二：部署為 Web App
1. 右上角 **Deploy → New deployment**
2. 齒輪圖示 → 選 **Web app**
3. 設定如下（**這兩項設錯就一定收不到資料**）：
   - Execute as：**Me**
   - Who has access：**Anyone**　←不是 "Anyone with Google account"
4. 按 Deploy，複製結尾為 `/exec` 的網址

## 步驟三：發給學生
把 `/exec` 網址交給學生，學生在遊戲的「設定」頁貼上，並填入你指定的學生代號。
學生按「測試連線」看到綠色成功訊息即可。

## 常見問題

**收不到資料**
- Who has access 是否設為 Anyone
- 網址是否為 `/exec` 結尾（`/dev` 結尾只有你自己能用）
- 改過 Code.gs 之後，必須 **Deploy → Manage deployments → 編輯 → Version 選 New version** 才會生效

**學生說測試連線失敗**
請他開瀏覽器主控台看錯誤訊息。若出現 CORS 字樣，通常是 Who has access 沒設成 Anyone。

**學生沒網路時作答**
資料會存在他手機的 localStorage，下次連上網並開啟遊戲時自動補送，不會遺失。

## 兩張工作表的欄位

**attempts** — 每一次點選作答一列
時間戳記／學生代號／班別／關卡／關卡名稱／題型／分段／題目／學生選擇／正確答案／對錯／錯誤類型／是否用提示／作答秒數／裝置

**sessions** — 每通過一關一列
時間戳記／學生代號／班別／關卡／關卡名稱／星級／答錯次數／是否用提示／總秒數／是否首次通關

## 建議的分析用樞紐分析表
- 錯誤類型 × 關卡 → 找出全班共同弱點
- 學生代號 × 星級 → 掌握個別進度
- 分段 (a)(b)(c)(d) × 對錯 → 判斷學生是卡在策略判斷還是計算

---

# 已完成部署（v0.4.1）
回傳網址已寫入 `js/config.js`，學生端不需任何設定，只要輸入代號即可。

## 換新部署網址時
只需修改 `js/config.js` 第一行的 `ENDPOINT`，重新上傳該檔案即可，其餘程式不用動。

## 提醒
每次修改 Code.gs 之後，必須 **Deploy → Manage deployments → 鉛筆圖示 → Version 選 New version**。
若只按 Save，線上跑的還是舊版本，會出現「明明改好了卻沒生效」的情況。
