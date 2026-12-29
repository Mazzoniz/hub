# Estudos 2027

## O que é
Site (artifact do Claude) para Mazoni se guiar e estudar em 2027: uma aba por assunto, com tópicos, tempo de estudo, metas, lembretes, materiais e anotações, e um painel com gráficos e o ano inteiro dia a dia.

## Arquivos
- Online (privado): https://claude.ai/artifact/AioTGbW19aH3w2KSXfnk5G
- `estudos.html`: código da página. Os dados ficam no banco do artifact, não aqui
- Versão em arquivo (pedido de Mazoni, "tipo um arquivo Excel"): um HTML só, com os dados dentro, que salva por cima dele mesmo no Chrome ou Edge do PC. `node ferramentas/montar-arquivo.cjs dados.json saida.html`. O arquivo com os dados dele não vem para o Git
- `ferramentas/arquivo.js`: o salvar do arquivo. `testes/arquivo.cjs`: abre, altera, salva e reabre
- `testes/tela.cjs`: passa pelas funções em tela de celular e de computador, com dados de mentira

- `ferramentas/ponte.js` e `ferramentas/montar-apps.cjs`: põem os apps Tocar de Ouvido e Site de Matematica dentro do sistema, sem mudar os originais. Site: `node ferramentas/montar-apps.cjs pasta` e subir a pasta junto com `estudos.html` (como `index.html`). Arquivo: `montar-arquivo.cjs` já inclui os dois (precisa do esbuild)
- `testes/apps.cjs`: abre os dois no site e no arquivo e confere progresso, tempo e imagens

## Apps dentro do sistema
O progresso de cada app fica em `config/app-ouvido` e `config/app-matematica`, no formato do próprio app. O tempo de uso vira estudo do dia: matemática no assunto Matemática; ouvido no instrumento escolhido lá dentro (Teclado, Violão ou Violino). Mudou um dos apps? Rode de novo o `montar-apps.cjs` e atualize o site e o arquivo. O progresso feito nos endereços públicos dos apps não vem sozinho: copie o código na tela Progresso de lá e cole na de cá.

## Skill
Visual: `sistema-imersivo` (ícones, animações e transições). Não usar o padrão de site de `ux-ui-sites`: Mazoni recusou. Ícones Lucide (licença ISC), fonte Onest. Conteúdo do reel: `estudar-reels`

## Estado atual
Terceira versão, 29/12/2026: cara de sistema, com menu lateral no PC e embaixo no celular, modo foco, transições e botão para desligar as animações. Telas: Hoje, Assuntos, Bíblia, Metas, Lembretes. Assuntos: Ficar mais inteligente, Violão, Teclado, Violino, Melhorar no que já sei. Tópico aprendido volta para revisão depois de 1, 7, 30 e 90 dias.

## Limites
- O arquivo tem uns 12 MB, por causa dos sons e desenhos dos dois apps.
- No celular, o arquivo guardado no Drive não salva por cima dele mesmo; lá só o site online salva sozinho. Site e arquivo não trocam dados entre si.
- O site não toca aviso no celular. Cada lembrete tem um link para a agenda do Google, que toca.

## Próximos passos
- Saber o nível no teclado, que outras habilidades melhorar, e quantas horas por semana

## Bíblia
Os 1.189 capítulos divididos em 365 dias por quantidade de versículos (tabela do pacote `bible-tools`, MIT). A ordem padrão é de Gênesis a Apocalipse, em sequência (pedido de Mazoni). Dá para trocar para Antigo e Novo alternados ou cronológica aproximada. O progresso é guardado por capítulo (`biblia/<livro>` {c1: data}), então trocar a ordem ou redividir não perde nada. Ideias de: https://www.bibliaon.com/planos_de_leitura_da_biblia , https://www.bibliaon.com/plano_de_leitura_biblica_2027/ , https://www.bibliaon.com/a_biblia_em_ordem_cronologica e o plano M'Cheyne na Bible.com. São os 66 livros da Bíblia evangélica. "Ler" abre a NVI na Bible.com.

## Referência
Reel de abraao.lincolnmnz, visto em 29/12/2026 pelas legendas, sem áudio: https://www.instagram.com/reel/DhfYvCMoMlM/
Lista de dez assuntos: etimologia, mitologia, neurociência, numerologia, gematria, alquimia, psicologia junguiana, ciência do corpo, hermetismo e metafísica. Entraram como tópicos em Ficar mais inteligente.

## De onde veio
Projeto "Novo Ano 2027", conversa "Criar site de estudos 2027"
