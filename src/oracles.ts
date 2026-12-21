import { citation } from "./evidence";
import meanings from "./zhouyi.json";
import { changed, hexagram } from "@nhatnguyet/iching";
import { vi } from "./engine";
import { advice, deck } from "./readings";
import { spread } from "./interpret";

export const topics = [
  "Tổng quát",
  "Tình cảm",
  "Công việc",
  "Tài chính",
  "Học tập",
  "Gia đình",
];
export const periods = [
  "Không giới hạn",
  "Tuần này",
  "Tháng này",
  "Năm nay",
  "Tuần sau",
  "Tháng sau",
  "Năm sau",
];
export const book = advice.map((hint, i) => ({ ...hexagram(i + 1, vi), hint }));
export function interpretHex(number: number, moving: number[] = []) {
  if (
    !Number.isInteger(number) ||
    number < 1 ||
    number > 64 ||
    !Array.isArray(moving) ||
    moving.length > 6 ||
    new Set(moving).size !== moving.length ||
    moving.some((n) => !Number.isInteger(n) || n < 1 || n > 6)
  )
    throw Error("Quẻ từ 1 đến 64. Hào động từ 1 đến 6, không trùng.");
  const h = book[number - 1],
    to = moving.length ? changed(number, moving, vi) : null;
  const entry = meanings[number - 1];
  const active = [...moving].sort((a, b) => a - b);
  const special =
    active.length === 6 &&
    (number === 1
      ? "Dụng Cửu · Đàn rồng không tranh ngôi đầu. Khi mọi vị trí cùng đổi, hãy thử chia sẻ quyền dẫn dắt."
      : number === 2
        ? "Dụng Lục · Giữa lúc mọi vị trí cùng đổi, giữ lòng bền bỉ là điều có lợi."
        : "");
  return {
    h,
    entry,
    active,
    to: to ? book[to.number - 1] : null,
    next: to ? meanings[to.number - 1] : null,
    special,
  };
}
export function readHex(number: number, moving: number[] = []) {
  const { h, entry, to, next, special } = interpretHex(number, moving);
  return [
    h.symbol + " " + h.name + " · " + h.upper.name + " trên " + h.lower.name,
    entry.meaning,
    ...h.lines.map((yang, i) =>
      [
        "Hào " + (i + 1),
        yang ? "Dương" : "Âm",
        h.world === i + 1 ? "Thế" : h.response === i + 1 ? "Ứng" : "",
        moving.includes(i + 1) ? "Động" : "",
        entry.lines[i],
      ]
        .filter(Boolean)
        .join(" · "),
    ),
    "Quẻ hỗ " +
      book[h.raw.mutual - 1].name +
      ", đối " +
      book[h.raw.opposite - 1].name +
      ", đảo " +
      book[h.raw.reverse - 1].name,
    "Gợi ý chiêm nghiệm · " + h.hint,
    to ? "Quẻ biến " + to.name + " · " + next?.meaning : "Không có hào động.",
    ...(special ? [special] : []),
    "Mệnh Đồ diễn giải từ Chu Dịch, bản phân đoạn của Nhật Nguyệt (CC BY 4.0).",
  ].join("\n");
}
export const oracleTools = [
  {
    name: "tra_que",
    description:
      "Tra quẻ Kinh Dịch theo số Văn Vương. Trả về sáu hào từ dưới lên, Thế, Ứng, quẻ hỗ, đối, đảo và biến nếu chỉ định hào động.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        number: { type: "integer", minimum: 1, maximum: 64 },
        moving: {
          type: "array",
          maxItems: 6,
          uniqueItems: true,
          items: { type: "integer", minimum: 1, maximum: 6 },
        },
      },
      required: ["number"],
    },
  },
  {
    name: "luan_tarot",
    description:
      "Đọc 3 lá đã rút theo thứ tự hoàn cảnh, điều cần nhìn lại và bước tiếp theo. Dùng Waite 1910. Không tự rút hoặc đoán chiều bài.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        cards: {
          type: "array",
          minItems: 3,
          maxItems: 3,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string", enum: deck.map((c) => c.name) },
              reverse: { type: "boolean" },
            },
            required: ["name", "reverse"],
          },
        },
        topic: { type: "string", enum: topics },
        period: { type: "string", enum: periods },
      },
      required: ["cards"],
    },
  },
].map((tool) => ({
  ...tool,
  annotations: { readOnlyHint: true, openWorldHint: false },
}));
export function readOracle(name: string, args: unknown) {
  if (!args || typeof args !== "object") throw Error();
  const a = args as Record<string, unknown>;
  if (name === "tra_que")
    return readHex(a.number as number, a.moving as number[] | undefined);
  if (name !== "luan_tarot" || !Array.isArray(a.cards) || a.cards.length !== 3)
    throw Error();
  const picks = a.cards.map((x) => {
    const found = deck.find((c) => c.name === x?.name);
    if (!found || typeof x.reverse !== "boolean") throw Error();
    return { ...found, reverse: x.reverse as boolean };
  });
  const topic = a.topic === undefined ? topics[0] : (a.topic as string),
    period = a.period === undefined ? periods[0] : (a.period as string);
  if (
    new Set(picks.map((c) => c.name)).size !== 3 ||
    !topics.includes(topic) ||
    !periods.includes(period)
  )
    throw Error();
  return spread(picks, topic, period)
    .map(
      (row) =>
        row.rule.type + " · " + row.text + " [" + citation(row.rule) + "]",
    )
    .join("\n");
}
