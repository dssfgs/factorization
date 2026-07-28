
// M4 測試：音效與動畫不得破壞既有邏輯，且必須可關閉、尊重無障礙設定
import {readFileSync} from 'fs';
let pass=0,fail=0;
const T=(n,c,e='')=>{if(c)pass++;else{fail++;console.log('FAIL',n,e);}};

const au=readFileSync('js/audio.js','utf8');
const mn=readFileSync('js/main.js','utf8');
const cs=readFileSync('css/style.css','utf8');

// 音效：零外部檔案、可關閉、手勢解鎖
T('無外部音檔請求',!/\.(mp3|wav|ogg|m4a)/i.test(au));
T('用 Web Audio 合成',au.includes('createOscillator'));
T('開關存 localStorage',au.includes('localStorage'));
T('有 toggle',au.includes('export function toggle'));
T('關閉時不發聲',/if\(!on\)return/.test(au));
T('手勢解鎖 AudioContext',au.includes("addEventListener('touchstart'")&&au.includes('resume()'));
T('無 AudioContext 時不崩',au.includes('if(!C)return null'));

// 九種音效齊備
['tap','right','wrong','hint','hit','clear','star','unlock','fail']
  .forEach(k=>T('音效 '+k,new RegExp(k+'\\s*:').test(au)));

// main.js 正確接線
T('答對音效',mn.includes('sfx.right()'));
T('答錯音效',mn.includes('sfx.wrong()'));
T('BOSS受擊音效',mn.includes('sfx.hit()'));
T('過關音效',mn.includes('sfx.clear()'));
T('星星逐顆音效',mn.includes('sfx.star(i)'));
T('解鎖音效',mn.includes('sfx.unlock()'));
T('地圖有音效開關',mn.includes('sndbtn'));
T('火花動畫',mn.includes('function burst'));
T('彩帶動畫',mn.includes('function confetti'));

// 動畫必須自我清理，否則長時間遊玩會累積 DOM
T('火花會移除',/spark[\s\S]{0,400}?d\.remove\(\)/.test(mn));
T('彩帶會移除',/conf[\s\S]{0,400}?d\.remove\(\)/.test(mn));

// 無障礙
T('尊重 reduced-motion',cs.includes('prefers-reduced-motion'));
T('星級動畫有 keyframes',cs.includes('@keyframes pp'));

// 既有邏輯未被破壞
T('仍保留判分呼叫',mn.includes('logPick'));
T('仍保留星級寫入',mn.includes('ST.setStar'));
T('仍保留回傳',mn.includes('TL.logSession'));

console.log('\n=== M4 音效動畫測試：'+pass+' passed, '+fail+' failed ===');
