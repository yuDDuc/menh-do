import test from "node:test";
import assert from "node:assert/strict";
import { analyze, sample, facts } from "../src/engine";
import { graph, palace, spread } from "../src/interpret";
import { deck } from "../src/readings";
import { infer } from "../src/infer";
import rules from "../src/tuvi.json";
import waite from "../src/waite.json";
import { chart } from "../src/chart";
import { seal, unseal } from "../src/backup";
test("Privacy boundaries", async () => {
  const p = {
    ...sample,
    name: "Kiểm thử abc@example.com 0123456789",
    place: "Nơi riêng",
  };
  const d = analyze(p, "2026-01-15"),
    svg = chart(d);
  for (const token of [
    p.name,
    p.place,
    p.time,
    p.date,
    "1995",
    "tuổi mụ",
    d.z.yinYang,
    "Giờ sinh",
    "Năm sinh",
    "abc@example.com",
    "0123456789",
  ])
    assert(!(facts(d) + svg).includes(token), token);
  assert.equal(chart(analyze({ ...sample, name: "X" }, "2026-01-15")), svg);
  const encrypted = await seal([p], "test-password");
  assert(!encrypted.includes(p.date));
  assert.deepEqual(await unseal(encrypted, "test-password"), [p]);
  await assert.rejects(unseal(encrypted, "incorrect!"));
  assert.deepEqual(await unseal(JSON.stringify([p]), ""), [p]);
});
test("Graph, time layers and stable inference", () => {
  const a = analyze(sample, "2025-06-01"),
    b = analyze(sample, "2026-06-01");
  for (let i = 0; i < 12; i++) {
    assert.equal(graph(graph(i).pair).pair, i);
    assert.equal(graph(graph(i).opposite).opposite, i);
    const r = palace(a, i);
    assert.deepEqual(r, palace(a, i));
    assert.equal(new Set(r.map((x) => x.text)).size, r.length);
    assert(r.every((x) => x.rule.source && !x.text.includes("undefined")));
    assert(r.some((x) => x.status === "Suy diễn"));
    assert.deepEqual(a.z.palaces[i].stars, b.z.palaces[i].stars);
    assert.notDeepEqual(r, palace(b, i));
  }
});
test("Rule exclusions and conflict", () => {
  const f = {
    mao: "Mệnh tại Mão",
    "star.Cự Môn": "Cự Môn",
    "star.Thiên Cơ": "Thiên Cơ",
  };
  const r = rules[0];
  assert.equal(infer("NN", f, rules, ["cuco"])[0].status, "Trực tiếp");
  assert.equal(
    infer("NN", { ...f, giap: "can Giáp" }, rules, ["cuco"])[0].status,
    "Ngoại lệ",
  );
  assert.equal(infer("NN", { mao: "Mão" }, rules, ["cuco"]).length, 0);
  assert.equal(infer("NN", f, [{ ...r, verified: false }]).length, 0);
  assert.equal(infer("Waite", f, rules).length, 0);
  assert.equal(
    infer("NN", f, [r, { ...r, result: { ...r.result, value: "no" } }])[0]
      .status,
    "Mâu thuẫn",
  );
});
test("Waite deck, positions, direction and repeated ranks", () => {
  assert.equal(waite.cards.length, 78);
  const card = (i: number, reverse = false) => ({ ...deck[i], reverse });
  const read = (i: number, j: number, reverse = false) =>
    spread(
      [card(i), card(j, reverse), card(j === 3 ? 4 : 3)],
      "Học tập",
      "Tháng này",
    );
  assert(read(22, 36).some((x) => x.rule.id === "W.repeat"));
  assert(!read(22, 36, true).some((x) => x.rule.id === "W.repeat"));
  assert.notDeepEqual(read(22, 36), read(36, 22));
  assert(
    read(22, 37, true).some(
      (x) =>
        x.rule.id === "W.at1" &&
        x.rule.source.includes("III.4") &&
        x.text.includes("đam mê"),
    ),
  );
  for (let i = 0; i < 78; i++)
    assert(
      read(i === 0 ? 1 : 0, i, true).some(
        (x) =>
          x.rule.id === "W.at1" &&
          x.status !== "Ngoại lệ" &&
          x.text.includes(waite.cards[i].down),
      ),
    );
});
