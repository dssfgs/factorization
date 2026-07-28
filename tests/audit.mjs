
import {parse,renderPlain,divExact,content,monGCD,Poly} from '../js/engine/poly.js';
import {judge,findFactorable} from '../js/engine/verify.js';
import {generate,FAMILIES} from '../js/generators/index.js';
import {warmup} from '../js/generators/warmup.js';
import {buildParts} from '../js/engine/steps.js';
import {ALL} from '../js/data/levels.js';

const strip=s=>String(s).replace(/<sup>(\d+)<\/sup>/g,'^$1').replace(/−/g,'-');
let pass=0,fail=0;const shown=new Set();
const T=(n,c,e='')=>{if(c)pass++;else{fail++;const k=n+'|'+e;if(shown.size<25&&!shown.has(k)){shown.add(k);console.log('FAIL ['+n+'] '+e);}}};

/* ===== A. 題面 vs 答案：display 形式必須等於展開式 ===== */
for(const fam of FAMILIES){
  for(let i=0;i<200;i++){
    const q=generate(fam,Math.floor(Math.random()*1e9));
    let shownPoly=null;
    try{shownPoly=parse(strip(q.question));}catch(e){T('A題面可解析',false,fam+' '+q.question+' :: '+e.message);continue;}
    T('A題面=展開式',shownPoly.eq(q.expr),fam+' 顯示 '+strip(q.question)+' 但實際 '+renderPlain(q.expr));
    const r=judge(q.expr,q.answer);
    T('A標準答案正確',r.status==='correct',fam+' '+renderPlain(q.expr)+' = '+q.answer+' → '+r.status+' '+r.message);
    q.factors.forEach((f,k)=>{
      if(f.isConst())return;
      T('A因式已最簡',content(f)===1||f.terms()===1,fam+' 第'+(k+1)+'個括號 '+renderPlain(f)+' 有公因數');
      const h=findFactorable(f);
      T('A因式不可再分',!h,fam+' 第'+(k+1)+'個括號 '+renderPlain(f)+' → '+h);
    });
  }
}

/* ===== B. 分段 MC：正解真確、誘答真錯 ===== */
for(const l of ALL.filter(x=>!x.warm)){
  for(let i=0;i<120;i++){
    const fam=l.fam==='MIX'?FAMILIES[Math.floor(Math.random()*10)]:l.fam;
    const q=generate(fam,Math.floor(Math.random()*1e9));
    const ps=buildParts(q,Math.random);
    ps.forEach(p=>{
      T('B唯一正解',p.options.filter(o=>o.ok).length===1,l.id+p.tag);
      T('B四選項',p.options.length===4,l.id+p.tag);
      T('B不重複',new Set(p.options.map(o=>o.text)).size===4,l.id+p.tag+' '+JSON.stringify(p.options.map(o=>o.text)));
      if(p.prompt.indexOf('第一步')>=0)return;
      p.options.forEach(o=>{
        let po=null;try{po=parse(strip(o.text));}catch(e){T('B選項可解析',false,l.id+p.tag+' '+o.text+' :: '+e.message);return;}
        if(p.boss){
          if(o.ok)T('B(d)正解=原式',po.eq(q.expr),l.id+' '+o.text+' ≠ '+renderPlain(q.expr));
          else T('B(d)誘答≠原式',!po.eq(q.expr),l.id+' 誘答竟然正確：'+o.text);
        }
        if(p.prompt.indexOf('是</b>它的因式')>=0||p.prompt.indexOf('因式')>=0&&!p.boss&&p.tag==='(b)'){
          const d=divExact(q.expr,po);
          if(o.ok)T('B(b)正解能整除',d!==null,l.id+' '+o.text+' 不能整除 '+renderPlain(q.expr));
          else T('B(b)誘答不能整除',d===null,l.id+' 誘答其實也是因式：'+o.text);
        }
      });
      if(p.boss){
        const ok=p.options.find(o=>o.ok);
        const r=judge(q.expr,strip(ok.text));
        T('B(d)正解完全分解',r.status==='correct',l.id+' '+ok.text+' → '+r.status+' '+r.message);
      }
    });
  }
}

/* ===== C. 熱身關數學正確性 ===== */
for(const kind of ['hcf','diff','cross']){
  for(let i=0;i<1500;i++){
    const w=warmup(kind,Math.floor(Math.random()*1e9));
    const body=parse(strip(w.body));
    T('C四選項',w.options.length===4,kind);
    T('C唯一正解',w.options.filter(o=>o.ok).length===1,kind);
    T('C不重複',new Set(w.options.map(o=>o.text)).size===4,kind+' '+JSON.stringify(w.options.map(o=>o.text)));
    const ok=w.options.find(o=>o.ok);
    if(kind==='hcf'){
      const g=parse(strip(ok.text));const rest=divExact(body,g);
      T('C hcf 可整除',rest!==null,strip(w.body)+' ÷ '+ok.text);
      if(rest){T('C hcf 是最大',content(rest)===1&&!Object.keys(monGCD(rest)).some(v=>monGCD(rest)[v]>0),
        strip(w.body)+' 提 '+ok.text+' 餘 '+renderPlain(rest));}
    }else{
      w.options.forEach(o=>{
        const po=parse(strip(o.text));
        if(o.ok)T('C '+kind+' 正解=原式',po.eq(body),strip(w.body)+' vs '+o.text);
        else T('C '+kind+' 誘答≠原式',!po.eq(body),'誘答竟然正確 '+strip(w.body)+' vs '+o.text);
      });
    }
  }
}
console.log('\n=== 數學正確性稽核：'+pass+' passed, '+fail+' failed ===');
