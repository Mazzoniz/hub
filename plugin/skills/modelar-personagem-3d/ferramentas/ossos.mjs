// Tira os ossos do esqueletos.js do jogo para o confere_modelo.py.
// Uso: node ossos.mjs "<hub>/Criar jogos/mecha/esqueletos.js" cerne-2 ossos.json   (procura primeiro entre os corpos novos)
import fs from 'fs'; const [, , arq, nome, sai] = process.argv; if (!sai) { console.log('node ossos.mjs esqueletos.js familia-forma saida.json'); process.exit(1); }
const { ESQ, ESQ_NOVO = {} } = await import('data:text/javascript;base64,' + fs.readFileSync(arq).toString('base64')), [k, f] = nome.split('-'), E = ESQ_NOVO[nome] ?? ESQ[k]?.[f - 1]; if (!E) { console.log('não achei', nome); process.exit(1); }
fs.writeFileSync(sai, JSON.stringify({ B: (E.B ?? []).map(l => l[0]), P: (E.P ?? []).map(l => l[0]) })); console.log(sai, 'braços', E.B?.length ?? 0, 'pernas', E.P?.length ?? 0);
