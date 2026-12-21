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
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await click("Copy hình ảnh");
  await page.getByText("Đã sao chép ảnh đã ẩn thông tin cá nhân.").waitFor();
  assert(
    await page.evaluate(async () =>
      (await navigator.clipboard.read())[0].types.includes("image/png"),
    ),
  );
  await page.locator(".board [data-cell]").first().click();
  const palaceName = (
    await page.locator(".board [aria-pressed=true]").getAttribute("aria-label")
  ).split(" · ")[0];
  await page
    .locator("main .chips")
    .getByRole("button", { name: "Hỏi AI", exact: true })
    .first()
    .click();
  const drawer = page.getByRole("dialog");
  await drawer.getByLabel(/Câu hỏi gửi sang/).selectOption("2");
  await drawer.locator("summary").click();
  const safe = await drawer.locator("[data-preview]").textContent();
  assert(safe.includes("Đang đọc cung " + palaceName));
  assert(safe.includes("bổ trợ hoặc cản trở"));
  assert(!/Minh An|1995|09:30|Âm Nữ|tuổi mụ/.test(safe));
  await click("Sao chép");
  await drawer.getByText("Đã sao chép. Mở ChatGPT và dán nội dung.").waitFor();
  assert.equal(
    (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
      "\r\n",
      "\n",
    ),
    safe,
  );
  await drawer.getByRole("checkbox").uncheck();
  assert(
    !(await drawer.locator("[data-preview]").textContent()).includes(
      "Đang đọc cung",
    ),
  );
  await click("Đóng");
  console.log("Clipboard and context match");
  const calls = [];
  const observe = (req) => {
    if (["fetch", "xhr"].includes(req.resourceType())) calls.push(req.url());
  };
  page.on("request", observe);
  const reading = page.getByRole("region", {
    name: "Luận giải cung đang chọn",
  });
  async function selectInPlace(cell, key) {
    await cell.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const before = await page.evaluate(() => scrollY);
    if (key) await cell.press(key);
    else await cell.click();
    const after = await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(scrollY)),
          ),
        ),
    );
    assert.equal(after, before, "Chọn cung phải giữ vị trí cuộn");
    assert.equal(await cell.getAttribute("aria-pressed"), "true");
  }
  const seenNames = new Set();
  for (let i = 0; i < 12; i++) {
    const cell = page.locator('.board [data-cell="' + i + '"]');
    const title = (await cell.getAttribute("aria-label")).split(" · ")[0];
    await selectInPlace(cell);
    await page.waitForFunction(
      (t) => document.querySelector(".reading>h2")?.textContent.startsWith(t),
      title,
    );
    assert.equal(await cell.getAttribute("aria-pressed"), "true");
    const article = reading.locator("article");
    assert.equal(
      await page.locator(".cellRead").getAttribute("aria-label"),
      "Cung đang xem · " + title,
    );
    assert.ok(
      (await page.locator(".cellRead > svg").textContent()).includes(
        title.toUpperCase(),
      ),
    );
    assert.equal(await page.locator(".followInfo").isVisible(), false);
    assert.equal(
      await article.locator(":scope > details > summary > h3").count(),
      10,
    );
    assert.match(await article.innerText(), /Lời khuyên/);
    assert.equal(await article.locator("h4").first().textContent(), title);
    const stars = article
      .locator(":scope > details")
      .nth(1)
      .locator(".starReader");
    assert.equal(await stars.locator("button[aria-pressed=true]").count(), 0);
    const firstStar = stars.locator("button").first();
    const starName = (await firstStar.innerText()).split(" · ")[0];
    await firstStar.click();
    assert.ok(
      (await stars.locator("h4").first().innerText()).startsWith(starName),
    );
    assert.equal(await firstStar.getAttribute("aria-pressed"), "true");
    await stars.getByRole("button", { name: "Xem tất cả" }).click();
    assert.ok((await stars.locator("h4").count()) > 1);
    await stars.getByRole("button", { name: "Xem tất cả" }).click();
    assert.equal(await stars.locator("h4").count(), 0);
    await firstStar.click();
    if (title === "Điền Trạch") {
      assert.match(await article.textContent(), /không gian|chỗ ở/);
      assert.doesNotMatch(
        await article.textContent(),
        /kế hoạch của cả nhóm thất bại|Tự đứng ra làm hay tham gia một đội|Tham vọng và cách dẫn dắt/,
      );
    }
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
    seenNames.add(title);
    if (title === "Tật Ách")
      await article.screenshot({ path: "test-results/palace-small.png" });
  }
  assert.equal(seenNames.size, 12);
  page.off("request", observe);
  assert.deepEqual(calls, []);
  await page.setViewportSize({ width: 1280, height: 900 });
  await selectInPlace(
    page.locator(".board [aria-label^='Phụ Mẫu ·']"),
    "Enter",
  );
  await selectInPlace(
    page.locator(".board [aria-label^='Điền Trạch ·']"),
    "Space",
  );
  await selectInPlace(page.locator(".board [aria-label^='Mệnh ·']"));
  const picker = reading.locator(".starReader");
  await picker.locator("button").first().click();
  await picker.screenshot({ path: "test-results/star-picker.png" });
  await reading
    .locator("article")
    .screenshot({ path: "test-results/palace-desktop.png" });
  const float = page.locator(".cellRead");
  await click("12 cung");
  assert.equal(await float.locator(".houseJump button").count(), 12);
  await float
    .locator(".houseJump button")
    .filter({ hasText: "Điền Trạch" })
    .click();
  await page
    .locator(".reading > h2")
    .filter({ hasText: "Điền Trạch" })
    .waitFor();
  await click("Liên cung");
  assert.equal(await float.locator(".lookupRow").count(), 4);
  await float.locator(".lookupRow").last().click();
  await page.locator(".reading > h2").filter({ hasText: "Tử Tức" }).waitFor();
  await click("Tứ Hóa");
  await float.locator(".switch button").last().click();
  assert.equal(await float.locator(".lookupRow").count(), 4);
  await float.locator(".switch button").first().click();
  const loc = float.locator(".lookupRow").first();
  const star = await loc.locator(":scope > small").innerText();
  await loc.click();
  await picker.locator("button[aria-pressed=true]").waitFor();
  assert.ok(
    (await picker.locator("button[aria-pressed=true]").innerText()).includes(
      star,
    ),
  );
  await click("Tứ Hóa");
  await page.screenshot({
    path: "test-results/tu-hoa.png",
    animations: "disabled",
  });
  await click("12 cung");
  await float.locator(".houseJump button").filter({ hasText: "Mệnh" }).click();
  await page.locator(".reading > h2").filter({ hasText: "Mệnh" }).waitFor();
  const fifth = reading.locator("article > details").nth(4);
  await fifth.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForFunction(
    () =>
      document.querySelector(".followInfo strong")?.textContent ===
      "Biểu hiện trong cuộc sống",
  );
  const pos = await float.boundingBox();
  assert.ok(
    pos.x >=
      (await reading.boundingBox()).x + (await reading.boundingBox()).width - 1,
  );
  assert.ok(Math.abs(pos.y - 20) < 2);
  assert.ok(
    (await float.locator(".followInfo svg").first().boundingBox()).width <= 20,
  );
  await shot("palace-float");
  await page.evaluate(() => window.scrollBy(0, 180));
  assert.ok(Math.abs((await float.boundingBox()).y - 20) < 2);
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForFunction(
    () =>
      document.querySelector(".followInfo strong")?.textContent ===
      "Cơ sở luận giải",
  );
  const endPos = await float.boundingBox();
  const bounds = await page.locator(".palaceLayout").boundingBox();
  assert.ok(endPos.y + endPos.height <= bounds.y + bounds.height + 1);
  await click("Về lá số");
  await page.waitForFunction(
    () =>
      document
        .querySelector(".board [aria-pressed=true]")
        .getBoundingClientRect().top < innerHeight &&
      document
        .querySelector(".board [aria-pressed=true]")
        .getBoundingClientRect().bottom > 0,
  );
  await page.setViewportSize({ width: 390, height: 860 });
  console.log(
    "12 offline palace selections, ten sections and zero API requests passed",
  );
  await click("Chuyên sâu");
  assert.equal(await reading.locator(".reason").count(), 0);
  assert.doesNotMatch(await reading.textContent(), /Vì sao có nhận định này/);
  assert.equal(
    await page
      .getByText(
        /Tổng hợp 12 cung theo chủ đề|Tứ Hóa năm sinh|Xem dữ liệu chi tiết và vận hạn/,
      )
      .count(),
    0,
  );
  assert.doesNotMatch(
    await page.locator(".reading").first().textContent(),
    /TV\.|chart\.ts|engine\.ts|castZiWei|yearlyLuck|findPatterns|undefined/,
  );
  assert.match(
    await page.locator(".reading").first().innerText(),
    /Nguồn · Nhật Nguyệt/,
  );
  await click("Ngắn gọn");
  assert.doesNotMatch(
    await page.locator(".reading").first().innerText(),
    /TV\./,
  );
  assert.equal(await page.locator(".date,.cellRead select").count(), 0);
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
    if (!["privacy", "khampha"].includes(id))
      assert.equal(
        await page.getByLabel("Chuyển công cụ").getAttribute("value"),
        id,
      );
    if (id === "han") {
      const day = page.getByLabel("Ngày xem", { exact: true });
      await day.fill("2026-02-16");
      await page
        .getByText(/Ất Tỵ \(2025\)/)
        .first()
        .waitFor();
      await page
        .locator("summary")
        .filter({ hasText: "Luận Lưu niên" })
        .click();
      await page.locator("details[open] .reading").first().waitFor();
      await day.fill("2026-02-17");
      await page
        .getByText(/Bính Ngọ \(2026\)/)
        .first()
        .waitFor();
    }
    if (id === "dich") {
      assert.equal(await page.locator(".hexList button").count(), 64);
      await page.locator(".hexList button").nth(1).click();
      await page.getByText("Luận quẻ", { exact: true }).waitFor();
      assert.equal(await page.locator(".hexComment>p").count(), 6);
      await page.getByRole("button", { name: "Hào 1 âm", exact: true }).click();
      await page
        .locator(".hexComment section")
        .getByText(/Địa Lôi Phục/)
        .first()
        .waitFor();
      await page
        .locator(".hexReading")
        .screenshot({ path: "test-results/hex390.png" });
      await page.locator(".hexReading select").selectOption("Gia đình");
      assert.match(
        await page.locator(".hexAdvice").innerText(),
        /Ai trong nhà/,
      );
      await page
        .locator("summary")
        .filter({ hasText: "Tra cứu 64 quẻ" })
        .click();
      await page.locator(".hexList button").first().click();
      assert.equal(await page.locator(".hexComment>p").count(), 6);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page
        .locator(".hexReading")
        .screenshot({ path: "test-results/hex1280.png" });
      await page.setViewportSize({ width: 390, height: 860 });
      await click("Gieo sáu hào bằng ba đồng xu");
      assert.equal(await page.locator(".hexLines button").count(), 6);
      assert.equal(
        await page.locator(".hexComment section").count(),
        (await page.locator(".hexLines [aria-pressed=true]").count()) ? 1 : 0,
      );
    }
    if (id === "tarot") {
      await page
        .getByPlaceholder("Viết một câu hỏi (tùy chọn)")
        .fill("Công việc tháng tới của abc@example.com");
      await click("Rút 3 lá trong bộ 78 lá");
      await page
        .getByText(/Công việc · Tháng sau/)
        .first()
        .waitFor({ state: "attached" });
      await click("Hỏi AI về kết quả");
      const preview = await page
        .locator(".drawer [data-preview]")
        .textContent();
      assert(
        preview.includes("Công việc · Tháng sau") &&
          !preview.includes("abc@example.com"),
      );
      await click("Đóng");
    }
    if (id === "hop")
      await page
        .locator(".context select")
        .selectOption("0")
        .then(() => click("So sánh hai lá số"));
    let w = await page.evaluate(() => document.body.scrollWidth);
    console.log(id, w, await page.locator("h1").innerText());
    assert(w <= 390);
  }
  const entry = async (target = "tuvi") => {
    await page.locator(".hero .scene .intro .birth").waitFor();
    assert.equal(await page.locator("form.birth").count(), 1);
    assert.equal(
      await page.getByLabel("Chuyển công cụ").getAttribute("value"),
      target,
    );
    assert(
      await page.evaluate(() => document.body.scrollWidth <= window.innerWidth),
    );
  };
  const board = async () => {
    await page.locator(".sheet.detailed .astroBoard").waitFor();
    assert.equal(await page.locator(".board [data-cell]").count(), 12);
    assert.equal(
      await page
        .locator(".sheet>.chips button")
        .allTextContents()
        .then((x) => x.join("|")),
      "Lưu|Hỏi AI|Copy hình ảnh",
    );
    assert.equal(
      await page.locator(".sheet input[type=date], .cellRead select").count(),
      0,
    );
    await page.locator(".context .reading").first().waitFor();
  };
  await page.reload();
  await page.locator(".tile").filter({ hasText: "Lá số Tử Vi" }).click();
  await entry();
  await click("Xem lá số mẫu");
  await board();
  await click("Lưu");
  await click("Sửa");
  await entry();
  assert(await page.getByLabel("Ngày giờ sinh", { exact: true }).inputValue());
  await click("Lập lá số");
  await board();
  await page.getByLabel("Chuyển công cụ").click();
  await page.getByLabel("Tìm công cụ").fill("ban do");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/#sao");
  await click("Sửa");
  await entry("sao");
  await click("Xem Bản đồ sao");
  await page.waitForURL("**/#sao");
  await page.locator(".sheet .context").waitFor();
  await page.goto(url + "#hoso");
  await click("Thêm hồ sơ");
  await entry();
  assert.equal(
    await page.getByLabel("Ngày giờ sinh", { exact: true }).inputValue(),
    "",
  );
  await page.locator(".entryProfiles summary").click();
  await page.locator(".entryProfiles button").first().click();
  await board();
  await page.goto(url + "#hoso");
  await page.locator(".profile button").first().click();
  await board();
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.reload();
  await entry();
  await shot("entry1360");
  const quick = page.getByLabel("Ngày giờ sinh", { exact: true });
  const heroSize = () =>
    page.evaluate(() =>
      [".hero", ".art", ".wheel", ".quickBirth"].map((selector) =>
        document.querySelector(selector).getBoundingClientRect().toJSON(),
      ),
    );
  await quick.fill("150819950930");
  const beforeCalendar = await heroSize();
  await click("Chọn ngày trên lịch");
  await shot("quickCalendar");
  assert.deepEqual(await heroSize(), beforeCalendar);
  await page.keyboard.press("Escape");
  await page.locator(".quickCal").waitFor({ state: "detached" });
  await click("Chọn ngày trên lịch");
  await page.locator(".intro h1").click();
  await page.locator(".quickCal").waitFor({ state: "detached" });
  await click("Chọn ngày trên lịch");
  await page
    .locator(".dateGrid")
    .getByRole("button", { name: "16", exact: true })
    .click();
  assert.equal(await quick.inputValue(), "16/08/1995 09:30");
  await click("Âm lịch");
  assert.equal(await quick.inputValue(), "21/07/1995 09:30");
  await click("Dương lịch");
  assert.equal(await quick.inputValue(), "16/08/1995 09:30");
  await page.getByLabel("Chuyển công cụ").click();
  await shot("toolPicker");
  await page.keyboard.press("Escape");
  await quick.fill("220320230930");
  await click("Âm lịch");
  assert.equal(await quick.inputValue(), "01/02/2023 09:30");
  assert.ok(
    await page.getByLabel("Tháng 2 nhuận", { exact: true }).isChecked(),
  );
  await click("Chọn ngày trên lịch");
  await click("Tháng sau");
  await page.keyboard.press("Escape");
  await click("Dương lịch");
  assert.equal(await quick.inputValue(), "22/03/2023 09:30");
  await quick.fill("");
  await page.keyboard.press("Control+k");
  await page.getByLabel("Tìm công cụ").fill("van han");
  await page.getByRole("option", { name: /Vận hạn/ }).click();
  await entry("han");
  await click("Xem mẫu");
  await page.waitForURL("**/#han");
  await page.locator(".context h2").first().waitFor();
  console.log("Chart entry paths, saved profiles and tool routing passed");
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
  await server.close();
}
