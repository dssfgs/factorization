// telemetry.js — 作答資料收集與回傳（離線佇列 + 批次送出）
const CFG='fg.cfg.v1', QUE='fg.queue.v1';

export const cfg=Object.assign({url:'',student:'',klass:'',on:true},
  JSON.parse(localStorage.getItem(CFG)||'{}'));
export function saveCfg(){localStorage.setItem(CFG,JSON.stringify(cfg));}
export function configured(){return !!(cfg.url&&cfg.student);}

let queue=JSON.parse(localStorage.getItem(QUE)||'[]');
const persist=()=>localStorage.setItem(QUE,JSON.stringify(queue));
export function pending(){return queue.length;}

const device=(()=>{
  const w=Math.min(screen.width,screen.height);
  return (w<480?'手機':w<820?'平板':'桌機')+' '+screen.width+'x'+screen.height;
})();

function push(row){
  if(!cfg.on)return;
  row.ts=Date.now();row.student=cfg.student;row.klass=cfg.klass;row.device=device;
  queue.push(row);persist();
  if(queue.length>=8)flush();
}

export function logAttempt(o){push(Object.assign({type:'attempt'},o));}
export function logSession(o){push(Object.assign({type:'session'},o));flush();}

let sending=false;
export async function flush(){
  if(sending||!queue.length||!cfg.url)return {ok:false,skip:true};
  sending=true;
  const batch=queue.slice(0,60);
  try{
    // Content-Type 必須是 text/plain：Apps Script 不支援 CORS 預檢
    const res=await fetch(cfg.url,{method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({rows:batch})});
    const txt=await res.text();
    let j={};try{j=JSON.parse(txt);}catch(e){}
    if(j.ok){queue=queue.slice(batch.length);persist();sending=false;return {ok:true,n:batch.length};}
    sending=false;return {ok:false,error:j.error||txt.slice(0,120)};
  }catch(err){
    sending=false;return {ok:false,error:String(err.message||err)};
  }
}

export async function testConn(){
  if(!cfg.url)return {ok:false,error:'未填寫網址'};
  try{
    const res=await fetch(cfg.url,{method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({rows:[]})});
    const j=JSON.parse(await res.text());
    return j.ok?{ok:true}:{ok:false,error:j.error||'回應異常'};
  }catch(err){return {ok:false,error:String(err.message||err)};}
}

window.addEventListener('online',()=>flush());
setInterval(()=>{if(navigator.onLine)flush();},45000);
