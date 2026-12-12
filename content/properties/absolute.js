export const maeProof = {
  id: 'mae-rmse',
  blocks: [
    ['title', 'なぜ MAE は RMSE 以下か'],
    [
      'prose',
      '絶対誤差を @a_i=|e_i|@、その平均を @m=\\mathrm{MAE}@ とする。誤差の二乗平均の平方根が RMSE。以下、@\\sum@ は全商品についての和とする。',
    ],
    ['prose', '平均との差の二乗は常に非負。展開して平均する。'],
    ['eq', '0\\le\\frac1n\\sum(a_i-m)^2'],
    ['eq', '=\\frac1n\\sum a_i^2-2m\\frac1n\\sum a_i+m^2'],
    ['prose', '@a_i^2=e_i^2@ であり、@a_i@ の平均は @m@ なので、'],
    ['eq', '=\\mathrm{RMSE}^2-2m^2+m^2'],
    ['eq', '=\\mathrm{RMSE}^2-\\mathrm{MAE}^2'],
    ['prose', '両指標は非負だから、平方根を取っても大小関係が保たれる。'],
    ['eq', '\\mathrm{MAE}\\le\\mathrm{RMSE}'],
    ['prose', '等号は全ての @a_i=m@ が成り立つ場合に限る。符号は違ってもよい。'],
    ['act', '誤差を配分', '平均を固定して配分を変える'],
  ],
}
export const rmseProof = {
  id: 'signed-variance',
  blocks: [
    ['title', '二乗平均を偏りとばらつきに分ける'],
    [
      'prose',
      '符号付き誤差の平均を @m@、平均との差の二乗の平均を @v@ とする。総和は全商品を対象とする。',
    ],
    ['eq', 'm=\\frac1n\\sum e_i,\\quad v=\\frac1n\\sum(e_i-m)^2'],
    ['prose', '二乗を展開し、定数を和の外に出す。'],
    ['eq', 'v=\\frac1n\\sum e_i^2-2m\\frac1n\\sum e_i+m^2'],
    ['eq', '=\\mathrm{RMSE}^2-2m^2+m^2'],
    ['eq', '\\mathrm{RMSE}^2=v+m^2'],
    ['prose', '@v\\ge0@ より @\\mathrm{RMSE}\\ge |m|@。等号は全誤差が符号を含め同じ場合に限る。'],
    ['sub', '平均は同じでも、ばらつきは変わる'],
    ['prose', '配分の実験では全ての誤差が非負。平均を10個に保ち、ばらつきだけを変えられる。'],
    ['act', '誤差を配分', '配分スライダーで確認'],
  ],
}
