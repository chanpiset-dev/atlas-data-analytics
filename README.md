# Atlas of Data Analytics

[公開版](https://atlas-data-analytics-piset.vercel.app/) · [MAEの性質を開く](https://atlas-data-analytics-piset.vercel.app/#mae/A2) · [開発計画](docs/roadmap.md)

予測評価、記述統計、集計と重み、記述分布、確率の基礎、同時分布と標本、時系列と分布予測の評価の7分野・39概念を、星図と一覧から探索できます。分野名で[予測評価](https://atlas-data-analytics-piset.vercel.app/#map/forecasting)や[記述統計](https://atlas-data-analytics-piset.vercel.app/#map/descriptive)の地図、星で概念、分野をつなぐ問いで性質を開きます。検索はどの地図でも全分野が対象です。実績や誤差を別の地図へコピーして調べても、元の予測は変わりません。

[算術平均](https://atlas-data-analytics-piset.vercel.app/#mean) · [中央値](https://atlas-data-analytics-piset.vercel.app/#median) · [分散（記述）](https://atlas-data-analytics-piset.vercel.app/#variance)

[同じMAEで調整費を比べる](https://atlas-data-analytics-piset.vercel.app/#mae/use) · [計算を追う](https://atlas-data-analytics-piset.vercel.app/#mae/worked) · [確認問題](https://atlas-data-analytics-piset.vercel.app/#mae/quiz)

全39概念は「定義」から開きます。定義の固定比較を読んでから実験や応用に進めます。具体例は実験中の入力とは独立したデータで計算を追います。

## どこを編集するか

| 目的 | 入口 |
|---|---|
| 定義・具体例の説明・応用・ミニ問題 | [content/concepts/forecasting/](content/concepts/forecasting/) の各概念。例は [MAE](content/concepts/forecasting/mae/index.js) |
| 記述統計の教材とデータ例 | [概念別の原稿](content/concepts/descriptive/) · [実験の設定](src/experiments/series.js) |
| 証明・記号・概念間の関係 | [content/properties/](content/properties/) · [content/glossary/](content/glossary/) · [content/relations/](content/relations/) |
| 指標の式や実験条件 | [src/mathematics/](src/mathematics/) · [src/experiments/](src/experiments/) |
| 星図・配置・検索 | [src/atlas/](src/atlas/) |
| 詳細パネル・数式描画・グラフ | [src/components/](src/components/) · [src/visualizations/](src/visualizations/) |
| 起動・URL・教材の登録・表示形式 | [src/main.js](src/main.js) · [src/core/](src/core/) |
| HTML・デザイン | [src/index.html](src/index.html) · [src/styles/](src/styles/) |
| ビルド・テスト・設計資料 | [scripts/](scripts/) · [tests/](tests/) · [docs/](docs/) |

## 依存関係

矢印は利用する側から参照先へ向きます。主要経路を示しています。

```mermaid
flowchart TD
  entry[main.js] --> map[atlas]
  entry --> route[core/router]
  entry --> ui[components]
  route --> reg[core/registry]
  map --> data[content]
  ui --> reg
  reg --> data
  ui --> lab[experiments]
  ui --> plot[visualizations]
  ui --> calc[mathematics]
  plot --> calc
```

## ローカル開発

Node.js 22 または24と npm を使います。検証環境は Node.js 24。リポジトリ直下で実行してください。

```sh
npm ci --ignore-scripts
npm test
npm run build
python -m http.server 8000 --directory public --bind 127.0.0.1
```

[ローカル表示](http://127.0.0.1:8000/) を開きます。ビルド後は public/index.html の直接起動も可能です。変更後に再ビルドしてください。public/ はビルドごとに作り直す生成物です。

ブラウザ検査には Python と Playwright が必要です。初回は専用の仮想環境で次を実行します。

```sh
python -m pip install playwright
python -m playwright install chromium
npm run test:browser
```

既存の Chromium を使う場合は環境変数 CHROMIUM_PATH で実行ファイルを指定できます。[Phase 2.8の検証記録](docs/reviews/phase-2.8-verification.md)

命名・モデル比較・性質の枠・地図の差分検査はビルド後に `python tests/browser/prototype_test.py` を実行します。作業手順は [AGENTS.md](AGENTS.md) を参照してください。

星図・一覧・検索・履歴の検査はビルド後に `python tests/browser/universe_test.py` を実行します。

記述統計と地図間の移動はビルド後に `node --test tests/unit/descriptive.test.js tests/integration/content.test.js` と `python tests/browser/expansion_test.py` で検査できます。

全39概念の定義・実験・具体例・性質・応用・問題の導線は、ビルド後に `python tests/browser/reader_lessons_test.py` で検査できます。

## 開発資料

[構成と依存](docs/architecture.md) · [教材の執筆](docs/authoring-guide.md) · [数学の規約](docs/mathematical-standards.md) · [デザイン](docs/design-system.md) · [レビュー一覧](docs/reviews/)

[教科書第5章](https://github.com/chanpiset-dev/data-analytics-foundation/blob/main/book/05-metrics.qmd) の指標を対象としています。配布する [KaTeX 0.16.22](https://github.com/KaTeX/KaTeX/blob/v0.16.22/LICENSE) のMITライセンスはビルドに同梱します。[esbuild 0.25.12](https://github.com/evanw/esbuild/blob/v0.25.12/LICENSE.md) はMITライセンスのビルド用依存です。
