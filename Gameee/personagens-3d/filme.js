// Grava um personagem three.js se mexendo, para o confere_movimento.py julgar.
// partes: {nome:{malha, tipo:'corpo'|'braco'|'antebraco'|'pe'|'chapeu', filtro?:(x,y,z)=>bool, escala?:tamanho fixo da peca}}; anims: {nome:{dur, ciclo, vel, tipo}} (vel = quanto o chao anda para tras por segundo; tipo 'golpe' confere os tempos; eixo = para onde ele bate: 'z' para a frente, '-y' para baixo; aceita: ['atravessa:pe_D'] = de proposito)
// juntas(): [[ombro, cotovelo, pulso] de cada braco], no mundo, na pose de agora; sem isso o braco torto nao e conferido
// passo(nome,t,dt) deixa o personagem na pose do instante t. Devolve um objeto para salvar em JSON.
export function filma(V3, raiz, partes, anims, passo, juntas, fps = 60) {
  const v = new V3(), r4 = x => Math.round(x * 1e4) / 1e4, out = { fps, partes: {}, anims: {} }, esc = {}; let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  passo(Object.keys(anims)[0], 0, 0); raiz.updateMatrixWorld(true);
  for (const k in partes) { const { malha: m, tipo, filtro, escala: E = 1 } = partes[k], I = m.geometry.index.array, p = m.geometry.attributes.position, T = [];
    for (let i = 0; i < I.length; i += 3) { if (!filtro || [0, 1, 2].every(j => filtro(p.getX(I[i + j]), p.getY(I[i + j]), p.getZ(I[i + j])))) T.push(i); }
    const n = Math.min(260, T.length), q = []; for (let i = 0; i < n; i++) { const t = T[Math.floor(rnd() * T.length)]; q.push(I[t], I[t + 1], I[t + 2]); } esc[k] = q;
    const P = []; for (let i = 0; i < p.count; i++) P.push(r4(p.getX(i)), r4(p.getY(i)), r4(p.getZ(i)));
    out.partes[k] = { tipo, P, I: Array.from(filtro ? T.flatMap(t => [I[t], I[t + 1], I[t + 2]]) : I), base: q.flatMap(i => [r4(p.getX(i) * E), r4(p.getY(i) * E), r4(p.getZ(i) * E)]) }; }
  for (const a in anims) { const { dur, aquece = dur } = anims[a], N = Math.round(dur * fps), Q = []; let t = 0; for (; t < aquece - 1e-6; t += 1 / fps) passo(a, t, 1 / fps);
    for (let f = 0; f <= N; f++) { passo(a, aquece + f / fps, 1 / fps); raiz.updateMatrixWorld(true); const o = {};
      for (const k in partes) { const m = partes[k].malha; o[k] = { v: esc[k].flatMap(i => { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); return [r4(v.x), r4(v.y), r4(v.z)]; }), m: m.matrixWorld.elements.map(r4) }; } if (juntas) o._B = juntas().map(b => b.map(p => p.map(r4))); Q.push(o); }
    out.anims[a] = { ...anims[a], quadros: Q }; }
  return out; }
