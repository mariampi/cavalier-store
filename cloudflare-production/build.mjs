import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');
const revision = process.argv[2] || 'HEAD';
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 64 * 1024 * 1024 });
const sha = git('rev-parse', '--verify', revision + '^{commit}').toString().trim();
const files = git('ls-tree', '-r', '--name-only', '-z', sha).toString().split('\0').filter(Boolean);
const allowed = new Set(['.html','.css','.js','.jpg','.jpeg','.png','.svg','.webp','.ico','.xml']);
const assets = files.filter(f => allowed.has(extname(f).toLowerCase()) && (!f.includes('/') || f.startsWith('images/')));
for (const required of ['index.html','journal.html','shop.html','affiliate.html','contact.html']) if (!assets.includes(required)) throw Error('Missing ' + required);
const output = join(here, 'public');
if (existsSync(output)) throw Error('public already exists; move the previous generated folder aside before rebuilding.');
mkdirSync(output);
for (const file of assets) {
  const target = resolve(output, file);
  if (!target.startsWith(output + (process.platform === 'win32' ? '\\' : '/'))) throw Error('Path outside public');
  mkdirSync(dirname(target), { recursive:true });
  writeFileSync(target, git('show', sha + ':' + file));
}
console.log(JSON.stringify({ source: sha, files: assets.length, output }));
