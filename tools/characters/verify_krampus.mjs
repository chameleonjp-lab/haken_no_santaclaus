// Verify the shipped mesh, embedded texture and all six clips in Three.js, and
// capture the same model that the game loads.
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { extname, resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const option = process.argv.indexOf("--three-root");
const three =
  option < 0
    ? resolve(root, "node_modules/three")
    : resolve(process.argv[option + 1]);
const types = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".glb": "model/gltf-binary",
};
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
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
      return await route.fulfill({
        body: await readFile(file),
        contentType: types[extname(file)],
      });
    } catch {
      return route.abort();
    }
  });
  await page.goto("http://model.test/");
  const { result, previews } = await page.evaluate(async () =>
    (await import("/tools/characters/krampus/capture-poses.mjs")).capture(),
  );
  const file = "public/models/krampus.glb",
    bytes = await readFile(resolve(root, file));
  Object.assign(result, {
    model: file,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    fileBytes: bytes.length,
    threeVersion: JSON.parse(
      await readFile(resolve(three, "package.json"), "utf8"),
    ).version,
    environment: "Chromium with software WebGL",
  });
  await writeFile(
    resolve(root, "docs/krampus-three-validation.json"),
    JSON.stringify(result, null, 2) + "\n",
  );
  for (const [name, url] of Object.entries(previews))
    await writeFile(
      resolve(root, "docs/previews/krampus-" + name + ".jpg"),
      Buffer.from(url.split(",")[1], "base64"),
    );
  console.log(JSON.stringify(result.checks));
} finally {
  await browser.close();
}
