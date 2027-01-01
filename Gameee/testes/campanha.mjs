// um jogador automático joga a campanha inteira, só nas regras. Mede nível, dinheiro e quantas lutas leva. node testes/campanha.mjs
import * as S from '../src/regras/estado.js'; import * as B from '../src/regras/bicho.js'; import { GENTE, TACAS } from '../src/dados/mapa.js'; import { joga, jogadores } from './equilibrio.mjs'; import { ESPECIES } from '../src/dados/especies.js';
const N = 60, soma = {}; let trava = 0;
for (let q = 0; q < N; q++) {
  const s = S.inicial(); S.guarda(s, B.novo(['lume', 'pingo', 'musgo'][q % 3], 4)); let lutas = 0, tempo = 0;
  const luta = (time, ia, bonus, ouro) => { const e = S.equipe(s).map((b) => ({ ...b, vida: undefined })); const l = joga(e, time, jogadores.esperto, ia); lutas++; tempo += l.t; const v = l.fim === 0; if (v) { S.premia(s, S.xpDe(time, bonus), ouro); for (const b of S.equipe(s)) while (B.podeEvoluir(b)) { b.estagio++; S.marca(s, b); } } return v; };
  const arruma = () => { s.time = [...s.criaturas].sort((a, b) => b.nivel - a.nivel).filter((b, i, l) => l.findIndex((c) => c.esp === b.esp) === i).slice(0, 3).map((b) => b.id); };
  const novoT = (t) => t.map((x) => B.novo(x.esp, x.nivel));
  for (let k = 0; k < 3; k++) {
    const zona = ['mata', 'mangue', 'pedreira'][k], regiao = GENTE.filter((g) => g.time && (k === 0 ? g.x < 26 : k === 1 ? g.z > 48 : g.z < 20)); let tent = 0;
    for (;;) {
      for (const g of regiao) if (S.podeDesafiar(s, g.id) && luta(novoT(g.time), g.ia, 1.5, g.ouro)) s.venceu[g.id] = s.dia;
      for (let i = 0; i < 4; i++) { const w = S.selvagem(s, zona); if (luta([w], 0, 1, S.ouroSelvagem(w))) { s.vitorias++; S.tentaSeguir(s, w); arruma(); } }
      for (const o of S.vitrine(s, k ? 'loja2' : 'loja1')) if (s.criaturas.length < 4 && S.compra(s, o)) arruma();
      s.hora = s.hora === 9 ? 22 : (s.dia++, 9);
      if (s.criaturas.length < TACAS[k].min) continue; tent++;
      let ok = true, vida = {}; for (const r of TACAS[k].rivais) { const eq = S.equipe(s).map((b) => ({ ...b, vida: vida[b.id] })); const l = joga(eq, novoT(r.time), jogadores.esperto, r.ia); lutas++; tempo += l.t; if (l.fim !== 0) { ok = false; break; } l.lados[0].time.forEach((f) => vida[f.b.id] = Math.min(f.max, Math.round(f.vida + f.max * S.DESCANSO))); S.premia(s, S.xpDe(r.time, 1.5), 0); }
      if (ok || tent > 40) { if (!ok) trava++; const a = soma[k] ||= { nivel: 0, ouro: 0, lutas: 0, min: 0, tent: 0, esp: 0 }; a.nivel += Math.max(...S.equipe(s).map((b) => b.nivel)); a.ouro += s.ouro; a.lutas += lutas; a.min += tempo / 60; a.tent += tent; a.esp += Object.keys(s.tidas).length; S.venceTaca(s, k); arruma(); break; }
    }
  }
}
for (const k in soma) console.log(TACAS[k].nome, Object.entries(soma[k]).map(([a, b]) => a + ' ' + (b / N).toFixed(1)).join('  ')); console.log('travadas:', trava);
