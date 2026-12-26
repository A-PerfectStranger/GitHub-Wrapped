// Sync the repository's About panel without removing unrelated topics.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const {description,homepage,keywords}=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
try {
  execFileSync('gh',['repo','edit','A-PerfectStranger/GitHub-Wrapped',
    '--description',description,'--homepage',homepage,'--add-topic',keywords.join(',')],{stdio:'inherit'});
} catch {
  console.error('Para editar la ficha se necesita GitHub CLI con permisos de administración en el repositorio.');
  process.exitCode=1;
}
