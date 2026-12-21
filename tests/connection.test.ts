import test from "node:test";
import assert from "node:assert/strict";
import { mcp } from "../src/worker";
import { deck } from "../src/readings";
import { spread, palace } from "../src/interpret";
import { analyze, sample } from "../src/engine";
import { contextFor } from "../src/context";
import { infer } from "../src/infer";
import { book, readHex } from "../src/oracles";
import rules from "../src/tuvi.json";
const card = (i: number, reverse = false) => ({ ...deck[i], reverse });
async function rpc(name: string, args: unknown) {
  const res = await mcp(
    new Request("https://example.com/mcp", {
      method: "POST",
      body: JSON.stringify({
        method: "tools/call",
        id: 2,
        params: { name, arguments: args },
      }),
    }),
  );
  return (await res.json()).result;
}
test("All hexagrams, moving lines and plugin", async () => {
  assert.equal(book.length, 64);
  for (let i = 1; i <= 64; i++) {
    const h = book[i - 1];
    assert(readHex(i).includes(h.name));
    assert(
      readHex(i, [1, 2, 3, 4, 5, 6]).includes(
        "Quẻ biến " + book[h.raw.opposite - 1].name,
      ),
    );
  }
  assert(
    (await rpc("tra_que", { number: 1, moving: [1] })).content[0].text.includes(
      "Thiên Phong Cấu",
    ),
  );
  for (const bad of [
    { number: 0 },
    { number: 65 },
    { number: 2, moving: [1, 1] },
    { number: 1, moving: [0] },
  ])
    assert((await rpc("tra_que", bad)).isError);
});
test("No raw user data in per-tool summaries or selected palace", async () => {
  const d = analyze(
    { ...sample, name: "Bảo Mật 0934567891", place: "Địa điểm riêng" },
    "2026-12-21",
  );
  for (const id of [
    "tuvi",
    "menh",
    "so",
    "battu",
    "hop",
    "ten",
    "han",
    "sao",
    "nghe",
    "phongthuy",
  ]) {
    const ctx = contextFor(d, id, 0);
    assert(
      !/Bảo Mật|0934567891|Địa điểm riêng|1995|09:30|Âm Nữ|tuổi mụ/.test(ctx),
    );
  }
  const r = await rpc("lap_la_so", { ...sample, palace: "Điền Trạch" });
  assert.match(r.content[0].text, /Đang đọc cung Điền Trạch/);
  assert.doesNotMatch(r.content[0].text, /Minh An|1995|09:30|Hà Nội/);
});
test("Waite sequence, exceptions and plugin", async () => {
  const rows = (a: number, b: number) =>
    spread([card(a), card(b), card(2)], "Công việc", "Tuần này");
  assert(rows(32, 46).some((x) => x.rule.id === "W.pages0"));
  assert(!rows(46, 32).some((x) => x.rule.id === "W.pages0"));
  assert.throws(() => rows(32, 32));
  const cards = [card(42, true), card(38), card(0)];
  assert(
    (await rpc("luan_tarot", { cards })).content[0].text.includes(
      "Seven of Cups",
    ),
  );
  assert(
    (await rpc("luan_tarot", { cards: [card(1), card(1), card(2)] })).isError,
  );
  assert((await rpc("luan_tarot", { cards, topic: "private input" })).isError);
  for (let i = 0; i < 78; i++)
    for (const rev of [true, false]) {
      const cs = [card(i, rev), card((i + 1) % 78), card((i + 2) % 78)];
      const r = spread(cs, "Gia đình", "Tháng sau");
      assert(r.some((x) => x.rule.type === "Kết luận"));
      assert(r.every((x) => !/[{}]|undefined/.test(x.text)));
      assert.deepEqual(r, spread(cs, "Gia đình", "Tháng sau"));
    }
});
test("Derived conflict cannot leak downstream under rule permutations", () => {
  const make = (id: string, key: string, all: string[]) => ({
    ...rules[0],
    id,
    all,
    exceptions: [],
    result: { key, value: id, template: id },
  });
  const r = [
    make("early", "x", ["input"]),
    make("later", "x", ["y"]),
    make("proof", "y", ["input"]),
    make("blocked", "z", ["x"]),
  ];
  for (const order of [r, [...r].reverse()]) {
    const rows = infer("NN", { input: "data" }, order, ["z"]);
    assert(rows.some((x) => x.status === "Mâu thuẫn" && x.conflicts.length));
    assert(!rows.some((x) => x.rule.id === "blocked"));
  }
});
test("New pattern checks agree with Nhật Nguyệt for generated charts", () => {
  let seen = 0;
  for (let m = 1; m <= 12; m++)
    for (let h = 0; h < 24; h += 2) {
      const d = analyze(
        {
          ...sample,
          date: "1995-" + String(m).padStart(2, "0") + "-15",
          time: String(h).padStart(2, "0") + ":30",
        },
        "2026-12-20",
      );
      const rows = palace(d, d.z.lifePalace);
      for (const [id, name] of [
        ["TV.guard", "Nhật Nguyệt giáp Mệnh"],
        ["TV.CuCo", "Cự Cơ cư Mão"],
      ]) {
        const matched = d.patterns.some((x) => x.name === name);
        if (matched) seen++;
        assert.equal(
          rows.some((x) => x.rule.id === id && x.status !== "Ngoại lệ"),
          matched,
        );
      }
    }
  assert(seen > 0);
});
