import { files } from './files.mjs';
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve(import.meta.dirname, '../_site');
await mkdir(out, { recursive: true });
for (const file of files) await cp(resolve(import.meta.dirname,"..",file),resolve(out,file));
await writeFile(resolve(out,'.nojekyll'),'');
