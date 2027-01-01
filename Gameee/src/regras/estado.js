// O jogo guardado e as regras do mundo: dinheiro, loja, quem aparece, missões e taças. Nada aqui depende de tela.
import { ESPECIES, RARO } from '../dados/especies.js';
import { TACAS, SELVAGEM, LOJAS, GENTE } from '../dados/mapa.js';
import { novo, ganhaXp, podeEvoluir } from './bicho.js';
export const DESCANSO = 0.4; // entre lutas da taça volta só esta parte da vida
export const DIA = 480; // segundos de um dia
export const inicial = () => ({ v: 1, ouro: 120, criaturas: [], time: [], vistas: {}, tidas: {}, tacas: 0, hora: 9, dia: 1, pos: null, venceu: {}, azar: {}, vendido: {}, achados: {}, feitas: {}, vitorias: 0, final: 0, som: 1 });
export const noite = (S) => S.hora >= 18.5 || S.hora < 6;
export const equipe = (S) => S.time.map((id) => S.criaturas.find((c) => c.id === id)).filter(Boolean);
export const ver = (S, esp, est) => { S.vistas[esp] = Math.max(S.vistas[esp] || 0, est); };
export function guarda(S, b) { S.criaturas.push(b); if (S.time.length < 3) S.time.push(b.id); marca(S, b); return b; }
export const marca = (S, b) => { ver(S, b.esp, b.estagio); S.tidas[b.esp] = Math.max(S.tidas[b.esp] || 0, b.estagio); };
export const sorteia = (tab, r = Math.random) => { let k = r() * Object.values(tab).reduce((a, b) => a + b, 0); for (const e in tab) if ((k -= tab[e]) < 0) return e; return Object.keys(tab)[0]; };
export function selvagem(S, zona, r = Math.random) { const z = SELVAGEM[zona], n = z.nivel[0] + Math.floor(r() * (z.nivel[1] - z.nivel[0] + 1)); return novo(sorteia(noite(S) ? z.noite : z.dia, r), n); }
// chance de a criatura vencida seguir você; cada recusa da mesma espécie aumenta a próxima
export const chance = (S, esp) => Math.min(1, RARO[ESPECIES[esp].raro].segue + (S.azar[esp] || 0) * 0.13);
export function tentaSeguir(S, b, r = Math.random) { if (r() < chance(S, b.esp)) { S.azar[b.esp] = 0; guarda(S, { ...b, vida: undefined, xp: 0 }); return true; } S.azar[b.esp] = (S.azar[b.esp] || 0) + 1; return false; }
// prêmio de luta: todos da equipe ganham a mesma experiência, lutando ou não
export const xpDe = (time, bonus = 1) => Math.round(time.reduce((a, b) => a + 7 + b.nivel * 4.4, 0) * bonus);
export const ouroSelvagem = (b) => 10 + b.nivel * 4;
export function premia(S, xp, ouro) { S.ouro += ouro; return equipe(S).map((b) => ({ b, subiu: ganhaXp(b, xp), evolui: podeEvoluir(b) })); }
// loja: três ofertas por dia, sempre as mesmas naquele dia
const semente = (s) => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
export function vitrine(S, loja) {
  const L = LOJAS[loja], r = semente(S.dia * 977 + (loja === 'loja1' ? 31 : 7919)); r(); r(); const ja = new Set();
  return L.vitrine.map((op, i) => { const livres = op.filter((e) => !ja.has(e)), esp = (livres.length ? livres : op)[Math.floor(r() * (livres.length || op.length))]; ja.add(esp); const nivel = Math.max(L.nivel[0], [4, 8, 13, 15][S.tacas]), est = nivel >= 15 ? 3 : nivel >= 7 ? 2 : 1; return { chave: `${S.dia}-${loja}-${i}`, esp, nivel, estagio: est, preco: preco(esp, nivel) }; }).map((o) => ({ ...o, vendido: !!S.vendido[o.chave] }));
}
export const preco = (esp, nivel) => Math.round(RARO[ESPECIES[esp].raro].preco * (0.8 + nivel * 0.055) / 10) * 10;
export const valorVenda = (b) => Math.round(preco(b.esp, b.nivel) * 0.3 / 5) * 5;
export function compra(S, o) { if (S.ouro < o.preco || S.vendido[o.chave]) return null; S.ouro -= o.preco; S.vendido[o.chave] = 1; const b = novo(o.esp, o.nivel, o.estagio); return guarda(S, b); }
export function vende(S, b) { if (S.criaturas.length < 2 || (S.time.length === 1 && S.time[0] === b.id)) return 0; const v = valorVenda(b); S.ouro += v; S.criaturas = S.criaturas.filter((c) => c !== b); S.time = S.time.filter((i) => i !== b.id); return v; }
export function venceTaca(S, k) { const t = TACAS[k], primeira = S.tacas <= k; const ouro = primeira ? t.ouro : Math.round(t.ouro * 0.35); S.ouro += ouro; let b = null; if (primeira) { S.tacas = k + 1; b = guarda(S, novo(t.premio.esp, t.premio.nivel)); } return { ouro, b, primeira }; }
export const podeDesafiar = (S, id) => S.venceu[id] !== S.dia;
// missões: a primeira que não está feita é o objetivo; onde = para onde a seta aponta
const gente = (id) => { const g = GENTE.find((x) => x.id === id); return [g.x, g.z]; };
export const MISSOES = [
  { id: 'inicio', texto: 'Fale com Bento, perto da fonte', onde: () => gente('bento'), ok: (S) => S.criaturas.length > 0, ouro: 0 },
  { id: 'mata', texto: 'Vença uma criatura no capim alto da Mata', onde: () => [17, 27], ok: (S) => S.vitorias > 0, ouro: 60 },
  { id: 'dupla', texto: 'Tenha duas criaturas: compre na loja ou ganhe a confiança de uma na Mata', onde: () => [28.5, 27.6], ok: (S) => S.criaturas.length > 1, ouro: 80 },
  { id: 'desafio', texto: 'Vença Rui, na entrada da Mata', onde: () => gente('rui'), ok: (S) => !!S.venceu.rui, ouro: 80 },
  { id: 'taca1', texto: 'Vença a Taça da Praça', onde: () => [36, 27.6], ok: (S) => S.tacas > 0, ouro: 0 },
  { id: 'evolui', texto: 'Evolua uma criatura: a partir do nível 7, na tela Equipe', onde: () => null, ok: (S) => Object.values(S.feitas).length && S.evoluiu > 0, ouro: 150 },
  { id: 'taca2', texto: 'Vença a Taça do Porto', onde: () => [47, 50.6], ok: (S) => S.tacas > 1, ouro: 0 },
  { id: 'taca3', texto: 'Vença a Taça da Pedreira', onde: () => [63.5, 8.6], ok: (S) => S.tacas > 2, ouro: 0 },
  { id: 'todas', texto: 'Tenha as oito espécies', onde: () => null, ok: (S) => Object.keys(S.tidas).length >= 8, ouro: 3000 },
];
export const objetivo = (S) => MISSOES.find((m) => !S.feitas[m.id]);
export function confere(S) { const r = []; let m; while ((m = objetivo(S)) && m.ok(S)) { S.feitas[m.id] = 1; S.ouro += m.ouro; r.push(m); } return r; }
// guardar e abrir
const CHAVE = 'gameee-jogo';
export function salva(S) { try { localStorage.setItem(CHAVE, JSON.stringify(S)); return true; } catch { return false; } }
export function abre() { try { const t = localStorage.getItem(CHAVE); if (!t) return null; const S = { ...inicial(), ...JSON.parse(t) }; S.criaturas = S.criaturas.filter((c) => ESPECIES[c.esp]); S.time = S.time.filter((i) => S.criaturas.some((c) => c.id === i)).slice(0, 3); return S; } catch { return null; } }
