const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const zap = t => `https://wa.me/${CORRETORA.whatsapp}?text=${encodeURIComponent(t)}`;
const area = i => Math.round(i.ambientes.filter(a => a[1] !== 'externo').reduce((s, a) => s + a[4] * a[5], 0));
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const link = i => `imovel.html?codigo=${i.codigo}`;
const pedido = i => `Oi, ${CORRETORA.nome}! Quero saber mais sobre o imóvel ${i.codigo}: ${i.titulo}.`;
const resumo = i => [`${area(i)} m²`, plural(i.quartos, 'quarto', 'quartos'), i.vagas ? plural(i.vagas, 'vaga', 'vagas') : 'sem vaga'].join(', ');
const M = .35; // folga em volta da planta, em metros

function planta(i, nomes = true) {
  const linha = ([x, y, o, c], k) => `<line class="${k}" x1="${x}" y1="${y}" x2="${o === 'h' ? x + c : x}" y2="${o === 'v' ? y + c : y}"/>`;
  const amb = i.ambientes.map(([n, t, x, y, w, h]) => `<rect class="a-${t}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
  const txt = nomes ? i.ambientes.filter(a => a[0]).map(([n, , x, y, w, h]) => `<text x="${x + w / 2}" y="${y + h / 2 + .13}">${n}</text>`).join('') : '';
  const portas = i.portas.map(([x, y, o, l]) => {
    const t = .8, d = o === 'h' ? `M${x} ${y}v${t * l}A${t} ${t} 0 0 ${l > 0 ? 0 : 1} ${x + t} ${y}` : `M${x} ${y}h${t * l}A${t} ${t} 0 0 ${l > 0 ? 1 : 0} ${x} ${y + t}`;
    return linha([x, y, o, t], 'vao') + `<path class="folha" d="${d}"/>`;
  }).join('');
  return `<svg viewBox="${-M} ${-M} ${i.w + 2 * M} ${i.h + 2 * M}" role="img" aria-label="Planta: ${i.ambientes.map(a => a[0]).filter(Boolean).join(', ')}">${amb}${i.vaos.map(v => linha(v, 'vao')).join('')}${portas}${i.janelas.map(j => linha(j, 'janela') + linha(j, 'vidro')).join('')}${txt}</svg>`;
}
// planta com as anotações: tocar no número mostra a nota
function anotada(el, i, lista) {
  el.innerHTML = `<div class="folha-planta">${planta(i)}${i.notas.map((n, k) => `<button class="pino ${n[2]}" style="left:${(n[0] + M) / (i.w + 2 * M) * 100}%;top:${(n[1] + M) / (i.h + 2 * M) * 100}%" aria-label="Anotação ${k + 1}">${k + 1}</button>`).join('')}</div>`;
  const item = (n, k) => `<p class="nota ${n[2]}"><b>${k + 1}</b><span><strong>${n[2] === 'bom' ? 'Gostei' : 'Atenção'}</strong> ${n[3]}</span></p>`;
  const mostra = k => {
    $$('.pino', el).forEach((p, j) => { p.classList.toggle('ativo', j === k); p.setAttribute('aria-pressed', j === k); });
    if (lista.dataset.todas === undefined) lista.innerHTML = item(i.notas[k], k); else $$('.nota', lista).forEach((n, j) => n.classList.toggle('ativo', j === k));
  };
  if (lista.dataset.todas !== undefined) { lista.innerHTML = i.notas.map(item).join(''); $$('.nota', lista).forEach((n, k) => n.addEventListener('click', () => mostra(k))); }
  $$('.pino', el).forEach((p, k) => p.addEventListener('click', () => mostra(k)));
  mostra(0);
}
const cartao = i => `<li><a class="imovel" href="${link(i)}"><span class="miniatura"><span style="width:${(i.w + 2 * M) / 11.7 * 100}%">${planta(i, false)}</span></span>
  <span class="preco">${reais(i.preco)}${i.negocio === 'alugar' ? ' por mês' : ''}</span><span class="titulo">${i.titulo}</span><span class="dados">${i.bairro}. ${resumo(i)}</span></a></li>`;

function comum() {
  $$('[data-c]').forEach(e => e.textContent = CORRETORA[e.dataset.c]);
  $$('[data-zap]').forEach(e => { e.href = zap(e.dataset.zap || `Oi, ${CORRETORA.nome}! Vi o seu site e quero conversar.`); e.target = '_blank'; e.rel = 'noopener'; });
  if (CORRETORA.demo) document.body.insertAdjacentHTML('afterbegin', '<p class="demo">Site de demonstração. Corretora, imóveis e preços são exemplos.</p>');
}
function inicio() {
  const d = IMOVEIS.find(i => i.destaque) || IMOVEIS[0];
  anotada($('#destaque'), d, $('#nota-destaque'));
  $('#ver-destaque').href = link(d); $('#ver-destaque').textContent = `Ver este ${d.tipo.toLowerCase()}`;
  const f = $('#filtros'), faixas = { comprar: [250000, 300000, 500000, 700000], alugar: [1500, 2000, 3000] };
  f.bairro.innerHTML += [...new Set(IMOVEIS.map(i => i.bairro))].sort().map(b => `<option>${b}</option>`).join('');
  const precos = () => f.ate.innerHTML = '<option value="">Qualquer preço</option>' + faixas[f.negocio.value].map(v => `<option value="${v}">Até ${reais(v)}</option>`).join('');
  const lista = () => {
    const r = IMOVEIS.filter(i => i.negocio === f.negocio.value && (!f.bairro.value || i.bairro === f.bairro.value) && (!f.ate.value || i.preco <= +f.ate.value) && i.quartos >= +f.quartos.value).sort((a, b) => a.preco - b.preco);
    $('#conta').textContent = r.length ? `${plural(r.length, 'imóvel', 'imóveis')}, do menor preço para o maior` : 'Nenhum imóvel com esses filtros';
    const busco = `Oi, ${CORRETORA.nome}! Procuro imóvel para ${f.negocio.value}${f.bairro.value ? ', bairro ' + f.bairro.value : ''}${f.ate.value ? ', até ' + reais(+f.ate.value) : ''}${+f.quartos.value ? `, com ${f.quartos.value} quartos ou mais` : ''}. Me avisa se aparecer?`;
    $('#lista').innerHTML = r.length ? r.map(cartao).join('') : `<li class="vazio"><p>Mude um dos filtros ou me diga o que procura. Eu aviso quando aparecer.</p><a class="botao" target="_blank" rel="noopener" href="${zap(busco)}">Pedir aviso no WhatsApp</a></li>`;
  };
  f.addEventListener('change', e => { if (e.target.name === 'negocio') precos(); lista(); });
  f.addEventListener('submit', e => e.preventDefault());
  precos(); lista();
  $('#vender-form').addEventListener('submit', e => { e.preventDefault(); const v = e.target;
    window.open(zap(`Oi, ${CORRETORA.nome}! Meu nome é ${v.nome.value}. Quero ${v.objetivo.value} meu imóvel: ${v.tipo.value}, no bairro ${v.bairro.value}. Podemos marcar uma visita?`), '_blank', 'noopener'); });
}
function pagina() {
  const i = IMOVEIS.find(x => x.codigo === new URLSearchParams(location.search).get('codigo')), p = $('#pagina');
  if (!i) { p.innerHTML = '<section class="faixa"><h1>Este imóvel saiu do site</h1><p>Ele pode ter sido vendido ou alugado.</p><p><a class="botao" href="index.html#imoveis">Ver os imóveis disponíveis</a></p></section>'; $('.barra').remove(); return; }
  document.title = `${i.titulo}, ${reais(i.preco)}`;
  const aluga = i.negocio === 'alugar', ext = i.ambientes.filter(a => a[1] === 'externo').reduce((s, a) => s + a[4] * a[5], 0);
  const linhas = [[aluga ? 'Aluguel' : 'Preço', reais(i.preco)], ['Condomínio', i.condominio ? reais(i.condominio) + ' por mês' : 'Não tem'], ['IPTU', reais(i.iptu) + ' por mês'], ...(aluga ? [['Total por mês', reais(i.preco + i.condominio + i.iptu)]] : []),
    ['Área interna', area(i) + ' m²'], ...(ext ? [['Quintal', Math.round(ext) + ' m²']] : []), ['Quartos', i.quartos], ['Banheiros', i.banheiros], ['Vagas', i.vagas || 'Não tem'], ['Bairro', i.bairro], ['Código', i.codigo], ['Atualizado em', i.atualizado.split('-').reverse().join('/')]];
  p.innerHTML = `<section class="faixa ficha"><div class="ficha-topo"><p><a href="index.html#imoveis">Todos os imóveis</a></p><h1>${i.titulo}</h1><p class="preco">${reais(i.preco)}${aluga ? ' por mês' : ''}</p><p>${resumo(i)}</p></div>
    <div id="planta"></div><div class="ficha-lado"><h2>O que anotei na visita</h2><div id="notas" data-todas></div></div></section>
    <section class="faixa duas"><div><h2>Os números</h2><table>${linhas.map(l => `<tr><th scope="row">${l[0]}</th><td>${l[1]}</td></tr>`).join('')}</table></div>
    <div><h2>Como é morar aqui</h2><p>${i.texto}</p><p><a class="botao" id="falar" target="_blank" rel="noopener">Marcar visita no WhatsApp</a></p><p class="miudo">O endereço exato eu passo ao marcar a visita. As medidas são aproximadas.</p>${(i.fotos || []).map(f => `<img src="${f}" alt="Foto do imóvel ${i.codigo}" loading="lazy">`).join('')}</div></section>
    <section class="faixa"><h2>Outros imóveis para ${i.negocio}</h2><ul class="lista">${IMOVEIS.filter(x => x !== i && x.negocio === i.negocio).slice(0, 3).map(cartao).join('')}</ul></section>`;
  anotada($('#planta'), i, $('#notas'));
  $('#falar').href = $('#barra-zap').href = zap(pedido(i)); $('#barra-preco').textContent = reais(i.preco) + (aluga ? ' por mês' : '');
  document.head.insertAdjacentHTML('beforeend', `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: i.titulo, description: i.texto, datePosted: i.atualizado, offers: { '@type': 'Offer', price: i.preco, priceCurrency: 'BRL' } })}</` + 'script>');
}
comum();
if ($('#filtros')) inicio();
if ($('#pagina')) pagina();
