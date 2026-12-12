export const errorProof = {
  id: 'common-shift',
  blocks: [
    ['title', '共通の加算と誤差'],
    [
      'prose',
      '実績と予測の両方に同じ数 @b@ を足す。両方が非負のままとし、新しい誤差を @e_i^{\\prime}@ とする。',
    ],
    ['eq', "e_i'=(y_i+b)-(\\hat y_i+b)"],
    ['eq', '=y_i-\\hat y_i=e_i'],
    ['prose', 'したがって差は変わらない。また @e_i=0@ と @y_i=\\hat y_i@ は同値。'],
    ['act', 'shift', '両方に10個足す'],
  ],
}
export const meProof = {
  id: 'cancellation',
  blocks: [
    ['title', '偏りの大きさと平均絶対誤差'],
    [
      'prose',
      '符号付きの平均を ME、絶対値の平均を MAE とする。正の誤差の合計を @P@、負の誤差の絶対値の合計を @N@ とする。該当なしなら合計は 0。',
    ],
    ['eq', '\\mathrm{ME}=\\frac{P-N}{n},\\quad\\mathrm{MAE}=\\frac{P+N}{n}'],
    ['prose', '@P\\ge N@ なら差の絶対値は @P-N@、逆なら @N-P@。小さい方を @\\min(P,N)@ と書くと、'],
    ['eq', '\\mathrm{MAE}-|\\mathrm{ME}|'],
    ['eq', '=\\frac{P+N-|P-N|}{n}'],
    ['eq', '=\\frac{2\\min(P,N)}{n}\\ge 0'],
    ['prose', '等号は @P=0@ または @N=0@ のときに限る。正負が混在すると相殺が起きる。'],
    ['act', '相殺', '相殺を確認'],
    ['act', '予測不足', '等号を確認'],
  ],
}
