import {generate,FAMILIES,FAMILY_NAME} from './generators/index.js';
import {judge} from './engine/verify.js';
import {buildHints} from './data/hints.js';

const $=id=>document.getElementById(id);
const S={fam:'P1-A',q:null,hints:[],used:0,correct:0,combo:0,hintTotal:0,wrongStreak:0,locked:false};

const sel=$('famSel');
FAMILIES.forEach(f=>{const o=document.createElement('option');o.value=f;
  o.textContent=f+'　'+FAMILY_NAME[f];sel.appendChild(o);});
sel.onchange=()=>{S.fam=sel.value;newQ();};

const KEYS=['7','8','9','(',')','^2','4','5','6','+','−','^3','1','2','3','x','y','a',
            '0','h','k','m','n','b'];
function buildKeypad(){
  const kp=$('keypad');kp.innerHTML='';
  KEYS.forEach(k=>{const b=document.createElement('div');b.className='key';
    b.textContent=k==='^2'?'x²':k==='^3'?'x³':k;
    b.onmousedown=e=>{e.preventDefault();type(k);};
    b.ontouchstart=e=>{e.preventDefault();type(k);};
    kp.appendChild(b);});
  const clr=document.createElement('div');clr.className='key wide';clr.textContent='清除';
  clr.onmousedown=e=>{e.preventDefault();$('answer').textContent='';};
  const del=document.createElement('div');del.className='key wide del';del.textContent='← 刪除';
  del.onmousedown=e=>{e.preventDefault();const a=$('answer');a.textContent=a.textContent.slice(0,-1);};
  kp.appendChild(clr);kp.appendChild(del);
}
function type(k){
  const a=$('answer');
  a.textContent += (k==='^2'?'^2':k==='^3'?'^3':k==='−'?'-':k);
  a.classList.remove('ok','partial','bad');
}

function newQ(){
  S.q=generate(S.fam,Math.floor(Math.random()*1e9));
  S.hints=buildHints(S.q);S.used=0;S.wrongStreak=0;S.locked=false;
  $('question').innerHTML=S.q.question;
  $('famTag').textContent=S.fam+'　'+FAMILY_NAME[S.fam];
  $('seedTag').textContent='seed '+S.q.seed;
  $('answer').textContent='';$('answer').className='answer';
  $('feedback').textContent='';$('feedback').className='feedback';
  $('hintBox').innerHTML='';
}

function showHint(auto){
  if(S.used>=3)return;
  const h=S.hints[S.used++];S.hintTotal++;$('stHint').textContent=S.hintTotal;
  const d=document.createElement('div');d.className='hint';
  d.innerHTML='<b>'+(auto?'自動提示・':'')+'第'+h.level+'層　'+h.label+'</b><br>'+h.text;
  $('hintBox').appendChild(d);
}

function check(){
  if(S.locked)return;
  const r=judge(S.q.expr,$('answer').textContent);
  const a=$('answer'),f=$('feedback');
  a.className='answer';f.className='feedback';
  if(r.status==='correct'){
    a.classList.add('ok');f.classList.add('ok');
    f.textContent='✓ '+r.message;
    S.correct++;S.combo++;S.locked=true;
    $('stCorrect').textContent=S.correct;$('stCombo').textContent=S.combo;
    setTimeout(newQ,1400);
  }else if(r.status==='partial'){
    a.classList.add('partial');f.classList.add('partial');
    f.textContent='◐ 部分正確（未完全分解）：'+r.message+'　可以直接在上面修改。';
  }else if(r.status==='error'){
    a.classList.add('bad');f.classList.add('bad');
    f.textContent='⚠ '+r.message;
  }else{
    a.classList.add('bad');f.classList.add('bad');
    f.textContent='✗ 錯誤類型：'+r.error+'。'+r.message;
    S.combo=Math.max(0,S.combo-1);$('stCombo').textContent=S.combo;
    S.wrongStreak++;
    if(S.wrongStreak===2&&S.used===0)showHint(true);
  }
}

$('btnCheck').onclick=check;
$('btnHint').onclick=()=>showHint(false);
$('btnNext').onclick=newQ;
document.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}});

buildKeypad();sel.value=S.fam;newQ();