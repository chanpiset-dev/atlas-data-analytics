const colors = ['#66e8d3','#ffca80','#bea5ff']
// The x and y coordinates are percentages of the map.
const concepts = [
 ['error','予測誤差','実績 − 予測','予測は何個ずれた？','実績から予測を引く。プラスは予測不足、マイナスは予測超過。','方向 不足 過剰 過大 過小 差',0,16,42,'M4 24H36M10 30V9H16V30M24 14V34H30V14'],
 ['me','ME','平均誤差','全体に多め？ 少なめ？','符号を残して平均する。過大予測と過小予測は互いに打ち消し合う。','偏り 方向 バイアス 相殺',0,46,12,'M4 20H36M8 17V8H13V17M18 23V33H23V23M28 17V12H33V17'],
 ['mae','MAE','平均絶対誤差','平均で何個外れる？','ずれの向きを無視して、大きさを平均する。全商品を同じ重みで数える。','大きさ 個数 距離',1,49,44,'M5 6L20 33L35 6M5 33H35'],
 ['rmse','RMSE','二乗平均平方根誤差','大外れを重く見る？','ずれを二乗して平均し、平方根で個数に戻す。大きなずれほど二乗の影響が強い。','大きさ 外れ値 大きい ミス',1,40,77,'M4 6Q20 61 36 6M5 33H35'],
 ['mape','MAPE','平均絶対百分率誤差','商品ごとのずれは平均何％？','ずれの大きさを各商品の実績で割り、その割合を同じ重みで平均する。','割合 パーセント 小さい 比率 相対',2,80,24,'M8 33L32 7M15 11a4 4 0 1 1-8 0a4 4 0 1 1 8 0M33 29a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
 ['wape','WAPE','加重絶対百分率誤差','総販売数に対して何％ずれた？','ずれの大きさの合計を総実績で割る。','割合 パーセント 数量 比率 相対 全体',2,78,70,'M6 32V24H11V32ZM17 32V16H22V32ZM28 32V7H33V32Z']
].map(([id,key,label,q,intro,tags,group,x,y,path])=>({id,key,label,q,intro,tags,color:colors[group],x,y,path}))

// Stable IDs keep relations independent of display order.
const relations=[
 ['error','me','符号を残して平均','個別の過不足に戻る','定義'],
 ['error','mae','絶対値を平均','誤差の向きを確かめる','定義'],
 ['error','rmse','二乗平均の平方根','大外れの向きを確認','定義'],
 ['me','mae','平均誤差の絶対値は MAE 以下','相殺された量を見る','不等式'],
 ['mae','rmse','MAE は RMSE 以下','等号の条件を確かめる','不等式'],
 ['mae','mape','個数と商品別の割合を比較','少量商品の影響を確認','実務比較'],
 ['mae','wape','平均実績で割り百分率へ','平均実績から個数へ戻す','導出'],
 ['mape','wape','均等から実績比へ','各商品を等しく扱う','実務比較']
]
const kinds=['定義','導出','不等式','実務比較']
const byId=new Map(concepts.map(c=>[c.id,c]))
const neighbors=new Map(concepts.map(c=>[c.id,[]]))
for(const [a,b,f,r,type] of relations){
 neighbors.get(a).push([byId.get(b),f,type])
 neighbors.get(b).push([byId.get(a),r,type])
}
