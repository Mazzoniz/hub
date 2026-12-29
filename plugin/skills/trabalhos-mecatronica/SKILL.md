---
name: trabalhos-mecatronica
description: Dados fixos e padrão para os trabalhos acadêmicos do curso de Mecatrônica do usuário (capa, folha de rosto, cabeçalho, autores, professora, cidade). Use sempre que o usuário pedir trabalho, relatório, resumo, pesquisa, apresentação, slides, atividade ou qualquer entrega da faculdade/curso, mesmo que não fale em capa ou autores, para já preencher os dados da dupla sem perguntar de novo.
---

# Trabalhos do curso de Mecatrônica

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/trabalho.py novo trabalho.md` cria o texto-modelo e `python ferramentas/trabalho.py word trabalho.md trabalho.docx` monta o Word com capa, folha de rosto, sumário, margens e numeração. A dupla e a professora vêm da tabela abaixo: se a instituição for informada, ponha uma linha `Instituição` nela. O sumário ganha as páginas quando o Word abre e pergunta se pode atualizar.

O usuário estuda Mecatrônica e faz os trabalhos em dupla. Use estes dados para não precisar perguntar toda vez.

## Dados fixos

| Campo | Valor |
|---|---|
| Curso | Mecatrônica |
| Autores (dupla) | Gabriel Santos da Silva e Luiz Henrique Panizzi |
| Professora orientadora | Larissa |
| Cidade | São José dos Pinhais – PR |
| Ano | o ano atual |

Se o nome da instituição, da disciplina ou o sobrenome da professora forem necessários e não estiverem na conversa, pergunte uma vez e deixe um campo `[preencher]` no lugar, em vez de inventar.

## Capa padrão (estilo ABNT)

Centralizado, nesta ordem:

```
[NOME DA INSTITUIÇÃO]
CURSO DE MECATRÔNICA

GABRIEL SANTOS DA SILVA
LUIZ HENRIQUE PANIZZI

[TÍTULO DO TRABALHO]

SÃO JOSÉ DOS PINHAIS – PR
[ANO]
```

## Folha de rosto

Autores, título, e uma nota à direita:
"Trabalho apresentado ao curso de Mecatrônica, como requisito parcial de avaliação, sob orientação da professora Larissa."
Depois cidade e ano.

## Como escrever

- Português do Brasil formal, em linguagem de estudante técnico: claro, sem enrolação.
- Estrutura usual: Introdução, Desenvolvimento (com subtítulos), Conclusão e Referências (ABNT).
- Em slides, coloque os nomes da dupla e a professora no primeiro slide.
- Pergunte o formato de entrega (Word, PDF, slides) só se o pedido não deixar claro.
