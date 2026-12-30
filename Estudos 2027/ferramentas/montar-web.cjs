// Monta o link aberto a qualquer pessoa: sem dados de ninguém, com o progresso guardado no aparelho de quem abre.
// Uso: node montar-web.cjs pasta    (a pasta vai para o repositório demos, em estudos/)
const fs=require('fs'),path=require('path'),aq=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),D=process.argv[2];
if(!D){console.error('uso: node montar-web.cjs pasta');process.exit(1)}
let h=aq('../estudos.html');const troca=(a,b)=>{if(h.split(a).length!==2)throw Error('Esperava achar uma vez: '+a);h=h.replace(a,()=>b)};
const T='Aulas curtas de inglês, Libras, japonês, matemática e música, do zero, com metas e revisão. De graça e sem cadastro.',U='https://mazzoniz.github.io/demos/estudos/';
troca(/<meta name="claude:search".*\n/.exec(h)[0],`<meta name="description" content="${T}">
<meta name="robots" content="noindex">
<meta property="og:title" content="Estudos 2027">
<meta property="og:description" content="${T}">
<meta property="og:image" content="${U}capa.png">
<meta property="og:url" content="${U}">
<link rel="icon" href="icone.svg">
`);
troca("teclado:'Você já toca. Se uma","teclado:'Para quem já toca o básico. Se nunca tocou, comece com alguém mostrando a posição das mãos. Se uma");
troca('> Você já toca, então não faz sentido começar do zero. Esta','> Estas aulas são para quem já toca o básico. Esta');
troca('<h2>Já tem um arquivo Estudos 2027?</h2><p style="margin:4px 0 14px;color:var(--mut)">Traga o progresso dele para cá. O que for igual é atualizado, e nada é apagado.</p>','<h2>Seu progresso fica neste aparelho</h2><p style="margin:4px 0 14px;color:var(--mut)">Ninguém mais vê. Se limpar os dados do navegador, ele some; no iPhone, isso também pode acontecer depois de alguns dias sem abrir. Guarde uma cópia de vez em quando. Ela também serve para levar o progresso a outro aparelho.</p><button id="copia" style="margin:0 8px 8px 0">${ico(\'arquivo\')}Guardar uma cópia</button> ');
troca('Trazer dados do arquivo</button>','Trazer minha cópia</button>');
troca("Esse arquivo não é do Estudos 2027.","Esse arquivo não é uma cópia do Estudos 2027.");
troca('<script>\n{\nconst $=',`<script type="application/json" id="inicio">${JSON.stringify(JSON.parse(aq('inicio-web.json')))}</script>\n<script>\n${aq('web.js')}</script>\n<script>\n{\nconst $=`);
fs.mkdirSync(D,{recursive:true});require('./montar-apps.cjs').copia(D);fs.writeFileSync(path.join(D,'index.html'),h);
fs.writeFileSync(path.join(D,'icone.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#101815"/><path d="m16 33 11 11 21-24" fill="none" stroke="#46c799" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>');
fs.copyFileSync(path.join(__dirname,'capa-web.png'),path.join(D,'capa.png'));
console.log('pronto em '+D);
