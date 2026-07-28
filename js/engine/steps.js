// engine/steps.js — 將一道 DSE 難題拆成 part (a)(b)(c)，全部以 MC 或點選作答
import {Poly,renderPoly,renderPlain,mono,key,divExact} from './poly.js';
const N=Poly.num,V=Poly.v;

export const METHODS=[
  {id:'hcf', text:'先提出公因式'},
  {id:'diff',text:'用平方差 a²−b²'},
  {id:'sq',  text:'先合成完全平方式'},
  {id:'cross',text:'用十字相乘法'},
  {id:'group',text:'兩兩分組'}
];
const FIRST={'P1-A':'hcf','P1-B':'group','P1-C':'sq','P1-D':'hcf','P1-E':'cross',
             'P1-F':'group','P2-A':'diff','P2-B':'group','P2-C':'group','P2-D':'cross'};

function shuffle(a,rnd){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

// 對一個因式做「典型錯誤」變形
function perturb(f,mode){
  const t=Object.assign({},f.t);const ks=Object.keys(t);
  if(!ks.length)return null;
  if(mode==='sign'){
    const k=ks[ks.length-1]; t[k]=-t[k];
  }else if(mode==='coef'){
    const k=ks[0]; t[k]=t[k]+(t[k]>0?1:-1);
  }else if(mode==='const'){
    if(t['1']!==undefined)t['1']=-t['1']; else t['1']=1;
  }
  return new Poly(t);
}
const show=f=>(f.terms()===1?renderPoly(f):'('+renderPoly(f)+')');
const showAll=fs=>fs.map(show).join('');

function uniqPush(list,item,seen){
  if(seen.has(item.text))return false;
  seen.add(item.text);list.push(item);return true;
}

// 產生完整答案的 4 選 1
function prod(fs){return fs.reduce((a,b)=>a.mul(b),N(1));}
function fullOptions(fs,rnd){
  const correct=showAll(fs), seen=new Set([correct]);
  const target=prod(fs);
  const opts=[{text:correct,ok:true}];
  const tryPush=(c,why)=>{
    if(opts.length>=4)return false;
    const p=prod(c);
    if(p.eq(target))return false;              // 誘答不可等價於正解
    return uniqPush(opts,{text:showAll(c),ok:false,why},seen);
  };
  const modes=['sign','coef','const'];
  for(const m of modes){
    for(let i=fs.length-1;i>=0;i--){
      if(opts.length>=4)break;
      const c=fs.slice(); const p=perturb(fs[i],m);
      if(!p||p.isZero())continue;
      c[i]=p;
      tryPush(c,m);
    }
  }
  // 未完全分解型誘答：把最後兩個括號乘起來
  if(opts.length<4&&fs.length>=2){
    const c=fs.slice(0,fs.length-2).concat([fs[fs.length-2].mul(fs[fs.length-1])]);
    if(showAll(c)!==correct)uniqPush(opts,{text:showAll(c),ok:false,why:'incomplete'},seen);
  }
  for(let g=1;opts.length<4&&g<=12;g++){
    const c=fs.slice(); c[0]=c[0].add(N(g)); tryPush(c,'coef');
    const c2=fs.slice(); c2[c2.length-1]=c2[c2.length-1].sub(N(g)); tryPush(c2,'const');
  }
  return shuffle(opts,rnd);
}

// 誘答必須「真的不是原式的因式」（含差負號的情形）
function notAFactor(expr,p){
  if(p.isZero()||p.isConst())return false;
  if(divExact(expr,p)!==null)return false;
  if(divExact(expr,p.neg())!==null)return false;
  return true;
}

// 單一因式的 4 選 1
function factorOptions(f,expr,rnd){
  const correct=show(f),seen=new Set([correct]);
  const opts=[{text:correct,ok:true}];
  const push=(p,why)=>{
    if(opts.length>=4||!p||!notAFactor(expr,p))return;
    uniqPush(opts,{text:show(p),ok:false,why},seen);
  };
  for(const m of ['sign','const','coef'])push(perturb(f,m),m);
  for(let g=1;opts.length<4&&g<=12;g++){push(f.add(N(g)),'coef');push(f.sub(N(g)),'const');}
  const vs=f.vars();
  for(let g=1;opts.length<4&&g<=6&&vs.length;g++)push(f.add(V(vs[0]).mul(N(g))),'coef');
  return shuffle(opts,rnd);
}

function methodOptions(fam,rnd){
  const right=FIRST[fam]||'group';
  const pool=METHODS.filter(m=>m.id!==right);
  const picks=shuffle(pool.slice(),rnd).slice(0,3);
  const opts=[{text:METHODS.find(m=>m.id===right).text,ok:true}]
    .concat(picks.map(m=>({text:m.text,ok:false})));
  return shuffle(opts,rnd);
}

// q 來自 generators/index.js
// 考場模式：只問完整答案，一題一關，不給鋪墊
export function buildExam(q,rnd,idx,total){
  return {
    tag:'第 '+idx+' / '+total+' 題',
    kind:'mc',
    exam:true,
    prompt:'將下式<b>完全</b>因式分解',
    body:q.question,
    options:fullOptions(q.factors,rnd),
    hint:'把每個選項乘開，逐一排除；也要檢查括號內有沒有漏提公因數'
  };
}

export function buildParts(q,rnd){
  const fs=q.factors, parts=[];

  parts.push({
    tag:'(a)',
    kind:'mc',
    prompt:'看清楚這條式，<b>第一步</b>應該用哪一招？',
    body:q.question,
    options:methodOptions(q.family,rnd),
    hint:q.steps[0]||'先觀察各項有沒有公因式'
  });

  const target=fs.find(f=>f.terms()>1)||fs[0];
  parts.push({
    tag:'(b)',
    kind:'mc',
    prompt:'下面哪一個<b>是</b>它的因式？',
    body:q.question,
    options:factorOptions(target,q.expr,rnd),
    hint:q.steps[1]||'把答案乘開，看能不能還原成原式'
  });

  if(fs.length>=3){
    const head=fs[0], tail=fs.slice(1);
    const rest=tail.reduce((a,b)=>a.mul(b),N(1));
    parts.push({
      tag:'(c)',
      kind:'mc',
      prompt:'已經抽出 '+show(head)+'，剩下的 '+show(rest)+' 還可以再分成？',
      body:show(head)+show(rest),
      options:fullOptions(tail,rnd),
      hint:'看看剩下的括號是不是平方差，或者可以十字相乘'
    });
  }

  parts.push({
    tag:'(d)',
    kind:'mc',
    boss:true,
    prompt:'完整答案是？',
    body:q.question,
    options:fullOptions(fs,rnd),
    hint:'把每個選項乘開，逐一排除'
  });

  parts.forEach((p,i)=>{p.tag='('+'abcd'[i]+')';});
  return parts;
}
