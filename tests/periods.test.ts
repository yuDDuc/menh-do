import test from "node:test";
import assert from "node:assert/strict";
import { analyze, sample } from "../src/engine";
import { periodReading, timeLayers } from "../src/periods";
test("Tết changes annual data without moving natal stars", () => {
  const a = analyze(sample, "2026-02-16"),
    b = analyze(sample, "2026-02-17");
  assert.deepEqual([a.viewLunar.year, b.viewLunar.year], [2025, 2026]);
  assert.deepEqual(
    [a.luck.yearPillar, b.luck.yearPillar],
    ["Ất Tỵ", "Bính Ngọ"],
  );
  assert.equal(a.luck.age + 1, b.luck.age);
  assert.deepEqual(a.z.palaces, b.z.palaces);
  for (const d of [a, b]) {
    const layers = timeLayers(d);
    assert.deepEqual(
      layers.map((x) => x.key),
      ["year", "minor", "month", "decade"],
    );
    for (const layer of layers) {
      const rows = periodReading(d, layer.key);
      assert.ok(
        rows.some(
          (x) =>
            x.rule.id === "HAN.intro" &&
            x.text.includes(layer.label) &&
            x.text.includes(d.z.palaces[layer.index].name),
        ),
      );
      for (const row of rows) {
        assert.ok(
          row.rule.verified &&
            row.rule.source &&
            row.rule.system === "NN.period",
        );
        assert.doesNotMatch(row.text, /undefined|null|[{}]/);
      }
    }
  }
});
test("Leap month and pre-decade periods", () => {
  const d = analyze(sample, "2023-03-22");
  assert.equal(timeLayers(d)[2].label, "Tháng 2 nhuận âm");
  assert.deepEqual(periodReading(analyze(sample, sample.date), "decade"), []);
});
