import { useState } from "react";
import type { infer } from "./infer";
import { palace } from "./interpret";
import type { Data } from "./engine";

export function Reading({
  rows,
  d,
  compact = false,
}: {
  rows: ReturnType<typeof infer>;
  d?: Data;
  compact?: boolean;
}) {
  const [level, L] = useState(1);
  const parts = [
    "Tổng quan",
    "Toàn lá số",
    "Bản cung",
    "Hoàn cảnh",
    "Điều cần nhìn lại",
    "Bước tiếp theo",
    "Theo chủ đề",
    "Liên kết",
    "Cách cục",
    "Bổ trợ và cản trở",
    "Thời vận",
    "Kết luận",
  ];
  return (
    <section className="reading" aria-label="Luận giải offline">
      <div className="chips">
        {["Ngắn gọn", "Chi tiết", "Chuyên sâu"].map((v, i) => (
          <button key={v} aria-pressed={level === i} onClick={() => L(i)}>
            {v}
          </button>
        ))}
      </div>
      {parts.map((title) => {
        const group = rows.filter((x) => x.rule.type === title);
        if (
          !group.length ||
          (!level && ["Toàn lá số", "Liên kết", "Thời vận"].includes(title))
        )
          return null;
        return (
          <section key={title}>
            <h3>{title}</h3>
            {group.slice(0, level ? undefined : 1).map((x) => (
              <div key={x.rule.id}>
                <p>{x.text}</p>
                {level > 0 && (
                  <details open={level === 2}>
                    <summary>Vì sao · {x.status}</summary>
                    <small>
                      {x.rule.id} · {x.rule.source}
                    </small>
                    <p>{[...new Set(Object.values(x.inputs))].join(" · ")}</p>
                    {x.dependencies.length > 0 && (
                      <p>Luận từ {x.dependencies.join(", ")}</p>
                    )}
                    {x.exceptions.length > 0 && (
                      <p>Ngoại lệ · {x.exceptions.join(", ")}</p>
                    )}
                    {x.conflicts.length > 0 && (
                      <p>Quy tắc trái chiều · {x.conflicts.join(", ")}</p>
                    )}
                    {x.support.length > 0 && (
                      <p>Bổ trợ · {x.support.join(", ")}</p>
                    )}
                    {x.obstacles.length > 0 && (
                      <p>Cần xét thêm · {x.obstacles.join(", ")}</p>
                    )}
                  </details>
                )}
              </div>
            ))}
          </section>
        );
      })}
      {d && !compact && (
        <details>
          <summary>Tổng hợp 12 cung theo chủ đề</summary>
          {d.z.palaces.map((c) => (
            <div key={c.index}>
              <h3>{c.name}</h3>
              {palace(d, c.index)
                .filter((r) =>
                  ["local", "borrow", "mix", "block", "combined"].includes(
                    r.rule.result.key,
                  ),
                )
                .map((r) => (
                  <p key={r.rule.id}>
                    {r.text} <small>{r.rule.id}</small>
                  </p>
                ))}
            </div>
          ))}
        </details>
      )}
      <h3>Căn cứ và giới hạn</h3>
      {d ? (
        <p>
          Nhật Nguyệt 0.4.0 · dữ liệu an sao và cách cục. Mệnh Đồ tính tháng
          hạn. Chưa đủ căn cứ để xác định mọi trường hợp phá cách hoặc dự báo sự
          kiện.
        </p>
      ) : (
        <p>
          Waite (1910), phần III, mục 2–5.{" "}
          {rows.some((r) => r.rule.type === "Liên kết")
            ? ""
            : "Chưa có tổ hợp đủ điều kiện để luận riêng. "}
          Không tự gán nguyên tố, cát hung hay thời điểm ứng nghiệm. Câu hỏi
          chiêm nghiệm dựa vào vai trò từng vị trí.
        </p>
      )}
      <small>Luận offline theo biểu tượng văn hóa, chỉ để tham khảo.</small>
    </section>
  );
}
