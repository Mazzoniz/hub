---
name: "descobrir-jogo-antigo"
description: "Use quando o usuário lembra só de pedaços de um jogo antigo (navegador, Flash, Facebook ou celular) e quer descobrir o nome dele."
---

# Descobrir jogo antigo

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/procura.py "robot battle" "turn based robots" --de 2006 --ate 2013 --html lista.html` monta a lista com fotos a partir do Internet Archive, com quem aparece em mais buscas primeiro. Rode no PC: na nuvem o site costuma ser bloqueado, e a busca de verdade ainda não foi testada (só a parte de juntar e ordenar). Se falhar, use a busca da internet.

## 1. Organizar as lembranças

Separe o que o usuário contou em:

- onde jogava: Click Jogos, Minijogos, Facebook, celular
- época aproximada
- gênero e como se jogava: por turnos, construção, cartas, luta
- cenas e personagens marcantes
- jogos que ele já descartou

Se faltar algo decisivo, faça uma única pergunta e comece a busca mesmo assim. Se ele descreve dois jogos, trate cada um separado.

## 2. Buscar

1. Pesquise em português e em inglês, combinando gênero, plataforma e época.
2. Procure em listas de jogos do portal citado, wikis, fóruns e vídeos.
3. Use os detalhes muito específicos só para confirmar. Eles raramente aparecem nas descrições: no caso do Chrome Wars, buscar pelo chefe médico e pelas peças dos robôs não achou nada.

## 3. Mostrar uma lista larga

Se duas ou três buscas específicas falharem, pare de insistir nelas. Monte uma lista de 10 a 20 títulos do mesmo gênero e época para o usuário bater o olho. Foi isso que funcionou antes.

Para cada título, dê o nome, o ano, uma frase sobre como era e um link de imagem ou vídeo, se houver. Ponha os mais prováveis primeiro e não repita os descartados.

## 4. Confirmar

- Só trate o jogo como encontrado quando o usuário reconhecer.
- Diga quais lembranças batem e quais não foram confirmadas.
- Confira se existe continuação ou versão com nome parecido, e qual delas ele jogou.

## 5. Depois de achar

Diga em poucas linhas se ainda dá para jogar: site oficial, restauração de fãs ou cópia preservada. Avise se pede login ou se os servidores fecharam. Ofereça deixar o jogo rodando no PC, sem começar antes de ele pedir.

Se houver memória do projeto, anote o jogo confirmado e os descartados.