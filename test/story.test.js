import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { commonPhrase } from '../viz/wordcloud.js';
import { comparison, references, refrain, piano, score, stairs } from '../viz/story.js';
import { publicSummary } from '../viz/public.js';

test('Score and vertical story stay in sync without a visible counter',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const ids=[...html.matchAll(/class="slide" id="([a-z]+)"/g)].map(match=>match[1]);
  assert.deepEqual(ids,score.map(item=>item.id));
  assert.doesNotMatch(html,/id="counter"|mailto:|datos públicos/i);
  assert.ok(html.indexOf('id="progress"')<html.indexOf('id="stage"'));
});
test('Phrases are contiguous, case insensitive and counted once per subject',()=>{
  const subjects=['feat(ui): Ahora sí funciona','AHORA SÍ funciona el botón','fix: ahora sí funciona ahora sí funciona',
    'Merge pull request #1 from org/branch','Merge pull request #2 from org/branch',
    '¿Otra idea?\nahora sí funciona','ahora https://example.com sí'];
  assert.deepEqual(commonPhrase(subjects),{text:'Ahora sí funciona',count:3});
  assert.equal(commonPhrase(['Merge branch main','ok','abc https://example.com test']),null);
  assert.match(refrain(commonPhrase(['solo una vez']))[1],/Ninguna se repitió/);
  assert.match(refrain(null)[0],/Sin estribillo/);
});
test('World comparisons cover exact multiples, remainders and zero',()=>{
  assert.match(stairs(1472),/193/);
  assert.match(stairs(3330),/2 veces/);
  assert.match(stairs(0),/ascensor/);
  assert.match(piano(88),/88/);
  assert.match(piano(5),/83/);
  assert.match(refrain({text:'otra vez',count:40})[2],/13 pulpos y te sobra uno/);
  assert.match(comparison('planetas','dipper',7)[1],/Justo/);
  assert.match(comparison('planetas','dipper',8)[1],/1 más/);
});
test('An organization uses repository scope and handles a year without commits',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const {pathname,searchParams}=new URL(url);
    if(pathname.startsWith('/users/'))return Response.json({type:'Organization',login:'team',created_at:'2019-05-05'});
    assert.match(searchParams.get('q'),/org:team/);
    assert.doesNotMatch(searchParams.get('q'),/author:/);
    return Response.json({items:[],total_count:0});
  });
  const result=await publicSummary('team',2025,AbortSignal.timeout(1000));
  assert.equal(result.organization,true);
  assert.equal(result.phrase,null);
  assert.equal(result.sample.weekends,0);
  assert.deepEqual(result.repos,[]);
});

test('Each illustrated reference uses the supplied count, including empty years',()=>{
  for(const [id,motifs] of Object.entries(references)){
    for(const n of [0,1,10,52,1234]){
      const texts=motifs.map(motif=>comparison(id,motif,n,0).join(' '));
      assert.equal(new Set(texts).size,motifs.length);
      assert.doesNotMatch(texts.join(' '),/undefined|NaN|Infinity/);
    }
  }
  assert.match(comparison('paris','film',48)[1],/2 segundos/);
  assert.match(comparison('finde','chess',63)[1],/falta una/);
  assert.match(comparison('estacion','orbit',3)[0],/^48 vueltas$/);
  assert.match(comparison('estacion','beat',1)[0],/^172.800 pulsos$/);
});
