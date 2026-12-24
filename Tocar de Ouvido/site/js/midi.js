// Teclado de verdade ligado por USB ou Bluetooth (Web MIDI).
// Funciona no Chrome, Edge e Firefox do computador e no Chrome do Android. O iPhone não permite.

// Traduz a mensagem do teclado. Devolve { tipo: 'desce' | 'sobe', m, forca } ou null.
export function ler([estado, m, forca] = []) {
  const tipo = estado & 0xf0;
  if (tipo === 0x90 && forca > 0) return { tipo: 'desce', m, forca: forca / 127 };
  if (tipo === 0x80 || tipo === 0x90) return { tipo: 'sobe', m, forca: 0 };
  return null;
}

let acesso, aoReceber = () => {}, aoMudar = () => {};
export const existe = () => typeof navigator !== 'undefined' && !!navigator.requestMIDIAccess;
export const nomes = () => (acesso ? [...acesso.inputs.values()].filter(e => e.state === 'connected').map(e => e.name || 'Teclado') : []);
export const conectado = () => nomes().length > 0;
export const quando = (receber, mudar) => { aoReceber = receber; aoMudar = mudar; };

const ouvir = () => acesso.inputs.forEach(e => { e.onmidimessage = x => { const n = ler(x.data); if (n) aoReceber(n); }; });

export async function conectar() {
  if (!acesso) {
    acesso = await navigator.requestMIDIAccess();
    acesso.onstatechange = () => { ouvir(); aoMudar(); };
  }
  ouvir();
  aoMudar();
  return conectado();
}
