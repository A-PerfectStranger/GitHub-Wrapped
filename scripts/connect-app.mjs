import { appJwt } from '../api/wrapped.js';
import { readFile,writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
const file=new URL('../.env',import.meta.url);
try {
  const text=await readFile(file,'utf8');
  const {GITHUB_APP_ID:id,GITHUB_APP_PRIVATE_KEY:key}=parseEnv(text);
  if(!id||!key||!/^GITHUB_APP_INSTALLATION_ID=[ \t]*$/m.test(text))throw new Error();
  const response=await fetch('https://api.github.com/app/installations',{
    headers:{Authorization:'Bearer '+appJwt(id,key), Accept:'application/vnd.github+json','User-Agent':'GitHub-Wrapped'},
    signal:AbortSignal.timeout(15000)
  });
  if(!response.ok)throw new Error();
  const installs=await response.json();
  if(installs.length!==1||!Number.isSafeInteger(installs[0].id)||installs[0].suspended_at)throw new Error();
  await writeFile(file,text.replace(/^GITHUB_APP_INSTALLATION_ID=[ \t]*$/m,'GITHUB_APP_INSTALLATION_ID='+installs[0].id));
  console.log('Instalación conectada. Inicia el servidor con npm run dev.');
} catch {
  console.error('Comprueba la clave y el App ID de .env. Instala la App en una sola cuenta o escribe el ID de instalación manualmente.');
  process.exitCode=1;
}
