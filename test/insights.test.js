import test from 'node:test';
import assert from 'node:assert/strict';
import { insights } from '../viz/timeline.js';
import { mockData } from '../viz/stats.js';
import { files } from '../scripts/files.mjs';
import { stat } from 'node:fs/promises';

test('Calendar uses UTC days, counts leap day, and only counts days since joining',()=>{
  const data=mockData('dev',2024);
  assert.equal(insights(data).span,366);
  data.user.createdAt='2024-02-28T23:58:00Z';
  data.calendar=[{date:'2024-02-28',count:2},{date:'2024-02-29',count:3},
    {date:'2024-03-01',count:0},{date:'2024-03-02',count:5}];
  const result=insights(data,Date.parse('2024-03-02T02:00:00Z'));
  assert.equal(result.span,4);
  assert.equal(result.active,3);
  assert.equal(result.peak.date,'2024-03-02');
  assert.equal(result.streak,2);
  assert.equal(result.weekend,50);
  assert.deepEqual(result.bestMonth,['febrero',5]);
});
test('No activity is distinct from a midnight peak or zero weekend share',()=>{
  const data=mockData('dev',2025);
  data.calendar=[];
  data.hourHistogram.fill(0);
  const result=insights(data);
  assert.equal(result.active,0);
  assert.equal(result.top,0);
  assert.equal(result.weekend,null);
  assert.equal(result.streak,0);
  data.hourHistogram[0]=9;
  assert.equal(insights(data).top,9);
  assert.equal(insights(data).hour,0);
});
test('Demo hourly counts and repository counts agree with annual totals',()=>{
  const data=mockData('dev',2025);
  const facts=insights(data);
  assert.equal(facts.sampled,data.sample.commits);
  assert.equal(facts.hour,23);
  assert.equal(facts.sampled,data.totals.commits);
  assert.equal(data.repos.reduce((n,r)=>n+r.commits,0),facts.sampled);
});
test('Static publication includes twelve different tracks and no server files',async()=>{
  const tracks=files.filter(path=>path.endsWith('.mp3'));
  assert.equal(new Set(tracks).size,12);
  for(const path of files){
    assert.match(path,/^(?:index\.html|app\.js|style\.css|assets\/[\w.-]+|viz\/\w+\.js)$/);
    assert.ok((await stat(new URL('../'+path,import.meta.url))).size>0);
  }
});
