import { cp, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve(import.meta.dirname, '../_site');
await mkdir(out, { recursive: true });
for (const file of [
  'index.html','style.css','app.js','assets/github.svg','assets/demo.svg',
  'assets/space.woff2','assets/OFL.txt','assets/orbita.mp3',
  'viz/orb.js','viz/stats.js','viz/timeline.js','viz/wordcloud.js','viz/galaxy.js','viz/public.js'
]) await cp(resolve(import.meta.dirname,'..',file),resolve(out,file));
await writeFile(resolve(out,'.nojekyll'),'');
