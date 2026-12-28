// Cardápio digital de uma loja nova, sem refazer nada.
//   node loja.js nova pasta "Nome da loja" [--modo ver|pedir] [--whatsapp 5541999999999]
//   node loja.js importa pasta produtos.csv      produtos vindos de planilha: nome;categoria;preco;descricao;modelo;cor;alergenos
//   node loja.js confere pasta                   acha erro antes do cliente achar
//   node loja.js modelos                         desenhos 3D e as partes que dá para tirar ou pôr
const fs = require('fs'), path = require('path'), vm = require('vm');
const sai = m => { console.error(m); process.exit(1); };
function motor() {
  for (const ini of [process.env.HUB, __dirname, process.cwd(), 'C:/Outros/Claude Code']) for (let d = ini && path.resolve(ini); d; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Cardapio Digital/site/modelos.js'))) return path.join(d, 'Cardapio Digital/site');
    if (d === path.dirname(d)) break;
  }
  sai('Não achei "Cardapio Digital/site". Defina HUB com o caminho do hub.');
}
const SITE = motor(), arg = process.argv.slice(2), op = n => { const i = arg.indexOf('--' + n); return i < 0 ? undefined : arg.splice(i, 2)[1]; };
const modo = op('modo'), zap = op('whatsapp'), [acao, pasta, extra] = arg;
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const le = p => { const f = path.join(p, 'dados.js'); if (!fs.existsSync(f)) sai('Não achei dados.js em ' + p); const w = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: w }); return w.CARDAPIO; };
const grava = (p, d) => fs.writeFileSync(path.join(p, 'dados.js'), '// Tudo o que muda de uma loja para outra fica aqui.\n// O painel (abra o site com #painel no final do endereço) gera este arquivo pronto.\nwindow.CARDAPIO = ' + JSON.stringify(d, null, 2) + ';\n');
// Abre os desenhos sem navegador, só para saber o nome das partes
function partes(prod) {
  // prod: um produto da loja (o sabor escolhido muda quais partes existem); sem ele, lista todos os desenhos
  const nada = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4194304) : nada(), apply: () => nada(), set: () => true, construct: () => nada() });
  const w = { console: { warn() {}, log() {}, error() {} }, document: { createElement: () => ({ getContext: () => nada(), style: {} }) }, navigator: { userAgent: '' }, performance }; w.window = w.self = w; vm.createContext(w);
  for (const f of ['lib/three.min.js', 'modelos.js', 'modelos-cafe.js']) vm.runInContext(fs.readFileSync(path.join(SITE, f), 'utf8').replace('const MODELOS =', 'const MODELOS = window.MODELOS ='), w);
  const abre = (k, q) => { const p = w.MODELOS[k](q).partes.filter(x => x.id); return { nome: w.NOMES_MODELOS[k], tira: p.filter(x => !x.off && !x.sempre).map(x => x.id), poe: p.filter(x => x.off).map(x => x.id) }; };
  return prod ? prod.map(q => w.NOMES_MODELOS[q.modelo] && abre(q.modelo, q)) : Object.fromEntries(Object.keys(w.NOMES_MODELOS).map(k => [k, abre(k, {})]));
}
function confere(p) {
  const d = le(p), M = partes(d.produtos || []), erros = [], avisos = [], l = d.loja || {}, ids = new Set();
  if (!l.nome) erros.push('a loja está sem nome');
  if (l.modo !== 'ver' && !/^55\d{10,11}$/.test(l.whatsapp || '')) erros.push('WhatsApp precisa ser 55 + DDD + número, só números');
  if (!l.chave) avisos.push('loja.chave vazia: duas lojas abertas no mesmo celular vão misturar as sacolas');
  if (l.exemplo) avisos.push('loja.exemplo ligado: o site mostra o aviso de demonstração');
  if ((l.horario || []).length !== 7) erros.push('horário precisa ter 7 dias, de domingo a sábado');
  (d.produtos || []).forEach((q, i) => {
    const n = q.nome || `produto ${i + 1}`, m = M[i], loc = f => fs.existsSync(path.join(p, f));
    if (!q.id || ids.has(q.id)) erros.push(`${n}: id vazio ou repetido`); ids.add(q.id);
    if (!(q.preco > 0) && l.modo !== 'ver') erros.push(`${n}: sem preço`);
    if (!/^#[0-9a-f]{6}$/i.test(q.cor || '')) erros.push(`${n}: cor precisa ser como #ffb400`);
    if (!d.categorias?.includes(q.categoria)) erros.push(`${n}: a categoria "${q.categoria}" não está na lista`);
    if (q.foto) { if (!/^(data:|https?:)/.test(q.foto) && !loc(q.foto)) erros.push(`${n}: a foto ${q.foto} não existe`); } else if (!m) erros.push(`${n}: não existe o desenho "${q.modelo}"`);
    else { for (const x of q.tirar || []) if (!m.tira.includes(x.id)) avisos.push(`${n}: tirar "${x.id}" não muda o 3D (dá para tirar: ${m.tira.join(', ') || 'nada'})`); for (const x of q.extras || []) if (![...m.poe, ...m.tira].includes(x.id)) avisos.push(`${n}: extra "${x.id}" não aparece no 3D (dá para pôr: ${m.poe.join(', ') || 'nada'})`); }
    if (!q.alergenos) avisos.push(`${n}: sem alergênicos`);
    const v = d.produtos[i - 1]; if (v && v.cor === q.cor) avisos.push(`${n}: mesma cor do produto anterior`);
  });
  for (const e of erros) console.log('ERRO  ' + e); for (const a of avisos) console.log('aviso ' + a);
  console.log(`${(d.produtos || []).length} produtos, ${erros.length} erros, ${avisos.length} avisos.`); return !erros.length;
}
if (acao === 'modelos') for (const [k, m] of Object.entries(partes())) console.log(`${k.padEnd(13)} ${m.nome.padEnd(20)} tirar: ${m.tira.join(' ') || '-'}  pôr: ${m.poe.join(' ') || '-'}`);
else if (acao === 'nova') {
  if (!pasta || !extra) sai('Uso: node loja.js nova pasta "Nome da loja"'); if (fs.existsSync(pasta)) sai('A pasta já existe: ' + pasta); if (modo && !['ver', 'pedir'].includes(modo)) sai('modo é ver ou pedir');
  fs.cpSync(SITE, pasta, { recursive: true }); const d = le(pasta); Object.assign(d.loja, { nome: extra, frase: '', whatsapp: zap || '', pixChave: '', pixNome: '', pixCidade: '', endereco: '', chave: slug(extra) + '.', modo: modo || 'pedir', exemplo: true }); grava(pasta, d);
  console.log(`Criado: ${pasta}\nOs produtos ainda são os de exemplo. Troque com "importa" ou abra index.html#painel. Depois: node loja.js confere ${pasta}`);
} else if (acao === 'importa') {
  const d = le(pasta), M = partes(), CORES = ['#ffb400', '#1fa9b8', '#e03a26', '#b9dd3f', '#7d4fd6', '#ff86ad', '#1c7a4a', '#2f6df6', '#ff7a2f', '#ffd93b'], txt = fs.readFileSync(extra, 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/), sep = txt[0].includes(';') ? ';' : ',';
  const linha = l => { const r = []; let c = '', q = false; for (let i = 0; i < l.length; i++) { if (l[i] === '"') { if (q && l[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (l[i] === sep && !q) { r.push(c.trim()); c = ''; } else c += l[i]; } return [...r, c.trim()]; };
  const cab = linha(txt[0]).map(slug), falta = ['nome', 'categoria', 'preco', 'modelo'].filter(c => !cab.includes(c)); if (falta.length) sai('Faltam as colunas: ' + falta.join(', '));
  const ids = {}; d.produtos = txt.slice(1).filter(l => l.trim()).map((l, i) => {
    const o = Object.fromEntries(linha(l).map((v, k) => [cab[k], v])), b = slug(o.nome), n = ids[b] = (ids[b] || 0) + 1, p = o.preco.replace(/[^\d.,]/g, ''), foto = /\.(jpe?g|png|webp)$/i.test(o.modelo); if (!foto && !M[o.modelo]) sai(`Linha ${i + 2}: não existe o desenho "${o.modelo}". Veja: node loja.js modelos`);
    return { id: n > 1 ? `${b}-${n}` : b, nome: o.nome, categoria: o.categoria, preco: +(p.includes(',') ? p.replace(/\./g, '').replace(',', '.') : p), cor: o.cor || CORES[i % CORES.length], ...(foto ? { foto: o.modelo } : { modelo: o.modelo }), descricao: o.descricao || '', alergenos: o.alergenos || '' }; });
  d.categorias = [...new Set(d.produtos.map(p => p.categoria))]; grava(pasta, d); console.log(d.produtos.length + ' produtos importados.'); confere(pasta);
} else if (acao === 'confere') process.exit(pasta && confere(pasta) ? 0 : 1);
else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 5).map(l => l.slice(3)).join('\n'));
