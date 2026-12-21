import { useEffect, useState, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Sun,
  Moon,
  CalendarDays,
  UsersRound,
  Orbit,
  Compass,
  Flower2,
  HeartHandshake,
  BriefcaseBusiness,
  Hash,
  ScrollText,
  Layers,
  BookType,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  GalleryVerticalEnd,
  LayoutGrid,
  Save,
  Copy,
  X,
  Clock,
  Stars,
  History,
  Menu,
} from "lucide-react";
import {
  analyze,
  valid,
  calendar,
  facts,
  initial,
  sample,
  today,
  vn,
  type Person,
} from "./engine";
import { contextFor } from "./context";
import { Birth, Wheel } from "./Widget";
import { Almanac, Personal, Match, Oracle, Palaces, DateChoice } from "./Views";
import { Assistant, Profiles, exportChart, readList, native } from "./services";
import "@fontsource/lora/latin-500.css";
import "@fontsource/lora/vietnamese-500.css";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "./theme.css";
const tools = [
  ["tuvi", "Lá số Tử Vi", "12 cung và chính tinh", Orbit],
  ["battu", "Bát Tự", "Tứ trụ và ngũ hành", Layers],
  ["menh", "Cung mệnh", "Nạp âm và cung phi", Flower2],
  ["han", "Vận hạn", "Đại hạn và lưu niên", History],
  ["phongthuy", "Phong thủy", "Bát Trạch và hướng nhà", Compass],
  ["hop", "Tình duyên", "So sánh hai lá số", HeartHandshake],
  ["nghe", "Sự nghiệp", "Công việc và tài vận", BriefcaseBusiness],
  ["lich", "Lịch vạn niên", "Ngày âm và giờ hoàng đạo", CalendarDays],
  ["so", "Thần số học", "Đường đời và sứ mệnh", Hash],
  ["dich", "Kinh Dịch", "Gieo và tra 64 quẻ", ScrollText],
  ["sao", "Bản đồ sao", "Hoàng đạo và cung Mọc", Stars],
  ["tarot", "Tarot", "Trải bài ba lá", GalleryVerticalEnd],
  ["ten", "Đặt tên", "Xem nghĩa và gợi ý tên", BookType],
  ["ai", "Hỏi AI", "Trò chuyện về lá số", Sparkles],
  ["hoso", "Hồ sơ", "Lưu và đồng bộ", UsersRound],
] as const;
const needsProfile = (id: string) =>
  !["lich", "tarot", "dich", "ai", "hoso"].includes(id);
const routes = [
  ...tools.filter(([id]) => needsProfile(id)).map(([id]) => "edit-" + id),
  "home",
  "khampha",
  "new",
  "privacy",
  ...tools.map((x) => x[0]),
];
const route = () =>
  routes.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
function read() {
  try {
    return readList(JSON.parse(localStorage.getItem("profiles") || "[]"));
  } catch {
    return [];
  }
}
function App() {
  const [page, P] = useState(route),
    [person, A] = useState<Person>(),
    [recent, R] = useState<Person[]>([]),
    [day, D] = useState(today),
    [list, L] = useState(read),
    [light, S] = useState(localStorage.getItem("theme") === "light"),
    [menu, M] = useState(false),
    [help, H] = useState<string | null>(null),
    [info, T] = useState("");
  const current = tools.find((x) => x[0] === page),
    personal = !!current && needsProfile(page),
    d = useMemo(
      () => person && analyze(person, day < person.date ? today() : day),
      [person, day],
    );
  const now = today(),
    { l } = calendar(now);
  function go(id: string) {
    M(false);
    T("");
    H(null);
    if (page !== id) location.hash = id;
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const change = () => {
      P(route());
      M(false);
      H(null);
      T("");
      window.scrollTo(0, 0);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        M(false);
        H(null);
      }
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.setItem("theme", light ? "light" : "dark");
  }, [light]);
  useEffect(() => {
    if (native)
      import("@capacitor/app").then(({ App }) =>
        App.addListener("backButton", ({ canGoBack }) => {
          if (document.querySelector(".drawer")) H(null);
          else if (canGoBack) history.back();
          else App.minimizeApp();
        }),
      );
  }, []);
  function update(v: Person[]) {
    localStorage.setItem("profiles", JSON.stringify(readList(v)));
    L(v);
  }
  function submit(p: Person, where = "tuvi") {
    analyze(p);
    R((prev) =>
      [p, ...prev.filter((x) => JSON.stringify(x) !== JSON.stringify(p))].slice(
        0,
        10,
      ),
    );
    A(p);
    D(today());
    go(where);
    if (native)
      import("@capacitor/haptics")
        .then((m) => m.Haptics.selectionChanged())
        .catch(() => {});
  }
  function save() {
    if (person) {
      if (list.length >= 80)
        return T("Đã có 80 hồ sơ. Hãy xóa hồ sơ cũ trước.");
      update([
        person,
        ...list.filter((x) => JSON.stringify(person) !== JSON.stringify(x)),
      ]);
      T("Đã lưu vào Hồ sơ trên máy.");
    }
  }
  function ai() {
    const selected = document
      .querySelector(".board [data-cell][aria-pressed=true]")
      ?.getAttribute("data-cell");
    const items = Array.from(
      document.querySelectorAll(".context [data-summary]"),
      (el) => el.textContent,
    );
    H(
      [
        current?.[1],
        personal && d
          ? contextFor(d, page, selected ? Number(selected) : undefined)
          : "",
        ...items,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  const home = page === "home",
    catalog = page === "khampha",
    editing = page.startsWith("edit-"),
    entry = home || editing || page === "new" || (personal && !d),
    target = editing ? page.slice(5) : personal ? page : "tuvi",
    destination = tools.find(([id]) => id === target)!;
  const switcher = (
    <select
      aria-label="Chuyển công cụ"
      value={entry ? target : page}
      onChange={(e) => go(e.target.value)}
    >
      {tools.map(([id, t]) => (
        <option key={id} value={id}>
          {t}
        </option>
      ))}
    </select>
  );
  const openProfile = (p: Person) => submit(p, target);
  const grid = (
    <div className="grid">
      {tools.map(([id, title, desc, Icon], i) => (
        <button className="tile" key={id} onClick={() => go(id)}>
          <i>
            <Icon />
          </i>
          <span>
            {title}
            <small>{desc}</small>
          </span>
          <ChevronRight />
        </button>
      ))}
    </div>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => go("home")}>
            <Wheel mini />
            Mệnh Đồ
          </button>
          <nav className={menu ? "open" : ""}>
            {[
              ["home", "Trang chủ"],
              ["khampha", "Khám phá"],
              ["lich", "Lịch Việt"],
              ["hoso", "Hồ sơ"],
            ].map(([id, title]) => (
              <button
                key={id}
                aria-current={page === id ? "page" : undefined}
                onClick={() => go(id)}
              >
                {title}
              </button>
            ))}
          </nav>
          <div className="actions">
            <button
              className="plain"
              aria-label={light ? "Giao diện tối" : "Giao diện sáng"}
              onClick={() => S(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <button
              className="ask"
              onClick={
                current && page !== "ai" && page !== "hoso"
                  ? ai
                  : () => go("ai")
              }
            >
              <Sparkles />
              Hỏi AI
            </button>
            <button
              className="plain burger"
              aria-expanded={menu}
              aria-label="Menu"
              onClick={() => M(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {entry ? (
        <main>
          <div className="hero">
            <div className="wrap scene">
              <div className="art">
                <Wheel />
              </div>
              <div className="intro">
                <button className="today" onClick={() => go("lich")}>
                  <Moon />
                  {l.day} tháng {l.month}
                  {l.leap ? " nhuận" : ""} năm {l.yearName} <span>·</span>{" "}
                  {vn(now)}
                </button>
                <h1>
                  {target === "tuvi" ? "Lập lá số Tử Vi" : destination[1]}
                </h1>
                <p>
                  {target === "tuvi"
                    ? "Khám phá 12 cung, bản mệnh và vận hạn của bạn."
                    : destination[2]}
                </p>
                {!home && <div className="entryTools">{switcher}</div>}
                <Birth
                  key={JSON.stringify(person)}
                  start={person || initial}
                  submit={openProfile}
                  label={
                    target === "tuvi" ? "Lập lá số" : "Xem " + destination[1]
                  }
                  extra={
                    <button
                      type="button"
                      className="sample"
                      onClick={() => openProfile(sample)}
                    >
                      <BookOpen />
                      {target === "tuvi" ? "Xem lá số mẫu" : "Xem mẫu"}
                    </button>
                  }
                />
                {list.length > 0 && (
                  <details className="entryProfiles" key={page}>
                    <summary>Chọn hồ sơ đã lưu ({list.length})</summary>
                    <div className="chips">
                      {list.map((p, i) => (
                        <button key={i} onClick={() => openProfile(p)}>
                          {p.name || "Cá nhân"} · {vn(p.date)} · {p.time}
                        </button>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </div>
          </div>
          <section className="wrap explore">
            <div className="bar">
              <h2>Khám phá Mệnh Đồ</h2>
              <button className="plain" onClick={() => go("khampha")}>
                Tất cả công cụ <LayoutGrid />
              </button>
            </div>
            {grid}
          </section>
        </main>
      ) : (
        <main
          className="inside"
          onCopy={(e) => {
            if (
              !personal ||
              !d ||
              e.target instanceof HTMLInputElement ||
              e.target instanceof HTMLTextAreaElement
            )
              return;
            const selection = window.getSelection();
            if (!selection?.rangeCount) return;
            const range = selection.getRangeAt(0);
            if (
              Array.from(
                e.currentTarget.querySelectorAll(
                  ".sheet>.bar,.board,.cellRead,.context",
                ),
              ).some((node) => range.intersectsNode(node))
            ) {
              e.preventDefault();
              e.clipboardData.setData("text/plain", facts(d));
              T("Đã sao chép tóm tắt lá số đã ẩn thông tin cá nhân.");
            }
          }}
        >
          <div
            className={
              "wrap " +
              (catalog ? "" : page === "tuvi" ? "sheet detailed" : "sheet")
            }
          >
            <button
              className="plain"
              onClick={() => go(catalog ? "home" : "khampha")}
            >
              <ArrowLeft />
              {catalog ? "Trang chủ" : "Khám phá"}
            </button>
            <h1>
              {current?.[1] || (catalog ? "Tất cả công cụ" : "Quyền riêng tư")}
            </h1>
            {current && switcher}
            {catalog ? (
              grid
            ) : page === "privacy" ? (
              <>
                <p>
                  Mệnh Đồ do yuDDuc phát triển. Hồ sơ được giữ trong phiên. Dữ
                  liệu được lưu lâu dài khi nhập tệp, tải bản sao hoặc chọn Lưu.
                  Bản trên máy nằm trong bộ nhớ trình duyệt hoặc ứng dụng và có
                  thể được xóa từ Hồ sơ. Đăng xuất không xóa bản trên máy.
                </p>
                <p>
                  Đồng bộ thủ công lưu tệp hồ sơ riêng trên ChatGPT Sites theo
                  mã tài khoản. Dùng nút xóa bản trên cloud để xóa tệp đó. Mã
                  ghép cấp quyền đồng bộ trong 10 phút. Không chia sẻ mã.
                </p>
                <p>
                  API chỉ nhận nội dung bạn chủ động gửi, qua kết nối trực tiếp
                  tới nhà cung cấp đã chọn. ChatGPT nhận nội dung bạn dán hoặc
                  thông tin bạn cung cấp khi gọi plugin. Không có quảng cáo hoặc
                  SDK theo dõi. Không gửi dữ liệu người khác khi chưa được đồng
                  ý.
                </p>
                <a href="/notices.txt">Giấy phép và nguồn dữ liệu</a>
              </>
            ) : page === "hoso" ? (
              <>
                <details>
                  <summary>Vừa xem trong phiên ({recent.length})</summary>
                  <div className="chips">
                    {recent.map((p, i) => (
                      <button key={i} onClick={() => submit(p)}>
                        {p.name || "Cá nhân"} · {vn(p.date)} · {p.time}
                      </button>
                    ))}
                    {recent.length > 0 && (
                      <button
                        onClick={() => {
                          R([]);
                          A(undefined);
                        }}
                      >
                        Xóa lịch sử phiên
                      </button>
                    )}
                  </div>
                  <small>Lịch sử chỉ ở bộ nhớ cho tới khi tải lại trang.</small>
                </details>
                <Profiles
                  list={list}
                  update={(items) => {
                    update(items);
                    if (items.length < list.length) {
                      R([]);
                      A(undefined);
                    }
                  }}
                  choose={(p) => submit(p)}
                  add={() => {
                    A(undefined);
                    go("new");
                  }}
                />
              </>
            ) : page === "ai" ? (
              <Assistant context={d ? facts(d) : ""} />
            ) : (
              <>
                {personal && d && (
                  <>
                    <div className="bar">
                      <strong>
                        {person?.name || "Cá nhân"} · {vn(d.p.date)} ·{" "}
                        {d.p.time}
                      </strong>
                      <button
                        className="plain"
                        onClick={() => go("edit-" + page)}
                      >
                        Sửa
                      </button>
                    </div>
                    <div className="chips">
                      <button onClick={save}>
                        <Save />
                        Lưu
                      </button>
                      <button onClick={ai}>
                        <Sparkles />
                        Hỏi AI
                      </button>
                      <button
                        onClick={() =>
                          exportChart(d)
                            .then(T)
                            .catch((e) => {
                              if (e.name !== "AbortError")
                                T("Chưa sao chép được ảnh.");
                            })
                        }
                      >
                        <Copy />
                        Copy hình ảnh
                      </button>
                    </div>
                    <p role="status">{info}</p>
                    {["han", "so"].includes(page) && (
                      <DateChoice day={d.day} min={d.p.date} set={D} />
                    )}
                  </>
                )}
                <div className="context" key={page + JSON.stringify(person)}>
                  {page === "lich" ? (
                    <Almanac day={day} set={D} />
                  ) : page === "tarot" || page === "dich" ? (
                    <Oracle tarot={page === "tarot"} />
                  ) : (
                    d &&
                    (page === "tuvi" ? (
                      <Palaces d={d} />
                    ) : page === "hop" ? (
                      <Match a={d} list={list} />
                    ) : (
                      <Personal id={page} d={d} />
                    ))
                  )}
                </div>
                {!personal && (
                  <button className="ask" onClick={ai}>
                    <Sparkles />
                    Hỏi AI về kết quả
                  </button>
                )}
              </>
            )}
          </div>
        </main>
      )}
      <footer className="wrap">
        <small>Mệnh Đồ · Nội dung tham khảo văn hóa và tự suy ngẫm.</small>
        <button className="plain" onClick={() => go("privacy")}>
          Quyền riêng tư và giấy phép
        </button>
      </footer>
      {help !== null && (
        <div className="overlay" onClick={() => H(null)}>
          <section
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Hỏi AI"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bar">
              <h2>Hỏi AI</h2>
              <button aria-label="Đóng" onClick={() => H(null)}>
                <X />
              </button>
            </div>
            <Assistant context={help} />
          </section>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && !native && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .catch(() => {});
