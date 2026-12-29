// Regras de aprendizagem: o que conta como aprendido, quando revisar e o que fazer agora.
// Os números são propostas da pesquisa, ainda sem teste com alunos (ver pesquisa/relatorio.md).
import { HABS, habPorId } from './conteudo.js';
import { nivelDe, NIVEIS } from './niveis.js';
import { MODELOS } from './questoes.js';
import { fr, igual, vezes, ler } from './conta.js';

export const DIA = 86400000;
export const INTERVALOS = [2, 7, 21, 60];
export const novo = () => ({ v: 1, hab: {}, erros: [], missoes: [], meta: 3, pontos: 0, diag: false, conta: 1, provas: {}, nivel: 0 });
export const doHab = (e, id) => e.hab[id] || (e.hab[id] = { t: [], st: 'nova' });
export const sabe = (e, id) => ['provavel', 'aprendida', 'firme'].includes(e.hab[id]?.st);

// Início do dia no relógio da pessoa. Por datas, para não errar em mudança de horário.
export function dia(ms, soma = 0) { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + soma).getTime(); }
export function semana(ms) { const d = new Date(ms); return dia(ms, -((d.getDay() + 6) % 7)); }

// Aprendida: 4 acertos sem ajuda nas últimas 5, usando os dois formatos (digitar e escolher).
export function dominou(t) {
  const u = t.slice(-5), ok = u.filter(x => x.ok);
  return ok.length >= 4 && new Set(ok.map(x => x.f)).size === 2;
}

// r: { ok: acertou de primeira e sem dica, f: formato, revisao }
export function registrar(e, id, r, agora) {
  const h = doHab(e, id);
  h.t.push({ ok: !!r.ok, f: r.f, d: agora }); h.t = h.t.slice(-10);
  if (r.revisao) {
    if (r.ok) {
      const antes = h.st, desde = h.em || agora;
      h.falhas = 0;
      if (dia(agora) - dia(desde) >= 7 * DIA - DIA / 12 && antes !== 'provavel') h.st = 'firme';
      else if (antes === 'provavel') { h.st = 'aprendida'; h.em = agora; }
      h.nv = Math.min((h.nv ?? 0) + 1, INTERVALOS.length - 1);
      h.prox = dia(agora, INTERVALOS[h.nv]);
    } else {
      h.falhas = (h.falhas || 0) + 1;
      if (h.falhas >= 2) { h.st = 'praticando'; h.t = []; h.falhas = 0; delete h.prox; } else { h.nv = Math.max((h.nv ?? 0) - 1, 0); h.prox = dia(agora, 1); }
    }
    return h;
  }
  if (h.st === 'nova') h.st = 'praticando';
  if (['praticando', 'provavel'].includes(h.st) && dominou(h.t)) { h.st = 'aprendida'; h.em = agora; h.nv = 0; h.falhas = 0; h.prox = dia(agora, INTERVALOS[0]); }
  return h;
}

export const paraRevisar = (e, agora) => HABS.filter(h => sabe(e, h.id) && e.hab[h.id].prox <= agora).map(h => h.id);

export function aplicarDiagnostico(e, certos, agora) {
  e.diag = true;
  for (const id of certos) { const h = doHab(e, id); if (['nova', 'praticando'].includes(h.st)) { h.st = 'provavel'; h.nv = 0; h.prox = dia(agora, INTERVALOS[0]); } }
}

export function proximo(e, agora) {
  if (!e.diag) return { tipo: 'diagnostico' };
  const rev = paraRevisar(e, agora);
  if (rev.length) return { tipo: 'revisao', habs: rev };
  // Começa pelo nível escolhido e só depois oferece os outros
  const h = HABS.find(x => nivelDe[x.id] >= (e.nivel || 0) && !sabe(e, x.id)) || HABS.find(x => !sabe(e, x.id));
  return h ? { tipo: 'habilidade', id: h.id } : { tipo: 'enem' };
}
export const faltaAntes = (e, id) => habPorId[id].antes.filter(a => !sabe(e, a));

// Escolhe modelos alternando os formatos e evitando repetir os últimos.
export function escolherModelo(id, usados, formatos) {
  const l = Object.keys(MODELOS[id]), pos = m => usados.lastIndexOf(m), ult = usados.at(-1);
  return l.slice().sort((a, b) => (formatos[a] === formatos[ult]) - (formatos[b] === formatos[ult]) || pos(a) - pos(b) || l.indexOf(a) - l.indexOf(b)).find(m => m !== ult);
}

// Corrige o que foi digitado. Aceita formas equivalentes.
export function corrigir(q, entrada) {
  const l = ler(entrada);
  if (!l) return { nada: 'Não entendi esse número. Escreva como 12, 3/4, 1 1/2 ou 0,75.' };
  let v = l.v;
  if (l.porcento && !q.pct) v = vezes(v, fr(1, 100));
  if (igual(v, q.resp)) {
    if (q.irredutivel && l.fracao && !l.reduzida) return { quase: 'O valor está certo, mas ainda dá para simplificar.' };
    if (q.irredutivel && !l.fracao && q.resp.d !== 1) return { quase: 'O valor está certo. Agora escreva como fração, com a barra.' };
    return { ok: true };
  }
  return { ok: false, msg: q.erros?.find(e => igual(e.v, v))?.msg };
}

export const feitasNaSemana = (e, agora) => e.missoes.filter(m => m >= semana(agora) && m <= agora).length;

// Cópia de segurança em texto. Só aceita o que tem o formato esperado.
export const exportar = e => 'DEGRAU1.' + btoa(unescape(encodeURIComponent(JSON.stringify(e))));
export function importar(s) {
  try {
    const t = String(s).trim(); if (!t.startsWith('DEGRAU1.')) return null;
    return validar(JSON.parse(decodeURIComponent(escape(atob(t.slice(8))))));
  } catch { return null; }
}
export function validar(o) {
  if (!o || o.v !== 1 || typeof o.hab !== 'object' || !o.hab) return null;
  const n = novo(), num = (x, p) => Number.isFinite(x) ? x : p, ST = ['nova', 'praticando', 'provavel', 'aprendida', 'firme'];
  for (const { id } of HABS) {
    const h = o.hab[id]; if (!h || !ST.includes(h.st)) continue;
    n.hab[id] = { st: h.st, t: (Array.isArray(h.t) ? h.t : []).slice(-10).map(x => ({ ok: !!x?.ok, f: x?.f === 'digitar' ? 'digitar' : 'escolher', d: num(x?.d, 0) })), falhas: num(h.falhas, 0) };
    if (h.visto) n.hab[id].visto = true;
    for (const k of ['nv', 'em', 'prox']) if (Number.isFinite(h[k])) n.hab[id][k] = h[k];
    if (sabe(n, id) && !n.hab[id].prox) n.hab[id].prox = 0;
    if (n.hab[id].nv != null) n.hab[id].nv = Math.min(Math.max(0, Math.trunc(n.hab[id].nv)), INTERVALOS.length - 1);
  }
  n.erros = (Array.isArray(o.erros) ? o.erros : []).filter(x => x && Object.hasOwn(MODELOS, x.hab) && Object.hasOwn(MODELOS[x.hab], x.modelo) && Number.isSafeInteger(x.semente)).slice(0, 60).map(x => ({ hab: x.hab, modelo: x.modelo, semente: x.semente, d: num(x.d, 0) }));
  n.missoes = (Array.isArray(o.missoes) ? o.missoes : []).filter(Number.isFinite).slice(-400);
  n.meta = Math.min(7, Math.max(1, Math.trunc(num(o.meta, 3)))); n.pontos = Math.max(0, num(o.pontos, 0)); n.diag = !!o.diag; n.conta = Math.max(1, Math.trunc(num(o.conta, 1)));
  n.nivel = Math.min(NIVEIS.length - 1, Math.max(0, Math.trunc(num(o.nivel, 0))));
  if (o.provas && typeof o.provas === 'object') for (const [k, v] of Object.entries(o.provas)) if (/^(ita|esa)\.\d{1,3}$/.test(k)) n.provas[k] = v === 1 ? 1 : 0;
  return n;
}
