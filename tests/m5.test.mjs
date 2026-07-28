
// M5 測試：混合考場永久開放、5 題不重複家族、無提示、計分正確
import {readFileSync} from 'fs';
import {generate,FAMILIES} from '../js/generators/index.js';
import {buildExam} from '../js/engine/steps.js';
import {ALL} from '../js/data/levels.js';
import {parse,divExact,content,Poly} from '../js/engine/poly.js';
import {judge} from '../js/engine/verify.js';

let pass=0,fail=0;const seen=new Set();
const T=(n,c,e='')=>{if(c)pass++;else{fail++;const k=n+e;if(!seen.has(k)&&seen.size<12){seen.add(k);console.log('FAIL',n,e);}}};
const strip=s=>String(s).replace(/<sup>(\d+)<\/sup>/g,'^$1').replace(/−/g,'-');

const stj=readFileSync('js/state.js','utf8');
const mn=readFileSync('js/main.js','utf8');

// 永久開放
T('考場略過解鎖檢查',/if\(ALL\[idx\]\.exam\)return true/.test(stj));
T('有最佳成績紀錄',stj.includes('setExamBest')&&stj.includes('examBest'));
T('考場不給提示',/p\.exam\?''/.test(mn));
T('考場答錯揭示答案',mn.includes('正確答案是'));
T('考場5題',/for\(let n=0;n<5;n\+\+\)/.test(mn));
T('考場獨立結算',mn.includes('function finishExam'));
T('結算列出全部題目與答案',mn.includes('examQs.map'));
T('限時 300 秒',/EXAM_SEC\s*=\s*300/.test(mn));
T('有倒數計時器',mn.includes('startExamTimer')&&mn.includes('setInterval'));
T('逾時自動結算',/left<=0[\s\S]{0,80}finishExam\(\)/.test(mn));
T('離開考場停錶',mn.includes('clearExamTimer();renderMap()'));
T('僅 5/5 且未逾時才給星',/const full=examScore>=5&&!examTimeout/.test(mn));
T('未全對不給星',/const s=full\?3:0/.test(mn));
T('顯示未作答題目',mn.includes('未答'));
T('倒數會清除避免洩漏',/clearInterval\(examTimer\)/.test(mn));

// 考場題目本身數學正確
const exam=ALL.find(l=>l.exam);
T('地圖有考場關',!!exam);
T('有快捷入口',mn.includes('jumpexam'));
T('快捷鍵可直接開場',/startLevel\(ei\)/.test(mn));
T('顯示版本號',mn.includes('BUILD'));
const ih=readFileSync('index.html','utf8');
T('內嵌 favicon 消除 404',ih.includes("rel=\"icon\""));
T('主程式帶版本參數',/main\.js\?v/.test(ih));
T('樣式帶版本參數',/style\.css\?v/.test(ih));
for(let round=0;round<400;round++){
  const pool=FAMILIES.slice(),qs=[],ps=[];
  for(let n=0;n<5;n++){
    const fam=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    const q=generate(fam,Math.floor(Math.random()*1e9));
    qs.push(q);ps.push(buildExam(q,Math.random,n+1,5));
  }
  T('5題家族不重複',new Set(qs.map(q=>q.family)).size===5,qs.map(q=>q.family).join(','));
  ps.forEach((p,i)=>{
    T('考場4選項',p.options.length===4);
    T('考場唯一正解',p.options.filter(o=>o.ok).length===1);
    T('考場選項不重複',new Set(p.options.map(o=>o.text)).size===4,JSON.stringify(p.options.map(o=>o.text)));
    const ok=p.options.find(o=>o.ok);
    const r=judge(qs[i].expr,strip(ok.text));
    T('考場正解完全分解',r.status==='correct',qs[i].family+' '+ok.text+' → '+r.status+' '+r.message);
    p.options.filter(o=>!o.ok).forEach(o=>{
      const po=parse(strip(o.text));
      T('考場誘答≠原式',!po.eq(qs[i].expr),'誘答竟正確 '+o.text);
    });
    T('考場題面有完全字樣',p.prompt.includes('完全'));
  });
}
console.log('\n=== M5 混合考場測試：'+pass+' passed, '+fail+' failed ===');
