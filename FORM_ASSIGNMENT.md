# 第7回「formとクエリパラメータ」課題

## (1) ラジオボタンによるじゃんけん

`app5.js` に `GET /janken2` を追加した。初回フォームは
`public/janken2.html`、対戦結果と次回フォームは `views/janken2.ejs` である。
グー・チョキ・パーをラジオボタンで選び、サーバで勝敗を判定する。
勝ったときに勝利数を1増やし、勝敗にかかわらず対戦数を1増やす。
次回のフォームに hidden の `win` と `total` を埋め込み、対戦記録を引き継ぐ。

元の `public/janken.html`、`views/janken.ejs` と、`app5.js` の `/janken` の処理は維持した。
元の `/janken` は教材の未完成例で常に「勝ち」とする処理なので、そのまま残している。
今回追加した `/janken2` では、勝ち・負け・あいこのすべてを判定する。

### 起動と実行

Node.js 20以上を用意し、このリポジトリのディレクトリで実行する。

```sh
npm ci
npm run start:form
```

ブラウザで <http://localhost:8080/public/janken2.html> を開く。
`http://localhost:8080/janken2` から開いても初回フォームに移動する。
`npm start` は既存の `app4.js` を起動する設定を維持している。

1. 手を1つ選び「じゃんけん ポン」を押す。
2. 自分とコンピュータの手、判定、対戦数と勝利数を確認する。
3. 結果画面で次の手を選び、続けて対戦する。
4. 「記録をリセットして最初から遊ぶ」で初期状態に戻る。

## (2) リポジトリへの反映と確認

反映先は <https://github.com/hirusu-sudo/webpro_06>。
実際のテスト結果、元ファイルの比較、ブラウザでの確認と反映結果は
[VERIFICATION.md](VERIFICATION.md) に記録する。

GitHubのファイル画面ではソースコードを確認できる。
じゃんけんの実行には Node.js サーバの起動が必要である。

## (3) input要素の type・name・id の働き

| 属性 | 働き | 今回の例 |
| --- | --- | --- |
| `type` | 入力部品の種類と振る舞いを指定する。 | `type="radio"` は択一のラジオボタン、`type="hidden"` は画面に見せず値を送る欄。 |
| `name` | フォーム送信時の項目名になる。同一フォームのラジオボタンは同じ名前で1つのグループを作る。 | 3つの手はすべて `name="hand"`。選択された手の `value` が送信され、サーバは `req.query.hand` で受け取る。 |
| `id` | 文書内で要素を一意に識別し、label・CSS・JavaScriptなどから参照する。 | `id="hand-rock"` と `label for="hand-rock"` を対応させると、ラベルを押してもグーを選択できる。 |

```html
<input type="radio" name="hand" id="hand-rock" value="グー" required>
<label for="hand-rock">グー</label>
```

この入力を選ぶと、GET送信時に `hand=グー` がクエリに含まれる。
`id` は送信項目名にはならず、`name` と役割が異なる。
各ラジオボタンの `name` は共通にし、`id` と `value` は手ごとに変える。
`required` によって未選択での送信を防ぐ。
サーバでも値を確認し、不正な手や対戦数はHTTP 400で拒否する。

根拠：[HTML Standardのinputとtype](https://html.spec.whatwg.org/multipage/input.html#the-input-element)、
[name属性](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#attr-fe-name)、
[id属性](https://html.spec.whatwg.org/multipage/dom.html#the-id-attribute)。

## (4) HTMLファイルとEJSファイルの使い分け

HTMLファイルは、サーバで値を埋め込む必要のないページを、そのまま配信する場合に使う。
この課題の初回フォームは内容が固定されているので、`public/janken2.html` を
Expressの静的ファイル配信で表示する。

EJSファイルは、サーバの計算結果や取得したデータを埋め込み、HTMLを生成する場合に使う。
この課題では手・勝敗・対戦記録が毎回変わるため、`res.render("janken2", display)` に相当する処理で
`views/janken2.ejs` へデータを渡す。EJSの `<%= win %>` などの箇所を実際の値に置き換え、
生成したHTMLをブラウザに送る。ブラウザは受け取ったHTMLを表示する。

どちらにもフォームを含められる。ページにフォームがあるかどうかではなく、
サーバで動的に値を埋め込む必要があるかを基準に使い分ける。
JavaScriptで表示を変えるHTMLや、EJSで初回フォームを生成する構成も可能である。
今回の実装は、資料の「初回HTML → 判定処理 → 結果EJS」という構成に沿っている。

根拠：[Expressのテンプレートエンジン](https://expressjs.com/en/guide/using-template-engines/)、
[EJS公式ドキュメント](https://ejs.co/)。

## 自動テスト

```sh
npm test
```

本番と同じ `app5.js` を使い、テスト中だけ待受ポートと乱数を制御する。
全9通りの組み合わせ、記録の引き継ぎ、不正入力、元の画面の表示を確認する。
対戦記録は教材の指定どおり、ブラウザから hidden 値で送信する学習用の構成である。
ユーザーごとの記録をサーバで永続保存する機能は含まない。
