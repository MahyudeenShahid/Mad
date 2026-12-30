// Contact sheet: node sheet.mjs tall|wide out.jpg t1 t2 ...
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { open, serve, until } from './cdp.mjs';
const [f, out, ...times] = process.argv.slice(2), [w, h] = f === 'tall' ? [1080, 1920] : [1920, 1080];
const s = await serve('.'), dir = `sheet-${f}`; await mkdir(dir, { recursive: true });
const page = await open(`${s.url}/${process.env.PAGE || 'film'}.html?${f}`, w, h, `E:/projects/Mad/brag-output/work/prof-${f}`);
try {
  await until(page, 'window.ready===true', 30000);
  let i = 0; const t0 = Date.now();
  for (const t of times) { await page.run(`seek(${t})`); await writeFile(`${dir}/${String(i++).padStart(3, '0')}.jpg`, await page.shot('jpeg', 88)); }
  console.log('ms per frame', Math.round((Date.now() - t0) / times.length), 'errors', page.logs.slice(0, 4));
} catch (e) { console.log(e.message, page.logs.slice(0, 5)); }
await page.close(); s.close();
const c = f === 'tall' ? 6 : 3, sw = f === 'tall' ? 320 : 640;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/%03d.jpg`, '-vf', `scale=${sw}:-2,tile=${c}x${Math.ceil(times.length / c)}:padding=6`, '-frames:v', '1', out]);
await rm(dir, { recursive: true });
