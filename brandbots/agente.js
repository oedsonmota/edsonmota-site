// O agente dono da peça: ele desenha a composição do zero, vê o que fez e corrige.
// Aqui ficam a prancheta (o desenho dele vira camadas), a régua (o que se mede no resultado) e o ciclo de olhar e refazer.
import{contraste as K,TIPO as L}from"./arte.js?v=103";
import{palco,mede,quebra2,laudo}from"./cena.js?v=103";
import{letra,fortes,chaves}from"./composta.js?v=103";
import{rgb,lch,novo,a2,lim}from"./planos.js?v=103";
import{ICONES}from"./cartao.js?v=103";
// limites que valem para toda peça
export const VOLTAS=2,TETO=.3;
const hex=v=>/^#[0-9a-f]{6}$/i.test(v||"")?v.toLowerCase():"",num=(v,d,a=-4e3,b=4e3)=>v!=null&&v!==""&&isFinite(+v)?lim(+v,a,b):d,chato=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9%$€]/g,""),t_=(v,n)=>typeof v=="string"?v.replace(/\s+/g," ").trim().slice(0,n):"";
const TIPOS=["foto","recorte","forma","veu","texto","icone","logo"],GR={titulo:"Título",apoio:"Apoio",chamada:"Chamada",pagina:"Página"};
// ---------- textos ----------
// o agente não reescreve nada: cada texto entra pelo nome do campo, e a palavra sai igual à que foi escrita
export const textos=(x,i=0,n=1)=>{const o={};if(i>0){const q=[...x.pg||[],...x.pg?[x.fim||{t:x.capa,r:x.realce,x:x.apoio,fim:1}]:[]][i-1]||{};o.titulo=(q.t||"").trim()||x.capa;o.apoio=(q.x||"").trim();if(i==n-1&&x.cta)o.chamada=x.cta}else{o.titulo=x.capa;o.apoio=x.apoio||"";if(x.cta&&n<2)o.chamada=x.cta;[...(x.cenas||[]).filter(c=>c.t),...x.mais||[]].forEach((c,k)=>o["rotulo"+(k+1)]=c.t)}
 if(n>1)o.pagina=String(i+1).padStart(2,"0")+" / "+String(n).padStart(2,"0");return Object.fromEntries(Object.entries(o).filter(([,v])=>v&&v.trim()))};
const destaque=(x,i)=>{if(!i)return{titulo:x.realce?[x.realce]:[],apoio:x.ng?.length?x.ng:chaves(x.apoio||"")};const q=[...x.pg||[],...x.fim?[x.fim]:[]][i-1]||{};return{titulo:q.r?[q.r]:[],apoio:q.ng?.length?q.ng:[]}};
export const quantas=x=>x.pg?.length?x.pg.length+2:1;
// ---------- limpeza ----------
const camada=(q,k)=>{if(!q||typeof q!="object"||!TIPOS.includes(q.tipo))return null;const o={tipo:q.tipo,nome:t_(q.nome,40)||q.tipo+" "+(k+1)};
 for(const p of["x","y","w","h","raio","tamanho","tam","zoom","gira","opacidade","linha","linhas","vao","contorno"]){const v=num(q[p],null);v!=null&&(o[p]=Math.round(v*1e3)/1e3)}
 for(const p of["cor","realce","fundo"])hex(q[p])&&(o[p]=hex(q[p]));
 for(const p of["abaixo_de","acima_de","meio_de"])t_(q[p],40)&&(o[p]=t_(q[p],40));
 if(typeof q.caminho=="string"&&/^[\sMmLlHhVvCcSsQqTtAaZz0-9.,eE+-]{6,4000}$/.test(q.caminho))o.caminho=q.caminho.trim();
 if(typeof q.foto=="string"&&/^[a-z]\d{1,2}$/.test(q.foto))o.foto=q.foto;if(q.foco&&typeof q.foco=="object")o.foco={x:num(q.foco.x,.5,0,1),y:num(q.foco.y,.45,0,1)};
 if(q.tipo=="texto"){o.campo=t_(q.campo,14);t_(q.trecho,300)&&(o.trecho=t_(q.trecho,300));if(Array.isArray(q.quebras))o.quebras=q.quebras.slice(0,14).map(v=>t_(v,160)).filter(Boolean);o.peso=["leve","medio","forte"].includes(q.peso)?q.peso:"";q.caixa=="alta"&&(o.caixa="alta")}
 if(["esquerda","centro","direita"].includes(q.alinhar))o.alinhar=q.alinhar;if(["base","topo","esquerda","direita"].includes(q.de))o.de=q.de;
 if(Array.isArray(q.abraca)){const a=q.abraca.map(v=>t_(v,40)).filter(Boolean).slice(0,12);a.length&&(o.abraca=a)}if(Array.isArray(q.folga))o.folga=q.folga.slice(0,2).map(v=>num(v,0,0,300));
 if(ICONES[q.icone])o.icone=q.icone;q.sombra===!0&&(o.sombra=!0);return o};
export const tela=q=>{const vis=new Set,c=(Array.isArray(q?.camadas)?q.camadas:[]).slice(0,60).map(camada).filter(Boolean);for(const l of c){let n=l.nome,k=2;while(vis.has(n))n=l.nome+" "+k++;vis.add(l.nome=n)}return{fundo:hex(q?.fundo)||"#ffffff",camadas:c}};
export const limpa=(q,n=1)=>{const t=(Array.isArray(q?.telas)?q.telas:[]).slice(0,n).map(tela);return t.some(z=>z.camadas.length)?t:null};
// a correção pode mexer só no que está errado, camada por camada, ou refazer uma tela inteira
export const aplica=(telas,q)=>{const T=JSON.parse(JSON.stringify(telas));let m=0;
 for(const z of Array.isArray(q?.telas)?q.telas:[]){const i=(z?.tela|0||1)-1,n=tela(z);T[i]&&n.camadas.length&&(T[i]=n,m++)}
 for(const z of(Array.isArray(q?.mudancas)?q.mudancas:[]).slice(0,60)){const c=T[(z?.tela|0||1)-1]?.camadas;if(!c)continue;const i=c.findIndex(l=>l.nome==z.camada);
  if(z.por&&typeof z.por=="object"){const l=camada(z.por,c.length);if(!l||c.some(k=>k.nome==l.nome))continue;const j=c.findIndex(k=>k.nome==z.atras_de);c.splice(j<0?c.length:j,0,l);m++}
  else if(i<0)continue;else if(z.tirar===!0)c.splice(i,1),m++;
  else if(z.com&&typeof z.com=="object"){const a={...c[i]};for(const[k,v]of Object.entries(z.com))v===null?delete a[k]:a[k]=v;
   // posição nova escrita em número solta a camada da que a prendia
   if(z.com.y!=null)for(const k of["abaixo_de","acima_de","meio_de"])k in z.com||delete a[k];const l=camada({...a,tipo:c[i].tipo,nome:c[i].nome},i);if(l&&JSON.stringify(l)!=JSON.stringify(c[i]))c[i]=l,m++}}
 return{telas:T,m}};
// ---------- desenho ----------
// caminho em SVG vira traço de verdade, para a forma sair editável no PSD
const arco=(x1,y1,rx,ry,fi,g,s,x2,y2)=>{rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry||x1==x2&&y1==y2)return[[x1,y1,x2,y2,x2,y2]];const f=fi*Math.PI/180,c=Math.cos(f),n=Math.sin(f),dx=(x1-x2)/2,dy=(y1-y2)/2,X=c*dx+n*dy,Y=-n*dx+c*dy,l=X*X/(rx*rx)+Y*Y/(ry*ry);l>1&&(rx*=Math.sqrt(l),ry*=Math.sqrt(l));
 const k=(g==s?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*Y*Y-ry*ry*X*X)/(rx*rx*Y*Y+ry*ry*X*X||1))),u=k*rx*Y/ry,v=-k*ry*X/rx,cx=c*u-n*v+(x1+x2)/2,cy=n*u+c*v+(y1+y2)/2,a=Math.atan2((Y-v)/ry,(X-u)/rx);let d=Math.atan2((-Y-v)/ry,(-X-u)/rx)-a;s&&d<0&&(d+=2*Math.PI);!s&&d>0&&(d-=2*Math.PI);
 const N=Math.ceil(Math.abs(d)/(Math.PI/2)-1e-6)||1,e=d/N,h=4/3*Math.tan(e/4),P=(a,o=0,z=0)=>{const p=rx*(Math.cos(a)-o*Math.sin(a)),q=ry*(Math.sin(a)+o*Math.cos(a));return[c*p-n*q+cx,n*p+c*q+cy]};return Array.from({length:N},(_,i)=>{const p=a+i*e,q=p+e;return[...P(p,h),...P(q,-h),...P(q)]})};
export const traco=(t,u=1,ox=0,oy=0)=>{const T=t.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g)||[],o=[];let i=0,c="",x=0,y=0,X=0,Y=0,px=null,py=null,q=null;const N=()=>{const v=+T[i++];if(!isFinite(v))throw 0;return v},C=(a,b,d,e,f,g)=>{o.push(["C",a,b,d,e,f,g]);x=f;y=g};
 try{while(i<T.length){if(/[a-zA-Z]/.test(T[i]))c=T[i++];else if(!c||/z/i.test(c))throw 0;const r=c==c.toLowerCase(),k=c.toUpperCase(),dx=r?x:0,dy=r?y:0;let ant="";
  if(k=="Z"){o.push(["Z"]);x=X;y=Y}else if(k=="M"){x=N()+dx;y=N()+dy;X=x;Y=y;o.push(["M",x,y]);c=r?"l":"L"}else if(k=="L"){x=N()+dx;y=N()+dy;o.push(["L",x,y])}else if(k=="H"){x=N()+dx;o.push(["L",x,y])}else if(k=="V"){y=N()+dy;o.push(["L",x,y])}
  else if(k=="C"){const a=[N()+dx,N()+dy,N()+dx,N()+dy,N()+dx,N()+dy];C(...a);px=a[2];py=a[3];ant="C"}else if(k=="S"){const a=[N()+dx,N()+dy,N()+dx,N()+dy];C(px==null?x:2*x-px,py==null?y:2*y-py,...a);px=a[0];py=a[1];ant="C"}
  else if(k=="Q"||k=="T"){const a=k=="Q"?[N()+dx,N()+dy]:q?[2*x-q[0],2*y-q[1]]:[x,y],e=N()+dx,f=N()+dy;C(x+(a[0]-x)*2/3,y+(a[1]-y)*2/3,e+(a[0]-e)*2/3,f+(a[1]-f)*2/3,e,f);q=a;ant="Q"}
  else if(k=="A"){const a=[N(),N(),N(),N(),N()],e=N()+dx,f=N()+dy;for(const s of arco(x,y,...a,e,f))C(...s);x=e;y=f}else throw 0;
  ant!="C"&&(px=py=null);ant!="Q"&&(q=null)}}catch{if(o.length<3)return null}
 if(o[0]?.[0]!="M")return null;const e=o.map(([k,...v])=>[k,...v.map((n,j)=>n*u+(j%2?oy:ox))]);return{s:e,caixa:(()=>{const a=e.flatMap(v=>v.slice(1).filter((_,j)=>!(j%2))),b=e.flatMap(v=>v.slice(1).filter((_,j)=>j%2));const p=Math.min(...a),r=Math.min(...b);return[p,r,Math.max(...a)-p,Math.max(...b)-r]})()}};
const anda=(q,s)=>{for(const[k,...v]of s)k=="M"?q.moveTo(...v):k=="L"?q.lineTo(...v):k=="C"?q.bezierCurveTo(...v):q.closePath()};
const PES=(m,p,campo)=>{const[f,sb,,g,gb]=letra(m),base=f.replace(/ 700$/,""),fl=L[base+" 400"]?base+" 400":g,md=L[base+" 600"]?base+" 600":sb;p=p||(campo=="titulo"?"leve":campo=="apoio"?"leve":"forte");const T=campo=="titulo";return p=="forte"?[T?f:gb,T?f:gb]:p=="medio"?[md,f]:[T?fl:g,T?f:gb]};
// quebra equilibrada, com a expressão em destaque inteira na mesma linha
const inteira=(r,termos)=>termos.every(t=>{const q=String(t||"").split(/\s+/).map(chato).filter(Boolean).join(" ");return!q||!r.join(" ").split(/\s+/).map(chato).join(" ").includes(q)||r.some(l=>l.split(/\s+/).map(chato).join(" ").includes(q))});
const arruma=(t,f,fb,s,w,termos,mx)=>{const cabe=r=>r.every(l=>{const h=fortes([l],termos).reduce((a,p)=>a+mede(p.v+" ",p.k?fb:f,s).w,0);return h-mede(" ",f,s).w<=w*1.01}),P=t.split(/\s+/);let ok=null;
 if(P.length<18){for(let n=1;n<=Math.min(mx,P.length);n++){const r=quebra2(t,n);if(!cabe(r))continue;ok??=r;if(inteira(r,termos)&&(r.length<2||r.at(-1).includes(" ")))return r;if(n>ok.length)break}return ok}
 const r=[];for(const p of P)r.length&&cabe([r.at(-1)+" "+p])?r[r.length-1]+=" "+p:r.push(p);if(r.length>1&&!r.at(-1).includes(" ")){const a=r.at(-2).split(" ");a.length>3&&(r[r.length-1]=a.pop()+" "+r.at(-1),r[r.length-2]=a.join(" "))}return r.length<=mx&&cabe(r)?r:null};
export function desenha({W,H,marca,m,x,A,ar,i=0,n=1}){const T=ar.telas[i],u=W/1e3,o=palco(W,H,{}),TX=textos(x,i,n),DE=destaque(x,i),mat=A.mat||{},er=[],B={},feito=new Set,pend=[...T.camadas],prep=new Map,logo=!!m._logo;
 // 1. mede: cada texto descobre o próprio tamanho, e o que está preso a outro espera a vez
 const mel=l=>{if(l.tipo=="texto"){let t=l.trecho||TX[l.campo];if(!TX[l.campo])return er.push({p:3,e:`“${l.nome}” usa o campo ${l.campo||"vazio"}, que não existe nesta tela`}),null;
   if(l.quebras&&chato(l.quebras.join(""))!=chato(t)){er.push({p:1,e:`As quebras de “${l.nome}” não batem com o texto, usei quebra automática`});l={...l,quebras:null}}
   const up=l.caixa=="alta",c=v=>up?v.toUpperCase():v,K0=l.campo.startsWith("rotulo")?"rotulo":l.campo,[f,fb]=PES(m,l.peso,K0),te=l.realce?(DE[K0]||[]).map(c):[],w=(num(l.w,1e3-num(l.x,60)-60,20))*u,ld=lim(l.linha||(K0=="titulo"?1.12:1.36),.85,1.9),s0=lim(l.tamanho||30,8,420)*u;let s=s0,r=null;
   const exata=l.quebras?.map((q,k,a)=>{const P=t.split(/\s+/),j=a.slice(0,k).join(" ").split(/\s+/).filter(Boolean).length;return c(P.slice(j,j+q.split(/\s+/).length).join(" "))});
   for(let k=0;k<14&&!r;k++){r=exata?(exata.every(v=>mede(v,te.length?fb:f,s).w<=w*1.01)?exata:null):arruma(c(t),f,fb,s,w,te,l.linhas||(K0=="titulo"?5:14));r||(s*=.965)}
   if(!r){r=quebra2(c(t),Math.min(4,t.split(/\s+/).length));er.push({p:3,e:`“${l.nome}” não cabe em ${Math.round(w/u)} de largura`})}else if(s<s0*.93)er.push({p:2,e:`“${l.nome}” não coube com tamanho ${Math.round(s0/u)}, desenhei com ${Math.round(s/u)}`});
   const F=fortes(r,te),lw=r.map((_,k)=>{const P=F.filter(p=>p.i==k);return P.reduce((a,p)=>a+mede(p.v,p.k?fb:f,s).w,0)+(P.length-1)*(mede("n n",f,s).w-mede("nn",f,s).w)}),mw=Math.max(...lw);return{l,f,fb,s,r,F,lw,ld,w:Math.min(w,mw),box:w,h:s*.98+(r.length-1)*s*ld}}
  if(l.tipo=="logo"){const w=num(l.w,280,40,900)*u,a=logo?m._logo:4;return{l,w,h:Math.min(w/a,H*.085)}}
  if(l.tipo=="icone"){const h=num(l.tam,60,12,600)*u;return{l,w:h,h}}
  if(l.tipo=="recorte"){const im=mat[l.foto];if(!im)return null;const w=num(l.w,600,20,3e3)*u;return{l,w,h:w*im.height/im.width}}
  if(l.caminho){const t=traco(l.caminho,u,(l.x||0)*u,(l.y||0)*u);if(!t)return er.push({p:3,e:`O caminho de “${l.nome}” não pôde ser lido`}),null;return{l,t,w:t.caixa[2],h:t.caixa[3],px:t.caixa[0],py:t.caixa[1]}}
  return{l,w:num(l.w,100)*u,h:num(l.h,100)*u}};
 const poe=(l,d,X,Y)=>{B[l.nome]={x:X,y:Y,w:d.w,h:d.h,d};feito.add(l)};
 for(let volta=0;pend.length&&volta<60;volta++){let andou=0;for(const l of[...pend]){const refs=[l.abaixo_de,l.acima_de,l.meio_de,...l.abraca||[]].filter(Boolean),solta=volta>58;
   if(refs.some(r=>!T.camadas.some(c=>c.nome==r))&&!l._av){l._av=1;er.push({p:2,e:`“${l.nome}” se prende a uma camada que não existe`})}
   if(refs.some(r=>T.camadas.some(c=>c.nome==r)&&!prep.has(r)&&!solta))continue;const d=mel(l);pend.splice(pend.indexOf(l),1);andou=1;prep.set(l.nome,d);if(!d)continue;let X=num(l.x,0)*u,Y=num(l.y,0)*u;const v=num(l.vao,0)*u,b=k=>B[l[k]];
   if(l.abraca){const q=l.abraca.map(r=>B[r]).filter(Boolean);if(q.length){const[fx,fy]=[(l.folga?.[0]??30)*u,(l.folga?.[1]??l.folga?.[0]??24)*u],a=Math.min(...q.map(z=>z.x)),c=Math.min(...q.map(z=>z.y));X=a-fx;Y=c-fy;d.w=Math.max(...q.map(z=>z.x+z.w))+fx-X;d.h=Math.max(...q.map(z=>z.y+z.h))+fy-Y;
     // largura escrita pelo agente vale: o cartão pode ser maior que o texto
     if(l.w!=null&&l.x!=null){X=l.x*u;d.w=l.w*u}}}
   if(d.t){poe(l,d,d.px,d.py);continue}
   if(b("abaixo_de"))Y=b("abaixo_de").y+b("abaixo_de").h+v;else if(b("acima_de"))Y=b("acima_de").y-v-d.h;else if(b("meio_de"))Y=b("meio_de").y+(b("meio_de").h-d.h)/2+v;
   // texto alinhado ao centro ou à direita ocupa a caixa inteira que o agente deu
   if(l.tipo=="texto"&&d.box){const z=l.alinhar=="centro"?(d.box-d.w)/2:l.alinhar=="direita"?d.box-d.w:0;d.X=X;X+=z}
   poe(l,d,X,Y)}
  if(!andou&&volta<58)volta=58}
 T.camadas.forEach(l=>delete l._av);
 // 2. pinta na ordem em que veio: a primeira fica atrás
 o.forma("Fundo",T.fundo,q=>{q.beginPath();q.rect(0,0,W,H);q.fill()},{z:0});let hero=0,maior="";for(const l of T.camadas)if(l.tipo=="foto"&&B[l.nome]){const a=B[l.nome].w*B[l.nome].h;a>hero&&(hero=a,maior=l.nome)}
 T.camadas.forEach((l,j)=>{const b=B[l.nome];if(!b)return;const d=b.d,z=.05+j*.01,op=l.opacidade!=null?lim(l.opacidade>1?l.opacidade/100:l.opacidade,0,1):1,ang=lim(l.gira||0,-180,180),cx=b.x+b.w/2,cy=b.y+b.h/2,R=Math.min(num(l.raio,0,0,2e3)*u,b.w/2,b.h/2),forma=q=>{q.beginPath();d.t?anda(q,d.t.s):q.roundRect(b.x,b.y,b.w,b.h,R)},rot=ang?{rot:ang,px:cx,py:cy}:{},op_=op<1?{op}:{};
  if(l.sombra&&["forma","foto","recorte"].includes(l.tipo)){const r=20*u,p=r*3,k=4,im=l.tipo=="recorte"?mat[l.foto]:null,c=novo((b.w+p*2)/k,(b.h+p*2)/k,q=>{q.filter=`blur(${r/k}px)`;q.scale(1/k,1/k);q.translate(p-b.x,p-b.y);if(ang){q.translate(cx,cy);q.rotate(ang*Math.PI/180);q.translate(-cx,-cy)}if(im)q.drawImage(im,b.x,b.y,b.w,b.h);else{forma(q);q.fillStyle="#000";q.fill()}});if(im){const g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.filter="none";g.globalCompositeOperation="source-in";g.fillStyle="#1a1420";g.fillRect(0,0,c.width,c.height)}o.img("Sombra de "+l.nome,c,b.x-p,b.y-p+9*u,b.w+p*2,b.h+p*2,{z:z-.001,op:.26,blend:"multiply"})}
  if(l.tipo=="foto"){const im=mat[l.foto];if(!im)return er.push({p:4,e:`A foto ${l.foto||"sem nome"} não existe`});const zo=lim(l.zoom||1,1,4),s=Math.max(b.w/im.width,b.h/im.height)*zo,iw=im.width*s,ih=im.height*s,fo=l.foco||{x:.5,y:.45},
    // foco é o ponto da foto que fica no meio da janela, sem nunca deixar buraco
    ix=lim(cx-iw*fo.x,b.x+b.w-iw,b.x),iy=lim(cy-ih*fo.y,b.y+b.h-ih,b.y),gir=q=>{if(ang){q.translate(cx,cy);q.rotate(ang*Math.PI/180);q.translate(-cx,-cy)}},pinta=cl=>novo(W,H,q=>{gir(q);if(cl){forma(q);q.clip()}q.drawImage(im,ix,iy,iw,ih)});s>2.1&&er.push({p:2,e:`“${l.nome}” está ampliada ${s.toFixed(1)} vezes e perde nitidez`});
    o.img(l.nome,pinta(1),0,0,W,H,{z,...op_,heroi:l.nome==maior,aberta:novo(W,H,q=>{gir(q);q.drawImage(im,ix,iy,iw,ih)}),masc:novo(W,H,q=>{gir(q);q.fillStyle="#000";forma(q);q.fill()})})}
  else if(l.tipo=="recorte"){o.img(l.nome,mat[l.foto],b.x,b.y,b.w,b.h,{z,...op_,rot:ang||0,heroi:!maior})}
  else if(l.tipo=="forma"){const e=num(l.contorno,0,0,60)*u;if(e&&!d.t)o.forma(l.nome,l.cor||m.cor,q=>{q.beginPath();q.roundRect(b.x,b.y,b.w,b.h,R);q.roundRect(b.x+e,b.y+e,b.w-2*e,b.h-2*e,Math.max(0,R-e));q.fill("evenodd")},{z,...op_,...rot});else if(e)o.img(l.nome,novo(W,H,q=>{forma(q);q.strokeStyle=l.cor||m.cor;q.lineWidth=e;q.lineJoin=q.lineCap="round";q.stroke()}),0,0,W,H,{z,...op_});else o.forma(l.nome,l.cor||m.cor,q=>{forma(q);q.fill()},{z,...op_,...rot})}
  else if(l.tipo=="veu"){const c=l.cor||"#ffffff",de=l.de||"base",[a,e]={base:[[0,b.y+b.h],[0,b.y]],topo:[[0,b.y],[0,b.y+b.h]],esquerda:[[b.x,0],[b.x+b.w,0]],direita:[[b.x+b.w,0],[b.x,0]]}[de];o.img(l.nome,novo(W/2,H/2,q=>{q.scale(.5,.5);const g=q.createLinearGradient(...a,...e);g.addColorStop(0,a2(c,1));g.addColorStop(.45,a2(c,.72));g.addColorStop(1,a2(c,0));q.fillStyle=g;q.fillRect(b.x,b.y,b.w,b.h)}),0,0,W,H,{z,op:op<1?op:.85,fx:1})}
  else if(l.tipo=="icone"){if(!l.icone)return er.push({p:2,e:`“${l.nome}” pede um ícone que não existe`});const r=b.w/2,f=l.fundo,c=l.cor||(f?"#ffffff":m.cor);f&&o.forma("Fundo de "+l.nome,f,q=>{q.beginPath();q.arc(cx,cy,r,0,Math.PI*2);q.fill()},{z,...op_});const e=2;o.img(l.nome,novo(r*2,r*2,q=>{const s=(f?r*1.04:r*1.9)/24;q.translate(r-12*s,r-12*s);q.scale(s,s);q.strokeStyle=c;q.lineWidth=2;q.lineCap=q.lineJoin="round";q.stroke(new Path2D(ICONES[l.icone]))},e),b.x,b.y,b.w,b.w,{z:z+.001,...op_})}
  else if(l.tipo=="texto"){const c=l.cor||"#1b1b20",cb=l.realce||c,base=l.nome.replace(/^(?=.)/,""),g=GR[l.campo]||"Lugar "+l.campo.replace(/\D/g,""),nm=l.trecho?g+" ("+l.trecho.slice(0,16)+")":g,X=d.X??b.x,esp=mede("n n",d.f,d.s).w-mede("nn",d.f,d.s).w;d.r.forEach((_,k)=>{const h=[];for(const p of d.F)if(p.i==k)h.length&&h.at(-1).k==p.k?h.at(-1).v+=" "+p.v:h.push({...p});let q=l.alinhar=="centro"?X+(d.box-d.lw[k])/2:l.alinhar=="direita"?X+d.box-d.lw[k]:X;h.forEach((p,a)=>{o.t(`${nm}${d.r.length>1||h.length>1?" "+(k+1):""}${h.length>1?"."+(a+1):""}${p.k?" realce":""}`,p.v,p.k?d.fb:d.f,d.s,q,b.y+d.s*.78+k*d.s*d.ld,p.k?cb:c,{z,ld:d.ld,...op_,...rot});q+=mede(p.v,p.k?d.fb:d.f,d.s).w+esp})})}
  else if(l.tipo=="logo"){const s=Math.max(26*u,W*.0135);o.t("Marca",marca,letra(m)[4],s,b.x,b.y+b.h/2+s*.36,"#1b1b20",{z,lw:b.w/W})}});
 o.dir="cheia";o.mont="livre";o.regua={B,er,u,TX,i,n};return o}
// ---------- régua ----------
// o que dá para medir sem olhar: o agente recebe junto com a imagem do que fez
export function confere(o,T,{cores=[],alta,papel,logo=!0}={}){const{B,er,u,TX,i,n}=o.regua,W=1e3,H=o.H/u,E=[...er],C=T.camadas,r=v=>Math.round(v/u),cx=l=>B[l.nome]&&{x:r(B[l.nome].x),y:r(B[l.nome].y),w:r(B[l.nome].w),h:r(B[l.nome].h)},nome=c=>GR[c]?.toLowerCase()||c;
 for(const c of["titulo","apoio","chamada"])if(TX[c]){const l=C.filter(k=>k.tipo=="texto"&&k.campo==c&&B[k.nome]);if(!l.length)E.push({p:6,duro:1,e:`Falta ${nome(c)} nesta tela`});else{const j=l.some(k=>!k.trecho)&&l.length==1?TX[c]:l.map(k=>k.trecho||TX[c]).join(" ");chato(j)!=chato(TX[c])&&E.push({p:6,duro:1,e:`Os trechos de ${nome(c)}, somados, não dão o texto inteiro: “${TX[c]}”`})}}
 const lg=C.find(l=>l.tipo=="logo");logo&&!lg&&(!i||i==n-1)&&E.push({p:5,duro:1,e:"Falta o logotipo"});
 const min=papel?15:alta?26:24,mg=papel?30:alta?40:28;for(const l of C){const b=cx(l);if(!b)continue;const fora=b.x<-1||b.y<-1||b.x+b.w>W+1||b.y+b.h>H+1;
  if(["texto","logo","icone"].includes(l.tipo)){fora?E.push({p:5,duro:1,e:`“${l.nome}” sai da peça`}):(b.x<mg||b.y<mg||b.x+b.w>W-mg||b.y+b.h>H-mg)&&E.push({p:2,e:`“${l.nome}” está colado na borda`});alta&&(b.y<H*.075||b.y+b.h>H*.885)&&E.push({p:3,e:`“${l.nome}” fica embaixo dos botões do aplicativo nos stories`})}
  if(l.tipo=="texto"&&B[l.nome].d.s/u<min&&l.campo!="pagina")E.push({p:2,e:`“${l.nome}” está com letra ${Math.round(B[l.nome].d.s/u)}, pequena para ler`})}
 const S=C.filter(l=>["texto","logo","icone"].includes(l.tipo)&&cx(l));for(let a=0;a<S.length;a++)for(let b=a+1;b<S.length;b++){const p=cx(S[a]),q=cx(S[b]),w=Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x),h=Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y);w>4&&h>4&&E.push({p:4,e:`“${S[a].nome}” e “${S[b].nome}” se cobrem`})}
 // camada opaca que veio depois e esconde texto, logotipo ou ícone
 C.forEach((l,k)=>{if(!["foto","forma"].includes(l.tipo)||l.contorno||(l.opacidade??1)<.3||l.caminho||!cx(l))return;const p=cx(l);for(const t of S)if(C.indexOf(t)<k){const q=cx(t),w=Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x),h=Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y);w*h>q.w*q.h*.06&&w>3&&h>3&&E.push({p:5,duro:1,e:`“${l.nome}” passa por cima de “${t.nome}”`})}});
 // título partido em pedaços: o olho vê o buraco na linha e o tamanho quase igual como erro
 for(const c of["titulo","apoio"]){const p=C.filter(l=>l.tipo=="texto"&&l.campo==c&&cx(l));for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++){const x=B[p[a].nome].d.s/u,y=B[p[b].nome].d.s/u,r=x/y;if(Math.abs(r-1)>.02&&r>.72&&r<1.38)E.push({p:4,duro:1,e:`“${p[a].nome}” tem letra ${Math.round(x)} e “${p[b].nome}” tem ${Math.round(y)}: tamanhos quase iguais no mesmo ${nome(c)} parecem erro`});const v=cx(p[a]),w=cx(p[b]);Math.abs(v.y-w.y)<x*.5&&E.push({p:4,duro:1,e:`“${p[a].nome}” e “${p[b].nome}” dividem a mesma linha do ${nome(c)} e o espaço entre as palavras fica errado: junte em uma camada só e deixe a cor para realce`})}}
 if(lg&&cx(lg))for(const t of S){if(t==lg||t.tipo!="texto")continue;const p=cx(lg),q=cx(t),h=Math.max(p.y,q.y)-Math.min(p.y+p.h,q.y+q.h);Math.min(p.x+p.w,q.x+q.w)>Math.max(p.x,q.x)&&h>=0&&h<26&&E.push({p:3,e:`“${lg.nome}” está a ${Math.round(h)} de “${t.nome}”, sem respiro`})}
 const F=C.filter(l=>l.tipo=="foto"&&cx(l)&&!l.caminho);for(let a=0;a<F.length;a++)for(let b=a+1;b<F.length;b++)if(F[a].foto==F[b].foto)E.push({p:2,e:`A foto ${F[a].foto} aparece duas vezes`});
 const ok=cores.map(hex).filter(Boolean).map(lch);if(ok.length)for(const l of C)for(const k of["cor","realce","fundo"]){const v=l[k]&&lch(l[k]);if(!v||v[1]<.045||l.tipo=="veu")continue;ok.some(c=>{const d=Math.abs(c[2]-v[2])%360;return Math.min(d,360-d)<16})||E.push({p:2,e:`“${l.nome}” usa ${l[k]}, que não é da família de cores da marca`})}
 for(const v of laudo(o))/se sobrepõem|encosta na borda|letra pequena|Letras demais/.test(v.e)||E.push({p:v.p,e:v.e,duro:v.duro});
 const vis=new Set;return{erros:E.filter(e=>!vis.has(e.e)&&vis.add(e.e)).sort((a,b)=>b.p-a.p).slice(0,14),medidas:Object.fromEntries(C.filter(cx).map(l=>{const b=cx(l),d=B[l.nome].d;return[l.nome,[b.x,b.y,b.w,b.h].join(",")+(l.tipo=="texto"?` letra ${Math.round(d.s/u)}, linhas: ${d.r.join(" / ")}`:"")]}))}}
export const peso=E=>E.reduce((a,e)=>a+e.p*(e.duro?2:1),0);
// ---------- gasto ----------
// o servidor não devolve o preço do texto: a conta é por cima, com o preço do modelo mais caro, e a imagem entra pelo valor cobrado
// preço por milhão de letras lidas e escritas: o do GPT forte é o dobro do Claude forte, e os ágeis custam bem menos (tabela de 31/12/2026)
const PRECO=(leve,motor)=>leve?[2,10]:motor=="gpt"?[8,40]:[4,20];
export const custa=(p,im,r,leve,motor)=>{const[a,b]=PRECO(leve,motor);return((p/3.6+im*900)*a+(r/3+200)*b)/1e6};
// as fotos que ele tem na mão, em uma folha só, cada uma com o nome escrito
export const folha=async(mat,fam="Inter,sans-serif")=>{const k=Object.entries(mat).slice(0,12);if(!k.length)return null;const c=Math.min(k.length<5?2:k.length<7?3:4,k.length),lado=k.length<5?620:460,al=Math.max(...k.map(([,i])=>Math.min(1.5,i.height/i.width))),h=Math.round(lado*al)+44,o=novo(c*(lado+12)-12,Math.ceil(k.length/c)*(h+12)-12,q=>{q.fillStyle="#8b8b90";q.fillRect(0,0,9e3,9e3);k.forEach(([n,im],j)=>{const X=j%c*(lado+12),Y=(j/c|0)*(h+12),s=Math.min(lado/im.width,(h-44)/im.height);q.fillStyle="#111";q.fillRect(X,Y,lado,44);q.fillStyle="#fff";q.font="700 28px "+fam;q.fillText(n+"  "+im.width+"x"+im.height,X+14,Y+32);q.drawImage(im,X,Y+44,im.width*s,im.height*s)})});return new Promise(r=>o.toBlob(r,"image/jpeg",.86))};
// ---------- o ciclo ----------
// compor, olhar, corrigir: no máximo VOLTAS correções e nunca acima do teto. Fica a melhor versão, não a última.
export async function ciclo({telas,gasto,teto=TETO,ve,olha,avisa,salva,k=0,ant=null,visto=null}){
 let at={telas,r:await ve(telas)};if(ant)ant={telas:ant,r:await ve(ant)};let parou="";
 for(;;){const falta=teto-gasto.v;if(k&&falta<gasto.vez){parou="teto";break}
  avisa(k?"olhar de novo":"olhar",k);const q=await olha({at,ant,k,ultima:k>=VOLTAS});
  // pior que antes: volta para a anterior e, se ainda pode, corrige a partir dela
  if(ant&&(q.melhor=="anterior"||peso(at.r.erros)>peso(ant.r.erros)+4)){at=ant;if(q.melhor!="anterior")break}else visto={notas:q.notas,falta:t_(q.falta,180),nota:t_(q.nota,120)};
  if(k>=VOLTAS)break;const n=aplica(at.telas,q);if(!n.m||teto-gasto.v<=0||q.pronta===!0&&!at.r.erros.some(e=>e.duro))break;
  // a segunda correção só se paga quando ainda há defeito medido ou nota que não iria ao ar
  if(k&&!at.r.erros.some(e=>e.duro)&&Object.values(q.notas||{}).length&&Object.values(q.notas).every(v=>+v>=7))break;
  avisa("corrigir",k);const r=await ve(n.telas);if(r.vazio)break;ant=at;at={telas:n.telas,r};k++;salva(at.telas,ant.telas,k,visto)}
 // sem saldo para olhar a última correção, a régua decide
 if(parou&&ant&&peso(at.r.erros)>peso(ant.r.erros))at=ant;
 return{telas:at.telas,erros:at.r.erros,k,visto,parou}}
