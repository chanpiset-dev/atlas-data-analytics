// Browser-native MathML. All dynamic operands are validated integers.
const math=s=>'<div class="equation"><math display="block">'+s+'</math></div>'
const num=v=>'<mn>'+v+'</mn>', op=v=>'<mo>'+v+'</mo>'
const frac=(a,b)=>'<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>'
const root=s=>'<msqrt>'+s+'</msqrt>'
const index=s=>'<msub>'+s+'<mi>i</mi></msub>'
const Y=index('<mi>y</mi>'), F=index('<mover><mi>y</mi><mo>^</mo></mover>'), E=index('<mi>e</mi>')
const mag=op('|')+E+op('|'),square='<msup>'+E+num(2)+'</msup>'
const sigma=s=>'<munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover>'+s
const avg=s=>frac(num(1),'<mi>n</mi>')+sigma(s)
const times=num(100)+op('×')
const definitions={error:E+op('=')+Y+op('−')+F,me:avg(E),mae:avg(mag),rmse:root(avg(square)),mape:times+avg(frac(mag,Y)),wape:times+frac(sigma(mag),sigma(Y))}
function reason(m,k){
 if(k==='mape'&&m.rates.includes(null))return labels.filter((_,i)=>!m.y[i]).join('・')+' の実績が 0 で割れないため、MAPE は定義できません。'
 if(k==='wape'&&!m.total)return '総実績が 0 のため、WAPE は定義できません。'
 return ''
}
function lesson(m,k,i){
 const error=k==='error',percent=k.endsWith('ape')
 const symbols=error?'':'n は商品数（ここでは 3）。Σ は 1 番目から n 番目までの和。'
 const terms={error:'',me:'',mae:'縦線で囲むと絶対値（0 からの距離）。',rmse:'右肩の 2 は二乗。√ は非負の平方根。',mape:'縦線は絶対値。全実績が正のとき、各比率の平均を100倍して百分率の数値を求める。',wape:'縦線は絶対値。実績は非負で、合計が正のときに合計同士の比を百分率にする。'}[k]
 const intro='<p>同じ週の同じ商品を比べる。i は商品の番号。順に A、B、C とする。</p><p>実績を yᵢ、予測を ŷᵢ、実績から予測を引いた誤差を eᵢ と書く。</p>'+math(definitions.error)
 const general=error?'':'<p>'+symbols+terms+'</p>'+math('<mi>'+k.toUpperCase()+'</mi>'+(percent?'<mtext> (%)</mtext>':'')+op('=')+definitions[k])
 const part={error:'',me:'',mae:' → 絶対値 '+m.abs[i],rmse:' → 二乗 '+m.sq[i],mape:m.y[i]?' → '+m.abs[i]+' ÷ '+m.y[i]+'（百分率で '+fmt(m.rates[i])+'%）':' → 0 では割れません',wape:' → 絶対値 '+m.abs[i]}[k]
 const step='<p>① 商品 '+labels[i]+' の誤差</p>'+math(num(m.y[i])+op('−')+num(m.f[i])+op('=')+num(m.e[i]))+'<p>'+part+'</p>'
 if(error)return intro+step+'<p>差が正なら予測不足、負なら予測超過。</p>'
 if(reason(m,k))return intro+general+step+'<p>'+reason(m,k)+'</p>'
 const sums={me:m.e,mae:m.abs,rmse:m.sq,mape:m.rates,wape:m.abs}
 const raw=sums[k]
 const operands=raw.map((v,j)=>{
  const value=k==='mape'?'<mstyle displaystyle="true" scriptlevel="0">'+frac(num(m.abs[j]),num(m.y[j]))+'</mstyle>':num(v<0?'('+v+')':v)
  return '<mrow data-item="'+j+'" mathbackground="'+(i===j?'#365071':'transparent')+'">'+value+'</mrow>'
 }).join(op('+'))
 const ratio=s=>k==='rmse'?root(s):percent?times+s:s
 const full=ratio(frac(operands,k==='wape'?m.y.map((v,j)=>'<mrow data-item="'+j+'">'+num(v)+'</mrow>').join(op('+')):num(3)))
 const simplified=k==='mape'?frac(num(fmt(sum(raw))),num(3)):ratio(frac(num(sum(raw)),num(k==='wape'?m.total:3)))
 return intro+general+step+'<p>② A・B・C の順に代入</p>'+math(full)+
 '<p>③ '+(k==='mape'?'百分率の合計を商品数で割る（途中表示は概算）':'合計して計算')+'</p>'+
 math(simplified+op(k==='mape'||Number(fmt(m[k]))!==m[k]?'≈':'=')+num(fmt(m[k]))+(percent?'':'<mtext> 個</mtext>'))+
 (percent?'<p>百分率で '+fmt(m[k])+'% 。</p>':'')+'<small>計算には丸め前の値を使用。</small>'
}
function working(m,k){
 return '<small>商品別の計算　選ぶと下の式も切替</small><div class="terms">'+labels.map((l,i)=>{
 const e=m.e[i],a=m.abs[i]
 const expression={error:m.y[i]+' − '+m.f[i],me:signed(e),mae:'|'+e+'|',rmse:'('+e+')²',mape:m.y[i]?a+' / '+m.y[i]:'定義不可',wape:m.total?a+' / '+m.total:'定義不可'}[k]
 return `<button data-item="${i}"><small>${l}</small><br>${expression}</button>`
 }).join('')+'</div>'
}
const teaching={
 error:['誤差の符号と大小','実績から予測を引いた差が 0 になるのは両者が等しいときだけ。両者に同じ数を足しても、その数は引き算で消える。','補充の過不足を商品別に調べる。販売数は欠品で抑えられるため、潜在需要との差とは限らない。','実績 8、予測 12。誤差は？',['−4','+4'],0,'実績から予測を引くので 8 − 12 = −4。'],
 me:['平均誤差の絶対値 ≤ MAE','正の誤差の合計を P、負の誤差の大きさの合計を N とする。誤差の合計の絶対値は |P − N|、絶対誤差の合計は P + N。後者から前者を引くと小さい方の 2 倍になる。非負なので、両辺を商品数で割っても不等式が成り立つ。等号は P または N が 0 のとき、かつそのときに限る。','全体の過大・過小を調べる。逆向きの誤差が相殺するため、大きさは MAE と併せて確認する。','ME が 0 なら全商品が的中？',['必ず的中','限らない'],1,'−10 と +10 は相殺する。'],
 mae:['MAE ≤ RMSE','絶対誤差を aᵢ、その平均を m とする。各 (aᵢ − m)² は非負。展開して平均すると、aᵢ² の平均から 2m × m を引いて m² を足す。つまり RMSE² − MAE² は非負。両指標は非負なので結論を得る。等号は全商品の絶対誤差が等しいときに限り成立する。','1個のずれをどの商品でも同じ負担とみなす場合に向く。過剰と不足で費用が違う場合は区別できない。','誤差 −4、+4、0 の MAE は？',['0 個','8/3 個'],1,'向きを消して (4 + 4 + 0) ÷ 3。'],
 rmse:['二乗誤差と偏りの分解','平均誤差を m とする。各誤差から m を引いた値の二乗を平均すると、誤差の二乗平均 − 2m × m + m² となる。従って RMSE² はこのばらつき（分母は商品数）と ME² の和。RMSE が ME の絶対値に等しいのは、符号も含めた全誤差が同じときだけ。','大外れを重く扱うときに使う。少数の極端な値が結果を左右するので商品別の内訳も見る。','誤差の大きさが 2 倍になると、その二乗は？',['2 倍','4 倍'],1,'2 倍した数を二乗すると 2 × 2 倍。'],
 mape:['単位を変えても値は同じ','全実績が正とする。全実績と全予測を同じ正の数倍すると、絶対誤差も同じ倍率で変わる。商品ごとの比で倍率が消えるため平均も変わらない。MAPE が 0 となるのは非負の各項が全て 0、つまり全予測が的中するときだけ。','規模の違う商品を同じ重みで比べる。小さい実績に敏感で、100% を超えることもある。ゼロ実績を黙って除外しない。','実績も予測も 0 の商品の誤差率は？',['0%','定義できない'],1,'0 ÷ 0 は定義できない。'],
 wape:['商品別の誤差率との関係','全実績が正のとき、各商品の絶対誤差率に「その実績 ÷ 総実績」を掛ける。分母と分子の商品実績が消え、絶対誤差 ÷ 総実績 × 100 が残る。足すと WAPE になる。実績が全商品で同じなら MAPE と一致する。これは十分条件で、誤差率が全て同じでも一致する。','総販売数に対するずれを見る。実績ゼロの商品があっても総実績が正なら計算できる。その場合は商品別誤差率の加重平均を使えない。','実績 0、10、20。WAPE を計算できる？',['できる','できない'],0,'総実績 30 が正なので計算できる。']
}
function teach(k){
 const [title,proof,use,q,options,answer,why]=teaching[k]
 $('#proof').innerHTML='<h3>'+title+'</h3><p>'+proof+'</p>'
 $('#use').textContent=use
 $('#quiz').innerHTML='<p>'+q+'</p>'+options.map(o=>'<button>'+o+'</button>').join('')+'<p role="status"></p>'
 $('#quiz').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>$('#quiz [role]').textContent=(i===answer?'正解。':'もう一度確認。')+why)
}
