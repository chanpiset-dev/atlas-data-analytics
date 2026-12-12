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
| quiz | prompt、choices、0始まりの answer、解説 why |

数式を含む説明は @ と @ の間にTeXを記述する。記号解説は [symbols.js](../content/glossary/symbols.js) の完全一致で引く。証明本文は title、sub、prose、eq、act の順序付きブロック。act の第1引数にはシナリオ名または ten、shift を指定する。教材本文はリポジトリで審査した文字列を使い、外部の任意HTMLを渡さない。

## 将来、概念を増やす場合

1. 分野のディレクトリ内に概念IDに対応する入口を作り、分野の index.js で登録する。
2. 既存の性質を検索し、再利用できない証明のみ新しいIDで追加する。新規の証明は core/registry.js に登録する。
3. content/relations/ に両方向の説明を用意し、atlas/layout.js に表示情報を加える。分野追加時には registry と地図の取り込み元も確認する。
4. 新しい指標なら、計算式・単位・描画尺度・途中計算・シナリオを個別に検討する。現行の3商品用の分母や比率判定をそのまま流用しない。
5. 数値の独立した期待値と境界例を追加し、tests 内の対象IDと関係数の変更を確認する。READMEの手順でビルド、数値、ブラウザを検証する。

Phase 2.7.5 では6概念を固定する。次期の分類や新しい性質は [設計書](reviews/phase-2.8.md) にのみ記載している。
