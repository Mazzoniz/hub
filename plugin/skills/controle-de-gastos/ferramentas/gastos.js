// Cuida das duas versões do Controle de Gastos sem misturar dados pessoais.
//   node gastos.js publica "com meus dados.html" "Controle de Gastos.html"    gera a versão pública a partir da pessoal
//   node gastos.js atualiza "Controle de Gastos.html" "com meus dados.html"   leva o programa novo para a pessoal, mantendo os dados
//   node gastos.js confere arquivo.html                                       programa sem erro? tem dado pessoal?
const fs = require('fs'), vm = require('vm'), path = require('path');
const sai = m => { console.error(m); process.exit(1); };
const VAZIO = { seed: '[{"nome":"15","salario":{},"itens":[]},{"nome":"30","salario":{},"itens":[]}]', config: '{nome:"",pronomes:"Masculinos",metaNome:"Minha meta",metaValor:0,reservaMeta:0,diaInicio:1}', notas: '""' };
// acha onde termina o valor, respeitando aspas, chaves e colchetes
function valor(s, i) {
  let n = 0, a = '';
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (a) { if (c === '\\') k++; else if (c === a) { a = ''; if (!n) return k + 1; } continue; }
    if (c === '"' || c === "'" || c === '`') a = c; else if ('[{('.includes(c)) n++; else if (']})'.includes(c)) { if (--n === 0) return k + 1; }
  }
  sai('Não entendi o arquivo: valor sem fim.');
}
function partes(s) {
  const acha = (txt, de = 0) => { const i = s.indexOf(txt, de); if (i < 0) sai(`Não achei "${txt}" no arquivo. É mesmo o Controle de Gastos?`); return i + txt.length; };
  const p = {}, poe = (n, i) => { while (s[i] === ' ') i++; p[n] = [i, valor(s, i)]; };
  const d = acha('function defaultState(){'); poe('seed', acha('const SEED_BLOCOS =')); poe('config', acha('config:', d)); poe('notas', acha('notas:', d));
  return p;
}
const pega = s => Object.fromEntries(Object.entries(partes(s)).map(([k, [a, b]]) => [k, s.slice(a, b)]));
const troca = (s, novo) => Object.entries(partes(s)).sort((x, y) => y[1][0] - x[1][0]).reduce((t, [k, [a, b]]) => t.slice(0, a) + novo[k] + t.slice(b), s);
const js = t => vm.runInNewContext('(' + t + ')', {});
const igual = (a, b) => JSON.stringify(js(a)) === JSON.stringify(js(b));
function sintaxe(s) { for (const m of s.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)) try { new vm.Script(m[1]); } catch (e) { sai('O programa está com erro: ' + e.message); } }
const pessoal = s => Object.entries(pega(s)).filter(([k, v]) => !igual(v, VAZIO[k])).map(([k]) => ({ seed: 'parcelas e salários', config: 'nome e metas', notas: 'anotações' }[k]));
// nomes e valores pessoais que não podem sobrar em nenhum outro canto do arquivo
function segredos(s) { const p = pega(s), r = new Set(), c = js(p.config), v = js(VAZIO.config); for (const b of js(p.seed)) for (const i of b.itens) if (i.nome?.length > 3) r.add(i.nome); for (const k of ['nome', 'metaNome']) if (c[k]?.length > 2 && c[k] !== v[k]) r.add(c[k]); for (const l of js(p.notas).split('\n')) if (l.trim().length > 5) r.add(l.trim()); return [...r]; }
const le = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : sai('Não achei: ' + f);
function grava(f, s) { sintaxe(s); if (fs.existsSync(f)) fs.copyFileSync(f, f.replace(/\.html$/, '') + '.antes com meus dados.html'); fs.writeFileSync(f, s); }   // o nome da cópia fica fora do Git
const [, , acao, a, b] = process.argv;
if (acao === 'publica' && b) {
  const s = le(a), n = troca(s, VAZIO), sobra = segredos(s).filter(x => n.includes(x));
  if (sobra.length) sai(`Parei: ${sobra.length} texto(s) pessoal(is) ainda aparecem no programa, fora do bloco de dados. Nada foi gravado.`);
  grava(b, n); console.log('Versão pública pronta, sem dados pessoais: ' + b);
} else if (acao === 'atualiza' && b) {
  if (pessoal(le(a)).length) sai('O primeiro arquivo tem que ser a versão pública (sem dados).');
  grava(b, troca(le(a), pega(le(b)))); console.log('Versão pessoal atualizada, com os seus dados mantidos: ' + b);
} else if (acao === 'confere' && a) { const s = le(a), p = pessoal(s); sintaxe(s); console.log('Programa sem erro. ' + (p.length ? 'TEM dados pessoais (' + p.join(', ') + '): não envie para o GitHub.' : 'Sem dados pessoais: pode enviar.')); if (p.length) process.exit(2); }
else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 4).map(l => l.slice(3)).join('\n'));
