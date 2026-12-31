// Oficina: quando o agente do computador da pessoa está ligado, é ele quem constrói a peça, com pasta, código e ferramentas próprias.
// Sem ligação, ou com o computador desligado, nada muda: a peça é feita aqui mesmo.
const BASE="http://127.0.0.1:47800",CH="bb-oficina",dorme=t=>new Promise(r=>setTimeout(r,t));
{const h=/^#oficina=([a-f0-9]{24}|sair)$/.exec(location.hash);if(h){try{h[1]=="sair"?localStorage.removeItem(CH):localStorage.setItem(CH,h[1])}catch{}history.replaceState(null,"",location.pathname+location.search)}}
const cod=()=>{try{return localStorage.getItem(CH)||""}catch{return""}};
const fala=async(u,b,cru,ms=8e3)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(BASE+u,{method:b?"POST":"GET",headers:{authorization:"Bearer "+cod(),...b&&{"content-type":"application/json"}},...b&&{body:JSON.stringify(b)},signal:c.signal});if(cru)return r.ok?await r.blob():null;return await r.json()}finally{clearTimeout(t)}};
// na primeira vez o Chrome pergunta se o site pode falar com o computador: espera a resposta em vez de desistir
const pergunta=async()=>{for(const name of["loopback-network","local-network-access"])try{return(await navigator.permissions.query({name})).state=="prompt"}catch{}return false};
export const ligada=async()=>{if(!cod())return null;try{const e=await fala("/estado",null,0,await pergunta()?6e4:2500);return e.versao&&e.chrome&&(e.codex||e.claude)?e:null}catch{return null}};
export const b64=b=>new Promise((ok,no)=>{const l=new FileReader;l.onload=()=>ok(l.result.split(",")[1]);l.onerror=no;l.readAsDataURL(b)});
const MOTIVO={limite:"o limite do plano acabou por agora",entrar:"o Codex está sem login no computador",instalar:"falta instalar o Codex no computador",demora:"passou do tempo",incompleta:"a peça não passou na conferência",ocupado:"ele está em outra peça"};
// br.of guarda o trabalho: se a página recarregar, continua de onde parou
export async function faz({br,ajuste,monta,diz,anota,parou,salva}){
 let id=br.of?.id||"";if(id&&br.of.fim)id="";try{
  if(!id){if(ajuste?.id){const r=await fala(`/peca/${ajuste.id}/ajuste`,{texto:ajuste.texto});r.ok&&(id=ajuste.id)}
   if(!id){const r=await fala("/peca",await monta(),0,6e4);if(!r.id)throw r.code||"ia";id=r.id}br.of={id,n:0};salva()}
  let falhas=0,visto=br.of.n||0;for(;;){if(parou()){await fala(`/peca/${id}/parar`,{}).catch(()=>{});return{int:1}}let e;try{e=await fala("/peca/"+id);falhas=0}catch{if(++falhas>8)throw"rede";await dorme(1500);continue}
   if(!e.estado)throw e.code||"ia";const P=e.passos||[];for(const p of P.slice(visto)){diz("O Astro, no seu computador: "+p.t);anota(p.t)}visto=br.of.n=P.length;
   if(e.estado=="pronta"){const b=await fala(`/peca/${id}/png`,null,1,6e4);if(!b)throw"ia";br.of.fim=1;salva();return{id,png:b,fim:e.fim||{},vistas:e.vistas||1}}
   if(e.estado!="fazendo")throw e.code||"ia";await dorme(1200)}
 }catch(q){delete br.of;salva();const c=typeof q=="string"?q:"rede";return{erro:c,motivo:MOTIVO[c]||"a ligação caiu"}}}
