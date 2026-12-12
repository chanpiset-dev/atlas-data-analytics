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
let current,selected=0,m
const example=$('#example'), message=$('#message')
example.innerHTML=Object.keys(examples).map(k=>'<option>'+k+'</option>').join('')+'<option disabled>編集中</option>'
$('tbody').innerHTML=labels.map((l,i)=>`<tr data-item="${i}"><td><button>${l}</button></td>${['実績','予測'].map((s,j)=>`<td><input type="number" aria-label="${l} の${s}" min="0" max="9999" step="1" required inputmode="numeric" data-col="${j}"></td>`).join('')}<td></td></tr>`).join('')
const fields=[...document.querySelectorAll('tbody input')]
function highlight(i){
 selected=i
 document.querySelectorAll('[data-item]').forEach(el=>{
  el.classList.toggle('lit',+el.dataset.item===i)
  if(el.matches('button'))el.setAttribute('aria-pressed',String(+el.dataset.item===i))
 })
 if(m){
  $('#formula').innerHTML=lesson(m,current.id,i)
  if(current.id==='error'){
   $('#name').textContent=labels[i]+' の誤差'
   $('#value').textContent=signed(m.e[i])+' 個'
   $('#note').textContent=labels[i]+' は '+(m.e[i]===0?'的中。':m.abs[i]+' 個の'+(m.e[i]>0?'予測不足。':'予測超過。'))
  }
 }
}
for(const event of ['pointermove','click','focusin'])$('#panel').addEventListener(event,e=>{
 if(event==='pointermove' && (e.pointerType!=='mouse'||document.activeElement?.matches('tbody input')||(!e.movementX&&!e.movementY)))return
 const item=e.target.closest('[data-item]')
 if(item&&+item.dataset.item!==selected && (!item.closest('math')||event==='click'))highlight(+item.dataset.item)
})
function loadData([y,f]){
 fields.forEach((el,i)=>el.value=(i%2?f:y)[Math.floor(i/2)])
 selected=0;calculate()
}
function calculate(){
 const invalid=fields.some(el=>!el.validity.valid)
 message.textContent=invalid?'0〜9999 の整数を全欄に入力してください。計算を一時停止中。':''
 $('#scale').disabled=range.disabled=invalid
 for(const id of ['chart','steps','formula','note','all','compare'])$('#'+id).hidden=invalid
 if(invalid){
  m=null;$('#value').textContent='—';$('output').textContent='—'
  document.querySelectorAll('tbody td:last-child').forEach(el=>el.textContent='—')
  return
 }
 const col=j=>fields.filter(el=>+el.dataset.col===j).map(el=>el.valueAsNumber)
 m=metrics(col(0),col(1))
 const k=current.id,other=byId.get(pairs[k])
 if(document.activeElement!==range || m.f[0]>+range.max)range.max=Math.min(9999,Math.max(50,Math.ceil(m.f[0]/50)*50,m.y[0]*2))
 range.value=m.f[0];$('output').textContent=m.f[0]+' 個'
 document.querySelectorAll('tbody td:last-child').forEach((el,i)=>el.textContent=signed(m.e[i]))
 $('#compare').href='#'+other.id
 $('#compare').innerHTML=`<small>${other.key} と比較 ↗</small><br>${display(m,other.id)}`
 $('#value').textContent=display(m,k)
 $('#chart').innerHTML=chart(k,m)
 $('#steps').innerHTML=working(m,k)
 $('#all').innerHTML=comparison(m)+[reason(m,'mape'),reason(m,'wape')].filter(Boolean).map(t=>'<p>'+t+'</p>').join('')
 $('#note').textContent=reason(m,k)||({
 me:Math.abs(sum(m.e))<sum(m.abs)?'正負のずれが一部または全て相殺。大きさの平均は '+display(m,'mae')+'。':'正負の相殺がなく、平均誤差の絶対値と MAE は同じ。',
 mae:m.abs.every(v=>v===m.abs[0])?'全商品のずれの大きさが同じで RMSE と一致。':'大きさに差があるため RMSE の方が大きい。',
 rmse:sum(m.sq)?'最大の正方形は総面積の '+fmt(100*Math.max(...m.sq)/sum(m.sq))+'%。':'全て的中。正方形の面積は全て 0。',
 mape:'実績が小さいほど、同じ個数のずれが大きな割合になる。',
 wape:m.y.includes(0)?'ゼロ実績の商品も絶対誤差を分子に含める。商品別の誤差率では計算できない。':'各商品の寄与は丸める前に合計。実績の多い商品ほど誤差率の重みが大きい。'
 })[k]||''
 highlight(selected)
}
fields.forEach(el=>el.oninput=()=>{selected=+el.closest('tr').dataset.item;example.value='編集中';calculate()})
range.oninput=()=>{fields[1].value=range.value;selected=0;example.value='編集中';calculate()}
example.onchange=()=>loadData(examples[example.value])
$('#scale').onclick=()=>{
 if(fields.some(el=>+el.value>999)){message.textContent='10倍すると入力上限の 9999 個を超えます。';return}
 fields.forEach(el=>el.value=10*el.value);example.value='編集中';calculate()
}
$('#reset').onclick=()=>{example.selectedIndex=0;loadData(examples['相殺'])}
function select(scroll){
 const i=Math.max(0,concepts.findIndex(c=>'#'+c.id===location.hash))
 current=concepts[i]
 teach(current.id)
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
$('#back').onclick=e=>{e.preventDefault();mode(false);window.scrollTo(0,0);$('#graph').focus({preventScroll:true})}
window.onhashchange=()=>select(true)
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash)select(true)})
fields.forEach((el,i)=>el.value=examples['相殺'][i%2][Math.floor(i/2)])
mode(false);select(!!location.hash)

document.querySelectorAll('.symbols button').forEach(b=>{
 b.onclick=b.onfocus=b.onpointerenter=()=>$('#hint').textContent=b.textContent+'　'+b.title
})
