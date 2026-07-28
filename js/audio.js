// audio.js — 8-bit 音效，全部用 Web Audio 即時合成（零音檔、零下載）
const K='fg.sound.v1';
let ctx=null, on=JSON.parse(localStorage.getItem(K)||'true');

export const isOn=()=>on;
export function toggle(){on=!on;localStorage.setItem(K,JSON.stringify(on));if(on)beep(880,.06,'square',.25);return on;}

// 手機瀏覽器規定：AudioContext 必須由使用者手勢啟動
function ac(){
  if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();}
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
}
export function unlock(){ac();}

function beep(freq,dur,type,vol,at){
  if(!on)return;const c=ac();if(!c)return;
  const t=c.currentTime+(at||0);
  const o=c.createOscillator(),g=c.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(freq,t);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol||.2,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02);
}
function slide(f1,f2,dur,type,vol){
  if(!on)return;const c=ac();if(!c)return;
  const t=c.currentTime;
  const o=c.createOscillator(),g=c.createGain();
  o.type=type||'sawtooth';
  o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol||.18,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02);
}
function noise(dur,vol){
  if(!on)return;const c=ac();if(!c)return;
  const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const src=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();
  f.type='lowpass';f.frequency.value=1400;
  g.gain.value=vol||.2;src.buffer=b;src.connect(f);f.connect(g);g.connect(c.destination);src.start();
}

export const sfx={
  tap:  ()=>beep(520,.04,'square',.12),
  right:()=>{[660,880,1320].forEach((f,i)=>beep(f,.10,'square',.20,i*.075));},
  wrong:()=>{slide(300,120,.22,'sawtooth',.16);noise(.10,.10);},
  hint: ()=>{beep(700,.07,'triangle',.16);beep(1050,.09,'triangle',.14,.08);},
  hit:  ()=>{noise(.14,.24);slide(220,90,.16,'square',.14);},
  clear:()=>{[523,659,784,1047,1319].forEach((f,i)=>beep(f,.14,'square',.20,i*.095));},
  star: (i)=>beep([880,1100,1320][i]||1320,.13,'triangle',.22),
  unlock:()=>{[440,554,659,880].forEach((f,k)=>beep(f,.11,'square',.18,k*.07));},
  fail: ()=>{[392,330,262].forEach((f,i)=>beep(f,.18,'triangle',.18,i*.13));}
};
document.addEventListener('touchstart',unlock,{once:true,passive:true});
document.addEventListener('click',unlock,{once:true});
