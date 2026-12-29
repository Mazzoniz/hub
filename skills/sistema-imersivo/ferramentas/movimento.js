// Movimento: ligado por padrão, com botão para desligar (chame Mov.alterna()).
const Mov=(()=>{
  let on=true,px=null,py=null;const R=document.documentElement;
  try{on=localStorage.getItem('mov')!=='nao'}catch{}
  const poe=()=>R.dataset.mov=on?'sim':'nao';poe();
  addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY},true);
  return{
    ligado:()=>on,
    alterna(){on=!on;try{localStorage.setItem('mov',on?'sim':'nao')}catch{}poe();return on},
    // troca de tela; dir 1 avança, -1 volta. Sem suporte no navegador, troca direto
    troca(f,dir=1){if(!on||!document.startViewTransition||document.hidden)return f();R.style.setProperty('--dir',dir);
      const t=document.startViewTransition(f);t.ready.catch(()=>{});t.finished.catch(()=>{})},
    // o elemento abre a partir de onde a pessoa tocou
    doToque(e){e.style.setProperty('--x',(px??innerWidth/2)+'px');e.style.setProperty('--y',(py??innerHeight/2)+'px')},
    // só ao concluir algo, nunca em toque comum
    festa(cores=['#46c799','#1f63b5','#b85000','#b8286f']){if(!on||px===null)return;try{navigator.vibrate?.(14)}catch{}
      for(let i=0;i<16;i++){const e=document.createElement('i');e.className='fg';e.style.cssText=`left:${px}px;top:${py}px;background:${cores[i%cores.length]}`;document.body.append(e);const a=i/16*6.28,r=46+i%4*22;
        e.animate([{transform:'scale(1)'},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-26}px)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.1}px,${Math.sin(a)*r+34}px) scale(.3)`,opacity:0}],{duration:850,easing:'cubic-bezier(.15,.8,.4,1)'}).onfinish=()=>e.remove()}},
    // barras com data-v="nome" e --v andam do valor antigo ao novo, mesmo redesenhando a tela
    redesenha(f){const v={};document.querySelectorAll('[data-v]').forEach(e=>v[e.dataset.v]=e.style.getPropertyValue('--v'));f();
      const m=[];document.querySelectorAll('[data-v]').forEach(e=>{const n=e.style.getPropertyValue('--v'),o=v[e.dataset.v]??'0';if(o!==n){e.style.setProperty('--v',o);m.push([e,n])}});
      m.forEach(([e])=>getComputedStyle(e).width);m.forEach(([e,n])=>e.style.setProperty('--v',n))}
  }})();
