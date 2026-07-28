import {generate,FAMILIES,FAMILY_NAME} from './generators/index.js';
import {warmup} from './generators/warmup.js';
import {buildParts} from './engine/steps.js';
import {ALL,ZONES} from './data/levels.js';
import * as ST from './state.js';

const $=id=>document.getElementById(id);
const rndf=()=>Math.random();
let L=null,parts=[],pi=0,q=null,wrong=0,usedHint=false,hurt=0;

function starHtml(n){let s='';for(let i=0;i<3;i++)s+='<span class="st'+(i<n?' on':'')+'">★</span>';return s;}

/* ---------- 地圖 ---------- */
function renderMap(){
  $('screen').className='screen map';
  delete $('screen').dataset.done;
  let h='<div class="maphead"><div class="mt">因式分解訓練場</div>'+
        '<div class="ms">總星數 '+ST.totalStars()+' / 42</div></div>';
  let idx=0;
  for(const z of ZONES){
    h+='<div class="zone"><div class="zname" style="--zc:'+z.color+'">'+z.name+'</div><div class="lvs">';
    for(const l of z.levels){
      const i=idx++, open=ST.unlocked(i,ALL), s=ST.star(l.id);
      h+='<button class="lv'+(open?'':' lock')+(l.exam?' exam':'')+'" data-i="'+i+'" '+
         (open?'':'disabled')+' style="--zc:'+z.color+'">'+
         '<div class="lid">'+l.id+'</div><div class="lname">'+l.name+'</div>'+
         '<div class="stars">'+(open?starHtml(s):'🔒')+'</div></button>';
    }
    h+='</div></div>';
  }
  $('screen').innerHTML=h;
  $('screen').querySelectorAll('.lv:not(.lock)').forEach(b=>b.onclick=()=>startLevel(+b.dataset.i));
}

/* ---------- 開關卡 ---------- */
function startLevel(i){
  L=ALL[i];wrong=0;usedHint=false;hurt=0;q=null;
  delete $('screen').dataset.done;
  if(L.warm){
    parts=[0,1,2].map(()=>({warm:true,...warmup(L.warm,Math.floor(Math.random()*1e9))}));
  }else{
    const fam=L.fam==='MIX'?FAMILIES[Math.floor(Math.random()*FAMILIES.length)]:L.fam;
    q=generate(fam,Math.floor(Math.random()*1e9));
    parts=buildParts(q,rndf);
  }
  pi=0;renderPart();
}

function renderPart(){
  const p=parts[pi];
  $('screen').className='screen play';
  delete $('screen').dataset.done;
  const total=parts.length;
  const bar=p.boss?'<div class="boss"><div class="bosslab">BOSS　'+(q&&q.family?q.family:'')+'　完整題目</div>'+
      '<div class="hp"><div class="hpin" style="width:'+Math.max(0,100-hurt*34)+'%"></div></div></div>':'';
  let h='<div class="topbar"><button id="back" class="back">← 地圖</button>'+
    '<span class="lvtag" style="--zc:'+L.color+'">'+L.id+'　'+L.name+'</span></div>'+
    bar+
    '<div class="progress">'+parts.map((_,i)=>'<span class="dot'+(i<pi?' done':i===pi?' now':'')+'"></span>').join('')+
    '<span class="pnum">'+(pi+1)+' / '+total+'</span></div>'+
    '<div class="card">'+
      (p.warm?'':'<div class="ptag">'+p.tag+'</div>')+
      '<div class="prompt">'+p.prompt+'</div>'+
      '<div class="body">'+p.body+'</div>'+
    '</div>'+
    '<div class="opts">'+p.options.map((o,i)=>
      '<button class="opt" data-i="'+i+'"><span class="ol">'+'ABCD'[i]+'</span><span class="ot">'+o.text+'</span></button>').join('')+
    '</div>'+
    '<div id="fb" class="fb"></div>'+
    '<div id="hb"></div>'+
    '<button id="hint" class="btn ghost">需要提示</button>';
  $('screen').innerHTML=h;
  $('back').onclick=renderMap;
  $('hint').onclick=showHint;
  $('screen').querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.i,b));
}

function showHint(){
  if(usedHint)return;usedHint=true;
  $('hb').innerHTML='<div class="hint"><b>提示</b><br>'+parts[pi].hint+'</div>';
  $('hint').style.display='none';
}

const WHY={sign:'注意括號內的<b>正負號</b>，乘開後中間項會相反。',
  coef:'<b>係數</b>算錯了，把兩個括號乘開檢查一次。',
  const:'<b>常數項</b>的符號不對。',
  incomplete:'這個答案<b>還沒有完全分解</b>，括號內還可以再分。'};

function pick(i,btn){
  const p=parts[pi],o=p.options[i];
  if($('screen').dataset.done)return;
  if(o.ok){
    $('screen').dataset.done='1';
    btn.classList.add('ok');
    $('fb').className='fb ok';$('fb').innerHTML='✓ 答對了！';
    if(p.boss)hurt=3;
    setTimeout(()=>{
      pi++;
      if(pi>=parts.length)finish();
      else renderPart();
    },900);
  }else{
    btn.classList.add('bad');btn.disabled=true;
    wrong++;if(p.boss)hurt=Math.min(2,hurt+1);
    $('fb').className='fb bad';
    $('fb').innerHTML='✗ 再想想。'+(o.why?WHY[o.why]||'':'把答案乘開對照原式。');
    if(wrong>=2&&!usedHint)showHint();
  }
}

function finish(){
  const s=(wrong===0&&!usedHint)?3:(wrong<=1)?2:1;
  ST.setStar(L.id,s);
  $('screen').className='screen done';
  $('screen').innerHTML='<div class="clear"><div class="ct">關卡完成</div>'+
    '<div class="cs">'+starHtml(s)+'</div>'+
    '<div class="cd">答錯 '+wrong+' 次'+(usedHint?'，用了提示':'')+'</div>'+
    (q?'<div class="ans">完整答案<br><b>'+q.question+' = '+q.answer.replace(/\^(\d)/g,'<sup>$1</sup>')+'</b></div>':'')+
    '<button id="again" class="btn ghost">再玩一次</button>'+
    '<button id="tomap" class="btn primary">回到地圖</button></div>';
  $('again').onclick=()=>startLevel(ALL.indexOf(L));
  $('tomap').onclick=renderMap;
}

const b=document.getElementById('boot');if(b)b.remove();
renderMap();
