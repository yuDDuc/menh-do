import test from "node:test";
import assert from "node:assert/strict";
import { sample, analyze } from "../src/engine";
import { deepReading } from "../src/palace-depth";
const make = () => analyze(sample, "2026-12-21");
const synthetic = (names: string[], i = 3) => {
  const d = make(),
    bank = d.z.palaces.flatMap((c) => c.stars);
  const p = d.z.palaces[i];
  p.stars = names.map((n) => ({
    ...bank.find((s) => s.name === n)!,
    name: n,
    transformation: undefined,
  }));
  p.tuan = false;
  p.triet = false;
  d.patterns = [];
  return d;
};
const get = (d: ReturnType<typeof make>, k: number, i = 3) =>
  deepReading(d, i).blocks[k - 1].items;
test("All natal components, sections and traces across real charts", () => {
  const names = new Set(),
    styles = new Set(),
    seen = new Set();
  for (let y = 1901; y < 2020; y++) {
    const d = analyze({ ...sample, date: y + "-08-12" }, "2026-12-21");
    for (const p of d.z.palaces) {
      const { blocks, x } = deepReading(d, p.index);
      assert.equal(blocks.length, 10);
      assert.ok(blocks.every((b) => b.items.length));
      const claims = blocks.flatMap((b) => b.items);
      assert.ok(claims.every((c) => c.because && c.source && c.text));
      assert.equal(new Set(claims.map((c) => c.text)).size, claims.length);
      for (const s of p.stars)
        assert.ok(
          blocks[1].items.some((c) => c.title.split(" · ")[0] === s.name),
        );
      assert.doesNotMatch(
        JSON.stringify(claims),
        /undefined|NaN|\d+%|chắc chắn sẽ|TV\.local/,
      );
      names.add(p.name);
      styles.add(x.style);
      if (x.borrowed) {
        seen.add("borrow");
        assert.match(blocks[8].items[0].text, /gián tiếp/);
      }
      if (x.mixed) {
        seen.add("mixed");
        assert.ok(blocks[2].items.some((c) => c.id === "mixed"));
      }
    }
  }
  assert.equal(names.size, 12);
  assert.equal(styles.size, 6);
  assert.equal(seen.size, 2);
});
test("Same star in different houses, same house with different main and auxiliary stars", () => {
  const a = synthetic(["Tử Vi"]),
    b = synthetic(["Tử Vi"], 4);
  assert.notEqual(get(a, 2)[1].text, get(b, 2, 4)[1].text);
  assert.notEqual(get(a, 5)[0].text, get(synthetic(["Thiên Cơ"]), 5)[0].text);
  const helper = synthetic(["Tử Vi", "Tả Phù"]);
  assert.notDeepEqual(get(a, 9), get(helper, 9));
  assert.ok(get(helper, 3).some((c) => c.id === "set:delegate"));
  assert.deepEqual(
    get(synthetic(["Tử Vi", "Tả Phù", "Hữu Bật"]), 3).map((c) => c.id),
    ["set:supportLead"],
  );
});
test("Barriers, transformations and absent knowledge", () => {
  const d = synthetic(["Tử Vi", "Chưa biết"]);
  const p = d.z.palaces[3];
  assert.ok(deepReading(d, 3).missing.includes("Chưa biết"));
  const before = get(d, 9)[0].text;
  for (const key of ["tuan", "triet"] as const) {
    p[key] = true;
    assert.notEqual(before, get(d, 9)[0].text);
    p[key] = false;
  }
  assert.ok(!get(d, 3).some((c) => c.id.startsWith("transform:")));
  p.stars[0].transformation = "Hóa Khoa";
  assert.ok(get(d, 3).some((c) => c.id === "transform:Hóa Khoa"));
  assert.notEqual(before, get(d, 9)[0].text);
});
test("Opposite palace, body location and deterministic output", () => {
  const d = make(),
    p = d.z.palaces.find((p) => !p.stars.some((s) => s.kind === "major"))!;
  const i = p.index,
    orig = get(d, 9, i);
  assert.deepEqual(orig, get(d, 9, i));
  d.z.palaces[(i + 6) % 12].stars = synthetic(["Tử Vi"]).z.palaces[3].stars;
  assert.notDeepEqual(orig, get(d, 9, i));
  const links = get(d, 2, i);
  d.z.bodyPalace = d.z.bodyPalace === i ? (i + 2) % 12 : i;
  assert.notDeepEqual(links, get(d, 2, i));
});

import scenes from "../src/life-scenes.json";
test("Only the selected palace supplies scenarios and local patterns", () => {
  const d = make();
  for (const p of d.z.palaces) {
    const r = deepReading(d, p.index);
    const prose = r.blocks
      .flatMap((b) => b.items.map((c) => c.title + " " + c.text))
      .join("\n");
    for (const [name, s] of Object.entries(scenes))
      assert.equal(prose.includes(s.event), name === p.name);
    for (const c of r.blocks.flatMap((b) => b.items)) {
      if (c.id.startsWith("special:"))
        assert.ok(
          d.patterns.some(
            (n) => n.palaceIndex === p.index && "special:" + n.name === c.id,
          ),
        );
      if (c.id === "element") assert.ok(p.isLife);
    }
  }
});
