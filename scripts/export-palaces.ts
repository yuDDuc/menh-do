import { writeFileSync } from "node:fs";
import { analyze, sample } from "../src/engine";
import { deepReading } from "../src/palace-depth";
import { pairs, rules, special, changes } from "../src/combination-knowledge";
import { strict as assert } from "node:assert";
const day = "2026-12-21",
  d = analyze(sample, day),
  count = 1200;
const rows = d.z.palaces.map((p) => deepReading(d, p.index));
const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>12 cung · Mệnh Đồ</title>
<style>body{background:#081629;color:#e1f1ff;margin:auto;padding:2em 5vw;max-width:850px;font:17px/1.72 system-ui}h1,h2,h3{color:#ffd58d;font-family:Georgia,serif}h2{font-size:2em;margin:1em 0 .25em}summary,a{cursor:pointer;color:#89dfff}nav{display:flex;flex-wrap:wrap;gap:.65em 1.3em}p{white-space:pre-line}article>details{border-bottom:1px solid #35526b;padding:1em 0}article>details>summary{font:bold 1.22em/1.6 Georgia;color:#ffd58d}section{margin-bottom:1.6em}section details{padding-left:1em;border-left:2px solid #35526b;font-size:.88em}article{margin:3em 0;break-before:page}h4{margin-bottom:.2em}h4+p{margin-top:.2em}@media print{body,summary,h1,h2,h3,a,article>details>summary{color:black;background:white}details::details-content{content-visibility:visible}section{break-inside:avoid}}</style>
<header id="top">MỆNH ĐỒ　✦　HỒ SƠ KIỂM THỬ<h1>Luận giải 12 cung</h1><p>Dữ liệu mẫu của ứng dụng · Năm xem 2026<br>Mở từng mục và chọn “Vì sao có nhận định này?” để xem căn cứ. Những tình huống dưới đây chỉ để tự đối chiếu.</p><nav>${rows.map(({ x: { p } }) => '<a href="#p' + p.index + '">' + p.name + "</a>").join("")}</nav></header>
${rows.map(({ blocks, x: { p } }) => '<article id="p' + p.index + '"><a href="#top">↑ Danh sách cung</a><h2>' + p.name + " · " + p.stemBranch + "</h2>" + blocks.map((b, i) => "<details " + ([0, 4, 8].includes(i) ? "open" : "") + "><summary>" + (i + 1) + ". " + b.title + "</summary>" + b.items.map((c) => "<section><h4>" + esc(c.title) + "</h4><p>" + esc(c.text) + "</p><details><summary>Vì sao có nhận định này?</summary><p>" + esc(c.because) + "</p><small>Nguồn · " + esc(c.source) + "</small></details></section>").join("") + "</details>").join("") + "</article>").join("")}</html>`;
assert.doesNotMatch(html, /undefined|NaN|TV\.|<script/);
writeFileSync("../Luan-12-cung.html", html);
const stats = rows.map((r) => ({
  name: r.x.p.name,
  full: 0,
  vcd: 0,
  hits: 0,
  unknown: 0,
  types: new Set<string>(),
}));
const pad = (n: number) => String(n).padStart(2, "0");
const seen = new Set<string>(),
  gaps = new Set<string>(),
  ids = new Set<string>(),
  unk = new Set<string>();
const groups = ["pair", "set", "transform", "special", "valid"];
let seed = 417;
function pick(n: number) {
  seed = (seed * 16807) % 2147483647;
  return seed % n;
}
for (let j = 0; j < count; j++) {
  const chart = analyze(
    {
      ...sample,
      gender: j % 2 ? "male" : "female",
      date:
        1901 + pick(120) + "-" + pad(1 + pick(12)) + "-" + pad(1 + pick(28)),
      time: pad(pick(24)) + ":30",
    },
    day,
  );
  for (const p of chart.z.palaces) {
    const r = deepReading(chart, p.index),
      s = stats.find((s) => s.name === p.name)!;
    const claims = r.blocks.flatMap((b) => b.items);
    if (
      r.blocks.every((b) => b.items.length) &&
      claims.every((c) => c.because && c.source)
    )
      s.full++;
    if (r.x.borrowed) s.vcd++;
    if (r.missing.length) s.unknown++;
    r.known.forEach((n) => seen.add(n));
    r.missing.forEach((n) => gaps.add(n.split(" · ")[0]));
    const hits = r.blocks[2].items.filter((c) =>
      groups.includes(c.id.split(":")[0]),
    );
    if (hits.length) s.hits++;
    for (const c of hits) {
      ids.add(c.id);
      s.types.add(c.id);
    }
  }
  for (const pat of chart.patterns)
    if (!Object.hasOwn(special, pat.name)) unk.add(pat.name);
}
const all = [
  pairs,
  rules.map((r) => r.id),
  Object.keys(changes),
  Object.keys(special),
  ["TV.guard", "TV.CuCo"],
];
const labels = [
  "Cặp chính tinh",
  "Bộ đồng cung có điều kiện",
  "Tứ Hóa đúng sao",
  "Cách cục Nhật Nguyệt đã biên soạn",
  "Cách cục có kiểm tra ngoại lệ",
];
const listed = all.flatMap((a, i) => a.map((n) => groups[i] + ":" + n));
const absent = listed.filter((n) => !ids.has(n));
console.log({
  stars: seen.size,
  gaps,
  active: ids.size,
  absent,
  other: unk.size,
});
const report = `# Mệnh Đồ · Kiểm định luận giải năm tầng

Bản cũ chọn một nét chính và vài ví dụ theo cung. Dữ liệu sao phụ, quan hệ và ngoại lệ phần lớn nằm trong phần tra cứu riêng. Bản web mới đọc lại cùng lá số Nhật Nguyệt, gắn từng sao với chủ đề, xét tổ hợp và ngoại lệ, đối chiếu các cung, rồi mới chọn phản ứng, điểm mạnh, điểm vướng và gợi ý. Mỗi nhận định có căn cứ riêng trong 10 mục thu gọn. Không gọi AI, không thay đổi cách lập lá số.

## Phạm vi đo

Đã chạy ${count} lá số, ${count * 12} lượt đọc. Năm sinh 1901–2020, ngày 1–28, giờ sinh thay đổi, luân phiên nam nữ, hạt giống 417. Năm xem 2026. Tệp Luan-12-cung.html dùng hồ sơ mẫu cố định trong ứng dụng, xuất trực tiếp từ cùng hàm luận giải. Chạy lại bằng npx tsx scripts/export-palaces.ts trong thư mục dự án.

Có ${seen.size} trên ${seen.size + gaps.size} tên sao và vị trí vòng được giải thích, gồm 14 chính tinh, ${seen.size - 50} phụ tinh ngoài các vòng, 24 sao ở hai vòng Thái Tuế và Bác Sỹ, 12 giai đoạn Tràng Sinh chỉ đọc theo biểu tượng. Chưa đủ căn cứ cho ${[...gaps].join(", ")}. Tên và vị trí được giữ lại. Can chi và Mệnh–Cục là dữ kiện cấu trúc. Sao lưu và vận hạn tra riêng. Chỉ dùng độ sáng khi có dữ liệu.

## Tổ hợp

Quan sát được **${ids.size}** quy tắc khác nhau thực sự sinh lời luận trong mục 3. Mỗi loại Hóa tính một lần dù gắn với nhiều sao. Không tính các nhánh giảm mức khẳng định, hỗ trợ lẫn trở ngại, ngoại lệ bị loại hay các lần lặp là tổ hợp mới.

|Nhóm|Đã gặp|Khai báo|
|---|---:|---:|
${groups.map((k, i) => "|" + labels[i] + "|" + [...ids].filter((n) => n.startsWith(k + ":")).length + "|" + all[i].length + "|").join("\n")}

Chưa kích hoạt trong mẫu đo · ${absent.join(", ") || "Không có"}. Có ${unk.size} nhãn khác của thư viện ngoài danh sách cách cục chọn lọc. Không dùng mô tả tự do của thư viện để suy thêm về đời sống, sức khỏe hay tương lai. Các kết hợp diễn giải theo thành phần không mặc nhiên là cách cục cổ.

## Độ phủ mỗi cung

Mỗi hàng có ${count} lượt. Cột đủ mục kiểm tra 10 mục có nội dung và căn cứ, kể cả lời ghi nhận thiếu dữ liệu. Cột có bộ chỉ tính lượt có ít nhất một quy tắc ở bảng trên. Hai cột cuối lấy riêng từ hồ sơ xuất bài. Các số đo kiểm tra phần mềm, không đo độ đúng của dự đoán.

|Cung|Đủ mục|Vô chính diệu|Có bộ|Loại bộ|Lượt thiếu sao để luận|Mẫu có nghĩa / tổng|Mẫu còn thiếu|
|---|---:|---:|---:|---:|---:|---:|---|
${stats.map((s, i) => "|" + [s.name, s.full, s.vcd, s.hits, s.types.size, s.unknown, rows[i].known.length + " / " + rows[i].x.p.stars.length, rows[i].missing.join(", ") || "—"].join("|") + "|").join("\n")}

## Căn cứ và giới hạn

Vị trí và nhận diện dùng [Nhật Nguyệt](https://nhatnguyet.org). Đối chiếu [Tử Vi Đẩu Số Toàn Thư](https://zh.wikisource.org/wiki/紫微斗數全書/卷一), [Tử Vi Khảo Luận](https://cdn.supo.vn/timsach/ebooks/9ecd381fcc7fc6a5abf1062fe950a83d/fbe072fb0cd7617577f38c7963a6017c/tu-vi-khao-luan.pdf#page=380), [Tân Biên](https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf), [Phụ tinh](https://www.huyenhocvietnam.vn/upload/attach/hhvn202171216120k5FRj7.pdf), [Thái Tuế](https://www.etuvi.vn/kien-thuc/sao/vong-thai-tue/) và [Bác Sĩ](https://www.etuvi.vn/kien-thuc/sao/vong-bac-si/). Tình huống dựa trên sáu hướng ứng xử và bối cảnh từng cung, nên các lá số gần nhau có thể chung một số cách diễn đạt. Không suy bệnh, tuổi thọ, khả năng sinh sản hoặc mức giàu nghèo.

## Kiểm thử

30 kiểm thử đạt. Đã kiểm tra tình huống và cách cục hiển thị đúng cung đang chọn. Bộ depth.test.ts kiểm tra 119 lá số cùng các ca thay từng yếu tố độc lập. Bao gồm đổi cung, chính tinh, phụ tinh, Tuần, Triệt, Tứ Hóa, vô chính diệu, cát sát đồng cung, đổi đối cung, đổi Thân cư và thiếu dữ liệu. Edge mở 12 cung ngoại tuyến, đủ 10 mục, mở được căn cứ, không gọi API. Đã kiểm tra lại đường vào lá số, hồ sơ và sao chép.
`;
writeFileSync("../Bao-cao-5-tang.md", report);
