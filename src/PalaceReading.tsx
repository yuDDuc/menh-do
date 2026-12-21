import { useState, useMemo } from "react";
import type { Data } from "./engine";

import { deepReading, type Claim } from "./palace-depth";

export function PalaceReading({
  d,
  index,
  focusStar,
}: {
  d: Data;
  index: number;
  focusStar: { name: string; serial: number };
}) {
  const [level, setLevel] = useState(1);
  const reading = useMemo(() => deepReading(d, index), [d, index]);
  const {
    blocks,
    x: { p },
  } = reading;
  return (
    <section className="reading" aria-label="Luận giải cung đang chọn">
      <h2>
        {p.name} · {p.stemBranch}
      </h2>
      <p>{reading.x.topic.about}.</p>
      <div className="chips">
        {["Ngắn gọn", "Chi tiết", "Chuyên sâu"].map((name, i) => (
          <button
            key={i}
            aria-pressed={level === i}
            onClick={() => setLevel(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <article
        className="palaceDepth"
        key={index + "-" + level + "-" + focusStar.serial}
      >
        {blocks.map(({ title, items }, i) => (
          <details
            key={title}
            open={
              level === 2 ||
              i === 0 ||
              i === 1 ||
              i === 8 ||
              (level === 1 && i >= 4 && i <= 7)
            }
          >
            <summary>
              <h3>
                {i + 1}. {title}
              </h3>
            </summary>
            {i === 1 ? (
              <StarReader
                reading={reading}
                expanded={level === 2}
                initial={focusStar.name}
              />
            ) : (
              <Claims rows={items} />
            )}
            {i === 9 && (
              <>
                <small>
                  Nguồn · Nhật Nguyệt cho vị trí và cách cục,{" "}
                  <a href="https://zh.wikisource.org/wiki/紫微斗數全書/卷一">
                    Tử Vi Đẩu Số Toàn Thư
                  </a>{" "}
                  và Tử Vi Khảo Luận cho cách đọc sao. Mệnh Đồ biên soạn các
                  tình huống minh họa.
                </small>
              </>
            )}
          </details>
        ))}
      </article>
      <small>
        Tham khảo theo quan niệm Tử Vi truyền thống. Hãy đối chiếu với trải
        nghiệm của bạn.
      </small>
    </section>
  );
}

function Claims({ rows }: { rows: Claim[] }) {
  return (
    <>
      {rows.map((row) => (
        <section key={row.id}>
          <h4>{row.title}</h4>
          <p>{row.text}</p>
        </section>
      ))}
    </>
  );
}

function StarReader({
  reading,
  expanded,
  initial,
}: {
  initial: string;
  reading: ReturnType<typeof deepReading>;
  expanded: boolean;
}) {
  const {
    blocks,
    byStar,
    x: { p },
  } = reading;
  const [choice, setChoice] = useState(initial || (expanded ? "all" : ""));
  const items = blocks[1].items;
  const extras = items.filter(
    (c) =>
      c.id === "location" || c.id === "body" || c.id.startsWith("barrier:"),
  );
  const buttons = [
    ...p.stars.map((s) => ({
      key: s.name,
      label: [s.name, s.brightness, s.transformation]
        .filter(Boolean)
        .join(" · "),
    })),
    ...extras.map((c) => ({
      key: c.id,
      label: c.id === "location" ? p.stemBranch : c.title,
    })),
    { key: "all", label: "Xem tất cả" },
  ];
  const rows =
    choice === "all"
      ? items
      : (byStar.get(choice) ?? extras.filter((c) => c.id === choice));
  return (
    <div className="starReader">
      <small>
        Chọn một sao để xem ý nghĩa và các tổ hợp liên quan tại cung {p.name}.
      </small>
      <div
        className="chips"
        role="group"
        aria-label={"Thành phần cung " + p.name}
      >
        {buttons.map(({ key, label }) => (
          <button
            type="button"
            key={key}
            aria-pressed={choice === key}
            onClick={() => setChoice(choice === key ? "" : key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <Claims key={choice} rows={rows} />
      </div>
    </div>
  );
}
