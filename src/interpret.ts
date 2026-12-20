import { infer, type Facts, type Rule } from "./infer";
import { type Data, relation } from "./engine";
import { chi, masters, transits } from "./chart";
import { focus, deck, type draw } from "./readings";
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
  if (p.isLife && p.branch === "Mão") f.mao = "Mệnh tại Mão";
  if (nap.stem === "Giáp")
    f.giap =
      "can Giáp thuộc ngoại lệ Kình Dương phá cách Cự Cơ cư Mão theo Toàn Thư";
  for (const s of p.stars) f["star." + s.name] = s.name;
  if (!f.overlap.includes(",")) delete f.overlap;
  for (const k in f) if (!f[k]) delete f[k];
  const matched = d.patterns
    .filter((a) => a.palaceIndex === i && a.name !== "Cự Cơ cư Mão")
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
  const f: Facts = { topic, period },
    rs: Rule[] = [];
  function add(
    id: string,
    type: string,
    all: string[],
    template: string,
    source: string,
    exceptions: string[] = [],
  ) {
    rs.push({
      id: "W." + id,
      system: "Waite",
      verified: true,
      source,
      type,
      all,
      none: [],
      support: [],
      obstacles: [],
      exceptions,
      result: { key: id, value: id, template },
    });
  }
  const picks = cards.map((c) => ({
    ...waite.cards[deck.findIndex((x) => x.name === c.name)],
    ...c,
  }));
  const counts = new Map<string, number>();
  picks.forEach((c, i) => {
    const k = "card" + i,
      meaning = c.reverse ? c.down : c.up;
    f[k] = c.name + (c.reverse ? " ngược" : " xuôi");
    f[k + "symbol"] = c.symbol;
    if (!meaning)
      f[k + "missing"] =
        "mục " + c.section + " chưa nêu nghĩa riêng cho " + f[k];
    else f[k + "meaning"] = meaning;
    counts.set(c.suit, (counts.get(c.suit) || 0) + 1);
    add(
      "at" + i,
      roles[i],
      [k, k + "symbol", ...(meaning ? [k + "meaning"] : [])],
      "{" +
        k +
        "} (" +
        "{" +
        k +
        "symbol}" +
        ") — " +
        [
          "Trong hoàn cảnh hiện tại, bạn thấy dấu hiệu nào của ",
          "Điều gì khiến bạn cần xem lại ",
          "Bạn có thể làm gì để ứng xử với ",
        ][i] +
        "{" +
        k +
        "meaning}?",
      waite.source + " · " + c.section + " · " + c.id + " / vị trí Mệnh Đồ",
      [k + "missing"],
    );
  });
  const majors = counts.get("Ẩn chính") || 0;
  f.ratio =
    majors + " lá Ẩn chính và " + (cards.length - majors) + " lá Ẩn phụ";
  f.suits = [...counts].map(([s, n]) => s + " × " + n).join(", ");
  f.directions = picks.map((c) => (c.reverse ? "ngược" : "xuôi")).join(" → ");
  add(
    "overview",
    "Tổng quan",
    ["topic", "period", "ratio", "suits", "directions"],
    "{topic} · {period}. Có {ratio} ({suits}). Thứ tự từ hoàn cảnh đến hành động là {directions}.",
    "Mệnh Đồ · thống kê trải ba lá",
  );
  for (const c of picks) {
    if (c.suit === "Ẩn chính") continue;
    const matches = picks
      .map((x, i) =>
        x.suit !== "Ẩn chính" && x.rank === c.rank && x.reverse === c.reverse
          ? i
          : -1,
      )
      .filter((i) => i >= 0);
    if (matches.length < 2 || matches[0] !== picks.indexOf(c)) continue;
    const meaning =
      waite.repeats[(c.reverse ? 2 : 0) + matches.length - 2][c.rank - 1];
    if (!meaning) continue;
    f.repeat = meaning;
    f.positions = matches.map((i) => roles[i]).join(" và ");
    add(
      "repeat",
      "Liên kết",
      ["positions", "repeat", ...matches.map((i) => "card" + i)],
      "Các vị trí {positions} có lá cùng hạng và cùng chiều. Theo bảng lặp của Waite, điểm chung cần xem xét là {repeat}.",
      waite.source + " · III.5",
    );
  }
  if (f.card0meaning && f.card1meaning && f.card2meaning) {
    add(
      "path",
      "Kết luận",
      [
        "at0",
        "at1",
        "at2",
        "card0meaning",
        "card1meaning",
        "card2meaning",
        "topic",
      ],
      "Với chủ đề {topic}, điều gì đang hỗ trợ hoặc cản trở bạn khi chuyển từ việc nhận ra {card0meaning} sang ứng xử với {card2meaning}? Hãy kiểm tra lại giả định về {card1meaning} trước khi chọn một bước nhỏ.",
      "Mệnh Đồ · câu hỏi chiêm nghiệm theo vị trí",
    );
  }
  return infer("Waite", f, rs);
}
