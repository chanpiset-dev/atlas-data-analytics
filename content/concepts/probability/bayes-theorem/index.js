const t = String.raw
export default {
  id: 'bayes-theorem',
  key: 'ベイズの定理',
  label: "Bayes' theorem",
  tags: 'ベイズ 事後確率 事前確率 尤度 逆確率',
  q: '欠品が起きた後で、遅延の確率をどう更新する？',
  motive: '遅延を条件にした欠品と、欠品を条件にした遅延の分母を比べる。',
  definition: {
    text: '観察した事象の確率で正規化して、観察後に仮説が成り立つ確率を求める。',
    symbols: t`@A@ を仮説、@B@ を観察、@P@ を確率とする。@P(A)>0@ かつ @P(B)>0@ とし、@P(B\mid A)@ と @P(A\mid B)@ は条件付き確率。`,
    formula: t`P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}`,
    reading:
      '分母は仮説が成り立つ場合と成り立たない場合の両方を含む。P(A)=0でP(B)>0ならP(A|B)=0を同時確率から求める。P(B)=0で事後の比は未定義。',
  },
  properties: ['PC4'],
  lead: 'PC4',
  application: {
    goal: '欠品を見て、遅延を調べる優先度を判断する',
    example: '100件相当で、遅延と欠品の同時発生が10、欠品が15、遅延が30。',
    reading: '欠品後の遅延確率は@10/15@で約66.67%。遅延後の欠品確率は@10/30@で約33.33%。',
    limit: '観測事象の定義や品群構成が変われば、モデルの事前確率と尤度を見直す。',
    preset: 'unequal',
  },
  quiz: {
    prompt: '遅延かつ欠品10、欠品15、遅延30。欠品後の遅延確率は？',
    choices: ['10÷15', '10÷30'],
    answer: 0,
    hint: '観察された条件は欠品です。',
    why: '分母は欠品の重み15。',
  },
  challenge: {
    prompt: '観察Bの確率が0なら？',
    choices: ['事後は0に固定', '条件付き確率の比は定義不可'],
    answer: 1,
    hint: 'ベイズの式の分母を見ます。',
    why: 'P(B)=0ならこの比は定義できません。',
    ref: 'PC4',
  },
}
