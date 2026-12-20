import { castZiWei, findPatterns, yearlyLuck } from "@nhatnguyet/tu-vi";
import { castBaZi } from "@nhatnguyet/bat-tu";
import { lifeGua } from "@nhatnguyet/fengshui";
import {
  toLunar,
  yearPillar,
  dayPillar,
  auspiciousHours,
} from "@nhatnguyet/am-lich";
import { numerology } from "@nhatnguyet/than-so-hoc";
import {
  Body,
  GeoVector,
  Ecliptic,
  SiderealTime,
  e_tilt,
  MakeTime,
} from "astronomy-engine";

export const vi = { lang: "vi" } as const;
export const today = () =>
  new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
export const vn = (s: string) => s.split("-").reverse().join("/");
export const locations: Record<string, [number, number]> = {
  "Hà Nội": [21.0285, 105.8542],
  "TP. Hồ Chí Minh": [10.775, 106.7],
  "Đà Nẵng": [16.05, 108.2],
  Huế: [16.46, 107.59],
  "Hải Phòng": [20.84, 106.68],
  "Cần Thơ": [10.04, 105.78],
  "Nha Trang": [12.24, 109.19],
  "Đà Lạt": [11.94, 108.44],
  Vinh: [18.67, 105.68],
  "Hạ Long": [20.95, 107.08],
};
export type Person = {
  name: string;
  date: string;
  time: string;
  gender: "male" | "female";
  place: string;
  lat: number;
  lon: number;
};
export const initial: Person = {
  name: "",
  date: "",
  time: "",
  gender: "female",
  place: "Hà Nội",
  lat: 21.0285,
  lon: 105.8542,
};
export const sample = {
  ...initial,
  date: "1995-08-15",
  time: "09:30",
  name: "Minh An",
};
export function valid(p: Person) {
  try {
    return (
      !!p &&
      typeof p.name === "string" &&
      p.name.length <= 64 &&
      (!p.name.trim() || /[a-zđ]/i.test(p.name.normalize("NFD"))) &&
      typeof p.place === "string" &&
      p.place.length <= 80 &&
      ["male", "female"].includes(p.gender) &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) &&
      /^\d{4}-\d\d-\d\d$/.test(p.date) &&
      p.date >= "1901-01-01" &&
      p.date <= today() &&
      new Date(p.date).toISOString().slice(0, 10) === p.date &&
      Number.isFinite(p.lat) &&
      Math.abs(p.lat) <= 65 &&
      Number.isFinite(p.lon) &&
      Math.abs(p.lon) <= 180
    );
  } catch {
    return false;
  }
}
export const elements = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
export const tones = ["#69d5ae", "#fa9285", "#edc28a", "#d9e0fb", "#76caff"];
export function relation(x: string, y: string) {
  const d = (elements.indexOf(y) - elements.indexOf(x) + 5) % 5;
  return [
    x + " đồng hành với " + y,
    x + " sinh " + y,
    x + " khắc " + y,
    y + " khắc " + x,
    y + " sinh " + x,
  ][d];
}
export const zodiac = [
  "Bạch Dương",
  "Kim Ngưu",
  "Song Tử",
  "Cự Giải",
  "Sư Tử",
  "Xử Nữ",
  "Thiên Bình",
  "Bọ Cạp",
  "Nhân Mã",
  "Ma Kết",
  "Bảo Bình",
  "Song Ngư",
];
export function sky(p: Person) {
  const date = new Date(p.date + "T" + p.time + ":00+07:00"),
    rad = Math.PI / 180;
  const theta = (SiderealTime(date) * 15 + p.lon) * rad,
    eps = e_tilt(MakeTime(date)).tobl * rad;
  const asc =
    (Math.atan2(
      -Math.cos(theta),
      Math.sin(theta) * Math.cos(eps) + Math.tan(p.lat * rad) * Math.sin(eps),
    ) /
      rad +
      540) %
    360;
  const bodies = [
    Body.Sun,
    Body.Moon,
    Body.Mercury,
    Body.Venus,
    Body.Mars,
    Body.Jupiter,
    Body.Saturn,
    Body.Uranus,
    Body.Neptune,
    Body.Pluto,
  ];
  return [
    asc,
    ...bodies.map((b) => Ecliptic(GeoVector(b, date, true)).elon),
  ].map((deg, i) => ({
    name: [
      "Cung Mọc",
      "Mặt Trời",
      "Mặt Trăng",
      "Sao Thủy",
      "Sao Kim",
      "Sao Hỏa",
      "Sao Mộc",
      "Sao Thổ",
      "Thiên Vương",
      "Hải Vương",
      "Diêm Vương",
    ][i],
    deg,
    sign: zodiac[Math.floor(deg / 30)],
    angle: (deg % 30).toFixed(2) + "°",
  }));
}
export function analyze(p: Person, day = today()) {
  if (!valid(p)) throw Error("Kiểm tra ngày, giờ và nơi sinh.");
  const viewYear = Number(day.slice(0, 4)),
    o = { date: p.date, time: p.time, gender: p.gender, ...vi };
  const z = castZiWei({ ...o, name: p.name, viewYear }),
    bz = castBaZi(o),
    g = lifeGua(p.date, p.gender, vi),
    nap = yearPillar(z.lunar.year, vi);
  const num = numerology({
    name: p.name.trim() || "An",
    birthDate: p.date,
    today: day,
    ...vi,
  });
  const pillars = [
    bz.pillars.year,
    bz.pillars.month,
    bz.pillars.day,
    bz.pillars.hour!,
  ];
  const count = elements.map(
    (e) =>
      pillars
        .flatMap((t) => [t.stemElement, t.branchElement])
        .filter((x) => x === e).length,
  );
  const self = elements.indexOf(bz.dayMaster.element),
    support = count[self] + count[(self + 4) % 5],
    strong = support >= 4;
  const helpful = elements[(self + (strong ? 1 : 4)) % 5],
    second = elements[(self + (strong ? 2 : 0)) % 5];
  const luck = yearlyLuck(z),
    patterns = findPatterns(z),
    astro = sky(p);
  // Start at the minor limit. Move backwards to the lunar birth month, then forward to the hour.
  luck.months = luck.months.map(({ month }) => {
    const index =
      (luck.minorLimit.index - z.lunar.month + z.hour.index + month + 12) % 12;
    return {
      month,
      index,
      branch: z.palaces[index].branch,
      palace: z.palaces[index].name,
    };
  });
  return {
    z,
    bz,
    g,
    nap,
    num,
    pillars,
    count,
    support,
    helpful,
    second,
    luck,
    patterns,
    astro,
    p,
    day,
  };
}
export type Data = ReturnType<typeof analyze>;
export function calendar(date: string) {
  const l = toLunar(date, vi),
    hours = auspiciousHours(date, vi).hours,
    dp = dayPillar(date, vi);
  const first = [8, 10, 0, 2, 4, 6][(l.month - 1) % 6],
    hoang = [0, 1, 4, 5, 7, 10].includes((dp.branchIndex - first + 12) % 12);
  return { l, hours, dp, hoang };
}
export function compare(a: Data, b: Data) {
  const dist = Math.abs(a.nap.branchIndex - b.nap.branchIndex),
    pair = [a.nap.branchIndex, b.nap.branchIndex]
      .sort((x, y) => x - y)
      .join("-");
  return [
    a.nap.branch +
      " và " +
      b.nap.branch +
      " · " +
      (dist === 6
        ? "Lục xung"
        : dist === 4 || dist === 8
          ? "Tam hợp"
          : ["0-1", "2-11", "3-10", "4-9", "5-8", "6-7"].includes(pair)
            ? "Lục hợp"
            : dist === 0
              ? "Đồng chi"
              : "Ngoài nhóm lục hợp, tam hợp và lục xung"),
    relation(a.nap.naYinElement, b.nap.naYinElement),
    a.g.group === b.g.group
      ? "Cùng nhóm " + a.g.groupName
      : "Khác nhóm Đông và Tây tứ mệnh",
    a.g.trigram.name +
      " gặp " +
      b.g.trigram.name +
      " · " +
      a.g.directions.find((d) => d.direction === b.g.trigram.direction)
        ?.starName,
  ];
}
export function facts(d: Data) {
  const { z, bz, nap, num, g, p, day, astro, luck, patterns } = d;
  return [
    "Ẩn danh, " +
      z.yinYang +
      ", " +
      z.yearPillar +
      ", giờ " +
      z.hour.name +
      ", " +
      nap.naYin +
      ", " +
      z.bureau.name,
    ...z.palaces.map((c) =>
      [
        c.name,
        c.stemBranch,
        c.isBody ? "Thân cư" : "",
        c.tuan ? "Tuần" : "",
        c.triet ? "Triệt" : "",
        c.stars
          .map((s) =>
            [s.name, s.brightness, s.transformation].filter(Boolean).join(" "),
          )
          .join(", "),
      ]
        .filter(Boolean)
        .join(" · "),
    ),
    "Cách cục " + patterns.map((x) => x.name).join(", "),
    "Ngày xem " +
      day +
      " · " +
      luck.yearPillar +
      " · Đại hạn " +
      (luck.decade?.palace || "ngoài dải") +
      " · Tiểu hạn " +
      luck.minorLimit?.palace,
    "Tứ trụ " +
      d.pillars.map((x) => x.label).join(", ") +
      ". Nhật chủ " +
      bz.dayMaster.stem,
    "Cung phi " + g.trigram.name + " · " + g.groupName,
    "Đường đời " +
      num.lifePath +
      (p.name ? " · Sứ mệnh " + num.expression : ""),
    astro
      .slice(0, 3)
      .map((x) => x.name + " " + x.sign)
      .join(", "),
  ].join("\n");
}
