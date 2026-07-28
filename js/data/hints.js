// data/hints.js — 三層提示文字（M1：策略 / 中間步驟 / 逼近答案）
import {renderPoly} from '../engine/poly.js';
export function buildHints(q){
  const L1 = q.steps[0] || '先觀察各項有沒有公因式';
  const L2 = q.steps[1] || '分組之後，找出兩組共有的括號';
  const shown = q.factors.slice(0,Math.max(1,q.factors.length-1))
                 .map(f=>'('+renderPoly(f)+')').join('');
  const L3 = '已經可以得到 '+shown+'，剩下最後一個括號自己完成';
  return [
    {level:1,label:'策略提示',text:L1},
    {level:2,label:'中間步驟',text:L2},
    {level:3,label:'逼近答案',text:L3}
  ];
}