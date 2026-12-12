const $ = s => document.querySelector(s)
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
 relations.map(([a,b])=>{
  const p=byId.get(a),q=byId.get(b)
  return `<path class="edge" d="M${p.x} ${p.y} L${q.x} ${q.y}"/>`
 }).join('')+'</svg>'+
 concepts.map(c=>`<a href="#${c.id}" class="node" style="left:${c.x}%;top:${c.y}%;--c:${c.color}" title="${c.q}"><span class="orb"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${'<path d="'+c.path+'"/>'}</svg></span><b>${c.key}</b><small>${c.label}</small></a>`).join('')
function mode(show){
 sky.hidden=show;list.hidden=!show
 $('#graph').setAttribute('aria-pressed',!show)
 $('#questions').setAttribute('aria-pressed',show)
 $('footer').hidden=show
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
 $('tbody').innerHTML=e.map((v,i)=>`<tr><td>${labels[i]}<td>${actual[i]}<td>${forecast[i]}<td>${signed(v)}</tr>`).join('')
 const display=k=>(k==='error'||k==='me'?signed(+fmt(m[k])):fmt(m[k]))+(k.endsWith('ape')?' %':' 個')
 $('#value').textContent=display(id)
 const other=byId.get(pairs[id])
 $('#compare').href='#'+other.id
 $('#compare').innerHTML=`<small>${other.key} と比較 ↗</small><br>${display(other.id)}`
 document.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',a===+b.dataset.a))
 draw(current,m)
 const rows={
 error:[a===10?'A はぴったり。予測を 20 個にしてみよう。':'A は '+abs[0]+' 個の'+(a>10?'過大':'過小')+'予測。予測を 10 個にすると誤差は 0。','同じ商品・同じ週で実績と予測を対応させる。A の誤差は実績 − 予測。','10 − '+a],
 me:[m.me===0?'平均は 0 個でも、A と B はそれぞれ 10 個外れている。':'A を 20 個にすると、B の +10 個と相殺する。','全商品の誤差の合計を商品数で割る。','('+e.map(v=>'('+signed(v)+')').join(' + ')+') ÷ 3'],
 mae:['符号付きの平均は '+fmt(m.me)+' 個。向きを消すと平均 '+fmt(m.mae)+' 個。','絶対値は 0 からの距離。誤差の絶対値を合計し、商品数で割る。','('+abs.join(' + ')+') ÷ 3'],
 rmse:['ずれの大きさの平均（MAE）は '+fmt(m.mae)+' 個。A の正方形は総面積の '+fmt(100*sq[0]/sum(sq))+'% を占める。','√ は二乗すると中の数になる非負の値。誤差を二乗した値の平均に使う。','√(('+sq.join(' + ')+') ÷ 3)'],
 mape:['A は '+rates[0]+'%、B は 25%。A を 20 個にすると同じ 10 個のずれでも割合は 4 倍。','実績はすべて正とする。各商品の絶対誤差 ÷ 実績 × 100 を平均する。','('+rates.join('% + ')+'%) ÷ 3'],
 wape:['A の重みは 1/3 から 1/15 に。商品を等しく扱う MAPE は '+fmt(m.mape)+'%。','実績は非負で合計が正。すべて正なら、商品別の絶対誤差率を販売数の比率で重み付けした平均に等しい。絶対誤差の合計 ÷ 実績の合計 × 100 で百分率を求める。','('+abs.join(' + ')+') ÷ (10 + 40 + 100) × 100']
 }
 const [note,rule,formula]=rows[id]
 $('#note').textContent=note;$('#rule').textContent=rule+(percent?' 図の寄与は丸める前に合計する。':'')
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
 sky.style.setProperty('--active',c.color)
 sky.querySelectorAll('.edge').forEach((path,j)=>path.classList.toggle('active',relations[j].slice(0,2).includes(c.id)))
 $('#links').innerHTML=neighbors.get(c.id).map(([d,reason])=>`<a href="#${d.id}"><span>${reason}</span><b style="color:${d.color}">${d.key} →</b></a>`).join('')
 calculate()
 if(scroll){
  if(document.activeElement!==document.body) $('#title').focus({preventScroll:true})
  if(matchMedia('(max-width:980px)').matches || $('#title').getBoundingClientRect().top<0)
   $('#panel').scrollIntoView({block:'start'})
 }
}
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{range.value=b.dataset.a;calculate()})
range.oninput=calculate
$('#back').onclick=e=>{e.preventDefault();mode(false);window.scrollTo(0,0);$('#graph').focus({preventScroll:true})}
window.onhashchange=()=>select(true)
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash)select(true)})
mode(false);select(!!location.hash)
