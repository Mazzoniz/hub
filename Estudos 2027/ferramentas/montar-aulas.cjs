// Põe as aulas (aulas/*.txt) dentro de estudos.html. Uso: node montar-aulas.cjs        confere: node montar-aulas.cjs confere
// Formato do texto:
//   ## nível | título | prova final        # aula        > explicação        = inglês | português
//   ? pergunta | certa | errada | errada || por quê      ! prática        * critério de "consigo"      @ título | link
//   ~ sinal | sinal (Libras)      c acorde casas dedos | ...      p nome notas | ... (teclado)      n nome nota | ... (sons)      m batidas      t tablatura
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),f=path.join(R,'estudos.html');
const erros=[];let tot={};
for(const x of fs.readdirSync(R+'/aulas').filter(x=>x.endsWith('.txt'))){const ids=new Set();let a='';tot[x]=0;
  fs.readFileSync(R+'/aulas/'+x,'utf8').split('\n').forEach((l,i)=>{const e=m=>erros.push(x+':'+(i+1)+' '+m+' '+l),r=l.slice(l.indexOf(' ')+1);if(!l)return;
    if(!/^(##?|[>=?!*@~cpnmt]) /.test(l))e('linha sem marca');if(l.includes('<'))e('sinal de menor');
    if(l.startsWith('# ')){a=r;tot[x]++;if(ids.has(a))e('título repetido');ids.add(a)}
    if(l.startsWith('? ')){const[q,p]=r.split(' || ');const o=q.split(' | ');if(o.length!==4||!p||new Set(o).size!==4)e('pergunta')}
    if(l.startsWith('= ')&&r.split(' | ').length!==2)e('frase');if(l.startsWith('@ ')&&!/ \| https:\/\/\S+$/.test(l))e('link');if(l.startsWith('## ')&&r.split(' | ').length!==3)e('nível')})}
if(erros.length){console.error(erros.join('\n'));process.exit(1)}
const bl='<!-- aulas -->\n'+Object.keys(tot).map(x=>`<script type="text/plain" id="au-${x.slice(0,-4)}">\n${fs.readFileSync(R+'/aulas/'+x,'utf8').trim()}\n</script>\n`).join('')+'<!-- fim das aulas -->\n';
const h=fs.readFileSync(f,'utf8'),n=h.includes('<!-- aulas -->')?h.replace(/<!-- aulas -->[\s\S]*<!-- fim das aulas -->\n/,()=>bl):h.replace('<script>\n{\nconst $=',()=>bl+'<script>\n{\nconst $=');
if(process.argv[2]==='confere'){console.log(h===n?'em dia':'atrasado');process.exit(h===n?0:1)}
fs.writeFileSync(f,n);console.log(tot);
