const $ = s => document.querySelector(s)
const colors = ['#66e8d3','#ffca80','#bea5ff']
// The x and y coordinates are percentages of the map.
const concepts = [
 ['error','予測誤差','実績 − 予測','予測は何個ずれた？','実績から予測を引く。プラスなら予測が少なく、マイナスなら多い。','方向 不足 過剰 過大 過小 差',0,20,39,'M4 24H36M10 30V9H16V30M24 14V34H30V14'],
 ['me','ME','平均誤差','全体に多め？ 少なめ？','符号を残して平均する。過大予測と過小予測は互いに打ち消し合う。','偏り 方向 バイアス 相殺',0,48,15,'M4 20H36M8 17V8H13V17M18 23V33H23V23M28 17V12H33V17'],
 ['mae','MAE','平均絶対誤差','平均で何個外れる？','ずれの向きを無視して、大きさを平均する。全商品を同じ重みで数える。','大きさ 個数 距離',1,49,48,'M5 6L20 33L35 6M5 33H35'],
 ['rmse','RMSE','二乗平均平方根誤差','大外れを重く見る？','ずれを二乗して平均し、平方根で個数に戻す。大きなずれほど二乗の影響が強い。','大きさ 外れ値 大きい ミス',1,81,31,'M4 6Q20 61 36 6M5 33H35'],
 ['mape','MAPE','平均絶対百分率誤差','商品ごとのずれは平均何％？','ずれの大きさを各商品の実績で割り、その割合を同じ重みで平均する。','割合 パーセント 小さい 比率 相対',2,28,77,'M8 33L32 7M15 11a4 4 0 1 1-8 0a4 4 0 1 1 8 0M33 29a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
 ['wape','WAPE','加重絶対百分率誤差','総販売数に対して何％ずれた？','ずれの大きさの合計を総実績で割る。全実績が正なら、商品別の誤差率を実績の比率で重み付けした平均になる。','割合 パーセント 数量 比率 相対 全体',2,73,74,'M6 32V24H11V32ZM17 32V16H22V32ZM28 32V7H33V32Z']
].map(([id,key,label,q,intro,tags,group,x,y,path])=>({id,key,label,q,intro,tags,color:colors[group],x,y,path}))
const edges=[[0,1],[0,2],[1,2],[2,3],[2,4],[2,5],[4,5]]
const sky=$('#sky'), list=$('#list'), search=$('#search'), range=$('input[type=range]')
const stars=$('canvas'), ctx=stars.getContext('2d')
new ResizeObserver(()=>{
 const w=stars.width=stars.clientWidth*2,h=stars.height=stars.clientHeight*2
 let seed=123
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<w*h/2100;i++){
  const x=random()*w,y=random()*h,r=random()**4*2+.45
  ctx.fillStyle='rgba(190,216,255,'+(random()*.65+.15)+')'
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
  if(i%53===0){ctx.fillRect(x-6,y,12,1);ctx.fillRect(x,y-6,1,12)}
 }
}).observe(stars)
sky.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="#597995" stroke-width=".22">'+
 '<g opacity=".34"><ellipse cx="49" cy="48" rx="46" ry="37" transform="rotate(-23 49 48)"/><circle cx="49" cy="48" r="32" stroke-dasharray=".5 1"/></g>'+
 edges.map(([a,b])=>{const p=concepts[a],q=concepts[b];return '<path d="M'+p.x+' '+p.y+' L'+q.x+' '+q.y+'"/>'}).join('')+'</svg>'+
 concepts.map(c=>`<a href="#${c.id}" class="node" style="left:${c.x}%;top:${c.y}%;--c:${c.color}" title="${c.q}"><span class="orb"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${'<path d="'+c.path+'"/>'}</svg></span><b>${c.key}</b><small>${c.label}</small></a>`).join('')
function mode(show){
 sky.hidden=show;list.hidden=!show
 $('#graph').setAttribute('aria-pressed',!show)
 $('#questions').setAttribute('aria-pressed',show)
 if(!show){search.value='';return}
 const term=search.value.normalize('NFKC').trim().toLowerCase()
 list.innerHTML=concepts.filter(c=>[c.key,c.label,c.q,c.intro,c.tags,c.id].join(' ').normalize('NFKC').toLowerCase().includes(term))
 .map(c=>`<a href="#${c.id}" style="--c:${c.color}"><b>${c.key}</b>${c.q}</a>`).join('')||'該当なし。「割合」「平均」などで検索できます。'
}
$('#graph').onclick=()=>mode(false)
$('#questions').onclick=()=>{search.value='';mode(true)}
search.oninput=()=>mode(true)
search.onkeydown=e=>{if(!e.isComposing && e.key==='Enter')list.querySelector('a')?.click()}
let current
function calculate(){
 const a=+range.value,m=metrics(a),{forecast,e,abs,sq,rates}=m
 const id=current.id, percent=id.endsWith('ape')
 $('output').textContent=a+' 個'
 $('tbody').innerHTML=e.map((v,i)=>`<tr><td>${'ABC'[i]}<td>${actual[i]}<td>${forecast[i]}<td>${signed(v)}<td><div class="track"><i style="margin-left:${50+Math.min(v,0)*1.25}%;width:${abs[i]*1.25}%;background:${v<0?'#ffaf87':'#66e8d3'}"></i></div></tr>`).join('')
 $('#value').textContent=(id==='error'||id==='me'?signed(+fmt(m[id])):fmt(m[id]))+(percent?' %':' 個')
 const rows={
 error:[a===10?'A はぴったり。予測を 20 個にしてみよう。':'A は '+abs[0]+' 個の'+(a>10?'過大':'過小')+'予測。予測を 10 個にすると誤差は 0。','同じ商品・同じ週で実績と予測を対応させる。A の誤差は実績 − 予測。','10 − '+a],
 me:[m.me===0?'平均は 0 個でも、A と B はそれぞれ 10 個外れている。':'A を 20 個にすると、B の +10 個と相殺する。','全商品の誤差の合計を商品数で割る。','('+e.map(v=>'('+signed(v)+')').join(' + ')+') ÷ 3'],
 mae:['符号を消すと、符号付きの平均が '+fmt(m.me)+' 個でも、ずれの大きさは平均 '+fmt(m.mae)+' 個。','絶対値は 0 からの距離。誤差の絶対値を合計し、商品数で割る。','('+abs.join(' + ')+') ÷ 3'],
 rmse:['ずれの大きさの平均（MAE）は '+fmt(m.mae)+' 個。A のずれは二乗の合計の '+fmt(100*sq[0]/sum(sq))+'% を占める。','√ は二乗すると中の数になる非負の値。誤差を二乗した値の平均に使う。','√(('+sq.join(' + ')+') ÷ 3)'],
 mape:['A は '+rates[0]+'%、B は 25%。A を 20 個にすると同じ 10 個のずれでも割合は 4 倍。','実績はすべて正とする。各商品の絶対誤差 ÷ 実績 × 100 を平均する。','('+rates.join('% + ')+'%) ÷ 3'],
 wape:['A は総実績の 1/15。商品別の誤差率の単純平均（MAPE）は '+fmt(m.mape)+'%。','実績は非負で合計が正。絶対誤差の合計 ÷ 実績の合計 × 100 で百分率を求める。','('+abs.join(' + ')+') ÷ (10 + 40 + 100) × 100']
 }
 const [note,rule,formula]=rows[id]
 $('#note').textContent=note;$('#rule').textContent=rule
 $('#formula').textContent=formula+(Number(fmt(m[id]))===m[id]?' = ':' ≈ ')+fmt(m[id])+(percent?'%':' 個')
}
function select(scroll){
 const i=Math.max(0,concepts.findIndex(c=>'#'+c.id===location.hash))
 current=concepts[i]
 const c=current
 $('#panel').style.setProperty('--c',c.color)
 $('#code').textContent='0'+(i+1)+'　/　'+c.key
 $('#title').textContent=c.q;$('#desc').textContent=c.intro
 $('#name').textContent=i===0?'A の誤差':c.label
 document.querySelectorAll('.node').forEach((n,j)=>i===j?n.setAttribute("aria-current","true"):n.removeAttribute("aria-current"))
 $('#links').innerHTML=edges.filter(pair=>pair.includes(i)).map(pair=>concepts[pair.find(j=>j!==i)]).map(d=>`<a href="#${d.id}"><b>→　${d.key}</b>${d.q}</a>`).join('')
 calculate()
 if(scroll){
  $('#title').focus({preventScroll:true})
  if(matchMedia('(max-width:980px)').matches || $('#title').getBoundingClientRect().top<0)
   $('#panel').scrollIntoView({block:'start'})
 }
}
range.oninput=calculate
$('#reset').onclick=()=>{range.value=20;calculate()}
$('#back').onclick=e=>{e.preventDefault();mode(false);window.scrollTo(0,0);$('#graph').focus({preventScroll:true})}
window.onhashchange=()=>select(true)
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash)select(true)})
mode(false);select(!!location.hash)
