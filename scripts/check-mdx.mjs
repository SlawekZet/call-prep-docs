// Compile every .mdx page with @mdx-js/mdx, the parser Mintlify builds pages
// with. One page that does not compile stops the whole Mintlify deploy, and
// Mintlify does not build pull requests, so this is the check before merge.
//
//   npm install --no-save @mdx-js/mdx@3.1.1 remark-gfm@4.0.1
//   node scripts/check-mdx.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { compile } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';

const root = process.argv[2] ?? process.cwd();
const pages = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.mdx')) pages.push(path);
  }
};
walk(root);

// A GitHub annotation ends at a newline, so the message is escaped.
const annotation = (text) => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

let failed = 0;
for (const page of pages) {
  // Blank the frontmatter out instead of cutting it, so line numbers match the file.
  const source = readFileSync(page, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, (m) => m.replace(/[^\n]/g, ''));
  try {
    await compile(source, { remarkPlugins: [remarkGfm] });
  } catch (error) {
    failed++;
    const file = relative(root, page).replace(/\\/g, '/');
    const { line = 1, column = 1 } = error.place?.start ?? error.place ?? {};
    const reason = String(error.reason ?? error.message);
    console.log(`${file}:${line}:${column}  ${reason}`);
    if (process.env.GITHUB_ACTIONS) console.log(`::error file=${file},line=${line},col=${column}::${annotation(reason)}`);
  }
}
console.log(`${pages.length} pages checked, ${failed} failed`);
process.exit(failed ? 1 : 0);
