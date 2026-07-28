
// M3 測試：離線佇列、批次、CORS 設定、資料欄位完整性
import {generate,FAMILIES} from '../js/generators/index.js';
import {buildParts} from '../js/engine/steps.js';
import {ALL} from '../js/data/levels.js';
import {readFileSync} from 'fs';

let pass=0,fail=0;
const T=(n,c,e='')=>{if(c)pass++;else{fail++;console.log('FAIL',n,e);}};

// 0) 網址內建，學生零設定
const conf=readFileSync('js/config.js','utf8');
const main=readFileSync('js/main.js','utf8');
T('內建 /exec 網址',/\/exec'/.test(conf),conf.slice(0,200));
T('預設鎖定網址',/LOCK_ENDPOINT\s*=\s*true/.test(conf));
T('有歡迎頁只問代號',main.includes('renderWelcome'));
T('可略過記錄試玩',main.includes('wskip'));

// 1) 前端必須用 text/plain（Apps Script 不支援 CORS 預檢）
const tel=readFileSync('js/telemetry.js','utf8');
T('從 config 讀網址',tel.includes("from './config.js'"));
T('班別可自動推導',tel.includes('guessClass'));
T('無代號不上傳',tel.includes('!cfg.student'));
T('用 text/plain 避開預檢',tel.includes("text/plain;charset=utf-8"));
T('未使用 application/json 送出',!tel.includes("'Content-Type':'application/json'"));
T('有離線佇列',tel.includes('localStorage')&&tel.includes('queue'));
T('有批次上限',/slice\(0,\s*60\)/.test(tel));
T('上線自動重送',tel.includes("addEventListener('online'"));
T('可關閉回傳',tel.includes('cfg.on'));

// 2) Apps Script 後端
const gs=readFileSync('apps-script/Code.gs','utf8');
T('有 doPost',gs.includes('function doPost'));
T('有 doGet 健康檢查',gs.includes('function doGet'));
T('用 LockService 防併發',gs.includes('LockService'));
T('回傳 TEXT MimeType',gs.includes('ContentService.MimeType.TEXT'));
T('自動建表頭',gs.includes('insertSheet')&&gs.includes('setFrozenRows'));
T('有 selfTest',gs.includes('function selfTest'));

// 3) 每一次作答都能產生完整欄位
const need=['level','levelName','family','part','question','chosen','correct','ok','errType','hint','sec'];
for(const l of ALL.filter(x=>!x.warm)){
  for(let i=0;i<40;i++){
    const fam=l.fam==='MIX'?FAMILIES[Math.floor(Math.random()*10)]:l.fam;
    const q=generate(fam,Math.floor(Math.random()*1e9));
    const ps=buildParts(q,Math.random);
    ps.forEach(p=>{
      const row={level:l.id,levelName:l.name,family:q.family,part:p.tag,
        question:String(p.body).replace(/<[^>]+>/g,''),
        chosen:'x',correct:String(p.options.find(o=>o.ok).text).replace(/<[^>]+>/g,''),
        ok:false,errType:'符號錯',hint:false,sec:5};
      need.forEach(k=>T('欄位 '+k,row[k]!==undefined&&row[k]!=='',l.id+p.tag+' '+k));
      T('題目去標籤後無 HTML',!/[<>]/.test(row.question),row.question);
      T('正解去標籤後無 HTML',!/[<>]/.test(row.correct),row.correct);
    });
  }
}
console.log('\n=== M3 回傳機制測試：'+pass+' passed, '+fail+' failed ===');
