import { relation, type Data } from "./engine";
import { chi } from "./chart";
import { graph } from "./interpret";
import { palaceRules, lightMeaning, type Result } from "./palace-rules";
import { composePalace } from "./palace-copy";
import {
  sources as src,
  rules,
  changes,
  special,
} from "./combination-knowledge";
import scenes from "./life-scenes.json";
import stars from "./companion-stars.json";
import profiles from "./palace-traits.json";
import domains from "./palace-topics.json";
type Cell = Result["p"];
type Style = NonNullable<Result["style"]>;
export type Claim = {
  id: string;
  title: string;
  text: string;
  because: string;
  source: string;
  missing: boolean;
};
export type Chapter = { title: string; items: Claim[] };
const titles = [
  "Tổng quan",
  "Luận giải từng thành phần",
  "Phân tích các tổ hợp sao",
  "Ảnh hưởng từ những cung liên quan",
  "Biểu hiện trong cuộc sống",
  "Điểm mạnh và tiềm năng",
  "Hạn chế và mâu thuẫn nội tại",
  "Lời khuyên",
  "Tổng luận",
  "Cơ sở luận giải",
];
const sceneFor = (p: Cell) => scenes[p.name as keyof typeof scenes];
const topicFor = (p: Cell) => domains[p.name as keyof typeof domains];
const majors = (p: Cell) => p.stars.filter((s) => s.kind === "major");
const nameList = (p: Cell) =>
  majors(p)
    .map((s) => s.name)
    .join(" và ");
const traitOf = (p: Cell) =>
  profiles[
    majors(p)
      .map((s) => s.name)
      .sort()
      .join("+") as keyof typeof profiles
  ];
const otherStar = (name: string) =>
  Object.hasOwn(stars, name) ? stars[name as keyof typeof stars] : undefined;
const role: Record<
  Style,
  {
    goal: string;
    strength: string;
    hidden: string;
    crisis: string;
    condition: string;
    contrast: string;
  }
> = {
  lead: {
    goal: "giữ quyền quyết định đi cùng trách nhiệm",
    strength:
      "biến một tình huống mơ hồ thành việc có người đứng ra giải quyết",
    hidden:
      "người khác thấy bạn dứt khoát mà có thể không biết bạn ngại làm họ thất vọng",
    crisis:
      "Bạn dễ sốt ruột nếu mọi người vẫn chờ nhau. Quyết định sớm có thể giúp việc chạy tiếp, nhưng người chưa kịp lên tiếng dễ nghĩ rằng ý kiến của họ không còn giá trị.",
    condition:
      "mọi người đồng ý trước ai có quyền chốt và ai được yêu cầu xem lại",
    contrast: "định hướng",
  },
  plan: {
    goal: "hiểu đủ các khả năng trước khi đặt mình vào một cam kết",
    strength: "phát hiện sớm khâu dễ gây trở ngại",
    hidden:
      "vẻ bình tĩnh có thể che đi việc bạn vẫn đang tính nhiều khả năng cùng lúc",
    crisis:
      "Bạn có thể nhẹ lòng khi tìm ra nguyên nhân. Tuy nhiên, người đang chờ câu trả lời có thể thấy bạn chưa chịu quyết, nhất là khi mỗi thông tin mới lại khiến bạn mở thêm một phương án.",
    condition: "có thời gian chuẩn bị và một hạn chót để chọn",
    contrast: "chuẩn bị",
  },
  care: {
    goal: "để người trong cuộc cảm thấy mình được quan tâm",
    strength: "nhận ra một nhu cầu chưa ai nói thành lời",
    hidden:
      "bạn có thể tỏ ra dễ tính trong khi vẫn nhớ rất rõ lần mình phải nhường",
    crisis:
      "Khi người kia bớt căng thẳng, họ có thể kể thêm điều trước đó còn ngại nói. Nhưng nếu chỉ hỏi họ muốn gì, tới cuối cuộc trò chuyện có thể vẫn chưa ai biết điều bạn cần.",
    condition: "bạn cũng được nói ra nhu cầu của mình",
    contrast: "lắng nghe",
  },
  keep: {
    goal: "giữ một phần ổn định ngay cả khi kế hoạch đổi khác",
    strength: "biết việc nào còn đủ nguồn lực để theo đến cùng",
    hidden:
      "sự cẩn thận bên ngoài đôi khi bắt nguồn từ nỗi lo phải làm lại từ đầu",
    crisis:
      "Biết chính xác mình còn gì trong tay giúp bạn bớt lo. Đổi lại, nếu nhất định phải giữ mọi thứ như trước, bạn có thể bỏ qua một điều chỉnh ít tốn kém hơn.",
    condition: "giới hạn về thời gian và công sức được nói rõ ngay từ đầu",
    contrast: "giữ ổn định",
  },
  change: {
    goal: "giữ cơ hội thử một hướng khác khi cách quen thuộc bế tắc",
    strength: "tạo ra phương án có thể kiểm chứng bằng một lần thử",
    hidden:
      "phía sau vẻ hứng khởi có thể là cảm giác bị bó buộc khi không còn lựa chọn",
    crisis:
      "Bạn có thể nhanh chóng tìm lại hứng thú khi có hướng khác để thử. Người cùng tham gia lại phải làm quen từ đầu, nên một thay đổi nhỏ với bạn có thể là một xáo trộn lớn với họ.",
    condition: "có thể thử trong phạm vi nhỏ rồi quay lại nếu cần",
    contrast: "đổi mới",
  },
  speak: {
    goal: "hiểu rõ ý nhau trước khi đi đến thỏa thuận",
    strength: "đưa điểm bất đồng ra ánh sáng khi nó còn dễ sửa",
    hidden:
      "bạn có thể nói rất mạch lạc về sự việc nhưng vẫn ngại nói mình đã buồn thế nào",
    crisis:
      "Nói rõ điều còn mơ hồ giúp hai bên bớt suy đoán. Nếu người kia đang cần được an ủi, một loạt câu hỏi dù hợp lý vẫn có thể khiến họ thấy mình bị xét hỏi.",
    condition: "cả hai có cơ hội nói hết trước khi bàn đúng sai",
    contrast: "làm rõ bằng lời",
  },
};
const ringLabels: Record<string, string> = {
  growth: "Tràng Sinh",
  "year-ring": "Thái Tuế",
  scholar: "Lộc Tồn (Bác Sỹ)",
};
const stems = "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ");
export function matchLocal(x: Result) {
  const present = new Set(x.p.stars.map((s) => s.name));
  if (x.p.tuan) present.add("Tuần");
  if (x.p.triet) present.add("Triệt");
  const hits = rules.filter(
    (r) =>
      (!r.places || r.places.includes(x.p.name)) &&
      r.all.every((n) => present.has(n)) &&
      (!r.any || r.any.some((n) => present.has(n))) &&
      !r.exclude?.some((n) => present.has(n)) &&
      (!r.brightness ||
        x.p.stars.some(
          (s) =>
            s.name === r.all[0] && r.brightness!.includes(s.brightness || ""),
        )),
  );
  const specific = hits.some((r) => r.id === "supportLead");
  return hits
    .filter((r) => !(specific && ["delegate", "assist"].includes(r.id)))
    .map((r) => ({
      ...r,
      names: [...r.all, ...(r.any || []).filter((n) => present.has(n))],
    }));
}
export function deepReading(d: Data, index: number) {
  const x = palaceRules(d, index),
    { p, trait, style, topic } = x,
    g = graph(index),
    cells = d.z.palaces,
    scene = sceneFor(p),
    local = matchLocal(x);
  const blocks: Chapter[] = titles.map((title) => ({ title, items: [] }));
  const missing: string[] = [],
    used = new Set<string>();
  function add(
    k: number,
    id: string,
    title: string,
    text: string,
    because: string,
    source: string = src.chart,
    unknown = false,
  ) {
    if (!text.trim() || used.has(text)) return;
    used.add(text);
    if (unknown) missing.push(title);
    blocks[k - 1].items.push({
      id,
      title,
      text,
      because,
      source,
      missing: unknown,
    });
  }
  const base = nameList(x.base);
  const reason =
    (x.borrowed
      ? "Cung " +
        p.name +
        " không có chính tinh. Chỉ tham khảo " +
        base +
        " ở cung " +
        x.base.name
      : "Cung " + p.name + " có " + (base || "dữ liệu chưa đủ")) + ".";
  const status = x.main
    .map((s) => s.name + (s.brightness ? " " + s.brightness : ""))
    .join(", ");
  const conditions = [
    reason,
    !x.borrowed && status,
    x.barriers && "Gặp " + x.barriers,
    x.body && "Thân cư " + p.name,
  ]
    .filter(Boolean)
    .join(" · ");
  const mode = style && role[style];
  const old = composePalace(x, 1);
  const open = old.find((s) => s.title === "Tổng quan");
  const transform =
    x.friction ||
    x.help.find((c) => majors(p).some((s) => s.name === c.name)) ||
    x.help[0];
  const change = transform && changes[transform.type];
  const focus = transform
    ? transform.name + " đi cùng " + transform.type
    : local[0]?.names.join(" và ");
  const helpers = x.supports.flatMap((s) => s.names),
    pressures = x.pressures.flatMap((s) => s.names);
  const modifiers = [
    focus,
    helpers.join(", "),
    pressures.join(", "),
    x.barriers,
  ]
    .filter(Boolean)
    .join(" · ");
  const axis = conditions + (modifiers ? " · " + modifiers : "");
  const level = x.borrowed
    ? "Cách đọc gián tiếp từ " + x.base.name
    : x.barriers
      ? "Khi thuận lợi có thể bị ngắt quãng"
      : p.name;
  add(
    1,
    "local",
    level,
    open?.paragraphs.join(" ") || "Chưa đủ dữ kiện để rút ra nét chính.",
    conditions + " Đọc sao tại cung trước, sau đó mới xét các cung liên quan.",
    src.book,
  );
  const stem = p.stemBranch.split(" ")[0],
    a = stems.indexOf(stem),
    el = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"][Math.floor(a / 2)];
  add(
    2,
    "location",
    p.stemBranch + " · thiên can và địa chi",
    stem +
      " là thiên can " +
      (a % 2 ? "âm" : "dương") +
      " thuộc hành " +
      el +
      ". " +
      p.branch +
      " là địa chi " +
      (index % 2 ? "âm" : "dương") +
      " thuộc hành " +
      chi[index] +
      ". Hai dấu này xác định vị trí của cung " +
      p.name +
      " và giúp tìm các cung cần đối chiếu. Riêng vị trí này chưa cho biết bạn sẽ cư xử ra sao trong " +
      scene.context +
      ".",
    "Can chi của cung khác can chi năm sinh. Hành của vị trí cũng không thay thế hành bản mệnh.",
  );
  const knownNames = new Set<string>();
  for (const [j, s] of p.stars.entries()) {
    const name = s.name,
      ring = ringLabels[s.kind],
      prof =
        s.kind === "major"
          ? profiles[name as keyof typeof profiles]
          : undefined;
    const aux = otherStar(name);
    const tag =
      name +
      (s.brightness ? " · " + s.brightness : "") +
      (ring ? " · vòng " + ring : "");
    const evidence =
      name +
      " tại " +
      p.name +
      " (" +
      p.stemBranch +
      ")" +
      (s.brightness ? ", mức " + s.brightness : "") +
      ".";
    const light = s.brightness && lightMeaning(s.brightness);
    if (prof) {
      const act = scene.actions[prof.style as Style];
      add(
        2,
        "major:" + name,
        tag,
        topic.opening +
          " " +
          prof.trait +
          ". " +
          (light ? "Ở mức " + s.brightness + ", " + light + ". " : "") +
          "Trong thực tế, bạn có thể " +
          act +
          ". Mặt trái là bạn có thể " +
          prof.risk +
          ".",
        evidence +
          " Đây là ý nghĩa riêng của sao trước khi xét các sao đi cùng.",
        src.book,
      );
    } else if (s.kind === "growth" && x.stage) {
      add(
        2,
        "growth",
        tag,
        "Hình ảnh của giai đoạn này là “" +
          x.stage +
          "”. Khi nghĩ đến " +
          topic.link +
          ", bạn có thể tự hỏi việc nào đang cần thêm thời gian và việc nào có thể khép lại. Tên giai đoạn không chỉ tuổi tác hoặc tình trạng cơ thể.",
        evidence +
          " Dùng như câu hỏi suy ngẫm, không suy đoán tốt xấu từ tên gọi.",
        src.cycle,
      );
    } else if (aux) {
      const forms = [
        "Đặt vào bối cảnh “" +
          scene.context +
          "”, " +
          name +
          " gợi " +
          aux.meaning +
          ". Bạn có thể " +
          aux.plus +
          ", nhưng cũng dễ " +
          aux.minus +
          ".",
        name +
          " thường được liên hệ với " +
          aux.meaning +
          ". Khi xét " +
          topic.link +
          ", mặt thuận là bạn có thể " +
          aux.plus +
          ". Điều cần tránh là " +
          aux.minus +
          ".",
        "Với " +
          name +
          ", khi xét " +
          topic.link +
          ", hãy để ý đến " +
          aux.meaning +
          ". Chẳng hạn, bạn có thể " +
          aux.plus +
          ". Khi chịu sức ép, bạn lại có thể " +
          aux.minus +
          ".",
      ];
      add(
        2,
        "minor:" + name,
        tag,
        forms[j % 3] +
          (light ? " Mức " + s.brightness + " cho thấy " + light + "." : ""),
        evidence +
          (ring
            ? " Dùng vị trí ở vòng " + ring + " của lá số gốc."
            : " Đọc như yếu tố phụ, không thay thế sao chính."),
        s.kind === "scholar"
          ? src.scholar
          : s.kind === "year-ring"
            ? src.year
            : src.minor,
      );
    } else
      add(
        2,
        "unknown:" + name,
        tag,
        "Đã xác định vị trí tại " +
          p.name +
          " nhưng chưa có đủ căn cứ để gán hành vi, ưu điểm hay hạn chế cho " +
          name +
          ".",
        evidence + " Không dùng trong tổng luận.",
        src.chart,
        true,
      );
    if (prof || aux || (s.kind === "growth" && x.stage)) knownNames.add(name);
  }
  for (const c of x.changes) {
    const delta = changes[c.type];
    add(
      2,
      "change:" + c.type,
      c.type + " · " + c.name,
      "Dấu hiệu này nhấn vào " +
        c.meaning +
        ". Khi xét " +
        topic.link +
        ", bạn có thể " +
        delta.try +
        ". Điều cần lưu ý là đừng " +
        delta.risk +
        ".",
      c.type +
        " gắn với " +
        c.name +
        " ở chính cung này theo năm sinh. Các sao theo năm xem được xét riêng.",
      src.period,
    );
  }
  for (const key of [p.tuan && "Tuần", p.triet && "Triệt"].filter(Boolean)) {
    add(
      2,
      "barrier:" + key,
      String(key),
      key +
        " là dấu hiệu cản trở. Khi xét " +
        topic.link +
        ", cần phân biệt điều bạn muốn làm với điều hoàn cảnh thực sự cho phép. " +
        (x.mixed
          ? "Cả cơ hội lẫn khó khăn đều có thể bớt rõ."
          : pressures.length
            ? "Vướng mắc có thể nhẹ hơn dự kiến, song chưa thể coi là đã hết."
            : "Có điểm thuận chưa có nghĩa là việc sẽ diễn ra ngay."),
      key +
        " nằm tại " +
        p.stemBranch +
        ". Chỉ hạ mức khẳng định. Hai dấu cùng xuất hiện không làm kết quả đảo chiều hai lần.",
      src.period,
    );
  }
  if (x.body)
    add(
      2,
      "body",
      "Thân cư " + p.name,
      "Cung Thân được dùng để nhìn vào việc bạn dành công sức thực hiện. Ở đây, hãy so lịch sinh hoạt thực tế với điều bạn nói mình coi trọng về " +
        topic.link +
        ". Sự tập trung giúp bạn theo đuổi điều ấy bền hơn, nhưng có thể khiến những việc khác bị lùi lại.",
      "Vị trí Thân trùng với cung đang đọc. Không suy ra một mốc tuổi thay đổi tính cách.",
    );
  const signature = majors(p)
    .map((s) => s.name)
    .sort()
    .join("+");
  if (!x.borrowed && x.main.length === 2 && trait) {
    const first = profiles[x.main[0].name as keyof typeof profiles],
      second = profiles[x.main[1].name as keyof typeof profiles];
    add(
      3,
      "pair:" + signature,
      base,
      "Nếu chỉ xét " +
        x.main[0].name +
        ", điểm dễ thấy là bạn muốn " +
        first.trait +
        ". " +
        x.main[1].name +
        " bổ sung xu hướng " +
        second.trait +
        ". Khi hai điều cùng xuất hiện, bạn có thể " +
        trait.trait +
        ". Điều cần lưu ý là bạn có thể " +
        trait.risk +
        ".",
      conditions +
        " Cặp sao được đọc chung thay cho hai kết luận riêng. Đây là diễn giải theo ngữ cảnh, không tự xác nhận một cách cục cổ.",
      src.book,
    );
  }
  for (const m of local)
    add(
      3,
      "set:" + m.id,
      m.names.join(" và "),
      m.effect + " Với " + topic.link + ", hãy thử " + m.action + ".",
      m.names.join(", ") +
        " cùng ở " +
        p.name +
        "." +
        (m.brightness ? " Đã kiểm tra độ sáng của " + m.all[0] + "." : "") +
        (m.exclude ? " Không có " + m.exclude.join(" hoặc ") + "." : ""),
      m.source,
    );
  for (const c of x.changes) {
    const original =
      profiles[c.name as keyof typeof profiles]?.trait ||
      otherStar(c.name)?.plus;
    if (!original) {
      add(
        3,
        "unknownChange:" + c.name,
        c.name + " và " + c.type,
        "Chưa đủ cơ sở để giải thích tác động của " +
          c.type +
          " lên " +
          c.name +
          ".",
        conditions,
        src.chart,
        true,
      );
      continue;
    }
    add(
      3,
      "transform:" + c.type,
      c.name + " kết hợp " + c.type,
      "Xu hướng ban đầu là " +
        original +
        ". Khi thêm " +
        c.type +
        ", " +
        changes[c.type].shift +
        ". " +
        (c.type === "Hóa Khoa" && c.name === "Tử Vi"
          ? "Khi phụ trách một nhóm, bạn có thể muốn được tin vì đã tự kiểm tra phương án, thay vì chỉ dựa vào chức danh."
          : c.example),
      c.type +
        " thuộc đúng sao " +
        c.name +
        " tại " +
        p.name +
        ". Không áp dụng cho sao khác cùng cung.",
      src.period,
    );
  }
  if (x.mixed)
    add(
      3,
      "mixed",
      "Khi có cả trợ lực và trở ngại",
      topic.balance +
        " Yếu tố thuận giúp bạn có thêm lựa chọn, còn trở ngại cho biết khâu nào cần kiểm tra trước khi dựa vào lựa chọn đó.",
      [...helpers, ...x.help.map((c) => c.type)].join(", ") +
        " cùng xuất hiện với " +
        [...pressures, ...(x.friction ? ["Hóa Kỵ"] : [])].join(", ") +
        ". Xét cả hai phía, không tự động triệt tiêu.",
      src.chart,
    );
  if (x.barriers)
    add(
      3,
      "blocked",
      x.barriers + " và các sao trong cung",
      "Ngay cả khi bạn đã có ý định " +
        (mode?.goal || "thay đổi") +
        ", một lần bị trì hoãn chưa đủ để kết luận rằng mình không làm được. Hãy phân biệt trở ngại bên ngoài với việc thực sự đổi ý.",
      axis + " Ưu tiên điều kiện giới hạn trước khi kết luận từ độ sáng.",
      src.period,
    );

  for (const n of d.patterns) {
    if (
      n.palaceIndex === null ||
      !Object.hasOwn(special, n.name) ||
      ![index, d.z.lifePalace].includes(n.palaceIndex)
    )
      continue;
    const here = n.palaceIndex === index;
    add(
      here ? 3 : 4,
      "special:" + n.name,
      n.name + " · " + n.palace,
      special[n.name] +
        (here
          ? ""
          : " Đây là bối cảnh của cung Mệnh. Khi xét " +
            topic.link +
            ", hãy kiểm tra xem bạn còn ứng xử như vậy hay không."),
      n.condition +
        ". " +
        (here
          ? "Xét đúng cung nhận diện."
          : "Không chuyển cách cục này sang " + p.name + "."),
      src.patterns,
    );
  }
  for (const r of x.trace.filter((r) =>
    ["TV.guard", "TV.guardMissing", "TV.CuCo"].includes(r.rule.id),
  )) {
    const stop =
      r.exceptions.length ||
      r.conflicts.length ||
      r.rule.id === "TV.guardMissing";
    const cu = r.rule.id === "TV.CuCo";
    add(
      3,
      (stop ? "except:" : "valid:") + r.rule.id,
      cu ? "Cự Cơ cư Mão" : "Nhật Nguyệt giáp Mệnh",
      stop
        ? "Chưa thể tính là thành cách. " +
            (cu
              ? "Cự Môn và Thiên Cơ ở Mão nhưng gặp ngoại lệ năm Giáp."
              : x.barriers
                ? "Mệnh gặp " + x.barriers + "."
                : r.text)
        : r.text,
      cu
        ? "Kiểm tra vị trí Mão, hai sao đồng cung và can năm sinh."
        : "Kiểm tra Thái Dương và Thái Âm ở hai cung kề, sao tại Mệnh cùng Tuần và Triệt.",
      src.patterns,
    );
  }
  if (!blocks[2].items.length)
    add(
      3,
      "none",
      "Giới hạn khi đọc chung",
      "Chưa tìm thấy tổ hợp đủ điều kiện tại " +
        p.name +
        ". Hãy đọc từng sao riêng trước khi so với cung đối diện.",
      conditions + " Không suy thêm ý nghĩa chỉ vì hai sao đứng gần nhau.",
    );
  const links = new Map<number, string[]>();
  function link(i: number, label: string) {
    if (i !== index) links.set(i, [...(links.get(i) || []), label]);
  }
  for (const i of g.triangle) link(i, "tam hợp");
  link(g.opposite, "xung chiếu");
  link(g.pair, "nhị hợp");
  for (const i of g.sides) link(i, "giáp cung");
  link(d.z.lifePalace, "cung Mệnh");
  link(d.z.bodyPalace, "Thân cư");
  for (const c of cells)
    if (scene.links.includes(c.name)) link(c.index, "cùng chủ đề");
  const body = cells[d.z.bodyPalace];
  const four = [index, ...g.triangle, g.opposite]
    .map((i) => cells[i].name)
    .join(", ");
  for (const [i, labels] of links) {
    const q = cells[i],
      other = traitOf(q),
      side = sceneFor(q),
      t = topicFor(q),
      mirror = x.borrowed && g.opposite === i;
    const why =
      conditions +
      " " +
      labels.join(", ") +
      " · " +
      q.name +
      " tại " +
      q.stemBranch +
      ". " +
      (nameList(q) || "Không có chính tinh") +
      ". " +
      (g.triangle.includes(i) || g.opposite === i
        ? "Tam phương tứ chính gồm " + four + "."
        : "Vị trí gợi một phép so sánh, không đủ để khẳng định tác động tốt hay xấu.");
    let text = t.bridge;
    if (other && mode) {
      const s = other.style as Style;
      const turn = mirror
        ? "Đây là nơi lấy gợi ý cho cung vô chính diệu. Chỉ nên dùng cách đọc đó nếu bạn cũng nhận ra nó trong " +
          scene.context +
          "."
        : style === s
          ? "Cả hai phía đều gợi cách " +
            mode.contrast +
            ". Hãy xem cách này có giúp bạn đáp ứng được cả hai nhu cầu, " +
            scene.need +
            " và " +
            side.need +
            ", hay không."
          : "Ở " +
            p.name +
            ", bạn có thể ưu tiên " +
            scene.need +
            ". Khi phải tính thêm chuyện " +
            t.link +
            ", bạn còn cần " +
            role[s].goal +
            ".";
      text =
        nameList(q) +
        " ở " +
        q.name +
        " gợi xu hướng " +
        other.trait +
        ". " +
        turn +
        " Chẳng hạn, " +
        side.event +
        " Bạn có thể " +
        side.actions[s] +
        ".";
      if (q.tuan || q.triet)
        text +=
          " Vì " +
          q.name +
          " gặp " +
          [q.tuan && "Tuần", q.triet && "Triệt"].filter(Boolean).join(" và ") +
          ", nên kiểm tra xem ý định ấy có thực hiện được không.";
    } else if (!majors(q).length)
      text =
        "Cung " +
        q.name +
        " không có chính tinh để so sánh trực tiếp. Có thể nhìn vào " +
        t.link +
        " qua câu hỏi sau. " +
        t.bridge;
    add(
      4,
      "link:" + i,
      q.name + " · " + labels.join(", "),
      text,
      why,
      src.scene,
    );
  }
  const anchor =
    "Mệnh ở " + cells[d.z.lifePalace].branch + ", Thân cư " + body.name + ".";
  const bodyTopic = topicFor(body).link;
  add(
    4,
    "bodyLink",
    "Từ ý định đến việc thực hiện",
    anchor +
      " " +
      (x.body
        ? "Điều bạn dành thời gian thực hiện cũng là chủ đề đang xét. Hãy nhìn vào lần gần nhất bạn phải gác một việc khác để ưu tiên " +
          topic.link +
          "."
        : "Nếu phải chọn giữa " +
          topic.link +
          " và " +
          bodyTopic +
          ", điều gì thường được bạn dành thời gian trước? Đây là một cách kiểm tra khoảng cách giữa điều bạn coi trọng và điều bạn thực sự làm."),
    anchor +
      " Đọc Mệnh như khuynh hướng, Thân như nơi đối chiếu qua hành động.",
  );
  const rel = relation(d.z.bureau.name.split(" ")[0], d.nap.naYinElement);
  add(
    4,
    "element",
    "Mệnh và Cục",
    d.nap.naYin +
      " đi với " +
      d.z.bureau.name +
      ". Quan hệ ngũ hành là " +
      rel +
      ". Dữ kiện chung này chưa đủ để suy ra thuận lợi hay trở ngại riêng trong " +
      scene.context +
      ".",
    "Đối chiếu hành của Cục với hành nạp âm bản mệnh. Không quy thành điểm số.",
  );
  if (style && mode && trait) {
    const plus = otherStar(helpers[0]),
      minus = otherStar(pressures[0]);
    const partner = x.linked.find((a) => a.trait && a.trait.style !== style);
    const alternative = partner?.trait?.style as Style | undefined;
    const clue = change
      ? focus + " gợi thêm " + transform!.meaning + "."
      : local.length
        ? local[0].names.join(" và ") + " cùng góp mặt ở " + p.name + "."
        : x.borrowed
          ? "Gợi ý này chỉ dựa vào chính tinh ở cung đối diện."
          : base + " gợi nhu cầu " + mode.goal + ".";
    const adjustment = x.barriers
      ? "Nếu bị ngắt giữa chừng, thử xem bạn còn muốn làm như thế khi đã hết trở ngại không."
      : x.mixed
        ? "Sự giúp đỡ có thể đến đúng lúc bạn còn ngại mở lời. " +
          scene.question
        : change
          ? "Lúc đó, " + change.private + "."
          : x.body
            ? "Để biết điều này quan trọng đến đâu, hãy nhìn vào việc bạn thực sự dành thời gian làm sau đó."
            : "";
    add(
      5,
      "event",
      scene.title,
      scene.event +
        " " +
        clue +
        " Phản ứng đầu tiên của bạn có thể là " +
        scene.actions[style] +
        ". " +
        mode.crisis,
      axis +
        " Tình huống giả định dựa trên nhu cầu " +
        scene.need +
        " và cách " +
        mode.contrast +
        ".",
      src.scene,
    );
    add(
      5,
      "second",
      topic.heading,
      topic.scene + " " + topic.examples[style] + " " + adjustment,
      axis + " Đối chiếu với một tình huống khác trong cùng lĩnh vực.",
      src.scene,
    );
    if (partner && alternative) {
      const q = partner.cell;
      add(
        5,
        "tension",
        "Khi hai việc cùng đòi hỏi sự chú ý",
        "Bạn muốn " +
          mode.goal +
          ". Điều gì xảy ra nếu lúc đó bạn còn phải cân nhắc " +
          partner.topic.link +
          "? " +
          nameList(q) +
          " tại " +
          q.name +
          " lại gợi nhu cầu " +
          role[alternative].goal +
          ". Nếu bạn dồn sức cho việc thứ hai, điều dễ bị bỏ quên là " +
          scene.need +
          ".",
        axis +
          " So với " +
          q.name +
          " (" +
          nameList(q) +
          ") " +
          (partner.isOpposite ? "đối diện." : "trong tam hợp.") +
          " Đây là hai ưu tiên có thể khác nhau.",
        src.scene,
      );
    }
    const questions = {
      Mệnh: [
        "Tham vọng và cách dẫn dắt",
        "Khi được đề nghị dẫn dắt một nhóm, bạn muốn tự chọn mục tiêu hay muốn người khác thấy mình đủ sức đảm nhận?",
        "Hãy nhớ lại lần một thành viên phản đối và xem bạn có thay đổi cách phân công sau khi nghe họ nói không.",
      ],
      "Phụ Mẫu": [
        "Khi lời hỏi han nghe giống lời nhắc nhở",
        "Cha mẹ có thể hỏi thu nhập hoặc lịch về nhà để biết bạn có cần giúp đỡ. Bạn nghe thấy sự quan tâm hay cảm giác bị kiểm tra?",
        "Có thể nói rõ phần nào bạn muốn tự lo và chuyện gì bạn vẫn thích kể cho gia đình.",
      ],
      "Phúc Đức": [
        "Sau một dịp sum họp",
        "Một nếp nhà từng cho bạn cảm giác gần gũi có còn giúp bạn nghỉ ngơi khi vừa trải qua một tuần khó khăn?",
        "Hãy tách việc khiến mình thật sự bình tâm khỏi việc mình làm vì sợ người thân buồn.",
      ],
      "Điền Trạch": [
        "Sở hữu hay linh hoạt",
        "Nếu có thể chọn giữa ở lâu tại một nơi và dễ dàng chuyển đi khi công việc đổi khác, bạn muốn giữ điều gì nhất?",
        "Thử so việc tự chăm sóc, sửa chữa và lưu giấy tờ nhà với khoảng tự do bạn cần khi thay đổi nơi ở.",
      ],
      "Nô Bộc": [
        "Từ bạn thân đến người cùng làm",
        "Khi một người bạn muốn tham gia nhóm, bạn dựa vào tình thân hay vào những lần họ giữ lời?",
        "Giao một đầu việc có ngày bàn giao cụ thể giúp cả hai biết có hợp tác lâu dài được không.",
      ],
      "Thiên Di": [
        "Ấn tượng đầu tiên",
        "Nếu lịch hẹn thay đổi ở nơi xa lạ, bạn có phản ứng như ở nhà không?",
        "Hỏi một người mới quen họ đã hiểu sự im lặng hay chủ động của bạn lúc đó thế nào, rồi so với điều bạn thực sự nghĩ.",
      ],
      "Tật Ách": [
        "Lúc công việc lấn vào giờ nghỉ",
        "Khi lịch ngày mai đã kín, điều đầu tiên bạn có xu hướng bỏ bớt là gì?",
        "Đối chiếu giờ kết thúc công việc với khoảng nghỉ mình đã định để biết lúc nào cần điều chỉnh lịch.",
      ],
      "Tài Bạch": [
        "Khi khoản thu bị chậm",
        "Một việc phụ có thể đem lại thêm thu nhập nhưng cũng lấy mất buổi tối. Điều gì khiến bạn thấy an tâm hơn khi tiền về muộn?",
        "Hãy nhìn lại khoản chi nào thường thay đổi đầu tiên và phần tích lũy nào bạn muốn giữ cho việc đã định.",
      ],
      "Tử Tức": [
        "Kỳ vọng giữa hai thế hệ",
        "Nếu trẻ muốn bỏ một hoạt động bạn từng rất thích, bạn tiếc công đã bỏ ra hay lo trẻ sẽ bỏ cuộc quá sớm?",
        "Hỏi trẻ điều gì còn thú vị và điều gì đã trở nên khó chịu trước khi cùng quyết định có thử tiếp.",
      ],
      "Phu Thê": [
        "Từ sức hút ban đầu đến chuyện lâu dài",
        "Phẩm chất khiến bạn rung động lúc mới quen có còn giúp hai người hiểu nhau khi một bên thấy ghen hay cần khoảng riêng?",
        "Khi nghĩ đến việc sống chung, thử nói rõ hành động nào khiến bạn thấy được quan tâm và ranh giới nào cả hai muốn giữ.",
      ],
      "Huynh Đệ": [
        "Khi anh chị em bị so sánh",
        "Một lời khen dành cho người khác có khiến bạn muốn chứng minh phần mình đã làm?",
        "Thử hỏi mỗi người có thể góp thời gian, công sức hay chi phí ra sao trước khi kết luận ai quan tâm hơn.",
      ],
    };
    if (Object.hasOwn(questions, p.name)) {
      const [title, prompt, step] = questions[p.name as keyof typeof questions];
      const response = {
        lead: "đứng ra đề nghị một lựa chọn chung trước khi nghe đủ ý kiến",
        care: "để ý cảm xúc của người khác trước khi biết chính mình muốn gì",
        plan: "nghĩ tới những hệ quả xa hơn và chưa nói ngay câu trả lời",
        speak:
          "hỏi thẳng điều mình chưa hiểu dù đối phương chưa sẵn lòng giải thích",
        keep: "xem lại những cam kết đang có trước khi nhận thêm một việc",
        change: "thử thay đổi một thói quen rồi mới quyết định có giữ cách cũ",
      }[style];
      add(
        5,
        "reflection",
        title,
        prompt +
          " Theo cách đọc " +
          base +
          (x.borrowed ? " từ cung " + x.base.name : "") +
          ", bạn có thể " +
          response +
          ". " +
          step,
        axis +
          " Lấy cách " +
          mode.contrast +
          " làm giả thuyết để tự đối chiếu.",
        src.scene,
      );
    }
    const careers = {
      lead: "điều phối dự án hay quản lý nhóm vì cần gắn quyền quyết định với trách nhiệm",
      plan: "nghiên cứu sản phẩm hoặc phân tích quy trình vì cần thử nhiều giả thuyết",
      care: "hướng dẫn người mới hoặc chăm sóc khách hàng vì cần nhận ra điều người khác còn ngại nói",
      keep: "vận hành hoặc quản lý kho vì phải theo sát giới hạn nguồn lực",
      change:
        "thiết kế thử nghiệm hoặc phát triển sản phẩm vì có thể sửa ý tưởng qua từng bản thử",
      speak:
        "biên tập hoặc tư vấn vì cần đặt câu hỏi và giải thích rõ lựa chọn",
    };
    if (p.name === "Quan Lộc")
      add(
        5,
        "work",
        "Tự đứng ra làm hay tham gia một đội?",
        "Bạn có thể thử việc " +
          careers[style] +
          ". Nếu cấp trên bác ý tưởng, bạn còn được phép thử một phương án nhỏ để kiểm tra không? Một nhóm đáp ứng được nhu cầu " +
          scene.need +
          " có thể cho bạn nhiều dư địa sáng tạo hơn việc tự kinh doanh nhưng phải chiều mọi yêu cầu của khách.",
        axis +
          " Gợi ý theo tính chất công việc, không dùng sao để ấn định nghề.",
        src.scene,
      );
    add(
      6,
      "strength",
      topic.issue,
      "Khả năng đáng thử ở đây là " +
        mode.strength +
        ". " +
        topic.gain +
        " Điều kiện thuận lợi là " +
        mode.condition +
        ".",
      axis +
        " Đọc mặt thuận của " +
        base +
        " trong bối cảnh " +
        scene.context +
        ".",
      src.scene,
    );
    if (x.help.length || helpers.length)
      add(
        6,
        "support",
        "Khi có thêm trợ lực",
        x.help.length
          ? "Với " +
              x.help[0].type +
              ", có thể thử " +
              changes[x.help[0].type].try +
              " trong lần tới bạn phải cân nhắc " +
              topic.link +
              "."
          : x.supports[0].example,
        axis +
          " Ưu tiên dấu Hóa gắn với sao tại cung rồi đến nhóm phụ tinh hỗ trợ.",
        src.period,
      );
    const limit = "limits" in topic ? topic.limits[style] : topic.limit;
    add(
      7,
      "risk",
      "Điều dễ bỏ qua",
      limit +
        " Khi cố " +
        mode.goal +
        ", bạn có thể vô tình " +
        trait.risk +
        ". " +
        (x.friction || pressures.length
          ? x.friction
            ? "Đặc biệt, " +
              x.friction.name +
              " gặp Hóa Kỵ nên hãy để ý xem mình có đang " +
              changes["Hóa Kỵ"].risk +
              " không."
            : x.pressures[0].example
          : ""),
      axis + " Đọc mặt hạn chế của " + base + " cùng những điểm vướng nếu có.",
      src.scene,
    );
    add(
      8,
      "tip",
      "Một việc có thể thử",
      topic.tip +
        " " +
        (local.length
          ? "Hãy nhớ tới " +
            local[0].names.join(" và ") +
            " khi tự hỏi mình có đang " +
            trait.risk +
            " không."
          : topic.reflect),
      axis + " Gợi ý để kiểm tra một hành vi cụ thể, không phải dự báo.",
      src.scene,
    );
    const actions = {
      lead: "hỏi người chịu ảnh hưởng nhiều nhất xem họ muốn bạn quyết giúp phần nào",
      plan: "chọn một thông tin thực sự có thể làm mình đổi ý rồi ngừng tìm thêm khi đã có câu trả lời",
      care: "nói điều mình cần trước khi đưa ra lời đề nghị giúp người khác",
      keep: "xác định phần nhất thiết phải giữ và phần có thể thay đổi trong một tuần",
      change: "báo trước mình định thử điều gì và khi nào sẽ cùng xem lại",
      speak:
        "nhắc lại điều đã nghe và đợi người kia xác nhận trước khi phản biện",
    };
    const upside = plus
      ? helpers[0] +
        " gợi một cách hỗ trợ cụ thể. Bạn có thể " +
        plus.plus +
        "."
      : x.help.length
        ? "Với " +
          x.help[0].type +
          ", một bước nhỏ là " +
          changes[x.help[0].type].try +
          "."
        : "Bạn có thể nhờ " +
          scene.ally +
          " cùng nhìn lại một việc vừa xảy ra.";
    const downside = x.friction
      ? "Với Hóa Kỵ, điều đáng lưu ý là bạn có thể " +
        changes["Hóa Kỵ"].risk +
        "."
      : minus
        ? "Khi áp lực tăng, " +
          pressures[0] +
          " gợi ý rằng bạn có thể " +
          minus.minus +
          "."
        : "Khi chịu sức ép, bạn có thể " + scene.risk + ".";
    const qualifier =
      (x.borrowed ? "Đây là gợi ý gián tiếp từ " + x.base.name + ". " : "") +
      (x.barriers
        ? "Có " +
          x.barriers +
          ", bạn nên phân biệt lúc được tự chọn với lúc buộc phải thích nghi. "
        : x.strength === "strained" || x.strength === "uneven"
          ? "Khi gấp gáp, cách phản ứng có thể khác hẳn dự tính. "
          : "");
    const check =
      alternative && partner
        ? "Để cân bằng với cách " +
          role[alternative].contrast +
          " ở cung " +
          partner.cell.name +
          ", lần tới hãy thử " +
          actions[alternative] +
          "."
        : "Lần tới, bạn có thể thử " + actions[style] + ".";
    const opening = {
      lead:
        "Khi đứng ra quyết định, bạn có thể đang bảo vệ một điều rất riêng, đó là " +
        scene.need +
        ".",
      plan:
        "Có một lý do khiến bạn muốn tính trước nhiều khả năng. Có thể điều bạn cần nhất lúc ấy là " +
        scene.need +
        ".",
      care:
        "Trong khi để ý phản ứng của người khác, có một điều bạn cũng cần cho mình. Đó là " +
        scene.need +
        ".",
      keep:
        "Điều bạn muốn giữ khi hoàn cảnh thay đổi có thể là " +
        scene.need +
        ".",
      change:
        "Đằng sau ý muốn thử một hướng khác có thể là nhu cầu rất cụ thể về " +
        scene.need +
        ".",
      speak:
        "Bạn có thể muốn nói cho rõ vì điều đang bị đặt dấu hỏi là " +
        scene.need +
        ".",
    }[style];
    const inside = change?.private || mode.hidden;
    const potential = x.body
      ? "Thân cư " +
        p.name +
        " khiến việc đối chiếu với thói quen hằng ngày đặc biệt đáng làm. "
      : local.length
        ? "Khi xét thêm " +
          local[0].names.join(" và ") +
          ", hãy để ý cách bạn phối hợp với người khác. "
        : "";
    add(
      9,
      "synthesis",
      "Nhìn lại " + topic.link,
      qualifier +
        opening +
        " " +
        inside[0].toUpperCase() +
        inside.slice(1) +
        ".\n\n" +
        potential +
        "Nếu " +
        mode.condition +
        ", bạn có thể " +
        mode.strength +
        ". " +
        upside +
        " " +
        downside +
        "\n\n" +
        check +
        " " +
        (x.mixed && !x.barriers ? "" : scene.question),
      axis +
        " " +
        anchor +
        " " +
        (partner
          ? "Đối chiếu với " +
            nameList(partner.cell) +
            " ở " +
            partner.cell.name +
            ". "
          : "") +
        "Ưu tiên sao tại cung, xét cả trợ lực và trở ngại, giảm mức kết luận khi mượn sao hoặc gặp Tuần, Triệt.",
      src.scene,
    );
  } else
    for (const i of [5, 6, 7, 8, 9])
      add(
        i,
        "gap:" + i,
        blocks[i - 1].title,
        "Chưa đủ căn cứ cho phần “" +
          blocks[i - 1].title +
          "” tại " +
          p.name +
          ".",
        conditions,
        src.chart,
        true,
      );
  add(
    10,
    "basis",
    "Phạm vi áp dụng",
    "Đã xét " +
      p.stemBranch +
      ", các sao tại " +
      p.name +
      " và các cung " +
      four.split(", ").slice(1).join(", ") +
      " trong tam phương tứ chính. " +
      (missing.length
        ? "Chưa đủ dữ liệu cho " + missing.join(", ") + "."
        : "Các sao gốc trong cung đều có mục đối chiếu.") +
      " Ví dụ đời sống là cách diễn đạt hiện đại để tự kiểm tra, không phải lời dự đoán.",
    axis + " Sao lưu và vận hạn được tách khỏi tính chất của lá số gốc.",
  );
  return { blocks, x, missing, known: [...knownNames] };
}
