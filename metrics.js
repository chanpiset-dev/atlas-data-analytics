const actual=[10,40,100], sum=a=>a.reduce((s,v)=>s+v,0)
const fmt=x=>Number(x.toFixed(2)).toString()
const signed=x=>x>0?'+'+x:String(x)
function metrics(a){
 const forecast=[a,30,100], e=actual.map((v,i)=>v-forecast[i])
 const abs=e.map(Math.abs), sq=e.map(x=>x*x), rates=abs.map((x,i)=>100*x/actual[i])
 return {forecast,e,abs,sq,rates,error:e[0],me:sum(e)/3,mae:sum(abs)/3,rmse:Math.sqrt(sum(sq)/3),mape:sum(rates)/3,wape:100*sum(abs)/sum(actual)}
}
if(typeof module !== "undefined") module.exports=metrics
