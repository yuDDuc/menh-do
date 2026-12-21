import { infer, type Facts, type Rule } from "./infer";
import { type Data, relation } from "./engine";
import { chi, masters, transits } from "./chart";
import { focus, deck, type draw } from "./readings";
import tarot from "./tarot.json";
import rules from "./tuvi.json";
import waite from "./waite.json";

export function graph(i: number) {
  return {
    self: i,
    triangle: [(i + 4) % 12, (i + 8) % 12],
    opposite: (i + 6) % 12,
    pair: (13 - i) % 12,
    sides: [(i + 11) % 12, (i + 1) % 12],
  };
}
export function palace(d: Data, i: number) {
  const { z, luck: l, nap } = d,
    ps = z.palaces,
    g = graph(i),
    p = ps[i],
    { boss, body, lai } = masters(d);
  const labels = (ids: number[]) => ids.map((j) => ps[j].name).join(" và ");
  const star = (s: (typeof p.stars)[number]) =>
    [s.name, s.brightness, s.transformation].filter(Boolean).join(" · ");
  const major = (j: number) =>
    ps[j].stars
      .filter((s) => s.kind === "major")
      .map(star)
      .join(", ");
  const group = (k: string) =>
    p.stars
      .filter((s) => s.group === k)
      .map((s) => s.name)
      .join(", ");
  const meeting = [i, ...g.triangle, g.opposite],
    annual = l.transformations.filter((t) => t.palaceIndex === i);
  const f: Facts = {
    name: p.name,
    topic: focus[p.name],
    major: major(i),
    opposite: ps[g.opposite].name,
    oppositeStars: major(g.opposite),
    triangle: labels(g.triangle),
    sides: labels(g.sides),
    pair: ps[g.pair].name,
    joined: meeting
      .map((j) => ps[j].name + " (" + (major(j) || "vô chính diệu") + ")")
      .join(", "),
    changes: meeting
      .flatMap((j) =>
        ps[j].stars
          .filter((s) => s.transformation)
          .map((s) => s.name + " " + s.transformation + " tại " + ps[j].name),
      )
      .join(", "),
    good: group("auspicious"),
    hard: group("malefic"),
    barrier: [p.tuan && "Tuần", p.triet && "Triệt"]
      .filter(Boolean)
      .join(" và "),
    year: l.year + " " + l.yearPillar,
    decade: l.decade
      ? l.decade.palace +
        " (" +
        l.decade.fromAge +
        "–" +
        l.decade.toAge +
        " tuổi)"
      : "ngoài dải hiện có",
    minor: l.minorLimit.palace,
    annual: l.yearPalace.palace,
    month: String(l.months.find((m) => m.index === i)?.month ?? ""),
    overlap: [
      l.decade?.palace === p.name && "đại hạn",
      l.minorLimit.index === i && "tiểu hạn",
      l.yearPalace.index === i && "lưu niên",
    ]
      .filter(Boolean)
      .join(", "),
    transit: transits(z)
      .filter((s) => s.palaceIndex === i)
      .map((s) => s.name)
      .join(", "),
    combined: annual
      .flatMap((t) =>
        p.stars
          .filter(
            (s) =>
              s.name === t.star &&
              s.transformation &&
              s.transformation !== t.type,
          )
          .map(
            (s) => s.name + " gốc " + s.transformation + ", năm xem " + t.type,
          ),
      )
      .join(", "),
    yin: z.yinYang,
    element: nap.naYin + " · " + z.bureau.name,
    link: relation(z.bureau.name.split(" ")[0], nap.naYinElement),
    life: ps[z.lifePalace].branch,
    body: ps[z.bodyPalace].name,
    masters:
      "Chủ Mệnh " +
      boss +
      ", Chủ Thân " +
      body +
      (lai ? ", Lai nhân cung " + lai.name : ""),
    stem: p.stemBranch + " (" + chi[i] + ")",
    growth: p.stars.find((s) => s.kind === "growth")?.name || "",
    others: p.stars
      .filter((s) => !["major", "growth"].includes(s.kind))
      .map(star)
      .join(", "),
  };
  f.lifeName = ps[z.lifePalace].branch;
  f.bodyStars = major(z.bodyPalace) || "vị trí vô chính diệu";
  if (z.lifePalace === z.bodyPalace)
    f.unified = "Mệnh và Thân đồng cung tại " + f.lifeName;
  const moon = ps.find((c) => c.stars.some((s) => s.name === "Thái Âm"))!,
    sun = ps.find((c) => c.stars.some((s) => s.name === "Thái Dương"))!;
  if (
    p.isLife &&
    moon.index !== sun.index &&
    g.sides.includes(moon.index) &&
    g.sides.includes(sun.index)
  ) {
    f.sunMoon =
      "Thái Dương ở " +
      sun.name +
      " và Thái Âm ở " +
      moon.name +
      " giáp hai bên Mệnh";
    f.shield = p.stars
      .filter(
        (s) =>
          [
            "Tả Phù",
            "Hữu Bật",
            "Văn Xương",
            "Văn Khúc",
            "Thiên Khôi",
            "Thiên Việt",
            "Lộc Tồn",
          ].includes(s.name) ||
          ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa"].includes(s.transformation || ""),
      )
      .map(star)
      .join(", ");
  }
  const onAxis = new Map(
    meeting.flatMap((j) =>
      ps[j].stars.map((s) => [s.name, ps[j].name] as const),
    ),
  );
  f.clustered = [
    ["Văn Xương", "Văn Khúc"],
    ["Tả Phù", "Hữu Bật"],
    ["Địa Không", "Địa Kiếp"],
  ]
    .filter((pair) => pair.every((s) => onAxis.has(s)))
    .map((pair) => pair.map((s) => s + " ở " + onAxis.get(s)).join(" và "))
    .join(" · ");
  const lunar = d.viewLunar;
  if (lunar.year === l.year && String(lunar.month) === f.month)
    f.thisMonth = "Tháng âm " + lunar.month;
  f.annualHits = annual.map((t) => t.star + " (" + t.type + ")").join(", ");
  f.annualMatch = annual
    .filter((t) =>
      p.stars.some((s) => s.name === t.star && s.transformation === t.type),
    )
    .map((t) => t.star + " " + t.type)
    .join(", ");
  if (p.isLife && p.branch === "Mão") f.mao = "Mệnh tại Mão";
  if (nap.stem === "Giáp")
    f.giap =
      "can Giáp thuộc ngoại lệ Kình Dương phá cách Cự Cơ cư Mão theo Toàn Thư";
  for (const s of p.stars) f["star." + s.name] = s.name;
  if (!f.overlap.includes(",")) delete f.overlap;
  for (const k in f) if (!f[k]) delete f[k];
  const matched = d.patterns
    .filter(
      (a) =>
        a.palaceIndex === i &&
        !["Cự Cơ cư Mão", "Nhật Nguyệt giáp Mệnh"].includes(a.name),
    )
    .map((a, n): Rule => {
      const id = "pattern" + n;
      f[id] = a.condition;
      f[id + "description"] = a.description;
      return {
        id: "TV." + a.name,
        system: "NN",
        source: "Nhật Nguyệt 0.4.0 · findPatterns",
        verified: true,
        type: "Cách cục",
        all: [id, id + "description"],
        none: [],
        support: ["good"],
        obstacles: ["hard", "barrier"],
        exceptions: [],
        result: {
          key: id + "match",
          value: a.name,
          template: a.name + " — {" + id + "}. {" + id + "description}",
        },
      };
    });
  return infer("NN", f, [...rules, ...matched]);
}
export const roles = ["Hoàn cảnh", "Điều cần nhìn lại", "Bước tiếp theo"];
export function spread(
  cards: ReturnType<typeof draw>,
  topic: string,
  period: string,
) {
  if (
    cards.length !== 3 ||
    new Set(cards.map((c) => c.name)).size !== 3 ||
    cards.some(
      (c) =>
        typeof c.reverse !== "boolean" || !deck.some((x) => x.name === c.name),
    )
  )
    throw Error("Cần đúng ba lá khác nhau và chiều bài.");
  const [lens, action] = Object.hasOwn(tarot.lens, topic)
    ? tarot.lens[topic as keyof typeof tarot.lens]
    : tarot.lens["Tổng quát"];
  const f: Facts = { topic, period, lens, action };
  const picks = cards.map((c) => {
    const meta = waite.cards[deck.findIndex((x) => x.name === c.name)];
    return { ...meta, name: c.name, reverse: c.reverse };
  });
  const extra: Rule[] = [];
  const counts = new Map<string, number>();
  picks.forEach((c, i) => {
    const k = "card" + i,
      meaning =
        c.verified && c.system === "Waite" ? (c.reverse ? c.down : c.up) : "";
    f[k] = c.name + (c.reverse ? " ngược" : " xuôi");
    f[k + "symbol"] = c.symbol;
    f[k + "meaning"] = meaning || "chưa có nghĩa riêng";
    if (!meaning) {
      f.gap = "mục " + c.section + " chưa nêu nghĩa riêng cho " + f[k];
      f[k + "missing"] = f.gap;
    }
    if (!meaning) return;
    const notes: Record<
      string,
      { verified: boolean; source: string; meaning: string } | undefined
    > = c.topicNotes;
    const note = notes[(c.reverse ? "down." : "up.") + topic];
    if (note?.verified && note.source && note.meaning) {
      const key = k + "topic";
      f[key] = note.meaning;
      extra.push({
        id: "W.topic." + c.id + "." + i,
        system: "Waite",
        type: "Theo chủ đề",
        verified: true,
        source: waite.source + " · " + note.source + " · " + c.id,
        all: ["at" + i, "topic", k, key],
        none: [],
        support: [],
        obstacles: [],
        exceptions: [],
        result: {
          key: "byTopic" + i,
          value: c.id,
          template:
            roles[i] +
            " · {" +
            k +
            "}. Với chủ đề {topic}, mục bổ sung gợi hình ảnh “{" +
            key +
            "}”. Đây là một cách đọc để đối chiếu với hoàn cảnh thực tế.",
        },
      });
    }
    const token = c.id + "." + (c.reverse ? "down" : "up");
    f[token] = f["p" + i + "." + token] = f[k];
    counts.set(c.suit, (counts.get(c.suit) || 0) + 1);
  });
  const majors = counts.get("Ẩn chính") || 0;
  f.ratio =
    majors + " lá Ẩn chính và " + (cards.length - majors) + " lá Ẩn phụ";
  f.suits = [...counts].map(([s, n]) => s + " × " + n).join(", ");
  f.directions = picks.map((c) => (c.reverse ? "ngược" : "xuôi")).join(" → ");
  const rs = tarot.rules.map((r) => {
    const i = roles.indexOf(r.type);
    if (i < 0) return r;
    const card = picks[i];
    return {
      ...r,
      source:
        waite.source +
        " · " +
        (card.reverse ? card.downSection : card.section) +
        " · " +
        card.id +
        " / " +
        r.source,
    };
  });
  for (const c of picks) {
    if (!c.verified || c.system !== "Waite" || c.suit === "Ẩn chính") continue;
    const matches = picks
      .map((x, i) =>
        x.verified &&
        x.system === "Waite" &&
        x.suit !== "Ẩn chính" &&
        x.rank === c.rank &&
        x.reverse === c.reverse
          ? i
          : -1,
      )
      .filter((i) => i >= 0);
    const same = picks.filter(
      (x) =>
        x.verified &&
        x.system === "Waite" &&
        x.suit !== "Ẩn chính" &&
        x.rank === c.rank,
    );
    if (same.length === 2 && matches.length === 1)
      f.mixed = same.map((x) => x.name).join(", ");
    if (matches.length < 2 || matches[0] !== picks.indexOf(c)) continue;
    const meaning =
      waite.repeats[(c.reverse ? 2 : 0) + matches.length - 2][c.rank - 1];
    if (!meaning) continue;
    f.repeat = meaning;
    f.positions = matches.map((i) => roles[i]).join(" và ");
    f.repeated = matches.map((i) => f["card" + i]).join(", ");
  }
  return infer("Waite", f, [...rs, ...extra]);
}
