import { useEffect, useRef, useState, useMemo } from "react";
import { graph } from "./interpret";
import type { Data } from "./engine";
import { ArrowUp, BookOpen } from "lucide-react";

export function PalaceFloat({
  svg,
  index,
  d,
  jump,
}: {
  svg: string;
  index: number;
  d: Data;
  jump: (index: number, star?: string) => void;
}) {
  const [mode, setMode] = useState(0);
  const [annual, setAnnual] = useState(false);
  const cells = d.z.palaces,
    name = cells[index].name,
    g = graph(index);
  const changes = annual
    ? d.luck.transformations
    : cells.flatMap((c) =>
        c.stars.flatMap((s) =>
          s.transformation
            ? [
                {
                  star: s.name,
                  type: s.transformation,
                  palaceIndex: c.index,
                  palace: c.name,
                },
              ]
            : [],
        ),
      );
  const ref = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState({
    label: "Tổng quan",
    n: 1,
    total: 10,
  });
  // Reuse the rendered cell without copying the profile or other interactive groups.
  const cell = useMemo(() => {
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    return doc.querySelector('[data-cell="' + index + '"]')?.innerHTML ?? "";
  }, [svg, index]);
  useEffect(() => {
    const layout = ref.current?.parentElement;
    if (!layout) return;
    const media = window.matchMedia("(min-width: 900px)");
    let frame = 0;
    function update() {
      frame = 0;
      if (!media.matches) return;
      const chapters = Array.from(
        layout!.querySelectorAll<HTMLDetailsElement>(".palaceDepth > details"),
      );
      if (!chapters.length) return;
      const remaining =
        document.documentElement.scrollHeight -
        window.scrollY -
        window.innerHeight;
      // Let the last sections reach the reading marker near the end of the page.
      const line = Math.max(
        Math.min(window.innerHeight * 0.32, 280),
        window.innerHeight - 2 * Math.max(0, remaining),
      );
      let i = 0;
      for (const [j, chapter] of chapters.entries()) {
        if (chapter.getBoundingClientRect().top > line) break;
        i = j;
      }
      const label = chapters[i]
        .querySelector("summary h3")!
        .textContent!.replace(/^\d+\.\s*/, "");
      setCurrent((old) =>
        old.n === i + 1 && old.label === label
          ? old
          : { label, n: i + 1, total: chapters.length },
      );
    }
    function schedule() {
      if (!frame && media.matches) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(layout);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    layout.addEventListener("toggle", schedule, true);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      layout.removeEventListener("toggle", schedule, true);
    };
  }, []);
  function back() {
    const target = document.querySelector<SVGGElement>(
      '.astroBoard [data-cell="' + index + '"]',
    );
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <aside
      ref={ref}
      className="cellRead"
      aria-label={"Cung đang xem · " + name}
    >
      <div className="palaceModes" role="group" aria-label="Tra cứu lá số">
        {["Ô cung", "12 cung", "Liên cung", "Tứ Hóa"].map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={i === mode}
            onClick={() => setMode(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <svg
        className={mode === 0 ? "" : "hideOnWide"}
        viewBox="0 0 320 410"
        fontFamily="Times New Roman, Noto Serif, serif"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: cell }}
      />
      {mode > 0 && (
        <div className="lookup">
          <h3>
            {mode === 1
              ? "Chuyển cung"
              : mode === 2
                ? "Tam phương tứ chính"
                : "Tứ Hóa"}
          </h3>
          {mode === 1 && (
            <div className="houseJump">
              {Array.from(
                { length: 12 },
                (_, i) => cells[(d.z.lifePalace + i) % 12],
              ).map((c) => (
                <button
                  type="button"
                  key={c.index}
                  aria-pressed={c.index === index}
                  onClick={() => {
                    setMode(0);
                    jump(c.index);
                  }}
                >
                  {c.name}
                  <small>
                    {c.branch}
                    {c.isBody ? " · Thân" : ""}
                  </small>
                </button>
              ))}
            </div>
          )}
          {mode === 2 &&
            [index, ...g.triangle, g.opposite].map((i, j) => {
              const c = cells[i];
              return (
                <button
                  className="lookupRow"
                  type="button"
                  key={i}
                  aria-pressed={i === index}
                  onClick={() => {
                    setMode(0);
                    jump(i);
                  }}
                >
                  <span>
                    {c.name}
                    <small>
                      {["Bản cung", "Tam hợp", "Tam hợp", "Xung chiếu"][j]}
                    </small>
                  </span>
                  <small>
                    {c.stars
                      .filter((s) => s.kind === "major")
                      .map((s) => s.name)
                      .join(" · ") || "Vô chính diệu"}
                  </small>
                </button>
              );
            })}
          {mode === 3 && (
            <>
              <div className="switch">
                {[false, true].map((on) => (
                  <button
                    key={String(on)}
                    type="button"
                    aria-pressed={annual === on}
                    onClick={() => setAnnual(on)}
                  >
                    {on ? "Năm " + d.luck.year : "Năm sinh"}
                  </button>
                ))}
              </div>
              {["Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"].map((type) => {
                const c = changes.find((v) => v.type === type);
                const dest = c?.palaceIndex;
                return c && dest != null ? (
                  <button
                    className="lookupRow"
                    type="button"
                    key={type}
                    onClick={() => {
                      setMode(0);
                      jump(dest, annual ? undefined : c.star);
                    }}
                  >
                    <span>
                      {type}
                      <small>{c.palace}</small>
                    </span>
                    <small>{c.star}</small>
                  </button>
                ) : (
                  <small key={type}>{type} · Chưa đủ dữ liệu</small>
                );
              })}
              <small>
                {annual
                  ? "Chọn để đến cung có sao lưu. Phần luận chính vẫn theo lá số gốc."
                  : "Chọn để đọc lời luận của sao mang dấu Hóa."}
              </small>
            </>
          )}
        </div>
      )}
      <div className="followInfo">
        <div>
          <BookOpen size={16} />
          Mục {current.n} / {current.total}
          <button type="button" onClick={back}>
            <ArrowUp />
            Về lá số
          </button>
        </div>
        <strong>{current.label}</strong>
        <div className="chapterTrack" aria-hidden="true">
          {Array.from({ length: current.total }, (_, i) => (
            <i key={i} className={current.n === i + 1 ? "here" : ""} />
          ))}
        </div>
      </div>
    </aside>
  );
}
