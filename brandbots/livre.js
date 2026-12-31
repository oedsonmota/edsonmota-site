// Peça sob medida: tamanhos comuns, leitura da medida no texto e composição para qualquer proporção.
import{TIPO as L,contraste,oposta,mix,Traco}from"./arte.js?v=108";
import{palco,mede,linhas}from"./cena.js?v=108";

// [como a pessoa chama, para imprimir em mm, para tela em px]. O primeiro preenchido é o uso mais comum.
const PECAS=[
[/cart[ãa]o de visitas?/i,[90,50]],
[/card[áa]pio|\bmenu\b/i,[210,297],[1080,1920]],
[/convite/i,[120,180],[1080,1350]],
[/crach[áa]/i,[100,140]],
[/roll ?-?up/i,[800,2000]],
[/\bfaixa/i,[3000,700]],
[/totem/i,[600,1700],[1080,1920]],
[/banner d[eo] site|banner (web|digital)|capa d[eo] site/i,null,[1920,600]],
[/banner|lona/i,[800,1200],[1920,600]],
[/placa|fachada/i,[600,400]],
[/embalagem|caixa/i,[120,180]],
[/sacola/i,[240,320]],
[/r[óo]tulo/i,[100,80]],
[/etiqueta|\btag\b/i,[50,90]],
[/adesivo|bolacha/i,[100,100]],
[/timbrado/i,[210,297]],
[/envelope/i,[229,114]],
[/certificado|diploma/i,[297,210]],
[/vale|cupom|voucher/i,[150,70],[1080,1080]],
[/marca ?-?p[áa]gina|marcador/i,[50,180]],
[/jogo americano|l[âa]mina/i,[420,297]],
[/calend[áa]rio/i,[297,210]],
[/capa d[eo] livro/i,[140,210]],
[/an[úu]ncio (de|em|para) (revista|jornal)/i,[210,280]],
[/(capa|banner|arte) d[eo] youtube|capa d[eo] canal/i,null,[2560,1440]],
[/miniatura|thumb/i,null,[1280,720]],
[/capa d[eo] linkedin/i,null,[1584,396]],
[/capa d[eo] facebook/i,null,[1640,624]],
[/perfil/i,null,[1080,1080]],
[/assinatura/i,null,[600,200]],
[/e-?mail|newsletter/i,null,[600,900]],
[/slide|apresenta[çc][ãa]o/i,null,[1920,1080]],
[/pop ?-?up/i,null,[800,800]],
[/\bpin\b|pinterest/i,null,[1000,1500]],
[/quadrad/i,null,[1080,1080]],
[/an[úu]ncio/i,null,[1080,1080]]];
export const IDEIAS=["Cartão de visita","Cardápio","Banner","Convite","Embalagem","Capa do YouTube"];
export const MM={mm:1,cm:10,m:1000};
const num=v=>{const n=parseFloat(String(v??"").replace(",","."));return isFinite(n)?n:0};
export const sugere=(nome,uso)=>{const a=PECAS.find(p=>p[0].test(nome||""));if(!a)return null;const i=uso?uso=="i":!!a[1],v=i?a[1]:a[2];return v?{w:v[0],h:v[1],u:i?"mm":"px"}:null};
// diz o que está errado na medida, ou nada
export const erra=z=>{const w=num(z.w),h=num(z.h),i=MM[z.u];if(!w&&!h)return"";if(!w||!h)return"Preencha a largura e a altura.";const[a,b]=i?[20,20000]:[80,6000],k=i||1;
if(Math.min(w,h)*k<a||Math.max(w,h)*k>b)return i?"Use de 2 cm a 20 m em cada lado.":"Use de 80 a 6000 px em cada lado.";
return Math.max(w/h,h/w)>10?"Um lado pode ter até 10 vezes o outro.":""};
export const limpa=z=>{const u=MM[z?.u]||z?.u=="px"?z.u:"px",o={n:String(z?.n||"Peça sob medida").trim().slice(0,40),w:num(z?.w),h:num(z?.h),u};if(!o.w||!o.h||erra(o))o.w=o.h=0;return u=="px"&&(o.w=Math.round(o.w),o.h=Math.round(o.h)),o};
const num1=v=>String(+(+v).toFixed(1)).replace(".",",");
export const medida=z=>z.w&&z.h?`${num1(z.w)} × ${num1(z.h)} ${z.u}`:"O time escolhe a medida";
// medida escrita no pedido: "banner de 80 x 120 cm"
const MED=/(\d+(?:[.,]\d+)?)\s*(mm|cm|m|px|pixels)?\s*(?:x|×|por)\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|metros|m|px|pixels)\b/i;
const un=u=>/^p/i.test(u)?"px":/^metros|^m$/i.test(u)?"m":u.toLowerCase();
export const leMedida=t=>{const a=MED.exec(t||"");if(!a)return null;const z={w:num(a[1]),h:num(a[3]),u:un(a[4])};return a[2]&&un(a[2])!=z.u||erra(z)?null:z};
// só vira formato quando a peça é o próprio pedido ("quero um cartão de visita…"), nunca quando é o assunto dele
export const doTexto=t=>{const a=/^\s*(?:(?:oi|ol[áa])[,!]?\s+)?(?:(?:eu\s+)?(?:quero|queria|preciso(?: de)?|fa(?:z|ça|zer)|cri(?:a|e|ar)|mont(?:a|e|ar)|desenh(?:a|e|ar))\s+(?:pra mim\s+|para mim\s+)?)?(?:de\s+)?(?:(?:uma?|o|a)\s+)?(?:nov[oa]\s+)?(.*)$/i.exec(t||"")?.[1]||"";
const p=/^(vale|cupom|caixa|perfil|l[âa]mina|marcador|assinatura|fachada|pin|an[úu]ncio|slide|quadrad|menu|e-?mail|miniatura)/i.test(a)?null:PECAS.map(p=>p[0].exec(a)).filter(x=>x&&x.index==0).sort((x,y)=>y[0].length-x[0].length)[0];if(!p)return null;const n=p[0][0].toUpperCase()+p[0].slice(1).toLowerCase(),m=leMedida(t);
return limpa({n:n.replace(/youtube/i,"YouTube").replace(/linkedin/i,"LinkedIn").replace(/facebook/i,"Facebook"),...(m||sugere(n)||{})})};

// [largura, altura, nome, medida final em mm quando imprime], na mesma forma da tabela de formatos do quadro
export const formato=z=>{const o=limpa(z);if(!o.w)Object.assign(o,o.u=="px"?{w:1080,h:1350}:{w:148/MM[o.u],h:210/MM[o.u]});
const k=MM[o.u],q=o.w/o.h,e=normal(q)?1080/o.w:1250/Math.sqrt(o.w*o.h),r=[o.w*e,o.h*e,o.n];if(k)r[3]=[o.w*k,o.h*k];return Object.assign(r,{livre:1,un:k?e/k:e,tela:!k,q,z:o,px:k?0:o.w})};
const normal=q=>q>=.68&&q<=1.25;
export const descreve=z=>{const f=formato(z),q=f.q;return`${f.z.n}, ${medida({...f.z})}, ${f.tela?"para tela":"impresso"}, ${q>1.08?"deitado":q<.92?"em pé":"quadrado"}`};
// gráfica: acima de 1 m o arquivo sai em escala 1:10, como em outdoor
export const grafica=f=>{const L=Math.max(...f[3]),dez=L>1000,mm=dez?f[3].map(v=>v/10):f[3];return{dez,mm,dpi:Math.round(Math.min(dez?600:300,7600/(Math.max(...mm)/25.4)))}};
export const larguraPng=f=>f.tela?f.px:Math.round(f[3][0]*Math.min(300/25.4,4000/Math.max(...f[3])));

// aumenta ou diminui a cena inteira, para o PSD sair no tamanho pedido
export const escala=(g,k)=>({...g,W:Math.round(g.W*k),H:Math.round(g.H*k),k:g.k.map(o=>{const n={...o};for(const c of["x","y","w","h","px","py","contorno"])typeof n[c]=="number"&&(n[c]*=k);
if(o.t)n.t={...o.t,x:o.t.x*k,y:o.t.y*k,s:o.t.s*k};else if(o.d)n.d=v=>{if(v instanceof Traco){o.d(v);v.f=v.f.map(t=>({...t,n:t.n.map(p=>p.map(c=>c*k))}));return}v.save();v.scale(k,k);o.d(v);v.restore()};return n})});

const reto=(x,y,w,h,r=0)=>v=>{v.beginPath();v.roundRect(x,y,w,h,r);v.fill()};
const quebra=(t,f,s,w)=>{const r=[];let l="";for(const p of String(t).trim().replace(/R\$\s+/g,"R$\u00a0").split(/[ \n\t]+/)){const n=l?l+" "+p:p;l&&mede(n,f,s).w>w?(r.push(l),l=p):l=n}return l&&r.push(l),r};
const letra=(c,...u)=>u.find(x=>/^#[0-9a-f]{6}$/i.test(x||"")&&contraste(c,x)>=4.2)||(contraste(c,"#ffffff")>contraste(c,"#0b0c0e")?"#ffffff":"#0b0c0e");
export const linhasDe=l=>(Array.isArray(l)?l:[]).map(e=>({s:String(e?.secao||e?.s||"").trim().slice(0,40),t:String(e?.nome||e?.t||(typeof e=="string"?e:"")).trim().slice(0,70),x:String(e?.detalhe||e?.x||"").trim().slice(0,130),p:String(e?.valor||e?.p||"").trim().slice(0,22)})).filter(e=>e.t).slice(0,44);
// as composições do quadro foram pensadas para redes sociais: só servem quando a letra miúda delas continua legível e não há lista
export const precisa=(f,x)=>!normal(f.q)||!!x.lin?.length||26/f.un<(f.tela?11:2.1);

export function compoe(dir,{W,H,marca,m,x,A,f,logo}){
const g=palco(W,H,{}),S=m.sis&&!m.sis.nada?m.sis:null,cor=S?S.fundo||"#ffffff":m.cor,tinta=letra(cor,S?.tinta,mix(cor,"#fffaf2",.94),mix(cor,"#07080a",.88)),ac0=S?S.realce||m.ac:m.ac||oposta(cor),
D=L[m.fonte]?m.fonte:"Anton",C=m.tf&&L[D+" 600"]?D+" 600":"Inter 600",cx=L[D].up||S?.caixa=="alta"?t=>t.toUpperCase():t=>t,
lin=x.lin||[],lado=Math.min(W,H),min=Math.max((f.tela?11.5:2.15)*f.un,lado*.021),mg=Math.min(lado*.13,Math.max(lado*.085,(f.tela?8:5)*f.un)),q=W/H,faixa=q>3.4,deit=q>1.12,abaixo=mg+Math.max(min,lado*.052)*(logo?2:1)*1.5;
g.dir="livre";g.forma("Fundo",cor,reto(0,0,W,H));
const foto=A.foto,rec=foto&&/^(foto|revista|sistema)$/.test(dir)?null:A.rec,img=/^(frase|manifesto)$/.test(dir)?null:rec||foto;
const cheia=img&&!rec&&/^(foto|revista)$/.test(dir)&&!lin.length&&!faixa;
let z={x:mg,y:mg,w:W-mg*2,h:H-mg*2},ink=tinta,fundo=cor;
const cobre=(i,X,Y,w,h,n="Foto")=>{const c=document.createElement("canvas"),e=Math.min(3,Math.max(1,i.naturalHeight/h||1)),k=Math.max(w/i.width,h/i.height),fx=i.foco?.x??i.foco?.[0]??.5,fy=i.foco?.y??i.foco?.[1]??.42;c.width=Math.round(w*e);c.height=Math.round(h*e);c.getContext("2d").drawImage(i,(w-i.width*k)*Math.min(1,Math.max(0,fx))*e,(h-i.height*k)*Math.min(1,Math.max(0,fy))*e,i.width*k*e,i.height*k*e);g.img(n,c,X,Y,w,h,{z:.1,heroi:1})};
if(cheia){cobre(img,0,0,W,H);ink="#ffffff";fundo="#111111";
if(deit){g.grad("Apoio de leitura",[[0,"#000000",.74],[.55,"#000000",.42],[1,"#000000",0]],{x0:0,x1:W*.82,y0:0,y1:0});z.w=Math.min(z.w,W*.6)}
else g.grad("Apoio de leitura",[[0,"#000000",.45],[.3,"#000000",.08],[.5,"#000000",.25],[1,"#000000",.8]])}
else if(img){const r=img.width/img.height;
if(deit){const w=Math.min(W*(lin.length?.34:.42),H*(faixa?1.5:1.3));if(rec){const h=Math.min(H*(faixa?.94:.84),w*.96/r),l=h*r;g.recorte("Produto",img,W-mg*(faixa?.6:.9)-l/2,H/2,h,{sombra:{r:H*.03,op:.28,y:H*.02}});z.w=W-mg*(faixa?1.4:1.8)-l-z.x}else{cobre(img,W-w,0,w,H);z.w=W-w-mg*2}}
else{const h=H*(lin.length>8?.2:lin.length?.3:q<.5?.44:.48);if(rec){const a=Math.min(h*.94,W*.84/r);g.recorte("Produto",img,W/2,abaixo+a/2,a,{sombra:{r:lado*.03,op:.28,y:lado*.02}});z.topo=abaixo+a+mg*.5}else{cobre(img,0,0,W,h);z.y=h+mg*.75;z.h=H-z.y-mg}}}
const ac=letra(fundo,ac0,ink),fraco=mix(ink,fundo,.22),b0=faixa?z.h*3.6:Math.sqrt(z.w*Math.min(z.h,z.w*2.2));
const vale=v=>String(v||"").trim(),apoio=vale(x.apoio),cta=vale(x.cta),det=!lin.length&&!faixa?(x.det||[]).join("   "):"",logoK=logo?2:1;
// uma tentativa de encaixe: devolve os blocos com altura, sem desenhar
const tenta=(k,cols)=>{const b=Math.max(min,b0*(lin.length?.034:.046)*k),sm=Math.max(min,b*.98),hM=sm*logoK,gap=b*1.05;
const Z={...z};let bt=0,tx=0;if(faixa){const wm=(logo?Math.min(W*.24,Math.max(44,sm*2)*logo):mede(marca,C,sm).w)+mg*.9;tx=wm;Z.x+=wm;Z.w-=wm;if(cta){bt=mede(cta,C,b).w+(f.tela?b*2.1:0);Z.w-=bt+mg*.9}}
if(Z.w<b*4)return null;
const topo=faixa?Z.y:Math.max(Z.y+hM+gap*.8,z.topo||0),alt=Z.y+Z.h-topo;
const ap=apoio?quebra(apoio,C,b,Math.min(Z.w,b*34)):[],hA=ap.length?ap.length*b*1.32+gap*.95:0,
dt=det&&mede(det,C,b).w<=Z.w?det:"",hD=dt?b*1.3+gap*.6:0,
hB=!faixa&&cta?(f.tela?b*2.5:b*1.3)+gap*.8:0;
let L_=[],hL=0,cw=Z.w;if(lin.length){const s=Math.max(min,b*(lin.length>8?.96:1)),s2=Math.max(min,s*.84),gc=b*2.2;cw=(Z.w-gc*(cols-1))/cols;if(cw<s*9)return null;
const it=lin.flatMap((e,i)=>{const r=[],n=e.s&&e.s!=lin[i-1]?.s;n&&r.push({s:e.s,h:s*2.3});const pw=e.p?mede(e.p,C,s).w+s:0,t=quebra(e.t,C,s,cw-pw),d=e.x?quebra(e.x,C,s2,cw-pw*.6):[];r.push({t,d,p:e.p,h:t.length*s*1.3+d.length*s2*1.3+(e.x||e.p?s*.55:s*.12)});return r});
const tot=it.reduce((a,e)=>a+e.h,0);let c=0,y=0;for(const[i,e]of it.entries()){if(c<cols-1&&y>0&&(y+e.h/2>tot/cols||e.s&&y+e.h+(it[i+1]?.h||0)>tot/cols*1.02)){c++;y=0}L_.push({...e,c,y,z1:s,z2:s2,gc});y+=e.h;hL=Math.max(hL,y)}hL+=gap}
const resto=alt-hA-hD-hB-hL;if(resto<b*1.35)return null;
const tM=Math.min(resto*(lin.length?.9:.92),lin.length>4?Z.h*.2:Z.h),max=Math.min(Z.w*.3,Z.h*(faixa?.56:lin.length?.17:.3),lado*(lin.length?.17:.34)),mi=Math.max(b*(lin.length>4?1.5:1.35),min);
const T=linhas(cx(x.capa),D,Math.max(max,mi),mi,Z.w,Math.max(tM,mi*L[D].h));if(T.est||T.r.some(r=>mede(r,D,T.s).w>Z.w+1))return null;
return{b,sm,hM,gap,Z,topo,alt,ap,dt,hA,hD,hB,L_,hL,T,hT:(T.r.length-1)*T.s*L[D].h+T.s*L[D].a,bt,cw,cols}};
let P=null;const col=lin.length>5&&z.w>b0*.5?[1,2,...z.w>z.h*1.1?[3]:[]]:deit&&lin.length>3?[1,2]:[1];
busca:for(let k=lin.length>8?1.9:lin.length?1.3:1.12;k>.2;k-=.05){for(const c of col)if(P=tenta(k,c))break busca;if(b0*.034*k<min*.98)break}
g.aviso=[];
if(!P){g.aviso.push(lin.length?"O texto não cabe com letra legível neste tamanho: corte itens ou aumente a peça":"O título não cabe com letra legível neste tamanho: encurte o texto");
const v=[...lin];while(!P&&lin.length>1){lin.length=Math.floor(lin.length*.85);for(const c of col)if(P=tenta(.5,c))break}
if(!P){lin.length=0;const o=[apoio,cta];P=tentaCurto()}if(v.length>lin.length&&lin.length)g.aviso[0]=`Só couberam ${lin.length} de ${v.length} itens com letra legível: aumente a peça ou corte a lista`;lin.splice(0,lin.length,...v)}
function tentaCurto(){const b=min,T=linhas(cx(x.capa),D,lado*.34,min,z.w*(faixa?.7:1),z.h*.55),Z={...z};if(faixa){Z.x+=mede(marca,C,b).w+mg*.9;Z.w=W-mg-Z.x}
return{b,sm:b,hM:b,gap:b,Z,topo:faixa?z.y:z.y+b*2,alt:faixa?z.h:z.h-b*2,ap:[],dt:"",hA:0,hD:0,hB:0,L_:[],hL:0,T,hT:(T.r.length-1)*T.s*L[D].h+T.s*L[D].a,bt:0,cw:z.w,cols:1}}
const{b,sm,hM,gap,Z,T,ap}=P,h=P.hT+P.hA+P.hD+P.hB+P.hL,X=Z.x;
// lista longa começa no alto; o resto assenta embaixo, com a marca em cima
let y=faixa?Z.y+(Z.h-h)/2:lin.length>8?P.topo:z.topo&&P.alt-h>h*.6?P.topo+(P.alt-h)*.35:z.topo||cheia||lin.length?Z.y+Z.h-h:P.topo+Math.max(0,(P.alt-h)*(deit?.5:.62));y=Math.max(y,faixa?0:P.topo);
g.t("Marca",marca,C,sm,z.x,faixa?H/2+sm*.36:z.y+hM/2+sm*.36,ink,{z:.3});
g.t("Título",T.r,D,T.s,X,y+T.s*L[D].a,ink,{ld:L[D].h,z:.35});y+=P.hT;
if(ap.length){y+=gap*.95;g.t("Apoio",ap,C,b,X,y+b*.95,ink,{ld:1.32,z:.3});y+=ap.length*b*1.32}
if(P.dt){y+=gap*.6;g.t("Detalhes",P.dt,C,b,X,y+b*.95,ac,{z:.3});y+=b*1.3}
if(P.L_.length){y+=gap;for(const[i,e]of P.L_.entries()){const x0=X+e.c*(P.cw+e.gc),yy=y+e.y;if(e.s){g.t("Seção "+e.s,cx(e.s),C,e.z1,x0,yy+e.z1*(e.y?1.6:.95),ac,{z:.3});continue}
g.t("Item "+(i+1),e.t,C,e.z1,x0,yy+e.z1*.95,ink,{ld:1.3,z:.3});e.d.length&&g.t("Descrição "+(i+1),e.d,C,e.z2,x0,yy+e.t.length*e.z1*1.3+e.z2*.92,fraco,{ld:1.3,z:.3});e.p&&g.t("Valor "+(i+1),e.p,C,e.z1,x0+P.cw,yy+e.z1*.95,ac,{al:"right",z:.3})}y+=P.hL-gap}
if(cta&&(P.hB||P.bt)){const w=mede(cta,C,b).w;if(f.tela){const bw=w+b*2.1,bh=b*2.5,bx=faixa?Z.x+Z.w+mg*.9:X,by=faixa?(H-bh)/2:y+gap*.8;g.forma("Botão",ac,reto(bx,by,bw,bh,bh/2),{z:.3});g.t("Chamada",cta,C,b,bx+b*1.05,by+bh/2+b*.36,letra(ac,cor),{z:.32})}
else g.t("Chamada",cta,C,b,faixa?Z.x+Z.w+mg*.9:X,faixa?H/2+b*.36:y+gap*.8+b*.95,ac,{z:.32})}
return g}
