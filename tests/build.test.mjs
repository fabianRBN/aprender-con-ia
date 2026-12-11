import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
test('La entrega es autónoma y usa rutas relativas para GitHub project Pages',async()=>{
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.ok(html.includes('lang="es"'));assert.ok(html.includes('./app/app.js'));assert.ok(!/https?:\/\//.test(html));
  const js=await readFile(new URL('../dist/app/app.js',import.meta.url),'utf8');assert.ok(!js.includes('window.openai'));assert.ok(!js.includes('Tweak'));
  for(const f of ['.nojekyll','sw.js','assets/lucide.min.js','assets/icon.svg','manifest.webmanifest','version.json'])assert.ok((await stat(new URL('../dist/'+f,import.meta.url))).size>=0);
  assert.ok(!(await readFile(new URL('../dist/sw.js',import.meta.url),'utf8')).includes('__BUILD_VERSION__'));
});
