import {
  THIEN_KHOI_VI_TRI,
  viTriHongLoan,
  viTriThienHy,
  viTriThienKhoc,
  viTriThienHu,
  daoHoaViTri,
  decadeLuck,
  yearlyStars,
} from "@nhatnguyet/tu-vi";
import { toLunar, yearPillar } from "@nhatnguyet/am-lich";
import { vi, relation, type Data } from "./engine";
export function transits(z: Data["z"]) {
  const { stemIndex: s, branchIndex: b } = yearPillar(z.viewYear, vi);
  const khoi = THIEN_KHOI_VI_TRI[s];
  // Apply the branch and stem placement rules to the viewing year.
  const more: Record<string, number> = {
    "Thiên Khôi": khoi,
    "Thiên Việt": (20 - khoi) % 12,
    "Thiên Khốc": viTriThienKhoc(b),
    "Thiên Hư": viTriThienHu(b),
    "Hồng Loan": viTriHongLoan(b),
    "Thiên Hỷ": viTriThienHy(b),
    "Đào Hoa": daoHoaViTri(b),
    "Tang Môn": (b + 2) % 12,
    "Bạch Hổ": (b + 8) % 12,
  };
  return [
    ...yearlyStars(z),
    ...Object.entries(more).map(([name, palaceIndex]) => ({
      name: "Lưu " + name,
      palaceIndex,
      palace: z.palaces[palaceIndex].name,
    })),
  ];
}
const palette: Record<string, string> = {
  Kim: "#606874",
  Mộc: "#067137",
  Thủy: "#065BC4",
  Hỏa: "#bd2026",
  Thổ: "#a45900",
};
const groups: Record<string, string> = {
  Kim: "Vũ Khúc|Thất Sát|Văn Xương|Kình Dương|Đà La|Bạch Hổ|Tấu Thư|Thiên La|Thiên Võng|Hoa Cái|Địa Võng|Thiên Hình|Phá Toái|Bác Sỹ|Thiếu Âm|Phi Liêm",
  Mộc: "Thiên Cơ|Thiên Lương|Tham Lang|Đào Hoa|Đường Phù|Địa Giải|Bát Tọa|Tang Môn|Hóa Lộc|Ân Quang|Thiên Tài|Tướng Quân|Lưu Niên Văn Tinh",
  Thủy: "Thiên Đồng|Cự Môn|Thái Âm|Phá Quân|Thiên Tướng|Hữu Bật|Văn Khúc|Thiên Khốc|Thiên Hư|Thiên Diêu|Thiên Y|Lưu Hà|Hồng Loan|Thiên Hỷ|Thanh Long|Hóa Kỵ|Hóa Quyền|Hóa Khoa|Tam Thai|Long Đức|Thiên Thọ",
  Hỏa: "Thái Dương|Liêm Trinh|Hỏa Tinh|Linh Tinh|Địa Không|Địa Kiếp|Thiên Mã|Thiên Không|Kiếp Sát|Thái Tuế|Tuế Phá|Phục Binh|Đại Hao|Tiểu Hao|Thiên Khôi|Thiên Việt|Nguyệt Đức|Thiên Quan|Hỷ Thần|Điếu Khách|Quan Phù|Quan Phủ|Thiếu Dương|Đẩu Quân|Tử Phù",
  Thổ: "Tử Vi|Thiên Phủ|Tả Phù|Lộc Tồn|Quốc Ấn|Thiên Phúc|Thiên Đức|Phúc Đức|Thiên Quý|Thiên Giải|Thiên Trù|Phong Cáo|Thai Phụ|Cô Thần|Quả Tú|Thiên Thương|Bệnh Phù|Thiên Sứ|Giải Thần|Phượng Các|Long Trì|Lực Sĩ|Trực Phù",
};
const ink = Object.fromEntries(
  Object.entries(groups).flatMap(([k, s]) =>
    s.split("|").map((n) => [n, palette[k]]),
  ),
);
const negative =
  "Thiên Khốc|Thiên Hư|Thiên Thương|Thiên Sứ|Đẩu Quân|Thiên Diêu|Thiên Hình|Thái Tuế|Tuế Phá|Tử Phù|Quan Phù|Quan Phủ|Phục Binh|Kiếp Sát|Đại Hao|Tiểu Hao|Điếu Khách|Hóa Kỵ|Tang Môn|Bệnh Phù|Bạch Hổ|Thiên La|Địa Võng|Quả Tú|Cô Thần|Phá Toái|Thiên Không|Phi Liêm|Trực Phù".split(
    "|",
  );
const signs: Record<string, string> = {
  "Tử Vi": "−",
  "Thiên Cơ": "−",
  "Thái Dương": "+",
  "Vũ Khúc": "−",
  "Thiên Đồng": "+",
  "Liêm Trinh": "−",
  "Thiên Phủ": "+",
  "Thái Âm": "−",
  "Tham Lang": "+",
  "Cự Môn": "−",
  "Thiên Tướng": "+",
  "Thiên Lương": "+",
  "Thất Sát": "+",
  "Phá Quân": "−",
};
export const chi = "Thủy Thổ Mộc Mộc Thổ Hỏa Hỏa Thổ Kim Kim Thổ Thủy".split(
  " ",
);
const pos = [
  [2, 3],
  [1, 3],
  [0, 3],
  [0, 2],
  [0, 1],
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [3, 1],
  [3, 2],
  [3, 3],
];
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replace(/[\u0000-\u001f]/g, " ");
const navy = "#152642",
  gold = "#985612";
export function weight({ z }: Data) {
  const { year, month, day } = z.lunar;
  const value =
    [
      12, 9, 6, 7, 12, 5, 9, 8, 7, 8, 5, 9, 16, 8, 8, 19, 12, 6, 8, 7, 5, 15, 6,
      16, 15, 8, 9, 12, 10, 7, 15, 6, 5, 14, 14, 9, 7, 7, 9, 12, 8, 7, 13, 5,
      14, 5, 9, 17, 5, 5, 12, 8, 8, 6, 19, 6, 8, 16, 10, 7,
    ][(year - 1864) % 60] +
    [6, 7, 18, 9, 5, 16, 9, 15, 18, 18, 9, 5][month - 1] +
    [
      5, 10, 8, 15, 16, 15, 8, 16, 8, 16, 9, 17, 8, 17, 10, 8, 9, 18, 5, 15, 10,
      9, 8, 9, 15, 18, 7, 8, 16, 6,
    ][day - 1] +
    [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6][z.hour.index];
  return Math.floor(value / 10) + " lượng " + (value % 10) + " chỉ";
}
export function masters({ z, nap }: Data) {
  const boss =
    "Tham Lang|Cự Môn|Lộc Tồn|Văn Khúc|Liêm Trinh|Vũ Khúc|Phá Quân|Vũ Khúc|Liêm Trinh|Văn Khúc|Lộc Tồn|Cự Môn".split(
      "|",
    )[z.lifePalace];
  const body =
    "Hỏa Tinh|Thiên Tướng|Thiên Lương|Thiên Đồng|Văn Xương|Thiên Cơ".split("|")[
      nap.branchIndex % 6
    ];
  const lai = z.palaces.find(
    (c) => c.stemBranch.split(" ")[0] === nap.stem && c.index >= 2,
  );
  return { boss, body, lai };
}
export function chart(d: Data, selected = d.z.lifePalace, interactive = false) {
  const { z, p, luck: l, nap } = d,
    lunar = toLunar(p.date, vi),
    decades = decadeLuck(z),
    annual = transits(z);
  const { boss, body, lai } = masters(d);
  const out = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="3400" viewBox="0 0 1280 1700" font-family="Times New Roman, Noto Serif, serif"><rect width="1280" height="1700" fill="#fffaf0"/>',
  ];
  function txt(
    x: number,
    y: number,
    v: string,
    size = 20,
    color = navy,
    anchor = "start",
    bold = false,
    max = 300,
    colorWater = false,
  ) {
    const len =
      Array.from(v).reduce(
        (a, t) =>
          a +
          (/[MWĐÔỤ]/.test(t)
            ? 0.94
            : /[ ilI.]/.test(t)
              ? 0.29
              : /[A-ZÀ-Ỹ]/.test(t)
                ? 0.72
                : 0.53),
        0,
      ) * size;
    out.push(
      '<text x="' +
        x +
        '" y="' +
        y +
        '" font-size="' +
        size +
        '" fill="' +
        color +
        '" text-anchor="' +
        anchor +
        '" font-weight="' +
        (bold ? 700 : 400) +
        '" ' +
        (len > max
          ? 'textLength="' + max + '" lengthAdjust="spacingAndGlyphs"'
          : "") +
        ">" +
        (colorWater
          ? escape(v).replaceAll(
              "Thủy",
              `<tspan fill="${palette.Thủy}">Thủy</tspan>`,
            )
          : escape(v)) +
        "</text>",
    );
  }
  const short = (start: number, i: number) =>
    z.palaces[(z.lifePalace + i - start + 12) % 12].name
      .replace("Thiên Di", "Di")
      .replace("Điền Trạch", "Điền")
      .replace("Phu Thê", "Phối")
      .replace("Phụ Mẫu", "Phụ")
      .split(" ")[0]
      .toUpperCase();
  const dec = z.palaces.find((a) => a.name === l.decade?.palace)?.index;
  const anchors = [
    "790,1230",
    "490,1230",
    "330,1230",
    "330,1025",
    "330,615",
    "330,410",
    "490,410",
    "790,410",
    "950,410",
    "950,615",
    "950,1025",
    "950,1230",
  ];
  out.push(
    '<polygon points="' +
      [0, 4, 8].map((k) => anchors[(selected + k) % 12]).join(" ") +
      '" fill="none" stroke="#907ab2" stroke-width="3" opacity=".26"/><polyline points="' +
      anchors[selected] +
      " " +
      anchors[(selected + 6) % 12] +
      '" stroke="#e89779" stroke-width="3" opacity=".4"/>',
  );
  for (const c of z.palaces) {
    const i = c.index,
      [x, y] = pos[i],
      major = c.stars.filter((s) => s.kind === "major");
    const cols: [string[], string[]] = [[], []];
    const push = (s: string, neg = false) =>
      cols[neg || negative.includes(s.replace(/^L\. /, "")) ? 1 : 0].push(s);
    for (const s of c.stars) {
      if (s.kind !== "major" && s.kind !== "growth")
        push(s.name, s.group === "malefic");
      if (s.transformation) push(s.transformation);
    }
    annual
      .filter((s) => s.palaceIndex === i)
      .forEach((s) =>
        push(s.name.replace(/^Lưu /, "L. "), /Kình|Đà La/.test(s.name)),
      );
    l.transformations
      .filter((s) => s.palaceIndex === i)
      .forEach((s) => push("L. " + s.type));
    out.push(
      '<g transform="translate(' +
        x * 320 +
        " " +
        y * 410 +
        ')" ' +
        (interactive
          ? 'data-cell="' +
            i +
            '" aria-pressed="' +
            (selected === i) +
            '" role="button" tabindex="0" aria-label="' +
            c.name +
            " · " +
            c.branch +
            '"'
          : "") +
        ">",
    );
    out.push(
      '<rect x="1" y="1" width="318" height="408" stroke="' +
        (selected === i ? gold : navy) +
        '" stroke-width="' +
        (selected === i ? 3 : 1.5) +
        '" fill="' +
        (selected === i ? "#ffedc4" : "#fffaf0") +
        '"/>',
    );
    txt(10, 26, c.stemBranch[0] + "." + c.branch, 19);
    txt(
      160,
      26,
      c.name.toUpperCase(),
      21,
      palette[chi[i]],
      "middle",
      true,
      167,
    );
    txt(
      308,
      26,
      String(decades.find((a) => a.palaceIndex === i)?.fromAge ?? ""),
      20,
      navy,
      "end",
      true,
    );
    txt(
      10,
      55,
      (i % 2 ? "−" : "+") + chi[i],
      17,
      chi[i] === "Thủy" ? palette.Thủy : navy,
    );
    txt(
      310,
      55,
      "Th." + l.months.find((a) => a.index === i)?.month,
      17,
      navy,
      "end",
    );
    major.forEach((s, j) =>
      txt(
        160,
        55 + j * 25,
        signs[s.name] +
          s.name.toUpperCase() +
          (s.brightness ? " (" + s.brightness[0] + ")" : ""),
        20,
        ink[s.name],
        "middle",
        true,
        188,
      ),
    );
    if (!major.length) txt(160, 55, "Vô chính diệu", 17, "#616779", "middle");
    const base = major.length > 1 ? 108 : 87;
    cols.forEach((col, j) => {
      const gap = Math.min(26, (359 - base) / Math.max(1, col.length - 1));
      col.forEach((s, k) =>
        txt(
          10 + j * 154,
          base + k * gap,
          s,
          Math.min(19, gap * 0.85),
          ink[s.replace(/^L\. /, "")],
          "start",
          false,
          145,
        ),
      );
    });
    const flags = [
      c.isBody ? "THÂN" : "",
      c.tuan ? "TUẦN" : "",
      c.triet ? "TRIỆT" : "",
    ].filter(Boolean);
    if (flags.length)
      txt(160, 381, flags.join(" · "), 15, "#a12525", "middle", true);
    txt(
      9,
      402,
      dec == null ? "ĐV. —" : "ĐV." + short(dec, i),
      16,
      navy,
      "start",
      false,
      91,
    );
    txt(
      160,
      402,
      c.stars.find((s) => s.kind === "growth")?.name || "",
      17,
      gold,
      "middle",
      true,
      104,
    );
    txt(
      311,
      402,
      "LN." + short(l.yearPalace.index, i),
      16,
      navy,
      "end",
      false,
      91,
    );
    out.push("</g>");
  }
  txt(640, 480, "MỆNH ĐỒ", 32, gold, "middle", true);
  txt(640, 535, "Lá số Tử Vi", 43, navy, "middle", true);
  txt(
    640,
    582,
    interactive ? p.name || "Cá nhân" : "Đã ẩn thông tin cá nhân",
    28,
    navy,
    "middle",
    true,
    550,
  );
  const [y, m, b] = p.date.split("-");
  const rows = interactive
    ? [
        ["Năm sinh", y + " · " + lunar.yearName],
        [
          "Tháng",
          m +
            " (" +
            lunar.month +
            (lunar.leap ? " nhuận" : "") +
            ") · " +
            lunar.monthName,
        ],
        ["Ngày", b + " (" + lunar.day + ") · " + lunar.dayName],
        ["Giờ sinh", p.time + " · " + d.pillars[3].label],
        ["Năm xem", l.year + " · " + l.yearPillar + " · " + l.age + " tuổi mụ"],
        [
          "Âm dương",
          z.yinYang +
            " · " +
            (z.lifePalace % 2 === nap.branchIndex % 2
              ? "Thuận lý"
              : "Nghịch lý"),
        ],
        ["Bản mệnh", nap.naYin + " · " + z.bureau.name],
        [
          "Mệnh và Cục",
          relation(z.bureau.name.split(" ")[0], nap.naYinElement),
        ],
        ["Cân lượng", weight(d)],
        ["Chủ mệnh", boss],
        ["Chủ thân", body],
        ["Lai nhân cung", lai?.name || "—"],
        ["Thân cư", z.palaces[z.bodyPalace].name],
        [
          "Đại hạn",
          l.decade
            ? l.decade.palace + " · " + l.decade.fromAge + "–" + l.decade.toAge
            : "Ngoài dải",
        ],
        ["Tiểu hạn", l.minorLimit.palace],
      ]
    : [
        ["Cục", z.bureau.name],
        ["Mệnh tại", z.palaces[z.lifePalace].branch],
        ["Thân cư", z.palaces[z.bodyPalace].name],
        ...z.palaces.flatMap((c) =>
          c.stars
            .filter((s) => s.transformation)
            .map((s) => [s.transformation!, s.name + " · " + c.name]),
        ),
      ];
  rows.forEach(([k, v], j) => {
    txt(376, 636 + j * 39, k, 22, "#526073");
    txt(
      563,
      636 + j * 39,
      v,
      23,
      navy,
      "start",
      true,
      360,
      ["Bản mệnh", "Mệnh và Cục", "Cục"].includes(k),
    );
  });
  txt(
    14,
    1678,
    "M Miếu   ·   V Vượng   ·   Đ Đắc   ·   B Bình hòa   ·   H Hãm",
    18,
    navy,
    "start",
    false,
    478,
  );
  Object.entries(palette).forEach(([k, v], i) =>
    txt(540 + i * 83, 1678, k, 20, v, "middle", true),
  );
  txt(
    1260,
    1678,
    "ĐV Đại vận   ·   LN Lưu niên   ·   L. Sao lưu",
    17,
    navy,
    "end",
    false,
    335,
  );
  return out.join("") + "</svg>";
}
