// Põe as aulas (aulas/*.txt) dentro de estudos.html. Uso: node montar-aulas.cjs        confere: node montar-aulas.cjs confere
// Formato do texto:
//   ## nível | título | prova final        # aula        > explicação        = inglês | português
//   ? pergunta | certa | errada | errada || por quê      ! prática        * critério de "consigo"      @ título | link
//   k か ka | き ki (letra e som, japonês)      K 日 | sentido | leituras | palavra=leitura=sentido; ... | dica      [漢|かん] = leitura em cima
//   ~ sinal | sinal (Libras)      c acorde casas dedos | ...      p nome notas | ... (teclado)      n nome nota | ... (sons)      m batidas      t tablatura
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),f=path.join(R,'estudos.html');
const erros=[];let tot={};
for(const x of fs.readdirSync(R+'/aulas').filter(x=>x.endsWith('.txt'))){const ids=new Set();let a='';tot[x]=0;
  fs.readFileSync(R+'/aulas/'+x,'utf8').split('\n').forEach((l,i)=>{const e=m=>erros.push(x+':'+(i+1)+' '+m+' '+l),r=l.slice(l.indexOf(' ')+1);if(!l)return;
    if(!/^(##?|[>=?!*@~cpnmtkK]) /.test(l))e('linha sem marca');if(l.includes('<'))e('sinal de menor');
    if(l.startsWith('# ')){a=r;tot[x]++;const s=a.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!s||ids.has(s))e('título repetido');ids.add(s)}
    if(l.startsWith('? ')){const[q,p]=r.split(' || ');const o=q.split(' | ');if(o.length!==4||!p||new Set(o).size!==4)e('pergunta')}
    if(l.startsWith('= ')&&r.split(' | ').length!==2)e('frase');if(l.startsWith('K ')&&(r.split(' | ').length!==5||r.split(' | ')[3].split('; ').some(x=>x.split('=').length!==3)))e('kanji');if(l.startsWith('k ')&&r.split(' | ').some(x=>x.split(' ').length!==2))e('letra');if(l.startsWith('@ ')&&!/ \| https:\/\/\S+$/.test(l))e('link');if(l.startsWith('## ')&&r.split(' | ').length!==3)e('nível')})}
if(erros.length){console.error(erros.join('\n'));process.exit(1)}
const bl='<!-- aulas -->\n'+Object.keys(tot).map(x=>`<script type="text/plain" id="au-${x.slice(0,-4)}">\n${fs.readFileSync(R+'/aulas/'+x,'utf8').trim()}\n</script>\n`).join('')+`<script type="application/json" id="tracos">${JSON.stringify(tracos())}</script>\n`+'<!-- fim das aulas -->\n';
// Ordem dos traços: aulas/tracos/kanjivg.json (KanjiVG, CC BY-SA 3.0), só das letras ensinadas. Letra nova: passe a pasta do KanjiVG em KANJIVG
function tracos(){const g=R+'/aulas/tracos/kanjivg.json',v=fs.existsSync(g)?JSON.parse(fs.readFileSync(g,'utf8')):{},q=new Set();
  fs.readFileSync(R+'/aulas/japones.txt','utf8').split('\n').forEach(l=>{if(l.startsWith('K '))q.add(l[2]);if(l.startsWith('k '))l.slice(2).split(' | ').forEach(x=>{const c=x.split(' ')[0];if(c.length===1)q.add(c)})});
  const s={};for(const c of q){if(!v[c]){const a=process.env.KANJIVG&&path.join(process.env.KANJIVG,c.codePointAt(0).toString(16).padStart(5,'0')+'.svg');if(!a||!fs.existsSync(a)){console.error('faltam os traços de '+c);process.exit(1)}
    v[c]=[...fs.readFileSync(a,'utf8').matchAll(/<path[^>]* d="([^"]+)"/g)].map(m=>m[1].replace(/\d+\.\d+|\.\d+/g,n=>String(+(+n).toFixed(1))))}s[c]=v[c]}
  const n=JSON.stringify(s,null,0).replace(/\],/g,'],\n')+'\n';if(process.argv[2]!=='confere'&&(!fs.existsSync(g)||fs.readFileSync(g,'utf8')!==n)){fs.mkdirSync(path.dirname(g),{recursive:true});fs.writeFileSync(g,n)}return s}
const h=fs.readFileSync(f,'utf8'),n=h.includes('<!-- aulas -->')?h.replace(/<!-- aulas -->[\s\S]*<!-- fim das aulas -->\n/,()=>bl):h.replace('<script>\n{\nconst $=',()=>bl+'<script>\n{\nconst $=');
if(process.argv[2]==='confere'){console.log(h===n?'em dia':'atrasado');process.exit(h===n?0:1)}
fs.writeFileSync(f,n);console.log(tot);
