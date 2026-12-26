import { phraseSummary, wordsFrom, personality, mockData, milestones } from '../viz/stats.js';
export { wordsFrom, personality, longestStreak, mockData } from '../viz/stats.js';
import { createSign } from 'node:crypto';

const USER = /^[a-zA-Z0-9-]{1,39}$/;
let installation;
class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fields = 'name nameWithOwner isPrivate stargazerCount forkCount pushedAt createdAt primaryLanguage { name color } languages(first:20, orderBy:{field:SIZE,direction:DESC}) { edges { size node { name color } } }';
const query = `query Wrapped($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){login name avatarUrl createdAt contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions totalRepositoryContributions contributionCalendar{weeks{contributionDays{date contributionCount}}} commitContributionsByRepository(maxRepositories:100){repository{${fields}} contributions{totalCount}} repositoryContributions(first:100){nodes{occurredAt repository{isPrivate name}}} pullRequestContributions(first:1,orderBy:{direction:ASC}){nodes{occurredAt pullRequest{repository{isPrivate} title}}}}}}`;

async function github(path, token, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, { ...options, signal: options.signal || AbortSignal.timeout(6000), headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'GitHub-Wrapped', Authorization: `Bearer ${token}`, ...options.headers } });
  if (response.status === 429 || (response.status === 403 && (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after')))) throw new ApiError(429, 'GitHub alcanzó su límite de consultas. Inténtalo de nuevo más tarde.');
  if (response.status === 404) throw new ApiError(path.startsWith('/app/') ? 503 : 404, path.startsWith('/app/') ? 'No encontramos la instalación de la GitHub App. Revisa su configuración.' : 'Usuario no encontrado');
  if (!response.ok) throw new ApiError(502, 'No pudimos consultar GitHub. Revisa la instalación y los permisos de la GitHub App.');
  return response.json();
}
export function appJwt(id,key) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iat: now - 60, exp: now + 540, iss: id })}`;
  const signature = createSign('RSA-SHA256').update(body).sign(key.replace(/\\n/g, '\n'), 'base64url');
  return `${body}.${signature}`;
}
async function token(signal) {
  const { GITHUB_APP_ID: id, GITHUB_APP_PRIVATE_KEY: key, GITHUB_APP_INSTALLATION_ID: install } = process.env;
  if (!id || !key || !install) throw new ApiError(503, 'Falta configurar la GitHub App. Puedes explorar la demo mientras tanto.');
  if (installation?.expires > Date.now() + 60000) return installation.value;
  const result = await github(`/app/installations/${encodeURIComponent(install)}/access_tokens`, appJwt(id,key), { method: 'POST', signal });
  installation = { value: result.token, expires: Date.parse(result.expires_at) };
  return result.token;
}
async function collect(user, year) {
  const signal = AbortSignal.timeout(7500), auth = await token(signal), from = `${year}-01-01T00:00:00Z`, to = `${year}-12-31T23:59:59Z`;
  const result = await github('/graphql', auth, { method: 'POST', signal, body: JSON.stringify({ query, variables: { login: user, from, to } }), headers: { 'Content-Type': 'application/json' } });
  if (result.errors?.length) {
    if (result.errors.some(error => error.type === 'NOT_FOUND')) throw new ApiError(404, 'Usuario no encontrado');
    if (result.errors.some(error => error.type === 'RATE_LIMITED')) throw new ApiError(429, 'GitHub alcanzó su límite de consultas. Inténtalo más tarde.');
    throw new ApiError(502, 'GitHub no pudo completar el resumen. Inténtalo de nuevo más tarde.');
  }
  const profile = result.data?.user;
  if (!profile) throw new ApiError(404, 'Usuario no encontrado');
  if (year < Number(profile.createdAt.slice(0, 4))) throw new ApiError(400, 'El año es anterior a la creación de esta cuenta.');
  const c = profile.contributionsCollection;
  const calendar = c.contributionCalendar.weeks.flatMap(week => week.contributionDays).filter(day => day.date.startsWith(`${year}-`)).map(day => ({ date: day.date, count: day.contributionCount }));
  const allRepos = c.commitContributionsByRepository.filter(item => !item.repository.isPrivate).sort((a, b) => b.contributions.totalCount - a.contributions.totalCount);
  const languageMap = new Map();
  for (const { repository } of allRepos.slice(0, 8)) for (const { size, node } of repository.languages.edges) {
    const item = languageMap.get(node.name) || { name: node.name, color: node.color || '#b9ff66', bytes: 0 };
    item.bytes += size; languageMap.set(node.name, item);
  }
  const languages = [...languageMap.values()].sort((a, b) => b.bytes - a.bytes);
  const repos = allRepos.map(({ repository: r, contributions }) => ({ name: r.nameWithOwner, stars: r.stargazerCount, forks: r.forkCount, commits: contributions.totalCount, language: r.primaryLanguage?.name || 'Sin lenguaje', color: r.primaryLanguage?.color || '#b9ff66', lastPushed: r.pushedAt }));
  // The calendar comes from GraphQL. Page through every public repo for titles and hours.
  const seen=new Set(),commits=[];
  let partial=allRepos.length===100,next=0;
  async function collectRepo(){
    while(next<repos.length&&!signal.aborted){
      const repo=repos[next++];
      const path=repo.name.split('/').map(encodeURIComponent).join('/');
      const local=new Set();
      try{
        for(let page=1;;page++){
          const params=new URLSearchParams({author:user,since:from,until:to,per_page:100,page});
          const batch=await github('/repos/'+path+'/commits?'+params,auth,{signal});
          const before=local.size;
          for(const item of batch){
            if(!item.sha||local.has(item.sha))continue;
            local.add(item.sha);
            if(seen.has(item.sha))continue;
            seen.add(item.sha);
            commits.push({date:item.commit.author?.date,message:item.commit.message.split('\n',1)[0]});
          }
          if(batch.length<100)break;
          if(before===local.size){partial=true;break}
        }
        repo.shas=[...local];
        if(local.size)repo.commits=local.size;
      }catch(error){
        if(error.status===429)throw error;
        partial=true;
      }
    }
  }
  await Promise.all(Array.from({length:Math.min(4,repos.length)},collectRepo));
  repos.sort((a,b)=>b.commits-a.commits);
  partial||=signal.aborted||commits.length!==c.totalCommitContributions;
  const hourHistogram = Array(24).fill(0); let weekends = 0, sampled = 0;
  for (const item of commits) {
    const date = new Date(item.date);
    if (Number.isNaN(date.getTime())) {partial=true;continue;}
    hourHistogram[date.getUTCHours()]++; sampled++;
    if ([0, 6].includes(date.getUTCDay())) weekends++;
  }
  return { user: { login: profile.login, name: profile.name, avatarUrl: profile.avatarUrl, createdAt: profile.createdAt }, year,
    totals: { commits: c.totalCommitContributions, pullRequests: c.totalPullRequestContributions, issues: c.totalIssueContributions, reviews: c.totalPullRequestReviewContributions, newRepos: c.totalRepositoryContributions },
    calendar, languages, repos, ...phraseSummary(commits.map(item => item.message)), commitWords: wordsFrom(commits.map(item => item.message)), hourHistogram,
    timeline: milestones(calendar, repos, c), persona: personality(hourHistogram, weekends, sampled, languages, calendar), sample: { commits: commits.length, weekends, partial, complete:!partial, timezone: 'UTC' } };
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://a-perfectstranger.github.io');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); throw new ApiError(405, 'Usa GET para consultar un resumen.'); }
    const params = new URL(req.url, 'http://localhost').searchParams;
    const user = params.get('user') || '', raw = params.get('year') ?? String(new Date().getUTCFullYear()), year = Number(raw);
    if (!USER.test(user)) throw new ApiError(400, 'Introduce un usuario de GitHub válido (1–39 letras, números o guiones).');
    if (!/^\d{4}$/.test(raw) || year < 2008 || year > new Date().getUTCFullYear()) throw new ApiError(400, 'Elige un año válido entre 2008 y el actual.');
    const data = params.get('mock') === '1' ? mockData(user, year) : await collect(user, year);
    if(!data.sample.partial)res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.statusCode = 200; res.end(JSON.stringify(data));
  } catch (error) {
    res.statusCode = error.status || (error.name === 'TimeoutError' ? 504 : 500);
    if (res.statusCode === 429) res.setHeader('Retry-After', '60');
    res.end(JSON.stringify({ error: error.status ? error.message : 'No pudimos completar el resumen. Inténtalo de nuevo en unos segundos.' }));
  }
}
