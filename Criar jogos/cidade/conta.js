// O que fica guardado: moedas, monstros, equipes, itens, troféus, missões e laboratório.
import { FAM, KEYS, MAX, novo, xpDe, melhorado, MISSOES, POR_BAIRRO, NIVEL, preco } from './dados.js';
const CHAVE = 'cidade-da-lua-2', zero = () => ({ moedas: 60, monstros: [], equipes: [[], [], []], eq: 0, amostras: {}, soro: 0, chips: {}, trofeus: 0, visto: {}, tem: {}, conta: {}, feitas: [], lab: [], lojas: {}, dia: 1, relogio: 0, rivais: {}, bolsa: 0, comecou: false });
// no aplicativo de Android quem guarda é a parte em Rust; no navegador, o próprio navegador
const N = window.Nativo, /* monstros guardados pela versão antiga */ completa = m => { if (m.pg != null) return; const falta = m.nv - 1 - (m.pontos || 0) - Object.values(m.up).reduce((a, b) => a + b, 0), u = melhorado(Math.max(0, falta) + 1); for (const q in u) m.up[q] += u[q]; m.pg = Math.max(0, m.nv - 1 - m.g.reduce((a, b) => a + b - 1, 0)); }; export let S = zero(); try { S = { ...S, ...JSON.parse((N ? N.le() : localStorage.getItem(CHAVE)) || '{}') }; S.monstros.forEach(completa); } catch { }
export const guarda = () => { const s = JSON.stringify(S); try { N ? N.guarda(s) : localStorage.setItem(CHAVE, s); } catch { } }, recomeca = () => { S = zero(); guarda(); };
const ouvintes = []; export const aoMudar = f => ouvintes.push(f), mudou = () => { guarda(); ouvintes.forEach(f => f()); };
export const sorte = l => l[Math.floor(Math.random() * l.length)], acha = id => S.monstros.find(m => m.id === id), equipe = () => S.equipes[S.eq].map(acha).filter(Boolean), aberto = n => n <= S.trofeus + 1;
export const dinheiro = n => { S.moedas = Math.max(0, S.moedas + n); mudou(); };
export const conta = (q, n = 1) => { S.conta[q] = (S.conta[q] || 0) + n; mudou(); };
export const andamento = m => { const [, q] = m; return q === 'monstros' ? S.monstros.length : q === 'tipos' ? new Set(S.monstros.map(x => x.k)).size : q === 'trofeu' ? S.trofeus : S.conta[q] || 0; };
export const ativas = () => MISSOES.map((m, i) => [m, i]).filter(([, i]) => !S.feitas.includes(i)).slice(0, 4), prontas = () => ativas().filter(([m]) => andamento(m) >= m[2]).length;
export const viu = (k, f) => { S.visto[k + f] = 1; };
export function ganhaMonstro(k, f = 1, nv = 1) { const m = novo(k, f, nv); m.up = melhorado(nv); m.pg = nv - 1; S.monstros.push(m); viu(k, f); S.tem[k + f] = 1; const e = S.equipes[S.eq]; if (e.length < 3) e.push(m.id); mudou(); return m; }
export function tira(m) { S.monstros = S.monstros.filter(x => x !== m); S.equipes = S.equipes.map(e => e.filter(i => i !== m.id)); mudou(); }
// a experiência da luta cai numa bolsa e o jogador escolhe quem recebe; previa mostra como fica antes de entregar
export const previa = (m, n) => { let { nv, xp } = m; xp += n; while (nv < MAX && xp >= xpDe(nv)) xp -= xpDe(nv++); return { nv, xp: nv >= MAX ? 0 : xp }; };
export function daXp(quem) { const n = Math.floor(S.bolsa / quem.length), subiu = []; if (!quem.length) return subiu; for (const m of quem) { const q = previa(m, n), d = q.nv - m.nv; Object.assign(m, q); if (d) { m.pontos += d; m.pg += d; S.conta.nivel = (S.conta.nivel || 0) + d; subiu.push(m); } } S.bolsa = 0; mudou(); return subiu; }
// lojas mudam o que vendem a cada dia do jogo
export function vitrine(n) { const c = S.lojas[n]; if (c && c.dia === S.dia) return c.itens; const pool = POR_BAIRRO[n], itens = []; for (const k of [...pool].sort(() => Math.random() - .5).slice(0, 3)) { const f = n > 2 && Math.random() < .25 ? 2 : 1; itens.push({ k, f, nv: Math.max(f > 1 ? 7 : 1, NIVEL[n] - 1), preco: Math.round(preco(k, f) * (1 + (n - 1) * .18) / 10) * 10, foi: 0 }); } S.lojas[n] = { dia: S.dia, itens }; guarda(); return itens; }
// time do adversário: o dono e os companheiros do bairro
export function timeRival(n, bairro, i) { const [k, f] = n.split('-'), v = S.rivais[n] || 0, base = NIVEL[bairro] + Math.min(4, v), q = bairro === 1 ? Math.min(3, S.equipes[S.eq].length, 1 + (i > 1) + (v > 1)) : 2 + (i % 2) + (v > 0 && i % 2 === 0); const pool = POR_BAIRRO[bairro].filter(x => x !== k), t = []; for (let j = 0; j < q - 1; j++) { const p = pool[(i + j + v) % pool.length], nv = base + (j % 2); t.push([p, nv >= 14 ? 3 : nv >= 8 ? 2 : 1, nv]); } t.push([k, +f, Math.max(base + (bairro > 1 ? 1 : 0), 1)]); return t; }
