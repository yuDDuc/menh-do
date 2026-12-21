import { useId, useState, useRef, useLayoutEffect } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Moon,
  Sun,
} from "lucide-react";
import { today, vn, type Person } from "./engine";
import {
  parts,
  iso,
  move,
  display,
  readBirth,
  monthDays,
  leapAvailable,
  hours,
  type Month,
} from "./birth-date";
export function BirthPicker({
  start,
  patch,
}: {
  start: Person;
  patch: (p: Partial<Person>) => void;
}) {
  const [raw, R] = useState(
      start.date ? vn(start.date) + " " + start.time : "",
    ),
    [lunar, L] = useState(false),
    [open, O] = useState(false),
    [view, V] = useState<Month>(parts(start.date || today(), false)),
    [touched, T] = useState(false);
  const [leap, J] = useState(false);
  const field = useRef<HTMLInputElement>(null),
    id = useId();
  const calendar = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const panel = calendar.current,
      button = trigger.current,
      anchor = button?.parentElement;
    if (!open || !panel || !anchor || !button) return;
    // The top layer avoids clipping by the illustrated hero. Never resize the form.
    panel.showPopover?.();
    function position() {
      const box = anchor!.getBoundingClientRect();
      const width = Math.min(388, window.innerWidth - 24);
      const height = window.innerHeight;
      panel!.style.width = width + "px";
      const below = height - box.bottom - 18,
        above = box.top - 18;
      const up =
        below < Math.min(350, panel!.scrollHeight + 2) && above > below;
      const room = Math.max(above, below);
      panel!.style.maxHeight =
        Math.min(height - 24, Math.max(240, room)) + "px";
      const top = up ? box.top - panel!.offsetHeight - 8 : box.bottom + 8;
      panel!.style.top =
        Math.max(12, Math.min(top, height - panel!.offsetHeight - 12)) + "px";
      panel!.style.left =
        Math.max(
          12,
          Math.min(box.right - width, window.innerWidth - width - 12),
        ) + "px";
    }
    function dismiss(e: Event) {
      if (
        e.target instanceof Node &&
        !panel!.contains(e.target) &&
        !button!.contains(e.target)
      )
        O(false);
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(anchor);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
      if (panel.isConnected && panel.hidePopover) panel.hidePopover();
    };
  }, [open]);
  const end = today(),
    min = "1901-01-01",
    first = iso(view, 1, lunar),
    n = monthDays(view, lunar),
    offset = (new Date(first).getUTCDay() + 6) % 7;
  const data = readBirth(raw, lunar, leap),
    time = data?.time || "",
    date = data?.date || "";
  const other = date ? parts(date, !lunar) : null;
  const issue =
    raw.trim() && !time
      ? date
        ? "Nhập giờ và phút từ 00:00 đến 23:59."
        : "Kiểm tra ngày sinh từ năm 1901 đến hôm nay và định dạng ngày giờ."
      : "";
  function write(
    text: string,
    on = lunar,
    m: Month = data?.view ?? { ...view, leap },
  ) {
    let parsed = readBirth(text, on, m.leap);
    if (m.leap && !parsed && readBirth(text, on, false)) {
      const candidate = readBirth(text, on, false)!;
      if (candidate.view.month !== m.month || candidate.view.year !== m.year)
        parsed = candidate;
    }
    R(text);
    J(parsed?.view.leap ?? m.leap);
    V(
      parsed?.view || (m.leap && !leapAvailable(m) ? { ...m, leap: false } : m),
    );
    patch({ date: parsed?.date || "", time: parsed?.time || "" });
  }
  function convert(on: boolean) {
    if (on === lunar) return;
    if (!date && raw.trim()) {
      T(true);
      return;
    }
    const m = parts(
      date || (first < min ? min : first > end ? end : first),
      on,
    );
    L(on);
    write(date ? display(date, on) + (time ? " " + time : "") : "", on, m);
  }
  function choose(day: string) {
    write(display(day, lunar) + " " + time, lunar, view);
    O(false);
    T(false);
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true });
      field.current?.setSelectionRange(11, 16);
    });
  }
  function browse(day: string) {
    V(parts(day, lunar));
  }
  return (
    <div
      className="quickBirth"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          O(false);
          field.current?.focus({ preventScroll: true });
        }
      }}
    >
      <div className="pickTop">
        <label htmlFor={id}>Ngày giờ sinh</label>
        <div className="switch">
          {[false, true].map((on) => (
            <button
              key={String(on)}
              type="button"
              aria-pressed={on === lunar}
              onClick={() => convert(on)}
            >
              {on ? "Âm lịch" : "Dương lịch"}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <input
          ref={field}
          id={id}
          type="text"
          inputMode="text"
          autoComplete="off"
          aria-describedby={id + "hint"}
          placeholder="DD/MM/YYYY HH:mm"
          value={raw}
          required
          maxLength={30}
          onFocus={() => T(false)}
          onBlur={() => {
            T(true);
            if (date && time) R(display(date, lunar) + " " + time);
          }}
          onChange={(e) => {
            T(false);
            const v = e.target.value;
            write(
              /^\d{12}$/.test(v)
                ? v.replace(
                    /^(\d{2})(\d{2})(\d{4})(\d{2})(\d{2})$/,
                    "$1/$2/$3 $4:$5",
                  )
                : v,
            );
          }}
        />
        <button
          className="openCal"
          ref={trigger}
          aria-controls={open ? id + "cal" : undefined}
          type="button"
          aria-label="Chọn ngày trên lịch"
          aria-expanded={open}
          onClick={() => O(!open)}
        >
          <CalendarDays />
        </button>
      </div>
      <div className="birthHint" id={id + "hint"}>
        {date && other ? (
          <span>
            {lunar ? <Sun /> : <Moon />}
            {lunar ? "Dương lịch " : "Âm lịch "}
            {display(date, !lunar)}
            {other.leap ? " nhuận" : ""}
          </span>
        ) : (
          <span>Gõ hoặc dán 150819950930 → 15/08/1995 09:30</span>
        )}
        {time && (
          <span>
            <Clock3 />
            Giờ {hours[Math.floor((Number(time.slice(0, 2)) + 1) / 2) % 12]}
          </span>
        )}
      </div>
      {lunar && leapAvailable(data?.view ?? view) && (
        <label className="check">
          <input
            type="checkbox"
            checked={leap}
            onChange={() =>
              write(raw, lunar, { ...(data?.view ?? view), leap: !leap })
            }
          />
          Tháng {(data?.view ?? view).month} nhuận
        </label>
      )}
      {issue && touched && <small role="alert">{issue}</small>}
      {open && (
        <div
          className="quickCal"
          ref={calendar}
          id={id + "cal"}
          popover="manual"
          role="group"
          aria-label="Lịch chọn ngày sinh"
        >
          <div className="pickTop">
            <button
              type="button"
              aria-label="Tháng trước"
              disabled={first <= min}
              onClick={() => browse(move(first, -1))}
            >
              <ChevronLeft />
            </button>
            <select
              aria-label="Tháng sinh"
              value={view.month + (view.leap ? "L" : "")}
              onChange={(e) =>
                V({
                  ...view,
                  month: parseInt(e.target.value),
                  leap: e.target.value.endsWith("L"),
                })
              }
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).flatMap((month) => [
                <option key={month} value={month}>
                  Tháng {month}
                </option>,
                lunar && leapAvailable({ ...view, month }) ? (
                  <option key={month + "L"} value={month + "L"}>
                    Tháng {month} nhuận
                  </option>
                ) : null,
              ])}
            </select>
            <select
              aria-label="Năm sinh"
              value={view.year}
              onChange={(e) =>
                V({ ...view, year: +e.target.value, leap: false })
              }
            >
              {Array.from(
                { length: +end.slice(0, 4) - 1899 },
                (_, i) => +end.slice(0, 4) - i,
              )
                .filter((y) => y >= parts(min, lunar).year)
                .map((y) => (
                  <option key={y}>{y}</option>
                ))}
            </select>
            <button
              type="button"
              aria-label="Tháng sau"
              disabled={move(first, n) > end}
              onClick={() => browse(move(first, n))}
            >
              <ChevronRight />
            </button>
          </div>
          {view.leap && <small>Tháng {view.month} nhuận</small>}
          <div className="dateGrid">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((k) => (
              <small key={k}>{k}</small>
            ))}
            {Array.from({ length: n }, (_, i) => {
              const day = move(first, i);
              return (
                <button
                  type="button"
                  style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  key={day}
                  disabled={day < min || day > end}
                  aria-pressed={day === date}
                  onClick={() => choose(day)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
