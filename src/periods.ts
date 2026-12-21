import { decadeLuck, yearlyStars } from "@nhatnguyet/tu-vi";
import type { Data } from "./engine";
import { focus } from "./readings";
import { graph } from "./interpret";
import { infer, type Facts } from "./infer";
import rules from "./period-rules.json";
export function timeLayers(d: Data) {
  const { z, luck: l, viewLunar: m } = d;
  const decade = decadeLuck(z).find(
    (x) => x.fromYear <= m.year && m.year <= x.toYear,
  );
  const month = l.months[m.month - 1];
  return [
    {
      key: "year",
      label: "Lưu niên " + l.yearPillar,
      index: l.yearPalace.index,
    },
    { key: "minor", label: "Tiểu hạn", index: l.minorLimit.index },
    {
      key: "month",
      label: "Tháng " + m.month + (m.leap ? " nhuận" : "") + " âm",
      index: month.index,
    },
    ...(decade
      ? [
          {
            key: "decade",
            label: "Đại hạn " + decade.fromYear + "–" + decade.toYear,
            index: decade.palaceIndex,
          },
        ]
      : []),
  ] as const;
}
export function periodReading(d: Data, key: string) {
  const layers = timeLayers(d),
    layer = layers.find((x) => x.key === key);
  if (!layer) return [];
  const { z, luck: l } = d,
    i = layer.index,
    p = z.palaces[i],
    g = graph(i),
    op = z.palaces[g.opposite];
  const describe = (j: number) =>
    i === j
      ? "đồng cung"
      : j === g.opposite
        ? "xung chiếu"
        : g.triangle.includes(j)
          ? "tam hợp"
          : "";
  const others = layers.filter((x) => x !== layer);
  const majors = (j: number) =>
    z.palaces[j].stars
      .filter((s) => s.kind === "major")
      .map((s) => s.name + (s.brightness ? " (" + s.brightness + ")" : ""))
      .join(", ");
  const same = others.filter((x) => x.index === i);
  const f: Facts = {
    period: layer.label,
    place: p.name + " · " + p.stemBranch,
    point: p.name,
    topic: focus[p.name],
    side: focus[op.name] + " ở cung " + op.name,
    natal: majors(i),
    opposite: op.name,
    borrowed: majors(op.index),
    same: same.length ? [layer, ...same].map((x) => x.label).join(", ") : "",
    other: others
      .map(
        (x) =>
          x.label +
          " tại " +
          z.palaces[x.index].name +
          (describe(x.index) ? " (" + describe(x.index) + ")" : ""),
      )
      .join(", "),
    year: l.year + " " + l.yearPillar,
    moving: yearlyStars(z)
      .filter((s) => describe(s.palaceIndex))
      .map((s) => s.name + " " + describe(s.palaceIndex) + " tại " + s.palace)
      .join(", "),
    links: l.transformations
      .filter((t) => t.palaceIndex !== null && describe(t.palaceIndex))
      .map((t) => t.star + " " + t.type + " tại " + t.palace)
      .join(", "),
    plus: p.stars
      .filter((s) => s.group === "auspicious")
      .map((s) => s.name)
      .join(", "),
    minus: p.stars
      .filter((s) => s.group === "malefic")
      .map((s) => s.name)
      .join(", "),
    barrier: [p.tuan && "Tuần", p.triet && "Triệt"]
      .filter(Boolean)
      .join(" và "),
  };
  for (const t of l.transformations) {
    if (t.palaceIndex === null || !describe(t.palaceIndex)) continue;
    const base = z.palaces[t.palaceIndex].stars.find(
      (s) => s.name === t.star,
    )?.transformation;
    if (!base) continue;
    const field = base === t.type ? "constantStars" : "differentStars";
    const text =
      t.star +
      " ở " +
      t.palace +
      " (" +
      (base === t.type ? base : "gốc " + base + ", lưu " + t.type) +
      ")";
    f[field] = [f[field], text].filter(Boolean).join(", ");
  }
  return infer(
    "NN.period",
    Object.fromEntries(Object.entries(f).filter(([, v]) => v)),
    rules,
  );
}
