import { useState, useMemo } from "react";
import type { Data } from "./engine";
import { palaceRules } from "./palace-rules";
import { composePalace } from "./palace-copy";
import { Reading } from "./Reading";
const ringNames: Record<string, string> = {
  growth: "Tràng Sinh",
  scholar: "Bác Sỹ",
  "year-ring": "Thái Tuế",
};
export function PalaceReading({ d, index }: { d: Data; index: number }) {
  const [level, setLevel] = useState(1);
  const x = useMemo(() => palaceRules(d, index), [d, index]);
  const sections = composePalace(x, level);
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
      <article key={index}>
        {sections.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            {section.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        ))}
      </article>
      <details key={index + "-" + level} open={level === 2}>
        <summary>Cơ sở luận giải</summary>
        {sections.map((row) => (
          <section key={row.title}>
            <h3>{row.title}</h3>
            {row.why.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <small>Nguồn · {row.sources.join(". ")}.</small>
          </section>
        ))}
        <h3>Những cung được đối chiếu</h3>
        {x.linked.map(({ cell, major, isOpposite, topic }) => (
          <p key={cell.index}>
            {isOpposite ? "Đối diện" : "Cùng nhóm ba cung"} · {cell.name} (
            {topic.link}).{" "}
            {major.length
              ? "Sao chính gồm " + major.map((s) => s.name).join(" và ")
              : "Không có sao chính"}
            .
          </p>
        ))}
        {x.patterns.length > 0 && (
          <>
            <h3>Tổ hợp được nhận diện</h3>
            {x.patterns.map((r) => (
              <p key={r.rule.id}>{r.text}</p>
            ))}
          </>
        )}
        <h3>Các dấu hiệu khác tại cung {p.name}</h3>
        <p>
          {x.rings
            .map((s) => "Vòng " + ringNames[s.kind] + " · " + s.name)
            .join(". ")}
          . Đây là vị trí trong các chu kỳ của lá số. Tên từng giai đoạn không
          dự báo sức khỏe hay tuổi thọ.
        </p>
        {x.stage && level !== 2 && (
          <p>
            Trong vòng Tràng Sinh, {x.growth} gợi hình ảnh “{x.stage}”. Chỉ dùng
            hình ảnh này như một câu hỏi để suy ngẫm.
          </p>
        )}
        <p>
          Chỉ các yếu tố có cách đọc nêu trên mới được dùng để viết lời luận.
          Vòng Thái Tuế, Bác Sỹ và những sao chưa có quy tắc riêng được giữ để
          đối chiếu. Sao theo năm được xét riêng.
        </p>
        <small>
          Nguồn · Nhật Nguyệt (vị trí sao và cách cục),{" "}
          <a
            href="https://zh.wikisource.org/wiki/紫微斗數全書/卷一"
            style={{ color: "var(--aqua)" }}
          >
            Tử Vi Đẩu Số Toàn Thư
          </a>{" "}
          và Tử Vi Khảo Luận (mục Tứ Hóa, Tuần Triệt và bại tinh). Mệnh Đồ đối
          chiếu ý nghĩa từng sao để diễn giải theo tình huống hiện đại. Các cặp
          sao trong bài không mặc nhiên là cách cục cổ. Các ví dụ về nghề nghiệp
          và ứng xử chỉ để tự suy ngẫm.
        </small>
        <details>
          <summary>Xem dữ liệu chi tiết và vận hạn</summary>
          <Reading rows={x.trace} d={d} compact />
        </details>
      </details>
      <details>
        <summary>Tổng hợp 12 cung theo chủ đề</summary>
        {d.z.palaces.map((c) =>
          c.index === index ? (
            <p key={c.index}>{c.name} · Đang đọc chi tiết ở trên.</p>
          ) : (
            <Overview key={c.index} d={d} index={c.index} />
          ),
        )}
      </details>
      <small>
        Tham khảo theo quan niệm Tử Vi truyền thống. Hãy đối chiếu với trải
        nghiệm của bạn.
      </small>
    </section>
  );
}
function Overview({ d, index }: { d: Data; index: number }) {
  const x = useMemo(() => palaceRules(d, index), [d, index]);
  return (
    <section>
      <h3>{x.p.name}</h3>
      <p>
        {x.trait ? x.topic.opening + " " + x.trait.trait + "." : x.topic.about}
      </p>
      {x.borrowed && <small>Tham khảo cung {x.base.name} đối diện.</small>}
    </section>
  );
}
