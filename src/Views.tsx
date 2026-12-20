import { Reading } from "./Reading";
import { palace, spread, roles } from "./interpret";
import waite from "./waite.json";
import { deck } from "./readings";
import { Telex } from "./Telex";
import { chart, transits } from "./chart";
import { useState, useMemo } from "react";
import { decadeLuck, yearlyStars } from "@nhatnguyet/tu-vi";
import { toLunar } from "@nhatnguyet/am-lich";
import { soSuMenh } from "@nhatnguyet/than-so-hoc";
import { book, topics, periods } from "./oracles";
import { castCoins } from "@nhatnguyet/iching";
import {
  calendar,
  analyze,
  compare,
  vi,
  vn,
  elements,
  tones,
  relation,
  zodiac,
  initial,
  type Person,
  type Data,
} from "./engine";
import { advice, colors, names, draw, lore, explain } from "./readings";
import { Birth } from "./Widget";
import { Dices, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import other from "./other.json";
import { infer, type Facts } from "./infer";
function Note({ system, facts }: { system: string; facts: Facts }) {
  const [x] = infer(system, facts, other, ["comparison"]);
  return x ? (
    <section className="reading">
      <p data-summary={system === "hop" ? undefined : true}>{x.text}</p>
      <details>
        <summary>Vì sao · {x.status}</summary>
        <small>
          {x.rule.id} · {x.rule.source}
        </small>
        <p>{Object.values(x.inputs).join(" · ")}</p>
      </details>
    </section>
  ) : (
    <small>Chưa đủ dữ liệu để đối chiếu.</small>
  );
}
export function Pairs({ items }: { items: (string | number)[][] }) {
  return (
    <dl>
      {items.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Palaces({ d }: { d: Data }) {
  const [index, I] = useState(d.z.lifePalace);
  const { z } = d,
    c = z.palaces[index];
  const svg = useMemo(() => chart(d, index, true), [d, index]);
  function select(t: EventTarget) {
    const el = (t as Element).closest("[data-cell]");
    if (el) {
      I(Number(el.getAttribute("data-cell")));
      requestAnimationFrame(() =>
        document.querySelector(".cellRead")?.scrollIntoView({ block: "start" }),
      );
    }
  }
  return (
    <>
      <p>
        Chạm vào cung để xem chi tiết. Đường tím nối tam hợp, đường cam nối cung
        đối diện.
      </p>
      <div className="scroll paper">
        <div
          className="board astroBoard"
          onClick={(e) => select(e.target)}
          onKeyDown={(e) => {
            if (["Enter", " "].includes(e.key)) {
              e.preventDefault();
              select(e.target);
            }
          }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
      <div className="cellRead">
        <svg
          viewBox={
            [
              "640 1230",
              "320 1230",
              "0 1230",
              "0 820",
              "0 410",
              "0 0",
              "320 0",
              "640 0",
              "960 0",
              "960 410",
              "960 820",
              "960 1230",
            ][index] + " 320 410"
          }
          aria-hidden="true"
          dangerouslySetInnerHTML={{
            __html: svg
              .slice(svg.indexOf(">") + 1, -6)
              .replaceAll('tabindex="0"', ""),
          }}
        />
      </div>
      <small>
        Tháng hạn tính từ tiểu hạn, đếm nghịch tháng sinh rồi thuận giờ sinh.
        Sao lưu an theo can chi năm xem. Màu sao theo ngũ hành tham khảo. Chỉ
        ghi độ sáng khi có dữ liệu. Cân lượng theo bảng Việt, tháng nhuận dùng
        cùng số tháng.
      </small>
      <h2>
        {c.name} · {c.stemBranch}
      </h2>
      <Reading rows={palace(d, index)} d={d} />
      <div className="chips">
        {c.stars.map((s) => (
          <span key={s.name}>
            {[s.name, s.brightness, s.transformation]
              .filter(Boolean)
              .join(" · ")}
          </span>
        ))}
      </div>
      <h3>Tứ Hóa năm sinh</h3>
      <Pairs
        items={z.palaces.flatMap((p) =>
          p.stars
            .filter((s) => s.transformation)
            .map((s) => [s.transformation!, s.name + " · " + p.name]),
        )}
      />
    </>
  );
}
export function DateChoice({
  day,
  set,
  min = "1901-01-01",
}: {
  day: string;
  set: (v: string) => void;
  min?: string;
}) {
  return (
    <label className="date">
      Ngày xem
      <input
        aria-label="Ngày xem"
        type="date"
        min={min}
        max="2099-12-31"
        value={day}
        onChange={(e) => {
          let s = e.target.value;
          if (s >= min && s <= "2099-12-31") set(s);
        }}
      />
    </label>
  );
}
export function Almanac({
  day,
  set,
}: {
  day: string;
  set: (s: string) => void;
}) {
  const { l, hours, hoang, dp } = calendar(day),
    [y, m, d] = day.split("-").map(Number),
    start = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  function move(delta: number) {
    let t = new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 10);
    if (t >= "1901-01-01" && t <= "2099-12-31") set(t);
  }
  return (
    <>
      <div className="bar">
        <button onClick={() => move(-1)} aria-label="Tháng trước">
          <ChevronLeft />
        </button>
        <h2>
          Tháng {m} năm {y}
        </h2>
        <button onClick={() => move(1)} aria-label="Tháng sau">
          <ChevronRight />
        </button>
      </div>
      <div className="month">
        {"T2 T3 T4 T5 T6 T7 CN".split(" ").map((w) => (
          <b key={w}>{w}</b>
        ))}
        {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => {
          const s = day.slice(0, 8) + String(i + 1).padStart(2, "0"),
            a = toLunar(s, vi);
          return (
            <button
              key={s}
              style={!i ? { gridColumnStart: start + 1 } : {}}
              aria-pressed={i + 1 === d}
              onClick={() => set(s)}
            >
              {i + 1}
              <small>
                {a.day === 1 || !i
                  ? a.day + "/" + a.month + (a.leap ? "N" : "")
                  : a.day}
              </small>
            </button>
          );
        })}
      </div>
      <small>Số nhỏ là ngày âm. N chỉ tháng nhuận.</small>
      <DateChoice day={day} set={set} />
      <h2>
        {l.day}/{l.month}
        {l.leap ? " nhuận" : ""} âm lịch · {l.yearName}
      </h2>
      <p>
        Ngày {l.dayName}, tháng {l.monthName} · {dp.naYin} · Tiết {l.solarTerm}
      </p>
      <h3>Ngày {hoang ? "hoàng đạo" : "hắc đạo"} · Giờ hoàng đạo</h3>
      <Pairs
        items={hours
          .filter((x) => x.auspicious)
          .map((h) => [h.branch + " · " + h.spirit, h.range])}
      />
      <Note
        system="lich"
        facts={{
          branch: dp.branch,
          hours: hours
            .filter((x) => x.auspicious)
            .map((x) => x.branch)
            .join(", "),
        }}
      />
      <small>
        Phân ngày theo vòng 12 thần của tháng âm lịch. Thời gian tính theo
        UTC+7.
      </small>
    </>
  );
}
export function Personal({ id, d }: { id: string; d: Data }) {
  const { z, g, p, num: n, nap, bz, luck: l, day } = d;
  const [heading, H] = useState(90),
    [revision, reset] = useState(0),
    [name, N] = useState(p.name),
    [filter, F] = useState(elements.indexOf(nap.naYinElement));
  const idx = elements.indexOf(nap.naYinElement),
    dir = g.directions.find((x) =>
      x.from > x.to
        ? heading >= x.from || heading < x.to
        : heading >= x.from && heading < x.to,
    )!;
  if (id === "han") {
    const a = toLunar(day, vi),
      month = l.months[a.month - 1],
      daily = z.palaces[(month.index + a.day - 1) % 12];
    return (
      <>
        <h2>
          {l.yearPillar} · {l.age} tuổi mụ
        </h2>
        <Pairs
          items={[
            [
              "Đại hạn",
              l.decade
                ? l.decade.palace +
                  " · " +
                  l.decade.fromAge +
                  "–" +
                  l.decade.toAge
                : "Chưa vào đại hạn",
            ],
            ["Tiểu hạn", l.minorLimit.palace],
            ["Lưu niên", l.yearPalace.palace],
            ["Tháng " + a.month + " âm", month.palace],
            ["Ngày " + a.day + " âm", daily.name],
          ]}
        />
        <small>
          Nhật hạn đếm thuận từ cung tháng, mùng một ở chính cung đó. Tháng
          nhuận dùng cùng số tháng.
        </small>
        <details>
          <summary>Luận tiểu hạn · {l.minorLimit.palace}</summary>
          <Reading d={d} rows={palace(d, l.minorLimit.index)} />
        </details>
        <details>
          <summary>
            Luận tháng {a.month} · {month.palace}
          </summary>
          <Reading d={d} rows={palace(d, month.index)} />
        </details>
        {l.decade && (
          <details>
            <summary>Luận đại hạn · {l.decade.palace}</summary>
            <Reading
              d={d}
              rows={palace(
                d,
                z.palaces.findIndex((c) => c.name === l.decade?.palace),
              )}
            />
          </details>
        )}
        <h3>Tứ Hóa lưu niên</h3>
        <Pairs
          items={l.transformations.map((x) => [
            x.type,
            x.star + " · " + x.palace,
          ])}
        />
        <details>
          <summary>Sao lưu</summary>
          <Pairs items={transits(z).map((s) => [s.name, s.palace])} />
        </details>
        <details>
          <summary>12 tháng âm lịch</summary>
          <Pairs
            items={l.months.map((x) => [
              "Tháng " + x.month,
              x.palace + " · " + x.branch,
            ])}
          />
        </details>
        <details>
          <summary>Các đại hạn</summary>
          <Pairs
            items={decadeLuck(z).map((x) => [
              x.fromYear + "–" + x.toYear,
              x.palace,
            ])}
          />
        </details>
      </>
    );
  }
  if (id === "battu")
    return (
      <>
        <h2>
          Nhật chủ {bz.dayMaster.stem} · {bz.dayMaster.yinYang}{" "}
          {bz.dayMaster.element}
        </h2>
        <div className="pillars">
          {d.pillars.map((t, i) => (
            <article key={i}>
              <small>Trụ {["năm", "tháng", "ngày", "giờ"][i]}</small>
              <h3>{t.label}</h3>
              {t.tenGod}
              <p>{t.naYin}</p>
              <small>
                Tàng can {t.hiddenStems.map((x) => x.stem).join(", ")}
              </small>
            </article>
          ))}
        </div>
        <h3>Ngũ hành trong tám chữ</h3>
        {elements.map((e, i) => (
          <div key={e} className="meter">
            {e}
            <div>
              <div
                style={{ background: tones[i], width: d.count[i] * 12.5 + "%" }}
              />
            </div>
            {d.count[i]}
          </div>
        ))}
        <p>
          Hành vắng mặt trên bề mặt tứ trụ ·{" "}
          {elements.filter((_, i) => !d.count[i]).join(", ") || "Không có"}
        </p>
        <Note
          system="battu"
          facts={{
            master: bz.dayMaster.element,
            support: String(d.support),
            missing:
              elements.filter((_, i) => !d.count[i]).join(", ") || "không có",
          }}
        />
        <h3>Đại vận Bát Tự</h3>
        <p>{bz.luck.explanation}</p>
        <Pairs
          items={bz.luck.pillars.map((t) => [
            t.fromYear + "–" + t.toYear,
            t.label + " · " + t.tenGod,
          ])}
        />
      </>
    );
  if (id === "menh" || id === "phongthuy")
    return (
      <>
        <h2>
          {nap.naYin} · {nap.label}
        </h2>
        <Pairs
          items={[
            ["Mệnh nạp âm", nap.naYinElement],
            ["Cung Mệnh Tử Vi", z.palaces[z.lifePalace].stemBranch],
            ["Cung Thân", z.palaces[z.bodyPalace].stemBranch],
            ["Cục", z.bureau.name],
            ["Cung phi Bát Trạch", g.trigram.name + " · " + g.element],
            ["Quái số " + g.number, g.groupName],
          ]}
        />
        <p>
          Nạp âm dựa vào năm âm lịch. Cung phi còn xét giới tính, còn vị trí
          cung Mệnh trên lá số phụ thuộc tháng và giờ sinh.
        </p>
        <div className="chips">
          {elements.map((e) => (
            <span key={e}>{relation(nap.naYinElement, e)}</span>
          ))}
        </div>
        {id === "menh" && (
          <Note
            system="menh"
            facts={{
              nap: nap.naYinElement,
              gua: g.element,
              relation: relation(nap.naYinElement, g.element),
            }}
          />
        )}
        <h3>Màu sắc và vật phẩm theo nạp âm</h3>
        <p>
          Bản hành · {colors[idx]}
          <br />
          Hành sinh trợ · {colors[(idx + 4) % 5]}
        </p>
        <h3>Tra hướng nhà · Bát Trạch</h3>
        <label>
          {heading}° · {dir.directionName} · {dir.starName}
          <input
            type="range"
            min="0"
            max="359"
            value={heading}
            onChange={(e) => H(+e.target.value)}
          />
        </label>
        <Note
          system="phongthuy"
          facts={{
            direction: dir.directionName,
            gua: g.trigram.name,
            star: dir.starName,
            kind: dir.favorable ? "thuận" : "cân nhắc",
          }}
        />
        <small>
          Đo theo chiều kim đồng hồ từ hướng Bắc. Tính cung phi theo năm âm
          lịch, đổi năm dịp Tết.
        </small>
        <Pairs
          items={g.directions.map((x) => [
            x.directionName,
            x.starName + " · " + (x.favorable ? "Thuận" : "Cân nhắc"),
          ])}
        />
      </>
    );
  if (id === "nghe")
    return (
      <>
        {["Quan Lộc", "Tài Bạch", "Nô Bộc", "Thiên Di"].map((k) => {
          const a = z.palaces.find((x) => x.name === k)!;
          return (
            <section key={k}>
              <h2>
                {k} · {a.branch}
              </h2>
              <details>
                <summary>Luận {a.name}</summary>
                <Reading rows={palace(d, a.index)} d={d} />
              </details>
            </section>
          );
        })}
        <h3>Gợi ý trao đổi khi hợp tác</h3>
        <p>
          Thử thống nhất quyền quyết định, cách chia việc và thời điểm xem lại
          mục tiêu. Dùng các chủ đề trên để tự đánh giá trải nghiệm thực tế.
        </p>
      </>
    );
  if (id === "so")
    return (
      <>
        <h2>Đường đời {n.lifePath}</h2>
        <Note
          system="so"
          facts={{ life: String(n.lifePath), personal: String(n.personalYear) }}
        />
        {!p.name && <p>Thêm họ tên để xem sứ mệnh, linh hồn và nhân cách.</p>}
        {[
          n.lifePath,
          n.birthday,
          n.attitude,
          n.personalYear,
          n.personalMonth,
          n.personalDay,
          ...(p.name
            ? [n.expression, n.soulUrge, n.personality, n.maturity]
            : []),
        ].map((v, i) => (
          <article className="line" key={i}>
            <strong>
              {
                [
                  "Đường đời",
                  "Ngày sinh",
                  "Thái độ",
                  "Năm cá nhân",
                  "Tháng cá nhân",
                  "Ngày cá nhân",
                  "Sứ mệnh",
                  "Linh hồn",
                  "Nhân cách",
                  "Trưởng thành",
                ][i]
              }{" "}
              · {v}
            </strong>
            <p>{lore(v)}</p>
          </article>
        ))}
      </>
    );
  if (id === "ten") {
    const end = name.trim().split(/\s+/).pop() || "",
      j = names.findIndex((ns) =>
        ns.some((u) => u.toLowerCase() === end.toLowerCase()),
      ),
      ok = /[a-zđ]/i.test(name.normalize("NFD")),
      v = ok ? soSuMenh(name) : 0;
    return (
      <>
        <label>
          Họ và tên dự định <Telex field="tên dự định" />
          <input
            lang="vi"
            key={revision}
            defaultValue={name}
            autoCapitalize="words"
            onChange={(e) => N(e.target.value.normalize("NFC"))}
            maxLength={64}
          />
        </label>
        {!!v && (
          <>
            <h2 data-summary>Sứ mệnh {v}</h2>
            {p.name && (
              <Note
                system="ten"
                facts={{
                  expression: String(n.expression),
                  candidate: String(v),
                }}
              />
            )}
            <p>{lore(v)}</p>
            <p>
              {j >= 0
                ? end +
                  " gợi hành " +
                  elements[j] +
                  ". " +
                  relation(nap.naYinElement, elements[j]) +
                  "."
                : "Tên này chưa có trong nhóm ý nghĩa mẫu."}
            </p>
          </>
        )}
        <h3>Chọn tên theo hành</h3>
        <p>
          Bản mệnh {nap.naYinElement}, hành sinh trợ {elements[(idx + 4) % 5]}.
          Nhóm tên dưới đây dựa trên liên tưởng về nghĩa tiếng Việt.
        </p>
        <div className="chips">
          {elements.map((e, i) => (
            <button key={e} aria-pressed={i === filter} onClick={() => F(i)}>
              {e}
            </button>
          ))}
        </div>
        <div className="chips">
          {names[filter].map((x) => (
            <button
              key={x}
              onClick={() => {
                N([...name.trim().split(/\s+/).slice(0, -1), x].join(" "));
                reset((v) => v + 1);
              }}
            >
              {x}
            </button>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <h2>Bầu trời tại {p.place}</h2>
      <p>
        {vn(p.date)} · {p.time} UTC+7 · Hoàng đạo nhiệt đới
      </p>
      <svg className="sky" viewBox="-160 -160 320 320">
        {zodiac.map((s, i) => (
          <g key={s} transform={"rotate(" + i * 30 + ")"}>
            <path
              stroke="currentColor"
              fill="none"
              d="M0 -52V-150M0 -150A150 150 0 0 1 75 -129.9"
            />
            <text
              fill="currentColor"
              textAnchor="middle"
              fontSize="9"
              transform="rotate(15)"
              y="-130"
            >
              {s}
            </text>
          </g>
        ))}
        {d.astro.map((a, i) => (
          <g key={i} transform={"rotate(" + a.deg + ")"}>
            <circle
              cy={-115 + i * 6}
              r="3"
              fill={i < 3 ? "#eab356" : "#54bbe9"}
            />
            <text fill="currentColor" y={-110 + i * 6} x="5" fontSize="9">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
      <Pairs
        items={d.astro.map((x, i) => [
          i + 1 + ". " + x.name,
          x.sign + " " + x.angle,
        ])}
      />
      <Note
        system="sao"
        facts={{
          rising: d.astro[0].sign,
          sun: d.astro[1].sign,
          moon: d.astro[2].sign,
        }}
      />
      <small>
        Vòng ngoài bắt đầu ở 0° Bạch Dương, kinh độ tăng theo chiều kim đồng hồ.
        Mặt Trời gắn với cách thể hiện bản thân, Mặt Trăng với cảm xúc, cung Mọc
        với cách tiếp xúc thế giới.
      </small>
    </>
  );
}
export function Match({ a, list }: { a: Data; list: Person[] }) {
  const [b, B] = useState<Data>(),
    [pick, P] = useState(-1);
  if (!b)
    return (
      <>
        <h2>Hồ sơ thứ hai</h2>
        {list.length > 0 && (
          <select value={pick} onChange={(e) => P(+e.target.value)}>
            <option value="-1">Nhập mới</option>
            {list.map((x, i) => (
              <option value={i} key={i}>
                {x.name} · {vn(x.date)}
              </option>
            ))}
          </select>
        )}
        <Birth
          key={pick}
          start={list[pick] || initial}
          label="So sánh hai lá số"
          submit={(p) => B(analyze(p))}
        />
      </>
    );
  return (
    <>
      <h2>
        {a.p.name || "Hồ sơ 1"} và {b.p.name || "Hồ sơ 2"}
      </h2>
      <Pairs
        items={compare(a, b).map((x, i) => [
          ["Địa chi", "Nạp âm", "Bát Trạch", "Du niên"][i],
          x,
        ])}
      />
      <p data-summary hidden>
        {compare(a, b).slice(1).join(" · ")}
      </p>
      <Note
        system="hop"
        facts={{
          branch: compare(a, b)[0],
          elements: compare(a, b)[1],
          group: compare(a, b)[2],
        }}
      />
      {[a, b].map((d, i) => (
        <article key={i}>
          <h3>
            {d.p.name || vn(d.p.date)} · {d.nap.naYin}
          </h3>
          {["Phu Thê", "Nô Bộc"].map((k) => (
            <p key={k}>
              {explain(
                d,
                d.z.palaces.findIndex((x) => x.name === k),
              )}
            </p>
          ))}
        </article>
      ))}
      <p>
        Đây là các góc nhìn văn hóa để cùng trao đổi. Sự đồng thuận, cách giao
        tiếp và giá trị chung quan trọng hơn điểm hợp tuổi.
      </p>
      <button onClick={() => B(undefined)}>Đổi hồ sơ thứ hai</button>
    </>
  );
}

export function Oracle({ tarot }: { tarot: boolean }) {
  const [cards, C] = useState<ReturnType<typeof draw>>(),
    [cast, S] = useState<ReturnType<typeof castCoins>>(),
    [num, N] = useState(0),
    [q, Q] = useState("");
  const [topic, setTopic] = useState(""),
    [period, setPeriod] = useState("");
  const detected = /tình|yêu|hôn nhân/i.test(q)
    ? "Tình cảm"
    : /việc|nghề|sự nghiệp/i.test(q)
      ? "Công việc"
      : /tiền|tài chính/i.test(q)
        ? "Tài chính"
        : /học|thi cử/i.test(q)
          ? "Học tập"
          : /gia đình|cha mẹ|anh chị em/i.test(q)
            ? "Gia đình"
            : "Tổng quát";
  const requested = q
    .match(/(?:tuần|tháng|năm) (?:này|sau|tới)/i)?.[0]
    .toLowerCase()
    .replace("tới", "sau");
  const windowLabel =
    period || periods.find((p) => p.toLowerCase() === requested) || periods[0];
  const h = num ? book[num - 1] : cast?.primary;
  return (
    <>
      <label>
        Điều bạn đang suy ngẫm <Telex field="câu hỏi" />
        <input
          lang="vi"
          defaultValue={q}
          onChange={(e) => Q(e.target.value.normalize("NFC"))}
          placeholder="Viết một câu hỏi (tùy chọn)"
          maxLength={300}
        />
      </label>
      {tarot ? (
        <>
          <div className="chips">
            <label>
              Chủ đề
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">Theo câu hỏi · {detected}</option>
                {topics.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Thời gian
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                {["Theo câu hỏi", ...periods].map((x, i) => (
                  <option key={x} value={i ? x : ""}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {cards && (
            <span hidden data-summary>
              {topic || detected} · {windowLabel}
            </span>
          )}
          <div className="cards">
            {roles.map((v, i) => {
              const c = cards?.[i];
              const meta =
                c && waite.cards[deck.findIndex((x) => x.name === c.name)];
              return (
                <article key={v} data-summary={c ? true : undefined}>
                  <div className="back">
                    <span>{c ? ["☾", "✧", "☼"][i] : "✦"}</span>
                    {c?.name}
                  </div>
                  <strong>{v}</strong>
                  {c && (
                    <p>
                      {c.reverse
                        ? "Ngược · " + (meta?.down || "Chưa đủ căn cứ")
                        : "Xuôi · " + meta?.up}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
          <button className="primary" onClick={() => C(draw())}>
            <RefreshCw />
            {cards ? "Trải lại" : "Rút 3 lá trong bộ 78 lá"}
          </button>
          {cards && (
            <Reading rows={spread(cards, topic || detected, windowLabel)} />
          )}
        </>
      ) : (
        <>
          <button
            className="primary"
            onClick={() => {
              N(0);
              S(castCoins(vi));
            }}
          >
            <Dices />
            Gieo sáu hào bằng ba đồng xu
          </button>
          <details key={h?.number} open={!h}>
            <summary>Tra cứu 64 quẻ</summary>
            <div className="hexList">
              {book.map((x) => (
                <button
                  key={x.number}
                  aria-pressed={num === x.number}
                  onClick={(e) => {
                    e.currentTarget.closest("details")!.open = false;
                    N(x.number);
                    S(undefined);
                    requestAnimationFrame(() =>
                      document
                        .querySelector(".context h2")
                        ?.scrollIntoView({ block: "center" }),
                    );
                  }}
                >
                  <b>{x.symbol}</b>
                  {x.number}. {x.name}
                </button>
              ))}
            </div>
          </details>
          {h && (
            <>
              <h2 data-summary>
                {h.symbol} {h.number}. {h.name}
              </h2>
              <p>
                Cung {h.palace.name} · hành {h.palace.element}
              </p>
              <Note
                system="dich"
                facts={{
                  upper: h.upper.name + " (" + h.upper.image + ")",
                  lower: h.lower.name + " (" + h.lower.image + ")",
                  yang: String(h.lines.filter(Boolean).length),
                  yin: String(h.lines.filter((x) => !x).length),
                }}
              />
              <h3>Luận quẻ</h3>
              <p data-summary>{advice[h.number - 1]}.</p>
              {[...h.lines].reverse().map((x, i) => (
                <div className="hex" key={i} data-summary>
                  Hào {6 - i}
                  <b>{x ? "━━━━━━" : "━━　━━"}</b>
                  {x ? "Dương" : "Âm"}{" "}
                  {h.world === 6 - i
                    ? "· Thế"
                    : h.response === 6 - i
                      ? "· Ứng"
                      : ""}{" "}
                  {cast?.moving.includes(6 - i) ? "Động" : ""}
                </div>
              ))}
              <p>
                Hào Thế ở vị trí {h.world}, hào Ứng ở vị trí {h.response}.
              </p>
              <details>
                <summary>Quẻ hỗ, đối và đảo</summary>
                <p>Quẻ hỗ lấy các hào giữa · {book[h.raw.mutual - 1].name}</p>
                <p>Đổi âm dương từng hào · {book[h.raw.opposite - 1].name}</p>
                <p>Đọc ngược thứ tự hào · {book[h.raw.reverse - 1].name}</p>
                <small>Nhật Nguyệt · I Ching 0.4.0</small>
              </details>
              {cast?.changed && cast.moving.length > 0 && (
                <p data-summary>
                  Quẻ biến · {cast.changed.name}.{" "}
                  {advice[cast.changed.number - 1]}.
                </p>
              )}
            </>
          )}
        </>
      )}
      <p>
        Gợi ý tự suy ngẫm theo biểu tượng. Bạn có thể hỏi AI về kết quả vừa xem.
      </p>
    </>
  );
}
