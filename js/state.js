// state.js — localStorage 進度與星級
const K='fg.progress.v1';
const def={stars:{},cleared:{},best:0,totalCorrect:0};
export const S=Object.assign({},def,JSON.parse(localStorage.getItem(K)||'{}'));
export function save(){localStorage.setItem(K,JSON.stringify(S));}
export function setStar(id,n){if((S.stars[id]||0)<n)S.stars[id]=n;S.cleared[id]=true;save();}
export function star(id){return S.stars[id]||0;}
export function cleared(id){return !!S.cleared[id];}
export function totalStars(){return Object.values(S.stars).reduce((a,b)=>a+b,0);}
export function unlocked(idx,ALL){
  if(idx===0)return true;
  if(ALL[idx].exam)return true;          // 混合考場永久開放，資優生可隨時挑戰
  return cleared(ALL[idx-1].id);
}
export function examBest(id){return (S.examBest&&S.examBest[id])||0;}
export function setExamBest(id,score){
  if(!S.examBest)S.examBest={};
  if(score>(S.examBest[id]||0)){S.examBest[id]=score;save();return true;}
  return false;
}
