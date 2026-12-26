import test from 'node:test';
import assert from 'node:assert/strict';
import { publicSummary, publicHistory } from '../viz/public.js';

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

const yearRange='2024-01-01..2024-12-31';
const quarters=['2024-01-01..2024-03-31','2024-04-01..2024-06-30','2024-07-01..2024-09-30','2024-10-01..2024-12-31'];
const profile={type:'Organization',login:'team',created_at:'2010-01-01'};
function organization(t,search,remaining=10){
  const calls=[];
  t.mock.method(globalThis,'fetch',async url=>{
    const {pathname,searchParams}=new URL(url);
    if(pathname.startsWith('/users/'))return Response.json(profile);
    if(pathname.startsWith('/repos/'))return Response.json({language:'Go'});
    const q=searchParams.get('q');
    const range=q.match(/\d{4}-\d\d-\d\d\.\.\d{4}-\d\d-\d\d/)[0];
    const query={kind:pathname.split('/').pop(),q,range,size:Number(searchParams.get('per_page'))};
    calls.push(query);
    const result=search(query);
    if(result instanceof Response)return result;
    return Response.json({items:[],total_count:1,incomplete_results:false,...result},{headers:{'x-ratelimit-remaining':String(remaining)}});
  });
  return calls;
}
test('Incomplete annual counts are replaced by disjoint quarters before loading further pages',async t=>{
  const calls=organization(t,({kind,range})=>{
    if(kind!=='commits')return;
    if(range===yearRange)return {incomplete_results:true,total_count:1234};
    const date=range.slice(0,10);
    return {total_count:20000+quarters.indexOf(range),items:[true,false].map(hidden=>({
      repository:{private:hidden,full_name:hidden?'team/private':'team/example'},
      commit:{author:{date:date+'T09:00:00Z'},message:hidden?'private message':'Ahora sí funciona'}
    }))};
  });
  const {value:data}=await publicHistory('team',2024).next();
  assert.deepEqual(calls.slice(5).map(x=>x.range),quarters);
  assert.ok(calls.slice(5).every(x=>x.size===100&&x.q.includes('org:team author-date:')&&x.q.endsWith('is:public')));
  assert.equal(data.totals.commits,80006);
  assert.equal(data.sample.partial,true);
  assert.equal(data.sample.loading,true);
  assert.deepEqual(data.sample.incomplete,[]);
  assert.equal(data.sample.commits,4);
  assert.equal(data.phrase.count,4);
  assert.doesNotMatch(JSON.stringify(data),/private/);
});
test('A timed-out quarter can be replaced with months including leap day',async t=>{
  const calls=organization(t,({kind,range})=>{
    if(kind==='commits'&&[yearRange,quarters[0]].includes(range))return {total_count:99,incomplete_results:true};
  });
  const {value:data}=await publicHistory('team',2024).next();
  assert.deepEqual(calls.slice(9).map(x=>x.range),['2024-01-01..2024-01-31','2024-02-01..2024-02-29','2024-03-01..2024-03-31']);
  assert.equal(data.totals.commits,6);
  assert.deepEqual(data.sample.incomplete,[]);
});
test('Insufficient quota or rate limit preserves the annual estimate and marks only that metric',async t=>{
  for(const remaining of [2,10]){
    const calls=organization(t,({kind,range})=>{
      if(kind!=='commits')return;
      if(range===yearRange)return {total_count:895,incomplete_results:true};
      if(range===quarters[1])return new Response(null,{status:429});
    },remaining);
    const {value:data}=await publicHistory('team',2024).next();
    assert.equal(data.totals.commits,895);
    assert.equal(data.sample.partial,true);
    assert.deepEqual(data.sample.incomplete,['commits']);
    assert.equal(calls.length,remaining===2?5:7);
    globalThis.fetch.mock.restore();
  }
});
test('Recounts keep merged PR filters and suppress a ratio with an incomplete denominator',async t=>{
  const calls=organization(t,({q,range})=>{
    if(q.includes('is:merged'))return {total_count:5,incomplete_results:range===yearRange};
    if(q.startsWith('type:pr'))return {total_count:22,incomplete_results:true};
  },2);
  const {value:data}=await publicHistory('team',2024).next();
  assert.deepEqual(data.sample.incomplete,['pullRequests','merged']);
  assert.equal(data.totals.merged,null);
  assert.equal(calls.length,6);
  globalThis.fetch.mock.restore();
  const retry=organization(t,({kind,q,range})=>{
    if(kind==='commits')return {total_count:0};
    if(q.includes('is:merged'))return {total_count:5,incomplete_results:range===yearRange};
    if(q.startsWith('type:pr'))return {total_count:22};
  });
  const complete=await publicSummary('team',2024);
  assert.equal(complete.totals.merged,10);
  assert.equal(complete.sample.partial,false);
  assert.ok(retry.slice(5).every(call=>call.q.startsWith('type:pr is:merged org:team created:')));
});
