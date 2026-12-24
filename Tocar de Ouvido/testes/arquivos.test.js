import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { NOME } from '../site/js/marca.js';
import { FALAS } from '../site/js/falas.js';
const site = new URL('../site/', import.meta.url);
const ler = a => readFileSync(new URL(a, site), 'utf8');

test('o nome é o mesmo em todo lugar', () => {
  assert.ok(ler('index.html').includes(`<title>${NOME}</title>`));
  assert.equal(JSON.parse(ler('manifest.webmanifest')).name, NOME);
});
test('toda fala tem gravação', () => {
  assert.deepEqual(Object.keys(JSON.parse(ler('audio/voz/indice.json'))).sort(), Object.keys(FALAS).sort());
});
test('o modo sem internet guarda todos os módulos e arquivos existentes', () => {
  const sw = ler('sw.js');
  for (const f of readdirSync(new URL('js/', site))) assert.ok(sw.includes(`'${f.replace('.js', '')}'`), f);
  for (const [, a] of sw.matchAll(/'((?:fontes|icones|audio)\/[^'`]+)'/g)) assert.ok(existsSync(new URL(a, site)), a);
});
