import test from 'node:test';
import assert from 'node:assert/strict';
import { publicHistory, publicSummary } from '../viz/public.js';
import { activity, commitPages, interval } from '../viz/history.js';
import { insights } from '../viz/timeline.js';

function commit(i,day,name='org/alpha',message='Cambio inicial'){
  return {sha:String(i),repository:{private:false,full_name:name},
    commit:{author:{date:day+'T11:00:00Z'},message}};
}
function fixture(t,search){
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const {pathname,searchParams}=new URL(url);
    assert.equal(options.credentials,'omit');
    if(pathname.startsWith('/users/'))return Response.json({type:'Organization',login:'org',created_at:'2010-01-01'});
    if(pathname.startsWith('/repos/'))return Response.json({language:'Go'});
    if(pathname!=='/search/commits')return Response.json({total_count:0,incomplete_results:false,items:[]});
    const q=searchParams.get('q');
    assert.match(q,/^org:org author-date:.* is:public$/);
    assert.equal(searchParams.get('per_page'),'100');
    const page=Number(searchParams.get('page')||1);
    return search(page,q.split(' ')[1].slice(12));
  });
}

test('Commits after page one change UTC streaks, phrases and the repository ranking, including the last page',async t=>{
  const calls=[];
  const records=Array.from({length:201},(_,i)=>commit(i,i<100?'2024-02-28':i<200?'2024-02-29':'2024-03-01',
    i<100?'org/alpha':'org/beta',i<100?'Cambio inicial':'Prueba final'));
  fixture(t,page=>{
    calls.push(page);
    return Response.json({total_count:201,items:records.slice((page-1)*100,page*100),incomplete_results:false});
  });
  const updates=[];
  for await(const result of publicHistory('org',2024))updates.push(result);
  assert.deepEqual(calls,[1,2,3]);
  const [first,full]=updates;
  assert.equal(first.sample.loading,true);
  assert.equal(first.hourHistogram[11],100);
  assert.equal(full.hourHistogram[11],201);
  assert.equal(full.sample.complete,true);
  assert.equal(full.sample.partial,false);
  assert.equal(insights(full).streak,3);
  assert.deepEqual(full.calendar.map(d=>d.count),[100,100,1]);
  assert.deepEqual(full.phrase,{text:'Prueba final',count:101});
  assert.deepEqual(full.repos.map(r=>r.commits),[101,100]);
  assert.equal(full.repos[0].name,'org/beta');
  assert.equal(full.repos[0].shas.length,101);
  assert.equal(first.repos[0].shas.length,100);
  assert.ok(full.repos[0].shas.includes('200'));
});

test('A simulated large organization spans all 366 days, exceeds 1,000 results and retains more than 60 repos',async t=>{
  const start=Date.parse('2024-01-01'),size=45279;
  const days=Array.from({length:366},(_,i)=>new Date(start+i*86400000).toISOString().slice(0,10));
  const records=Array.from({length:size},(_,i)=>commit(i,days[Math.floor(i*366/size)],'org/project-'+i%87,
    i<size/2?'Primer tramo':'Segundo tramo'));
  let pages=0;
  fixture(t,(page,range)=>{
    assert.ok(page<=10);
    const [from,to]=range.split('..').map(date=>days.indexOf(date));
    assert.ok(from>=0&&to>=from);
    const first=Math.ceil(from*size/366),end=Math.ceil((to+1)*size/366);
    pages++;
    return Response.json({total_count:end-first,incomplete_results:false,
      items:records.slice(first+(page-1)*100,Math.min(first+page*100,end))});
  });
  const data=await publicSummary('org',2024);
  assert.ok(pages>450);
  assert.equal(data.sample.complete,true);
  assert.equal(data.sample.commits,size);
  assert.equal(data.calendar.length,366);
  assert.equal(insights(data).streak,366);
  assert.equal(data.repos.length,87);
  assert.equal(data.repos.reduce((n,r)=>n+r.commits,0),size);
  assert.deepEqual(data.phrase,{text:'Primer tramo',count:22640});
});

test('More than 1,000 commits in one day are split by UTC seconds without overlapping boundaries',async()=>{
  const from=Date.UTC(2024,1,29)/1000,until=from+86400;
  const pages=[];
  const result={total_count:1700,items:[]};
  for await(const batch of commitPages(2024,{items:[],slices:[{from,until,result}]},async range=>{
    pages.push(range);return {total_count:0,items:[]};
  }))assert.ok(batch);
  assert.deepEqual(pages,['2024-02-29T00:00:00Z..2024-02-29T11:59:59Z','2024-02-29T12:00:00Z..2024-02-29T23:59:59Z']);
  assert.equal(interval(from,until),'2024-02-29..2024-02-29');
});

test('Duplicate pages, private records and dates outside the year never inflate activity',()=>{
  const data=activity(2024);
  const record=commit(1,'2024-03-01');
  record.commit.author.date='2024-03-01T01:30:00+03:00';
  data.add([record,record,commit(1,'2024-02-29','org/beta'),commit(4,'2023-01-01'),
    {...commit(2,'2024-03-01'),repository:{private:true,full_name:'org/hidden'}}]);
  assert.equal(data.messages.length,2);
  assert.equal(data.days.get('2024-02-29'),2);
});

test('A failed continuation retains earlier records and marks coverage as partial',async t=>{
  fixture(t,page=>page===1?Response.json({total_count:160,items:Array.from({length:100},(_,i)=>commit(i,'2024-01-01'))}):new Response(null,{status:422}));
  const data=await publicSummary('org',2024);
  assert.equal(data.totals.commits,160);
  assert.equal(data.sample.commits,100);
  assert.equal(data.sample.complete,false);
  assert.equal(data.sample.loading,false);
  assert.equal(data.sample.partial,true);
});

test('A quota pause can be cancelled without another GitHub request',async t=>{
  const controller=new AbortController();
  let calls=0;
  fixture(t,()=>{
    calls++;
    return Response.json({total_count:110,items:Array.from({length:100},(_,i)=>commit(i,'2024-01-01'))},
      {headers:{'x-ratelimit-remaining':'0'}});
  });
  const stream=publicHistory('org',2024,controller.signal,({state})=>{
    if(state==='waiting')controller.abort();
  });
  await stream.next();
  await assert.rejects(stream.next(),{name:'AbortError'});
  assert.equal(calls,1);
});
