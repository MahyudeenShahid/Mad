import { readFile, writeFile } from 'node:fs/promises';
import { open, serve, until } from './cdp.mjs';
const key = async () => 'const KEY=' + JSON.stringify(JSON.parse((await readFile('E:/projects/Mad/postmark_app/env/dev.json', 'utf8')).replace(/^\uFEFF/, '')).MAPTILER_KEY);
const s = await serve('.', { '/key.js': key });
const [w, h, scale, ...jobs] = process.argv.slice(2);
for (const job of jobs) {
  const [name, lat, lng, z, p = 'day'] = job.split(',');
  const page = await open(`${s.url}/map.html?lat=${lat}&lng=${lng}&z=${z}&p=${p}`, +w, +h, `E:/projects/Mad/brag-output/work/prof-${name}`, +scale);
  try { await until(page, 'window.ready===true', 45000); await writeFile(`${name}.jpg`, await page.shot('jpeg', 92)); console.log(name, 'ok'); }
  catch (e) { console.log(name, 'failed', e.message.replace(/key=[^&\s]+/g, 'key=...').slice(0, 200)); }
  await page.close();
}
s.close();
