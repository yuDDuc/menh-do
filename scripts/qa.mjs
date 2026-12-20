import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { port: 4192, host: "127.0.0.1", open: false },
});
const url = server.resolvedUrls.local[0];
console.log("Preview", url, (await fetch(url)).status);
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
try {
  const page = await browser.newPage({
      locale: "vi-VN",
      serviceWorkers: "allow",
    }),
    errors = [];
  page.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  page.setDefaultTimeout(5000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "share", { value: undefined }),
  );
  await page.goto(url);
  const click = async (s) =>
    page.getByRole("button", { name: s, exact: true }).first().click();
  mkdirSync("test-results", { recursive: true });
  const shot = async (s) =>
    page.screenshot({ path: "test-results/" + s + ".png" });
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 860 });
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    await shot("home" + width);
  }
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: "networkidle" });
  await page.context().setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".intro");
  console.log("Offline reload passed");
  await page
    .getByPlaceholder("Nhập họ tên")
    .fill("Nguyeexn DDawngj Thij Thuys");
  await click("Đổi Telex cho họ tên");
  assert.equal(
    await page.getByPlaceholder("Nhập họ tên").inputValue(),
    "Nguyễn Đặng Thị Thúy",
  );
  await click("Xem lá số mẫu");
  await page.waitForSelector(".board");
  await shot("chart");
  await click("Lưu");
  for (const name of ["PDF lá số", "Ảnh lá số"]) {
    let [file] = await Promise.all([
      page.waitForEvent("download"),
      click(name),
    ]);
    console.log(file.suggestedFilename());
  }
  for (const id of [
    "battu",
    "menh",
    "phongthuy",
    "nghe",
    "hop",
    "sao",
    "so",
    "ten",
    "han",
    "lich",
    "tarot",
    "dich",
    "ai",
    "hoso",
    "privacy",
    "khampha",
  ]) {
    await page.goto(url + "#" + id);
    await page.waitForTimeout(180);
    if (id === "dich") await click("Gieo sáu hào bằng ba đồng xu");
    if (id === "tarot") await click("Rút 3 lá trong bộ 78 lá");
    if (id === "hop")
      await page
        .locator(".context select")
        .selectOption("0")
        .then(() => click("So sánh hai lá số"));
    let w = await page.evaluate(() => document.body.scrollWidth);
    console.log(id, w, await page.locator("h1").innerText());
    assert(w <= 390);
  }
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
  await server.close();
}
