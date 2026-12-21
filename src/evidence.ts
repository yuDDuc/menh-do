import type { Rule, infer } from "./infer";
type Finding = ReturnType<typeof infer>[number];
const units: Record<string, string> = {
  battu: "Bát Tự",
  menh: "nạp âm và Bát Trạch",
  phongthuy: "cung phi",
  so: "thần số học",
  ten: "chỉ số sứ mệnh",
  hop: "đối chiếu hai lá số",
  lich: "lịch âm Việt Nam",
  dich: "cấu tạo quẻ Kinh Dịch",
};
export function citation(r: Rule) {
  if (r.system === "NN.period")
    return "Nhật Nguyệt · đại hạn, tiểu hạn và sao lưu. Mệnh Đồ tính tháng hạn từ tiểu hạn.";
  if (r.system === "NN") {
    if (r.source.includes("toan-thu"))
      return (
        "Nhật Nguyệt · Tử Vi Đẩu Số Toàn Thư, cách " +
        (r.source.includes("巨機") ? "Cự Cơ cư Mão" : "Nhật Nguyệt giáp Mệnh")
      );
    if (r.type === "Cách cục")
      return "Nhật Nguyệt · điều kiện nhận diện cách cục";
    if (r.type === "Thời vận")
      return "Nhật Nguyệt · đối chiếu sao gốc và vận hạn";
    return "Nhật Nguyệt · an sao và lập cung. Mệnh Đồ đối chiếu các vị trí trên lá số.";
  }
  if (r.system === "Waite") return r.source.replace(/ · W\d+-\d+/g, "");
  if (r.system === "sao") return r.source;
  return "Nhật Nguyệt · " + (units[r.system] || r.type);
}
export function basis(x: Finding) {
  const f = x.inputs;
  switch (x.rule.id) {
    case "TV.overview":
      return (
        "Mệnh an tại " +
        f.life +
        ", Thân cư " +
        f.body +
        ". So sánh ngũ hành của bản mệnh với hành của cục cho thấy quan hệ " +
        f.link +
        "."
      );
    case "TV.local":
      return (
        "Ở cung " +
        f.name +
        ", " +
        f.major +
        " là chính tinh nằm ngay trong cung. Vì vậy phần này đọc trực tiếp các sao ấy trước khi xét sao chiếu từ nơi khác."
      );
    case "TV.borrow":
      return (
        "Cung " +
        f.name +
        " không có chính tinh. Sao ở cung " +
        f.opposite +
        " nằm trên cùng trục đối diện nên được dùng để tham khảo."
      );
    case "TV.links":
      return "Từ cung đang đọc, đếm cách bốn và tám vị trí để tìm hai cung tam hợp, cách sáu vị trí để tìm cung đối diện.";
    case "TV.mix":
      return "Cát tinh và sát tinh cùng xuất hiện ở cung này. Cần xem vai trò từng sao trước khi đánh giá ảnh hưởng chung.";
    default:
      return [...new Set(Object.values(f))].join(" · ");
  }
}
