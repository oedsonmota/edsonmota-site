// A criação nasce inteira: ideia, texto e cenas juntos. Aqui a resposta do time vira os campos da peça, e a folha de fotos vira fotos separadas.
import{ICONES,iconeDe}from"./cartao.js?v=103";
const s=(v,n)=>{v=typeof v=="string"?v.replace(/\s*—\s*/g,", ").replace(/\s+/g," ").trim():"";if(v.length<=n)return v;
 // corta só em fim de frase ou de oração, para nunca sair meia chamada
 const p=v.slice(0,n+1),f=Math.max(p.lastIndexOf(". "),p.lastIndexOf("? "),p.lastIndexOf("! "));if(f>n*.4)return p.slice(0,f+1);const c=p.lastIndexOf(", ");if(c>n*.5)return p.slice(0,c);return p.slice(0,n).replace(/\s+\S*$/,"").replace(/\s+(e|ou|de|d[oa]s?|com|para|por|em|n[oa]s?|a|o|as|os|que|um|uma|seu|sua)$/i,"")};
const ls=(v,k,n)=>(Array.isArray(v)?v:[]).map(q=>s(q,n)).filter(Boolean).slice(0,k),ic=v=>ICONES[v]?v:"";
export const SOL=["mosaico","cartao","onda","luz","curva"];
// peças feitas de lista, dobra ou letra miúda seguem no caminho próprio delas
export const serve=e=>!["marca","video","videoh","outdoor"].includes(e.f)&&(!e.fz||/^(arte|cartaz|p[oô]ster|flyer|panfleto|folheto|an[uú]ncio|imagem|quadro)\b/i.test(e.fz.n||""));
// tamanho de papel escrito no pedido
export const papel=t=>{const m=/\b(?:formato |tamanho |folha )?a\s?([3-6])\b(?!\s*(?:anos|dias|horas|meses|pessoas|x|km|%))/i.exec(t||"");if(!m||!/a\s?[3-6]\b/.test(m[0])&&!/A\s?[3-6]/.test(m[0])||/\ba\s[3-6]\b/.test(m[0]))return null;const[w,h]={3:[297,420],4:[210,297],5:[148,210],6:[105,148]}[m[1]],d=/deitad|horizontal|paisagem/i.test(t);return{n:"Arte A"+m[1],w:d?h:w,h:d?w:h,u:"mm"}};
// texto que já veio pronto só passa se estiver mesmo no pedido
// chamada que o formato não permite cumprir, ou comentário que ninguém pediu, vira conversa direta
const IMPOSSIVEL={papel:/\b(coment[ea]\w*|direct|inbox|instagram|link (na|da) bio|arrast[ea]\w*|desliz[ea]\w*|salv[ea] (est|o p|a p)\w*|compartilh[ea]\w*|stor(y|ies))\b/i,stories:/\b(coment[ea]\w*|link (na|da) bio|salv[ea] (est|o p|a p)\w*)\b/i,rede:/\bcoment[ea]\w*/i};
const direta=t=>{const q=/\b(um|uma|nosso|nossa) (consultor\w*|especialista|corretor\w*|atendente|arquitet\w*|advogad\w*|nutricionista|equipe)/i.exec(t);return"Fale com "+(q?(/^noss/i.test(q[1])?(/^nossa/i.test(q[1])?"a ":"o "):"")+q[0].toLowerCase():"a gente")};
// a palavra que a pessoa deve comentar aparece sempre entre aspas
const PAL="[A-ZÀ-Ú0-9]{2,}";
export const aspas=t=>String(t||"").replace(new RegExp("\\b([Cc]oment[a-z]+|COMENT[A-Z]+)\\s+(a palavra\\s+)?("+PAL+"(?:\\s"+PAL+")*)(?![\\wÀ-ú”])","g"),(m,a,b,c)=>a+" "+(b||"")+"“"+c+"”");
export const chamada=(t,onde)=>t&&IMPOSSIVEL[onde]?.test(t)?onde=="stories"?"Responda aqui e a gente te chama":direta(t):aspas(t);
export function ideia(q,{carrossel,pronto,cta="Fale com a gente",onde}={}){
 if(!q||typeof q!="object")return null;const v=pronto||(t=>t),T=(t,n)=>pronto?String(v(t)||"").trim().slice(0,n*3):s(t,n),capa=T(q.capa,90);if(!capa)return null;
 const cenas=(Array.isArray(q.cenas)?q.cenas:[]).map(c=>({t:s(c?.rotulo,22),ic:iconeDe(c?.rotulo,c?.icone),c:s(c?.cena,260)})).filter(c=>c.c).slice(0,6),mais=(Array.isArray(q.mais)?q.mais:[]).map(c=>({t:s(c?.rotulo,22),ic:iconeDe(c?.rotulo,c?.icone)||"certo"})).filter(c=>c.t).slice(0,4);
 const x={conceito:s(q.ideia,220),caminho:s(q.nome,40),capa,realce:s(q.realce,60),palavra:(s(q.realce,40)||capa).split(/\s/).sort((a,b)=>b.length-a.length)[0].slice(0,12),apoio:T(q.apoio,150),cta:pronto?T(q.cta,80):chamada(T(q.cta,80),onde)||cta,sol:SOL.includes(q.solucao)?q.solucao:"",ng:ls(q.negrito,4,40),cenas,...mais.length&&{mais},cena:cenas.map(c=>c.c).join(" ").slice(0,300),gancho:s(q.capa,46),det:[],selo:"",fora:[]};
 if(carrossel){const t=(Array.isArray(q.telas)?q.telas:[]).map(p=>({t:T(p?.titulo,80)||" ",r:s(p?.realce,40),x:T(p?.texto,260)||" ",ic:ic(p?.icone),ng:ls(p?.negrito,3,40),c:s(p?.cena,260)})).filter(p=>(p.t+p.x).trim());if(!t.length)return null;const fim=t.length>1?t.pop():null;x.pg=t.slice(0,8);x.fim=fim;x.sol="cartao"}
 return x}
export const resumo=x=>({ideia:x.conceito,solucao:x.sol,capa:x.capa,realce:x.realce,apoio:x.apoio,cta:x.cta,cenas:(x.cenas||[]).map(c=>({rotulo:c.t,icone:c.ic,cena:c.c})),...x.mais?.length&&{mais:x.mais.map(c=>({rotulo:c.t,icone:c.ic}))},...x.pg&&{telas:[...x.pg,...x.fim?[x.fim]:[]].map(p=>({titulo:p.t,realce:p.r,texto:p.x,icone:p.ic,cena:p.c}))}});
// a folha 2x2 vira quatro fotos: acha a emenda real perto do meio e tira a borda
export function corta(im,n=4){
 const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=Math.min(1,512/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),c=Object.assign(document.createElement("canvas"),{width:w,height:h}),g=c.getContext("2d",{willReadFrequently:!0});g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data;
 const emenda=(a,b,at)=>{let mi=a/2,mx=0,som=0,q=0;for(let i=Math.floor(a*.44);i<a*.56;i++){let t=0;for(let j=0;j<b;j+=2){const p=at(i,j),r=at(i+1,j);t+=Math.abs(d[p]-d[r])+Math.abs(d[p+1]-d[r+1])+Math.abs(d[p+2]-d[r+2])}som+=t;q++;if(t>mx)mx=t,mi=i+1}return mx>som/q*2.2?mi/a:.5};
 const X=emenda(w,h,(i,j)=>(j*w+i)*4)*W,Y=emenda(h,w,(i,j)=>(i*w+j)*4)*H,f=Math.max(W,H)*.007;
 return[[0,0,X,Y],[X,0,W-X,Y],[0,Y,X,H-Y],[X,Y,W-X,H-Y]].slice(0,n).map(([x,y,a,b])=>{const o=document.createElement("canvas");o.width=Math.round(a-2*f);o.height=Math.round(b-2*f);o.getContext("2d").drawImage(im,x+f,y+f,a-2*f,b-2*f,0,0,o.width,o.height);return o})}
