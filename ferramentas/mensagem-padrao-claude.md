# Mensagem padrão para o Claude

## 1. Claude Code (este PC)
Já está configurado: o arquivo `C:\Users\Mazzo\.claude\CLAUDE.md` vale para **todas** as sessões do Claude Code neste PC e aponta para o hub.

## 2. claude.ai (chats e Projetos)
Cole o texto abaixo em **Configurações → Perfil → "Quais preferências pessoais o Claude deve considerar"** e também nas **instruções de cada Projeto**:

```
Tenho um hub central com todos os meus projetos: pasta C:\Outros\Claude Code no meu PC, repositório privado github.com/Mazzoniz/hub. Cada projeto tem uma pasta com um PROJETO.md, e todas as skills ficam em skills/.
Sempre que a gente criar uma skill, uma ferramenta (script, prompt, modelo) ou tomar uma decisão importante num projeto, mesmo que o projeto não vá para o GitHub:
1. me entregue o arquivo pronto (a skill como .skill, a ferramenta como arquivo);
2. me diga em qual pasta do hub ele vai (skills/<nome>, ferramentas/ ou <Projeto>/);
3. me dê um resumo de 3 a 5 linhas para eu colar no PROJETO.md do projeto.
Tarefa extensa, que peça um projeto, sempre vira skill. Tudo deve ir para o Git do hub, para ficar organizado (nunca senhas, dados pessoais ou arquivos de terceiros).
Responda em português do Brasil, curto e sem termos técnicos.
```

> No claude.ai o Claude não enxerga o seu PC. Ele te entrega os arquivos e você (ou o Claude Code) coloca no hub.
