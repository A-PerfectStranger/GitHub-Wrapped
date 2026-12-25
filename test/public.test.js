import test from 'node:test';
import assert from 'node:assert/strict';
import { publicSummary } from '../viz/public.js';

test('Pages keeps public annual counts distinct from the commit sample, with no credentials',async t=>{
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const {pathname,searchParams}=new URL(url);
    calls.push(pathname);
    assert.equal(init.credentials,'omit');
    assert.equal(init.headers,undefined);
    if(pathname.startsWith('/users/')) return Response.json({type:'User',login:'dev',created_at:'2010-02-10'});
    if(pathname.startsWith('/repos/')) return Response.json({language:'Go',stargazers_count:12,forks_count:1});
    assert.match(searchParams.get('q'),/is:public/);
    assert.match(searchParams.get('q'),/2025-01-01\.\.2025-12-31/);
    if(pathname==='/search/commits')return Response.json({total_count:209,items:[false,true].map(hidden=>({
      repository:{full_name:hidden?'dev/hidden':'dev/open',private:hidden},
      commit:{author:{date:'2025-11-09T14:05:00Z'},message:hidden?'secret':'feat: orbit'}
    }))});
    if(searchParams.get('q').includes('is:merged'))return Response.json({total_count:5});
    return Response.json({total_count:8});
  });
  const result=await publicSummary('dev',2025,AbortSignal.timeout(1000));
  assert.equal(result.totals.commits,209);
  assert.equal(result.totals.pullRequests,8);
  assert.equal(result.totals.merged,5);
  assert.equal(result.sample.commits,1);
  assert.deepEqual(result.calendar,[{date:'2025-11-09',count:1}]);
  assert.equal(result.hourHistogram[14],1);
  assert.equal(result.languages[0].name,'Go');
  assert.equal(result.languages[0].commits,1);
  assert.equal(result.repos[0].stars,12);
  assert.equal(result.commitWords[0].word,'orbit');
  assert.doesNotMatch(JSON.stringify([result,calls]),/secret|hidden/);
});
test('Pages reports unavailable users, limits and dates before registration',async t=>{
  let status=404;
  t.mock.method(globalThis,'fetch',async()=>Response.json({type:'User',created_at:'2026-01-01'},{status}));
  await assert.rejects(publicSummary('dev',2025),/Usuario no encontrado/);
  status=429;
  await assert.rejects(publicSummary('dev',2025),/limitado/);
  status=200;
  await assert.rejects(publicSummary('dev',2025),/no existía/);
});
