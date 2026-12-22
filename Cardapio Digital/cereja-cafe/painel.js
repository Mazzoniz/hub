// Painel do dono: abre com #painel no final do endereço.
// Salva neste aparelho e gera o dados.js que vai para o site.
{
const { guarda, esc, R$, ico, copia } = APP, $ = s => document.querySelector(s), P = $('#painel');
let d = structuredClone(APP.D), aba = 'produtos', aberto = null, qtdMesas = 8, mudou = false; const minis = {};
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'produto';
const num = v => Math.max(0, Math.round((parseFloat(String(v).replace(/\./g, m => String(v).includes(',') ? '' : m).replace(',', '.')) || 0) * 100) / 100), dec = v => String(v ?? '').replace('.', ',');
const mini = p => { const k = [p.id, p.modelo, p.foto?.length].join(); return minis[k] ??= miniDe(p); };
function salva() { mudou = true; if (!guarda.grava('dados', d)) avisa('Sem espaço neste aparelho. Use fotos menores.'); }
const campo = (t, v, cam, o = '', dica = '') => `<label class="campo">${t}<input value="${esc(v)}" data-k="${cam}" ${o}>${dica ? `<small>${dica}</small>` : ''}</label>`;
const destino = k => { const c = k.split('.'), u = c.pop(); return [c.reduce((o, x) => o[x], d), u]; };

const telas = {
  produtos() {
    if (aberto != null) return edita(d.produtos[aberto], aberto);
    return `<p class="fraco">A ordem daqui é a ordem em que o cliente rola. O primeiro é a vitrine.</p><p><button class="sec" data-a="novo">${ico('mais')} Novo produto</button></p>` + d.produtos.map((p, i) => `<div class="pProd" style="--c:${p.cor}"><div class="mini" ${p.oculto ? 'style="opacity:.35"' : ''}><img src="${esc(mini(p))}" alt=""></div><div><button class="link" data-a="abre" data-i="${i}">${esc(p.nome)}</button><div class="peq fraco">${R$(p.preco)}${p.oculto ? ', escondido' : p.esgotado ? ', esgotado' : ''}</div></div><div><button class="pBt" data-a="sobe" data-i="${i}" aria-label="Subir ${esc(p.nome)}" ${i ? '' : 'disabled'}><svg><path d="M4 11 9 6l5 5" /></svg></button><button class="pBt" data-a="desce" data-i="${i}" aria-label="Descer ${esc(p.nome)}" ${i < d.produtos.length - 1 ? '' : 'disabled'}><svg><path d="m4 7 5 5 5-5"/></svg></button></div></div>`).join('') ;
  },
  loja() {
    const l = d.loja, v = l.modo == 'ver'; return `<label class="campo">O cliente usa para<select data-k="loja.modo" data-r><option value="ver" ${v ? 'selected' : ''}>Só ver e escolher</option><option value="pedir" ${v ? '' : 'selected'}>Montar e mandar o pedido</option></select></label><div class="pGrade">${campo('Nome da loja', l.nome, 'loja.nome')}${campo('Frase embaixo do nome', l.frase, 'loja.frase')}</div>${v ? '' : `<div class="pGrade">${campo('WhatsApp dos pedidos', l.whatsapp, 'loja.whatsapp', 'inputmode="tel" placeholder="5511999999999"', 'Com 55 e DDD. Os pedidos chegam aqui.')}${campo('Endereço', l.endereco, 'loja.endereco')}${campo('Tempo de entrega', l.tempo, 'loja.tempo')}</div>
      <h3>Pix</h3><div class="pGrade">${campo('Chave Pix', l.pixChave, 'loja.pixChave', '', 'Telefone precisa de +55 na frente. Vazio: você manda a chave na conversa.')}${campo('Nome de quem recebe', l.pixNome, 'loja.pixNome', 'maxlength="25"')}${campo('Cidade', l.pixCidade, 'loja.pixCidade', 'maxlength="15"')}</div>`}
      <h3>Horário</h3>${DIAS.map((n, i) => `<div class="pHora"><b>${n}</b><input type="time" aria-label="${n}, abre" value="${l.horario[i]?.[0] || ''}" data-h="${i},0"><input type="time" aria-label="${n}, fecha" value="${l.horario[i]?.[1] || ''}" data-h="${i},1"></div>`).join('')}<p class="peq fraco">Deixe vazio nos dias em que não abre.</p>`;
  },
  entrega() { return `${campo('Pedido mínimo para entrega', dec(d.loja.minimo), 'loja.minimo', 'inputmode="decimal" data-n')}<h3>Bairros e taxas</h3>${d.loja.bairros.map((b, i) => `<div class="pLinha"><input aria-label="Bairro" value="${esc(b.nome)}" data-k="loja.bairros.${i}.nome"><input aria-label="Taxa" inputmode="decimal" value="${dec(b.taxa)}" data-k="loja.bairros.${i}.taxa" data-n><button class="pBt" data-a="tira" data-l="loja.bairros" data-i="${i}" aria-label="Remover bairro">${ico('x')}</button></div>`).join('')}<button class="sec" data-a="poe" data-l="loja.bairros">${ico('mais')} Bairro</button><p class="peq fraco">Sem nenhum bairro, o site só oferece retirada.</p>`; },
  mesas() { const u = location.href.split('#')[0]; if (d.loja.modo == 'ver') return `<p class="fraco naoImprime">Um QR code só, para colocar no balcão e nas mesas.</p>${/^https?:/.test(u) && !/localhost|claude/.test(u) ? '' : '<p class="nota naoImprime">Gere o QR code com o site já publicado no endereço final. O de agora aponta para esta prévia.</p>'}<div class="mesas"><div><div class="qr">${qrSVG(u)}</div>Veja o cardápio</div></div>`; return `<div class="naoImprime"><p class="fraco">O cliente aponta a câmera e o pedido já sai com o número da mesa.</p>${/^https?:/.test(u) && !/localhost|claude/.test(u) ? '' : '<p class="nota">Gere os QR codes com o site já publicado no endereço final. Os de agora apontam para esta prévia.</p>'}<label class="campo">Quantas mesas<input id="qm" type="number" min="1" max="60" value="${qtdMesas}"></label></div><div class="mesas">${Array.from({ length: qtdMesas }, (_, i) => `<div><div class="qr">${qrSVG(`${u}#mesa-${i + 1}`)}</div>Mesa ${i + 1}</div>`).join('')}</div>`; }
};
function grupo(p, i, chave, tit, preco) {
  const l = chave == 'escolha' ? p.escolha?.itens || [] : p[chave] || [], cam = `produtos.${i}.${chave}${chave == 'escolha' ? '.itens' : ''}`;
  return `<h3>${tit}</h3>${chave == 'escolha' && p.escolha ? campo('Nome da escolha', p.escolha.nome, `produtos.${i}.escolha.nome`) : ''}${l.map((x, j) => `<div class="pLinha ${preco ? '' : 'dois'}"><input aria-label="Nome" value="${esc(x.nome)}" data-k="${cam}.${j}.nome">${preco ? `<input aria-label="Preço" inputmode="decimal" value="${dec((+x.preco || 0).toFixed(2))}" data-k="${cam}.${j}.preco" data-n>` : ''}<button class="pBt" data-a="tira" data-l="${cam}" data-i="${j}" aria-label="Remover ${esc(x.nome)}">${ico('x')}</button></div>`).join('')}<button class="sec" data-a="poe" data-l="${cam}">${ico('mais')} Adicionar</button>`;
}
function edita(p, i) {
  const k = `produtos.${i}.`; return `<button class="sec" data-a="volta">${ico('volta')} Todos os produtos</button>
    <div class="pGrade">${campo('Nome', p.nome, k + 'nome')}${campo('Preço', dec((+p.preco).toFixed(2)), k + 'preco', 'inputmode="decimal" data-n')}<label class="campo">Categoria<input value="${esc(p.categoria)}" data-k="${k}categoria" list="cats"><datalist id="cats">${d.categorias.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>${campo('Cor do fundo', p.cor, k + 'cor', 'type="color"')}</div>
    <label class="campo">Descrição<textarea data-k="${k}descricao" maxlength="220">${esc(p.descricao)}</textarea></label>${campo('Alergênicos', p.alergenos, k + 'alergenos')}
    <h3>Imagem</h3><div class="pProd" style="--c:${p.cor};border:0"><div class="mini"><img src="${esc(mini(p))}" alt=""></div><div class="fraco peq">${p.foto ? 'Usando a sua foto.' : 'Usando o desenho em 3D.'} Foto com fundo transparente (PNG) fica melhor.</div><div></div></div>
    <div class="op"><label class="sec">Enviar foto<input type="file" accept="image/*" data-foto="${i}" style="position:absolute;opacity:0;inset:0"></label>${p.foto ? `<button class="sec" data-a="semfoto" data-i="${i}">Voltar para o 3D</button>` : ''}</div>
    ${p.foto ? '' : `<label class="campo">Desenho em 3D<select data-k="${k}modelo" data-r>${Object.entries(NOMES_MODELOS).map(([a, n]) => `<option value="${a}" ${a == p.modelo ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`}
    ${[['vegetariano', 'Vegetariano'], ['esgotado', 'Esgotado hoje'], ['oculto', 'Esconder do cardápio']].map(([a, n]) => `<label class="lin"><span>${n}</span><input type="checkbox" class="chave" data-k="${k}${a}" ${p[a] ? 'checked' : ''}></label>`).join('')}
    ${grupo(p, i, 'escolha', 'Opções para escolher uma', true)}${grupo(p, i, 'tirar', 'O que o cliente pode tirar')}${grupo(p, i, 'extras', 'O que o cliente pode colocar a mais', true)}
    <p style="margin-top:28px"><button class="sec" data-a="apaga" data-i="${i}">Apagar produto</button></p>`;
}
function pinta(topo) {
  P.innerHTML = `<div><div class="pTopo"><h1>Painel</h1><button class="sec" data-a="sai">Ver cardápio</button></div><nav class="pAbas">${[['produtos', 'Produtos'], ['loja', 'Loja'], ['entrega', 'Entrega'], ['mesas', d.loja.modo == 'ver' ? 'QR code' : 'Mesas']].filter(([k]) => k != 'entrega' || d.loja.modo != 'ver').map(([k, n]) => `<button data-aba="${k}" aria-current="${k == aba}">${n}</button>`).join('')}</nav>${aba == 'produtos' && aberto == null ? '<p class="nota">O que você muda aqui aparece só neste aparelho. Para valer para os clientes, toque em Baixar dados.js e troque o arquivo na pasta do site.</p>' : ''}${telas[aba]()}${aba == 'loja' ? '<h3>Recomeçar</h3><button class="sec" data-a="zera">Desfazer tudo o que mudei</button>' : ''}</div><div class="pPe"><button class="cheio" data-a="baixa">Baixar dados.js</button></div>`;
  if (topo) P.scrollTop = 0;
}
const limpo = () => { const x = structuredClone(d); x.categorias = [...new Set([...x.categorias.filter(c => x.produtos.some(p => p.categoria == c)), ...x.produtos.map(p => p.categoria)])].filter(Boolean); if (String(x.loja.whatsapp).replace(/\D/g, '')) x.loja.exemplo = false; return x; };
async function baixa() {
  const t = '// Gerado pelo painel. Troque o dados.js da pasta do site por este.\nwindow.CARDAPIO = ' + JSON.stringify(limpo(), null, 1).replace(/</g, '\\u003c') + ';\n';
  if (window.claude?.use) { try { const s = await claude.use('downloads'); if (s) { await s.save({ filename: 'dados.js', data: t }); return; } } catch { return avisa('O arquivo não foi salvo'); } return copia(t); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/javascript' })); a.download = 'dados.js'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); avisa('dados.js baixado');
}
let apagar = 0; const acoes = {
  abre: b => { aberto = +b.dataset.i; pinta(true); }, volta: () => { aberto = null; pinta(true); },
  sobe: b => { const i = +b.dataset.i; d.produtos.splice(i - 1, 0, d.produtos.splice(i, 1)[0]); salva(); pinta(); }, desce: b => { const i = +b.dataset.i; d.produtos.splice(i + 1, 0, d.produtos.splice(i, 1)[0]); salva(); pinta(); },
  novo: () => { let id = 'produto-novo', n = 2; while (d.produtos.some(p => p.id == id)) id = 'produto-novo-' + n++; d.produtos.push({ id, nome: 'Produto novo', categoria: d.categorias[0] || 'Lanches', preco: 0, cor: '#ff8a3c', modelo: 'burger', descricao: '', alergenos: '', oculto: true }); aberto = d.produtos.length - 1; salva(); pinta(true); },
  poe: b => { const [o, u] = b.dataset.l.endsWith('escolha.itens') ? (() => { const p = d.produtos[b.dataset.l.split('.')[1]]; p.escolha ||= { nome: 'Opção', itens: [] }; return [p.escolha, 'itens']; })() : destino(b.dataset.l); (o[u] ||= []).push(u == 'bairros' ? { nome: '', taxa: 0 } : { id: 'i' + Date.now().toString(36), nome: '', preco: 0 }); salva(); pinta(); const l = P.querySelectorAll(`[data-k^="${b.dataset.l}."][data-k$=".nome"]`); l[l.length - 1]?.focus(); },
  tira: b => { const [o, u] = destino(b.dataset.l); o[u].splice(+b.dataset.i, 1); if (b.dataset.l.endsWith('escolha.itens') && !o[u].length) delete d.produtos[b.dataset.l.split('.')[1]].escolha; salva(); pinta(); },
  semfoto: b => { delete d.produtos[b.dataset.i].foto; salva(); pinta(); },
  apaga: b => { if (Date.now() - apagar > 4000) { apagar = Date.now(); b.textContent = 'Toque de novo para apagar'; return; } d.produtos.splice(+b.dataset.i, 1); aberto = null; salva(); pinta(true); },
  zera: b => { if (Date.now() - apagar > 4000) { apagar = Date.now(); b.textContent = 'Toque de novo para desfazer'; return; } try { localStorage.removeItem('cardapio.' + (window.CARDAPIO.loja.chave || '') + 'dados'); } catch {} d = structuredClone(window.CARDAPIO); mudou = true; pinta(true); avisa('Voltou ao arquivo do site'); },
  baixa, sai: () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } if (mudou) location.reload(); else { P.hidden = true; document.documentElement.classList.remove('preso'); } }
};
P.addEventListener('click', e => { const b = e.target.closest('[data-a],[data-aba]'); if (!b) return; if (b.dataset.aba) { aba = b.dataset.aba; aberto = null; pinta(true); } else acoes[b.dataset.a](b); });
P.addEventListener('input', e => {
  const t = e.target; if (t.id == 'qm') { qtdMesas = Math.min(60, Math.max(1, +t.value || 1)); P.querySelector('.mesas').innerHTML = new DOMParser().parseFromString(telas.mesas(), 'text/html').querySelector('.mesas').innerHTML; return; }
  if (t.dataset.h) { const [i, j] = t.dataset.h.split(','), h = d.loja.horario[i]?.length ? d.loja.horario[i] : ['', '']; h[j] = t.value; d.loja.horario[i] = h[0] || h[1] ? h : []; return salva(); }
  if (!t.dataset.k) return; const [o, u] = destino(t.dataset.k); o[u] = t.type == 'checkbox' ? t.checked : 'n' in t.dataset ? num(t.value) : t.value; if (u == 'cor') P.querySelector('.pProd')?.style.setProperty('--c', t.value); salva(); if ('r' in t.dataset) pinta();
});
P.addEventListener('change', async e => {
  const t = e.target; if (/^produtos\.\d+\.nome$/.test(t.dataset.k || '')) { const p = d.produtos[t.dataset.k.split('.')[1]]; if (/^produto-novo/.test(p.id)) { let s = slug(p.nome), n = 2, x = s; while (d.produtos.some(q => q != p && q.id == x) || x == 'painel') x = s + '-' + n++; p.id = x; salva(); } }
  if (t.dataset.foto == null || !t.files[0]) return; try { const b = await createImageBitmap(t.files[0]), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); let u = c.toDataURL('image/webp', .84); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/png'); d.produtos[t.dataset.foto].foto = u; salva(); pinta(); } catch { avisa('Não consegui abrir essa imagem. Tente JPG ou PNG.'); }
});
const abrePainel = () => { if (location.hash != '#painel') return; P.hidden = false; document.documentElement.classList.add('preso'); pinta(true); };
addEventListener('hashchange', abrePainel); window.abrePainel = () => { location.hash = 'painel'; abrePainel(); }; if (window.PEDIU_PAINEL) window.abrePainel();
}
