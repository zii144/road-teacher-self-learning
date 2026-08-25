import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'videos');
const names = ['phone', 'tablet', 'web'];
const ffmpeg = spawnSync('which', ['ffmpeg'], { encoding: 'utf8' });

if (ffmpeg.status !== 0) {
  console.log('ffmpeg not found; keeping WebM files in videos/');
  process.exit(0);
}

for (const name of names) {
  const input = path.join(dir, `${name}.webm`);
  const output = path.join(dir, `${name}.mp4`);
  if (!fs.existsSync(input)) continue;
  const result = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      input,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      output,
    ],
    { stdio: 'inherit' }
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
}
