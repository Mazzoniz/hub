// Monta o APK do HUB 2027.
// Uso: node montar-app.cjs <pasta-privada> <saida.apk>
// A pasta privada tem dados.json ({docs}), salvos/ e chave.jks + chave.txt (senha). Ela e o APK nunca vão para o Git: têm dados pessoais.
// A chave precisa ser sempre a mesma: com outra, o Android recusa a atualização e Mazoni teria de desinstalar, perdendo o progresso.
// Precisa de: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java; ANDROID=<jar android-all do Robolectric>; ONEST=<onest-*-wght-normal.woff2>
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const [P,SAI]=process.argv.slice(2).map(x=>x&&path.resolve(x)),{ANDROID,ONEST}=process.env;
if(!P||!SAI||!ANDROID||!ONEST){console.error('uso: ANDROID=... ONEST=... node montar-app.cjs pasta-privada saida.apk');process.exit(1)}
const aqui=f=>path.join(__dirname,f),T=fs.mkdtempSync(path.join(os.tmpdir(),'apk-')),H=path.join(T,'assets/hub');
const roda=(c,...a)=>execFileSync(c,a,{stdio:['ignore','pipe','inherit'],maxBuffer:1e8,cwd:T});
const troca=(h,a,b)=>{if(h.split(a).length!==2)throw Error('Esperava achar uma vez: '+a);return h.replace(a,()=>b)};
fs.mkdirSync(H,{recursive:true});

// página
require('../montar-apps.cjs').copia(H);
fs.cpSync(path.join(P,'salvos'),path.join(H,'salvos'),{recursive:true});
fs.copyFileSync(ONEST,path.join(H,'onest.woff2'));
const fonte=b=>`<style>@font-face{font-family:Onest;src:url(${b}onest.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>`;
const docs=JSON.parse(fs.readFileSync(path.join(P,'dados.json'),'utf8')).docs;
let h=fs.readFileSync(aqui('../../estudos.html'),'utf8');
h=h.replace(/<meta name="claude:search".*\n/,'');
h=troca(h,/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/.exec(h)[0],fonte(''));
h=troca(h,'<h2>Já tem um arquivo Estudos 2027?</h2><p style="margin:4px 0 14px;color:var(--mut)">Traga o progresso dele para cá. O que for igual é atualizado, e nada é apagado.</p>','<h2>Seu progresso fica neste celular</h2><p style="margin:4px 0 14px;color:var(--mut)">Para trazer o do PC, guarde uma cópia no HUB de lá e abra ela aqui. Onde os dois tiverem o mesmo item, vale o da cópia.</p>');
h=troca(h,'Trazer dados do arquivo</button>','Trazer uma cópia</button>');
h=troca(h,'Para levar tudo ao app do celular, guarde uma cópia e abra ela lá.','Se desinstalar o app, o progresso some. Guarde uma cópia de vez em quando, no Drive por exemplo. Ela também leva tudo para o HUB do PC.');
h=troca(h,'Aparecem quando você abre o site. Para o celular tocar, use “Pôr na agenda do Google”.','O celular avisa na hora marcada, mesmo com o app fechado. Sem hora, avisa às 9h.');
h=h.replaceAll('Não salvou. Confira a internet e tente de novo.','Não salvou. Veja se o celular está sem espaço e tente de novo.');
h=troca(h,'Pode fechar o site, o tempo','Pode fechar o app, o tempo');
h=troca(h,'<script>\n{\nconst $=',`<script type="application/json" id="inicio">${JSON.stringify(docs).replace(/</g,'\\u003c')}</script>\n<script src="dentro.js"></script>\n<script src="app.js"></script>\n<script>\n{\nconst $=`);
fs.writeFileSync(path.join(H,'index.html'),h);
for(const f of['app.js','dentro.js'])fs.copyFileSync(aqui(f),path.join(H,f));
for(const a of['ouvido','matematica','gastos']){const f=path.join(H,a,'index.html');let x=fs.readFileSync(f,'utf8');
  if(a==='gastos'){x=x.replace(/<link rel="preconnect"[^>]*>\n?/g,'');x=troca(x,/<link href="https:\/\/fonts\.googleapis[^>]*>/.exec(x)[0],fonte('../'))}
  fs.writeFileSync(f,troca(x,'<meta charset="utf-8">','<meta charset="utf-8"><script src="../dentro.js"></script>'))}
for(const f of['index.html','gastos/index.html','ouvido/index.html','matematica/index.html'])if(/<(link|script)[^>]*(src|href)="https?:/.test(fs.readFileSync(path.join(H,f),'utf8')))throw Error(f+' ainda busca algo na internet');
if(process.env.SO_PAGINA){fs.cpSync(H,SAI,{recursive:true});console.log('página em '+SAI);process.exit()}

// app
const manifesto=fs.readFileSync(aqui('AndroidManifest.xml'),'utf8').replace(/versionCode="\d+" android:versionName="[^"]*"/,`versionCode="${process.env.VERSAO||1}" android:versionName="${process.env.VERSAO||1}"`);
fs.writeFileSync(path.join(T,'AndroidManifest.xml'),manifesto);fs.mkdirSync(path.join(T,'gen'));fs.mkdirSync(path.join(T,'cls'));
roda('aapt','package','-f','-m','-J','gen','-M','AndroidManifest.xml','-S',aqui('res'),'-A','assets','-I','/usr/lib/android-sdk/platforms/android-23/android.jar','-0','arsc','-0','mp3','-0','webp','-0','jpg','-0','woff2','-F','cru.apk');
const J=aqui('java/br/mazoni/hub');
roda('javac','-nowarn','--release','8','-Xlint:-options','-encoding','UTF-8','-classpath',ANDROID,'-d','cls',...fs.readdirSync(J).map(f=>path.join(J,f)),path.join(T,'gen/br/mazoni/hub/R.java'));
roda('dalvik-exchange','--dex','--min-sdk-version=26','--output=classes.dex','cls');
roda('aapt','add','cru.apk','classes.dex');
roda('zipalign','-f','-p','4','cru.apk','reto.apk');
const ch=path.join(P,'chave.jks'),se=path.join(P,'chave.txt');
if(!fs.existsSync(ch)){if(fs.existsSync(SAI))throw Error('Já existe um APK, mas a chave sumiu. Ache a chave antes de montar outro.');
  fs.writeFileSync(se,require('crypto').randomBytes(24).toString('hex'),{mode:0o600});
  roda('keytool','-genkeypair','-keystore',ch,'-storepass:file',se,'-keypass:file',se,'-alias','hub','-keyalg','RSA','-keysize','3072','-validity','18250','-dname','CN=HUB 2027')}
roda('apksigner','sign','--ks',ch,'--ks-pass','file:'+se,'--out','pronto.apk','reto.apk');
fs.mkdirSync(path.dirname(SAI),{recursive:true});fs.copyFileSync(path.join(T,'pronto.apk'),SAI);console.log(SAI,(fs.statSync(SAI).size/1e6).toFixed(1)+' MB');
