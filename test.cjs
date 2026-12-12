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
