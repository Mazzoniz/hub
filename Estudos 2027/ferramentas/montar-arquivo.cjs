// Junta a página e os dados em um arquivo só. Uso: node montar-arquivo.cjs dados.json saida.html
// dados.json: {"assuntos":{"id":{...}},"topicos":{...}}
const fs=require('fs'),path=require('path'),aq=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const docs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let h=aq('../estudos.html');const troca=(a,b)=>{if(!h.includes(a))throw Error('Não achei: '+a);h=h.replace(a,()=>b)};
const dados=JSON.stringify({arquivo:Date.now().toString(36),rev:1,docs}).replace(/</g,'\\u003c');
troca(/<meta name="claude:search".*\n/.exec(h)[0],'');
troca('</style>',`:root{--tb:52px}#barra{position:sticky;top:0;z-index:15;background:#0b110f;color:#f1f4f2}#barra .w{display:flex;align-items:center;gap:12px;min-height:52px;max-width:none}#sv{flex:1;font-size:15px}#barra button{background:#46c799;color:#08130f}
#conflito{background:#fff;color:#141a17;padding:14px 0}#conflito .w{display:block}#conflito .ac{margin-top:10px}#conflito #cn{background:#e6e9e3;color:#141a17}
</style>`);
troca('<nav aria-label="Menu">',`<div id="barra"><div class="w"><span id="sv" role="status"></span><button id="salvar">Salvar</button></div><div id="conflito" role="alert" hidden><div class="w"><p id="ct"></p><div class="ac"><button id="cs">Continuar</button><button id="cn">Cancelar</button></div></div></div></div>
<nav aria-label="Menu">`);
// os mascotes ficam de fora do arquivo único: somariam 2 MB a cada salvamento
troca('const TEMB=true;','const TEMB=false;');
const{APPS,unico}=require('./montar-apps.cjs');
const apps=[...Object.keys(APPS),'gastos'].map(k=>`<script type="application/json" id="app-${k}">${JSON.stringify(unico(k)).replace(/</g,'\\u003c')}</script>\n`).join('');
troca('<script>\n{\nconst $=',`${apps}<script type="application/json" id="dados">${dados}</script>\n<script>\n${aq('arquivo.js')}</script>\n<script>\n{\nconst $=`);
fs.writeFileSync(process.argv[3],h);
