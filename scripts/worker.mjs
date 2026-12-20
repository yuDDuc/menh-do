import { build } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  readdirSync,
  copyFileSync,
  existsSync,
} from "node:fs";
import { extname, join } from "node:path";
import { createHash } from "node:crypto";
const client = "dist/client";
const files = () =>
  readdirSync(client, { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile())
    .map((x) =>
      join(x.parentPath, x.name).replaceAll("\\", "/").slice(client.length),
    )
    .filter((f) => f != "/sw.js");
let credits =
  read("LICENSE", "utf8") +
  "\n\nTính lịch, Tử Vi, Bát Tự, Bát Trạch, Kinh Dịch và thần số học dùng Nhật Nguyệt 0.4.0. Dữ liệu và phân đoạn cổ văn © Nhật Nguyệt, https://nhatnguyet.org · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Mệnh Đồ chọn và trình bày lại kết quả bằng tiếng Việt. Không kèm bộ readings hay knowledge.\nMinh họa nền tạo với OpenAI cho Mệnh Đồ.\n";
for (const [path, meta] of Object.entries(
  JSON.parse(read("package-lock.json")).packages,
)) {
  if (!path || meta.dev || !existsSync(path)) continue;
  let license = readdirSync(path).find((f) =>
    /^(LICEN[CS]E|OFL|COPYING)(\..*)?$/i.test(f),
  );
  credits +=
    "\n" +
    path +
    " " +
    meta.version +
    " · " +
    meta.license +
    "\n" +
    (license ? read(join(path, license), "utf8") : "");
}
write(client + "/notices.txt", credits);
const hash = createHash("sha256").update(read("scripts/sw.js"));
for (const f of files()) hash.update(read(client + f));
write(
  client + "/sw.js",
  read("scripts/sw.js", "utf8")
    .replace("CACHE_KEY", "menh-do-" + hash.digest("hex").slice(0, 12))
    .replace("FILE_LIST", JSON.stringify([...files(), "/"])),
);
mkdirSync("dist/server", { recursive: true });
mkdirSync("dist/.openai", { recursive: true });
if (existsSync(".openai/hosting.json"))
  copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
};
const data = Object.fromEntries(
  [...files(), "/sw.js"].map((f) => [
    f,
    [
      mime[extname(f)] || "application/octet-stream",
      read(client + f).toString("base64"),
    ],
  ]),
);
const assets = "const assets=" + JSON.stringify(data) + ";";
function serve(path) {
  const key = path === "/" ? "/index.html" : path;
  if (!Object.hasOwn(assets, key))
    return new Response("Not found", { status: 404 });
  const [type, b64] = assets[key];
  return new Response(
    Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)),
    {
      headers: {
        "Content-Type": type,
        "Cache-Control": key.startsWith("/assets/")
          ? "public,max-age=31536000,immutable"
          : "no-cache",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
}
await build({
  entryPoints: ["src/worker.ts"],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  outfile: "dist/server/index.js",
  minify: true,
  footer: { js: assets + serve.toString() },
});
