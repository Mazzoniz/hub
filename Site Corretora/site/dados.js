// TUDO O QUE MUDA NO SITE FICA AQUI.
// Medidas das plantas em metros. A metragem é calculada sozinha (quintal não entra na conta).
const CORRETORA = {
  demo: true,                 // troque para false quando os dados forem reais: some a faixa de demonstração
  nome: 'Helena',             // nome completo, ou o abreviado registrado no CRECI
  profissao: 'Corretora de imóveis',
  creci: 'CRECI 00000-F',
  whatsapp: '',               // só números, com 55 e DDD. Vazio: o WhatsApp abre e a pessoa escolhe o contato
  documento: 'CPF ou CNPJ a preencher',
  endereco: 'Endereço a preencher',
  email: '',
};

// ambiente: [nome, tipo, x, y, largura, altura]   tipos: estar, quarto, molhado, passagem, externo
// porta: [x, y, 'h' ou 'v', lado que abre (1 ou -1)]   vao e janela: [x, y, 'h' ou 'v', comprimento]
// nota: [x, y, 'bom' ou 'atencao', texto]
const IMOVEIS = [
  { codigo: '104', negocio: 'comprar', tipo: 'Apartamento', bairro: 'Alto da Estação', titulo: 'Três quartos e varanda no Alto da Estação',
    preco: 640000, condominio: 780, iptu: 165, quartos: 3, banheiros: 2, vagas: 2, atualizado: '2026-12-29', destaque: true,
    texto: 'Quarto andar, com elevador. A sala junta com a varanda e fica do lado oposto aos quartos, então dá para receber gente sem acordar quem dorme cedo.',
    w: 11, h: 10.5,
    ambientes: [['Suíte','quarto',0,0,3.6,3.6],['Banho','molhado',3.6,0,1.8,3.6],['Quarto','quarto',5.4,0,2.8,3.6],['Quarto','quarto',8.2,0,2.8,3.6],['','passagem',0,3.6,9.2,1.1],['Banho','molhado',9.2,3.6,1.8,2.3],['Sala','estar',0,4.7,6.2,4.3],['Serviço','molhado',6.2,4.7,3,1.2],['Cozinha','molhado',6.2,5.9,4.8,3.1],['Varanda','passagem',0,9,6.2,1.5]],
    portas: [[2.5,3.6,'h',-1],[3.6,.35,'v',1],[7.2,3.6,'h',-1],[8.3,3.6,'h',-1],[9.2,3.75,'v',1],[0,5.2,'v',1]],
    vaos: [[3,4.7,'h',1.4],[6.6,5.9,'h',1.4],[6.2,6.8,'v',1.2],[1.2,9,'h',3]],
    janelas: [[0.9,0,'h',1.7],[4.2,0,'h',.6],[6,0,'h',1.6],[8.8,0,'h',1.6],[11,6.8,'v',1.5],[11,4.5,'v',.6]],
    notas: [[5.3,9.75,'bom','A varanda pega sol da manhã. Às três da tarde já está na sombra.'],[9.9,8.35,'atencao','A cozinha é de 1998 e precisa de reforma. Já contei isso na hora de avaliar.'],[1,.9,'bom','Quarto dos fundos: com a janela fechada, não ouvi a rua.'],[8.75,5.3,'atencao','Na área de serviço cabe a máquina ou o tanque grande. Os dois, não.']] },

  { codigo: '101', negocio: 'comprar', tipo: 'Apartamento', bairro: 'Centro', titulo: 'Dois quartos no Centro, sem elevador',
    preco: 298000, condominio: 310, iptu: 62, quartos: 2, banheiros: 1, vagas: 0, atualizado: '2026-12-27',
    texto: 'Segundo andar de um prédio de três. O condomínio é baixo porque não há portaria nem elevador. São 34 degraus até a porta.',
    w: 8, h: 7.5,
    ambientes: [['Quarto','quarto',0,0,3.2,3.5],['Quarto','quarto',3.2,0,2.8,3.5],['Banho','molhado',6,0,2,3.5],['Sala','estar',0,3.5,4.8,4],['','passagem',4.8,3.5,3.2,1.1],['Cozinha','molhado',4.8,4.6,3.2,2.9]],
    portas: [[2.2,3.5,'h',-1],[4.9,3.5,'h',-1],[6.4,3.5,'h',-1],[0,6.3,'v',1]],
    vaos: [[4.8,3.6,'v',.9],[5.2,4.6,'h',1.2]],
    janelas: [[.8,0,'h',1.6],[3.9,0,'h',1.4],[6.7,0,'h',.6],[1,7.5,'h',2.6],[8,5.4,'v',1.4]],
    notas: [[1.4,4.7,'bom','Pé-direito de 2,90 m. A sala parece maior ao vivo do que na planta.'],[3.7,6.7,'atencao','A janela da sala dá para a rua do comércio. Tem barulho até umas sete da noite.'],[7.2,1.1,'bom','Banheiro com janela e espaço para um armário.']] },

  { codigo: '102', negocio: 'comprar', tipo: 'Casa', bairro: 'Jardim das Mangueiras', titulo: 'Casa térrea com quintal e três quartos',
    preco: 475000, condominio: 0, iptu: 118, quartos: 3, banheiros: 1, vagas: 2, atualizado: '2026-12-22',
    texto: 'Uma casa sem degraus, da calçada ao quintal. Os três quartos ficam juntos, na parte da frente, e a cozinha abre para os fundos.',
    w: 10, h: 12,
    ambientes: [['Quarto','quarto',0,0,3.6,3.4],['Quarto','quarto',3.6,0,3.2,3.4],['Quarto','quarto',6.8,0,3.2,3.4],['','passagem',0,3.4,7.6,1.1],['Banho','molhado',7.6,3.4,2.4,2.2],['Sala','estar',0,4.5,5.2,4.5],['Serviço','molhado',5.2,4.5,2.4,1.1],['Cozinha','molhado',5.2,5.6,4.8,3.4],['Quintal','externo',0,9,10,3]],
    portas: [[2.6,3.4,'h',-1],[5.7,3.4,'h',-1],[6.8,3.4,'h',-1],[7.6,3.6,'v',1],[0,7.4,'v',1],[8.6,9,'h',1]],
    vaos: [[2,4.5,'h',1.2],[5.6,5.6,'h',1.4],[5.2,6.6,'v',1.2]],
    janelas: [[1,0,'h',1.6],[4.4,0,'h',1.6],[7.6,0,'h',1.6],[1.2,9,'h',2.4],[10,4.2,'v',.6],[10,6.6,'v',1.4]],
    notas: [[2.2,10.6,'bom','A mangueira do quintal faz sombra na cozinha a tarde toda.'],[9.3,5.1,'atencao','Um banheiro só para três quartos. Há espaço para fazer outro no lugar do serviço.'],[1.2,5.5,'atencao','O telhado foi trocado, mas a parte elétrica ainda é antiga.']] },

  { codigo: '106', negocio: 'comprar', tipo: 'Apartamento', bairro: 'Centro', titulo: 'Um quarto com sala larga',
    preco: 235000, condominio: 420, iptu: 48, quartos: 1, banheiros: 1, vagas: 1, atualizado: '2026-12-18',
    texto: 'A sala ocupa toda a frente e comporta mesa e sofá sem aperto. Prédio com elevador e uma vaga coberta.',
    w: 7.5, h: 6,
    ambientes: [['Quarto','quarto',0,0,3.6,3],['Banho','molhado',3.6,0,1.8,3],['Cozinha','molhado',5.4,0,2.1,3],['Sala','estar',0,3,7.5,3]],
    portas: [[2.6,3,'h',-1],[4.1,3,'h',-1],[7.5,4.4,'v',-1]],
    vaos: [[5.9,3,'h',1.1]],
    janelas: [[1,0,'h',1.6],[4.2,0,'h',.6],[5.9,0,'h',1.1],[1.5,6,'h',3]],
    notas: [[1.2,4.1,'bom','Vista livre para a praça, sem prédio na frente.'],[6.5,2.1,'atencao','Na cozinha não cabe geladeira de duas portas. Eu medi.']] },

  { codigo: '105', negocio: 'alugar', tipo: 'Casa', bairro: 'Jardim das Mangueiras', titulo: 'Casa de dois quartos que aceita cachorro',
    preco: 1650, condominio: 0, iptu: 74, quartos: 2, banheiros: 1, vagas: 1, atualizado: '2026-12-28',
    texto: 'O proprietário aceita animais e deixa isso escrito no contrato. O portão do quintal é fechado até embaixo.',
    w: 7, h: 11.4,
    ambientes: [['Quarto','quarto',0,0,3.6,3.2],['Quarto','quarto',3.6,0,3.4,3.2],['','passagem',0,3.2,4.8,1],['Banho','molhado',4.8,3.2,2.2,2.2],['Sala','estar',0,4.2,4.8,4.8],['Cozinha','molhado',4.8,5.4,2.2,3.6],['Quintal','externo',0,9,7,2.4]],
    portas: [[2.6,3.2,'h',-1],[3.8,3.2,'h',-1],[4.8,3.3,'v',1],[0,7.5,'v',1],[5.6,9,'h',1]],
    vaos: [[1.8,4.2,'h',1.2],[4.8,6,'v',1]],
    janelas: [[.9,0,'h',1.6],[4.6,0,'h',1.5],[1,9,'h',2.2],[7,4,'v',.6],[7,6.6,'v',1.2]],
    notas: [[1.6,10.3,'bom','Quintal cimentado, com ralo e torneira.'],[6.1,8.3,'atencao','Cozinha estreita: duas pessoas não passam juntas.'],[3.7,5.1,'bom','Sala boa para trabalhar. O sinal de celular pegou bem aqui.']] },

  { codigo: '103', negocio: 'alugar', tipo: 'Studio', bairro: 'Alto da Estação', titulo: 'Studio a cinco minutos da estação',
    preco: 1390, condominio: 340, iptu: 39, quartos: 1, banheiros: 1, vagas: 0, atualizado: '2026-12-20',
    texto: 'Trinta metros bem divididos, com a cama longe da porta. Prédio com lavanderia no térreo.',
    w: 6, h: 5,
    ambientes: [['Sala e quarto','estar',0,0,6,3.2],['Cozinha','molhado',0,3.2,3.6,1.8],['Banho','molhado',3.6,3.2,2.4,1.8]],
    portas: [[4.2,3.2,'h',1],[0,3.8,'v',1]],
    vaos: [[.7,3.2,'h',2.2]],
    janelas: [[1.5,0,'h',3]],
    notas: [[1,1,'bom','Janela de três metros. Nem acendi a luz na visita.'],[2.9,4.3,'atencao','Não há ponto para máquina de lavar. A lavanderia do prédio é paga.']] },
];
