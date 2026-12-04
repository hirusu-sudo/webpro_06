const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { once } = require("node:events");
const express = require("express");

const root = path.resolve(__dirname, "..");
let server;
let base;
let randomValue = 0;

before(async () => {
  // 実際の app5.js を読み、テスト中だけ乱数と待受ポートを固定する。
  // 本番の /janken2 と同じ Express の経路・EJS・HTTP 応答を検証する。
  const expressForTest = () => {
    const app = express();
    app.set("views", path.join(root, "views"));
    app.listen = (_port, callback) => {
      server = require("node:http").createServer(app);
      return server.listen(0, "127.0.0.1", callback);
    };
    return app;
  };
  expressForTest.static = express.static;
  vm.runInNewContext(readFileSync(path.join(root, "app5.js"), "utf8"), {
    require: (name) => name === "express" ? expressForTest : require(name),
    __dirname: root,
    console: { log() {} },
    Math: Object.assign(Object.create(Math), { random: () => randomValue })
  }, { filename: "app5.js" });
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

test("初回フォームに3つのラジオボタンと初期値がある", async () => {
  const response = await fetch(base + "/public/janken2.html");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.equal((html.match(/type="radio"/g) || []).length, 3);
  assert.equal((html.match(/name="hand"/g) || []).length, 3);
  for (const id of ["hand-rock", "hand-scissors", "hand-paper"]) {
    assert.match(html, new RegExp(`id="${id}"`));
    assert.match(html, new RegExp(`for="${id}"`));
  }
  assert.match(html, /action="\/janken2" method="get"/);
  assert.match(html, /name="win" value="0"/);
  assert.match(html, /name="total" value="0"/);
  assert.doesNotMatch(html, /type="text"/);
});

test("手なしで /janken2 を開くと初回フォームに移動する", async () => {
  const response = await fetch(base + "/janken2", { redirect: "manual" });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/public/janken2.html");
});

const hands = ["グー", "チョキ", "パー"];
const expected = [
  ["あいこ", "勝ち", "負け"],
  ["負け", "あいこ", "勝ち"],
  ["勝ち", "負け", "あいこ"]
];
for (let player = 0; player < hands.length; player++) {
  for (let cpu = 0; cpu < hands.length; cpu++) {
    test(`${hands[player]} 対 ${hands[cpu]}：${expected[player][cpu]}`, async () => {
      randomValue = (cpu + 0.5) / 3;
      const query = new URLSearchParams({ hand: hands[player], win: "2", total: "5" });
      const response = await fetch(base + "/janken2?" + query);
      const html = await response.text();
      const wins = expected[player][cpu] === "勝ち" ? 3 : 2;
      assert.equal(response.status, 200);
      assert.match(html, new RegExp(`あなたの手は${hands[player]}です`));
      assert.match(html, new RegExp(`コンピュータは${hands[cpu]}です`));
      assert.match(html, new RegExp(`判定：${expected[player][cpu]}`));
      assert.match(html, new RegExp(`現在6試合中${wins}勝`));
      assert.match(html, new RegExp(`name="win" value="${wins}"`));
      assert.match(html, /name="total" value="6"/);
      assert.equal((html.match(/type="radio"/g) || []).length, 3);
      assert.equal((html.match(/required checked/g) || []).length, 1);
      assert.doesNotMatch(html, /<%|NaN|undefined/);
    });
  }
}

test("連続対戦で結果フォームの記録を引き継げる", async () => {
  randomValue = 0.5; // CPUはチョキ
  const first = await fetch(base + "/janken2?" + new URLSearchParams({ hand: "グー" }));
  const firstHtml = await first.text();
  const win = firstHtml.match(/name="win" value="(\d+)"/)[1];
  const total = firstHtml.match(/name="total" value="(\d+)"/)[1];
  const next = await fetch(base + "/janken2?" + new URLSearchParams({ hand: "チョキ", win, total }));
  assert.match(await next.text(), /現在2試合中1勝/);
});

test("不正な手や記録を400で拒否する", async () => {
  const invalid = [
    { hand: "石" }, { hand: "" }, { hand: "<script>alert(1)</script>" },
    { hand: "グー", win: "abc" }, { hand: "グー", total: "-1" },
    { hand: "グー", total: "1.5" }, { hand: "グー", win: "2", total: "1" },
    { hand: "グー", total: "9007199254740991" }, { hand: "グー", total: "" }
  ];
  for (const query of invalid) {
    const response = await fetch(base + "/janken2?" + new URLSearchParams(query));
    const html = await response.text();
    assert.equal(response.status, 400, JSON.stringify(query));
    assert.match(html, /最初から遊ぶ/);
    assert.doesNotMatch(html, /<script>|NaN/);
  }
  const repeated = await fetch(base + "/janken2?hand=" + encodeURIComponent("グー") + "&win=0&win=1");
  assert.equal(repeated.status, 400);
});

test("元の /janken と元の入力フォームも表示できる", async () => {
  const original = await fetch(base + "/public/janken.html");
  assert.equal(original.status, 200);
  assert.match(await original.text(), /type="text" name="hand"/);
  const result = await fetch(base + "/janken?" + new URLSearchParams({ hand: "グー", win: "0", total: "0" }));
  assert.equal(result.status, 200);
  assert.match(await result.text(), /type="text" name="hand"/);
});
