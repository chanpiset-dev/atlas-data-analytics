const labels=['A','B','C'],sum=a=>a.reduce((s,v)=>s+v,0)
const fmt=x=>x===null?'定義不可':x!==0&&Math.abs(x)<.005?Number(x.toPrecision(3)).toString():Number(x.toFixed(2)).toString()
const signed=x=>x>0?'+'+fmt(x):fmt(x)
function metrics(y,f){
 if([y,f].some(a=>a.length!==3||a.some(x=>!Number.isInteger(x)||x<0||x>9999))) throw RangeError('0〜9999 の整数を3商品分入力')
 const e=y.map((v,i)=>v-f[i]),abs=e.map(Math.abs),sq=e.map(v=>v*v)
 const total=sum(y),rates=abs.map((v,i)=>y[i]?100*v/y[i]:null)
 const contributions=abs.map(v=>total?100*v/total:null)
 return {y,f,e,abs,sq,total,rates,contributions,error:e[0],me:sum(e)/3,mae:sum(abs)/3,
  rmse:Math.sqrt(sum(sq)/3),mape:rates.includes(null)?null:sum(rates)/3,wape:total?100*sum(abs)/total:null}
}
const examples={
 '相殺':[[10,40,100],[20,30,100]],'大外れ':[[10,40,100],[50,30,100]],
 '実績ゼロ':[[0,40,100],[20,30,100]],'全てゼロ実績':[[0,0,0],[10,0,0]],
 '完全予測':[[10,40,100],[10,40,100]],'同じ大きさの誤差':[[10,40,100],[20,30,90]],
 '小さい実績':[[1,40,100],[11,30,100]],'予測不足':[[10,40,100],[0,30,100]]
}
function display(m,id){
 const v=m[id]
 return v===null?'定義不可':(id==='me'||id==='error'?signed(v):fmt(v))+(id.endsWith('ape')?' %':' 個')
}
if(typeof module!=='undefined')module.exports={metrics,examples,display}
// Redistribute a total absolute error of 30 without changing actual sales.
function allocation(t){return [[40,40,40],[30+t,30+t,30-2*t]]}
examples['誤差を配分']=allocation(0)
examples['同じ実績']=[[40,40,40],[20,30,40]]
function shares(m,k){
 const map=k==='mape'
 return labels.map((label,i)=>({
  label,rate:m.rates[i],weight:map?1/3:m.total?m.y[i]/m.total:null,
  part:map?(m.mape===null?null:m.rates[i]/3):m.contributions[i]
 }))
}
function extent(m,k){
 if(k==='error')return Math.max(...m.y,...m.f)
 if(k.endsWith('ape'))return Math.max(...['mape','wape'].flatMap(key=>shares(m,key).map(r=>r.part??0)))
 return Math.max(...m.abs)
}
