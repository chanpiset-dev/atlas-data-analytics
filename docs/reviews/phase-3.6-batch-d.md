# Phase 3.6　バッチDの制作記録

2026年12月13日。基準は [バッチC](phase-3.6-batch-c.md) のコミット `7ccdde4ba9199c40426cbd976f2afa2d4f38e7e2`。候補版は7分野・39概念。Phase 3.6の追加は累計30概念。今回は「時系列と分布予測の評価」の8概念を制作した。

## 教材と独立検算

各概念に実験、定義、途中計算、性質、応用、確認問題を用意した。誤差は実績−予測。時系列の実験は1店舗・9週間を用い、起点で利用可能な履歴だけから予測する。下表の期待値は手計算による。[数値検査](../../tests/unit/forecast-validation.test.js)

| 順序 | 教材 | 必須前提 | 独立期待値と境界 |
|---|---|---|---|
| D1 | [ナイーブ予測](../../content/concepts/forecast-validation/naive-forecast/index.js) | 予測誤差 | 第5・6週が14・24個なら、第6週末から通常法は24、24、24個、2週周期では14、24、14個。1周期分未満の履歴は未定義 |
| D2 | [時系列分割](../../content/concepts/forecast-validation/chronological-split/index.js) | D1 | 第6週末なら訓練1〜6週、評価7〜9週。第5週確定の販促計画は参照可能、第7週確定の実績は参照不可。利用可能日が起点と等しい場合を含める |
| D3 | [ローリング起点評価](../../content/concepts/forecast-validation/rolling-origin/index.js) | D2、MAE | 第4・5・6週末からの通常法の1週先は絶対誤差8・10・6個でMAE8個。2週先は2・4・3個でMAE3個。対象週も各起点から対応して変更 |
| D4 | [MASE](../../content/concepts/forecast-validation/mase/index.js) | D1・D2、MAE | 同じ評価予測でMAE13/3個。訓練の周期1では尺度46/5個、MASE65/138≒0.47。周期2では尺度2個、MASE13/6≒2.17。訓練の履歴不足と分母0は未定義 |
| D5 | [分位予測](../../content/concepts/forecast-validation/quantile-forecast/index.js) | A4、B2・B6 | 10・20・30・40個の確率が0.2・0.3・0.4・0.1なら、50%点は20個、51%点と90%点は30個。重み総和0は分布が未定義 |
| D6 | [ピンボール損失](../../content/concepts/forecast-validation/pinball-loss/index.js) | D5、予測誤差 | 80%水準、誤差＋10・−10・0個の損失は、順に8・2・0個。離散分布では最小解の区間もあり得る |
| D7 | [予測区間の被覆率](../../content/concepts/forecast-validation/interval-coverage/index.js) | D5、D2 | 現行の二案はともに3件中2件を被覆。下限・上限と同じ実績は被覆に含め、上下が一致する区間も許す。下限が上限より大きい場合は未定義 |
| D8 | [区間スコア](../../content/concepts/forecast-validation/interval-score/index.js) | D6・D7 | 名目80%で案Aは幅合計14・罰則50個で平均64/3個、案Bは36・30個で平均22個。[10,20]に実績7または23では幅10＋罰則30＝40個 |

参照資料は [Forecasting: Principles and Practice 第3版 第5章](https://otexts.com/fpp3/toolbox.html) の基準予測、スケール付き誤差、分布予測の評価、時系列交差検証。D5はA4・B6で用いた累積確率の考え方を条件付き予測分布へ接続した。D8のスコアは、両端のピンボール損失を用いた等式をFV8で導出した。

## 差分と検証

- A〜Cのパネル、表、入力検証、例への移動と復帰を再利用した。予測起点と対象実績の切り分け、訓練内の尺度、予測区間の評価を追加し、既存の指標と教材本文を維持した。
- 分野間の問いを2件追加した。MASEからMAEへ、分位予測から記述分布の分位点へ移動できる。
- 320px幅で一覧の長い分野名により列がはみ出したため、項目の折り返しとグリッドの最小幅を修正した。訓練履歴が不足するMASEでは、尺度が未定義でも評価MAEを表示するよう修正した。
- [A](phase-3.6-batch-a.md)・[B](phase-3.6-batch-b.md)・[C](phase-3.6-batch-c.md)・[Phase 3.5](phase-3.5.md)の既存証拠を利用し、影響する共通パネル、組版、索引、フォーカス復帰を今回実行した。

| 検査 | 今回の結果 |
|---|---|
| `npm run build`、`git diff --cached --check` | 成功。生成物をファイルURLで実行 |
| `npm test` | 43件成功。今回の8件、39概念の登録・組版と参照、既存1,188組の予測評価表示計算を含む |
| `forecast_validation_test.py` | Chromium 158、320／390／1024／1363px幅。8概念×6タブ、絶対誤差・履歴と時点の境界、区間評価、起点の操作、分野をまたいだ復帰 |
| `sampling_test.py`、`probability_test.py`、`descriptive_expansion_test.py`、`universe_test.py` | 同じ4幅で既存教材の操作と、星図・一覧・検索・旧URL・数列コピー・フォーカス復帰を確認 |

### 39概念の負荷測定

比較対象はPhase 3.5の `12488cd` と今回の候補版。Chromium 158で、同一環境内のファイルURLで各寸法につき初回を除く10回を計測。検索は「予測」「平均」「MAE」をそれぞれ10回、入力イベントから検索結果のレイアウト確定まで計測した。[測定スクリプト](../../tests/browser/catalog_benchmark.py)

| 概念数 | 画面寸法 | JSの非圧縮サイズ | 上位の概念ノード | DOMContentLoaded 中央値／最大 | 検索 中央値／最大 |
|---|---|---|---|---|---|
| 9 | 390 × 844 | 426,299 B | 9 | 65.75 / 78.40 ms | 2.40 / 4.10 ms |
| 9 | 1363 × 936 | 426,299 B | 9 | 87.15 / 154.10 ms | 2.10 / 4.90 ms |
| 39 | 390 × 844 | 627,511 B | 2 | 38.45 / 43.20 ms | 3.30 / 4.90 ms |
| 39 | 1363 × 936 | 627,511 B | 2 | 58.35 / 122.20 ms | 3.40 / 10.60 ms |

一覧の登録は9件から39件。初期の星図は集約表示で選択中の2概念を表示する。検索の候補数は同じ順に18・26・9件から34・44・12件。配信時の圧縮・ネットワークや実機での起動時間はこの測定には含まれない。

実機Safari、読み上げ、初見の読者調査、ネットワーク経由の配信負荷は今回未確認。

## 独立レビューへ引き渡す範囲

[固定候補SHAと検証証拠](https://github.com/chanpiset-dev/atlas-data-analytics/blob/phase-3.6/batch-d/docs/reviews/phase-3.6-review-handoff.md) にA〜Dの30概念、着目点、再検証と公開の条件を記録する。
