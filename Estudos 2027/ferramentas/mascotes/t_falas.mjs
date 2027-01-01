import {analisar,fala,QUEM,FALAS} from './falas.js';import {CLIPES} from './clipes.js';import assert from 'assert';
for(const [l,[b,c]] of Object.entries(QUEM)){for(const x of b==='auto'?['nexo','lume']:b==='dupla'?['nexo','lume']:[b])assert(CLIPES[x][c],l+' '+x+' '+c)}
const g=(c,v,d,f='Pix / Dinheiro',o={})=>({categoria:c,valor:v,data:d,forma:f,...o});
const S={config:{metaNome:'Violino',metaValor:1500},meses:{'2027-01':{entradas:[],gastos:[g('🧺 Mercado','R$ 320,50','2027-01-03'),g('🍔 Restaurante',180,'2027-01-09'),g('🧾 Assinaturas',60,'2027-01-05','Crédito'),g('Outros',999,'2027-01-02','Crédito Passado',{fatura:true})],contas:[{nome:'Luz',planejado:150,pago:false},{nome:'Net',valor:100,pago:true}],reservas:[]},'2026-12':{entradas:[],gastos:[g('🧺 Mercado',300,'2026-12-03'),g('🍔 Restaurante',50,'2026-12-08'),g('🧾 Assinaturas',60,'2026-12-05'),g('🧺 Mercado',500,'2026-12-28')],contas:[],reservas:[]}}};
const x={k:'2027-01',ini:'2027-01-01',fim:'2027-01-31',resta:900,ent:2000},a={ini:'2026-12-01'};
let r=analisar(S,'2027-01-10',x,a);console.log(r.map(y=>y.id+': '+y.texto).join('\n'));
const id=(r,i)=>r.find(y=>y.id===i)?.texto;assert(id(r,'ritmo').includes('150,50 a mais'));assert(id(r,'categoria').includes('Restaurante')&&id(r,'categoria').includes('130,00'));assert(id(r,'contas').includes('750,00'));assert(!id(r,'sobra'));
r=analisar(S,'2027-01-25',x,a);assert(id(r,'sobra').includes('Violino'));assert(!/sobram/.test(id(r,'contas')));
r=analisar(S,'2027-01-25',{...x,resta:-40},a);assert(r[0].id==='limite');assert(!/não cobre/.test(id(r,'contas')));
r=analisar(S,'2027-01-10',{...x,resta:100},a);assert(id(r,'contas').includes('não cobre: faltam R$\u00a050,00'));
assert(analisar({meses:{}},'2027-01-10',x,a)[0].id==='vazio');assert(analisar({config:{},meses:{'2027-01':{entradas:[],gastos:[],contas:[],reservas:[]}}},'2027-01-10',{...x,ent:0,resta:0},null)[0].id==='ok');
assert(fala('hoje',{hora:9,t:3,semente:0,nome:'Mazoni'})==='Bom dia, Mazoni. Hoje são 3 missões.');assert(!Object.values(FALAS).flatMap(f=>Array.isArray(f)?f:Object.values(f).flat()).some(s=>/\{nome\}/.test(s)&&fala&&!/, \{nome\}/.test(s)));console.log('contas do Byte: ok');
