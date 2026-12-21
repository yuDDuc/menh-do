import { useState, useEffect, useRef, useId } from "react";
import { Check, Search, ChevronDown, X, type LucideIcon } from "lucide-react";
type Tool = readonly [string, string, string, LucideIcon];
const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replace(/\s/g, "");
const group = (key: string) =>
  ["tuvi", "battu", "menh", "han"].includes(key)
    ? "Lá số & vận trình"
    : ["phongthuy", "hop", "nghe", "ten"].includes(key)
      ? "Đời sống"
      : ["ai", "hoso"].includes(key)
        ? "Cá nhân"
        : "Khám phá";
export function ToolPicker({
  tools,
  current,
  choose,
}: {
  tools: readonly Tool[];
  current: string;
  choose: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    uid = useId();
  const [q, setQ] = useState(""),
    [idx, setIdx] = useState(0);
  const options = tools.filter(([, name]) => clean(name).includes(clean(q)));
  const [, title, , Icon] = tools.find(([k]) => k === current) ?? tools[0];
  function open() {
    setQ("");
    setIdx(
      Math.max(
        0,
        tools.findIndex(([key]) => key === current),
      ),
    );
    dialog.current?.showModal();
    dialog.current?.querySelector(".toolResults")?.scrollTo(0, 0);
    input.current?.focus();
  }
  function pick(k: string) {
    dialog.current?.close();
    if (k !== current) choose(k);
  }
  useEffect(() => {
    function hot(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector(".drawer")
      ) {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", hot);
    return () => window.removeEventListener("keydown", hot);
  }, []);
  useEffect(() => {
    if (dialog.current?.open)
      document.getElementById(uid + idx)?.scrollIntoView({ block: "nearest" });
  }, [idx, q, uid]);
  return (
    <div className="toolPicker">
      <button
        type="button"
        aria-label="Chuyển công cụ"
        aria-haspopup="dialog"
        value={current}
        className="toolLaunch"
        onClick={open}
      >
        <Icon />
        {title}
        <kbd>Ctrl K</kbd>
        <ChevronDown />
      </button>
      <dialog
        ref={dialog}
        aria-label="Chọn công cụ"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        onClose={() => {
          setIdx(0);
          setQ("");
        }}
      >
        <div className="toolBox">
          <div className="pickTop">
            <h2>Chọn công cụ</h2>
            <button
              type="button"
              aria-label="Đóng bảng chọn"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="field">
            <Search />
            <input
              ref={input}
              role="combobox"
              aria-label="Tìm công cụ"
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={uid}
              aria-activedescendant={options.length ? uid + idx : undefined}
              placeholder="Tìm tên công cụ…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || !options.length) return;
                if (e.key === "Enter") {
                  e.preventDefault();
                  pick(options[idx][0]);
                }
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setIdx(
                    (idx + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
                      options.length,
                  );
                }
              }}
            />
          </div>
          <div
            role="listbox"
            id={uid}
            aria-label="Danh sách công cụ"
            className="toolResults"
          >
            {options.map(([id, name, , Symbol], i) => (
              <button
                type="button"
                key={id}
                id={uid + i}
                role="option"
                tabIndex={-1}
                aria-selected={idx === i}
                aria-current={id === current}
                onClick={() => pick(id)}
              >
                <Symbol />
                {name}
                <small>{group(id)}</small>
                {current === id && <Check />}
              </button>
            ))}
          </div>
          {!options.length && (
            <p role="status">Không tìm thấy công cụ. Hãy thử tên ngắn hơn.</p>
          )}
          <small>↑ ↓ để di chuyển · Enter để chọn · Esc để đóng</small>
        </div>
      </dialog>
    </div>
  );
}
