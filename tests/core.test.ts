import test from "node:test";
import assert from "node:assert/strict";
import {
  analyze,
  valid,
  sample,
  calendar,
  sky,
  compare,
  facts,
  vi,
} from "../src/engine";
import { mcp, cloud } from "../src/worker";
import { deck, advice, draw, explain } from "../src/readings";
import { toSolar, toLunar } from "@nhatnguyet/am-lich";
import { hexagram } from "@nhatnguyet/iching";
import { ask, providers } from "../src/services";
test("Lịch Việt và ngày nhuận", () => {
  for (const date of ["2026-02-17", "2007-02-17", "1985-01-21"]) {
    const a = calendar(date);
    assert.equal(a.l.month, 1);
    assert.equal(a.l.day, 1);
    assert.equal(a.hours.filter((x) => x.auspicious).length, 6);
  }
  assert.equal(
    toSolar({ year: 2023, month: 2, day: 1, leap: true }).date,
    "2023-03-22",
  );
  assert.equal(toLunar("2023-03-22", vi).leap, true);
  assert(!valid({ ...sample, date: "2025-02-29" }));
  assert(!valid({ ...sample, time: "24:00" }));
});
test("12 cung, 14 chính tinh, giờ Tý, Bát Tự, đại hạn qua các mốc năm", () => {
  for (const date of [
    "1901-01-01",
    "1990-09-19",
    "2000-02-29",
    "2023-03-22",
    "2026-02-17",
  ])
    for (const gender of ["male", "female"] as const)
      for (const time of ["00:00", "01:00", "09:15", "22:59", "23:00"]) {
        const d = analyze({ ...sample, date, gender, time }, "2026-12-19");
        assert.equal(d.z.palaces.length, 12);
        assert.equal(
          d.z.palaces.flatMap((x) => x.stars).filter((s) => s.kind === "major")
            .length,
          14,
        );
        assert.equal(d.z.hour.index, Math.floor((parseInt(time) + 1) / 2) % 12);
        assert.equal(
          d.count.reduce((a, b) => a + b),
          8,
        );
        assert.equal(d.luck.months.length, 12);
        for (const p of d.z.palaces)
          assert(!explain(d, p.index).includes("undefined"));
        assert(!facts(d).includes(sample.name));
        assert.equal(d.g.directions.length, 8);
      }
});
test("Canh Ngọ, Khảm và Lộ Bàng Thổ", () => {
  const a = analyze(
    { ...sample, date: "1990-09-19", gender: "male", time: "20:00" },
    "2026-12-19",
  );
  assert.equal(a.nap.naYin, "Lộ Bàng Thổ");
  assert.equal(a.g.trigram.name, "Khảm");
  assert.equal(a.z.lifePalace, 11);
  assert.equal(a.luck.minorLimit.palace, "Nô Bộc");
  assert(compare(a, a)[0].includes("Đồng chi"));
});
test("Mặt Trời xuân phân, hoàng đạo và Tarot", () => {
  assert.equal(sky({ ...sample, date: "2024-03-21" })[1].sign, "Bạch Dương");
  assert.equal(new Set(deck.map((x) => x.name)).size, 78);
  assert.equal(new Set(draw().map((x) => x.name)).size, 3);
  assert.equal(advice.length, 64);
  advice.forEach((_, i) => assert.equal(hexagram(i + 1, vi).number, i + 1));
});
test("MCP liệt kê, tính lá số và xử lý ngày sai", async () => {
  const call = async (method: string, args: object = {}) =>
    (
      await (
        await mcp(
          new Request("https://example.com/mcp", {
            method: "POST",
            body: JSON.stringify({
              method,
              id: 1,
              params: { name: "lap_la_so", arguments: args },
            }),
          }),
        )
      ).json()
    ).result;
  assert((await call("server/discover")).capabilities.tools);
  assert.equal((await call("tools/list")).tools[0].name, "lap_la_so");
  assert.match((await call("tools/call", sample)).content[0].text, /Mệnh/);
  assert((await call("tools/call", {})).isError);
});
test("Hồ sơ riêng, đồng bộ, ghép thiết bị và xóa", async () => {
  const store = new Map<string, string>();
  const b = {
    async put(k: string, v: string) {
      store.set(k, v);
    },
    async get(k: string) {
      return store.has(k) ? { text: async () => store.get(k)! } : null;
    },
    async delete(k: string) {
      store.delete(k);
    },
  };
  const call = (method: string, user: string, path = "/profiles", token = "") =>
    cloud(
      new Request("https://demo" + path, {
        method,
        body: method === "PUT" ? JSON.stringify([sample]) : undefined,
        headers: {
          "x-menh-do": "1",
          "oai-authenticated-user-id": user,
          ...(token
            ? {
                origin: "capacitor://localhost",
                Authorization: "Bearer " + token,
              }
            : {}),
        },
      }),
      b,
      path,
    );
  assert.equal((await call("GET", "")).status, 401);
  assert.equal((await call("PUT", "a")).status, 200);
  assert.deepEqual(await (await call("GET", "b")).json(), []);
  const { code } = await (await call("POST", "a", "/pair")).json();
  assert.deepEqual(await (await call("GET", "", "/profiles", code)).json(), [
    sample,
  ]);
  await call("DELETE", "a");
  assert.deepEqual(await (await call("GET", "a")).json(), []);
});
test("Bốn giao thức AI dùng phản hồi mô phỏng, không gửi dữ liệu thật", async (t) => {
  for (const [i, p] of providers.entries()) {
    const mocked = t.mock.method(
      globalThis,
      "fetch",
      async (url: string, opts: RequestInit) => {
        assert.equal(url, p[1]);
        assert(JSON.parse(opts.body as string).messages.length);
        return Response.json(
          i === 3
            ? { content: [{ type: "text", text: "ok" }] }
            : { choices: [{ message: { content: "ok" } }] },
        );
      },
    );
    assert.equal(
      await ask(i, "demo", p[2], [{ role: "user", content: "test" }]),
      "ok",
    );
    mocked.mock.restore();
  }
});

import { chart, weight } from "../src/chart";
import { decodeTelex } from "../src/Telex";
test("Vietnamese input and traditional chart", () => {
  assert.equal(
    decodeTelex("Nguyeexn DDawngj Thij Thuys"),
    "Nguyễn Đặng Thị Thúy",
  );
  const d = analyze(
    {
      ...sample,
      date: "1983-07-19",
      time: "12:00",
      gender: "male",
      name: "<Tên & họ>",
    },
    "2022-07-01",
  );
  assert.equal(d.luck.months[0].branch, "Tỵ");
  assert(chart(d).includes("L. Thiên Việt"));
  assert.equal(weight(d), "4 lượng 9 chỉ");
  assert.equal(d.z.lifePalace, 1);
  assert.equal(d.z.bodyPalace, 1);
  const svg = chart(d, 1, true);
  assert.equal(svg.match(/data-cell=/g)?.length, 12);
  for (const label of [
    "&lt;Tên &amp; họ&gt;",
    "Lai nhân cung",
    "L. Hóa Lộc",
    "CỰ MÔN (H)",
    "Nhâm Dần",
    "Kim Tứ Cục",
  ])
    assert.ok(svg.includes(label), label);
});
