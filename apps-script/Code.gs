/**
 * 因式分解訓練場 — M3 資料回傳後端
 *
 * 部署方式（每一步都要做對）：
 *  1. 新建 Google Sheet，Extensions → Apps Script
 *  2. 貼上本檔全部內容，存檔
 *  3. Deploy → New deployment → 類型選 Web app
 *       Execute as        : Me
 *       Who has access    : Anyone            ← 必須是 Anyone，不是 Anyone with Google account
 *  4. 複製 /exec 結尾的網址，貼到遊戲的「設定」頁
 *  5. 首次部署會要求授權，按 Advanced → Go to project (unsafe) → Allow
 *
 * 重要：前端用 Content-Type: text/plain 送出，這是為了避開 CORS 預檢。
 * Apps Script 不支援 OPTIONS 預檢請求，用 application/json 一定會被瀏覽器擋掉。
 */

var SHEET_ATTEMPTS = 'attempts';   // 每一次作答一列
var SHEET_SESSIONS = 'sessions';   // 每一關一列

var HEAD_ATTEMPTS = ['時間戳記','學生代號','班別','關卡','關卡名稱','題型','分段',
                     '題目','學生選擇','正確答案','對錯','錯誤類型','是否用提示',
                     '作答秒數','裝置'];
var HEAD_SESSIONS = ['時間戳記','學生代號','班別','關卡','關卡名稱','星級',
                     '答錯次數','是否用提示','總秒數','是否首次通關'];

function doGet(e) {
  return json({ok:true, msg:'因式分解訓練場後端運作正常', time:new Date().toISOString()});
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    if (!e || !e.postData || !e.postData.contents) return json({ok:false, error:'no body'});
    var body = JSON.parse(e.postData.contents);
    var rows = body.rows || [];
    var nA = 0, nS = 0;

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.type === 'attempt') { appendAttempt(r); nA++; }
      else if (r.type === 'session') { appendSession(r); nS++; }
    }
    return json({ok:true, attempts:nA, sessions:nS});
  } catch (err) {
    return json({ok:false, error:String(err)});
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function appendAttempt(r) {
  sheet(SHEET_ATTEMPTS, HEAD_ATTEMPTS).appendRow([
    new Date(r.ts || Date.now()), s(r.student), s(r.klass), s(r.level), s(r.levelName),
    s(r.family), s(r.part), s(r.question), s(r.chosen), s(r.correct),
    r.ok ? '對' : '錯', s(r.errType), r.hint ? '是' : '否',
    num(r.sec), s(r.device)
  ]);
}

function appendSession(r) {
  sheet(SHEET_SESSIONS, HEAD_SESSIONS).appendRow([
    new Date(r.ts || Date.now()), s(r.student), s(r.klass), s(r.level), s(r.levelName),
    num(r.stars), num(r.wrong), r.hint ? '是' : '否', num(r.sec), r.first ? '是' : '否'
  ]);
}

function sheet(name, head) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#12305c').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

function s(v) { return v === undefined || v === null ? '' : String(v); }
function num(v) { var n = Number(v); return isNaN(n) ? 0 : n; }
function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.TEXT);
}

/** 在編輯器裡按 Run 測試，不需前端 */
function selfTest() {
  appendAttempt({student:'TEST01', klass:'3A', level:'0-1', levelName:'提公因式',
    family:'warm-hcf', part:'(a)', question:'12c^3-12c^2', chosen:'6c^2',
    correct:'12c^2', ok:false, errType:'公因式非最大', hint:false, sec:8, device:'test'});
  appendSession({student:'TEST01', klass:'3A', level:'0-1', levelName:'提公因式',
    stars:2, wrong:1, hint:false, sec:41, first:true});
  Logger.log('已寫入兩列測試資料，請檢查 attempts / sessions 工作表');
}
