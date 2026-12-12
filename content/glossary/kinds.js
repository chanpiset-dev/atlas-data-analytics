// The type describes the role of the statement, independently of map edges.
export const kinds = {
  Theorem: ['定理', 'この教材で中心となる、証明された一般的な主張。', '証明を見る'],
  Proposition: ['命題', '一つの性質をまとめた主張。定理と同じ厳密さで証明します。', '証明を見る'],
  Lemma: ['補題', '別の主張を証明する準備として先に確かめる結果。', '証明と利用先'],
  Corollary: ['系', 'すでに示した結果から、短い手順で導ける結論。', '元の結果から導く'],
  Fact: ['事実', '定義や既知の結果から直接確かめられること。', '理由を見る'],
  Remark: ['注記', '解釈や適用条件についての注意。', '例と補足'],
  Counterexample: ['反例', '「いつも成り立つ」という主張が崩れる具体例。', '反例を計算する'],
}
