---
name: cardapio-impresso
description: Use para criar ou adaptar cardápio de papel em PDF, com fotos, pronto para gráfica ou impressora comum.
---

# Cardápio impresso

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/cardapio.py novo pasta` copia o modelo; `textos` tira nomes e preços para um arquivo simples e `aplica` devolve; `confere` acha foto que falta, foto fraca, texto na borda ou em cima de foto; `pdf pasta nome` gera a versão gráfica e a A4. O aviso da página de Bolos do modelo (título sobre a foto) é proposital.

Modelo pronto: `Cardapio Digital/impresso` (8 páginas A4). Não refaça: copie a pasta e troque textos, preços e fotos no `cardapio.html`.

## Passos
1. Peça fotos do cardápio atual e da loja. Sem isso, use nome próprio e avise que produtos e preços são de exemplo.
2. Fotos livres: Unsplash e Pexels. Se a nuvem bloquear esses sites, procure no GitHub projetos com arquivos terminados em `-unsplash.jpg` (o nome traz autor e código). Anote tudo no `CREDITOS.md`.
3. Escolha a foto antes de escrever a descrição: o texto tem que combinar com o que aparece.
4. `prepara_fotos.py` recorta para 300 pontos por polegada. `gera_pdf.py` gera a versão gráfica (3 mm de sobra nas bordas) e a A4.
5. Olhe todas as páginas como imagem antes de entregar.

## Visual
- Uma cor de fundo por página, tirada da foto principal. Uma foto grande e as outras menores.
- Foto de fundo liso pode ser recortada e misturada com a página (capa e Doces).
- Nunca pôr texto em cima de foto com muito detalhe.
- Número de páginas múltiplo de 4, para grampear.

## Regra do hub
Fotos originais e recortadas ficam fora do Git. Só o PDF, o modelo e os créditos sobem.
