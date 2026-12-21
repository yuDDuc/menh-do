import test from "node:test";
import assert from "node:assert/strict";
import { analyze, sample } from "../src/engine";
import { chart } from "../src/chart";
import { palaceRules } from "../src/palace-rules";
import { composePalace } from "../src/palace-copy";
import profiles from "../src/palace-traits.json";
const read = (d: ReturnType<typeof analyze>, i: number, l = 1) =>
  composePalace(palaceRules(d, i), l);
const prose = (d: ReturnType<typeof analyze>, i: number) =>
  read(d, i)
    .flatMap((s) => s.paragraphs)
    .join(" ");
test("Twelve domains, 14 main stars and 24 pairs, traceable and stable across generated charts", () => {
  const keys = new Set<string>(),
    topics = new Set(),
    statuses = new Set(),
    transforms = new Set();
  let empty = 0,
    mixed = 0;
  for (let y = 1901; y < 2020; y++) {
    const d = analyze({ ...sample, date: y + "-08-12" }, "2026-12-21");
    for (const p of d.z.palaces) {
      const x = palaceRules(d, p.index);
      assert(x.trait && x.style);
      topics.add(p.name);
      if (x.borrowed) {
        empty++;
        assert.notEqual(x.p, x.base);
        assert.equal(x.strength, "indirect");
      }
      if (x.mixed) mixed++;
      keys.add(
        x.main
          .map((s) => s.name)
          .sort()
          .join("+"),
      );
      x.main.forEach((s) => statuses.add(s.brightness));
      x.changes.forEach((c) => transforms.add(c.type));
      for (const l of [0, 1, 2]) {
        const r = composePalace(x, l);
        assert.equal(r.length, 5);
        const lines = r.flatMap((s) => s.paragraphs);
        assert.equal(new Set(lines).size, lines.length);
        assert(r.every((v) => v.sources.length && v.why.length));
        assert.doesNotMatch(JSON.stringify(r), /undefined|\[object|TV\.|\{\{/);
        assert.doesNotMatch(
          lines.join(" "),
          /chính tinh|tam phương|tứ chính|đồng cung|Hóa (Khoa|Lộc|Quyền|Kỵ)|vô chính diệu|sát tinh|tuổi thọ|vô sinh|bệnh tật/i,
        );
        assert.deepEqual(r, composePalace(x, l));
      }
    }
  }
  assert.deepEqual([...keys].sort(), Object.keys(profiles).sort());
  assert.equal(topics.size, 12);
  assert.equal(transforms.size, 4);
  assert.equal(statuses.size, 5);
  assert(empty && mixed);
});
test("Controlled changes to actual palace facts modify the interpretation", () => {
  const d = analyze(sample, "2026-12-21"),
    i = d.z.lifePalace,
    p = d.z.palaces[i];
  p.tuan = p.triet = false;
  const s = p.stars.find((s) => s.kind === "major")!;
  s.brightness = "Miếu";
  const orig = prose(d, i);
  for (const flag of ["tuan", "triet"] as const) {
    p[flag] = true;
    assert.notEqual(prose(d, i), orig);
    p[flag] = false;
    assert.equal(prose(d, i), orig);
  }
  s.brightness = "Hãm";
  assert.notEqual(prose(d, i), orig);
  s.brightness = "Miếu";
  s.name = "Tử Vi";
  const solo = prose(d, i);
  assert.notEqual(solo, orig);
  p.stars.push({ ...s, name: "Thiên Tướng" });
  assert.notEqual(prose(d, i), solo);
  s.transformation = "Hóa Khoa";
  assert.match(prose(d, i), /ghi nhận/);
  s.transformation = "Hóa Kỵ";
  assert.doesNotMatch(prose(d, i), /ghi nhận qua điều/);
  assert.match(prose(d, i), /quay đi quay lại/);
});
test("Same main star, distinct context. Original and shared charts render Water in blue", () => {
  const d = analyze({ ...sample, date: "1983-07-19", time: "12:00" });
  for (const show of [true, false]) {
    const svg = chart(d, 0, show);
    assert.match(svg, /fill="#065BC4"[^>]*>Thủy<\/text>/);
    assert.match(svg, /fill="#065BC4"[^>]*>\+Thủy</);
    assert.match(svg, /fill="#065BC4"[^>]*>[^<>]*THIÊN ĐỒNG/);
    if (show) assert.match(svg, /Đại Hải <tspan fill="#065BC4">Thủy/);
  }
  const major = d.z.palaces
    .flatMap((p) => p.stars)
    .find((s) => s.kind === "major")!;
  const set = new Set();
  for (const p of d.z.palaces) {
    p.stars = [...p.stars.filter((s) => s.kind !== "major"), major];
    set.add(read(d, p.index)[1].paragraphs[1]);
  }
  assert.equal(set.size, 12);
});
