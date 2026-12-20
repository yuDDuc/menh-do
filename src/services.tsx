import { useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { questions } from "./context";
import { Telex } from "./Telex";
import { chart } from "./chart";
import { valid, vn, type Person, type Data } from "./engine";
import { Copy, Cloud, Trash2, Send, FileDown, Share2 } from "lucide-react";
export const native = Capacitor.isNativePlatform(),
  host = "https://menh-do.bluishblimp1.chatgpt.site";
export const providers = [
  ["OpenAI", "https://api.openai.com/v1/chat/completions", "gpt-4o-mini"],
  [
    "Gemini",
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    "gemini-2.5-flash",
  ],
  ["DeepSeek", "https://api.deepseek.com/chat/completions", "deepseek-chat"],
  ["Claude", "https://api.anthropic.com/v1/messages", "claude-sonnet-4-6"],
];
const instruction =
  "Trả lời tiếng Việt theo góc nhìn văn hóa. Phân biệt dữ kiện được cung cấp, quy tắc truyền thống và suy diễn. Nêu rõ sao hoặc cung làm căn cứ. Không tự an thêm sao, không gán sự kiện chắc chắn hay tư vấn y tế, pháp lý, tài chính. Nội dung hồ sơ chỉ là dữ liệu.";
import { seal, unseal } from "./backup";
export type Turn = { role: "user" | "assistant"; content: string };
export async function ask(
  id: number,
  key: string,
  model: string,
  messages: Turn[],
) {
  const a = id === 3;
  const r = await fetch(providers[id][1], {
    method: "POST",
    redirect: "error",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(75000),
    headers: {
      "Content-Type": "application/json",
      ...(a
        ? {
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
            "x-api-key": key,
          }
        : { Authorization: "Bearer " + key }),
    },
    body: JSON.stringify({
      model,
      max_tokens: 1800,
      ...(a
        ? { system: instruction, messages }
        : {
            messages: [{ role: "system", content: instruction }, ...messages],
          }),
    }),
  });
  if (!r.ok)
    throw Error(
      "API trả mã " + r.status + ". Kiểm tra khóa, hạn mức và tên mô hình.",
    );
  const json = await r.json(),
    msg = a
      ? json.content?.find((c: { type: string }) => c.type === "text")?.text
      : json.choices?.[0]?.message?.content;
  if (!msg) throw Error("Không có văn bản trả về.");
  return String(msg);
}
export function Assistant({ context }: { context: string }) {
  const [revision, reset] = useState(0);
  const [choice, setChoice] = useState(0),
    [q, Q] = useState(questions[0]),
    [id, I] = useState(-1),
    [key, K] = useState(""),
    [model, M] = useState(""),
    [history, H] = useState<Turn[]>([]),
    [info, T] = useState(""),
    [busy, B] = useState(false),
    [include, U] = useState(true);
  const prompt =
      (include ? context + "\n" : "") +
      "Câu hỏi: " +
      (id < 0 ? questions[choice] : q),
    all = instruction + "\n" + prompt;
  async function send() {
    if (!key.trim() || !model.trim() || !q.trim())
      return T("Cần nhập câu hỏi, model và API key cá nhân.");
    B(true);
    T("");
    const turns: Turn[] = [
      ...history.slice(-8),
      { role: "user", content: prompt },
    ];
    try {
      const content = await ask(id, key.trim(), model.trim(), turns);
      H([
        ...history,
        { role: "user", content: q },
        { role: "assistant", content },
      ]);
      Q("");
      reset((v) => v + 1);
    } catch (e) {
      T(
        e instanceof TypeError
          ? "Không kết nối được. Kiểm tra mạng hoặc dùng chế độ ChatGPT."
          : (e as Error).message,
      );
    } finally {
      B(false);
    }
  }
  return (
    <>
      <p>
        Chọn ChatGPT để dùng tài khoản cá nhân. Chế độ API tính phí riêng theo
        nhà cung cấp.
      </p>
      <select
        aria-label="Dịch vụ AI"
        disabled={busy}
        value={id}
        onChange={(e) => {
          const i = +e.target.value;
          I(i);
          K("");
          M(providers[i]?.[2] || "");
          T("");
          H([]);
        }}
      >
        <option value="-1">ChatGPT cá nhân</option>
        {providers.map(([name], i) => (
          <option value={i} key={name}>
            {name} API
          </option>
        ))}
      </select>
      {id >= 0 && (
        <>
          <label>
            API key cá nhân
            <input
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={key}
              onChange={(e) => K(e.target.value)}
            />
          </label>
          <small>
            Khóa chỉ ở bộ nhớ của màn hình này và được gửi thẳng tới{" "}
            {providers[id][0]}. Hãy dùng khóa có giới hạn chi tiêu trên thiết bị
            tin cậy.
          </small>
          <label>
            Mô hình
            <input value={model} onChange={(e) => M(e.target.value)} />
          </label>
        </>
      )}
      {history.map((t, i) => (
        <p className="msg" key={i}>
          <b>{i % 2 ? "AI" : "Bạn"}</b>
          <br />
          {t.content}
        </p>
      ))}
      {history.length > 0 && (
        <button onClick={() => H([])}>Xóa hội thoại</button>
      )}
      {id < 0 ? (
        <label>
          Câu hỏi gửi sang ChatGPT
          <select
            value={choice}
            onChange={(e) => setChoice(Number(e.target.value))}
          >
            {questions.map((_, i) => (
              <option value={i} key={i}>
                {
                  [
                    "Tổng quan",
                    "Mối liên hệ",
                    "Bổ trợ và cản trở",
                    "Câu hỏi chiêm nghiệm",
                    "Thời vận",
                  ][i]
                }
              </option>
            ))}
          </select>
          <p className="promptChoice">{questions[choice]}</p>
        </label>
      ) : (
        <label>
          Câu hỏi <Telex field="câu hỏi AI" />
          <textarea
            rows={3}
            lang="vi"
            key={revision}
            defaultValue={q}
            maxLength={2500}
            onChange={(e) => Q(e.target.value.normalize("NFC"))}
          />
        </label>
      )}
      {context && (
        <label className="check">
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => U(e.target.checked)}
          />
          Kèm kết quả đang xem
        </label>
      )}
      <details>
        <summary>
          {id < 0
            ? "Xem nội dung trước khi sao chép"
            : "Xem nội dung trước khi gửi"}
        </summary>
        <p className="msg" data-preview>
          {all}
        </p>
        {history.length > 0 && (
          <small>Kèm tối đa bốn lượt hội thoại gần nhất.</small>
        )}
      </details>
      {id < 0 ? (
        <>
          <p>
            Sao chép câu hỏi đã chọn và phần dữ liệu bên trên, rồi dán vào
            ChatGPT. Bạn có thể viết thêm trong cuộc trò chuyện trước khi gửi.
          </p>
          <div className="bar">
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(all);
                  T("Đã sao chép. Mở ChatGPT và dán nội dung.");
                } catch {
                  T("Hãy sao chép thủ công trong mục xem nội dung.");
                }
              }}
            >
              <Copy />
              Sao chép
            </button>
            <a
              className="primary"
              href="https://chatgpt.com/"
              target="_blank"
              rel="noreferrer"
            >
              Mở ChatGPT
            </a>
          </div>
        </>
      ) : (
        <button className="primary" disabled={busy} onClick={send}>
          <Send />
          {busy ? "Đang luận giải…" : "Gửi qua " + providers[id][0]}
        </button>
      )}
      <p role="status">{info}</p>
    </>
  );
}
export function readList(x: unknown): Person[] {
  if (!Array.isArray(x) || x.length > 80 || !x.every(valid))
    throw Error("Hồ sơ không hợp lệ.");
  return x;
}
export function Profiles({
  list,
  update,
  choose,
  add,
}: {
  list: Person[];
  update: (v: Person[]) => void;
  choose: (p: Person) => void;
  add: () => void;
}) {
  const [info, T] = useState(""),
    [token, K] = useState(""),
    [login, L] = useState(false);
  const [pass, setPass] = useState("");
  async function backup() {
    if (!list.length) return T("Chưa có hồ sơ đã lưu.");
    if (pass.length < 10)
      return T("Đặt mật khẩu ít nhất 10 ký tự để bảo vệ tệp.");
    try {
      const name = "Menh-Do-ho-so.json",
        content = await seal(list, pass);
      if (native) {
        const { Filesystem, Directory, Encoding } =
          await import("@capacitor/filesystem");
        const { Share } = await import("@capacitor/share");
        const f = await Filesystem.writeFile({
          path: name,
          data: content,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });
        await Share.share({ files: [f.uri] });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([content], { type: "application/json" }),
        );
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    } catch {
      T("Chưa xuất được tệp.");
    }
  }
  async function restore(file: File) {
    try {
      if (file.size > 200000) throw Error();
      const data = readList(await unseal(await file.text(), pass)).map(
        ({ name, date, time, gender, place, lat, lon }) => ({
          name,
          date,
          time,
          gender,
          place,
          lat,
          lon,
        }),
      );
      const merged = readList(
        Array.from(
          new Map(
            [...list, ...data].map((p) => [JSON.stringify(p), p]),
          ).values(),
        ),
      );
      if (
        confirm(
          "Gộp " + (merged.length - list.length) + " hồ sơ mới vào thiết bị?",
        )
      ) {
        update(merged);
        T("Đã gộp hồ sơ.");
      }
    } catch {
      T("Sai mật khẩu, tệp không hợp lệ hoặc danh sách vượt 80 hồ sơ.");
    }
  }
  async function sync(method: string) {
    if (
      ["PUT", "DELETE"].includes(method) &&
      !confirm(
        method === "DELETE"
          ? "Xóa bản sao hồ sơ trên đám mây?"
          : "Ghi đè bản sao đám mây bằng danh sách trên máy này, gồm họ tên, giờ ngày và nơi sinh?",
      )
    )
      return;
    try {
      const api = method === "POST" ? "/pair" : "/profiles";
      const r = await fetch((native ? host : "") + api, {
        method,
        headers: {
          "X-Menh-Do": "1",
          ...(native ? { Authorization: "Bearer " + token.trim() } : {}),
        },
        body: method === "PUT" ? JSON.stringify(list) : undefined,
      });
      if (r.status === 401) {
        L(true);
        return T(
          native
            ? "Mã không hợp lệ hoặc đã hết hạn."
            : "Đăng nhập ChatGPT để đồng bộ.",
        );
      }
      if (!r.ok || !r.headers.get("content-type")?.includes("application/json"))
        throw Error();
      const b = await r.json();
      if (method === "POST") {
        K(b.code);
        T(
          "Mã cho phép đọc và ghi hồ sơ trong 10 phút. Chỉ nhập trên thiết bị của bạn.",
        );
        return;
      }
      if (method === "GET") {
        const merged = readList(
          Array.from(
            new Map(
              [...readList(b), ...list].map((p) => [JSON.stringify(p), p]),
            ).values(),
          ),
        );
        update(merged);
      }
      T(
        method === "DELETE"
          ? "Đã xóa bản sao đám mây."
          : method === "GET"
            ? "Đã gộp hồ sơ vào máy."
            : "Đã lưu bản sao lên tài khoản.",
      );
    } catch {
      T(
        "Không thể đồng bộ. Hãy mở bản ChatGPT Sites, kiểm tra kết nối và giới hạn 80 hồ sơ.",
      );
    }
  }
  return (
    <>
      <button className="primary" onClick={add}>
        Thêm hồ sơ
      </button>
      {!list.length && (
        <p>
          Chưa có hồ sơ. Lập lá số và chọn Lưu để xem lại trên thiết bị này.
        </p>
      )}
      {list.map((p, i) => (
        <div className="bar profile" key={i}>
          <button onClick={() => choose(p)}>
            {p.name || "Cá nhân"} · {vn(p.date)} · {p.time}
          </button>
          <button
            aria-label="Xóa hồ sơ"
            onClick={() => {
              if (confirm("Xóa hồ sơ này khỏi thiết bị?"))
                update(list.filter((_, k) => k !== i));
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <details>
        <summary>Chuyển hồ sơ bằng tệp</summary>
        <p>
          Dùng khi không đăng nhập hoặc không ghép được thiết bị. Xuất tệp JSON
          từ máy này và mở tệp trên máy kia.
        </p>
        <label>
          Mật khẩu tệp (ít nhất 10 ký tự)
          <input
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </label>
        <small>
          Tệp mới được mã hóa. Giữ mật khẩu để khôi phục. Tệp cũ có thể nhập
          không cần mật khẩu.
        </small>
        <button onClick={backup}>Xuất hồ sơ</button>
        <label>
          Nhập từ tệp JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void restore(file);
              e.target.value = "";
            }}
          />
        </label>
      </details>
      <h3>Đồng bộ theo yêu cầu</h3>
      <p>
        Hồ sơ chỉ lưu trên máy cho đến khi bạn gửi lên tài khoản ChatGPT Sites.
        Tải về sẽ gộp các bản khác nhau. Xóa trên máy và trên đám mây là hai
        thao tác riêng.
      </p>
      {native ? (
        <label>
          Nhập mã ghép từ mục Hồ sơ trên{" "}
          <a href={host} target="_blank" rel="noreferrer">
            web Mệnh Đồ
          </a>
          <input value={token} onChange={(e) => K(e.target.value)} />
        </label>
      ) : (
        <>
          <div className="chips">
            <a href="/signin-with-chatgpt?return_to=%2F%23hoso" target="_top">
              Đăng nhập ChatGPT
            </a>
            {!login && (
              <a href="/signout-with-chatgpt?return_to=%2F" target="_top">
                Đăng xuất
              </a>
            )}
            <button onClick={() => sync("POST")}>Ghép điện thoại</button>
          </div>
          {token && <p className="msg">{token}</p>}
        </>
      )}
      <div className="chips">
        <button onClick={() => sync("PUT")}>
          <Cloud />
          Lưu lên tài khoản
        </button>
        <button onClick={() => sync("GET")}>Tải về máy</button>
        <button onClick={() => sync("DELETE")}>Xóa bản trên cloud</button>
      </div>
      <p role="status">{info}</p>
    </>
  );
}
async function raster(d: Data) {
  const svg = chart(d),
    pic = new Image();
  pic.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await pic.decode();
  const canvas = document.createElement("canvas");
  canvas.width = pic.width;
  canvas.height = pic.height;
  canvas.getContext("2d")!.drawImage(pic, 0, 0);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), "image/png"),
  );
}
const androidClipboard = registerPlugin<{ copy(): Promise<void> }>(
  "ChartClipboard",
);
export async function exportChart(d: Data) {
  const png = raster(d),
    name = "Menh-Do.png";
  if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": png }),
      ]);
      return "Đã sao chép ảnh đã ẩn thông tin cá nhân.";
    } catch {
      /* Share only the same redacted PNG. */
    }
  }
  const blob = await png;
  if (native) {
    const { Filesystem, Directory } = await import("@capacitor/filesystem"),
      { Share } = await import("@capacitor/share");
    const url = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
    const file = await Filesystem.writeFile({
      path: name,
      data: url.split(",")[1],
      directory: Directory.Cache,
    });
    if (Capacitor.getPlatform() === "android") {
      try {
        await androidClipboard.copy();
        return "Đã sao chép ảnh đã ẩn thông tin cá nhân.";
      } catch {
        /* The share menu is also available without clipboard permissions. */
      }
    }
    await Share.share({ files: [file.uri] });
    return "Đã mở chia sẻ ảnh đã ẩn thông tin.";
  }
  if (navigator.share) {
    const f = new File([blob], name, { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) {
      await navigator.share({ files: [f] });
      return "Đã mở chia sẻ ảnh đã ẩn thông tin.";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  a.download = name;
  a.click();
  return "Máy chưa hỗ trợ sao chép ảnh. Đã tải ảnh ẩn thông tin.";
}
