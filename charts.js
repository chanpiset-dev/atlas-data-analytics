// Every product keeps the same key in the chart, edit table and worked example.
function chart(id,m){
 const percent=id.endsWith('ape'), valid=m[id]!==null
 const caption={
 error:'販売数（個）　灰は実績、色は予測',
 me:'誤差（個）　左は過大、右は過小',
 mae:'絶対誤差（個）　破線は平均',
 rmse:'正方形の辺は絶対誤差（個）、面積はその二乗（個²）',
 mape:'商品別の絶対誤差率（%）　各商品を等しく扱う',
 wape:'総実績に対する各商品の寄与（ポイント）'
 }[id]
 const values={error:m.e,me:m.e,mae:m.abs,rmse:m.abs,mape:m.rates,wape:m.contributions}[id]
 const max=Math.max(1,...(id==='error'?[...m.y,...m.f]:values.map(v=>Math.abs(v??0))))
 const pct=v=>100*v/max
 const rows=labels.map((label,i)=>{
  const v=values[i],w=pct(Math.abs(v??0))
  let mark='',value=fmt(v)
  if(id==='error'){
   mark=`<i class="actual" style="width:${pct(m.y[i])}%"></i><i style="width:${pct(m.f[i])}%"></i>`
   value=m.y[i]+' − '+m.f[i]+' = '+signed(v)
  }else if(id==='me'){
   mark=`<i style="width:${w/2}%;margin-left:${v<0?50-w/2:50}%;background:${v<0?'#ffb194':'var(--c)'}"></i>`
   value=signed(v)
  }else if(id==='rmse'){
   mark=`<i style="width:${w}%;height:${w}%"></i>`;value=v+'² = '+m.sq[i]
  }else{
   mark=`<i style="width:${w}%"></i>`
   if(id==='mae')mark+=`<b style="left:${pct(m.mae)}%"></b>`
  }
  return `<button type="button" data-item="${i}" class="mark"><span>${label}</span><span class="meter">${mark}</span><span>${value}</span></button>`
 }).join('')
 const band=percent&&m.total&&m.y.every(Boolean)?`<div class="weights">${labels.map((l,i)=>`<span data-item="${i}" style="width:${id==='mape'?100/3:100*m.y[i]/m.total}%"></span>`).join('')}</div><small>重み（A・B・C 順）　${id==='mape'?'各 1/3':m.y.map(v=>v+'/'+m.total).join(' · ')}</small>`:''
 const scale=id==='rmse'?'最大の辺':id==='me'?'左右の端':'右端'
 const unit=percent?(id==='wape'?' pt':' %'):' 個'
 return `<figcaption>${caption}</figcaption><div class="plot ${id}">${rows}</div>${band}<small>${valid?scale+' '+(id==='me'?'±':'')+fmt(max)+unit+' · ':''}商品を選ぶと式と表が連動</small>`
}
function comparison(m){
 return [['個数（個）',['me','mae','rmse']],['割合（%）',['mape','wape']]].map(([unit,ids])=>{
  const max=Math.max(1,...ids.map(k=>Math.abs(m[k]??0)))
  return '<p>'+unit+'　<small>中央が 0、左右の端は ±'+fmt(max)+'</small></p>'+ids.map(k=>{
   const v=m[k],w=50*Math.abs(v??0)/max
   return `<a href="#${k}" class="comp"><b>${k.toUpperCase()}</b><span class="meter"><i style="margin-left:${v<0?50-w:50}%;width:${w}%;background:${byId.get(k).color}"></i></span><span>${display(m,k)}</span></a>`
  }).join('')
 }).join('')+'<small>商品別の誤差は入力表に表示。各図の目盛りはデータに応じて変わります。</small>'
}
