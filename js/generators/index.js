// generators/index.js — 10 家族逆向生成器（先抽因式 → 乘開）
import {Poly,renderPoly,renderPlain,renderTail,content,monGCD} from '../engine/poly.js';
import {findFactorable} from '../engine/verify.js';
const N=Poly.num, V=Poly.v;

export function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const PAIRS=[['x','y'],['h','k'],['m','n'],['a','b'],['r','s'],['c','d']];
function R(rnd){const pick=arr=>arr[Math.floor(rnd()*arr.length)];
  const int=(lo,hi)=>lo+Math.floor(rnd()*(hi-lo+1));
  const nz=(lo,hi)=>{let v=0;while(v===0)v=int(lo,hi);return v;};
  return {pick,int,nz,vars:pick(PAIRS)};}

const F={};

F['P1-A']=r=>{const[x,y]=r.vars,p=r.int(1,3),q=r.int(1,3),k=r.int(1,3);
  const f1=V(x).mul(N(p)).add(V(y).mul(N(k))), f2=V(x).add(V(y).mul(N(q))), f3=V(x).sub(V(y).mul(N(q)));
  return{fs:[f1,f2,f3],steps:['先兩兩分組，找出共同的二項式因式','剩下的括號是平方差 a²−b²']};};

F['P1-B']=r=>{const[x,y]=r.vars,c=r.int(1,4),k=r.int(1,3);
  const f1=V(x).sub(V(y)).add(N(c)), f2=V(x).add(N(k)), f3=V(x).sub(N(k));
  return{fs:[f1,f2,f3],steps:['前三項有公因式 '+x+'²','後三項要提出 −1 才會露出相同的括號']};};

F['P1-C']=r=>{const[c,d]=r.vars,q=r.int(1,3),p=q+r.int(1,3),k=r.int(1,3);
  const A=V(c).mul(N(p)).add(V(d)), B=V(c).mul(N(q)).sub(N(k));
  return{fs:[A.add(B),A.sub(B)],
    display:'('+renderPoly(A)+')<sup>2</sup>'+renderTail(B.pow(2).neg()),
    steps:['後面幾項可以合成一個完全平方式 ('+renderPoly(B)+')²',
           '變成 A²−B² 之後，用平方差公式 (A+B)(A−B)']};};

F['P1-D']=r=>{const x=r.vars[0],p=r.int(1,3),a=r.nz(-4,4),n=r.int(1,2);
  const f1=V(x).pow(n), f2=V(x).mul(N(p)).add(N(a)), f3=V(x).add(N(r.nz(-4,4)));
  return{fs:[f1,f2,f3],steps:['先提出公因式 '+x+(n>1?'^'+n:''),'剩下的二次式用十字相乘法']};};

F['P1-E']=r=>{const[x,y]=r.vars,p=r.int(1,3),q=r.int(1,4),k=r.int(1,3),m=r.int(1,3);
  if(k*q-p*m===0)return{fs:[N(1)],steps:[]};   // xy 項不可消失，否則退化成平方差
  const f1=V(x).mul(N(p)).add(V(y).mul(N(k)));
  const f2=V(x).mul(N(q)).sub(V(y).mul(N(m))).add(N(r.int(1,4)));
  return{fs:[f1,f2],steps:['二次項部分先用雙變數十字相乘','再把線性項一起分組，抽出共同括號']};};

F['P1-F']=r=>{const[m,n]=r.vars,p=r.int(2,4),u=r.int(1,3),w=r.int(1,3);
  if(u===w)return{fs:[N(1)],steps:[]};
  const f1=V(m).mul(N(p)).add(N(1));
  const f2=V(m).mul(V(n)).mul(N(u)).sub(V(n).mul(N(w))).add(V(m).mul(N(p))).sub(N(1));
  return{fs:[f1,f2],steps:['先分別分解各部分','找出三部分共有的括號再抽出來']};};

F['P2-A']=r=>{const[x,y]=r.vars,k=r.int(3,7),p=r.int(1,4),q=r.int(1,4);
  if(p===q&&p>1)return{fs:[N(1)],steps:[]};
  const B=V(x).mul(N(p)).add(V(y).mul(N(q)));
  return{fs:[N(k).sub(B),N(k).add(B)],
    display:(k*k)+' − ('+renderPoly(B)+')<sup>2</sup>',
    answerText:'('+k+'-('+renderPlain(B)+'))('+k+'+'+renderPlain(B)+')',
    steps:['這是 '+k+'² − ( )² 的形式，即 A²−B²','直接套平方差 (A+B)(A−B)，注意括號內每項都要變號']};};

F['P2-B']=r=>{const[x,y]=r.vars,k=r.int(1,4);
  return{fs:[V(x).add(V(y)),V(x).sub(V(y)).add(N(k))],steps:['前後分成 x²−y² 與線性項兩組','平方差分解後抽共同因式']};};

F['P2-C']=r=>{const[h,k]=r.vars,p=r.int(2,3),c=r.int(2,6);
  return{fs:[V(h).mul(N(p)).add(V(k)),V(h).mul(N(p)).sub(V(k)).sub(N(c))],steps:['把平方項配成平方差','線性項分組後抽出共同括號']};};

F['P2-D']=r=>{const[m,n]=r.vars,p=r.int(1,3),q=r.int(1,3);
  return{fs:[V(m).mul(N(p)).sub(V(n)),V(m).sub(V(n).mul(N(q))).add(N(1))],steps:['二次部分用雙變數十字相乘','再併入線性項分組']};};

export const FAMILIES=Object.keys(F);
export const FAMILY_NAME={'P1-A':'分組後平方差','P1-B':'含常數項需提負號','P1-C':'完全平方轉平方差','P1-D':'十字相乘後提公因式','P1-E':'雙變數十字相乘加線性項','P1-F':'三段串接抽公因式','P2-A':'常數平方減二項式平方','P2-B':'平方差加線性項','P2-C':'帶係數平方差','P2-D':'雙變數十字相乘'};

function primitive(f){
  if(f.isConst())return false;
  if(f.terms()===1)return true;              // 允許 x^2 這類單項因式
  if(content(f)>1)return false;              // 括號內不可有公因數
  const mg=monGCD(f);
  if(Object.keys(mg).some(v=>mg[v]>0))return false;
  return !findFactorable(f);  // 括號本身不可再分
}

export function generate(family,seed){
  for(let att=0;att<300;att++){
    const s2=(seed+att*104729)>>>0;
    const rnd=mulberry(s2), r=R(rnd);
    const {fs,steps,display,answerText}=F[family](r);
    if(!fs.every(primitive))continue;
    let expr=Poly.num(1); fs.forEach(f=>expr=expr.mul(f));
    if(expr.terms()<3)continue;
    return {family,seed:s2,expr,factors:fs,steps,
            question:display||renderPoly(expr),
            expanded:renderPoly(expr),
            questionPlain:renderPlain(expr),
            answer:answerText||fs.map(f=>(f.terms()===1?renderPlain(f):'('+renderPlain(f)+')')).join('')};
  }
  throw new Error('生成失敗：'+family);
}
