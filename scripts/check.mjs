import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root = path.resolve('dist');
const pages = ['index.html','privacy.html'];
const errors = [];
for (const page of pages) {
  const html = await fs.readFile(path.join(root,page),'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) errors.push(`${page}: duplicate IDs`);
  for (const match of html.matchAll(/(?:src|href|data-lightbox)="([^"#]+)(?:#[^"]*)?"/g)) {
    const link = match[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(link)) continue;
    try { await fs.access(path.resolve(root,link)); } catch { errors.push(`${page}: missing local resource ${link}`); }
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    if (!ids.includes(match[1])) errors.push(`${page}: missing anchor #${match[1]}`);
  }
  for (const match of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="[^"]*"/.test(match[0])) errors.push(`${page}: image without alt text`);
  }
}
execFileSync(process.execPath,['--check',path.join(root,'app.js')]);
execFileSync(process.execPath,['--check',path.join(root,'site-utils.js')]);
execFileSync(process.execPath,['--test','tests/site-utils.test.mjs'],{stdio:'inherit'});
JSON.parse(await fs.readFile('vercel.json','utf8'));
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Validated HTML assets, image descriptions, section links, unique IDs, JavaScript syntax and deployment config.');
