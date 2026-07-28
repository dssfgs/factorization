
import {Poly,parse,renderPoly,splitFactors} from '../js/engine/poly.js';
import {judge,findFactorable} from '../js/engine/verify.js';
import {generate,FAMILIES} from '../js/generators/index.js';

let pass=0,fail=0;
const T=(name,cond,extra='')=>{ if(cond){pass++;} else {fail++;console.log('FAIL:',name,extra);} };

// 1) 生成器：每家族 100 題，答案必須判為完全正確
for(const fam of FAMILIES){
  let ok=0;
  for(let s=1;s<=100;s++){
    const q=generate(fam,s*7919+fam.length);
    const res=judge(q.expr,q.answer);
    if(res.status==='correct')ok++;
    else if(ok<1&&s<4)console.log('  ',fam,'seed',s,res.status,res.message,'|',q.question,'=',q.answer);
  }
  T(fam+' 100題全判正確', ok===100, ok+'/100');
}

// 2) 等價寫法：順序調換
const A=parse('2a^3+a^2b-8ab^2-4b^3');
T('順序A', judge(A,'(2a+b)(a+2b)(a-2b)').status==='correct');
T('順序B', judge(A,'(a-2b)(2a+b)(a+2b)').status==='correct');
T('省略乘號+全形', judge(A,'（2a+b）(a+2b)(a−2b)').status==='correct');
T('部分正確', judge(A,'(2a+b)(a^2-4b^2)').status==='partial');

// 3) 常數因子
const C=parse('8m^2-2');
const rc=judge(C,'2(2m+1)(2m-1)');
T('標準常數提出', rc.status==='correct', rc.message);
const rc2=judge(C,'(4m+2)(2m-1)');
T('未提常數因子→部分正確', rc2.status==='partial', rc2.status+' '+rc2.message);

// 4) 錯誤分類
const B=parse('x^2+2x-y^2+2y');
T('符號錯', judge(B,'-(x+y)(x-y+2)').error==='符號錯', JSON.stringify(judge(B,'-(x+y)(x-y+2)')));
T('係數/展開錯', judge(B,'(x+y)(x-y+3)').status==='wrong');
T('未分解直接抄原式', judge(B,'x^2+2x-y^2+2y').status==='partial', JSON.stringify(judge(B,'x^2+2x-y^2+2y')));

// 5) DSE 原題
const cases=[
 ['x^3-x^2y+3x^2-x+y-3','(x-y+3)(x+1)(x-1)'],
 ['(5c+d)^2-4c^2+4c-1','(7c+d-1)(3c+d+1)'],
 ['2x^4-5x^3-3x^2','x^2(x-3)(2x+1)'],
 ['4x+2y+8x^2-14xy-9y^2','(2x+y)(2+4x-9y)'],
 ['8m^2n-10mn-3n+16m^2-1','(4m+1)(2mn-3n+4m-1)'],
 ['25-(3x+2y)^2','(5-3x-2y)(5+3x+2y)'],
 ['4h^2-10h-k^2-5k','(2h+k)(2h-k-5)'],
 ['2m^2-5mn+2n^2+2m-n','(2m-n)(m-2n+1)'],
];
for(const [q,a] of cases){
  const r=judge(parse(q),a);
  T('DSE '+q, r.status==='correct', r.status+' '+r.message);
}

// 6) 輸入容錯與錯誤訊息
T('空白輸入報錯', judge(A,'').status==='error');
T('括號不對稱報錯', judge(A,'(2a+b)(a+2b').status==='error');
T('x² 上標接受', judge(parse('x^2-1'),'(x+1)(x-1)').status==='correct');
T('²符號接受', judge(parse('x^2-1'),'(x+1)(x−1)').status==='correct');

console.log('\n=== M1 引擎測試：'+pass+' passed, '+fail+' failed ===');
