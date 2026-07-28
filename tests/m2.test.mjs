
import {generate,FAMILIES} from '../js/generators/index.js';
import {warmup} from '../js/generators/warmup.js';
import {buildParts} from '../js/engine/steps.js';
import {ALL} from '../js/data/levels.js';
let pass=0,fail=0;
const T=(n,c,e='')=>{c?pass++:(fail++,console.log('FAIL',n,e));};
for(const l of ALL){
  for(let t=0;t<60;t++){
    if(l.warm){const w=warmup(l.warm,Math.floor(Math.random()*1e9));
      T(l.id+' 選項數',w.options.length===4,w.options.length);
      T(l.id+' 唯一正解',w.options.filter(o=>o.ok).length===1);
      T(l.id+' 無重複',new Set(w.options.map(o=>o.text)).size===4,JSON.stringify(w.options.map(o=>o.text)));
    } else {
      const fam=l.fam==='MIX'?FAMILIES[Math.floor(Math.random()*10)]:l.fam;
      const q=generate(fam,Math.floor(Math.random()*1e9));
      const ps=buildParts(q,Math.random);
      T(l.id+' 分段數',ps.length>=2&&ps.length<=4,ps.length);
      ps.forEach(p=>{
        T(l.id+p.tag+' 4選項',p.options.length===4,p.options.length);
        T(l.id+p.tag+' 唯一正解',p.options.filter(o=>o.ok).length===1,JSON.stringify(p.options));
        T(l.id+p.tag+' 無重複',new Set(p.options.map(o=>o.text)).size===4,JSON.stringify(p.options.map(o=>o.text)));
      });
      T(l.id+' 有Boss',ps[ps.length-1].boss===true);
    }
  }
}
console.log('\n=== M2 分段MC測試：'+pass+' passed, '+fail+' failed ===');
