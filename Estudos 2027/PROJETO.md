# Estudos 2027

## O que é
Site (artifact do Claude) para Mazoni se guiar e estudar em 2027: uma aba por assunto, com tópicos, tempo de estudo, metas, lembretes, materiais e anotações, e um painel com gráficos e o ano inteiro dia a dia.

## Arquivos
- Online (privado): https://claude.ai/artifact/AioTGbW19aH3w2KSXfnk5G
- `estudos.html`: código da página. Os dados ficam no banco do artifact, não aqui
- Versão em arquivo (pedido de Mazoni, "tipo um arquivo Excel"): um HTML só, com os dados dentro, que salva por cima dele mesmo no Chrome ou Edge do PC. `node ferramentas/montar-arquivo.cjs dados.json saida.html`. O arquivo com os dados dele não vem para o Git
- `ferramentas/arquivo.js`: o salvar do arquivo. `testes/arquivo.cjs`: abre, altera, salva e reabre
- `testes/tela.cjs`: passa pelas funções em tela de celular e de computador, com dados de mentira
- `testes/hub.cjs`: missões, roteiro e gastos
- `testes/salvos.cjs`: o mesmo para a aba Salvos

- `ferramentas/ponte.js` e `ferramentas/montar-apps.cjs`: põem os apps Tocar de Ouvido e Site de Matematica dentro do sistema, sem mudar os originais. Site: `node ferramentas/montar-apps.cjs pasta` e subir a pasta junto com `estudos.html` (como `index.html`). Arquivo: `montar-arquivo.cjs` já inclui os dois (precisa do esbuild)
- `testes/apps.cjs`: abre os dois no site e no arquivo e confere progresso, tempo e imagens

## Apps dentro do sistema
O progresso de cada app fica em `config/app-ouvido` e `config/app-matematica`, no formato do próprio app. O tempo de uso vira estudo do dia: matemática no assunto Matemática; ouvido no instrumento escolhido lá dentro (Teclado, Violão ou Violino). Mudou um dos apps? Rode de novo o `montar-apps.cjs` e atualize o site e o arquivo. O progresso feito nos endereços públicos dos apps não vem sozinho: copie o código na tela Progresso de lá e cole na de cá.

## HUB 2027 (01/01/2027)
O site passou a se chamar HUB 2027 (a pasta e os endereços continuam os mesmos).
- **Início**: paisagem que muda com a hora (`cena`), missões do dia, atalhos, semana e calendário do ano. O nome da saudação fica em `config/perfil` {nome}, só no banco.
- **Missões**: a Bíblia é de todo dia e não sai da lista. Os outros assuntos entram pelo dia da semana (`SEMR`); o violino troca com o teclado em 1º de agosto (`VIOLINO`). `ateM` espalha as 263 aulas até dezembro; nos outros dias a missão é revisão ou prática (`PRAT`). Aula não feita não acumula. A missão se conclui sozinha com uma aula ou 10 minutos no assunto, ou à mão. Guardado em `config/missoes`: `f_AAAAMMDD` (marcadas à mão) e `t_AAAAMMDD` (trocadas só naquele dia).
- **Roteiro do ano**: `simula` calcula de hoje a 31 de dezembro qual aula cai em que dia.
- **Mascotes** (aprovados em 01/01/2027): Byte só em Gastos, com frases de `Mascotes.analisar` sobre os números da tela; Nexo e Lume no resto (`MQ` diz quem fica onde, `MFA` tem as falas). Início dá boas-vindas e reage a cada missão; fim de aula; os dois juntos no dia completo, uma vez por dia. Cada um pode ser escondido na própria área. Ele fica em pé dentro do cartão da área (`.cm`), com a fala em balão apontando para ele, nunca em cartão separado: Mazoni achou desconexo. `mcSinc` escolhe o lugar a cada `desenha`. Os arquivos ficam em `mascotes/` e sobem com o site. O site não aceita `.glb`: o modelo vai em `.json`, em base64. O arquivo único sai sem mascotes (`TEMB=false`). Como foram feitos: `ferramentas/mascotes/`; o porquê: `pesquisa/pesquisa-mascotes-de-apoio.md`. Teste: `testes/mascotes.cjs`.
- **Gastos**: o projeto `Softwares/Controle de Gastos.html` roda dentro da aba. Resumo é a tela rápida do HUB; Mês, Parcelas, Painel e Ajustes são as telas do projeto, abertas em `#treino.dentro`. O original não muda: `montar-apps.cjs` copia, põe `gastos-dentro.css` (cores, fonte, listas em cartões no celular) e liga as abas. Mudou o projeto? Monte de novo e suba `gastos/`. No celular (até 900 px), Parcelas é uma tela do HUB (`telaParc`), em lista com botão de pago, porque a tabela do projeto não cabe; no PC segue a tabela. Pago vale na conta do mês e na parcela ao mesmo tempo (`gPg`). Tudo usa o mesmo estado, em `config/app-gastos`. Se mudar categoria ou conta do saldo, mude também `GCAT` e `gTot`; `testes/hub.cjs` compara. Dados de gastos ficam só no banco privado, nunca aqui.
- **Gratidão** (pedido de 01/01/2027): 3 motivos por dia, em `gratidao/<AAAA-MM-DD>` {m1, m2, m3, em}. Cartão no início e aba própria, com o ano em quadradinhos e a leitura por mês ou do ano todo. Salva sozinho; `desenha` não refaz a tela enquanto a pessoa escreve. Os textos são pessoais: só no banco, nunca no Git. Teste: `testes/gratidao.cjs`.
- **Atividades** (pedido de 01/01/2027): `atividades/<id>` {nome, min previsto, prazo, feita, feitaEm, fim, seg contados, ini quando o cronômetro corre, criado}. Uma corre por vez; começar outra pausa a anterior. O tempo não conta como estudo.
- **Metas de todo dia** (mesmo pedido): `habitos/<AAAA-MM-DD>` {agua em ml, flex, orar, orarIni, dormir}. Água de 250 em 250 ml, flexões normais de 5 em 5, oração com 5 minutos no relógio. Dormir em horário adequado é só marcar: Mazoni não quer hora definida. Não contam para o dia completo. Ano em Metas.
- **"Melhorar no que já sei"** saiu a pedido: `liga` esconde o id `melhorar`, sem apagar do banco.
- **Fala do mascote**: o X fecha só a fala (`hub-falas`, no aparelho); um toque no mascote traz de volta.
- **Anotações** (pedido de 01/01/2027, com pesquisa): `ideias/<id>` {t, em, mod, fixa, lixo, au, seg}. Sem título nem categoria, busca sem acento, fixar, virar atividade, lixeira de 30 dias, rascunho no aparelho (`hub-rascunho`). Áudio só onde existe `claude.use('audio')` (APK): o som fica no celular e não vai na cópia. Textos pessoais: nunca no Git. Pesquisa: `pesquisa/notas/anotacoes*.md`.
- **Calistenia** (mesmo dia): 37 aulas em `aulas/calistenia.txt`, missão às terças, quintas e sábados, e a escada de flexões (`FLX`, 23 degraus, marcados em `config/calistenia`). `assuntoNovo` cria o assunto uma vez (`config/novos`), também no app já instalado. Os critérios de passagem são convenção de treinadores; vídeos confirmados só por título e canal. Não achamos vídeo em português de profissional com CREF. Falta revisão de um professor de educação física. Pesquisa: `pesquisa/notas/calistenia_*.md`.
- Testes: `testes/ideias.cjs` cobre as duas.
- Teste das quatro coisas: `testes/atividades.cjs` e `testes/mascotes.cjs`.
- **Guardar uma cópia** (Assuntos): só aparece onde a página pode salvar arquivo (`downloads`). Gera `id="dados"` com `{docs}`, que o Trazer lê.
- No celular: 4 abas e "Mais"; no PC, tudo no menu.
- Ao atualizar o site, suba `index.html` e, se o programa mudou, a pasta `gastos/` feita por `montar-apps.cjs`. Não use o modo que substitui tudo, para não perder `salvos/`.
- O link aberto e o arquivo ainda estão na versão de 30/12.

## Aulas e metas diárias (30/12/2026)
- 263 aulas em sequência, do básico: Calistenia 37, Japonês 62 (hiragana, katakana, frases, 105 kanji), Inglês 51 (A1 a B2), Libras 41, Violão 15, Teclado 13, Violino 12, Ficar mais inteligente 32. Matemática usa os 55 degraus do app dela. "Melhorar no que já sei" espera Mazoni dizer a habilidade
- Textos em `aulas/*.txt`. Mudou? `node ferramentas/montar-aulas.cjs` (confere o formato e põe dentro de `estudos.html`). O formato está explicado no começo desse arquivo. Não mude o título de uma aula já feita: o progresso é guardado pelo título
- Qual assunto usa qual curso: `CUR`, em `estudos.html`. Progresso em `trilhas/<curso>`, pontos em `pontos/<dia>`, meta em `config/diaria`, tempo em `sessoes/aula-...`
- Regras: aula, revisão ou prova vale 10 pontos, e mais 5 sem erros; treino e cronômetro, 1 por minuto. Metas de 10, 20, 30 ou 50 por dia. A cada 7 dias seguidos ganha um escudo (até 2), que cobre um dia sem estudo. A aula volta em 1, 3, 7, 16, 35 e 90 dias. Prova do nível: 80% e a tarefa final. A Bíblia não dá pontos, de propósito
- Libras: nunca descrever de memória como se faz um sinal. Cada sinal leva ao vídeo no dicionário da UFV; `SINAIS` lista os que têm página lá (visto em 30/12/2026). Não usar a busca daquele site: ela mostra propaganda de cassino. Falta a revisão de uma pessoa surda
- Japonês: `aulas/japones.txt`, com `k` (letra e som) e `K` (kanji, sentido, leituras, palavras, dica); leitura em cima do kanji: `[漢字|かんじ]`. Os traços vêm do KanjiVG (`aulas/tracos/`, CC BY-SA 3.0, crédito na tela). Kanji novo: rode o `montar-aulas.cjs` com `KANJIVG=<pasta kanji do pacote kanjivg-js>`. A escrita confere começo, fim, sentido e forma de cada traço (`tracoOk`). Usa a voz japonesa do aparelho e, sem ela, a do Claude. Falta a revisão de um professor de japonês
- Voz do inglês: a do Claude no site; no arquivo, a do aparelho, se houver
- Pesquisa e fontes: `pesquisa/relatorio.md` e `pesquisa/notas/`. Links de vídeo não foram assistidos
- `testes/aulas.cjs` (com `japones` no fim, testa só o japonês): faz aulas, revisão, prova e metas com um banco de mentira

## Aba Salvos (31/12/2026)
Publicações guardadas, com capa, explicação, busca, assuntos, coleções, favoritos e vistos. A lista é pessoal: fica só no site privado, em `salvos/` (`salvos.json`, `audios.json`, `capas-00.jpg` em diante). **Nunca pôr essa pasta aqui, no link aberto nem no arquivo.** Sem ela, a aba não aparece.
- `salvos.json`: `{n, id, c assunto, t título, d explicação, l? lista, u? autor, k? coleção, v? 1 se o conteúdo só está no vídeo}`. Assuntos: `CAT` em `estudos.html`.
- Capas: folhas de 1008x768 com 8 colunas e 4 linhas; a capa do item `n` está na folha `n/32`, posição `n%32`.
- Favoritos e vistos ficam em `config/salvos` (`f_<id>`, `v_<id>`).
- Ao publicar de novo o site, mandar só o `index.html`: os arquivos de `salvos/` continuam lá.

## Link para outras pessoas (30/12/2026)
- https://mazzoniz.github.io/demos/estudos/ (repositório `demos`, pasta `estudos/`, público, fora do Google). Sem os dados de Mazoni; o progresso de cada pessoa fica no aparelho dela (`localStorage`, chave `estudos-2027`), com cópia para guardar em Assuntos
- Atualizar: `node ferramentas/montar-web.cjs <demos>/estudos`, `node testes/web.cjs <demos>/estudos`, commit e push no `demos`. Os assuntos iniciais estão em `ferramentas/inicio-web.json`. Mudou o site de Mazoni? O link não muda sozinho

## Pomodoro, 1 segundo por dia e adiantar (02/01/2027)
- **Pomodoro**: `config/pomodoro` (tempos e assunto) e `config/pomo` (o que corre). Tudo sai de `ini` e `fim`; o que passou com o app fechado é fechado na volta (`poAnda`). Cada foco vira `sessoes/pomo-<ini>`. Não corre junto com o cronômetro. No app, `claude.use('avisos')` toca com ele fechado.
- **1 segundo por dia** (`#ano`): vídeos só no celular, por `claude.use('ano')`, feito no APK. No site a aba só explica. `config/ano` {hora, liga} é o lembrete, lido pelo APK. Nada dos vídeos vai ao site nem ao hub.
- **Adiantar**: os dias no cartão de missões (até 7 dias à frente). Fica em `f_<dia>` e `e_<dia>` de `config/missoes`; `e_` faz a sequência de estudo contar o dia. Assunto ainda pendente hoje conta primeiro para hoje.
- **Contas do mês** no Resumo separadas pelo bloco de salário de onde vieram (`gContas`).
- **Calendário do celular**, só no app (`claude.use('agenda')`): compromissos em Hoje e em Lembretes, lidos na hora. Nunca gravar no banco. No site segue o link da agenda do Google.
- Teste: `testes/novos.cjs`.

## App do celular (01/01/2027)
APK para o Android de Mazoni, com o HUB inteiro dentro. Abre sem internet.
- Código: `ferramentas/app/` (`montar-app.cjs` explica o uso). Usa `estudos.html` e os apps como estão; não há segunda versão da página.
- **O APK, `dados.json`, `salvos/` e a chave de assinatura são pessoais: ficam na pasta do projeto no Claude (`app-hub/`), nunca aqui.** Sem a mesma chave, o Android não atualiza o app, e desinstalar apaga o progresso.
- O progresso fica em um arquivo do celular, com cópia interna por dia de uso (10 últimas). `dados.json` só vale na primeira abertura: atualizar o app não mexe no progresso. Celular e site não se atualizam sozinhos; a passagem é por Guardar uma cópia e Trazer.
- Lembretes e atividades com data (às 9h do dia) tocam pelo Android. A voz das aulas é a do aparelho.
- Só no app: 1 segundo por dia (câmera ou galeria, vídeos em `Movies/HUB 2027`, filme montado no celular), avisos do Pomodoro com o app fechado e a agenda do celular. A agenda é lida na hora e nunca guardada; criar evento abre a tela do próprio calendário.
- App novo: aumente `VERSAO`. Teste: `SO_PAGINA=1` no montador e `testes/app.cjs`. O teste usa um Android de mentira; ele não prova a parte Java. Em 01/01/2027 a versão 5 foi instalada por cima da 4 em um Android 16: abriu sem falha e deixou marcados os alarmes do Pomodoro e do lembrete. Ainda sem teste em aparelho: aviso tocando, câmera, filme e a agenda (versão 6).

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
