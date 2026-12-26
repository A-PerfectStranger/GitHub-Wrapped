// Search doesn't include line counts. Read only explicitly selected commits and
// keep just the two counters. Leave quota for the next profile and its metadata.
const cache=new Map();
let resumeAt=0;
export async function countLines(repo,signal,report){
  if(repo.lines){report({...repo.lines,count:repo.commits,done:true});return}
  const sums={additions:0,deletions:0,count:0};
  const pending=[];
  function add(stats){
    sums.additions+=stats.additions;
    sums.deletions+=stats.deletions;
    sums.count++;
  }
  for(const sha of new Set(repo.shas)){
    const key=repo.name+'@'+sha;
    if(cache.has(key))add(cache.get(key));
    else if(/^[a-f0-9]{40,64}$/i.test(sha))pending.push({sha,key});
  }
  const update=done=>report({...sums,done,limited:Date.now()<resumeAt});
  update(false);
  let next=0;
  async function worker(){
    while(!signal.aborted&&next<pending.length&&Date.now()>=resumeAt){
      const {key,sha}=pending[next++];
      try{
        const response=await fetch('https://api.github.com/repos/'+repo.name+'/commits/'+sha+'?per_page=1',{
          credentials:'omit',signal:AbortSignal.any([signal,AbortSignal.timeout(8000)])
        });
        const remaining=response.headers.get('x-ratelimit-remaining');
        if([403,429].includes(response.status)||remaining!==null&&Number(remaining)<=10){
          resumeAt=Math.max(resumeAt,Date.now()+60000,Number(response.headers.get('x-ratelimit-reset'))*1000);
        }
        if(!response.ok)continue;
        const {stats}=await response.json();
        if(![stats?.additions,stats?.deletions].every(n=>Number.isSafeInteger(n)&&n>=0))continue;
        cache.set(key,stats);
        add(stats);
        if(!signal.aborted)update(false);
      }catch{return}
    }
  }
  await Promise.all([worker(),worker()]);
  if(!signal.aborted)update(true);
}
