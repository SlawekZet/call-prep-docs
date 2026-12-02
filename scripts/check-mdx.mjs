// Compile every page Mintlify builds (each .md and .mdx file not listed in
// .mintignore) with @mdx-js/mdx, the parser Mintlify builds pages with. One
// page that does not compile stops the Mintlify deploy, and Mintlify does not
// build pull requests, so this is the check before merge.
//
//   npm install --no-save @mdx-js/mdx@3.1.1 remark-gfm@4.0.1
//   node scripts/check-mdx.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { compile } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';

const root = process.argv[2] ?? process.cwd();

// shortcut: .mintignore is read as plain paths and folders ending in "/", no
// wildcards; a wildcard fails the run so the check is never quietly wrong.
let ignored = [];
try {
  ignored = readFileSync(join(root, '.mintignore'), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.replace(/^\//, ''));
} catch {
  // No .mintignore: Mintlify builds every page.
}
const wildcard = ignored.find((p) => /[*?[!]/.test(p));
if (wildcard) throw new Error(`.mintignore pattern "${wildcard}" has a wildcard, which this check does not read`);
const isIgnored = (rel) =>
  ignored.some((p) => (p.endsWith('/') ? rel.startsWith(p) : rel === p || (!p.includes('/') && rel.split('/').pop() === p)));

const pages = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const path = join(dir, name);
    const rel = relative(root, path).replace(/\\/g, '/');
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.mdx?$/.test(name) && !isIgnored(rel)) pages.push(rel);
  }
};
walk(root);

// A GitHub annotation ends at a newline, so the message is escaped.
const annotation = (text) => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

let failed = 0;
for (const file of pages) {
  // Blank the frontmatter out instead of cutting it, so line numbers match the file.
  const source = readFileSync(join(root, file), 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, (m) => m.replace(/[^\n]/g, ''));
  try {
    await compile(source, { remarkPlugins: [remarkGfm] });
  } catch (error) {
    failed++;
    const { line = 1, column = 1 } = error.place?.start ?? error.place ?? {};
    const reason = String(error.reason ?? error.message);
    console.log(`${file}:${line}:${column}  ${reason}`);
    if (process.env.GITHUB_ACTIONS) console.log(`::error file=${file},line=${line},col=${column}::${annotation(reason)}`);
  }
}
console.log(`${pages.length} pages checked, ${failed} failed`);
process.exit(failed ? 1 : 0);
