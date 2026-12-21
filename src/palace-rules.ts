import type { Data } from "./engine";
import { graph, palace } from "./interpret";
import topics from "./palace-topics.json";
import profiles from "./palace-traits.json";
import factors from "./palace-factors.json";

type Cell = Data["z"]["palaces"][number];
type Style = keyof (typeof topics)["Mệnh"]["examples"];
const domain = (p: Cell) => topics[p.name as keyof typeof topics];
const major = (p: Cell) => p.stars.filter((s) => s.kind === "major");
const profile = (p: Cell) => {
  const key = major(p)
    .map((s) => s.name)
    .sort()
    .join("+");
  return Object.hasOwn(profiles, key)
    ? profiles[key as keyof typeof profiles]
    : undefined;
};
function match(p: Cell, table: string[][]) {
  return table.flatMap(([set, meaning, example]) => {
    const names = set
      .split("|")
      .filter((n) => p.stars.some((s) => s.name === n));
    return names.length ? [{ names, meaning, example }] : [];
  });
}
export function palaceRules(d: Data, index: number) {
  const cells = d.z.palaces,
    p = cells[index],
    g = graph(index),
    opposite = cells[g.opposite];
  const trace = palace(d, index);
  const accepted = trace.filter(
    (r) => !r.exceptions.length && !r.conflicts.length,
  );
  const has = (key: string) => accepted.some((x) => x.rule.result.key === key);
  // Only borrow when the existing expert system explicitly licenses it.
  const borrowed = !major(p).length && has("borrow");
  const base = borrowed ? opposite : p;
  const trait = has("local") || borrowed ? profile(base) : undefined;
  const topic = domain(p),
    style = trait?.style as Style | undefined;
  const changes = p.stars.flatMap((s) => {
    const t = s.transformation as keyof typeof factors.changes;
    return t && Object.hasOwn(factors.changes, t)
      ? [
          {
            name: s.name,
            type: t,
            meaning: factors.changes[t][0],
            example: factors.changes[t][1],
          },
        ]
      : [];
  });
  const supports = match(p, factors.supports),
    pressures = match(p, factors.pressures);
  const help = changes.filter((x) => x.type !== "Hóa Kỵ"),
    friction = changes.find((x) => x.type === "Hóa Kỵ");
  const mixed =
    !!(supports.length || help.length) && !!(pressures.length || friction);
  const barriers = [p.tuan && "Tuần", p.triet && "Triệt"]
    .filter(Boolean)
    .join(" và ");
  const lights = major(base).map((s) => s.brightness);
  const reduced = lights.includes("Hãm");
  const strong = lights.some((l) => l === "Miếu" || l === "Vượng");
  // Do not transfer a borrowed star's strength, transformations or barriers.
  const strength = borrowed
    ? "indirect"
    : barriers
      ? "limited"
      : reduced && strong
        ? "uneven"
        : reduced
          ? "strained"
          : strong
            ? "clear"
            : lights.includes("Đắc")
              ? "situational"
              : "neutral";
  const linked = has("links")
    ? [...g.triangle, g.opposite].map((i) => {
        const cell = cells[i];
        return {
          cell,
          topic: domain(cell),
          major: major(cell),
          trait: profile(cell),
          isOpposite: i === g.opposite,
        };
      })
    : [];
  const mirror = linked.find(
    (a) => a.trait && a.trait.style === style && !(borrowed && a.isOpposite),
  );
  const related = mirror ?? linked.find((a) => a.trait && !a.isOpposite);
  const patterns = accepted.filter((x) => x.rule.type === "Cách cục");
  const rings = p.stars.filter((s) =>
    ["growth", "year-ring", "scholar"].includes(s.kind),
  );
  const growth = rings.find((s) => s.kind === "growth")?.name;
  const stage = growth && factors.cycle[growth as keyof typeof factors.cycle];
  return {
    growth,
    stage,
    p,
    base,
    topic,
    trait,
    style,
    borrowed,
    main: major(base),
    changes,
    supports,
    pressures,
    help,
    friction,
    mixed,
    barriers,
    strength,
    linked,
    related,
    mirror,
    patterns,
    rings,
    body: d.z.bodyPalace === index,
    trace,
  } as const;
}
export type Result = ReturnType<typeof palaceRules>;
export const lightMeaning = (s: string) =>
  factors.brightness[s as keyof typeof factors.brightness];
