---
name: controle-de-gastos
description: Programa "Controle de Gastos" do Mazoni (HTML único, controle de gastos mensais + parcelas por dia de pagamento 15/30 + dashboard). Use quando o usuário pedir para mudar, corrigir, abrir, testar ou enviar pro GitHub o controle de gastos, a planilha de gastos, as parcelas ou o dashboard.
---

# Controle de Gastos

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`node ferramentas/gastos.js publica "...com meus dados.html" "Controle de Gastos.html"` gera a versão sem dados e para se algum nome pessoal sobrar; `atualiza` leva o programa novo para a versão pessoal sem perder os lançamentos do bloco inicial; `confere` diz se pode ir para o GitHub. Use sempre isto em vez de trocar o bloco à mão.

## Como falar com o usuário
- Sempre em português, frases curtas, sem termos técnicos. Ele não quer ter trabalho: faça você mesmo.
- Ele usa principalmente no PC (Brave). Layout centralizado, botões e ícones grandes, visual que NÃO pareça Excel/Google Sheets, com bastante respiro entre blocos.
- Visual atual ("caderno", feito em dez/2026 com a skill frontend-design): papel azulado, barra lateral azul-caneta (`--side`), marca-texto amarelo (`--paid`, classe `.mk`) para "pago" e para o destaque "Ainda dá pra gastar" no topo do mês. Fontes Bricolage Grotesque (títulos/números grandes) + Instrument Sans (texto). Sem rótulos em CAIXA ALTA. Os números do mês ficam numa faixa única (`.kpis`). Mantenha esse estilo nas próximas mudanças.

## Onde estão os arquivos
- Pasta de trabalho: `C:\Outros\Claude Code` (nunca usar OneDrive\Documentos).
- Os arquivos ficam em `C:\Outros\Claude Code\Softwares\`:
  - `Controle de Gastos.html` — versão pública, SEM dados pessoais (vai pro GitHub).
  - `Controle de Gastos - com meus dados.html` — cópia pessoal com os dados das planilhas. NUNCA enviar pro GitHub.
  - `README.md` — descrição em português.
- Se não achar, procure por `*Gastos*.html` dentro de `C:\Outros\Claude Code`. Há uma cópia de segurança da versão sem dados em `modelo/Controle de Gastos.html` dentro desta skill.
- Planilhas originais (referência): `C:\Users\Mazzo\Downloads\2027 - Planilha de gastos mazonio.xlsx` e `C:\Users\Mazzo\Downloads\Planilha de Gastos.xlsx`.

## Regra das duas versões
Toda mudança de código deve ir para AS DUAS cópias. A única diferença entre elas é o bloco de dados iniciais:
- `const SEED_BLOCOS = ...` (parcelas, salários por bloco, pagos)
- o config padrão em `defaultState()` (nome, meta, valor da meta, reserva) e as `notas`.
Na versão pública: `SEED_BLOCOS = [{"nome":"15","salario":{},"itens":[]},{"nome":"30","salario":{},"itens":[]}]`, config `{nome:"",pronomes:"Masculinos",metaNome:"Minha meta",metaValor:0,reservaMeta:0,diaInicio:1}`, notas `""`.
O jeito mais seguro: editar a versão com dados e depois gerar a pública trocando só esses trechos (ou vice-versa). Nunca copie valores pessoais para a pública.

## Como o programa funciona (resumo técnico)
- Um único arquivo HTML + CSS + JavaScript puro, sem bibliotecas. Fonte Inter (Google Fonts). Barra lateral de 270px.
- Dados salvos no navegador (localStorage), chave `planilha-gastos-v2`; tema em `planilha-gastos-tema` (auto/claro/escuro via `data-theme`). Mudar a estrutura dos dados exige ajustar `migrate()` para não perder o que ele já lançou.
- Telas (`view`): `"inicio"` (3 blocos de configuração), `"dash"` (dashboard), `"AAAA-MM"` (mês).
- Funções principais: `render()`, `renderInicio`, `renderMes`, `renderDash`, `renderModal` (popup de parcelas), `renderSide`, `renderTop`, `save()` (também empilha o desfazer, até 60 passos; Ctrl+Z), `undo()`, `tot(k)` (totais do mês), `periodo(k)` (de quando até quando: `m.inicio/m.fim` ou `config.diaInicio`), `salOf(b,k)` (salário do bloco no mês; do mês atual em diante usa `b.salarioAtual`), `saldoMes`, `movimentos`, `dashRange`, `chart`, `toast`.
- Cálculo do mês: saídas = gastos + reservas + contas pagas − crédito; entradas = recebidas + saldo do mês anterior (quando `m.trazSaldo` ligado).
- Crédito: botão copia o gasto pro mês seguinte como `{forma:"Crédito", fatura:true, origem}` e marca `copiadoPara` no original (não duplica, aviso some). Coluna "Pago?" troca Crédito ↔ Crédito Passado.
- "Puxar salário" adiciona entradas como recebidas sem duplicar (`src "sal:"+id`). "Puxar parcelas" cria contas com `src` = id da parcela; marcar pago sincroniza com `item.pagos`.
- Popup de parcelas: blocos "15" e "30", meses Jul/2025–Jun/2027 (24 visíveis), modo marcar pagos, "Desmarcar pagos", "Alterar salário por período", "Novo parcelamento", salário atual por bloco.
- Dashboard: semana / mês / ano, com anterior/próximo/hoje, gráfico SVG e categorias.
- Atenção: na planilha original algumas fórmulas de Soma pulam linhas; o programa soma todas (é proposital).

## Depois de mudar
1. Conferir a sintaxe: extrair o `<script>` e rodar `node --check` (Python com `-I` se precisar).
2. Se possível, abrir no navegador embutido e testar o que mudou (totais, desfazer, crédito, dashboard).
3. Lembrar o usuário que, se ele usar o arquivo em outro navegador, os lançamentos não vão junto (ficam no navegador); backup pelo próprio programa.

## Enviar pro GitHub
O programa vive em dois repositórios:
- **Hub (privado):** `C:\Outros\Claude Code`, remoto `origin` = https://github.com/Mazzoniz/hub. Toda mudança vai pra ele junto com o resto do hub (ver `CLAUDE.md` do hub). O `.gitignore` do hub já bloqueia a cópia "com meus dados".
- **Público:** remoto `controle-publico` = https://github.com/Mazzoniz/Controle-de-Gastos (branch `main`), com `Controle de Gastos.html`, `README.md` e `.gitignore` na raiz. Para atualizar: clone esse repo numa pasta temporária, copie por cima só `Softwares\Controle de Gastos.html` e `Softwares\README.md`, confira que não há dado pessoal, faça commit e push de lá. Nunca empurre o hub para esse remoto.
- Login pelo Git Credential Manager; `gh` não está instalado. Nunca digitar senha/token pelo usuário.
- No hub, faça commit e push ao terminar, sem pedir. No repositório público, só quando ele pedir. Mensagem termina com a linha de coautoria do Claude.
