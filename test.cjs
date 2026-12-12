const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const {metrics,examples}=require('./metrics.js')
const src=['metrics','catalog','charts','lesson'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {concepts,neighbors,chart,lesson,comparison,questions,definition,proof,shares,allocation,extent}=vm.runInNewContext(src+'\n;({concepts,neighbors,chart,lesson,comparison,questions,definition,proof,shares,allocation,extent})',{katex:require('katex')})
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
  assert.ok(neighbors.get(id).length)
  assert.ok(questions[id][1][questions[id][2]])
  const plot=chart(id,m),html=lesson(m,id)
  assert.doesNotMatch(plot+html,/NaN|Infinity|undefined|\bnull\b|width:-|katex-error/)
  assert.equal(html.includes('定義できません'),m[id]===null)
  assert.ok(html.includes('<math'))
  if(id.endsWith('ape')){
   const parts=shares(m,id)
   if(m[id]!==null)close(parts.reduce((s,r)=>s+r.part,0),m[id])
   if(!y.includes(0))parts.forEach(r=>close(r.part,r.weight*r.rate))
  }else{
   const max=Math.max(1,extent(m,id))
   const rows=plot.split('class="mark">').slice(1)
   assert.equal(rows.length,3)
   rows.forEach((r,i)=>{
    const widths=[...r.split('</button>')[0].matchAll(/width:([\d.]+)%/g)]
    if(id==='error'){
     close(+widths[0][1]*max/100,y[i]);close(+widths[1][1]*max/100,f[i])
    }else{
     close(+widths[0][1]*max/(id==='me'?50:100),Math.abs(d[i]))
     if(id==='rmse')close(+r.match(/height:([\d.]+)%/)[1],+widths[0][1])
    }
   })
  }
 }
}
for(const {id} of concepts){
 for(const s of [definition(id),proof(id)]){
  assert.ok(s.includes('katex-html'))
  assert.doesNotMatch(s,/katex-error|undefined|NaN/)
 }
}
for(const bad of [-1,1.5,NaN,10000])assert.throws(()=>metrics([bad,0,0],[0,0,0]))
assert.match(chart('rmse',metrics(...examples['完全予測']),null,40),/最大の辺 0 個/)
for(let t=0;t<=10;t++){
 const m=metrics(...allocation(t))
 close(m.mae,10);close(m.rmse,Math.sqrt(100+2*t*t))
}
console.log(cases.length+' cases, '+cases.length*6+' charts and worked examples, 11 allocation settings passed')
