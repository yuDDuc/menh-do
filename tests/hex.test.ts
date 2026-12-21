import test from "node:test";
import assert from "node:assert/strict";
import { text } from "@nhatnguyet/iching";
import { book, interpretHex } from "../src/oracles";
import { basis, citation } from "../src/evidence";
import { analyze, sample } from "../src/engine";
import { palace } from "../src/interpret";
test("64 judgments and 384 line readings match the classical text order", () => {
  const seen = new Set<string>();
  for (const h of book) {
    const { entry } = interpretHex(h.number),
      t = text(h.number);
    assert.equal(entry.name, h.name);
    assert.equal(entry.number, h.number);
    assert.equal(entry.judgment, t.judgment.zh);
    assert.deepEqual(
      entry.original,
      t.lines.map((l) => l.zh),
    );
    assert.equal(entry.lines.length, 6);
    assert(entry.meaning.length > 70);
    for (const line of entry.lines) {
      assert(line.length > 12);
      seen.add(line);
    }
  }
  assert.equal(seen.size, 384);
});
test("4096 combinations of primary and moving lines from the bottom up", () => {
  for (const h of book)
    for (let mask = 0; mask < 64; mask++) {
      const selected = [6, 5, 4, 3, 2, 1].filter((n) => mask & (1 << (n - 1)));
      const { active, to, next, special } = interpretHex(h.number, selected);
      assert.deepEqual(active, [...selected].reverse());
      assert.equal(Boolean(special), mask === 63 && h.number <= 2);
      if (mask === 0) {
        assert.equal(to, null);
        assert.equal(next, null);
        continue;
      }
      assert.equal(next?.name, to?.name);
      assert.deepEqual(
        to?.lines,
        h.lines.map((v, i) => (selected.includes(i + 1) ? !v : v)),
      );
    }
});
test("Reader-facing evidence omits debugging identifiers", () => {
  const d = analyze(sample, "2026-12-20");
  for (const c of d.z.palaces)
    for (const r of palace(d, c.index)) {
      assert.doesNotMatch(
        [r.text, basis(r), citation(r.rule)].join(" "),
        /TV\.|undefined|\.ts\b|castZiWei|yearlyLuck|findPatterns/,
      );
    }
});
