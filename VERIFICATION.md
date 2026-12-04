# 第7回フォーム課題の確認結果

確認日：2026年12月4日

## 課題の確認

添付の「7. form.key」の「やってみよう」から、次の4項目を確認した。

1. 元のHTML・EJS・`/janken` を維持して、ラジオボタン版 `/janken2` と対応ファイルを追加する。
2. 自分のGitHubリポジトリに変更を反映し、Webブラウザで確認する。
3. input要素の `type`・`name`・`id` の働きを説明する。
4. HTMLファイルとEJSファイルの一般的な使い分けを説明する。

実装と設問の回答は [FORM_ASSIGNMENT.md](FORM_ASSIGNMENT.md) に記載した。

## 自動確認

`npm test`：14件成功、失敗0件。

| 確認した内容 | 結果 |
| --- | --- |
| 初回フォームの3つのラジオボタン、labelとの対応、初期記録 | 成功 |
| `/janken2` への直接アクセス時の初回画面への移動 | 成功 |
| プレイヤー3種 × CPU3種の全9通りの勝敗 | すべて成功 |
| 勝ちのときだけ勝利数が増え、毎回対戦数が増える | 成功 |
| 結果画面のhidden値を使った連続対戦 | 成功 |
| 不正な手、不正・負の数・小数・過大な記録、重複パラメータの拒否 | 成功 |
| 元の入力画面と `/janken` の結果画面の表示 | 成功 |

テストは実際の `app5.js` を読み、HTTP経由でExpressとEJSの応答を検証した。
テスト時だけ乱数とポートを制御しており、通常の起動時にはランダムな手を出す。

## 元のプログラムの維持

変更前の基準：`c6a232a6aeaba111c61f10d060628c9ed2cfca7b`。

- `public/janken.html`：変更前とバイト単位で一致。
- `views/janken.ejs`：変更前とバイト単位で一致。
- `app5.js`：元のすべてのルート定義が変更前と一致。待受処理の直前に `/janken2` の処理だけを追加。
- `npm start`：従来どおり `app4.js`。課題用に `npm run start:form` を追加。

`git diff --check` でも空白などの問題はなかった。

## 実際のブラウザでの確認

`npm run start:form` で8080番ポートにサーバを起動し、ブラウザから操作した。

1. 初回画面にグー・チョキ・パーが表示され、手を選んで送信できた。
2. 1戦目はグー対パーで「負け」、記録は1試合中0勝と表示された。
3. 結果画面からチョキを選んで2戦目を実行し、チョキ対グーで「負け」、2試合中0勝と表示された。
4. リセットのリンクで初回画面に戻り、3つの手が未選択になった。

![初回フォーム](docs/janken2-initial.jpg)

![2戦目の結果と次回フォーム](docs/janken2-result.jpg)

## GitHubで確認する場所

反映先：<https://github.com/hirusu-sudo/webpro_06> の `main`。

- [追加した初回フォーム](https://github.com/hirusu-sudo/webpro_06/blob/main/public/janken2.html)
- [追加した結果テンプレート](https://github.com/hirusu-sudo/webpro_06/blob/main/views/janken2.ejs)
- [設問への回答と実行方法](https://github.com/hirusu-sudo/webpro_06/blob/main/FORM_ASSIGNMENT.md)
- [変更履歴](https://github.com/hirusu-sudo/webpro_06/commits/main/)

GitHubはソースを確認する場所で、実行画面はローカルのNode.jsサーバで確認する。
