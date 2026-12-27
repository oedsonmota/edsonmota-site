// Arte inteira: a imagem criada ocupa a peça toda, e o logo e o texto exatos entram por cima, em camadas editáveis.
import{TIPO as L,contraste as K,mix}from"./arte.js?v=82";
import{palco,mede,linhas,realca,cv}from"./cena.js?v=82";
const reto=(x,y,w,h,r)=>g=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const so=o=>({k:o.k.filter(k=>k.n=="Fundo criado")});
const lim=(n,a,b)=>Math.max(a,Math.min(b,n)),hex=/^#[0-9a-f]{6}$/i;
const cobre=(o,nome,im,W,H,k={})=>{const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s,f=im.foco||{x:.5,y:.5};o.img(nome,im,lim(W/2-f.x*w,W-w,0),lim(H/2-f.y*h,H-h,0),w,h,k)};
// cor média e agitação de um pedaço da arte já montada
const le=(o,x,y,w,h)=>{const c=cv(60,60),g=c.getContext("2d",{willReadFrequently:!0});g.setTransform(60/w,0,0,60/h,-x*60/w,-y*60/h);for(const k of o.k)k.img&&g.drawImage(k.img,k.x,k.y,k.w,k.h);const d=g.getImageData(0,0,60,60).data;let r=0,G=0,b=0;const l=[],px=[];for(let i=0;i<d.length;i+=4){r+=d[i];G+=d[i+1];b+=d[i+2];i%28==0&&px.push("#"+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,"0")).join(""));l.push((.3*d[i]+.59*d[i+1]+.11*d[i+2])/255)}const n=l.length,m=l.reduce((a,v)=>a+v,0)/n;return{px,cor:"#"+[r,G,b].map(v=>Math.round(v/n).toString(16).padStart(2,"0")).join(""),ag:Math.sqrt(l.reduce((a,v)=>a+(v-m)**2,0)/n)}};
// mapa da arte em quadradinhos: mostra onde a letra lê bem e onde o fundo atrapalha
const mapa=(o,W,H)=>{const w=72,h=Math.max(24,Math.min(160,Math.round(72*H/W))),c=cv(w,h),q=c.getContext("2d",{willReadFrequently:!0});q.setTransform(w/W,0,0,h/H,0,0);for(const k of o.k)k.img&&q.drawImage(k.img,k.x,k.y,k.w,k.h);const d=q.getImageData(0,0,w,h).data,h2=v=>v.toString(16).padStart(2,"0");
 return(x,y,bw,bh)=>{const l=[];for(let j=Math.max(0,Math.floor(y/H*h));j<Math.min(h,Math.ceil((y+bh)/H*h));j++)for(let i=Math.max(0,Math.floor(x/W*w));i<Math.min(w,Math.ceil((x+bw)/W*w));i++){const p=(j*w+i)*4;l.push([.3*d[p]+.59*d[p+1]+.11*d[p+2],"#"+h2(d[p])+h2(d[p+1])+h2(d[p+2])])}
  l.sort((a,b)=>a[0]-b[0]);const n=l.length||1,em=v=>l[Math.min(n-1,Math.floor(n*v))]||[0,"#000000"];return{cor:em(.5)[1],cores:l.map(a=>a[1]),ruim:t=>l.reduce((s,a)=>s+(K(t,a[1])<4.2),0)/n,sobe:(em(.9)[0]-em(.1)[0])/255,foge:l.reduce((s,a)=>s+(Math.abs(a[0]-em(.5)[0])>58),0)/n}}};
// título, título forte, apoio, apoio forte e chamada; letra de peso único usa o mesmo peso no título todo
export const letra=m=>{const f=L[m.fonte]?m.fonte:"Montserrat",b=f=="Montserrat"?f:"Inter",u=f=="Montserrat"||f=="Inter";return[u?f+" 700":f,b+" 600",u?f+" 500":f,b+" 400",b+" 700"]};
const Tt=t=>t.split(/\s+/).sort((a,b)=>b.length-a.length)[0]||"";
const limpa=v=>String(v).toLowerCase().normalize("NFD").replace(/[^a-z0-9%$€]/g,"");
// quais palavras das linhas vão em negrito: os termos vêm copiados do próprio texto
export const fortes=(rs,termos)=>{const w=rs.flatMap((r,i)=>r.split(" ").map(v=>({v,i,c:limpa(v),k:!1})));for(const t of termos){const q=String(t||"").split(/\s+/).map(limpa).filter(Boolean);if(q.length)for(let i=0;i+q.length<=w.length;i++)if(q.every((c,k)=>w[i+k].c==c)){for(let k=0;k<q.length;k++)w[i+k].k=!0;break}}return w};
// sem termos indicados: número com unidade, primeira palavra de cada item da lista ou nome próprio
export const chaves=t=>{const n=t.match(/(?:R\$|US\$|€)?\s?\d[\d.,]*\s?(?:%|mil\b|milhões\b|anos\b|dias\b|€)?/g)?.map(v=>v.trim()).filter(Boolean)||[];if(n.length)return n.slice(0,2);const p=t.replace(/[.!?]$/,"").split(/,\s*|\s+e\s+/);if(t.includes(",")&&p.length>2&&p.every(v=>v.split(" ").length<5))return p.map(v=>v.split(" ")[0]);const m=t.match(/(?<=\S\s)(?<![.!?]\s)[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ú]+/g);return m?m.slice(0,2):[]};
export const mista=(o,nome,rs,w,fl,fb,s,x,y,ld,al,c,cb,z)=>{const esp=mede("n n",fl,s).w-mede("nn",fl,s).w;rs.forEach((r,i)=>{const h=[];for(const p of w)if(p.i==i)h.length&&h.at(-1).k==p.k?h.at(-1).v+=" "+p.v:h.push({v:p.v,k:p.k});const l=h.map(g=>mede(g.v,g.k?fb:fl,s).w),tot=l.reduce((a,b)=>a+b,0)+esp*(h.length-1);let q=al=="center"?x-tot/2:x;h.forEach((g,k)=>{o.t(`${nome} ${i+1}${h.length>1?"."+(k+1):""}${g.k?" realce":""}`,g.v,g.k?fb:fl,s,q,y+i*s*ld,g.k?cb:c,{z,ld});q+=l[k]+esp})})};
// tom fundo da própria cor: escurece sem lavar nem acinzentar a arte
const funda=(cor,k=.3)=>{const v=[1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)),m=(v[0]+v[1]+v[2])/3;return"#"+v.map(a=>Math.round(lim((m+(a-m)*1.35)*k,0,255)).toString(16).padStart(2,"0")).join("")};
// matiz em graus; cinza não tem matiz
const matiz=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=Math.max(r,g,b),d=x-Math.min(r,g,b);return d<26?null:60*(x==r?((g-b)/d+6)%6:x==g?(b-r)/d+2:(r-g)/d+4)};
// quando a cor principal da marca já aparece na cena, é ela que aprofunda o fundo do texto
const daMarca=(a,v)=>{const h=hex.test(v||"")?matiz(v):null;if(h==null)return a.cor;let n=0,t=0;for(const c of a.px){const q=matiz(c);if(q==null)continue;t++;const d=Math.abs(q-h);n+=Math.min(d,360-d)<34}return t&&n/a.px.length>.18?v:a.cor};
const tinta=(ar,cor)=>hex.test(ar.tx)&&K(ar.tx,cor)>=4&&(K(ar.tx,"#ffffff")<3||K(cor,"#ffffff")<2.5)?ar.tx:K(cor,"#ffffff")>=2.5?"#ffffff":"#101014";
// apoio em lista separada por ponto no meio: um item por linha, em vez de quebrar no meio de um item
export const lista=(t,f,s,min,w,h)=>{const r=t.split(/\s+[·•|]\s+/).map(v=>v.trim()).filter(Boolean);if(r.length<2||r.length>4)return null;for(;s>=min;s-=1)if(r.length*s*1.38<=h&&r.every(v=>mede(v,f,s).w<=w))return{r,s};return null};
export const ZONAS=["topo","base","esquerda","direita"];
export const zonaDe=(W,H,a)=>{const z=ZONAS.includes(a)?a:"base";return W>H*1.35&&(z=="topo"||z=="base")?"esquerda":H>W*1.6&&(z=="esquerda"||z=="direita")?"base":z};
export function compoe({W,H,marca,m,x,A,ar}){
 const o=palco(W,H,{}),[f,fc,fl,g,gb]=letra(m),S=Math.min(W,H),M=S*.08,larga=W>H*1.35;
 let z=zonaDe(W,H,ar.zona);
 let lado=z=="esquerda"||z=="direita",al=lado?"left":ar.al=="left"?"left":"center",cw=lado?W*(larga?.44:.5):W-2*M,x0=z=="direita"?W-M-cw:M,X=al=="center"?W/2:x0;
 cobre(o,"Fundo criado",A.foto,W,H,{z:.2,heroi:1});
 if(A.rec){const r=A.rec,h=Math.min(H*lim(+ar.ra||.74,.3,.95),(lado?W-cw:W*1.02)*r.height/r.width),cx=W*lim(+ar.rc||(z=="esquerda"?.72:z=="direita"?.28:.5),.15,.85);o.recorte("Recorte original",r,cx,H-h/2+2,h,{sombra:{r:46,y:18,op:.4,cor:"#000000"}})}
 A.frente&&cobre(o,"Frente da arte",A.frente,W,H,{z:.6});
 // medidas
 const up=L[f].up||ar.cx!="alta"?t=>t:t=>t.toUpperCase(),lh=L[f].up?1.02:1.14,gi=ar.esc=="gigante"&&x.capa.split(/\s+/).length<5,lg=m._logo&&ar.logo!="nenhum",ltop=ar.logo!="base",LH=lg?Math.min(H*.085,W*(larga?.2:.36)/m._logo):S*.035;
 const s2=S*.04,topoL=ltop?M+LH+S*.06:M,baseL=ltop?H-M:H-M-LH-S*.075,ver=mapa(o,W,H),atras=A.rec?mapa(so(o),W,H):null;
 // procura o maior texto que cabe na parte calma da arte; só depois pensa em véu
 const pl0={z,lado,al,cw,x0,p:0},base0=ltop?H-M:H-M-LH-S*.075,tenta=(k,cl,q0=pl0)=>{const{z,lado,al,cw,x0,alto0,solta}=q0,w=cw*cl,T=linhas(up(x.capa),f,S*(gi?.1:.071)*k*lim(+ar.kt||1,.7,1.3)*(L[f].up?1.2:1),S*.042,w,H*(lado?.5:gi?.34:.28)*k,lh),a=x.apoio?lista(x.apoio,g,Math.max(S*.036,22)*lim(+ar.ka||1,.8,1.3)*(k<.9?.92:1),Math.max(S*(lado?.026:.029),20),lado?w*1.04:w*.94,H*.17)||linhas(x.apoio,g,Math.max(S*.036,22)*lim(+ar.ka||1,.8,1.3),Math.max(S*.029,20),al=="center"?w*.86:w*.94,H*.13,1.38):null,c=x.cta&&!x.pg?.length?linhas(x.cta.toUpperCase(),fc,Math.max(S*.024,22),Math.max(S*.021,22),(w-S*.12)/1.08,S*.09,1.15):null,bh=c?.r.length==1?c.s*2.75:0,s1=S*(k<.85?.047:.06),tp=ltop&&k<.85?topoL-S*.022:topoL,la=k<.85?1.3:1.38,
  alto=T.s*L[f].a+(T.r.length-1)*T.s*lh+(a?T.s*.16+s1+a.r.length*a.s*la:0)+(c&&!(solta&&bh)?s2+(bh||c.r.length*c.s*1.15):0)+T.s*.1;
  let y=z=="base"?baseL-alto:z=="topo"||alto0?tp:Math.max(topoL,Math.min((H-alto)/2+(ltop?LH/2:-LH/2),baseL-alto));y=Math.max(y,z=="topo"||lado?tp:M);
  const px=v=>al=="center"?W/2-v/2:x0,cx=[],folga=[];let yy=y;const poe=(q,t,s,ld,g0)=>{yy+=g0;for(const r of q){const v=Math.min(w,mede(r,t,s).w);cx.push(ver(px(v)-S*.01,yy,v+S*.02,s*ld));folga.push(ver(px(v),yy,Math.min(v+S*.045,W-px(v)),s*ld));yy+=s*ld}};
  poe(T.r,f,T.s,lh,0);yy=y+T.s*L[f].a+(T.r.length-1)*T.s*lh+T.s*.1;a&&poe(a.r,g,a.s,la,T.s*.06+s1);(!bh||solta)&&folga.push(ver(px(w*.6),yy,w*.6,S*.022));c&&!bh&&poe(c.r,fc,c.s,1.15,s2);
  const p1=atras?atras(px(cw*.6),y,cw*.6,Math.max(1,alto)):cx[0],tt=tinta(ar,p1.cor),outra=tt=="#ffffff"?"#101014":"#ffffff",nota=(t,ag=0)=>{const v=cx.map(q=>q.ruim(t)+Math.max(0,q.sobe-.2)*ag);return Math.max(...v)*.6+v.reduce((a,b)=>a+b,0)/v.length*.4},t=!atras&&nota(outra)+(outra=="#ffffff"?.06:K(p1.cor,"#ffffff")>=2.5?9:.06)<nota(tt)?outra:tt;
  return{T,a,c,bh,s1,la,alto,y,t,p1,ruim:nota(t,.9),pior:Math.max(...(c&&!bh?cx.slice(0,-c.r.length):cx).map(q=>q.ruim(t))),fimR:cx.at(-1).ruim(t),todas:cx.flatMap(q=>q.cores),fim:cx.at(-1).cores,fimS:cx.at(-1).sobe,k,q0,solta:!!(solta&&bh),foge:Math.max(...cx.map(q=>q.foge),...folga.map(q=>q.foge))+(bh&&!solta?(bt=>bt.sobe*.8+bt.foge*.5)(ver(px(Math.min(w,c.s*c.r[0].length*.75+c.s*3)),y+alto-T.s*.1-bh,Math.min(w,c.s*c.r[0].length*.75+c.s*3),bh)):0)}};
 // além do lugar pedido, prova o alto da peça e o botão solto no pé: vale o que deixar a letra na parte mais calma, sem cobrir o assunto
 const alt=[pl0],podeSolta=x.cta&&!x.pg?.length&&!A.rec&&H>W*1.1&&!gi;
 if(!A.rec&&!larga&&lado)alt.push({...pl0,alto0:1,p:.03},{z:"topo",lado:!1,al:"left",cw:W-2*M,x0:M,p:.05});
 if(!A.rec&&!larga&&ltop&&!lado){z=="base"&&alt.push({...pl0,z:"topo",p:.3});al=="center"&&alt.push({...pl0,z:"topo",al:"left",p:z=="base"?.32:.06})}
 if(podeSolta)for(const q of alt.filter(q=>q.z=="topo"||q.alto0))alt.push({...q,solta:1,p:q.p+.05});
 let e=null;for(const q of alt)for(const cl of q.lado||q.al=="center"?[1]:[1,.9,.82,.68])for(const k of[1,.9,.8,.74,.7]){const n=tenta(k,cl,q);n.v=n.ruim*1.4+Math.min(1.2,n.foge*2.6)+(1-k)*.5+(1-cl)*.3+q.p;if(n.T.r.length<=(q.lado?6:4)&&(!e||n.v<e.v))e=n}
 e||(e=tenta(.7,1));({z,lado,al,cw,x0}=e.q0);X=al=="center"?W/2:x0;
 const{T,a,c,bh,s1,la,alto,t,solta}=e;let y=e.y;
 // véu só onde a letra ainda não lê: letra clara escurece multiplicando a cor da própria cena, sem lavar a arte; letra escura clareia
 const claro=K(t,"#000000")>K(t,"#ffffff");let vc="#000000",ve=A.rec&&z=="base"?.35:0;
 if(e.pior>(claro?.06:.16))ve=lim(.5+e.pior*.6,ve,claro?1:.86);
 const sob=(v,a)=>claro?"#"+[1,3,5].map(i=>{const p=parseInt(v.slice(i,i+2),16);return Math.round(p*(1-a+a*parseInt(vc.slice(i,i+2),16)/255)).toString(16).padStart(2,"0")}).join(""):mix(v,vc,a);
 if(ve){const bom=e.todas.filter(v=>K(t,v)>=6),area=le(o,lado?x0:0,Math.max(0,y-S*.05),lado?cw:W,Math.min(H-y,alto+S*.1)),v=vc=claro?funda(daMarca(area,m.cor),.66):bom.length?bom.sort((p,q)=>K(t,q)-K(t,p))[bom.length>>1]:mix(e.p1.cor,"#ffffff",.7),q=alto*(z=="topo"?.35:.5)+S*.04;if(claro)ve=[.4,.52,.64,.76,.88].find(a=>e.todas.filter(p=>K(t,sob(p,a*.9))<4.4).length<e.todas.length*.05&&[ar.ac,m.ac,m.cor,...(m.cores||[])].some(v=>hex.test(v)&&K(v,vc)>1.6&&e.todas.filter(p=>K(v,sob(p,a*.9))<3).length<e.todas.length*.08))||.88;const k={z:.24,...claro&&{blend:"multiply"}},gr=[[0,v,ve],[.62,v,ve*.92],[.82,v,ve*.45],[1,v,0]];
  z=="base"?o.grad("Véu de leitura",gr,{y0:H,y1:Math.max(0,y-q),...k}):z=="topo"?o.grad("Véu de leitura",gr,{y0:0,y1:Math.min(H,y+alto+q),...k}):o.grad("Véu de leitura",gr,{x0:z=="esquerda"?0:W,x1:z=="esquerda"?x0+cw+S*.12:x0-S*.12,y0:0,y1:0,...k})}
 const fundo=(ve?e.todas.map(v=>sob(v,ve*.9)):e.todas).filter((v,i)=>i%5==0),ac=[ar.ac,m.ac,m.cor,...(m.cores||[])].find(v=>hex.test(v)&&fundo.filter(q=>K(v,q)<2.5).length<fundo.length*.08)||t,some=c&&!bh&&!ve&&(e.fimS>.16||e.fimR>.06),acC=some?t:(ve?e.fim.map(v=>sob(v,ve*.6)):e.fim).filter(q=>K(ac,q)<3).length<e.fim.length*.08?ac:t,rl=x.realce||/\d+\s+\S+/.exec(x.capa)?.[0]||"";
 // sombra leve atrás do logo: nasce no canto e some em degradê; só quando o fundo ali atrapalha
 if(lg){const meio=al=="center"&&!lado,lw=LH*m._logo,lx0=meio?W/2-lw/2:lado?x0:M,y0=ltop?M:H-M-LH,z0=ver(lx0,y0,lw,LH),ar0=le(o,lx0,y0,lw,LH);
  if(K(ar0.cor,"#ffffff")>=2.5&&(z0.sobe>.12||z0.ruim("#ffffff")>0||z0.cores.some(v=>K("#ffffff",v)<7))){const cs=funda(daMarca(ar0,m.cor),.3),gr=[[0,cs,.74],[.4,cs,.58],[.72,cs,.2],[1,cs,0]],k={z:.25,blend:"multiply"};
   meio||W>H*1.35?o.grad("Sombra do logo",gr,{y0:ltop?0:H,y1:ltop?(M+LH)*1.9:H-(M+LH)*1.9,...k}):o.grad("Sombra do logo",gr,{r:Math.hypot(lx0<W/2?lx0+lw:W-lx0,M+LH)*1.4,cx:lx0<W/2?0:W,cy:ltop?0:H,...k})}}
 // logo
 const lx=al=="center"&&!lado?W/2:lado?x0:M,ly=ltop?M+LH/2:H-M-LH/2,ls=Math.max(S*.03,W*.0135),pl=le(o,al=="center"&&!lado?W*.3:lx,ly-LH/2,W*.36,LH);
 o.t("Marca",marca,g,ls,lx,ly+ls*.36,tinta({},pl.cor),{al:al=="center"&&!lado?"center":"left",z:.4,lw:larga?.2:.36});
 // sombra suave só atrás da chamada, quando ela passa sobre folhas ou textura
 if(some){const cl2=K(t,"#000000")>K(t,"#ffffff"),q=e.todas.filter(v=>K(t,v)>=5).sort((p,q)=>K(t,q)-K(t,p)),cv2=q[q.length>>1]||(cl2?"#101014":"#ffffff"),lc=Math.max(...c.r.map(v=>mede(v,fc,c.s).w)),px=al=="center"?W/2:x0+lc/2;o.grad("Sombra da chamada",[[0,cv2,.8],[.45,cv2,.6],[1,cv2,0]],{r:lc*.8,cx:px,cy:y+alto-T.s*.1-c.r.length*c.s*.575,z:.24})}
 // texto
 y+=T.s*L[f].a;mista(o,"Título",T.r,fortes(T.r,rl?[rl]:x.capa.split(/\s+/).length<5?[x.capa]:[Tt(x.capa)]),fl,f,T.s,X,y,lh,al,t,rl?ac:t,.3);y+=(T.r.length-1)*T.s*lh;
 if(a){y+=T.s*.16+s1;const fw=Math.min(cw*.5,Math.max(...T.r.map(r=>mede(r,f,T.s).w))*.55);o.forma("Fio",ac,reto(al=="center"?W/2-fw/2:x0,y-s1*.5,fw,Math.max(2,S*.0035),2),{z:.3});mista(o,"Apoio",a.r,fortes(a.r,ar.ng?.length?ar.ng:chaves(x.apoio)),g,gb,a.s,X,y+a.s*.8,la,al,t,t,.3);y+=a.r.length*a.s*la}
 if(bh&&solta){const bw=mede(c.r[0],fc,c.s,.07).w+c.s*3.2,by=base0-bh,op=(al=="center"?[W/2-bw/2]:[x0,W/2-bw/2,W-M-bw]).map((bx,i)=>{const r=ver(bx,by,bw,bh);return{bx,r,v:r.sobe+i*.02}}).sort((p,q)=>p.v-q.v)[0],bom=v=>hex.test(v||"")&&op.r.cores.filter(q=>K(v,q)<1.9).length<op.r.cores.length*.15,cor=[ar.ac,m.ac,m.cor,...(m.cores||[])].find(bom)||(bom("#ffffff")?"#ffffff":"#101014");
  o.forma("Botão",cor,reto(op.bx,by,bw,bh,bh/2),{z:.36});o.t("Chamada",c.r,fc,c.s,op.bx+bw/2+c.s*.035,by+bh/2+c.s*.35,K(cor,"#ffffff")>=3?"#ffffff":"#101014",{ld:1.15,al:"center",z:.38,e:.07})}
 else if(bh){y+=s2;const bw=mede(c.r[0],fc,c.s,.07).w+c.s*3.2,bx=al=="center"?W/2-bw/2:x0,cor=K(ac,"#ffffff")<1.15&&t!="#ffffff"?t:ac;o.forma("Botão",cor,reto(bx,y,bw,bh,bh/2),{z:.36});o.t("Chamada",c.r,fc,c.s,bx+bw/2+c.s*.035,y+bh/2+c.s*.35,K(cor,"#ffffff")>=3?"#ffffff":"#101014",{ld:1.15,al:"center",z:.38,e:.07})}
 else if(c){y+=s2;o.t("Chamada",c.r,fc,c.s,X,y+c.s*.75,acC,{ld:1.15,al,z:.36})}
 o.dir="cheia";return o}
// telas de dentro do carrossel: a mesma arte, de perto e desfocada, com a cor da marca por cima
export function pagina({W,H,marca,m,o:p,i,n,A,ult,cta}){
 const o=palco(W,H,{}),[f,,fl,g,gb]=letra(m),M=W*.085,im=A.foto,B=cv(W/6,H/6),q=B.getContext("2d");
 q.filter="blur(16px)";const e=2.1+i%3*.25,s=Math.max(B.width/im.width,B.height/im.height)*e;q.drawImage(im,-(im.width*s-B.width)*((i*.37+.2)%1),-(im.height*s-B.height)*((i*.53+.1)%1),im.width*s,im.height*s);
 o.nome=`${i+2} ${ult?"Chamada":p.t.slice(0,22)}`;o.img("Fundo da arte",B,0,0,W,H,{z:.1});
 const b=le(o,0,0,W,H),esc=K(b.cor,"#ffffff")>=2.4,v=mix(b.cor,esc?"#000000":"#ffffff",esc?.42:.6);o.grad("Véu",[[0,v,.8],[1,v,.62]],{y0:0,y1:H,z:.1});
 const fim=le(o,0,0,W,H).cor,t=tinta({},fim),ac=[m.ac,m.cor,...(m.cores||[])].find(c=>hex.test(c)&&K(c,fim)>=3)||t,up=m._cx=="alta"&&!L[f].up?a=>a.toUpperCase():a=>a,lh=L[f].up?1.05:1.14;
 o.t("Marca",marca,g,28,M,112,t,{z:.4,lw:.28});o.t("Página",`${i+2}/${n}`,g,30,W-M,112,t,{al:"right",z:.05});
 const T=linhas(up(ult?cta||"Fale com a gente":p.t),f,ult?120:92,52,W-2*M,H*.42,lh),x=!ult&&p.x?.trim()?linhas(p.x,g,42,32,W-2*M-20,H*.3,1.42):null,alto=T.r.length*T.s*lh+(x?48+x.r.length*x.s*1.42:0);
 let y=Math.max(210,(H-alto)/2+40)+T.s*L[f].a;mista(o,"Título",T.r,fortes(T.r,ult?[T.r.join(" ")]:p.r?[p.r]:[Tt(p.t)]),fl,f,T.s,M,y,lh,"left",t,p.r&&!ult?ac:t,.3);y+=(T.r.length-1)*T.s*lh;
 x&&mista(o,"Apoio",x.r,fortes(x.r,chaves(p.x)),g,gb,x.s,M,y+48+x.s,1.42,"left",t,t,.3);o.dir="cheia";return o}
