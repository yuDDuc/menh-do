import { analyze, facts, initial, valid, type Person } from "./engine";
import { oracleTools, readOracle } from "./oracles";
import { contextFor } from "./context";
import { focus } from "./readings";
type Bucket = {
  get: (key: string) => Promise<{ text(): Promise<string> } | null>;
  put: (key: string, value: string) => Promise<unknown>;
  delete: (key: string) => Promise<void>;
};
const userHeader = "oai-authenticated-user-id";
export async function cloud(req: Request, b: Bucket, path: string) {
  const origin = req.headers.get("origin") || "",
    self = new URL(req.url).origin,
    native = ["capacitor://localhost", "https://localhost"].includes(origin);
  const headers: Record<string, string> = {
    "Cache-Control": "private, no-store",
    Vary: "Origin",
  };
  if (native)
    Object.assign(headers, {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "Authorization,X-Menh-Do,Content-Type",
      "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
    });
  const json = (x: unknown, status = 200) =>
    Response.json(x, { headers, status });
  if (origin && origin !== self && !native) return json({}, 403);
  if (req.method === "OPTIONS")
    return new Response(null, { headers, status: 204 });
  if (req.headers.get("x-menh-do") !== "1") return json({}, 403);
  let user = native ? null : req.headers.get(userHeader);
  if (native) {
    const token = req.headers
      .get("Authorization")
      ?.match(/^Bearer ([0-9a-f]{32})$/)?.[1];
    if (token) {
      const record = await b.get("codes/" + token);
      if (record) {
        const session = JSON.parse(await record.text());
        if (session.expires > Date.now()) user = session.user;
        else await b.delete("codes/" + token);
      }
    }
  }
  if (!user) return json({}, 401);
  const key = "profiles/" + encodeURIComponent(user) + ".json";
  if (path === "/pair") {
    if (native || req.method !== "POST") return json({}, 403);
    const code = crypto.randomUUID().replaceAll("-", "");
    await b.put(
      "codes/" + code,
      JSON.stringify({ user, expires: Date.now() + 600000 }),
    );
    return json({ code });
  }
  if (req.method === "GET") {
    const data = await b.get(key);
    return json(data ? JSON.parse(await data.text()) : []);
  }
  if (req.method === "DELETE") {
    await b.delete(key);
    return json({ ok: true });
  }
  if (req.method === "PUT") {
    const content = await req.text();
    if (content.length > 60000) return json({}, 413);
    const list = JSON.parse(content);
    if (!Array.isArray(list) || list.length > 80 || !list.every(valid))
      return json({}, 400);
    const clean = list.map((p) =>
      Object.fromEntries(Object.keys(initial).map((k) => [k, p[k]])),
    );
    await b.put(key, JSON.stringify(clean));
    return json({ ok: true });
  }
  return json({}, 405);
}
export async function mcp(req: Request) {
  const { id, method, params } = (await req.json()) as {
    id: string | number;
    method: string;
    params?: { name: string; arguments: Person & { palace?: string } };
  };
  const answer = (result: unknown) =>
    Response.json({ jsonrpc: "2.0", id, result });
  const caps = { tools: {} };
  if (method === "server/discover")
    return answer({ supportedVersions: ["2026-07-28"], capabilities: caps });
  if (method === "initialize")
    return answer({
      protocolVersion: "2025-06-18",
      capabilities: caps,
      serverInfo: { name: "menh-do", version: "1.4.0" },
    });
  if (method === "notifications/initialized")
    return new Response(null, { status: 202 });
  if (method === "tools/list")
    return answer({
      tools: [
        {
          name: "lap_la_so",
          description:
            "Tính 12 cung Tử Vi, phân tích cung đã chọn, cung phi và chiêm tinh từ ngày dương lịch, giờ Việt Nam UTC+7. Tọa độ mặc định là Hà Nội. Dùng làm dữ liệu tham khảo văn hóa, không lưu hồ sơ.",
          annotations: { readOnlyHint: true, openWorldHint: false },
          inputSchema: {
            type: "object",
            additionalProperties: false,
            properties: {
              date: { type: "string", description: "YYYY-MM-DD" },
              time: { type: "string", description: "HH:mm" },
              gender: { type: "string", enum: ["male", "female"] },
              lat: { type: "number" },
              lon: { type: "number" },
              palace: { type: "string", enum: Object.keys(focus) },
            },
            required: ["date", "time", "gender"],
          },
        },
        ...oracleTools,
      ],
    });
  if (
    method === "tools/call" &&
    params &&
    oracleTools.some((t) => t.name === params.name)
  ) {
    try {
      return answer({
        content: [
          { type: "text", text: readOracle(params.name, params.arguments) },
        ],
      });
    } catch {
      return answer({
        isError: true,
        content: [
          {
            type: "text",
            text:
              params.name === "tra_que"
                ? "Kiểm tra số quẻ và các hào động."
                : "Cần ba lá khác nhau, đúng tên, chiều và thứ tự.",
          },
        ],
      });
    }
  }
  if (method === "tools/call" && params?.name === "lap_la_so") {
    try {
      const p = { ...initial, ...params.arguments, name: "" };
      if (!params.arguments.gender) throw Error();
      const data = analyze(p);
      const index = params.arguments.palace
        ? data.z.palaces.findIndex((c) => c.name === params.arguments.palace)
        : data.z.lifePalace;
      if (index < 0) throw Error();
      return answer({
        content: [{ type: "text", text: contextFor(data, "tuvi", index) }],
      });
    } catch {
      return answer({
        isError: true,
        content: [
          {
            type: "text",
            text: "Kiểm tra giới tính, ngày dương lịch từ 1901 đến nay và giờ Việt Nam.",
          },
        ],
      });
    }
  }
  return Response.json({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: "Method not found" },
  });
}
export default {
  async fetch(req: Request, env: { BUCKET: Bucket }) {
    const path = new URL(req.url).pathname;
    try {
      if (path === "/mcp" && req.method === "POST") return await mcp(req);
      if (path === "/profiles" || path === "/pair")
        return await cloud(req, env.BUCKET, path);
      return serve(path);
    } catch {
      return Response.json({ error: "Yêu cầu không hợp lệ" }, { status: 400 });
    }
  },
};
declare function serve(path: string): Response;
