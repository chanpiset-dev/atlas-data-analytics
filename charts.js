// Fixed domains for A's forecast in [0, 50]. ViewBox units are shared by all panels.
const ink='#e6efff', muted='#b1c4df', grid='#344962'
const txt=(x,y,s,anchor='start',fill=ink)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}">${s}</text>`
const line=(x,y,X,Y,color=grid,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-dasharray="${dash}"/>`
const bar=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const labels=['A','B','C']
function axis(start,width,lo,hi,ticks){
 const pos=v=>start+width*(v-lo)/(hi-lo)
 return ticks.map(v=>line(pos(v),6,pos(v),96,v===0?muted:grid)+txt(pos(v),113,v,'middle',muted)).join('')
}
function distancePlot(m,c){
 const x=v=>32+v*5
 const f=x(m.forecast[0]), a=x(actual[0])
 return ['商品 A の販売数（個）',axis(32,250,0,50,[0,10,20,30,40,50])+
 bar(32,15,a-32,11,muted)+bar(32,73,f-32,11,c)+
 txt(344,26,'実績 10','end')+txt(344,84,'予測 '+m.forecast[0],'end')+
 line(a,27,a,61,muted,'3 2')+line(f,43,f,72,c,'3 2')+
 line(a,51,f,51,c)+txt(344,55,'差 '+signed(m.error),'end',c)]
}
function meanPlot(m,c,absolute){
 const v=absolute?m.abs:m.e, mean=absolute?m.mae:m.me
 const lo=absolute?0:-40, hi=absolute?40:20
 const x=n=>34+244*(n-lo)/(hi-lo)
 let svg=axis(34,244,lo,hi,absolute?[0,10,20,30,40]:[-40,-20,0,20])
 v.forEach((n,i)=>{
  const y=14+i*30
  svg+=txt(5,y+11,labels[i])+bar(Math.min(x(n),x(0)),y,Math.abs(x(n)-x(0)),12,n<0?'#ffac91':c)+txt(340,y+11,absolute?n:signed(n),'end')
 })
 return [(absolute?'絶対誤差':'符号付き誤差')+'（個） · 破線は平均',svg+line(x(mean),3,x(mean),96,'white','4 3')]
}
function squarePlot(m,c){
 const svg=m.abs.map((v,i)=>{
  const side=2*v,x=58+i*116
  return line(x-44,85,x+44,85)+bar(x-side/2,85-side,side,side,c)+txt(x,108,labels[i]+'  '+v+'² = '+m.sq[i],'middle')
 }).join('')
 return ['辺の長さは絶対誤差（個） · 面積は二乗誤差（個²）',svg]
}
function weightPlot(m,c,weighted){
 const weights=actual.map(n=>weighted?n/sum(actual):1/3)
 let left=6,svg=''
 weights.forEach((w,i)=>{
  const width=336*w, tone=[c,'#8cbaff','#62d5c3'][i]
  svg+=bar(left,3,width,21,tone)+txt(left+width/2,19,labels[i],'middle','#071224')
  left+=width
  const y=45+i*30
  svg+=txt(6,y,labels[i])+txt(83,y,m.rates[i]+'%','end')+
   txt(98,y,'× '+(weighted?actual[i]+'/150':'1/3'), 'start',muted)+
   bar(181,y-10,105*m.rates[i]*w/(400/3),10,tone)+txt(343,y,fmt(m.rates[i]*w),'end')
 })
 return ['帯の幅は重み · 誤差率 × 重み → 寄与（ポイント）',svg]
}
const plots={error:distancePlot,me:meanPlot,mae:(m,c)=>meanPlot(m,c,true),rmse:squarePlot,
 mape:weightPlot,wape:(m,c)=>weightPlot(m,c,true)}
function draw(c,m){
 const [caption,svg]=plots[c.id](m,c.color)
 const weighted=c.id==='wape'
 const rounded=m.rates.reduce((total,r,i)=>total+Number(fmt(r*(weighted?actual[i]/150:1/3))),0)
 const rounding=c.id.endsWith('ape') && fmt(rounded)!==fmt(m[c.id])
 const extra=rounding?'<aside>各行を丸めているため、表示の合計に端数の差があります。</aside>':'' 
 $('#chart').innerHTML=`<figcaption>${caption}</figcaption><svg viewBox="0 0 350 120" role="img" aria-label="${caption}。実績と予測は下の表を参照">${svg}</svg>${extra}`
}
