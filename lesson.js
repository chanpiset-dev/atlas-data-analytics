// TeX is authored locally. Dynamic expressions contain only validated numbers.
const tex=String.raw
function typeset(source,displayMode=false){
 return katex.renderToString(source,{displayMode,throwOnError:true,trust:false,strict:'error'})
}
const eq=s=>'<div class="eq">'+typeset(s,true)+'</div>'
const symbolNames={n:'商品の総数',i:'商品の番号',y_i:'実績','\\hat y_i':'予測',e_i:'実績から予測を引いた差','|e_i|':'絶対誤差','\\sum':'全商品についての和','\\sum_{i=1}^n':'1番目から最後の商品までの和'}
const prose=s=>'<p>'+s.replace(/@([^@]+)@/g,(_,v)=>symbolNames[v]?
 '<button class="symbol" type="button" aria-label="'+symbolNames[v]+'" data-gloss="'+symbolNames[v]+'">'+typeset(v)+'</button>':typeset(v))+'</p>'
const title=s=>'<h3>'+s+'</h3>'
const sub=s=>'<h4>'+s+'</h4>'
const act=(id,s)=>'<button class="action" data-try="'+id+'">'+s+' →</button>'
const motives={
 error:'売れた数より多く用意したのか、足りなかったのか。差の向きまで残す。',
 me:'多めと少なめの予測が混在するとき、全体がどちらに偏るかを調べる。',
 mae:'平均誤差がゼロでも、商品ごとには外れている。向きを消して大きさを測る。',
 rmse:'合計で同じ30個のずれでも、1商品に集中するほど重く評価したい。',
 mape:'10個のずれは、実績10個と100個の商品でどれほど違うか。',
 wape:'全商品で外れた個数は、総販売数の何％に相当するか。'
}
function reason(m,k){
 if(k==='mape'&&m.rates.includes(null))return labels.filter((_,i)=>!m.y[i]).join('・')+' の実績が 0 のため、商品別の誤差率も MAPE も定義できません。'
 if(k==='wape'&&!m.total)return '総実績が 0 のため、WAPE は定義できません。'
 return ''
}
const formulas={
 error:tex`e_i=y_i-\hat y_i`,
 me:tex`\mathrm{ME}=\frac{1}{n}\sum_{i=1}^n e_i`,
 mae:tex`\mathrm{MAE}=\frac{1}{n}\sum_{i=1}^n |e_i|`,
 rmse:tex`\mathrm{RMSE}=\sqrt{\frac{1}{n}\sum_{i=1}^n e_i^2}`,
 mape:tex`\mathrm{MAPE}_{\%}=\frac{100}{n}\sum_{i=1}^n\frac{|e_i|}{y_i}`,
 wape:tex`\mathrm{WAPE}_{\%}=100\frac{\sum_{i=1}^n|e_i|}{\sum_{i=1}^n y_i}`
}
const meaning={
 error:['実績から予測を引いた差。','正なら予測不足、負なら予測超過。単位は実績と同じ。'],
 me:['符号を残したまま、全商品の誤差を平均する。','正なら平均的に過小。ゼロでも個々の的中は保証されない。'],
 mae:['誤差の絶対値を商品ごとに求め、その平均を取る。','商品あたりに外れた個数を表す。過不足の向きは失われる。'],
 rmse:['誤差を二乗し、平均してから平方根を取る。','単位は個に戻る。大きなずれほど二乗の合計に強く影響する。'],
 mape:['各商品の絶対誤差をその実績で割り、比率を等しい重みで平均する。','各商品が同じ重みを持つ。実績が小さいほど同じ1個の影響が大きい。'],
 wape:['絶対誤差の合計を実績の合計で割る。','絶対誤差を合計してから割るので、実績ゼロの商品も分子に含む。']
}
function symbols(k){
 return prose(tex`同一週の @n@ 商品を扱う。@n@ は正の整数で、商品番号を @i=1,\ldots,n@ とする。`)+
 prose(tex`商品 @i@ の実績を @y_i@、予測を @\hat y_i@ とする。両方とも同じ単位の非負の有限値とする。`)+
 prose(tex`誤差 @e_i@ を次の差で定める。`)+eq(formulas.error)+
 (k==='error'?'':prose(tex`@\sum_{i=1}^n@ は全商品についての和。`+(k==='me'?'':k==='rmse'?tex`@e_i^2@ は誤差の二乗、@\sqrt{\phantom{a}}@ は非負の平方根を表す。`:tex`@|e_i|@ は誤差の絶対値。`)))+
 (k.endsWith('ape')?prose((k==='mape'?tex`全商品で @y_i>0@ が必要。`:tex`総実績 @\sum_{i=1}^n y_i>0@ が必要。`)+tex`添字 @\%@ は比率を100倍した百分率の数値を表す。`):'')
}
function definition(k){
 return title('定義')+prose(meaning[k][0])+sub('記号と前提')+symbols(k)+
 (k==='error'?'':'<div class="card">'+eq(formulas[k])+'</div>')+sub('読み方')+prose(meaning[k][1])+
 '<button class="action" data-go="worked">今のデータで計算する →</button>'
}
const par=x=>x<0?'('+x+')':String(x)
const ratio=(a,b)=>tex`\frac{${a}}{${b}}`
function lesson(m,k){
 const fail=reason(m,k)
 const steps=labels.map((l,i)=>{
  const v=m.e[i],a=m.abs[i],y=m.y[i]
  const transform={
   error:'',me:'',mae:tex`\quad|${v}|=${a}`,
   rmse:tex`\quad${par(v)}^2=${m.sq[i]}`,
   mape:y?tex`\quad\frac{|${v}|}{${y}}=${ratio(a,y)}`:'',
   wape:tex`\quad|${v}|=${a}`
  }[k]
  return '<button class="calc" data-item="'+i+'"><b>'+l+'</b>'+eq(y+'-'+m.f[i]+'='+v+transform)+'</button>'
 }).join('')
 const operation={error:'実績 − 予測',me:'実績 − 予測',mae:'誤差から絶対値へ',rmse:'誤差から二乗へ',mape:'誤差から実績に対する比へ',wape:'誤差から絶対値へ'}
 const start=prose('同じ週の3商品。各行は下の図と連動します。')+sub('1　'+operation[k])+steps
 if(k==='error')return start+prose(meaning.error[1])
 if(fail)return start+prose(fail)
 const den=m.y.join('+'),abs=m.abs.join('+'),nums=m.e.map(par).join('+')
 const root=s=>tex`\sqrt{${s}}`
 const prod=tex`100\times`
 const exact=m[k]===+fmt(m[k])?'=':tex`\approx`
 const raw={
  me:[ratio(nums,3),ratio(sum(m.e),3)],
  mae:[ratio(m.e.map(v=>'|'+v+'|').join('+'),3),ratio(abs,3),ratio(sum(m.abs),3)],
  rmse:[root(ratio(m.e.map(v=>par(v)+'^2').join('+'),3)),root(ratio(m.sq.join('+'),3)),root(ratio(sum(m.sq),3))],
  mape:[tex`\frac{100}{3}\left(${m.abs.map((v,i)=>ratio(v,m.y[i])).join('+')}\right)`],
  wape:[prod+ratio(abs,den),prod+ratio(sum(m.abs),m.total)]
 }[k]
 if(k==='mape'){
  const [x,y,z]=m.y,[a,b,c]=m.abs
  const u=a*y*z+b*x*z+c*x*y,d=x*y*z
  function gcd(a,b){return b?gcd(b,a%b):a}
  const g=gcd(u,d)
  raw.push(tex`\frac{100}{3}\times${ratio(u/g,d/g)}`)
 }
 return start+sub('2　'+({me:'符号を残して平均',mae:'絶対値を平均',rmse:'二乗平均の平方根を取る',mape:'3つの比を平均して百分率に変換',wape:'合計同士の比を百分率に変換'})[k])+
 raw.map((v,i)=>eq((i?'=':'')+v)).join('')+eq(exact+fmt(m[k]))+
 sub('3　結果の解釈')+prose(k.toUpperCase()+' は '+display(m,k)+'。'+ ({me:m.me===0?'合計では過不足がない。':m.me>0?'平均では予測が少ない。':'平均では予測が多い。',mae:'過不足の向きを無視した、1商品あたりの平均。',rmse:'同じデータの MAE は '+display(m,'mae')+'。',mape:'各商品の誤差率が同じ重みで結果に入る。',wape:'総実績 '+m.total+' 個に対し、合計 '+sum(m.abs)+' 個のずれ。'})[k])+'<small>途中では丸めず、表示時に丸めます。</small>'
}
const proofs={
error:()=>title('共通の加算と誤差')+prose(tex`実績と予測の両方に同じ数 @b@ を足す。両方が非負のままとし、新しい誤差を @e_i^{\prime}@ とする。`)+
 eq(tex`e_i'=(y_i+b)-(\hat y_i+b)`)+eq(tex`=y_i-\hat y_i=e_i`)+prose(tex`したがって差は変わらない。また @e_i=0@ と @y_i=\hat y_i@ は同値。`)+act('shift','両方に10個足す'),
me:()=>title('偏りの大きさと平均絶対誤差')+prose(tex`符号付きの平均を ME、絶対値の平均を MAE とする。正の誤差の合計を @P@、負の誤差の絶対値の合計を @N@ とする。該当なしなら合計は 0。`)+
 eq(tex`\mathrm{ME}=\frac{P-N}{n},\quad\mathrm{MAE}=\frac{P+N}{n}`)+
 prose(tex`@P\ge N@ なら差の絶対値は @P-N@、逆なら @N-P@。小さい方を @\min(P,N)@ と書くと、`)+
 eq(tex`\mathrm{MAE}-|\mathrm{ME}|`)+eq(tex`=\frac{P+N-|P-N|}{n}`)+eq(tex`=\frac{2\min(P,N)}{n}\ge 0`)+
 prose(tex`等号は @P=0@ または @N=0@ のときに限る。正負が混在すると相殺が起きる。`)+act('相殺','相殺を確認')+act('予測不足','等号を確認'),
mae:()=>title('なぜ MAE は RMSE 以下か')+prose(tex`絶対誤差を @a_i=|e_i|@、その平均を @m=\mathrm{MAE}@ とする。誤差の二乗平均の平方根が RMSE。以下、@\sum@ は全商品についての和とする。`)+
 prose('平均との差の二乗は常に非負。展開して平均する。')+
 eq(tex`0\le\frac1n\sum(a_i-m)^2`)+eq(tex`=\frac1n\sum a_i^2-2m\frac1n\sum a_i+m^2`)+
 prose(tex`@a_i^2=e_i^2@ であり、@a_i@ の平均は @m@ なので、`)+eq(tex`=\mathrm{RMSE}^2-2m^2+m^2`)+eq(tex`=\mathrm{RMSE}^2-\mathrm{MAE}^2`)+
 prose('両指標は非負だから、平方根を取っても大小関係が保たれる。')+eq(tex`\mathrm{MAE}\le\mathrm{RMSE}`)+
 prose(tex`等号は全ての @a_i=m@ が成り立つ場合に限る。符号は違ってもよい。`)+act('誤差を配分','平均を固定して配分を変える'),
rmse:()=>title('二乗平均を偏りとばらつきに分ける')+prose(tex`符号付き誤差の平均を @m@、平均との差の二乗の平均を @v@ とする。総和は全商品を対象とする。`)+
 eq(tex`m=\frac1n\sum e_i,\quad v=\frac1n\sum(e_i-m)^2`)+
 prose('二乗を展開し、定数を和の外に出す。')+eq(tex`v=\frac1n\sum e_i^2-2m\frac1n\sum e_i+m^2`)+eq(tex`=\mathrm{RMSE}^2-2m^2+m^2`)+
 eq(tex`\mathrm{RMSE}^2=v+m^2`)+prose(tex`@v\ge0@ より @\mathrm{RMSE}\ge |m|@。等号は全誤差が符号を含め同じ場合に限る。`)+
 sub('平均は同じでも、ばらつきは変わる')+prose('配分の実験では全ての誤差が非負。平均を10個に保ち、ばらつきだけを変えられる。')+act('誤差を配分','配分スライダーで確認'),
mape:()=>title('全商品を同じ倍率で換算するとどうなるか')+
 sub('命題')+prose(tex`全ての実績が正とする。MAPE は各商品の絶対誤差率の単純平均。実績と予測を同じ正の数 @c@ 倍しても MAPE は変わらない。`)+
 sub('1　誤差の変化')+prose('換算後の値を右肩のダッシュで区別する。')+
 eq(tex`y_i'=cy_i,\qquad \hat y_i'=c\hat y_i`)+eq(tex`e_i'=cy_i-c\hat y_i=c e_i`)+
 sub('2　比の中で倍率が消える')+prose(tex`@c>0@ だから @|c e_i|=c|e_i|@。実績は正なので分母からも同じ倍率を取り除ける。`)+
 eq(tex`\frac{|e_i'|}{y_i'}=\frac{c|e_i|}{cy_i}=\frac{|e_i|}{y_i}`)+
 sub('3　平均への帰結')+prose(tex`商品ごとの比が変わらないので、平均して百分率にしても等しい。添字 @\%@ は百分率の数値。`)+
 eq(tex`\frac{100}{n}\sum_{i=1}^n\frac{|e_i'|}{y_i'}=\mathrm{MAPE}_{\%}`)+
 prose('個数の誤差は倍率に従う。比率の不変性は、同じ数を足す操作には一般に成り立たない。')+
 act('ten','両方を10倍して比較')+act('shift','両方に10個足して比較')+
 sub('別の性質　ゼロになる条件')+prose(tex`全ての項が非負なので、平均がゼロなら各項もゼロ。逆も成り立つ。@\forall i@ は全ての商品を表す。`)+
 eq(tex`\mathrm{MAPE}_{\%}=0\iff \forall i,\ y_i=\hat y_i`)+act('完全予測','全商品を的中させる'),
wape:()=>title('WAPE が加重平均になる条件')+
 prose(tex`各実績が正とする。添字 @\%@ は百分率の数値。総実績を @Y@、実績の割合を @w_i@、各商品の絶対誤差率の百分率の数値を @r_i@ とする。総和は全商品について取る。`)+
 eq(tex`Y=\sum y_i,\quad w_i=\frac{y_i}{Y},\quad r_i=100\frac{|e_i|}{y_i}`)+
 prose(tex`重みは正で、@\sum w_i=Y/Y=1@。各項の分子と分母で実績が消える。`)+
 eq(tex`w_i r_i=\frac{y_i}{Y}\cdot100\frac{|e_i|}{y_i}=100\frac{|e_i|}{Y}`)+
 eq(tex`\sum w_i r_i=100\frac{\sum|e_i|}{Y}=\mathrm{WAPE}_{\%}`)+
 sub('MAPE と一致する条件')+prose(tex`MAPE の重みは @1/n@。両者の差がゼロとなる必要十分条件は次の式。`)+
 eq(tex`\sum\left(w_i-\frac1n\right)r_i=0`)+
 prose('実績が全商品で等しければ成立する。実績が異なっても、誤差率が全て等しければ成立する。')+act('同じ実績','重みを揃える')+
 sub('実績ゼロの例外')+prose('商品別の割り算ができない。総実績が正なら合計同士の比で計算できる。')+act('実績ゼロ','例外を試す')
}
function proof(k){
 return prose(tex`商品数を @n@、番号を @i@、実績を @y_i@、予測を @\hat y_i@ とし、誤差を @e_i=y_i-\hat y_i@ とする。`)+proofs[k]()
}
const uses={
 error:['補充の向きを決める','実績80個、予測100個なら誤差は −20 個。過大予測の原因を調べる。','欠品で売れなかった分は販売実績に表れない。欠品履歴を先に確認する。','予測不足'],
 me:['全体の偏りを調べる','Aの過大10個とBの過小10個は相殺する。全体の調達量が合っても店舗別の補充は外れうる。','MEと一緒にMAEを見る。符号の違う地域を一括で評価すると偏りを見落とす。','相殺'],
 mae:['1個あたりの負担が一定のとき','3商品で合計30個のずれなら平均10個。1個あたりの費用が同じなら配分によらず総費用も同じ。','欠品と余剰で費用が異なるときは過不足別の費用も計算する。','誤差を配分'],
 rmse:['特定の商品にずれが集中すると困るとき','ずれが10・10・10個から0・0・30個に変わると、MAEは10個のまま、RMSEは約17.32個に上がる。','実際の損失が二乗に比例するとは限らない。大外れの商品と発生理由も確認する。','誤差を配分'],
 mape:['商品ごとの相対的な精度を比べる','実績10個と100個の2商品を考える。モデル甲の絶対誤差が1個と20個なら、誤差率は10%と20%。乙が4個と5個なら40%と5%。','ゼロ実績を除けば対象が変わる。実績1個のずれが大きく効くため、少量品を分けた結果も併記する。','小さい実績'],
 wape:['総販売数に対するずれを減らす','実績10個と100個に対して、甲の絶対誤差は合計21個、乙は合計9個。総実績110個を共通の基準にする。','大口商品の改善に小口商品の悪化が隠れうる。商品群別にも確認する。','実績ゼロ']
}
function practice(k){
 const [goal,example,limit,preset]=uses[k]
 return title(goal)+sub('独立した例')+prose(example)+(k.endsWith('ape')?
 '<table><caption>2商品の比較（小さい方が良い）</caption><tr><th>モデル<th>絶対誤差<th>MAPE<th>WAPE<tr><td>甲<td>1、20 個<td>15%<td>19.09%<tr><td>乙<td>4、5 個<td>22.5%<td>8.18%</table>'+
 prose('各商品を同じ重みで評価するなら甲、合計のずれを小さくするなら乙を選ぶ。'):'')+
 sub('判断の前に')+prose(limit)+act(preset,'3商品の実験へ')
}
const questions={
 error:['実績8個、予測12個。差は？',['−4 個','+4 個'],0,'実績から予測を引く。8 − 12 = −4。'],
 me:['ME がゼロなら全商品が的中？',['必ず的中','限らない'],1,'−10 と +10 は相殺する。'],
 mae:['誤差が −4、+4、0 個の MAE は？',['0 個','8/3 個'],1,'絶対値の合計8個を3で割る。'],
 rmse:['誤差の大きさが2倍になると、その二乗は？',['2倍','4倍'],1,'2倍した値を二乗すると 2 × 2 倍。'],
 mape:['実績も予測も0の商品の誤差率は？',['0%','定義できない'],1,'0 を 0 で割ることはできない。'],
 wape:['実績が 0、10、20 個のとき WAPE は計算できる？',['できる','できない'],0,'総実績が30個で正だから計算できる。']
}
function teach(k){
 $('#definition').innerHTML=definition(k)+'<button class="action" data-go="proof">性質を証明する →</button>'
 $('#proof').innerHTML=proof(k)
 $('#use').innerHTML=practice(k)
 const [q,opts,answer,why]=questions[k]
 $('#quiz').innerHTML='<small>確認問題 · 実験データとは独立</small>'+title(q)+opts.map(o=>'<button>'+o+'</button>').join('')+'<p role="status"></p>'
 $('#quiz').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>$('#quiz [role]').textContent=(i===answer?'正解。':'もう一度確認。')+why)
}
