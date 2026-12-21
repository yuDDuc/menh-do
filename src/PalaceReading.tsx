import { useState, useMemo } from "react";
import type { Data } from "./engine";

import { deepReading } from "./palace-depth";

export function PalaceReading({ d, index }: { d: Data; index: number }) {
  const [level, setLevel] = useState(1);
  const { blocks, x } = useMemo(() => deepReading(d, index), [d, index]);
  const { p } = x;
  return (
    <section className="reading" aria-label="Luận giải cung đang chọn">
      <h2>
        {p.name} · {p.stemBranch}
      </h2>
      <p>{x.topic.about}.</p>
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
      <article className="palaceDepth" key={index + "-" + level}>
        {blocks.map(({ title, items }, i) => (
          <details
            key={title}
            open={
              level === 2 ||
              i === 0 ||
              i === 8 ||
              (level === 1 && i >= 4 && i <= 7)
            }
          >
            <summary>
              <h3>
                {i + 1}. {title}
              </h3>
            </summary>
            {items.map((row) => (
              <section key={row.id}>
                <h4>{row.title}</h4>
                <p>{row.text}</p>
                <details className="reason">
                  <summary>Vì sao có nhận định này?</summary>
                  <p>{row.because}</p>
                  <small>Nguồn · {row.source}</small>
                </details>
              </section>
            ))}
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
