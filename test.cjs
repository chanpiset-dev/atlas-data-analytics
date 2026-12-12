const assert = require('node:assert/strict')
const metrics = require('./metrics.js')
for (let a=0;a<=50;a++){
 const result=metrics(a)
 const d=Math.abs(a-10)
 const expected={
  error:10-a, me:(20-a)/3, mae:(d+10)/3,
  rmse:Math.hypot(d,10)/Math.sqrt(3),
  mape:(10*d+25)/3, wape:(10*d+25*4)/15
 }
 for(const [key,value] of Object.entries(expected))
  assert.ok(Math.abs(value-result[key])<1e-10, key+' at '+a)
 assert.ok(result.rmse>=result.mae && result.mae>=Math.abs(result.me))
}
console.log('51 settings × 6 outputs passed, including weighted percentage identity and norm bounds')

const fs=require('node:fs')
const vm=require('node:vm')
const source=['metrics.js','catalog.js','charts.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
const data=vm.runInNewContext(source+'\n;({concepts,relations,neighbors,pairs,plots,metrics})')
assert.equal(data.neighbors.size,6)
for(const c of data.concepts){
 assert.ok(data.neighbors.get(c.id).some(([n])=>n.id===data.pairs[c.id]))
 for(let a=0;a<=50;a++){
  const m=data.metrics(a)
  const [caption,svg]=data.plots[c.id](m,c.color)
  assert.ok(caption && svg.includes('<text'))
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|(?:width|height)="-/)
  if(c.id==='rmse'){
   const area=[...svg.matchAll(/width="([\d.]+)" height="([\d.]+)"/g)].reduce((s,[,w,h])=>s+w*h,0)
   assert.ok(Math.abs(area/12-m.rmse**2)<1e-9)
  }
  if(c.id.endsWith('ape')){
   const widths=[...svg.matchAll(/width="([\d.]+)" height="10"/g)]
   assert.ok(Math.abs(widths.reduce((s,[,w])=>s+Number(w),0)*400/315-m[c.id])<1e-9)
  }
 }
}
console.log('306 SVG outputs checked, area and contribution scales verified, all comparison targets linked')
