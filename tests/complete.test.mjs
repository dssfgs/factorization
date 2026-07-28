
import {parse,renderPlain,content,monGCD,Poly} from '../js/engine/poly.js';
import {warmup} from '../js/generators/warmup.js';
const strip=s=>String(s).replace(/<sup>(\d+)<\/sup>/g,'^$1').replace(/−/g,'-');
const seen=new Set();const bad=[];
function scanFactors(text){                 // 拆出每個括號，檢查內部是否還有公因數
  const out=[];const re=/\(([^()]*)\)/g;let m;
  while((m=re.exec(text)))out.push(m[1]);
  return out;
}
for(const kind of ['diff','cross']){
  for(let i=0;i<4000;i++){
    const w=warmup(kind,Math.floor(Math.random()*1e9));
    const body=parse(strip(w.body));
    const ok=w.options.find(o=>o.ok).text;
    // 題目本身是否還有公因數（則正解必須先提出來）
    if(content(body)>1){
      const k=kind+'|'+strip(w.body);
      if(!seen.has(k)){seen.add(k);bad.push(kind+'：題目 '+strip(w.body)+' 有公因數 '+content(body)+'，但正解為 '+strip(ok)+'（未提出公因數）');}
    }
    scanFactors(strip(ok)).forEach(f=>{
      const p=parse(f);
      if(content(p)>1){const k=kind+'|'+f;
        if(!seen.has(k)){seen.add(k);bad.push(kind+'：正解 '+strip(ok)+' 的括號 ('+f+') 內仍有公因數 '+content(p));}}
    });
  }
}
console.log(bad.slice(0,15).join('\n'));
console.log('\n=== 完全分解稽核（括號內不可再有公因數）：'+(bad.length===0?'PASS':'FAIL '+bad.length)+' ===');
if(bad.length)process.exit(1);
