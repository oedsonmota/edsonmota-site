import{quem}from"./nuvem.js?v=102";
// Guarda a peça aprovada no Google Drive da pessoa. Permissão drive.file: o BrandBots só enxerga o que ele mesmo criou.
// A permissão vale cerca de uma hora e fica só na memória desta aba.
const CLIENTE="797678500088-hojrc349shi1hed9nvub84urhjglh0pr.apps.googleusercontent.com",ESCOPO="https://www.googleapis.com/auth/drive.file",API="https://www.googleapis.com/drive/v3/files",SOBE="https://www.googleapis.com/upload/drive/v3/files",PASTA="application/vnd.google-apps.folder";
export const temDrive=()=>!!CLIENTE;
let ficha=null,indo=null;
const erro=c=>Object.assign(new Error(c),{code:c});
// A janela é a oficial do Google (Identity Services): ela devolve a permissão direto para esta aba, sem página de volta no nosso site.
let gis=null;
const carrega=()=>globalThis.google?.accounts?.oauth2?Promise.resolve():gis||=new Promise((ok,nao)=>{const s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=()=>globalThis.google?.accounts?.oauth2?ok():s.onerror();s.onerror=()=>{gis=null;s.remove();nao(erro("rede"))};document.head.append(s)});
// só vale a mesma conta do Google usada para entrar no BrandBots
const janela=mail=>new Promise((ok,nao)=>{const t=setTimeout(()=>nao(erro("demorou")),18e4),fim=(f,v)=>{clearTimeout(t);f(v)};
  google.accounts.oauth2.initTokenClient({client_id:CLIENTE,scope:ESCOPO,include_granted_scopes:!1,login_hint:mail,prompt:"",
    callback:r=>r.error||!r.access_token||!String(r.scope||"").split(" ").includes(ESCOPO)?fim(nao,erro("recusou")):fim(ok,r),
    error_callback:e=>fim(nao,erro(e?.type=="popup_failed_to_open"?"janela":"recusou"))}).requestAccessToken()});
export const permissao=()=>indo||=(async()=>{const mail=((await quem())?.email||"").toLowerCase();if(!mail)throw erro("conta");
  if(ficha?.ate>Date.now()+6e4&&ficha.mail==mail)return;
  ficha=null;await carrega();const r=await janela(mail);ficha={t:r.access_token,ate:Date.now()+(+r.expires_in||0)*1e3,mail};
  const u=await(await pede("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)")).json().catch(()=>null);
  if((u?.user?.emailAddress||"").toLowerCase()!=mail){ficha=null;throw erro("conta")}})().finally(()=>{indo=null});
const pede=async(u,o={})=>{let r;try{r=await fetch(u,{...o,headers:{Authorization:"Bearer "+ficha.t,...o.headers}})}catch{throw erro("rede")}
  if(r.ok)return r;if(r.status==401){ficha=null;throw erro("venceu")}const m=await r.text().catch(()=>"");throw erro(/storageQuota/i.test(m)?"cheio":r.status==404?"sumiu":"drive")};
const json={"Content-Type":"application/json; charset=UTF-8"},asp=t=>"'"+String(t).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";
// a pasta é achada pela marca interna, não pelo nome nem pelo lugar: renomear ou mover no Drive não quebra nada
const pasta=async(nome,chave,mae)=>{const q=`appProperties has { key='bb' and value=${asp(chave)} } and mimeType='${PASTA}' and trashed=false`+(mae?` and ${asp(mae)} in parents`:"");
  const a=(await(await pede(`${API}?${new URLSearchParams({q,fields:"files(id,webViewLink)",orderBy:"createdTime",pageSize:"1"})}`)).json()).files?.[0];if(a)return a;
  return(await pede(`${API}?fields=id,webViewLink`,{method:"POST",headers:json,body:JSON.stringify({name:nome,mimeType:PASTA,appProperties:{bb:chave},...mae&&{parents:[mae]}})})).json()};
const versoes=async mae=>{let n=0,p="";do{const r=await(await pede(`${API}?${new URLSearchParams({q:`${asp(mae)} in parents and trashed=false`,fields:"nextPageToken,files(appProperties)",pageSize:"100",...p&&{pageToken:p}})}`)).json();for(const f of r.files||[])n=Math.max(n,+f.appProperties?.v||0);p=r.nextPageToken}while(p);return n};
const sobe=async(nome,dado,mae,v)=>{const i=await pede(`${SOBE}?uploadType=resumable&fields=id`,{method:"POST",headers:{...json,"X-Upload-Content-Type":dado.type||"application/octet-stream","X-Upload-Content-Length":String(dado.size)},body:JSON.stringify({name:nome,parents:[mae],appProperties:{v:String(v)}})}),l=i.headers.get("Location");if(!l||new URL(l).origin!="https://www.googleapis.com")throw erro("drive");
  return(await(await pede(l,{method:"PUT",body:dado})).json()).id};
const limpo=t=>String(t).replace(/[\\/\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,90)||"Peça";
// arquivos: {fechado:{nome,dado},aberto:{nome,dado}}; os dois ou nenhum. Uma versão nova nunca substitui a anterior.
export const guarda=async({id,marca,titulo,quando=new Date(),pasta:ja,fechado,aberto},anda=()=>{})=>{
  anda("Abrindo a pasta");let p=null;
  if(ja)p=await(await pede(`${API}/${encodeURIComponent(ja)}?fields=id,webViewLink,trashed`)).json().then(x=>x.trashed?null:x).catch(e=>{if(e.code=="sumiu")return null;throw e});
  if(!p){const mes=`${quando.getFullYear()}-${String(quando.getMonth()+1).padStart(2,"0")}`,r=await pasta("BrandBots","raiz"),m=await pasta(limpo(marca),"marca:"+(await curto(marca)),r.id),q=await pasta(mes,"mes:"+mes,m.id);p=await pasta(limpo(titulo),"peca:"+id,q.id)}
  const f=await pasta("FECHADO","fechado",p.id),a=await pasta("ABERTO","aberto",p.id),v=Math.max(await versoes(f.id),await versoes(a.id))+1,feitos=[],com=n=>n.replace(/(\.\w+)$/,`_v${v}$1`);
  try{anda("Enviando o fechado");feitos.push(await sobe(com(fechado.nome),fechado.dado,f.id,v));anda("Enviando o aberto");feitos.push(await sobe(com(aberto.nome),aberto.dado,a.id,v))}
  catch(e){for(const x of feitos)await pede(`${API}/${x}`,{method:"PATCH",headers:json,body:'{"trashed":true}'}).catch(()=>{});throw e}
  return{pasta:p.id,link:/^https:\/\/drive\.google\.com\//.test(p.webViewLink||"")?p.webViewLink:"",v}};
// propriedade do Drive aceita até 124 bytes com a chave
const curto=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(t).trim().toLowerCase())))].slice(0,12).map(z=>z.toString(16).padStart(2,"0")).join("");
export const FALA={janela:"Libere a janela do Google",recusou:"Sem a sua autorização",conta:"Use a conta do BrandBots",demorou:"A autorização não chegou",venceu:"Toque de novo para autorizar",cheio:"O seu Drive está cheio",rede:"Sem internet agora"};
