import type { Result } from "./palace-rules";
import { lightMeaning } from "./palace-rules";
const degree: Record<string, string> = {
  indirect:
    "Hãy đối chiếu cách ứng xử này với những lần bạn thực sự gặp hoàn cảnh tương tự. Đây là một gợi ý gián tiếp nên cần thận trọng hơn khi áp dụng cho bản thân.",
  limited:
    "Bạn có thể thấy điều này rõ trong một số lần, còn ở những lần khác lại khó làm theo ý mình. Hãy nhìn cả lúc thuận lợi lẫn lúc bị cản trở trước khi coi đây là một nét thường xuyên.",
  uneven:
    "Có phần bạn làm khá tự nhiên, nhưng để dung hòa cả hai điều cùng lúc có thể tốn sức. Hãy nhớ lại xem khi bị thúc ép, bạn thường phải bỏ qua điều gì.",
  strained:
    "Bạn có thể muốn làm như vậy nhưng khi bị đặt vào thế khó lại không dễ thực hiện. Điều đáng chú ý là khoảng cách giữa ý định ban đầu và cách bạn phản ứng khi chịu sức ép.",
  clear:
    "Nét này có thể khá dễ nhận ra qua những lựa chọn lặp lại hằng ngày, kể cả khi bạn không chủ ý thể hiện với ai.",
  situational:
    "Đây có thể là một thế mạnh khi bạn có đủ thời gian để hiểu tình huống trước khi phản ứng.",
  neutral:
    "Hoàn cảnh và người cùng tham gia có thể ảnh hưởng nhiều đến việc bạn có chọn cách ứng xử này hay không.",
};
const mainNames = (x: Result) => x.main.map((s) => s.name).join(" và ");
const references = {
  classic: "Tử Vi Đẩu Số Toàn Thư, quyển I, phần hỏi đáp về các sao",
  data: "Nhật Nguyệt · vị trí và nhóm sao trên lá số gốc",
  factors: "Tử Vi Khảo Luận · Tứ Hóa, Tuần Triệt và bại tinh",
  editorial: "Mệnh Đồ · tình huống minh họa và gợi ý tự đối chiếu",
};
export type Passage = {
  title: string;
  paragraphs: string[];
  why: string[];
  sources: string[];
};
export function composePalace(x: Result, level: number) {
  const { trait, style, topic, p } = x;
  const sections: Passage[] = [];
  const seen = new Set<string>();
  function add(
    title: string,
    items: (string | false | undefined)[],
    why: (string | false | undefined)[],
    sources: string[],
  ) {
    const paragraphs = items.filter((s): s is string => {
      if (!s || seen.has(s)) return false;
      seen.add(s);
      return true;
    });
    if (paragraphs.length)
      sections.push({
        title,
        paragraphs,
        why: why.filter((s): s is string => !!s),
        sources,
      });
  }
  const { classic, data, factors, editorial } = references;
  const local = x.main
    .map(
      (s) =>
        s.name +
        (s.brightness
          ? " (" + s.brightness + ", " + lightMeaning(s.brightness) + ")"
          : ""),
    )
    .join(". ");
  const origin = x.borrowed
    ? "Cung " +
      p.name +
      " không có sao chính. Chỉ mượn góc nhìn từ " +
      x.base.name +
      " ở phía đối diện, không chuyển độ sáng hay các dấu hiệu đi kèm sang cung này."
    : "Sao chính nằm ngay tại cung " + p.name + ".";
  const evidence = [
    origin,
    local && local + ".",
    trait && mainNames(x) + " gợi xu hướng " + trait.trait + ".",
  ];
  const boundary =
    x.barriers &&
    x.barriers +
      " nằm ở cung " +
      p.name +
      ". Vì tác động cản trở có thể làm yếu cả mặt thuận và mặt khó, lời luận giảm mức khẳng định ở cả hai phía. Không coi đây là dấu hiệu đảo ngược hoàn toàn.";
  const positive = x.help[0]?.example || x.supports[0]?.example;
  const obstacle = x.friction?.example || x.pressures[0]?.example;
  const describe = (list: Result["supports"]) =>
    list.map((a) => a.names.join(" và ") + " gợi " + a.meaning + ".");
  const change = (a: Result["changes"][number]) =>
    a.name + " đi cùng " + a.type + " làm nổi bật " + a.meaning + ".";
  const body =
    x.body &&
    "Trên lá số, Thân nằm tại " +
      p.name +
      ". Theo cách đọc truyền thống, đây là lĩnh vực đáng đối chiếu với những lựa chọn bạn thực sự dành thời gian thực hiện.";
  const localCue =
    x.changes[0]?.meaning || x.supports[0]?.meaning || x.pressures[0]?.meaning;
  const shape = x.borrowed
    ? "Bạn có nhận thấy mình thường " + trait?.trait + " không?"
    : trait && style
      ? topic.opening + " " + trait.trait + "."
      : "";
  add(
    "Tổng quan",
    [
      x.borrowed &&
        localCue &&
        "Điều đáng để ý trước tiên là " + localCue + ".",
      x.borrowed &&
        "Ở cung này không có sao chính. Vì vậy, hãy thử nhìn mối liên hệ giữa " +
          topic.link +
          " và " +
          x.linked.find((a) => a.isOpposite)?.topic.link +
          ". Phần dưới chỉ là một cách đối chiếu gián tiếp.",
      trait && shape,
      trait &&
        (!x.borrowed || !!x.barriers) &&
        (level > 0 || !!x.barriers || x.strength === "strained") &&
        degree[x.barriers ? "limited" : x.strength],
      x.body &&
        level > 0 &&
        "Để hiểu mình hơn, hãy so sánh điều bạn nghĩ là quan trọng với thời gian bạn thực sự dành cho " +
          topic.link +
          ".",
      !trait &&
        "Chưa có đủ căn cứ để mô tả một khuynh hướng nổi bật ở cung này.",
    ],
    [
      x.borrowed &&
        localCue &&
        "Ưu tiên dấu hiệu ngay tại cung này về " +
          localCue +
          " trước khi nhìn sang cung đối diện.",
      ...evidence,
      boundary,
      body,
    ],
    [data, classic, editorial, ...(boundary ? [factors] : [])],
  );
  const link = x.related;
  const overlap =
    link && x.mirror
      ? "Bạn có thể nhận ra điểm tương đồng nếu nhìn lại " +
        link.topic.link +
        ". Chẳng hạn, khi ấy bạn cũng có thể " +
        link.trait?.trait +
        "."
      : "";
  const relation =
    link &&
    link.trait &&
    "Ở " +
      link.cell.name +
      ", " +
      link.major.map((a) => a.name).join(" và ") +
      " gợi xu hướng " +
      link.trait.trait +
      ". " +
      (x.mirror
        ? "Hai cung cùng nhấn mạnh một cách ứng xử, nên có thể đối chiếu giữa hai hoàn cảnh."
        : "Đây là một góc nhìn bổ sung, không thay thế các dấu hiệu trong cung đang xét.");
  add(
    topic.heading,
    [
      level > 0 && topic.scene,
      style && topic.examples[style],
      level > 0 && overlap,
      (x.borrowed || level === 2) && topic.bridge,
    ],
    [
      trait &&
        "Ví dụ ở trên kết hợp chủ đề của cung " +
          p.name +
          " với xu hướng " +
          trait.trait +
          ".",
      (x.borrowed || level === 2) &&
        "Câu hỏi đối chiếu dựa vào cung " +
          x.linked.find((a) => a.isOpposite)?.cell.name +
          " nằm đối diện " +
          p.name +
          ".",
      relation,
      "Tình huống là ví dụ để bạn kiểm tra với trải nghiệm riêng, không phải sự việc được dự đoán.",
    ],
    [classic, editorial],
  );
  const safe = x.strength === "strained" || x.borrowed || !!x.barriers;
  const signal =
    x.supports.length && x.help.length && x.supports[0].example !== positive
      ? x.supports[0].example
      : "";
  add(
    "Điểm thuận lợi",
    [
      positive || (style && topic.gain),
      level > 0 && signal,
      level > 0 && positive && !signal && !x.mixed && topic.gain,
      level === 2 && x.help[1]?.example,
      level === 2 && x.supports[1]?.example,
      level === 2 &&
        link &&
        !overlap &&
        link.trait &&
        "Thử đối chiếu thêm với " +
          link.topic.link +
          ". Trong hoàn cảnh đó, bạn có thường " +
          link.trait.trait +
          " không?",
      level > 0 && x.mixed && topic.balance,
    ],
    [
      ...x.help.map(change),
      ...describe(x.supports),
      trait && !positive && evidence[2],
      boundary,
      relation,
    ],
    [data, classic, editorial, ...(x.help.length || boundary ? [factors] : [])],
  );
  const contextualRisk =
    style && "limits" in topic ? topic.limits[style] : undefined;
  const risk =
    contextualRisk ||
    (trait &&
      (safe
        ? "Khi chịu sức ép, bạn có dễ "
        : "Điểm mạnh này đôi khi cũng khiến bạn ") +
        trait.risk +
        (safe ? " không?" : "."));
  add(
    "Những khó khăn và hạn chế",
    [
      risk,
      level > 0 && obstacle,
      level > 0 && !contextualRisk && topic.limit,
      level === 2 && x.friction && x.pressures[0]?.example,
      level === 2 && x.pressures[1]?.example,
    ],
    [
      !contextualRisk &&
        trait &&
        "Nếu quá chú trọng một mặt của vấn đề, bạn có thể " +
          trait.risk +
          ". Đây là mặt hạn chế được suy ra từ cách đọc " +
          mainNames(x) +
          ".",
      x.friction && change(x.friction),
      ...describe(x.pressures),
      boundary,
      contextualRisk &&
        "Với " +
          mainNames(x) +
          ", xu hướng " +
          trait?.trait +
          " được đối chiếu với cách bạn dùng thời gian nghỉ khi căng thẳng.",
      "Trong hoàn cảnh này cần xét thêm " +
        topic.issue.toLocaleLowerCase("vi") +
        ".",
    ],
    [
      data,
      editorial,
      ...(x.pressures.length || x.friction || boundary ? [factors] : []),
    ],
  );
  add(
    "Lời khuyên",
    [
      topic.tip,
      level > 0 && topic.reflect,
      level === 2 &&
        x.stage &&
        "Nếu dùng hình ảnh “" +
          x.stage +
          "” để nhìn lại " +
          topic.link +
          ", bạn muốn dành thêm thời gian cho việc gì và bớt thời gian cho việc gì?",
      level > 0 &&
        x.barriers !== "" &&
        "Nếu lần thử đầu tiên chưa thuận lợi, hãy thu nhỏ việc cần làm rồi thử lại khi điều kiện thay đổi. Một lần vướng mắc chưa đủ để kết luận rằng cách này không hợp với bạn.",
    ],
    [
      level === 2 &&
        x.stage &&
        "Vòng Tràng Sinh tại đây ở bước " +
          x.growth +
          ". Hình ảnh “" +
          x.stage +
          "” chỉ dùng để đặt câu hỏi, không xác định bạn đang ở giai đoạn nào trong đời.",
      topic.issue +
        " là tình huống được chọn để tự đối chiếu với " +
        topic.link +
        ".",
      contextualRisk
        ? "Lời khuyên tập trung vào thời gian nghỉ và cách nhận biết lịch sinh hoạt bị xáo trộn."
        : trait && "Gợi ý này nhằm giảm khả năng bạn " + trait.risk + ".",
      boundary,
    ],
    [editorial, ...(boundary ? [factors] : [])],
  );
  return sections;
}
