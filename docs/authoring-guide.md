# 教材の編集手順

## 既存の概念を直す

例として [MAE](../content/concepts/forecasting/mae/index.js) を開く。短い教材は1概念1ファイルにまとめる。長くなった場合は同じディレクトリ内で個別の内容を分割し、入口は index.js のままにする。

| 編集箇所 | 契約 |
|---|---|
| id・key・label | URL用の固定ID、表示名、日本語名。予測誤差のIDは error、ディレクトリは forecast-error |
| q・intro・tags・motive | 地図の問い、検索対象の説明と別名、実験の動機 |
| definition | text、一般式の formula、reading。式内のバックスラッシュはJS文字列でエスケープする |
| worked・observation | 計算の見出し、結果の解釈、実験の観察。関数には計算済みの m と表示用関数を渡す。入力の書き換えやDOM操作はしない |
| properties | [共通定義](../content/properties/) の参照IDを掲載順に並べる。本文は複製しない |
| application | 目的・独立例・限界・実験の preset。2商品の事例は共通の comparison ID で参照 |
| quiz・challenge | prompt、choices、0始まりの answer、解説 why、戻り先の性質 ref。省略すると lead |

数式を含む説明は @ と @ の間にTeXを記述する。記号解説は [symbols.js](../content/glossary/symbols.js) の完全一致で引く。性質の原稿には次の約束を使う。

- 概念の lead は最初に開く性質。残りは properties の順。共通の L1 は1か所に置く。priority（核・補・深）と level（初・中・上）は別に指定する。深の項目のみ発展と表示する。
- type は [7分類](../content/glossary/kinds.js) のキー。title は性質を一言で示す見出し。claim に前提・結論・等号条件を置く。冒頭の式に専用の記号説明が要るときは statementSymbols を使う。example は枠外の観察例。反例のみ枠内に具体的な数値を置く。必要なら intuition、notation、symbols、formula を置く。
- proof は説明の配列。行頭の半角コロンは小見出し、等号は独立したTeX式の開始、等号2個なら式自体も等号で始まる。記号は使う前に説明する。from は先行する性質のID。証明上の循環は不可。next で系を予告し、links で探索先を指定する。
- tests はシナリオ名とボタン文言の組の配列。ten と shift は現在値に対する変換。新しい実験を設計するときは、何が一定か、変数・範囲・期待値・単位・適用不能条件を記述し、数値検査で固定する。

商品A・商品B・商品C を基本とし、商品と分かる見出しの直下だけ A・B・C に短縮できる。予測は Model X・Model Y・Model Z の順。比較表では同じ商品列に実績を一度だけ示す。

教材本文はリポジトリで審査した文字列を使い、外部の任意HTMLを渡さない。

## 将来、概念を増やす場合

1. 分野のディレクトリ内に概念IDに対応する入口を作り、分野の index.js で登録する。
2. 既存の性質を検索し、再利用できない証明のみ新しいIDで追加する。新規の証明は core/registry.js に登録する。
3. content/relations/ に始点 from、終点 to、分類 kind、両方向の説明 forward・reverse、問い question、要点 summary、行き先 href を一組で書き、atlas/layout.js に表示情報を加える。分野追加時には registry と地図の取り込み元も確認する。
4. 新しい指標なら、計算式・単位・描画尺度・途中計算・シナリオを個別に検討する。現行の3商品用の分母や比率判定をそのまま流用しない。
5. 数値の独立した期待値と境界例を追加し、tests 内の対象IDと関係数の変更を確認する。READMEの手順でビルド、数値、ブラウザを検証する。

[Phase 2.8の設計と数値例](reviews/phase-2.8.md) も参照。
