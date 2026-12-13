# Phase 3.6　バッチBの制作記録

2026年12月13日。基準は [バッチA](phase-3.6-batch-a.md) のコミット `2e189d5e24b44a9ba2e2a0ecdb16d72d5c8ea8ab`。候補版の収録は5分野・24概念で、うち15概念がPhase 3.6の追加分。バッチBでは「確率の基礎」の8概念を追加した。

## 教材・前提・検算

各概念には実験、定義、途中計算、性質、応用、確認問題を用意。有限モデルの実験では4区分の整数重みを正規化し、値への写像と値の確率表を区別する。確率0の区分を許容し、全重みが0なら確率モデルを定義できない。損益の割り当て自体は確率と独立して編集できる。下表の数値は定義への代入と手集計による独立期待値。[数値検査](../../tests/unit/probability.test.js)

| 順序 | 教材 | 必須前提 | 独立期待値と境界 |
|---|---|---|---|
| B1 | [事象と確率](../../content/concepts/probability/event-probability/index.js) | 有限集合、割合 | 重み10・20・5・65の前2区分は30%。補事象は70%。区分数2÷4を使えるのは等確率を仮定したとき |
| B2 | [条件付き確率](../../content/concepts/probability/conditional-probability/index.js) | B1 | 遅延と欠品が同時に起こる重み10、遅延の重み30なら1/3。遅延の重み0なら比は未定義 |
| B3 | [事象の独立性](../../content/concepts/probability/event-independence/index.js) | B2・B1 | 同時確率10%と周辺確率の積4.5%が異なるため独立でない。4区分等重みなら同時確率1/4で独立。確率0の事象も積で判定 |
| B4 | [ベイズの定理](../../content/concepts/probability/bayes-theorem/index.js) | B2 | 欠品の重み15に対して同時の重み10なので2/3。事前確率0かつ観察の確率が正なら事後確率0。観察の確率0なら比は未定義 |
| B5 | [確率変数](../../content/concepts/probability/random-variable/index.js) | B1 | 「遅延のみ」と「欠品のみ」をともに2円へ写せる。一つを3円にすると別の数値の事象になる |
| B6 | [離散確率分布](../../content/concepts/probability/discrete-distribution/index.js) | B5・B1 | 重み1・2・1・0と値0・2・2・4円を集約すると0円が1/4、2円が3/4。総和1。4円の確率は0 |
| B7 | [期待値](../../content/concepts/probability/expectation/index.js) | B6、A1の加重平均 | 0×1/4＋2×3/4＝1.5円。重みを一律2倍しても同じ。1.5円自体の確率は0 |
| B8 | [確率分布の分散](../../content/concepts/probability/distribution-variance/index.js) | B7、既存の記述分散 | 0・2・4円を確率1/4・1/2・1/4で取ると期待値2円、分散2円²。常に2円なら同じ期待値、分散0円² |

参照資料は [分析教科書第12章「確率空間と条件付き確率」](https://github.com/chanpiset-dev/data-analytics-foundation/blob/aa01043d87a4c42b48fabf14b164952e2baf6b1d/book/12-probability.qmd)、[第13章「確率変数と確率分布」](https://github.com/chanpiset-dev/data-analytics-foundation/blob/aa01043d87a4c42b48fabf14b164952e2baf6b1d/book/13-distributions.qmd)、[第14章「期待値・分散・共分散」](https://github.com/chanpiset-dev/data-analytics-foundation/blob/aa01043d87a4c42b48fabf14b164952e2baf6b1d/book/14-moments.qmd)。

## 再利用と差分検証

- 期待値と偏差二乗の平均は、バッチAの `weightedAverage` を使って計算する。教材からもA1のWT1を参照し、確率を重みにした場合は重みの和が1になることを導出した。分布の分散は観測列の記述分散と対象を区別し、既存のV1を比較先とした。
- バッチAの実験パネル、表、入力、リセット、例への移動と復帰を再利用。確率専用の計算と表示だけを追加し、旧教材の定義と数値関数を維持した。整数重みの正規化と条件の分母0を新しい入力契約として検査した。
- 集約表示の星図に「確率の基礎」を追加し、期待値と加重平均、確率分布の分散と記述分散を結ぶ2経路を登録。全24概念は一覧と全体検索から参照できる。1024pxで確率地図の操作領域に重なりがあったため、地図固有の最小高と星のサイズを調整した。
- [3.5の導線の検証](phase-3.5.md) と [バッチAの表示・検算](phase-3.6-batch-a.md) を既存証拠として使い、今回触れた共通パネルと索引の経路のみブラウザで再検査した。

| 検査 | 今回の結果 |
|---|---|
| `npm run build`、`git diff --cached --check` | 成功。生成物をファイルURLから起動 |
| `npm test` | 28件成功。新規8件の独立期待値、24概念の登録・数式組版・リンク、既存1,188組の予測評価の表示計算を含む |
| `python tests/browser/probability_test.py` | Chromium 158の320・390・1024・1363px幅。8概念×6タブ、星の操作領域、編集と再計算、問題の正誤、分野間移動とフォーカス復帰 |
| `python tests/browser/descriptive_expansion_test.py`、`python tests/browser/universe_test.py` | 同じ4幅。バッチAの7教材、上位地図、全体検索、既存URL、数列コピーと戻る操作を差分再確認 |

実機Safari、読み上げ、初見の理解度と大規模な実教材の負荷は今回未確認。独立レビュアーによる判定も後続工程。

## バッチCの着手条件

1. この記録を含む作業コミットを基準にする。同時分布の導入でB2・B3・B6の条件付き確率、独立性、周辺化の前提を確認し、確率0の周辺事象を条件にする操作には未定義を表示する。
2. 制作順は C1 同時分布 → C2 共分散 → C3 ピアソン相関 → C4 無作為標本 → C5 標本分布 → C6 標準誤差 → C7 中心極限定理。C2–C3はB7・B8を参照し、共分散0で依存する例と標準偏差0で相関が未定義になる例を先に検算する。
3. C4–C7では観測値の分布と、取り直した標本の平均の分布を別の対象として定義する。独立同分布の例と非復元抽出の対比例を用意し、標準誤差の式と中心極限定理の成立条件を明示する。中心極限定理では、有限標本のヒストグラムで観察する内容と漸近的結論を区別する。
4. C終了時は新規22件。制作を継続する場合は、Dの8件がそろった段階で30件を一度の独立レビューに渡す。指摘修正と差分再検証後、承認された候補をVercel本番へ一括で公開し、公開URLと配信物を照合する。

### Next Step

```text
phase-3.6/batch-b を基準に、Phase 3.6 バッチCの7概念を制作してください。docs/reviews/phase-3.6-batch-b.md の着手条件に従い、B2・B3・B6の確率の定義とB7・B8のモーメントを再利用してください。独立検算と変更箇所の差分検証を行い、バッチDの着手条件を記録してください。本番公開はA〜Dの独立レビュー後にまとめて行ってください。
```
