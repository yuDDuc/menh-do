// Only installed in a disposable copy of the simulator app. Uses the built-in sample.
(async function verifyWebView() {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (fn) => {
    for (let n = 0; n < 80; n++) {
      const result = fn();
      if (result) return result;
      await sleep(100);
    }
    throw Error(String(fn));
  };
  const button = (label) =>
    [...document.querySelectorAll("button")].find(
      (el) => el.textContent.trim() === label,
    );
  const report = (msg) => {
    const mark = document.createElement("div");
    mark.style.cssText =
      "position:fixed;z-index:99999;inset:0;background:white;color:black;padding:28vh 8px 0;text-align:center;font:700 36px Arial;overflow-wrap:anywhere";
    mark.textContent = msg;
    document.body.appendChild(mark);
  };
  try {
    const name = await waitFor(() =>
      document.querySelector("[name=birthName]"),
    );
    name.value = "Nguyễn Đặng Thị Thúy";
    name.dispatchEvent(new InputEvent("input", { bubbles: true }));
    if (new FormData(name.form).get("birthName") !== name.value)
      throw Error("Vietnamese form data");
    (await waitFor(() => button("Xem lá số mẫu"))).click();
    await waitFor(
      () => document.querySelectorAll(".board [data-cell]").length === 12,
    );
    document.querySelector(".board").scrollIntoView({ block: "center" });
    await sleep(25000);
    const cell = document.querySelector(".board [data-cell='5']");
    cell.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() =>
      document.querySelector('.board [data-cell="5"][aria-pressed="true"]'),
    );
    await sleep(1200);
    const zoomTop = document
      .querySelector(".cellRead svg")
      .getBoundingClientRect().top;
    const titleTop = document
      .querySelector(".context h2")
      .getBoundingClientRect().top;
    if (zoomTop < 65 || titleTop < 65)
      throw Error("Unsafe scroll " + zoomTop + " / " + titleTop);
    await sleep(22000);
    button("Chuyên sâu").click();
    const trace = await waitFor(() =>
      document.querySelector(".reading details[open] small"),
    );
    if (!trace.textContent.includes("TV.")) throw Error("Rule trace");
    await sleep(500);
    document.querySelector("main .chips button:nth-child(2)").click();
    const preview = await waitFor(() =>
      document.querySelector(".drawer [data-preview]"),
    );
    if (
      /Minh An|1995|09:30|Âm Nữ|tuổi mụ/.test(preview.textContent) ||
      !preview.textContent.includes("Đang đọc cung")
    )
      throw Error("Private preview");
    document.querySelector('.drawer [aria-label="Đóng"]').click();
    location.hash = "dich";
    await waitFor(
      () => document.querySelectorAll(".hexList button").length === 64,
    );
    document.querySelector(".hexList button").click();
    await waitFor(() => document.querySelectorAll(".hex").length === 6);
    location.hash = "tarot";
    (await waitFor(() => button("Rút 3 lá trong bộ 78 lá"))).click();
    await waitFor(
      () =>
        document.querySelectorAll(".cards article p").length === 3 &&
        document.querySelector(".reading"),
    );
    report("TEST PASSED");
  } catch (e) {
    report("FAIL " + e.message);
  }
})();
