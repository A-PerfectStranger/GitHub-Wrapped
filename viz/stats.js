const STOP = new Set('the and for with from this that into add added update updated fix fixed feat chore refactor docs test tests merge pull request branch commit initial remove removed changes change use using de del la las los el en con por para una uno que un se al es y a o to of in on is it as at be by or an new'.split(' '));
export function wordsFrom(messages) {
  const counts = new Map();
  for (const message of messages) {
    const line = message.split('\n')[0].toLowerCase().replace(/https?:\/\/\S+|\b[0-9a-f]{7,}\b/gi, ' ').replace(/^\w+(\([^)]*\))?!?:\s*/, ' ');
    for (const word of line.match(/[\p{L}]+/gu) || []) if (word.length >= 3 && !STOP.has(word)) counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts].map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word)).slice(0, 60);
}
export function longestStreak(calendar) {
  let length = 0, best = { count: 0, date: '' }, previous;
  for (const day of calendar) {
    length = day.count > 0 ? (previous && Date.parse(day.date) - Date.parse(previous) === 86400000 ? length : 0) + 1 : 0;
    if (length > best.count) best = { count: length, date: day.date };
    previous = day.date;
  }
  return best;
}
export function personality(hours, weekends, sampled, languages, calendar) {
  const fraction = hours.reduce((sum, value, hour) => sum + ((hour >= 22 || hour <= 4) ? value : 0), 0) / sampled;
  const early = hours.slice(5, 10).reduce((a, b) => a + b, 0) / sampled;
  const bytes = languages.reduce((sum, item) => sum + item.bytes, 0);
  const count = languages.filter(item => item.bytes / bytes > .05).length;
  const streak = longestStreak(calendar).count;
  if (fraction > .4) return { title: 'Búho nocturno', reason: `${Math.round(fraction * 100)}% de los commits analizados entre las 22:00 y las 04:59 UTC.` };
  if (early > .4) return { title: 'Madrugador', reason: `${Math.round(early * 100)}% de los commits analizados entre las 05:00 y las 09:59 UTC.` };
  if (weekends / sampled > .45) return { title: 'Maratonista de fines de semana', reason: `${Math.round(weekends / sampled * 100)}% de los commits analizados en sábado o domingo (UTC).` };
  if (count >= 5) return { title: 'Políglota', reason: `${count} lenguajes superan el 5% de los bytes analizados.` };
  if (streak >= 30) return { title: 'Imparable', reason: `${streak} días seguidos con contribuciones.` };
  return { title: 'Constructor', reason: 'Cada contribución es otra pieza de algo que antes no existía.' };
}
export function milestones(calendar, repos, collection) {
  const active = calendar.filter(day => day.count);
  if (!active.length) return [];
  const first = active[0], peak = active.reduce((a, b) => b.count > a.count ? b : a), streak = longestStreak(calendar);
  const months = new Map();
  for (const day of active) { const month = day.date.slice(0, 7); months.set(month, (months.get(month) || 0) + day.count); }
  const best = [...months].sort((a, b) => b[1] - a[1])[0];
  const items = [
    { date: first.date, type: 'start', title: 'El primer paso', detail: 'Tu primer día con contribuciones del año.' },
    { date: peak.date, type: 'peak', title: 'Un día fuera de serie', detail: `${peak.count} contribuciones en un solo día.` },
    { date: `${best[0]}-01`, type: 'month', title: 'Tu mejor mes', detail: `${best[1]} contribuciones. El ritmo era otro.` },
    { date: streak.date, type: 'streak', title: 'Sin soltar el teclado', detail: `${streak.count} días seguidos con contribuciones.` }
  ];
  if (repos.length) items.push({ date: active.at(-1).date, type: 'repo', title: 'Tu centro de gravedad', detail: `${repos[0].name} · ${repos[0].commits} commits en el año.` });
  const pr = collection?.pullRequestContributions?.nodes?.[0];
  if (pr && !pr.pullRequest.repository.isPrivate) items.push({ date: pr.occurredAt.slice(0, 10), type: 'pr', title: 'Tu primer pull request', detail: pr.pullRequest.title });
  const created = collection?.repositoryContributions?.nodes?.filter(item => !item.repository.isPrivate).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))[0];
  if (created) items.push({ date: created.occurredAt.slice(0, 10), type: 'new', title: 'Una nueva idea', detail: `Creaste ${created.repository.name}.` });
  return items.sort((a, b) => a.date.localeCompare(b.date));
}
export function mockData(user, year) {
  const end = year === new Date().getUTCFullYear() ? new Date().toISOString().slice(0, 10) : `${year}-12-31`;
  const calendar = []; let day = new Date(`${year}-01-01T00:00:00Z`), i = 0;
  while (day.toISOString().slice(0, 10) <= end) { calendar.push({ date: day.toISOString().slice(0, 10), count: (++i % 11 === 0 ? 0 : (i * 7) % 13) }); day.setUTCDate(day.getUTCDate() + 1); }
  const languages = [{ name: 'JavaScript', color: '#f1e05a', bytes: 58000 }, { name: 'Python', color: '#3572A5', bytes: 26000 }, { name: 'CSS', color: '#563d7c', bytes: 16000 }];
  const repos = ['orbital', 'tiny-tools', 'after-hours', 'readme-garden', 'side-quest', 'dotfiles', 'weekend-lab', 'first-light'].map((name, index) => ({ name: `${user}/${name}`, stars: 136 - index * 17, forks: 21 - index * 3, commits: 310 - index * 36, lines: { additions: 8154 - index * 1023, deletions: 2907 - index * 356 }, language: languages[index % 3].name, color: languages[index % 3].color, lastPushed: new Date(Math.max(Date.UTC(year, 0, 1), Date.parse(end) - index * 14 * 86400000)).toISOString() }));
  const hourHistogram = [26, 19, 12, 9, 4, 2, 1, 1, 2, 3, 5, 7, 4, 3, 5, 7, 8, 11, 12, 8, 8, 14, 23, 31];
  // Distribute all demo commits across hours, keeping the same daily rhythm.
  const annual=repos.reduce((sum,repo)=>sum+repo.commits,0);
  const weight=hourHistogram.reduce((a,b)=>a+b);
  let cumulative=0,sampled=0;
  for(const [hour,count] of hourHistogram.entries()){
    cumulative+=count;
    const next=Math.round(cumulative*annual/weight);
    hourHistogram[hour]=next-sampled;
    sampled=next;
  }
  const weekends=Math.round(annual*40/weight);
  const phrases=[{text:'ahora sí funciona',count:18},{text:'ajusta las órbitas',count:11},{text:'mejora el contraste',count:7},{text:'prueba en móvil',count:4}];
  return { user: { login: user, name: 'Explorador del código', avatarUrl: './assets/demo.svg', createdAt: '2008-01-01T00:00:00Z' }, year, totals: { commits: annual, pullRequests: 86, merged: 72, issues: 34, reviews: 57, newRepos: 8 }, calendar, languages, repos,
    phrase:phrases[0], phrases,
    commitWords: ['orbit', 'design', 'release', 'components', 'accessibility', 'explore', 'performance', 'galaxy', 'styles', 'keyboard', 'deploy', 'readme', 'responsive', 'colors', 'cache', 'public', 'search', 'motion'].map((word, index) => ({ word, count: 60 - index * 3 })),
    hourHistogram, timeline: milestones(calendar, repos), persona: personality(hourHistogram, weekends, sampled, languages, calendar), sample: { commits: sampled, weekends, partial: false, timezone: 'UTC' } };
}

export {commonPhrase,phraseSummary} from './wordcloud.js';
