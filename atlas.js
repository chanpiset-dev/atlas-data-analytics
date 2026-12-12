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
 relations.map(([a,b,,,kind])=>{
  const p=byId.get(a),q=byId.get(b)
  return `<path class="edge t${kinds.indexOf(kind)}" d="M${p.x} ${p.y} L${q.x} ${q.y}"/>`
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
search.onkeydown=e=>{if(!e.isComposing && e.key==='Enter'){e.preventDefault();list.querySelector('a')?.click()}}
let current,selected=0,m
const example=$('#example'), message=$('#message')
example.innerHTML=Object.keys(examples).map(k=>'<option>'+k+'</option>').join('')+'<option disabled>編集中</option>'
$('tbody').innerHTML=labels.map((l,i)=>`<tr data-item="${i}"><td><button>${l}</button></td>${['実績','予測'].map((s,j)=>`<td><input type="number" aria-label="${l} の${s}" min="0" max="9999" step="1" required inputmode="numeric" data-col="${j}"></td>`).join('')}<td></td></tr>`).join('')
const fields=[...document.querySelectorAll('tbody input')]
const panel=$('#panel'), world=$('#world'), narrow=matchMedia('(max-width:1020px)')
const spread=$('#spread input'), fixed=$('#axis')
const standard=()=>({error:100,me:40,mae:40,rmse:40})
let base=null, ceilings=standard(),tab='lab',savedTop=0,opener=null
const read=()=>metrics(...[0,1].map(j=>fields.filter(el=>+el.dataset.col===j).map(el=>el.valueAsNumber)))
function highlight(i){
 selected=i
 document.querySelectorAll('[data-item]').forEach(el=>{
  el.classList.toggle('lit',+el.dataset.item===i)
  if(el.matches('button'))el.setAttribute('aria-pressed',String(+el.dataset.item===i))
 })
 if(m&&current.id==='error'){
  $('#name').textContent=labels[i]+' の誤差'
  $('#value').textContent=signed(m.e[i])+' 個'
  $('#note').textContent=labels[i]+' は '+(m.e[i]===0?'的中。':m.abs[i]+' 個の'+(m.e[i]>0?'予測不足。':'予測超過。'))
 }
 if(m&&base&&current.id==='error')$('#delta').textContent='変更前 '+signed(base.e[i])+' 個 → '+signed(m.e[i])+' 個'
}
for(const event of ['pointermove','click','focusin'])panel.addEventListener(event,e=>{
 if(event==='pointermove' && (e.pointerType!=='mouse'||document.activeElement?.matches('tbody input')||(!e.movementX&&!e.movementY)))return
 const item=e.target.closest('[data-item]')
 if(item&&+item.dataset.item!==selected)highlight(+item.dataset.item)
})
function write([y,f]){
 fields.forEach((el,i)=>el.value=(i%2?f:y)[Math.floor(i/2)])
}
function updateChart(){
 if(!m)return
 const k=current.id,lock=fixed.value==='fixed'
 if(lock)ceilings[k]=Math.max(ceilings[k]||0,extent(m,k),base?extent(base,k):0)
 $('#chart').innerHTML=chart(k,m,lock?base:null,lock?ceilings[k]:0)
 $('#delta').textContent=base?'変更前 '+display(base,k)+' → '+display(m,k):''
 if(example.value==='誤差を配分'&&['rmse','mae'].includes(k))$('#delta').textContent='MAE '+display(m,'mae')+'　/　RMSE '+display(m,'rmse')
 highlight(selected)
}
function calculate(){
 const invalid=fields.some(el=>!el.validity.valid)
 const split=example.value==='誤差を配分'
 $('#move').hidden=split;$('#spread').hidden=!split
 $('#spread output').textContent=spread.value+' / 10'
 message.textContent=invalid?'全欄に 0〜9999 の整数を入力してください。計算を停止中です。':''
 $('#scale').disabled=range.disabled=invalid
 for(const id of ['chart','worked','note','all','delta'])$('#'+id).hidden=invalid||(id==='worked'&&tab!=='worked')
 if(invalid){
  m=null;$('#value').textContent='—';$('#move output').textContent='—'
  $('#edit').open=true
  document.querySelectorAll('#edit tbody td:last-child').forEach(el=>el.textContent='—')
  return
 }
 m=read()
 const k=current.id
 if(document.activeElement!==range || m.f[0]>+range.max)range.max=Math.min(9999,Math.max(50,Math.ceil(m.f[0]/50)*50,m.y[0]*2))
 range.value=m.f[0];$('#move output').textContent=m.f[0]+' 個'
 document.querySelectorAll('#edit tbody td:last-child').forEach((el,i)=>el.textContent=signed(m.e[i]))
 $('#value').textContent=display(m,k)
 $('#worked').innerHTML=tab==='worked'?lesson(m,k):''
 $('#all').innerHTML=comparison(m)+[reason(m,'mape'),reason(m,'wape')].filter(Boolean).map(t=>'<p>'+t+'</p>').join('')
 $('#note').textContent=reason(m,k)||({
 me:Math.abs(sum(m.e))<sum(m.abs)?'過不足が相殺。ずれの大きさは平均 '+display(m,'mae')+'。':'過不足の相殺はありません。',
 mae:m.abs.every(v=>v===m.abs[0])?'ずれの大きさが揃い、RMSE と一致。':'ずれの大きさに差があり、RMSE の方が大きくなります。',
 rmse:sum(m.sq)?'最大の正方形は総面積の '+fmt(100*Math.max(...m.sq)/sum(m.sq))+'%。':'全て的中。正方形の面積は全て 0。',
 mape:'実績が小さいほど同じ1個のずれが大きく効きます。',
 wape:m.y.includes(0)?'ゼロ実績の商品も分子に含みます。':'実績の多い商品ほど誤差率の重みが大きくなります。'
 })[k]||''
 updateChart()
}
function preset(name){
 example.value=name;selected=0;spread.value=0
 base=null;ceilings=standard()
 write(examples[name]);calculate()
 if(name==='誤差を配分'){base=m;ceilings.mae=ceilings.rmse=30;updateChart()}
}
fields.forEach(el=>{
 el.onfocus=()=>{if(m)base=m}
 el.oninput=()=>{selected=+el.closest('tr').dataset.item;example.value='編集中';calculate()}
})
range.onpointerdown=range.onkeydown=()=>{if(m)base=m}
range.oninput=()=>{fields[1].value=range.value;selected=0;example.value='編集中';calculate()}
spread.oninput=()=>{write(allocation(+spread.value));calculate()}
example.onchange=()=>preset(example.value)
fixed.onchange=updateChart
function transform(op){
 if(!m){$('#edit').open=true;return}
 const values=fields.map(el=>op==='ten'?10*el.value:+el.value+10)
 if(values.some(v=>v>9999)){message.textContent='変換後に上限の 9999 個を超えます。';return}
 base=m;ceilings={};fixed.value='fixed'
 fields.forEach((el,i)=>el.value=values[i]);example.value='編集中';calculate()
}
$('#scale').onclick=()=>transform('ten')
$('#reset').onclick=()=>{fixed.value='fixed';preset('相殺')}
function showTab(name){
 tab=name
 for(const b of document.querySelectorAll('[data-tab]')){
  b.setAttribute('aria-pressed',String(b.dataset.tab===name))
  $('#'+b.dataset.tab).hidden=b.dataset.tab!==name
 }
 $('#experiment').hidden=!['lab','worked'].includes(name)
 $('#scroll').scrollTop=0
 calculate()
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.tab||b.dataset.go)showTab(b.dataset.tab||b.dataset.go)
 const test=b.dataset.try
 if(test){
  showTab('lab');fixed.value='fixed'
  if(test==='ten'||test==='shift'){
   if(!m||m[current.id]===null||Math.max(...m.y,...m.f)>999){
    preset('相殺');transform(test);message.textContent='現在値では比較できないため初期例で実行しました。'
   }else transform(test)
  }else preset(test)
 }
})
function paint(c){
 sky.style.setProperty('--active',c?.color||'#8fdacc')
 sky.querySelectorAll('.edge').forEach((path,j)=>path.classList.toggle('active',!!c&&relations[j].slice(0,2).includes(c.id)))
}
sky.querySelectorAll('.node').forEach((n,i)=>{
 n.onmouseenter=n.onfocus=()=>paint(concepts[i])
 n.onmouseleave=n.onblur=()=>paint(current)
})
function layout(){world.inert=!!current&&narrow.matches}
narrow.onchange=layout
function route(){
 const c=byId.get(location.hash.slice(1))
 if(c&&!current){savedTop=world.scrollTop;opener=document.activeElement===document.body?sky.querySelector('[href="#'+c.id+'"]'):document.activeElement}
 current=c
 document.body.classList.toggle('open',!!c);panel.hidden=!c;layout()
 sky.querySelectorAll('.node').forEach((n,i)=>c===concepts[i]?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current'))
 paint(c)
 if(!c){
  world.scrollTop=savedTop
  if(opener?.isConnected)opener.focus({preventScroll:true});paint(null)
  return
 }
 panel.style.setProperty('--c',c.color)
 $('#title').innerHTML=c.key+'<small>'+c.label+'</small>'
 $('#question').textContent=c.q
 $('#desc').textContent=motives[c.id]
 $('#name').textContent=c.label
 $('#links').innerHTML='<small>関連する概念</small>'+neighbors.get(c.id).map(([d,text,type])=>`<a href="#${d.id}"><small>${type}</small><span>${text}</span><b style="--c:${d.color}">${d.key} →</b></a>`).join('')
 teach(c.id);showTab('lab');$('#close').focus({preventScroll:true})
}
function closePanel(){
 if(!current)return
 if(history.state?.atlas)history.back()
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}
$('#close').onclick=closePanel
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){e.preventDefault();closePanel()}})
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||!byId.has(a.hash.slice(1))||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(current)history.replaceState(history.state,'',a.hash)
 else history.pushState({atlas:true},'',a.hash)
 route()
})
if(byId.has(location.hash.slice(1))&&!history.state?.atlas){
 const hash=location.hash
 history.replaceState(null,'',location.pathname+location.search)
 history.pushState({atlas:true},'',hash)
}
window.onhashchange=route
write(examples['相殺']);mode(false);route()
for(const event of ['pointerover','focusin','click'])panel.addEventListener(event,e=>{
 const b=e.target.closest('.symbol')
 if(b){
  const space=panel.getBoundingClientRect().right-b.getBoundingClientRect().left
  b.style.setProperty('--offset',Math.min(0,space-162)+'px')
  if(event==='click')b.focus({preventScroll:true})
 }
})
