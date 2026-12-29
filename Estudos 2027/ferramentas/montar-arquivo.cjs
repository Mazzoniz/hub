// Junta a página e os dados em um arquivo só. Uso: node montar-arquivo.cjs dados.json saida.html
// dados.json: {"assuntos":{"id":{...}},"topicos":{...}}
const fs=require('fs'),path=require('path'),aq=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const docs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let h=aq('../estudos.html');const troca=(a,b)=>{if(!h.includes(a))throw Error('Não achei: '+a);h=h.replace(a,()=>b)};
const dados=JSON.stringify({arquivo:Date.now().toString(36),rev:1,docs}).replace(/</g,'\\u003c');
troca(/<meta name="claude:search".*\n/.exec(h)[0],'');
troca('</style>',`#barra{position:sticky;top:0;z-index:6;background:#0b0e12;color:#fff}#barra .w{display:flex;align-items:center;gap:12px;min-height:52px}#sv{flex:1;font-size:15px}#barra button{border-color:#fff}
#conflito{background:#fff;color:#151a21;padding:14px 0}#conflito .ac{margin-top:10px}#conflito #cs{background:#c8322b;border-color:#c8322b;color:#fff}#conflito #cn{border-color:#151a21}
nav{top:52px}
</style>`);
troca('<nav aria-label="Abas">',`<div id="barra"><div class="w"><span id="sv" role="status"></span><button id="salvar">Salvar</button></div><div id="conflito" role="alert" hidden><div class="w"><p id="ct"></p><div class="ac"><button id="cs">Continuar</button><button id="cn">Cancelar</button></div></div></div></div>
<nav aria-label="Abas">`);
troca('<script>\n{\nconst $=',`<script type="application/json" id="dados">${dados}</script>\n<script>\n${aq('arquivo.js')}</script>\n<script>\n{\nconst $=`);
fs.writeFileSync(process.argv[3],h);
