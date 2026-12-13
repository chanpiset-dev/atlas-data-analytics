# Phase 3.6　本番公開の検証

2026年12月13日。公開版は7分野39概念。固定候補 [`7d2e853`](https://github.com/chanpiset-dev/atlas-data-analytics/commit/7d2e8534205df3b8501524e16062ce2807d4415d) から、[独立品質レビュー](phase-3.6-independent-review.md) の7件を修正して再検証した。

| 項目 | 結果 |
|---|---|
| 承認・配信したソース | [`f0d9f95fcb715bd5e7ba89b40f0c71fa1df91bb1`](https://github.com/chanpiset-dev/atlas-data-analytics/commit/f0d9f95fcb715bd5e7ba89b40f0c71fa1df91bb1) |
| Vercel | `dpl_HSqTksdTmoXscvchcjb683XP9nM3`、production / READY。ビルド約5.1秒 |
| 公開URL | [Atlas of Data Analytics](https://atlas-data-analytics-piset.vercel.app/) |
| ソースの照合 | 承認済みコミットから抽出したビルド入力と、Vercelが取り込んだ114ファイルのSHA-1が全件一致 |
| 配信物の照合 | 公開URLから取得した65ファイルが、承認済みソースをローカルで生成した65ファイルと全件バイト一致 |
| 画面 | Chromium 158、390×844と1240×790 CSS px、日本語ロケールで公開版の前後を比較 |

## 本番応答の照合

| 配信物 | バイト数 | SHA-256 |
|---|---:|---|
| index.html | 3,951 | `eb6a236a96ace69f90077deafd6849e72d1440aee8d68e54da3ddfcb24ecc10c` |
| app.js | 628,276 | `a2fa064669608f7fde1bc7c00139327152b1ac80b11f9e2b5281d52c4686523b` |
| style.css | 45,018 | `ca99f0b66348dcfd0b1fa56200eec9a26ffcd0d161aa51ef3ac452e15cf5add0` |

ブラウザ側の直接接続に制約があったため、公開URLのHTTP応答を取得し、同じURL上でそのバイト列をChromiumに渡した。両画面幅で39概念の一覧、検索からの分位予測、80%の30個から50%の20個への変更、検索への復帰、加重平均・期待値・中心極限定理、既存のMAEの性質への直接URLを確認した。コンソールのページエラーは0件。

## 同条件での画面比較

| 画面幅 | 公開前 | 公開後 |
|---|---|---|
| 390 CSS px | [星図・2分野9概念](images/phase-3.6/before-390.jpg) | [星図・7分野39概念](images/phase-3.6/after-390.jpg) |
| 1240 CSS px | [星図・2分野9概念](images/phase-3.6/before-1240.jpg) | [星図・7分野39概念](images/phase-3.6/after-1240.jpg) |

実機Safari、読み上げ、初見の理解度は未確認。
