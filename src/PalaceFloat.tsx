import { useEffect, useRef, useState, useMemo } from "react";
import { ArrowUp, BookOpen } from "lucide-react";

export function PalaceFloat({
  svg,
  index,
  name,
}: {
  svg: string;
  index: number;
  name: string;
}) {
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
      <svg
        viewBox="0 0 320 410"
        fontFamily="Times New Roman, Noto Serif, serif"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: cell }}
      />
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
