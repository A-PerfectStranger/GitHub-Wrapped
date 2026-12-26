import test from 'node:test';
import assert from 'node:assert/strict';
import {countLines} from '../viz/lines.js';
import {locateStars} from '../viz/galaxy.js';
import {mockData} from '../viz/stats.js';
import {insights} from '../viz/timeline.js';
import {summaryCards} from '../viz/summary.js';

test('Line counts use only unique selected commits, cache successes and flag missing data',async t=>{
  const first='a'.repeat(40),second='b'.repeat(40),third='c'.repeat(40);
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.credentials,'omit');
    assert.ok(url.startsWith('https://api.github.com/repos/u/r/commits/'));
    calls.push(url);
    if(url.includes(third))return new Response(null,{status:404});
    return Response.json({stats:{additions:url.includes(first)?12:0,deletions:5}});
  });
  const signal=new AbortController().signal;
  let last;
  const report=state=>last=state;
  const repo={name:'u/r',commits:2,shas:[first,second,second]};
  await countLines(repo,signal,report);
  assert.deepEqual(last,{count:2,additions:12,deletions:10,done:true,limited:false});
  await countLines(repo,signal,report);
  assert.equal(calls.length,2);
  await countLines({...repo,commits:3,shas:[first,second,third]},signal,report);
  assert.equal(calls.length,3);
  assert.equal(last.count,2);
  assert.equal(last.done,true);
});
test('Cancelling a star selection stops pending requests and ignores late responses',async t=>{
  const controller=new AbortController(),updates=[];
  t.mock.method(globalThis,'fetch',async()=>{
    controller.abort();
    return Response.json({stats:{additions:0,deletions:0}});
  });
  await countLines({name:'dev/test',commits:3,shas:['d','e','f'].map(c=>c.repeat(40))},controller.signal,state=>updates.push(state));
  assert.equal(globalThis.fetch.mock.callCount(),1);
  assert.equal(updates.length,1);
  assert.equal(updates[0].done,false);
});
test('Card metrics distinguish a real zero from unavailable activity',()=>{
  const data=mockData('demo',2025);
  const cards=summaryCards(data,insights(data));
  assert.equal(cards.length,6);
  assert.ok(cards[1].includes('72 integradas (84%)'));
  assert.equal(cards[2][1],'8');
  assert.equal(cards[4][1],'23:00');
  data.calendar=[];data.languages=[];data.repos=[];data.hourHistogram.fill(0);
  data.totals={commits:0,pullRequests:0,issues:0,newRepos:0,merged:null};
  data.sample.weekends=0;
  const empty=summaryCards(data,insights(data));
  assert.equal(empty[0][1],'0');
  assert.equal(empty[4][1],'—');
  assert.equal(empty[5].at(-1),'Año sabático');
  assert.doesNotMatch(JSON.stringify(empty),/undefined|NaN|Infinity|integrada/);
});
test('Low API quota stops background calls and keeps the verified subtotal',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({stats:{additions:12,deletions:4}},{headers:{'x-ratelimit-remaining':'8'}}));
  let latest;
  await countLines({name:'u/test',commits:4,shas:['1','2','3','4'].map(c=>c.repeat(40))},new AbortController().signal,state=>latest=state);
  assert.equal(latest.limited,true);
  assert.equal(latest.done,true);
  assert.ok(latest.count>0&&latest.count<=2);
  assert.equal(latest.additions,latest.count*12);
});

test('The star map is stable within one edition, personalized and clear of the avatar',()=>{
  for(const [width,height,count] of [[360,640,15],[844,390,22],[1280,800,60]]){
    const repos=Array.from({length:count},(_,i)=>({name:'dev/repo-'+i,commits:i+1}));
    const layout=seed=>locateStars(repos,width,height,seed,48);
    const stars=layout('dev/2025/1');
    assert.deepEqual(layout('dev/2025/1'),stars);
    assert.notDeepEqual(layout('dev/2025/2'),stars);
    assert.notDeepEqual(layout('other/2025/1'),stars);
    assert.deepEqual(new Set(stars.map(s=>s.repo)),new Set(repos));
    stars.forEach(({x,y},i)=>{
      assert.ok(Math.abs(x)<width/2-22&&Math.abs(y)<height*.26);
      assert.ok(Math.hypot(x,y)>48+22);
      for(const other of stars.slice(0,i))assert.ok(Math.hypot(x-other.x,y-other.y)>44);
    });
  }
  assert.deepEqual(locateStars([],360,640,'empty',48),[]);
});
