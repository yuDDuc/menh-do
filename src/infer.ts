export interface Rule {
  id: string;
  system: string;
  type: string;
  source: string;
  verified: boolean;
  all: string[];
  none: string[];
  support: string[];
  obstacles: string[];
  exceptions: string[];
  result: { key: string; value: string; template: string };
}
export type Facts = Record<string, string>;
export function infer(
  system: string,
  input: Facts,
  rules: Rule[],
  goals?: string[],
) {
  const facts = new Map(Object.entries(input)),
    selected = new Set<Rule>();
  const pool = rules.filter(
    (r) => r.system === system && r.verified && r.source.trim(),
  );
  // Backwards slice of the dependency graph. Negations and exceptions are input constraints.
  function need(key: string) {
    for (const r of pool)
      if (r.result.key === key && !selected.has(r)) {
        selected.add(r);
        [
          ...r.all,
          ...r.none,
          ...r.exceptions,
          ...r.support,
          ...r.obstacles,
        ].forEach(need);
      }
  }
  if (goals) goals.forEach(need);
  else pool.forEach((r) => selected.add(r));
  const trace: {
    rule: Rule;
    status: string;
    text: string;
    inputs: Facts;
    support: string[];
    obstacles: string[];
    dependencies: string[];
    exceptions: string[];
    conflicts: string[];
  }[] = [];
  const has = (s: string) => facts.has(s),
    values = (a: string[]) => a.filter(has).map((k) => facts.get(k)!);
  const derived = new Map<string, string>();
  while (selected.size) {
    // Delay all alternatives until their dependencies have settled.
    const pending = new Set([...selected].map((r) => r.result.key));
    const waiting = new Set(
      [...selected]
        .filter((r) =>
          [
            ...r.all,
            ...r.none,
            ...r.exceptions,
            ...r.support,
            ...r.obstacles,
          ].some((k) => pending.has(k)),
        )
        .map((r) => r.result.key),
    );
    const ready = [...selected].filter((r) => !waiting.has(r.result.key));
    if (!ready.length) break;
    for (const r of ready) {
      selected.delete(r);
      if (!r.all.every(has) || r.none.some(has)) continue;
      const blocked = values(r.exceptions),
        contrary = ready.filter(
          (o) =>
            o !== r &&
            o.result.key === r.result.key &&
            o.result.value !== r.result.value &&
            o.all.every(has) &&
            ![...o.none, ...o.exceptions].some(has),
        );
      const conflict = contrary.length > 0;
      const status = blocked.length
        ? "Ngoại lệ"
        : conflict
          ? "Mâu thuẫn"
          : r.all.some((k) => !(k in input))
            ? "Suy diễn"
            : "Trực tiếp";
      const inputs = Object.fromEntries(r.all.map((k) => [k, facts.get(k)!]));
      const text = blocked.length
        ? "Chưa kết luận vì " + blocked.join(", ") + "."
        : conflict
          ? "Các nhận định về " + r.type.toLowerCase() + " còn trái chiều."
          : r.result.template.replace(
              /\{([^}]+)\}/g,
              (_, k) => inputs[k] ?? "—",
            );
      if (!blocked.length && !conflict) {
        facts.set(r.result.key, text);
        derived.set(r.result.key, r.id);
      }
      trace.push({
        rule: r,
        status,
        text,
        inputs,
        support: values(r.support),
        obstacles: values(r.obstacles),
        dependencies: r.all.flatMap((k) => derived.get(k) ?? []),
        exceptions: blocked,
        conflicts: contrary.map((o) => o.id + " · " + o.source),
      });
    }
  }
  return trace.filter(
    (v, i) => trace.findIndex((x) => x.text === v.text) === i,
  );
}
