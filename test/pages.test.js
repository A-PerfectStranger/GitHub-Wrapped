import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { files } from '../scripts/files.mjs';

// Check production on main after publishing. Other branches test the local build.
const main=process.env.GITHUB_REPOSITORY?.toLowerCase()==='a-perfectstranger/github-wrapped'
  && process.env.GITHUB_REF==='refs/heads/main' && process.env.GITHUB_EVENT_NAME==='push'
  && process.platform==='linux';
const base=new URL('https://a-perfectstranger.github.io/GitHub-Wrapped/');

if(!main && process.env.CHECK_PAGES!=='1'){
  test.skip('Live GitHub Pages deployment (main or CHECK_PAGES=1)',()=>{});
}else{
  test('GitHub Pages serves the application and every bundled asset byte for byte', {timeout:90000},async()=>{
    for(const file of files){
      const expected=await readFile(new URL('../'+file,import.meta.url));
      const url=new URL(file==='index.html'?'':file,base);
      url.searchParams.set('revision',process.env.GITHUB_SHA||'check');
      for(let attempt=0;attempt<3;attempt++){
        try{
          const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
          assert.equal(response.status,200,file);
          if(file.endsWith('.js'))assert.match(response.headers.get('content-type'),/javascript/);
          // Pages uses audio/mp3 while the local server uses audio/mpeg.
          if(file.endsWith('.mp3')){
            const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
            assert.ok(['audio/mpeg','audio/mp3'].includes(type),file+' has unexpected type '+type);
          }
          const bytes=Buffer.from(await response.arrayBuffer());
          assert.ok(expected.equals(bytes),file+' does not match the build');
          break;
        }catch(error){
          if(attempt===2)throw error;
          await delay(4000);
        }
      }
    }
  });
}
