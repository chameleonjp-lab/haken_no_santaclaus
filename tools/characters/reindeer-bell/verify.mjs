import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const three = path.resolve(path.dirname(fileURLToPath(import.meta.resolve('three'))), '..');
const [modelFile, cameraFile, output] = process.argv.slice(2);
const binary = await readFile(modelFile);
const meta = JSON.parse(binary.toString('utf8', 20, 20 + binary.readUInt32LE(12)));
if (meta.buffers.some(b => b.uri) || meta.images.some(i => i.uri || i.bufferView == null)) {
  throw new Error('GLB uses an external asset');
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
try {
  const page = await browser.newPage();
  await page.route('https://reindeer.test/**', async route => {
    const url = new URL(route.request().url()).pathname;
    if (url === '/') return route.fulfill({ contentType: 'text/html', body:
      '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>' });
    if (url === '/asset.glb') return route.fulfill({ body: binary, contentType: 'model/gltf-binary' });
    if (url === '/studio.mjs') return route.fulfill({ path: path.join(here,'studio.mjs'), contentType: 'text/javascript' });
    const requested = path.resolve(three, '.' + url.slice(6));
    if (!url.startsWith('/three/') || !requested.startsWith(three + path.sep)) return route.abort();
    return route.fulfill({ path: requested, contentType: 'text/javascript' });
  });
  await page.goto('https://reindeer.test/');
  const cameras = JSON.parse(await readFile(cameraFile, 'utf8'));
  const { shots, frames, overlays, stats } = await page.evaluate(async c =>
    (await import('/studio.mjs')).inspect(c), cameras);
  await mkdir(output, { recursive: true });
  for (const [prefix, images] of [['view', shots], ['walk', frames]]) {
    for (const [i, b64] of images.entries()) {
      await writeFile(path.join(output, prefix + i + '.png'), Buffer.from(b64, 'base64'));
    }
  }
  await writeFile(path.join(output, 'overlay.json'), JSON.stringify(overlays));
  const report = { sha256: createHash('sha256').update(binary).digest('hex'), ...stats };
  await writeFile(path.join(output, 'roundtrip.json'), JSON.stringify(report, null, 2) + '\n');
  console.log('Validated', stats.jointCount, 'joint placements and', stats.walkSamples, 'walk samples', stats.gait);
} finally {
  await browser.close();
}
