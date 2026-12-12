const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const {metrics,examples}=require('./metrics.js')
const src=['metrics','catalog','charts','lesson'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {concepts,neighbors,pairs,chart,lesson,comparison,teaching}=vm.runInNewContext(src+'\n;({concepts,neighbors,pairs,chart,lesson,comparison,teaching})')
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, x+' vs '+y)
const cases=Object.values(examples)
for(let a=0;a<=50;a++)cases.push([[10,40,100],[a,30,100]])
cases.push([[9999,1,9999],[0,9999,9999]],[[0,0,0],[0,0,0]],[[1,1,1],[0,2,0]])
for(let i=0;i<120;i++)cases.push([[i%7,i%11,i%5],[i%13,i%19,i%23]])
for(const [y,f] of cases){
 const m=metrics(y,f),d=y.map((n,i)=>n-f[i]),[a,b,c]=d,t=y[0]+y[1]+y[2]
 close(m.error,a);close(m.me,(a+b+c)/3)
 close(m.mae,(Math.abs(a)+Math.abs(b)+Math.abs(c))/3)
 close(m.rmse,Math.hypot(a,b,c)/Math.sqrt(3))
 close(m.rmse**2,m.me**2+d.reduce((s,v)=>s+(v-m.me)**2,0)/3)
 assert.ok(Math.abs(m.me)<=m.mae+1e-10&&m.mae<=m.rmse+1e-10)
 assert.equal(Math.abs(m.mae-m.rmse)<1e-10,d.every(v=>Math.abs(v)===Math.abs(a)))
 if(!t)assert.equal(m.wape,null)
 else close(m.wape,300*m.mae/t)
 if(y.includes(0))assert.equal(m.mape,null)
 else{
  const rates=y.map((n,i)=>100*Math.abs(1-f[i]/n))
  close(m.mape,(rates[0]+rates[1]+rates[2])/3)
  close(m.wape,rates.reduce((s,r,i)=>s+r*y[i]/t,0))
 }
 if(Math.max(...y,...f)<1000){
  const x=metrics(y.map(n=>10*n),f.map(n=>10*n))
  for(const k of ['me','mae','rmse'])close(x[k],10*m[k])
  for(const k of ['mape','wape'])m[k]===null?assert.equal(x[k],null):close(x[k],m[k])
 }
 assert.doesNotMatch(comparison(m),/Infinity|NaN|undefined/)
 for(const {id} of concepts){
  assert.ok(neighbors.get(id).some(([n])=>n.id===pairs[id]))
  assert.ok(teaching[id][4][teaching[id][5]])
  const plot=chart(id,m)
  assert.equal((plot.match(/class="mark"/g)||[]).length,3)
  for(let i=0;i<3;i++){
   const html=lesson(m,id,i)
   assert.doesNotMatch(plot+html,/NaN|Infinity|undefined|null|width:-/)
   assert.equal(html.includes('定義できません'),m[id]===null)
   assert.ok(html.includes('<math'))
  }
 }
}
for(const bad of [-1,1.5,NaN,10000])assert.throws(()=>metrics([bad,0,0],[0,0,0]))
console.log(cases.length+' cases, '+cases.length*6+' charts, '+cases.length*18+' worked examples passed')
for(const [y,f] of cases){
 const m=metrics(y,f)
 for(const {id} of concepts){
  const plot=chart(id,m)
  const rows=plot.split('class="mark">').slice(1).map(r=>r.split('</button>')[0])
  const v={me:m.e,mae:m.abs,rmse:m.abs,mape:m.rates,wape:m.contributions}[id]
  if(id==='error'){
   const max=Math.max(1,...y,...f)
   rows.forEach((r,i)=>{
    const widths=[...r.matchAll(/width:([\d.]+)%/g)]
    close(+widths[0][1]*max/100,y[i]);close(+widths[1][1]*max/100,f[i])
   })
  }else{
   const max=Math.max(1,...v.map(x=>Math.abs(x??0)))
   rows.forEach((r,i)=>{
    const width=Number(r.match(/width:([\d.]+)%/)[1])
    close(width*max/(id==='me'?50:100),Math.abs(v[i]??0))
    if(id==='rmse')close(+r.match(/height:([\d.]+)%/)[1],width)
   })
  }
 }
}
console.log('Product mark scales verified across all cases')
