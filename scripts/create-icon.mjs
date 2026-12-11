import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(await readFile(new URL('../vendor/lucide.min.js', import.meta.url), 'utf8'), ctx);
const nodes = ctx.lucide.icons.Sprout.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k,v]) => `${k}="${v}"`).join(' ')}/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#176d51"/><g transform="translate(10 10) scale(1.833333)" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${nodes}</g></svg>`;
await writeFile(new URL('../public/assets/icon.svg', import.meta.url), svg+'\n');
