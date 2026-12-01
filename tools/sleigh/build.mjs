import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, rmdir, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, '../..');
const three = path.join(root, 'node_modules/three');
const preview = path.join(root, 'docs/previews/sleigh');
const staging = await mkdtemp(path.join(tmpdir(), 'delivery-sleigh-'));
const file = path.join(staging, 'candidate.glb');
const dataBytes = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
try {
  const page = await browser.newPage();
  await page.route('https://sleigh.test/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/') {
      return route.fulfill({
        contentType: 'text/html',
        body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>',
      });
    }
    if (pathname === '/candidate.glb') return route.fulfill({ path: file, contentType: 'model/gltf-binary' });
    const vendor = pathname.startsWith('/three/');
    const dir = vendor ? three : here;
    const requested = path.resolve(dir, pathname.slice(vendor ? 7 : 1));
    if (!requested.startsWith(dir.replace(/\/$/, '') + path.sep)) return route.abort();
    return route.fulfill({
      path: requested,
      contentType: requested.endsWith('.json') ? 'application/json' : 'text/javascript',
    });
  });
  await page.goto('https://sleigh.test/');
  const glb = dataBytes(await page.evaluate(async () => (await import('/studio.mjs')).exportModel()));
  await writeFile(file, glb);
  const { photo, ...checks } = await page.evaluate(async () => (await import('/studio.mjs')).inspectModel());
  const saved = await readFile(file);
  const metadata = JSON.parse(saved.toString('utf8', 20, 20 + saved.readUInt32LE(12)));
  if (
    metadata.buffers.some((b) => b.uri) ||
    metadata.images?.some((img) => img.uri || img.bufferView == null)
  )
    throw new Error('External resource in exported GLB');
  const result = {
    sha256: createHash('sha256').update(saved).digest('hex'),
    bytes: saved.length,
    embeddedImages: metadata.images?.length || 0,
    ...checks,
  };
  await mkdir(preview, { recursive: true });
  await writeFile(path.join(root, 'public/models/delivery-sleigh.glb'), saved);
  await writeFile(path.join(preview, 'glb-four-views.png'), dataBytes(photo));
  await writeFile(path.join(preview, 'roundtrip.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
  await rm(file, { force: true });
  await rmdir(staging);
}
