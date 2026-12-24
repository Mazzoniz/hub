// Troca o nome do site em todos os lugares onde ele aparece.
// Uso: node ferramentas/trocar-nome.js "Novo nome"
import { readFileSync, writeFileSync } from 'node:fs';
const novo = process.argv[2]?.trim();
if (!novo || /[<>"'\\$]/.test(novo)) { console.error('Informe um nome simples, sem aspas dentro.'); process.exit(1); }
const site = new URL('../site/', import.meta.url);
const troca = (arq, regra, por) => {
  const u = new URL(arq, site);
  const antes = readFileSync(u, 'utf8');
  if (!regra.test(antes)) throw new Error(`Não achei o nome em ${arq}`);
  writeFileSync(u, antes.replace(regra, por));
};
troca('js/marca.js', /NOME = '.*'/, `NOME = '${novo}'`);
troca('index.html', /<title>.*<\/title>/, `<title>${novo}</title>`);
troca('manifest.webmanifest', /"name": ".*?", "short_name": ".*?"/, `"name": "${novo}", "short_name": "${novo}"`);
console.log(`Nome trocado para ${novo}. Antes de publicar, aumente a VERSAO em site/sw.js.`);
