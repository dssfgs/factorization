// engine/verify.js — 雙重驗證：恆等 + 完全分解，並分類錯誤
import {Poly,parse,splitFactors,divExact,content,monGCD,renderPoly,mono} from './poly.js';

function candSet(p){
  const s=new Set([0,1,-1]);
  for(const k in p.t){const c=Math.abs(p.t[k]);for(let d=1;d<=c&&d<=12;d++)if(c%d===0){s.add(d);s.add(-d);}}
  return [...s];
}

// 傳回可再分解的提示字串，或 null
export function findFactorable(p){
  if(p.isConst())return null;
  if(p.terms()===1)return null;
  const c=content(p);
  if(c>1)return '各項有公因數 '+c+'，應先提出來';
  const mg=monGCD(p);
  const mgv=Object.keys(mg).filter(v=>mg[v]>0);
  if(mgv.length)return '各項有公因式 '+mgv.map(v=>v+(mg[v]>1?'^'+mg[v]:'')).join('')+'，應先提出來';
  if(p.deg()<2)return null;
  const vars=p.vars();
  if(vars.length>2)return null;
  const S=candSet(p);
  if(vars.length===1){
    const x=vars[0];
    for(const a of S){ if(a===0)continue;
      for(const b of S){
        const L=Poly.v(x).mul(Poly.num(a)).add(Poly.num(b));
        const q=divExact(p,L);
        if(q&&q.deg()>=1)return '可以再分出 ('+renderPoly(L)+')';
      }}
    return null;
  }
  const x=vars[0],y=vars[1];
  for(const a of S)for(const b of S){ if(a===0&&b===0)continue;
    for(const c2 of S){
      const L=Poly.v(x).mul(Poly.num(a)).add(Poly.v(y).mul(Poly.num(b))).add(Poly.num(c2));
      const q=divExact(p,L);
      if(q&&q.deg()>=1)return '可以再分出 ('+renderPoly(L)+')';
    }}
  return null;
}

function sameMonomials(a,b){
  const ka=Object.keys(a.t).sort().join('|'),kb=Object.keys(b.t).sort().join('|');
  return ka===kb;
}

// original: Poly；input: 學生輸入字串
export function judge(original,input){
  let facs;
  try{ facs=splitFactors(input); }catch(e){ return {status:'error',message:e.message}; }
  const polys=[]; let prod=Poly.num(1);
  for(const f of facs){
    let p;
    try{ p=parse(f); }catch(e){ return {status:'error',message:'無法解析「'+f+'」：'+e.message}; }
    polys.push(p); prod=prod.mul(p);
  }
  if(!prod.eq(original)){
    if(prod.neg().eq(original))
      return {status:'wrong',error:'符號錯',message:'整體差了一個負號，檢查每個括號內的正負。'};
    const q=divExact(original,prod);
    if(q&&!q.isConst())
      return {status:'wrong',error:'漏公因式',message:'乘開後比原式少了一個因式，是不是漏了公因式？'};
    if(sameMonomials(prod,original))
      return {status:'wrong',error:'係數錯',message:'項的組成對了，但係數或正負號有誤。'};
    return {status:'wrong',error:'展開不等於原式',message:'把你的答案乘開後與原式不相等，再檢查一次。'};
  }
  const nonConst=polys.filter(p=>!p.isConst());
  if(nonConst.length===1 && original.deg()>=2 && findFactorable(nonConst[0]))
    return {status:'partial',error:'未完全分解',index:polys.indexOf(nonConst[0]),
            message:'還沒有開始分解喔：'+findFactorable(nonConst[0])};
  for(let i=0;i<polys.length;i++){
    const hint=findFactorable(polys[i]);
    if(hint)return {status:'partial',error:'未完全分解',index:i,
                    message:'第 '+(i+1)+' 個括號還可以再分解：'+hint};
  }
  const c=content(prod);
  const outsideConst=polys.filter(p=>p.isConst()).reduce((a,p)=>a*(p.t['1']||1),1);
  let note='';
  for(const p of polys){ if(!p.isConst() && content(p)>1) note=' （提示：'+renderPoly(p)+' 內仍有公因數，標準寫法應提到括號外）'; }
  return {status:'correct',message:'完全正確！'+note};
}
