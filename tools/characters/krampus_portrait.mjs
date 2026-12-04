// Write public/models/portraits/krampus.webp from the shipped model.
// PW_CHROMIUM may name a local Chromium when the pinned Playwright browser is not installed.
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { extname, resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const three = resolve(root, "node_modules/three");
const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".glb": "model/gltf-binary" };
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
  executablePath: process.env.PW_CHROMIUM || undefined,
});
try {
  const page = await browser.newPage();
  await page.route("http://model.test/**", async (route) => {
    const local = new URL(route.request().url()).pathname;
    if (local === "/")
      return route.fulfill({
        contentType: "text/html",
        body: `<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>`,
      });
    const external = local.startsWith("/three/");
    const base = external ? three : root;
    const file = resolve(base, "." + (external ? local.slice(6) : local));
    if (!file.startsWith(base + sep)) return route.abort();
    try {
      return await route.fulfill({ body: await readFile(file), contentType: types[extname(file)] });
    } catch {
      return route.abort();
    }
  });
  await page.goto("http://model.test/");
  const url = await page.evaluate(async () => (await import("/tools/characters/krampus/portrait.mjs")).portrait());
  await writeFile(resolve(root, "public/models/portraits/krampus.webp"), Buffer.from(url.split(",")[1], "base64"));
} finally {
  await browser.close();
}
