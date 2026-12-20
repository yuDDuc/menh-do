import sharp from "sharp";
import { readdirSync } from "node:fs";
const res = "android/app/src/main/res",
  ios = "ios/App/App/Assets.xcassets",
  src = () => sharp("public/mark.svg", { density: 500 }).removeAlpha();
await src()
  .resize(1024)
  .png()
  .toFile(ios + "/AppIcon.appiconset/AppIcon-512@2x.png");
for (const [i, k] of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"].entries()) {
  const dir = res + "/mipmap-" + k,
    s = [48, 72, 96, 144, 192][i];
  for (const file of ["ic_launcher", "ic_launcher_round"])
    await src()
      .resize(s)
      .png()
      .toFile(dir + "/" + file + ".png");
  const m = s * 2.25,
    pad = Math.floor(m * 0.21);
  await src()
    .resize(m - 2 * pad)
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: "#061630",
    })
    .png()
    .toFile(dir + "/ic_launcher_foreground.png");
}
async function splash(f) {
  const { width, height } = await sharp(f).metadata();
  const mark = await src()
    .resize(Math.round(Math.min(width, height) * 0.23))
    .png()
    .toBuffer();
  await sharp({ create: { width, height, channels: 3, background: "#061630" } })
    .composite([{ input: mark, gravity: "centre" }])
    .png()
    .toFile(f);
}
for (const f of readdirSync(ios + "/Splash.imageset").filter((x) =>
  x.endsWith(".png"),
))
  await splash(ios + "/Splash.imageset/" + f);
for (const f of readdirSync(res).filter(
  (x) => x.startsWith("drawable") && x !== "drawable-v24",
))
  await splash(res + "/" + f + "/splash.png");
