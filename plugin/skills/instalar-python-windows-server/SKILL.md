---
name: "instalar-python-windows-server"
description: "Use para empacotar, instalar, atualizar ou diagnosticar um programa Python em Windows ou Windows Server, guiando uma pessoa por acesso remoto."
---

# Programa Python em servidor Windows

> **Pasta desta skill:** `${CLAUDE_SKILL_DIR}` (se o nome aparecer sem trocar, e a pasta onde esta este arquivo). Os comandos `ferramentas/...` e as pastas de modelo citadas abaixo ficam dentro dela. Rode pelo caminho completo, a partir da pasta de trabalho, e salve o resultado na pasta de trabalho, nunca aqui dentro. No Linux e no Mac, troque `python` por `python3`.


## Comando pronto (use primeiro, não refaça)
`python ferramentas/empacota.py pasta main.py saida.zip --nome "Programa"` gera o pacote com instalar, testar, ligar com o Windows, diagnóstico, atualizar (volta sozinho se falhar) e desligar, tudo de clicar. Recusa token escrito no código e biblioteca sem versão fixa. O pacote e a trava de cópia dupla foram testados; os botões de Windows (`gerencia.ps1`) ainda não: teste num Windows limpo antes de levar ao cliente.

Guia geral. Não registre aqui endereços, nomes de servidores, senhas, tokens ou código de clientes.

## Verificar antes

- Versão do Windows e se o Python escolhido é compatível com ela.
- Processador (inclusive AVX e AVX2, exigidos por algumas bibliotecas de IA), memória, disco e GPU.
- Internet na instalação, acesso de rede aos serviços e permissão de administrador.
- Outros sistemas no mesmo servidor. Não reinicie a máquina nem mexa em tarefas de terceiros sem autorização.

## Montar o pacote

- Dependências com versão fixa e ambiente virtual próprio.
- Configuração em arquivos separados do código. Senhas e tokens vazios no pacote.
- Scripts para instalar, testar, iniciar, ligar e remover a tarefa automática, e diagnosticar.
- Caminhos calculados a partir da pasta do programa, não da pasta em que o script foi aberto.
- Leitura de JSON com `utf-8-sig`, porque o Bloco de Notas pode salvar com BOM.
- Trava para impedir duas cópias rodando juntas.
- Logs com rotação e sem credenciais.

Teste o pacote numa pasta limpa antes de entregar.

## Instalar

1. Copiar e extrair na pasta definitiva.
2. Rodar o instalador e conferir se terminou sem erro.
3. Rodar o teste.
4. A própria pessoa preenche as credenciais no servidor.
5. Criar a tarefa no Agendador, para iniciar com o Windows.
6. Rodar o diagnóstico e confirmar um resultado real.

## Atualizar

1. Abrir `taskschd.msc` e encerrar só a tarefa do programa.
2. Confirmar que nenhuma cópia continua aberta.
3. Copiar a pasta do código e a de configuração como backup.
4. Extrair a atualização, que não deve incluir a configuração.
5. Executar a tarefa e rodar o diagnóstico.
6. Se falhar, encerrar a tarefa e devolver o backup.

## Guiar a pessoa

- Linguagem simples, passos numerados, uma ação por passo.
- Caminho completo e nome do botão no idioma da tela.
- Peça um print sem senhas no ponto de conferência e responda só o próximo passo.
- Antes de apagar, confirme qual máquina e faça cópia do que não pode ser recuperado.

## Diagnosticar

| Sintoma | Verificar |
|---|---|
| Fecha logo ao abrir | Rodar pelo terminal, ler o erro, conferir JSON e caminhos |
| Funciona na mão, mas não na tarefa | Usuário da tarefa, permissões, pasta inicial, variáveis de ambiente |
| Parece travado | Janela em modo de seleção após um clique, ou espera de rede |
| Resultado duplicado | Duas cópias abertas ou duas máquinas na mesma fonte |
| Lento | Medir cada etapa antes de mudar threads ou hardware |

Só diga que está instalado quando o diagnóstico confirmar.