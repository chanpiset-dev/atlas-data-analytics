# Phase 3.1　主張の読み分けとモデル比較

2026年12月13日 · [公開版](https://atlas-data-analytics-piset.vercel.app/) · [実装 708640a](https://github.com/chanpiset-dev/atlas-data-analytics/commit/708640a194f1f6d40b0721fbecdf50db7ea691ed) · [前回の証拠](phase-3.0.md)

対象は予測誤差、ME、MAE、RMSE、MAPE、WAPE。開始時の main は 1551058。既存の計算関数、共通尺度の基本設計、実験からの復帰、等号の整列については Phase 3.0 の検査記録を参照した。今回は表記・表示構造・経路の変更に絞った。新しい概念、外部依存、CIは追加していない。

## 公開画面

前後とも同じ本番URL、Chromium、1363 × 960 CSS px、初期データで撮影。上2行は詳細パネルの切り出し。画像を押すと拡大できる。

|操作|3.0（e5272aa）|3.1（708640a）|
|---|---|---|
|MAPEの応用|[![before models](images/phase-3.1/before-models.jpg)](images/phase-3.1/before-models.jpg)|[![after models](images/phase-3.1/after-models.jpg)](images/phase-3.1/after-models.jpg)|
|MAEの性質|[![before theorem](images/phase-3.1/before-theorem.jpg)](images/phase-3.1/before-theorem.jpg)|[![after theorem](images/phase-3.1/after-theorem.jpg)](images/phase-3.1/after-theorem.jpg)|
|比較の線を選択|[![before atlas](images/phase-3.1/before-atlas.jpg)](images/phase-3.1/before-atlas.jpg)|[![after atlas](images/phase-3.1/after-atlas.jpg)](images/phase-3.1/after-atlas.jpg)|

## 設計判断

- [モデル比較](https://atlas-data-analytics-piset.vercel.app/#mape/use)では実績を予測と同じ列に置いた。商品A・商品Bの実績は全モデルで共通なので、上段に一度だけ表示。予測入力の下にはその商品の絶対誤差率、下段にはモデル別の評価を置く。初期表示は順位が逆転する2モデル。Model Z は比較したいときに追加できる。MAPE・WAPE間で入力を共有する。対象が明白な「3商品の誤差」の直下等に限って A・B・C を許容する。
- [性質](https://atlas-data-analytics-piset.vercel.app/#mae/A2)では、旧画面で定理より先に系の要約が目に入った。7分類（定理・命題・補題・系・事実・注記・反例）とも枠内の先頭に分類、見出し、主張を置き、必要な記号を式の前に導入。反例では主張に対応する具体的な値も枠内に残す。説明・実験は枠外、証明は折り畳み。系は別IDの枠を開く。分類の意味は「？」から確認できる。
- [地図](https://atlas-data-analytics-piset.vercel.app/)の凡例を定義・導出・比較・応用に固定。細かな関係ごとに凡例を増やさず、線の選択時に問い、要点、教材へのリンクを示す。用語を知らない場合は「問いから」も使える。関係の両方向の説明、問い、行き先は [同じレコード](../../content/relations/forecasting.js) で管理する。
- 表示対象はレイアウトに含まれる概念と両端が含まれる線。地図ごとに隣接する線の索引を一度作り、選択時は直接の関係に絞る。強調の更新には表示範囲の線を走査する。将来は分野単位にレイアウトを切り替え、地図ごとの表示本数を抑えることを想定。現段階では固定配置の1地図で、自動分割や全分野の同時描画は行わない。

## 差分の品質評価

評価は1回。実装の出力とは独立に算出した値と画面を照合した。第三者による採点や初学者の理解度測定は行っていない。

### 比較表の数値

実績は商品Aが10個、商品Bが100個。MAPE は各商品の絶対誤差率の単純平均、WAPE は絶対誤差合計を110個で割った割合。順位は表示丸め前に決める。

|モデル|予測（商品A、商品B）|絶対誤差率（同順）|絶対誤差合計|MAPE|WAPE|
|---|---|---|---:|---:|---:|
|Model X|11、120|10%、20%|21個|15%|19.09%|
|Model Y|14、105|40%、5%|9個|22.5%|8.18%|
|Model Z|12、111|20%、11%|13個|15.5%|11.82%|

本番390px幅で Model Z を追加し、3行の合計・両指標が表の通りであることを照合した。最小は MAPE が X、WAPE が Y。比較の対象とする量が異なるため順位も異なる。

### 定理と系、反例

同じ対象を等しい重みで評価する。絶対誤差を $a_i$、その平均を $m$、個数を $n>0$ とすると、平均との差の二乗の平均は $\frac{1}{n}\sum_i a_i^2-m^2$。したがって A2 の分解から、分散が非負であることを使って初めて [A3 の不等式](https://atlas-data-analytics-piset.vercel.app/#mae/A3) を得る。等号は全ての絶対誤差が同じときに限る。実験の 0、0、30 個では平均10個、分散200個²、RMSE は $\sqrt{300}$ 個で約17.32個。10、10、10個では両指標とも10個。

差分確認で [反例 P4](https://atlas-data-analytics-piset.vercel.app/#mape/P4) の説明と計算例を統一。商品ごとの率が1,000%、25%、0%なら平均は約341.67%。1商品の率と全体の指標を区別した。

## 実行結果

|範囲|確認内容と結果|
|---|---|
|ビルド・教材|`npm run build` 成功。`node --test --test-name-pattern='Content, proof\|Property prerequisites' tests/integration/content.test.js` の対象2件成功。参照先と前提関係を確認。|
|[差分検査](../../tests/browser/prototype_test.py)|ビルド後に `python tests/browser/prototype_test.py`。Chromium 320×640、390×844、1024×768、1363×960の4条件で成功。狭い2条件はタッチ操作。|
|性質・表示|6概念、7分類、共通の補題を含む掲載29件で主張の先頭配置、実験と証明の枠外配置、証明の初期折り畳みを確認。開いた状態の KaTeX エラーなし。検査対象で2pxを超える横あふれなし。|
|比較・編集|Zの追加、9,999個の入力、負値で順位を非表示、完全一致で両指標0%、WAPEへの入力保持、同点、初期化を確認。|
|探索|比較の線2本、A3への遷移、MAEの直接の関係5本、閉じた後の選択復帰、次の関係M3、「問いから」の関係8件を確認。|
|本番の尺度|390×844のMAEで実績を全て100個、予測を0、1、2個に設定。棒の幅は262.40625、259.78125、257.15625 CSS px。100対99対98の期待比からの差は各0.01px未満。平均線の左位置は3行とも329.1875px。商品名の幅が変わっても尺度を保持。|

## 公開確認

Vercel Production `dpl_7yAWDvNqYso4jWoe79Lf49E8UYCJ` は READY。公開URLで HTTP 200。公開前は3.0、公開後は3.1のローカル生成物と主要3ファイルの内容が一致。公開後の SHA-256 は以下の通り。

|ファイル|SHA-256|
|---|---|
|index.html|`0b7265b7c31709b52f1fa9f461e597c4f31894190c6d480bd0ad8a83501c3236`|
|app.js|`1e74e14ddd7773087ef7715f636dbcd6e7b5c9f21b8578978376106673e3cd5c`|
|style.css|`24b11cb3960f156b5b37811630cd34ff304c89d764460d468c30cff37a66b09b`|

実機Safari・読み上げ、初見の読者が定理と系を区別できるか、数百概念での負荷は未確認。次の検査はこの未確認範囲に限定する。
