import test from 'node:test';
import assert from 'node:assert/strict';
import { chart, highlights, nextEdition, suggestions } from '../viz/remix.js';
import { phraseSummary } from '../viz/wordcloud.js';
import { mockData } from '../viz/stats.js';
import { insights } from '../viz/timeline.js';
import { refrain, score } from '../viz/story.js';

test('Every replay moves every track, keeps its tempo and leaves the original score intact',()=>{
  const original=structuredClone(score);
  let last=nextEdition('demo/2025');
  for(let i=0;i<24;i++){
    const next=nextEdition('demo/2025');
    assert.equal(next.turn,last.turn+1);
    assert.equal(new Set(next.tracks).size,score.length);
    assert.ok(next.tracks.every((song,j)=>song!==last.tracks[j]&&score.includes(song)&&song.bpm>0));
    last=next;
  }
  assert.deepEqual(score,original);
});

test('Only actual title fragments rotate, with per-title counts and accurate labels',()=>{
  const result=phraseSummary(['feat: Modo oscuro','modo oscuro modo oscuro','MODO OSCURO',
    'Ajusta el calendario','ajusta el calendario','Revisa la órbita\ncontenido oculto',
    'Merge branch main','uno 123 dos','hola a@b.com mundo','a https://example.org b']);
  assert.deepEqual(result.phrases,[{text:'Modo oscuro',count:3},{text:'Ajusta el calendario',count:2},{text:'Revisa la órbita',count:1}]);
  assert.deepEqual(result.phrase,result.phrases[0]);
  const data={...mockData('dev',2025),...result};
  const versions=[0,1,2,3].map(turn=>highlights(data,insights(data),turn));
  assert.deepEqual(versions.map(v=>v.mostCommon),[true,false,false,true]);
  assert.equal(versions[3].phrase,versions[0].phrase);
  assert.doesNotMatch(refrain(result.phrase)[2],/1 pulpo exactos/);
  assert.doesNotMatch(refrain(versions[1].phrase,false)[1],/frecuente/);
  assert.doesNotMatch(refrain(versions[2].phrase,false)[1],/Ninguna/);
});

test('The same cached summary supports different highlights without changing totals or sample',()=>{
  const data=mockData('dev',2025);
  data.hourHistogram=Array(24).fill(0);
  data.hourHistogram[0]=1;
  data.hourHistogram[12]=2;
  data.hourHistogram[23]=1;
  data.sample.commits=4;
  const before=structuredClone(data);
  const facts=insights(data);
  const versions=[0,1,2].map(turn=>highlights(data,facts,turn));
  assert.deepEqual(versions.map(v=>v.clock),['12:00','25%','75%']);
  assert.deepEqual(versions.map(v=>v.start),[12,0,12]);
  for(const name of ['calendar','rate','repo','collaboration'])assert.equal(new Set(versions.map(v=>v[name])).size,3);
  assert.deepEqual(highlights(data,facts,1),versions[1]);
  assert.deepEqual(data,before);
});

test('Empty years and summaries with only one legacy phrase do not invent observations',()=>{
  const data=mockData('dev',2025);
  delete data.phrases;
  data.calendar=[];data.repos=[];data.totals.commits=0;data.hourHistogram.fill(0);
  const facts=insights(data);
  assert.equal(highlights(data,facts,7).phrase,data.phrase);
  data.phrase=null;
  for(const turn of [0,1,2]){
    const result=highlights(data,facts,turn);
    assert.equal(result.phrase,null);
    assert.equal(result.repo,null);
    assert.equal(result.clock,'—');
    assert.equal(result.calendar,'0 días activos');
    assert.doesNotMatch(JSON.stringify(result),/NaN|undefined|Infinity/);
  }
});

test('iTunes provides metadata only, without credentials, referrer, user data or preview requests',async t=>{
  const entry=(title,url)=>({'im:name':{label:title},'im:artist':{label:'Artist'},id:{label:url},link:{href:'https://example.org/preview'}});
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    calls.push(url);
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'no-referrer');
    return Response.json({feed:{entry:[entry('Song','https://music.apple.com/es/song/1'),entry('song','https://music.apple.com/es/song/2'),
      entry('Unsafe','https://music.apple.com.evil.test/'),entry('Unsafe','javascript:alert(1)'),null]}});
  });
  assert.deepEqual(await chart(),[{title:'Song',artist:'Artist',url:'https://music.apple.com/es/song/1'}]);
  assert.deepEqual(calls,['https://itunes.apple.com/es/rss/topsongs/limit=50/json']);
});

test('Consecutive recommendations differ, and chart failures are optional',async t=>{
  const songs=Array.from({length:50},(_,i)=>i);
  const first=suggestions(songs,4);
  assert.equal(new Set(first).size,12);
  assert.equal(suggestions(songs,5).some(song=>first.includes(song)),false);
  assert.deepEqual(suggestions([],1),[]);
  assert.deepEqual(suggestions([1,2],1),[2,1]);
  for(const response of [new Response(null,{status:503}),Response.json({}),null]){
    const mock=t.mock.method(globalThis,'fetch',async()=>{
      if(!response)throw new Error('offline');
      return response;
    });
    assert.deepEqual(await chart(),[]);
    mock.mock.restore();
  }
});
