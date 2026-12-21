import test from "node:test";
import assert from "node:assert/strict";
import {
  readBirth,
  parts,
  iso,
  monthDays,
  move,
  leapAvailable,
} from "../src/birth-date";
test("Quick entry rejects invalid dates and times and never invents a birth hour", () => {
  for (const text of ["150819950930", "15/08/1995 09:30", "15-08-1995 9:30"]) {
    const r = readBirth(text, false, false);
    assert.equal(r?.date, "1995-08-15");
    assert.equal(r.time, "09:30");
  }
  for (const text of [
    "290220010930",
    "15/08/1995 24:00",
    "15/08/1995 12:60",
    "15/08/1995",
    "150821",
    "010121000900",
  ])
    assert.ok(!readBirth(text, false, false)?.time);
  assert.equal(readBirth("290220000000", false, false)?.time, "00:00");
});
test("Lunar leap month and lower boundary round trip", () => {
  for (const day of ["1901-01-01", "1995-08-15", "2023-03-22", "2023-04-19"]) {
    const p = parts(day, true);
    assert.equal(iso(p, p.day, true), day);
  }
  const m = parts("2023-03-22", true);
  assert.ok(m.leap && leapAvailable(m));
  assert.equal(readBirth("010220230915", true, true)?.date, "2023-03-22");
  assert.equal(readBirth("010220230915", true, false)?.date, "2023-02-20");
  assert.equal(parts(move(iso(m, 1, true), monthDays(m, true)), true).month, 3);
});
