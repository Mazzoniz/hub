# Controle de Gastos

Programa de controle financeiro pessoal em um único arquivo HTML. Não precisa instalar nada: é só abrir `Controle de Gastos.html` no navegador.

## O que ele faz

- **Mês a mês:** entradas, gastos, contas e reservas, com totais, comparação com o mês anterior e o "restante para gastar".
- **Período do mês:** defina de quando até quando vale cada mês (ex.: do dia 15 ao dia 14).
- **Crédito:** alerta de compras no crédito, envio para a fatura do mês seguinte e marcação de "pago" (vira Crédito Passado).
- **Saldo anterior:** opção de trazer o que sobrou do mês passado.
- **Parcelas:** grade por salário (ex.: dia 15 e dia 30) com início e fim de cada parcela, soma, salário e "+ ou −" de cada mês. As células pagas ficam em amarelo.
- **Salário atual:** vale automaticamente para os próximos meses, e dá para alterar por período.
- **Dashboard:** resumo por semana, mês ou ano, com gráficos por dia ou mês, categorias, formas de pagamento, essencial × não essencial e maiores gastos.
- **Reserva de emergência e meta,** com barra de progresso.
- **Desfazer** (Ctrl+Z), tema claro/escuro e backup em `.json`.

## Onde ficam os dados

Os lançamentos ficam salvos **no navegador** (localStorage), não no arquivo. Use **⋯ → Baixar backup** de vez em quando, e **Restaurar backup** para levar os dados para outro computador ou navegador.
