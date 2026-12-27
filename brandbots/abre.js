/* Abertura: mostra o elenco assim que a imagem chega e busca as letras sem segurar a página. */
(()=>{const c=document.currentScript.dataset,espera=t=>new Promise(r=>setTimeout(r,t));
const l=document.createElement("link");l.rel="stylesheet";l.href=c.letras;
window.letras=Promise.race([new Promise(r=>{l.onload=l.onerror=r}),espera(6000)]);document.head.append(l);
const i=new Image;i.fetchPriority="high";i.src=c.elenco;const so=new Image;so.src=c.elenco.replace("elenco","sombra");
const pinta=new Promise(r=>{const v=()=>document.getElementById("pk")?r():setTimeout(v,16);v()});
window.elenco=Promise.all([i.decode().catch(()=>{}),Promise.race([so.decode().catch(()=>{}),espera(4000)]),pinta]).then(()=>{document.getElementById("sc").classList.add("ok");return espera(matchMedia("(prefers-reduced-motion:reduce)").matches?200:1950)});
/* Quem deixou o painel aberto volta direto para ele, sem a página piscar antes. */
const h=document.documentElement.classList,mostra=()=>h.remove("volta");let g;try{g=localStorage}catch{}
if(g&&g.painel=="1"&&Object.keys(g).some(k=>/^sb-.+-auth-token$/.test(k))){h.add("volta");setTimeout(mostra,4000)}
const olha=()=>{const p=document.getElementById("pn");if(!p)return setTimeout(olha,16);new MutationObserver(()=>{try{g.painel=p.hidden?"0":"1"}catch{}p.hidden||mostra()}).observe(p,{attributes:true,attributeFilter:["hidden"]})};olha()})();
