// engine/poly.js — 多變數整數多項式：解析、運算、渲染
export function key(m){const ks=Object.keys(m).filter(v=>m[v]>0).sort();return ks.length?ks.map(v=>v+'^'+m[v]).join('*'):'1';}
export function mono(k){if(k==='1')return{};const o={};k.split('*').forEach(p=>{const a=p.split('^');o[a[0]]=+a[1];});return o;}

export class Poly{
  constructor(t){this.t={};if(t)for(const k in t){if(t[k]!==0)this.t[k]=t[k];}}
  static num(n){return new Poly(n?{'1':n}:{});}
  static v(name){return new Poly({[name+'^1']:1});}
  add(o){const t=Object.assign({},this.t);for(const k in o.t){t[k]=(t[k]||0)+o.t[k];if(t[k]===0)delete t[k];}return new Poly(t);}
  neg(){const t={};for(const k in this.t)t[k]=-this.t[k];return new Poly(t);}
  sub(o){return this.add(o.neg());}
  mul(o){const t={};for(const a in this.t)for(const b in o.t){const m=mono(a),n=mono(b);for(const v in n)m[v]=(m[v]||0)+n[v];const k=key(m);t[k]=(t[k]||0)+this.t[a]*o.t[b];if(t[k]===0)delete t[k];}return new Poly(t);}
  pow(n){let r=Poly.num(1);for(let i=0;i<n;i++)r=r.mul(this);return r;}
  eq(o){const a=this.t,b=o.t;const ka=Object.keys(a),kb=Object.keys(b);if(ka.length!==kb.length)return false;return ka.every(k=>a[k]===b[k]);}
  isZero(){return Object.keys(this.t).length===0;}
  isConst(){return Object.keys(this.t).every(k=>k==='1');}
  vars(){const s=new Set();for(const k in this.t){const m=mono(k);for(const v in m)s.add(v);}return[...s].sort();}
  deg(){let d=0;for(const k in this.t){const m=mono(k);let s=0;for(const v in m)s+=m[v];if(s>d)d=s;}return d;}
  terms(){return Object.keys(this.t).length;}
}

export function norm(s){
  return String(s).replace(/\s+/g,'')
    .replace(/[（]/g,'(').replace(/[）]/g,')')
    .replace(/[×·⋅]/g,'*')
    .replace(/[−–—ー]/g,'-')
    .replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4')
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0));
}

export function parse(src){
  const s=norm(src); let i=0;
  if(!s.length) throw new Error('未輸入答案');
  const peek=()=>s[i];
  function expr(){let v=term();while(peek()==='+'||peek()==='-'){const op=s[i++];const t=term();v=(op==='+')?v.add(t):v.sub(t);}return v;}
  function term(){let v=factor();for(;;){const c=peek();if(c==='*'){i++;v=v.mul(factor());}else if(c&&/[0-9a-zA-Z(]/.test(c)){v=v.mul(factor());}else break;}return v;}
  function factor(){
    let base;const c=peek();
    if(c==='-'){i++;return factor().neg();}
    if(c==='+'){i++;return factor();}
    if(c==='('){i++;base=expr();if(peek()!==')')throw new Error('括號不對稱');i++;}
    else if(/[0-9]/.test(c)){let n='';while(/[0-9]/.test(s[i]))n+=s[i++];base=Poly.num(+n);}
    else if(/[a-zA-Z]/.test(c)){base=Poly.v(s[i++]);}
    else throw new Error('無法辨認的符號：'+(c||'空白'));
    while(peek()==='^'){i++;let n='';while(/[0-9]/.test(s[i]))n+=s[i++];if(!n)throw new Error('次方後面要有數字');base=base.pow(+n);}
    return base;
  }
  const r=expr();
  if(i<s.length) throw new Error('多餘的字元：'+s.slice(i));
  return r;
}

export function splitFactors(src){
  const s=norm(src); const out=[]; let buf=''; let i=0;
  const flush=()=>{let b=buf.replace(/\*/g,'').trim();buf='';if(b===''||b==='+')return;if(b==='-')b='-1';out.push(b);};
  while(i<s.length){
    if(s[i]==='('){
      flush();
      let d=0,j=i;
      for(;j<s.length;j++){if(s[j]==='(')d++;else if(s[j]===')'){d--;if(d===0)break;}}
      if(d!==0)throw new Error('括號不對稱');
      const grp=s.slice(i+1,j); i=j+1;
      let rep=1;
      if(s[i]==='^'){i++;let n='';while(/[0-9]/.test(s[i]))n+=s[i++];rep=+n||1;}
      for(let k=0;k<rep;k++)out.push(grp);
    } else { buf+=s[i++]; }
  }
  flush();
  return out.length?out:[norm(src)];
}

function gcd2(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;}
export function content(p){let g=0;for(const k in p.t)g=gcd2(g,p.t[k]);return g||1;}
export function monGCD(p){const ks=Object.keys(p.t);if(!ks.length)return{};let m=mono(ks[0]);
  for(let i=1;i<ks.length;i++){const n=mono(ks[i]);const r={};for(const v in m)if(n[v])r[v]=Math.min(m[v],n[v]);m=r;}
  return m;}

function cmpMono(m1,m2,vars){let d1=0,d2=0;for(const v in m1)d1+=m1[v];for(const v in m2)d2+=m2[v];
  if(d1!==d2)return d1-d2;
  for(const v of vars){const e1=m1[v]||0,e2=m2[v]||0;if(e1!==e2)return e1-e2;}
  return 0;}
function lead(p,vars){let bk=null,bm=null;for(const k in p.t){const m=mono(k);if(!bm||cmpMono(m,bm,vars)>0){bm=m;bk=k;}}return[bk,bm];}

export function divExact(a,b){
  if(b.isZero())return null;
  const vars=[...new Set([].concat(a.vars(),b.vars()))].sort();
  let r=a,q=new Poly({}),guard=0;
  const lb=lead(b,vars);
  while(!r.isZero()){
    if(guard++>400)return null;
    const lr=lead(r,vars);
    const dm={};
    for(const v in lb[1]){if((lr[1][v]||0)<lb[1][v])return null;}
    for(const v in lr[1])dm[v]=lr[1][v]-(lb[1][v]||0);
    const c=r.t[lr[0]]/b.t[lb[0]];
    if(!Number.isInteger(c))return null;
    const term=new Poly({[key(dm)]:c});
    q=q.add(term); r=r.sub(term.mul(b));
  }
  return q;
}

export function renderPoly(p){
  if(p.isZero())return'0';
  const vars=p.vars();
  const ks=Object.keys(p.t).sort((a,b)=>cmpMono(mono(b),mono(a),vars));
  let out='';
  ks.forEach((k,idx)=>{
    const c=p.t[k],m=mono(k),abs=Math.abs(c);let s='';
    if(k==='1')s=String(abs);
    else{ if(abs!==1)s+=abs; for(const v of Object.keys(m).sort())s+=v+(m[v]>1?'<sup>'+m[v]+'</sup>':''); }
    out += (idx===0) ? ((c<0?'−':'')+s) : ((c<0?' − ':' + ')+s);
  });
  return out;
}

export function renderPlain(p){
  return renderPoly(p).replace(/<sup>(\d+)<\/sup>/g,'^$1').replace(/−/g,'-');
}

export function renderTail(p){
  if(p.isZero())return '';
  const r=renderPoly(p);
  return r.startsWith('−') ? ' − '+r.slice(1) : ' + '+r;
}
