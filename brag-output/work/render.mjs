// node render.mjs tall|wide : draws every frame and encodes it with the soundtrack.
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { open, serve, until } from './cdp.mjs';
const f = process.argv[2], [w, h] = f === 'tall' ? [1080, 1920] : [1920, 1080], FPS = 30, FRAMES = 747, POSTER = 1.95;
const s = await serve('.'), page = await open(`${s.url}/film.html?${f}`, w, h, `E:/projects/Mad/brag-output/work/prof-r-${f}`);
await until(page, 'window.ready===true', 30000);
for (const t of [5.1, 7, 12.5, 20.8, 23]) { await page.run(`seek(${t})`); await page.shot(); }
const out = f === 'tall' ? '../brag.mp4' : '../brag-wide.mp4';
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-', '-i', 'music.wav', '-vf', 'format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709', '-c:v', 'libx264', '-preset', 'medium', '-threads', '2', '-crf', '16', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-t', String(FRAMES / FPS), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = 0; i < FRAMES; i++) {
  await page.run(`seek(${i === 0 ? POSTER : i / FPS})`);
  const png = await page.shot('png');
  if (i === 0) await writeFile(f === 'tall' ? '../brag.jpg' : '../brag-wide.jpg', await page.shot('jpeg', 95));
  if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end(); await new Promise(r => ff.on('close', r));
console.log(f, 'done in', Math.round((Date.now() - t0) / 1000), 's, page errors:', page.logs.length);
await page.close(); s.close();
