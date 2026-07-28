// data/levels.js — 14 關地圖
export const ZONES=[
  {id:0,name:'熱身區',color:'#4a90d9',levels:[
    {id:'0-1',name:'提公因式',fam:'P1-D',warm:'hcf'},
    {id:'0-2',name:'平方差與完全平方',fam:'P2-A',warm:'diff'},
    {id:'0-3',name:'十字相乘',fam:'P2-D',warm:'cross'}]},
  {id:1,name:'兩步區',color:'#3aa66f',levels:[
    {id:'1-1',name:'十字相乘後提公因式',fam:'P1-D'},
    {id:'1-2',name:'常數平方減二項式平方',fam:'P2-A'},
    {id:'1-3',name:'平方差加線性項',fam:'P2-B'},
    {id:'1-4',name:'帶係數平方差',fam:'P2-C'}]},
  {id:2,name:'分組區',color:'#e0972a',levels:[
    {id:'2-1',name:'分組後平方差',fam:'P1-A'},
    {id:'2-2',name:'雙變數十字相乘',fam:'P1-E'},
    {id:'2-3',name:'十字相乘加線性項',fam:'P2-D'}]},
  {id:3,name:'高階區',color:'#c9503f',levels:[
    {id:'3-1',name:'含常數項提負號',fam:'P1-B'},
    {id:'3-2',name:'完全平方轉平方差',fam:'P1-C'},
    {id:'3-3',name:'三段串接',fam:'P1-F'}]},
  {id:4,name:'混合考場',color:'#6b4fb8',levels:[
    {id:'4-1',name:'隨機混合 10 種題型',fam:'MIX',exam:true}]}
];
export const ALL=ZONES.flatMap(z=>z.levels.map(l=>Object.assign({zone:z.id,color:z.color},l)));
