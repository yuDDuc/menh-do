import { Telex } from "./Telex";
import { useState } from "react";
import { BirthPicker } from "./BirthPicker";
import {
  MapPin,
  Sparkles,
  UserRound,
  Mars,
  Venus,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { locations, valid, type Person } from "./engine";
export function Wheel({ mini = false }: { mini?: boolean }) {
  const id = mini ? "emblem" : "gold";
  const group = (n: number, content: (i: number) => React.ReactNode) =>
    Array.from({ length: n }, (_, i) => (
      <g key={i} transform={"rotate(" + (360 * i) / n + ")"}>
        {content(i)}
      </g>
    ));
  return (
    <svg
      className={mini ? "emblem" : "wheel"}
      viewBox="-205 -205 410 410"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="80%" y2="100%">
          <stop stopColor="#e9a655" />
          <stop offset=".35" stopColor="#fff5c6" />
          <stop offset=".8" stopColor="#ffc672" />
          <stop offset="1" stopColor="#fff1b2" />
        </linearGradient>
      </defs>
      <g stroke={"url(#" + id + ")"} strokeWidth={mini ? 9 : 1}>
        {(mini ? [157] : [42, 76, 83, 115, 125, 151, 156, 177, 182, 194]).map(
          (r) => (
            <circle key={r} r={r} opacity=".83" />
          ),
        )}
        {!mini && (
          <>
            {group(120, (i) => (
              <path
                stroke="#ffdf9f"
                strokeOpacity=".78"
                d={"M0 -156v-" + (i % 5 === 0 ? 20 : i % 2 ? 6 : 11)}
              />
            ))}
            {group(12, (i) => (
              <>
                <path
                  stroke="#ffe9b0"
                  strokeOpacity=".64"
                  d="M0 -84V-151 M0 -182V-194"
                />
                <g transform="rotate(15)">
                  <text
                    fontSize="14"
                    textAnchor="middle"
                    fill="#ffe4a4"
                    stroke="none"
                    y="-133"
                    fontFamily="Lora"
                  >
                    {
                      "Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(
                        " ",
                      )[i]
                    }
                  </text>
                  <path d="M-13 -97Q0 -126 13 -97Q0 -81 -13 -97Z M0 -91L0 -111" />
                  <circle r="2" cy="-118" fill="#ffdf96" />
                </g>
              </>
            ))}
            {group(8, (i) => (
              <>
                <path d="M0 -83L58 58L-83 0L58 -58Z" opacity=".47" />
                <circle cy="-83" r="3" fill="#ffe1a5" />
              </>
            ))}
          </>
        )}
        {group(4, () => (
          <path
            fill={"url(#" + id + ")"}
            d={
              mini
                ? "M0 -200L28 -38L0 -5L-28 -38Z"
                : "M0 -204L6 -185L0 -169L-6 -185Z"
            }
          />
        ))}
        <g transform={mini ? "scale(3.1)" : "scale(1)"} strokeWidth="1">
          <path
            fill={"url(#" + id + ")"}
            d="M-4 -31A32 32 0 1 0 28 16A32 32 0 0 1 -4 -31Z"
          />
          <path
            d="M12 -25Q13 -12 25 -10Q13 -9 12 5Q10 -9 0 -10Q11 -12 12 -25Z"
            fill="#fff1bc"
          />
        </g>
      </g>
    </svg>
  );
}
export function Birth({
  start,
  submit,
  label = "Lập lá số",
  extra,
}: {
  start: Person;
  submit: (p: Person) => void;
  label?: string;
  extra?: React.ReactNode;
}) {
  const [p, set] = useState(start),
    [err, E] = useState(""),
    [more, M] = useState(false);
  const patch = (a: Partial<Person>) => {
    set({ ...p, ...a });
    E("");
  };
  return (
    <form
      className="birth"
      onSubmit={(e) => {
        e.preventDefault();
        try {
          const result = {
            ...p,

            name: String(new FormData(e.currentTarget).get("birthName") || "")
              .normalize("NFC")
              .trim(),
          };
          if (!valid(result)) throw Error();
          submit(result);
        } catch {
          E(
            "Kiểm tra ngày, giờ, tọa độ, tháng nhuận và họ tên tiếng Việt (có thể bỏ trống). Ngày sinh từ 1901 đến hôm nay.",
          );
        }
      }}
    >
      <div className="row">
        <label>
          Họ và tên <Telex field="họ tên" />
          <span className="field">
            <UserRound />
            <input
              placeholder="Nhập họ tên"
              name="birthName"
              lang="vi"
              inputMode="text"
              autoComplete="name"
              autoCapitalize="words"
              defaultValue={start.name}
              maxLength={64}
            />
          </span>
        </label>
        <fieldset>
          <legend>Giới tính</legend>
          <div className="switch">
            {(["male", "female"] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={p.gender === g}
                onClick={() => patch({ gender: g })}
              >
                {g === "male" ? (
                  <>
                    <Mars />
                    Nam
                  </>
                ) : (
                  <>
                    <Venus />
                    Nữ
                  </>
                )}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <BirthPicker start={start} patch={patch} />
      <div className="opts">
        <button type="button" onClick={() => M(!more)}>
          <MapPin />
          {p.place}
          {more ? <ChevronUp /> : <ChevronDown />}
        </button>
      </div>
      {more && (
        <section>
          <label>
            Nơi sinh · UTC+7
            <select
              value={p.place}
              onChange={(e) => {
                const place = e.target.value,
                  [lat, lon] = locations[place] || [p.lat, p.lon];
                patch({ place, lat, lon });
              }}
            >
              {[...Object.keys(locations), "Tọa độ khác"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {p.place === "Tọa độ khác" && (
            <div className="row">
              {(["lat", "lon"] as const).map((k) => (
                <label key={k}>
                  {k === "lat" ? "Vĩ độ" : "Kinh độ"}
                  <input
                    type="number"
                    step="any"
                    required
                    value={p[k]}
                    onChange={(e) => patch({ [k]: e.target.valueAsNumber })}
                  />
                </label>
              ))}
            </div>
          )}
          <small>
            Tọa độ dùng để tính cung Mọc. Giờ sinh theo giờ Việt Nam hiện hành,
            chưa hiệu chỉnh múi giờ lịch sử.
          </small>
        </section>
      )}
      {err && <p role="alert">{err}</p>}
      <button className="primary">
        <Sparkles />
        {label}
      </button>
      {extra}
    </form>
  );
}
