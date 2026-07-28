import {generate,FAMILIES,FAMILY_NAME} from './generators/index.js';
import {warmup} from './generators/warmup.js';
import {buildParts,buildExam} from './engine/steps.js';
import {ALL,ZONES} from './data/levels.js';
import * as ST from './state.js';
import * as TL from './telemetry.js';
const BUILD='v8.1';
import {sfx,isOn as sndOn,toggle as sndToggle,unlock as sndUnlock} from './audio.js';

const $=id=>document.getElementById(id);
const rndf=()=>Math.random();
let L=null,parts=[],pi=0,q=null,wrong=0,usedHint=false,hurt=0;
let tPart=0,tLevel=0,partWrong=0,examScore=0,examQs=[];
let examTimer=null,examEnd=0,examTimeout=false;
const EXAM_SEC=300;
function clearExamTimer(){if(examTimer){clearInterval(examTimer);examTimer=null;}}
function startExamTimer(){
  clearExamTimer();examEnd=Date.now()+EXAM_SEC*1000;examTimeout=false;
  examTimer=setInterval(()=>{
    const left=Math.max(0,Math.round((examEnd-Date.now())/1000));
    const el=$('clock');
    if(el){
      el.textContent=String(Math.floor(left/60))+':'+String(left%60).padStart(2,'0');
      el.className='clock'+(left<=30?' danger':left<=60?' warn2':'');
      const bar=$('clockbar');
      if(bar)bar.style.width=(left/EXAM_SEC*100)+'%';
    }
    if(left<=0){clearExamTimer();examTimeout=true;finishExam();}
  },250);
}
const stripTag=t=>String(t).replace(/<[^>]+>/g,'');

function starHtml(n){let s='';for(let i=0;i<3;i++)s+='<span class="st'+(i<n?' on':'')+'">★</span>';return s;}

/* ---------- 地圖 ---------- */
function renderMap(){
  clearExamTimer();
  $('screen').className='screen map';
  delete $('screen').dataset.done;
  const pend=TL.pending();
  let h='<div class="maphead"><div class="mt">因式分解訓練場</div>'+
        '<div class="ms">總星數 '+ST.totalStars()+' / 42'+
        (TL.configured()?'　·　'+TL.cfg.student:'')+'　·　'+BUILD+'</div>'+
        '<button id="sndbtn" class="cfgbtn snd">'+(sndOn()?'♪':'♪̸')+'</button>'+
        '<button id="cfgbtn" class="cfgbtn">設定</button>'+
        (pend?'<div class="pend">尚有 '+pend+' 筆紀錄未上傳，連線後會自動送出</div>':'')+
        '</div>'+
        (TL.configured()?'':'<div class="warn">目前是試玩模式，進度不會回傳給老師。'+
          '<b id="cfglink">填入學生代號</b></div>');
  const ei=ALL.findIndex(l=>l.exam);
  if(ei>=0)h+='<button id="jumpexam" class="examjump">'+
    '<span class="ejt">⚡ 直接挑戰混合考場</span>'+
    '<span class="ejs">限時 5 分鐘 · 5 題全對才得星　·　'+
    (ST.examBest(ALL[ei].id)?'個人最佳 '+ST.examBest(ALL[ei].id)+' / 5':'尚未挑戰')+'</span></button>';
  let idx=0;
  for(const z of ZONES){
    h+='<div class="zone"><div class="zname" style="--zc:'+z.color+'">'+z.name+'</div><div class="lvs">';
    for(const l of z.levels){
      const i=idx++, open=ST.unlocked(i,ALL), s=ST.star(l.id);
      const best=l.exam?ST.examBest(l.id):0;
      h+='<button class="lv'+(open?'':' lock')+(l.exam?' exam':'')+'" data-i="'+i+'" '+
         (open?'':'disabled')+' style="--zc:'+z.color+'">'+
         '<div class="lid">'+l.id+(l.exam?'　<span class="anytime">隨時可挑戰</span>':'')+'</div>'+
         '<div class="lname">'+l.name+(l.exam?'　限時 5 分鐘 · 5 題全對才得星':'')+'</div>'+
         '<div class="stars">'+(open?starHtml(s):'🔒')+
         (l.exam?'<span class="best">'+(best?'最佳 '+best+' / 5':'未挑戰')+'</span>':'')+
         '</div></button>';
    }
    h+='</div></div>';
  }
  $('screen').innerHTML=h;
  $('screen').querySelectorAll('.lv:not(.lock)').forEach(b=>b.onclick=()=>startLevel(+b.dataset.i));
  const je=$('jumpexam');if(je)je.onclick=()=>{sfx.tap();startLevel(ei);};
  const cb=$('cfgbtn');if(cb)cb.onclick=renderCfg;
  const sb=$('sndbtn');if(sb)sb.onclick=()=>{sndToggle();sb.textContent=sndOn()?'♪':'♪̸';};
  const cl=$('cfglink');if(cl)cl.onclick=renderWelcome;
  if(pend)TL.flush().then(r=>{if(r&&r.ok)renderMap();});
}

/* ---------- 開關卡 ---------- */
function startLevel(i){
  L=ALL[i];wrong=0;usedHint=false;hurt=0;q=null;examQs=[];examScore=0;
  clearExamTimer();examTimeout=false;
  delete $('screen').dataset.done;
  if(L.exam){
    examScore=0;
    parts=[];
    const pool=FAMILIES.slice();
    for(let n=0;n<5;n++){
      const fam=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
      const qq=generate(fam,Math.floor(Math.random()*1e9));
      examQs.push(qq);
      parts.push(buildExam(qq,rndf,n+1,5));
    }
    q=examQs[0];
  }else if(L.warm){
    parts=[0,1,2].map(()=>({warm:true,...warmup(L.warm,Math.floor(Math.random()*1e9))}));
  }else{
    const fam=L.fam==='MIX'?FAMILIES[Math.floor(Math.random()*FAMILIES.length)]:L.fam;
    q=generate(fam,Math.floor(Math.random()*1e9));
    parts=buildParts(q,rndf);
  }
  pi=0;tLevel=Date.now();renderPart();
  if(L.exam)startExamTimer();
}

function renderPart(){
  const p=parts[pi];
  $('screen').className='screen play';
  delete $('screen').dataset.done;
  const total=parts.length;
  const clock=p.exam?'<div class="clockwrap"><div class="clockbg">'+
      '<div id="clockbar" class="clockbar"></div></div>'+
      '<div id="clock" class="clock">5:00</div>'+
      '<div class="climit">限時 5 分鐘完成 5 題　·　答對 5 題才得星</div></div>':'';
  const bar=p.boss?'<div class="boss"><div class="bosslab">BOSS　'+(q&&q.family?q.family:'')+'　完整題目</div>'+
      '<div class="hp"><div class="hpin" style="width:'+Math.max(0,100-hurt*34)+'%"></div></div></div>':'';
  let h='<div class="topbar"><button id="back" class="back">← 地圖</button>'+
    '<span class="lvtag" style="--zc:'+L.color+'">'+L.id+'　'+L.name+'</span></div>'+
    clock+bar+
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
    (p.exam?'':'<button id="hint" class="btn ghost">需要提示</button>');
  $('screen').innerHTML=h;
  tPart=Date.now();partWrong=0;
  $('back').onclick=()=>{clearExamTimer();renderMap();};
  if($('hint'))$('hint').onclick=showHint;
  $('screen').querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.i,b));
}

function showHint(){
  if(usedHint)return;usedHint=true;
  sfx.hint();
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
    logPick(p,o,true);
    sfx.right();
    btn.classList.add('ok');
    burst(btn);
    $('fb').className='fb ok';$('fb').innerHTML='✓ 答對了！';
    if(p.boss)hurt=3;
    if(p.exam)examScore++;
    setTimeout(()=>{
      pi++;
      if(pi>=parts.length)finish();
      else {if(L.exam)q=examQs[pi];renderPart();}
    },900);
  }else{
    logPick(p,o,false);
    if(p.boss)sfx.hit();else sfx.wrong();
    btn.classList.add('bad');btn.disabled=true;
    const sc=$('screen');sc.classList.add('shake');setTimeout(()=>sc.classList.remove('shake'),320);
    wrong++;partWrong++;if(p.boss)hurt=Math.min(2,hurt+1);
    $('fb').className='fb bad';
    $('fb').innerHTML='✗ 再想想。'+(o.why?WHY[o.why]||'':'把答案乘開對照原式。');
    if(p.exam){
      $('screen').dataset.done='1';
      const ok=p.options.find(x=>x.ok);
      $('fb').innerHTML='✗ 正確答案是 '+ok.text+'。'+(o.why?WHY[o.why]||'':'');
      $('screen').querySelectorAll('.opt').forEach(b=>{
        if(p.options[+b.dataset.i].ok)b.classList.add('ok');});
      setTimeout(()=>{pi++;if(pi>=parts.length)finish();else{q=examQs[pi];renderPart();}},1900);
      return;
    }
    if(wrong>=2&&!usedHint)showHint();
  }
}

function burst(el){
  const r=el.getBoundingClientRect();
  for(let i=0;i<10;i++){
    const d=document.createElement('i');d.className='spark';
    d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';
    d.style.setProperty('--dx',(Math.random()*140-70)+'px');
    d.style.setProperty('--dy',(-Math.random()*90-25)+'px');
    document.body.appendChild(d);setTimeout(()=>d.remove(),700);
  }
}
function confetti(n){
  if(!n)return;
  const cols=['#f5852a','#1f9d55','#1c4787','#e0483f','#6b4fb8'];
  for(let i=0;i<n*16;i++){
    const d=document.createElement('i');d.className='conf';
    d.style.left=(Math.random()*100)+'vw';
    d.style.background=cols[i%cols.length];
    d.style.animationDelay=(Math.random()*.5)+'s';
    d.style.animationDuration=(1.6+Math.random()*1.1)+'s';
    document.body.appendChild(d);setTimeout(()=>d.remove(),3200);
  }
}
function finishExam(){
  clearExamTimer();
  const full=examScore>=5&&!examTimeout;
  const s=full?3:0;                       // 限時內全對才給星
  const used=Math.min(EXAM_SEC,Math.round((Date.now()-tLevel)/1000));
  const rec=ST.setExamBest(L.id,examScore);
  if(full)ST.setStar(L.id,s);
  TL.logSession({level:L.id,
    levelName:L.name+'（'+examScore+'/5'+(examTimeout?'・逾時':'')+'）',stars:s,
    wrong:5-examScore,hint:false,sec:used,first:rec});
  $('screen').className='screen done';
  if(full)sfx.clear();else sfx.fail();
  const mm=Math.floor(used/60),ss=String(used%60).padStart(2,'0');
  $('screen').innerHTML='<div class="clear"><div class="ct">'+
    (examTimeout?'時間到':'混合考場結算')+'</div>'+
    '<div class="score">'+examScore+' <small>/ 5</small></div>'+
    '<div class="cs" id="csrow">'+starHtml(0)+'</div>'+
    '<div class="cd">用時 '+mm+':'+ss+
      (examTimeout?'　·　尚有 '+(5-pi)+' 題未作答':'')+'</div>'+
    '<div class="verdict '+(full?'good':'bad')+'">'+
      (full?'★★★ 限時內 5 題全對，完美通關':
        examTimeout?'未能在 5 分鐘內完成，這次不計星':
        '答錯 '+(5-examScore)+' 題，必須 5 題全對才得星')+'</div>'+
    '<div class="cd">'+(rec?'★ 個人新紀錄！':'個人最佳 '+ST.examBest(L.id)+' / 5')+'</div>'+
    '<div class="ans">'+examQs.map((qq,i)=>
      '<div class="rw">'+(i<pi?'':'<span class="na">未答</span>')+qq.family+'　'+
      qq.question+' = <b>'+qq.answer.replace(/\^(\d)/g,'<sup>$1</sup>')+'</b></div>').join('')+'</div>'+
    '<button id="again" class="btn primary">再挑戰一次</button>'+
    '<button id="tomap" class="btn ghost">回到地圖</button>';
  const row=$('csrow');
  for(let i=0;i<s;i++)setTimeout(()=>{row.children[i].classList.add('on','pop');sfx.star(i);},420+i*380);
  confetti(s);
  $('again').onclick=()=>startLevel(ALL.indexOf(L));
  $('tomap').onclick=renderMap;
}

const ERRNAME={sign:'符號錯',coef:'係數錯',const:'常數項錯',incomplete:'未完全分解'};
function logPick(p,o,ok){
  TL.logAttempt({level:L.id,levelName:L.name,family:(q&&q.family)||('warm-'+L.warm),
    part:p.tag||(p.warm?'熱身':'—'),question:stripTag(p.body),
    chosen:stripTag(o.text),correct:stripTag(p.options.find(x=>x.ok).text),
    ok:ok,errType:ok?'':(ERRNAME[o.why]||'其他'),hint:usedHint,
    sec:Math.round((Date.now()-tPart)/1000)});
}

function finish(){
  if(L.exam)return finishExam();
  const s=(wrong===0&&!usedHint)?3:(wrong<=1)?2:1;
  const first=!ST.cleared(L.id);
  ST.setStar(L.id,s);
  TL.logSession({level:L.id,levelName:L.name,stars:s,wrong:wrong,hint:usedHint,
    sec:Math.round((Date.now()-tLevel)/1000),first:first});
  if(first)setTimeout(()=>sfx.unlock(),420+s*380+700);
  $('screen').className='screen done';
  sfx.clear();
  $('screen').innerHTML='<div class="clear"><div class="ct">關卡完成</div>'+
    '<div class="cs" id="csrow">'+starHtml(0)+'</div>'+
    '<div class="cd">答錯 '+wrong+' 次'+(usedHint?'，用了提示':'')+'</div>'+
    (q?'<div class="ans">完整答案<br><b>'+q.question+' = '+q.answer.replace(/\^(\d)/g,'<sup>$1</sup>')+'</b></div>':'')+
    '<button id="again" class="btn ghost">再玩一次</button>'+
    '<button id="tomap" class="btn primary">回到地圖</button></div>';
  const row=$('csrow');
  for(let i=0;i<s;i++)setTimeout(()=>{
    const el=row.children[i];el.classList.add('on','pop');sfx.star(i);
  },420+i*380);
  if(s<3)setTimeout(()=>sfx.fail(),420+s*380+200);
  confetti(s);
  $('again').onclick=()=>startLevel(ALL.indexOf(L));
  $('tomap').onclick=renderMap;
}

function renderWelcome(){
  $('screen').className='screen cfg';
  delete $('screen').dataset.done;
  $('screen').innerHTML=
    '<div class="hero"><div class="ht">因式分解訓練場</div>'+
    '<div class="hs">中三　因式分解闖關</div></div>'+
    '<div class="card"><div class="prompt">輸入你的學生代號就可以開始</div>'+
    '<input id="wStu" class="fi big" placeholder="3A01" autocapitalize="characters" '+
    'autocomplete="off" inputmode="text">'+
    '<div class="fh">老師會用這個代號查看你的進度。填錯的話，之後在設定裡可以改。</div></div>'+
    '<button id="wgo" class="btn primary">開始闖關</button>'+
    '<button id="wskip" class="btn ghost">先試玩，暫不記錄</button>';
  const go=()=>{
    const v=$('wStu').value.trim().toUpperCase();
    if(!v){$('wStu').focus();return;}
    TL.cfg.student=v;TL.cfg.klass=TL.guessClass(v);TL.saveCfg();renderMap();
  };
  $('wgo').onclick=()=>{sndUnlock();sfx.tap();go();};
  $('wStu').onkeydown=e=>{if(e.key==='Enter')go();};
  $('wskip').onclick=()=>{TL.cfg.on=false;TL.saveCfg();renderMap();};
  setTimeout(()=>$('wStu').focus(),200);
}

function renderCfg(){
  $('screen').className='screen cfg';
  delete $('screen').dataset.done;
  $('screen').innerHTML=
    '<div class="topbar"><button id="back" class="back">← 地圖</button>'+
    '<span class="lvtag" style="--zc:#12305c">設定</span></div>'+
    '<div class="card"><div class="prompt">學生資料</div>'+
    '<label class="fl">學生代號（老師指定，例如 3A01）</label>'+
    '<input id="fStu" class="fi" value="'+(TL.cfg.student||'')+'" autocapitalize="characters">'+
    '<label class="fl">班別（留空會自動從代號判斷）</label>'+
    '<input id="fCls" class="fi" value="'+(TL.cfg.klass||'')+'">'+
    '</div>'+
    '<div class="card"><div class="prompt">成績回傳</div>'+
    (TL.locked
      ? '<div class="fh">回傳網址已由老師設定好，你不需要填寫。</div>'
      : '<label class="fl">回傳網址（/exec 結尾）</label>'+
        '<input id="fUrl" class="fi" value="'+(TL.cfg.url||'')+'">')+
    '<label class="ck"><input type="checkbox" id="fOn"'+(TL.cfg.on?' checked':'')+'> 允許回傳作答紀錄</label>'+
    '<div id="cstat" class="cstat">待傳筆數 '+TL.pending()+'</div>'+
    '<button id="btest" class="btn ghost">測試連線</button>'+
    '<button id="bsend" class="btn ghost">立即上傳</button>'+
    '</div>'+
    '<button id="bsave" class="btn primary">儲存</button>';
  $('back').onclick=renderMap;
  const read=()=>{TL.cfg.student=$('fStu').value.trim().toUpperCase();
    TL.cfg.klass=$('fCls').value.trim()||TL.guessClass(TL.cfg.student);
    if($('fUrl'))TL.cfg.url=$('fUrl').value.trim();
    TL.cfg.on=$('fOn').checked;TL.saveCfg();};
  $('bsave').onclick=()=>{read();renderMap();};
  $('btest').onclick=async()=>{read();$('cstat').textContent='測試中…';
    const r=await TL.testConn();
    $('cstat').textContent=r.ok?'✓ 連線成功，老師會收到你的紀錄':'✗ 失敗：'+r.error;};
  $('bsend').onclick=async()=>{read();$('cstat').textContent='上傳中…';
    const r=await TL.flush();
    $('cstat').textContent=r.ok?('✓ 已上傳 '+r.n+' 筆'):(r.skip?'沒有待傳資料':'✗ '+r.error);};
}

const b=document.getElementById('boot');if(b)b.remove();
if(!TL.cfg.student&&TL.cfg.on!==false)renderWelcome();else renderMap();
