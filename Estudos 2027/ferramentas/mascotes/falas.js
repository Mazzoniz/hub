// Quem aparece em cada lugar, o que diz, e as contas do Byte. Tudo por regra, com números reais.
export const QUEM = { // lugar: [bicho, animação]
  hoje:['auto','boasvindas'], ingles:['nexo','ingles'], japones:['nexo','japones'], instrumentos:['nexo','violao'], ouvido:['nexo','ouvido'], matematica:['nexo','matematica'], metas:['nexo','metas'],
  biblia:['lume','biblia'], libras:['lume','libras'], inteligencia:['lume','inteligencia'], teclado:['lume','teclado'], violino:['lume','violino'], lembretes:['lume','lembretes'], salvos:['lume','salvos'],
  gastos:['byte','gastos'], gastosResumo:['byte','resumo'], contaPaga:['byte','contapaga'], passouLimite:['byte','alerta'], metaGuardada:['byte','sobrou'],
  missao:['auto','missao'], aula:['auto','aula'], naoPassou:['lume','calma'], diaCompleto:['dupla','dia'], voltou:['lume','boasvindas'] };
// As frases informam; nenhuma cobra, culpa ou diz que sentiu falta. {n}, {t} e {nome} são trocados pelo app.
export const FALAS = {
  hoje:{manha:['Bom dia, {nome}. Hoje são {t} missões.','Cheguei. A primeira missão é a Bíblia.'], tarde:['Boa tarde, {nome}. Você fez {n} de {t}.','Ainda cabe uma missão antes da noite.'], noite:['Boa noite, {nome}. Você fez {n} de {t}.','Uma missão curta fecha bem o dia.']},
  biblia:['Abri na leitura de hoje.','Sem pressa. Um capítulo de cada vez.'], ingles:['Fale em voz alta, mesmo sozinho.','Repita a frase antes de ver a resposta.'], libras:['Olhe o rosto também, não só as mãos.','Veja o vídeo duas vezes antes de tentar.'],
  japones:['Este é 木, árvore. A ordem dos traços ajuda a lembrar.','Escreva no papel junto comigo.'], instrumentos:['Afinou? Então vamos.','Devagar e certo vale mais que rápido.'], teclado:['Uma mão de cada vez, depois as duas.','Toque lento até sair sem parar.'], violino:['Arco reto, ombro solto.','Notas longas primeiro.'],
  ouvido:['Feche os olhos e escute.','Cante a nota antes de tocar.'], matematica:['Errou? O erro mostra o passo que falta.','Resolva no papel, confira aqui.'], inteligencia:['Explique com as suas palavras. Se travar, releia.','Uma ideia em cima da outra.'],
  metas:['Diga quando e onde: depois do café, estudo dez minutos.','Meta boa cabe num dia comum.'], lembretes:['Eu aviso. Pode esquecer até lá.'], salvos:['Guardado. Qual você usa hoje?'],
  missao:['Feita. {n} de {t}.','Mais uma: {n} de {t}.'], aula:['Aula concluída.','Essa entrou. Ela volta amanhã para fixar.'], naoPassou:['Ainda não foi. Os pontos difíceis já estão separados para você rever.','Faltou pouco ou faltou muito, o caminho é o mesmo: rever e tentar de novo.'],
  diaCompleto:['{t} de {t}. O dia está completo.','Tudo feito hoje. Amanhã a gente continua.'], voltou:['Oi, {nome}. A missão de hoje é esta.','Vamos começar por uma curta.'], contaPaga:['Paga e anotada.'] };
export function fala(lugar, {hora = new Date().getHours(), n = 0, t = 0, nome = '', semente = new Date().getDate()} = {}){
  let L = FALAS[lugar]; if (!L) return ''; if (!Array.isArray(L)) L = L[hora >= 5 && hora < 12 ? 'manha' : hora >= 12 && hora < 18 ? 'tarde' : 'noite'];
  const s = L[semente % L.length].replaceAll('{n}', n).replaceAll('{t}', t); return nome ? s.replaceAll('{nome}', nome) : s.replace(/, \{nome\}/g, '');
}
const num = v => { if (typeof v === 'number') return v; let s = String(v ?? '').replace(/[^\d,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? 0 : Math.round(n*100)/100; };
const R$ = v => 'R$\u00a0' + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
const nomeC = c => String(c || 'Outros').replace(/^[^\p{L}]+/u, '');
const mes = (k, n) => { const [a,m] = k.split('-').map(Number), d = new Date(a, m-1+n, 1); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2, '0'); };
const dias = (a, b) => Math.round((Date.parse(b+'T12:00') - Date.parse(a+'T12:00'))/864e5);
/* Byte: S = estado dos gastos, hoje = 'AAAA-MM-DD', x = {k, ini, fim, resta, ent} vindos de gMes, gPer e gTot do app; antes = {ini} do mês anterior.
   Devolve frases em ordem de importância: [{id, anima, texto}] */
export function analisar(S, hoje, x, antes){
  const out = [], M = S?.meses?.[x.k], A = S?.meses?.[mes(x.k, -1)]; if (!M) return [{id:'vazio', anima:'gastos', texto:'Ainda não há nada anotado neste mês. Comece pelo último gasto.'}];
  const val = L => (L || []).filter(g => num(g.valor) > 0 && !g.fatura), soma = L => L.reduce((t, g) => t + num(g.valor), 0), faltam = dias(hoje, x.fim), passou = dias(x.ini, hoje), atual = hoje >= x.ini && hoje <= x.fim;
  const G = val(M.gastos);
  if (x.ent > 0 && x.resta < 0) out.push({id:'limite', anima:'alerta', texto:`O mês passou ${R$(x.resta)} do que entrou. Veja qual gasto ainda dá para adiar.`});
  const abertas = (M.contas || []).filter(c => !c.pago && num(c.valor || c.planejado) > 0), falta = abertas.reduce((t, c) => t + num(c.valor || c.planejado), 0);
  if (abertas.length) { const livre = x.resta - falta; out.push({id:'contas', anima:'gastos', texto:`${abertas.length === 1 ? 'Falta 1 conta' : `Faltam ${abertas.length} contas`}, ${R$(falta)}.` + (x.ent > 0 && x.resta >= 0 ? (livre >= 0 ? (faltam > 10 || !atual ? ` Já tirando isso, sobram ${R$(livre)}.` : '') : ` O saldo não cobre: faltam ${R$(livre)}.`) : '')}); }
  if (A && atual && antes?.ini) { // mesmo ponto do mês passado, só com gastos que têm data
    const ate = (L, ini) => L.filter(g => g.data && dias(ini, g.data) >= 0 && dias(ini, g.data) <= passou), a = ate(G, x.ini), b = ate(val(A.gastos), antes.ini), d = soma(a) - soma(b);
    if (b.length >= 3 && a.length && Math.abs(d) >= 1) { out.push({id:'ritmo', anima:'resumo', texto:`Até hoje você gastou ${R$(soma(a))}, ${R$(d)} a ${d > 0 ? 'mais' : 'menos'} que no mesmo ponto do mês passado.`});
      const C = {}; for (const [L,s] of [[a,1],[b,-1]]) for (const g of L) C[g.categoria || 'Outros'] = (C[g.categoria || 'Outros'] || 0) + s*num(g.valor); const [c, v] = Object.entries(C).sort((p, q) => q[1]-p[1])[0];
      if (v >= 20) out.push({id:'categoria', anima:'gastos', texto:`O que mais subiu foi ${nomeC(c)}: ${R$(v)} a mais.`}); } }
  const cred = soma(G.filter(g => g.forma === 'Crédito')); if (cred > 0) out.push({id:'credito', anima:'gastos', texto:`${R$(cred)} estão no crédito e ainda vão sair do saldo.`});
  const as = G.filter(g => /assinatura/i.test(g.categoria || '')); if (as.length && [1,7].includes(+x.k.slice(5))) out.push({id:'assinaturas', anima:'gastos', texto:`Assinaturas: ${R$(soma(as))} neste mês, perto de ${R$(soma(as)*12)} por ano se continuar assim. Você ainda usa todas?`});
  // no fim do mês, saldo em destaque vira licença para gastar: a fala aponta para a meta
  const alvo = num(S.config?.metaValor), nomeM = S.config?.metaNome || 'sua meta'; if (atual && faltam <= 10 && x.resta - falta > 0) out.push({id:'sobra', anima:'sobrou', texto:alvo ? `Reta final do mês. O que sobrar pode ir para ${nomeM}.` : 'Reta final do mês. O que sobrar pode ser guardado.'});
  if (!out.length) out.push({id:'ok', anima:'gastos', texto:G.length ? `${G.length === 1 ? '1 gasto anotado' : `${G.length} gastos anotados`} neste mês, ${R$(soma(G))} no total.` : 'Ainda não há gastos neste mês.'});
  return out;
}
