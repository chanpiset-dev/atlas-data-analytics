# アプリケーションの構成

[READMEの依存図](../README.md#依存関係) · [教材の追加手順](authoring-guide.md)

## 入口と境界

- src/main.js が地図、実験パネル、詳細、履歴管理を順に初期化する。各画面の状態は生成時の関数内で保持する。グローバル変数や複数の script の読み込み順に依存しない。
- content/ は教材の本文とIDを持つ。DOM・KaTeX・地図座標を参照しない。比率のモデル比較は2概念で同じ事例を参照する。共通の証明は properties のIDで共有する。
- src/core/registry.js は教材のIDを検査し、関係の両端に対して異なる説明を持つ隣接リストを作る。地図上の座標・色・アイコンは src/atlas/layout.js に置く。
- src/mathematics/metrics.js は数値だけを扱う。metrics は実績と予測を受け取り、符号付き誤差、絶対値、二乗、比率、寄与、各集計値を返す。shares は重みと寄与を、sumRates はMAPEの未丸めの途中式を支える。
- src/experiments/scenarios.js は初期例・配分・変換を扱う。入力とイベントは components/experiment.js が管理する。比較の基準値と描画上限を計算値から分離する。
- src/components/lesson.js は定義、性質、応用、問題の表示を統括する。properties.js は主張と折り畳み、分類ダイアログ、配分と符号の小実験を扱う。application.js が2商品専用の試算を管理する。worked.js は数値代入、formula.js はKaTeXと用語の表示を担う。グラフは src/visualizations/charts.js に集約する。

## 操作の流れ

1. 地図・検索・直接URLから概念IDを選ぶ。router が履歴を調整し、drawer が見出しと6タブを更新する。
2. 入力はブラウザの制約と数値計算の境界で検査する。実験パネルは同じ計算結果を図、比較表、計算例に渡す。商品番号をキーに選択状態を同期する。
3. 関連概念への移動では履歴を置換する。閉じると地図のスクロール位置とフォーカスを復元する。実験パネルは再生成せず、再読込まで値を保持する。

4. 凡例、問い、関連概念は同じ関係データに基づく。URL末尾の #mae/A2 などは再読込時の入口。タブや開閉の操作では履歴を増やさない。
5. 実験への移動時に drawer が experiment から値・選択・尺度・比較・編集状態を取得する。復帰ボタンでこれらを復元し、残してある性質のDOM上の元ボタンへフォーカスを戻す。独立した2商品の事例はこの状態に書き込まない。

## 変更前からの移動先

| Phase 2.7 | 現在 |
|---|---|
| atlas.js | main、atlas、core/router、components/drawer・experiment |
| catalog.js | content/concepts、content/relations、atlas/layout、core/registry |
| lesson.js | content/concepts・properties・glossary と components/lesson・worked・formula |
| metrics.js | mathematics/metrics、experiments/scenarios、core/format、visualizations の extent |
| charts.js、style.css | visualizations/ と styles/ |
| build.cjs、test.cjs、browser_test.py | scripts/build.js、tests/unit・integration・browser |

## 配布と今後の制約

ES Modulesをesbuildで1本にまとめる。ローカルのファイル直接起動と外部CDN不要の条件を維持するため。CSSは scripts/build.js の順で連結し、KaTeXのフォントとライセンスを相対パスで配置する。Vercelの出力は public/。自動デプロイは前提にしない。

Phase 3.3 で [登録処理](../src/core/registry.js) が予測評価・記述統計を束ねる。検索は全教材、地図は [テーマ別の配置](../src/atlas/layout.js) に含まれる概念と関係を使う。直前の地図のDOMと検索語はメモリ上に保持する。新しい地図は初めて開いたときに生成し、本文の遅延読込は未導入。

[地図間の接続](../content/relations/descriptive.js) は既存の性質ID、渡す量、記述統計の概念IDで指定する。予測評価は3商品のまま。記述統計は [実験](../src/experiments/series.js) から独立の数列を作り、[統計量](../src/mathematics/descriptive.js) を [図](../src/visualizations/series.js) と [具体例](../src/components/series-worked.js) に渡す。共通補題 L1 は予測評価と同じIDを参照する。
