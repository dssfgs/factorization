// generators/warmup.js — 熱身關：一步到位的極簡題（全部點選作答）
import {Poly,renderPoly,renderPlain} from '../engine/poly.js';
import {mulberry} from './index.js';
const N=Poly.num,V=Poly.v;
const PAIRS=[['x','y'],['h','k'],['m','n'],['a','b'],['r','s'],['c','d']];
const show=f=>(f.terms()===1?renderPoly(f):'('+renderPoly(f)+')');
function shuffle(a,rnd){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

export function warmup(kind,seed){
  const rnd=mulberry(seed);
  const int=(lo,hi)=>lo+Math.floor(rnd()*(hi-lo+1));
  const[x,y]=PAIRS[int(0,5)];

  if(kind==='hcf'){
    const c=int(2,6),n=int(1,2);
    const inner=V(x).mul(N(int(1,4))).add(V(y).mul(N(int(1,4))));
    const g=N(c).mul(V(x).pow(n));
    const expr=g.mul(inner);
    const wrong=[N(c),V(x).pow(n),N(c).mul(V(x).pow(n+1))].map(show);
    const opts=shuffle([{text:show(g),ok:true}].concat(
      [...new Set(wrong)].filter(w=>w!==show(g)).slice(0,3).map(w=>({text:w,ok:false}))),rnd);
    return {prompt:'下式的<b>公因式</b>是？',body:renderPoly(expr),options:opts,
            hint:'係數取最大公因數，字母取最低次方'};
  }

  if(kind==='diff'){
    let p=int(1,5),k=int(2,7);
    while(p===k){k=int(2,7);}
    const A=V(x).mul(N(p)),B=N(k);
    const expr=A.pow(2).sub(B.pow(2));
    const right=show(A.sub(B))+show(A.add(B));
    const opts=shuffle([{text:right,ok:true},
      {text:show(A.sub(B))+show(A.sub(B)),ok:false},
      {text:show(A.add(B))+show(A.add(B)),ok:false},
      {text:show(A.pow(2).sub(B.pow(2))),ok:false}],rnd);
    return {prompt:'用平方差公式分解',body:renderPoly(expr),options:opts,
            hint:'a²−b² = (a−b)(a+b)，兩個括號一減一加'};
  }

  let a,b,c,d;
  do{a=int(1,3);b=int(1,4);c=int(1,3);d=int(1,4);}
  while(a===c&&b===d);
  const f1=V(x).mul(N(a)).add(N(b)),f2=V(x).mul(N(c)).sub(N(d));
  const expr=f1.mul(f2);
  const right=show(f1)+show(f2);
  const cand=[
    show(f1)+show(V(x).mul(N(c)).add(N(d))),
    show(V(x).mul(N(a)).sub(N(b)))+show(f2),
    show(V(x).mul(N(c)).add(N(b)))+show(V(x).mul(N(a)).sub(N(d))),
    show(V(x).mul(N(a)).add(N(d)))+show(V(x).mul(N(c)).sub(N(b))),
    show(V(x).mul(N(a)).add(N(b+1)))+show(f2)];
  const seen=new Set([right]),picked=[];
  for(const t of cand){if(picked.length>=3)break;if(!seen.has(t)){seen.add(t);picked.push(t);}}
  let g=1;
  while(picked.length<3){const t=show(V(x).mul(N(a)).add(N(b+g)))+show(V(x).mul(N(c)).sub(N(d+g)));
    if(!seen.has(t)){seen.add(t);picked.push(t);} g++; if(g>9)break;}
  const opts=shuffle([{text:right,ok:true}].concat(picked.map(t=>({text:t,ok:false}))),rnd);
  return {prompt:'用十字相乘法分解',body:renderPoly(expr),options:opts,
          hint:'兩數相乘等於常數項，交叉相乘之和等於中間項'};
}
