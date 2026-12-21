import { facts, type Data, elements } from "./engine";
import { palace } from "./interpret";

// Only derived and explicitly selected fields cross the sharing boundary.
export function contextFor(d: Data, page: string, index = d.z.lifePalace) {
  const { z, luck, astro, num } = d;
  switch (page) {
    case "tuvi": {
      const c = z.palaces[index];
      if (!c) return "";
      const reasons = palace(d, index).filter((x) =>
        [
          "local",
          "borrow",
          "links",
          "changes",
          "four",
          "mix",
          "plus",
          "minus",
          "moving",
          "combined",
          "block",
        ].includes(x.rule.result.key),
      );
      return [
        "Đang đọc cung " + c.name,
        ...reasons.map((r) => r.rule.type + " · " + r.text),
        facts(d),
      ].join("\n");
    }
    case "han":
      return [
        "Lớp vận hạn",
        "Đại hạn " + (luck.decade?.palace ?? "ngoài dải"),
        "Tiểu hạn " + luck.minorLimit.palace,
        "Lưu niên " + luck.yearPalace.palace,
        ...luck.transformations.map(
          (t) => t.star + " " + t.type + " tại " + t.palace,
        ),
      ].join("\n");
    case "nghe":
      return z.palaces
        .filter((c) =>
          ["Quan Lộc", "Tài Bạch", "Nô Bộc", "Thiên Di"].includes(c.name),
        )
        .map((c) => c.name + " · " + c.stars.map((s) => s.name).join(", "))
        .join("\n");
    case "sao":
      return astro.map((a) => a.name + " · " + a.sign).join("\n");
    case "battu":
      return [
        "Nhật chủ thuộc " + d.bz.dayMaster.element,
        ...elements.map((s, i) => s + " × " + d.count[i]),
      ].join("\n");
    case "so":
      return (
        "Đường đời " +
        num.lifePath +
        " · Thái độ " +
        num.attitude +
        (d.p.name ? " · Sứ mệnh " + num.expression : "")
      );
    case "menh":
    case "phongthuy":
      return (
        "Hành nạp âm " +
        d.nap.naYinElement +
        " · Cung phi " +
        d.g.trigram.name +
        " · " +
        d.g.groupName
      );
    case "hop":
    case "ten":
      return "";
    default:
      return facts(d);
  }
}
export const questions = [
  "Hãy luận giải các điểm nổi bật và nêu căn cứ cho từng nhận định.",
  "Hãy giải thích mối liên hệ giữa các thành phần của kết quả này bằng tiếng Việt dễ hiểu.",
  "Những yếu tố nào bổ trợ hoặc cản trở nhau? Điều gì chưa đủ dữ kiện để kết luận?",
  "Hãy gợi ý ba câu hỏi tự suy ngẫm dựa trên kết quả này, kèm lý do.",
  "Hãy đối chiếu các lớp thời vận với lá số gốc. Phân biệt rõ dữ kiện từng lớp.",
];
