// GitHub App Manifest flow. Credentials never travel through the frontend.
import { createServer } from 'node:http';
import { randomBytes, createPrivateKey } from 'node:crypto';
import { writeFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';

const env = resolve(import.meta.dirname, '../.env');
const exists = await access(env).then(()=>true, error=>{
  if(error.code==='ENOENT')return false;
  throw error;
});
if (exists) {
  console.error('Ya existe .env. Conserva una copia fuera del repositorio y usa la configuración manual del README.');
  process.exit(1);
}
const state = randomBytes(24).toString('hex');
const home = 'http://127.0.0.1:3456';
const manifest = {
  name: 'Wrapped-' + randomBytes(5).toString('hex'),
  url: 'https://a-perfectstranger.github.io/GitHub-Wrapped/',
  redirect_url: home+'/registrada',
  public: false,
  hook_attributes: {active:false},
  default_permissions: {contents:'read',metadata:'read'}
};
let busy=false;
const server=createServer(async(req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'none'; form-action https://github.com; frame-ancestors 'none'");
  res.setHeader('Referrer-Policy','no-referrer');
  const url=new URL(req.url,home);
  if(req.headers.host!==new URL(home).host || req.method!=='GET' || busy){
    res.writeHead(403).end();return;
  }
  if(url.pathname==='/'){
    res.end(`<html lang="es"><title>GitHub Wrapped</title><h1>Configura GitHub Wrapped</h1>
      <p>GitHub te pedirá confirmar una App privada con acceso de lectura al contenido y los metadatos.</p>
      <p>Al volver, este asistente guardará la clave en .env en tu equipo. Después, instala la App solo en un repositorio público.</p>
      <form method="POST" action="https://github.com/settings/apps/new?state=${state}">
        <input type="hidden" name="manifest" value='${JSON.stringify(manifest)}'>
        <button>Registrar en GitHub</button>
      </form></html>`);
    return;
  }
  const code=url.searchParams.get('code');
  if(url.pathname!=='/registrada' || url.searchParams.get('state')!==state || !code || !/^[a-zA-Z0-9_-]+$/.test(code)){
    res.writeHead(400).end('Enlace incorrecto. Vuelve al asistente.');return;
  }
  busy=true;
  try{
    const result=await fetch('https://api.github.com/app-manifests/'+code+'/conversions',{
      method:'POST', headers:{Accept:'application/vnd.github+json','User-Agent':'GitHub-Wrapped'},signal:AbortSignal.timeout(15000)
    });
    if(!result.ok)throw new Error();
    const {id,slug,pem}=await result.json();
    if(!Number.isSafeInteger(id)||!slug||!/^[\w-]+$/.test(slug)||createPrivateKey(pem).asymmetricKeyType!=='rsa')throw new Error();
    const values=['GITHUB_APP_ID='+id,'GITHUB_APP_PRIVATE_KEY='+pem.trim().replace(/\r?\n/g,'\\n'),'GITHUB_APP_INSTALLATION_ID=',''];
    await writeFile(env,values.join('\n'),{flag:'wx',mode:0o600});
    res.end(`<html lang="es"><title>GitHub Wrapped</title><h1>App registrada</h1>
      <p>La clave y el App ID se guardaron en .env.</p>
      <p><a href="https://github.com/apps/${slug}/installations/new">Instala la App en un repositorio público</a>.</p>
      <p>Después ejecuta <code>npm run app:connect</code> en tu terminal para guardar el ID de instalación.</p></html>`);
  }catch{
    res.writeHead(502).end('No se pudo guardar la configuración. Revisa tus GitHub Apps antes de repetir el registro. Sigue la guía manual del README.');
  }finally{server.close()}
});
server.listen(3456,'127.0.0.1',()=>console.log('Abre '+home+' para registrar la App en GitHub. No compartas el enlace de retorno.'));
server.setTimeout(30000);
setTimeout(()=>server.close(),3600000).unref();
