
import {content,monGCD,parse,renderPlain,divExact} from '../js/engine/poly.js';
import {warmup} from '../js/generators/warmup.js';
const strip=s=>s.replace(/<sup>(\d+)<\/sup>/g,'^$1').replace(/−/g,'-').replace(/[()]/g,'');
let pass=0,fail=0;const bad=new Set();
const T=(n,c,e='')=>{if(c)pass++;else{fail++;if(bad.size<6&&!bad.has(e)){bad.add(e);console.log('FAIL',n,e);}}};
for(let i=0;i<3000;i++){
  const w=warmup('hcf',Math.floor(Math.random()*1e9));
  const expr=parse(strip(w.body));
  const g=parse(strip(w.options.find(o=>o.ok).text));
  const rest=divExact(expr,g);
  T('可整除',rest!==null,strip(w.body));
  if(rest){
    T('括號內無公因數',content(rest)===1,strip(w.body)+' 提出 '+renderPlain(g)+' 餘 '+renderPlain(rest));
    const mg=monGCD(rest);
    T('括號內無公因式',!Object.keys(mg).some(v=>mg[v]>0),strip(w.body)+' 提出 '+renderPlain(g));
  }
  T('選項不重複',new Set(w.options.map(o=>o.text)).size===4);
}
console.log('\n=== HCF 熱身題把關：'+pass+' passed, '+fail+' failed ===');
