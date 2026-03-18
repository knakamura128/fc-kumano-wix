# FC熊野 試合結果モジュール

このフォルダは、Excelの試合結果をWixへ反映するための最小構成です。  
目的は次の2つです。

- `xlsx` を置いてボタン1回でWixに反映する
- トップページと試合結果ページの両方で、PC/スマホ見やすい同一モジュールを表示する

## 1. ローカル運用フロー

### 置き場所

- ローカル運用: `/Users/kazuhiro/Documents/kumano-result-games/2026/FC熊野試合結果2026.xlsx`
- Google Drive運用: Drive for desktopで同期した `.xlsx` のフルパスを `wix-publish.env` の `SOURCE_XLSX` に指定

### 実行方法

1. `2026/wix-publish.env.example` をコピーして `2026/wix-publish.env` を作る
2. `SOURCE_XLSX` と `WIX_API_TOKEN` を設定する
3. `2026/publish-results.command` をダブルクリックする

処理内容:

1. Excelを依存なしで読み込む
2. `2026/generated/match-results-2026.json` を作る
3. `https://www.fc-kumano.com/_functions/updateMatchResults` にPOSTする

## 2. Wix側の初回セットアップ

### A. コンテンツコレクション作成

Content Managerで `MatchResults` コレクションを作成し、以下のフィールドを追加します。

- `title` Text
- `season` Number
- `categoryKey` Text
- `categoryLabel` Text
- `date` Text
- `dateIso` Text
- `matchName` Text
- `grade` Text
- `opponent` Text
- `score` Text
- `result` Text
- `scorer` Text
- `updatedAtText` Text

権限は、フロントで読めるよう `Read: Anyone`、作成更新削除は `Admin` のままで構いません。  
書き込みは `backend/http-functions.js` が `suppressAuth` で実行します。

### B. HTTP Functions

`2026/wix/backend/http-functions.js` の中身を、Wixの `Backend > http-functions.js` に貼り付けます。

次に、Wix Secrets Manager に `MATCH_RESULTS_API_TOKEN` を作成してください。  
ここには十分長いランダム文字列を使ってください。

### C. 表示モジュール

トップページと試合結果ページの両方で、年間スケジュールの下に以下を追加します。

1. `埋め込みコード > HTML iframe` を追加
2. 要素IDを `htmlResultsWidget` に変更
3. 高さをひとまず `900px` 前後に設定
4. `2026/wix/html/match-results-widget.html` の内容をHTML側へ貼り付け

### D. ページコード

Wixの `Public` に `match-results-module.js` を作成し、`2026/wix/site/match-results-module.js` を貼り付けます。

そのうえで、トップページと試合結果ページのコードに以下を貼ります。

トップページ用:

```js
import { mountMatchResultsWidget } from 'public/match-results-module';

$w.onReady(async function () {
  await mountMatchResultsWidget('#htmlResultsWidget', 2026, {
    mode: 'compact',
    limit: 10,
    moreLink: 'https://www.fc-kumano.com/%E8%A9%A6%E5%90%88%E7%B5%90%E6%9E%9C',
  });
});
```

試合結果ページ用:

```js
import { mountMatchResultsWidget } from 'public/match-results-module';

$w.onReady(async function () {
  await mountMatchResultsWidget('#htmlResultsWidget', 2026, {
    mode: 'full',
  });
});
```

## 3. デザイン方針

今回のモジュールは次の表示を前提にしています。

- 上部に3タブ: `高学年 / 中学年 / 低学年`
- 公開サイトに合わせて `白ベース + 濃グレー + 控えめな無彩色アクセント` に調整
- トップページ: 各タブ先頭10件だけ表示し、`試合結果ページを見る` へ誘導
- PC: 横スクロール不要の見出し付きテーブル
- スマホ: 1試合1カードの縦並び表示
- 勝敗: `◯ / △ / ●` を色付きバッジ化
- トップページと試合結果ページで同じ見た目を使い回し

Wix標準テーブルだけで組むより、スマホでかなり読みやすくなります。

## 4. 今回のファイル

- `scripts/build_match_results.py`: ExcelをJSONへ変換
- `scripts/publish_results.py`: JSON生成とWix POST
- `publish-results.command`: ダブルクリック実行用
- `wix/backend/http-functions.js`: Wix受信API
- `wix/site/match-results-module.js`: Wixページ側ローダー
- `wix/html/match-results-widget.html`: レスポンシブ表示本体

## 5. 次に必要なもの

Wixへ実際に反映するには、次のどちらかが必要です。

- あなたがWixへ上記コードを貼る
- もしくは次回、Googleログイン情報を受け取ってこちらでWix編集作業まで進める

ログイン情報が来れば、次は実サイトの配置と見た目調整まで進められます。
