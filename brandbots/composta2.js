// Arte inteira: a imagem criada ocupa a peça toda, e o logo e o texto exatos entram por cima, em camadas editáveis.
import{TIPO as L,contraste as K,mix}from"./arte.js?v=102";
import{palco,mede,linhas,realca,cv}from"./cena.js?v=102";
const reto=(x,y,w,h,r)=>g=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const so=o=>({k:o.k.filter(k=>k.n=="Fundo criado")});
const lim=(n,a,b)=>Math.max(a,Math.min(b,n)),hex=/^#[0-9a-f]{6}$/i;
const cobre=(o,nome,im,W,H,k={})=>{const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s,f=im.foco||{x:.5,y:.5};o.img(nome,im,lim(W/2-f.x*w,W-w,0),lim(H/2-f.y*h,H-h,0),w,h,k)};
// cor média e agitação de um pedaço da arte já montada
const le=(o,x,y,w,h)=>{const c=cv(60,60),g=c.getContext("2d",{willReadFrequently:!0});g.setTransform(60/w,0,0,60/h,-x*60/w,-y*60/h);for(const k of o.k)k.img&&g.drawImage(k.img,k.x,k.y,k.w,k.h);const d=g.getImageData(0,0,60,60).data;let r=0,G=0,b=0;const l=[],px=[];for(let i=0;i<d.length;i+=4){r+=d[i];G+=d[i+1];b+=d[i+2];i%28==0&&px.push("#"+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,"0")).join(""));l.push((.3*d[i]+.59*d[i+1]+.11*d[i+2])/255)}const n=l.length,m=l.reduce((a,v)=>a+v,0)/n;return{px,cor:"#"+[r,G,b].map(v=>Math.round(v/n).toString(16).padStart(2,"0")).join(""),ag:Math.sqrt(l.reduce((a,v)=>a+(v-m)**2,0)/n)}};
// mapa da arte em quadradinhos: mostra onde a letra lê bem e onde o fundo atrapalha
const mapa=(o,W,H)=>{const w=72,h=Math.max(24,Math.min(160,Math.round(72*H/W))),c=cv(w,h),q=c.getContext("2d",{willReadFrequently:!0});q.setTransform(w/W,0,0,h/H,0,0);for(const k of o.k)k.img&&q.drawImage(k.img,k.x,k.y,k.w,k.h);const d=q.getImageData(0,0,w,h).data,h2=v=>v.toString(16).padStart(2,"0");
 return(x,y,bw,bh)=>{const l=[];for(let j=Math.max(0,Math.floor(y/H*h));j<Math.min(h,Math.ceil((y+bh)/H*h));j++)for(let i=Math.max(0,Math.floor(x/W*w));i<Math.min(w,Math.ceil((x+bw)/W*w));i++){const p=(j*w+i)*4;l.push([.3*d[p]+.59*d[p+1]+.11*d[p+2],"#"+h2(d[p])+h2(d[p+1])+h2(d[p+2])])}
  l.sort((a,b)=>a[0]-b[0]);const n=l.length||1,em=v=>l[Math.min(n-1,Math.floor(n*v))]||[0,"#000000"];return{cor:em(.5)[1],cores:l.map(a=>a[1]),ruim:t=>l.reduce((s,a)=>s+(K(t,a[1])<4.2),0)/n,sobe:(em(.9)[0]-em(.1)[0])/255}}};
const letra=m=>{const f=L[m.fonte]?m.fonte:"Montserrat";return[f,L[f+" 600"]?f+" 600":"Inter 600"]};
// tom fundo da própria cor: escurece sem lavar nem acinzentar a arte
const funda=(cor,k=.3)=>{const v=[1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)),m=(v[0]+v[1]+v[2])/3;return"#"+v.map(a=>Math.round(lim((m+(a-m)*1.35)*k,0,255)).toString(16).padStart(2,"0")).join("")};
// matiz em graus; cinza não tem matiz
const matiz=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=Math.max(r,g,b),d=x-Math.min(r,g,b);return d<26?null:60*(x==r?((g-b)/d+6)%6:x==g?(b-r)/d+2:(r-g)/d+4)};
// quando a cor principal da marca já aparece na cena, é ela que aprofunda o fundo do texto
const daMarca=(a,v)=>{const h=hex.test(v||"")?matiz(v):null;if(h==null)return a.cor;let n=0,t=0;for(const c of a.px){const q=matiz(c);if(q==null)continue;t++;const d=Math.abs(q-h);n+=Math.min(d,360-d)<34}return t&&n/a.px.length>.18?v:a.cor};
const tinta=(ar,cor)=>hex.test(ar.tx)&&K(ar.tx,cor)>=4&&(K(ar.tx,"#ffffff")<3||K(cor,"#ffffff")<2.5)?ar.tx:K(cor,"#ffffff")>=2.5?"#ffffff":"#101014";
export const ZONAS=["topo","base","esquerda","direita"];
export const zonaDe=(W,H,a)=>{const z=ZONAS.includes(a)?a:"base";return W>H*1.35&&(z=="topo"||z=="base")?"esquerda":H>W*1.6&&(z=="esquerda"||z=="direita")?"base":z};
export function compoe({W,H,marca,m,x,A,ar}){
 const o=palco(W,H,{}),[f,g]=letra(m),S=Math.min(W,H),M=S*.08,larga=W>H*1.35;
 const z=zonaDe(W,H,ar.zona);
 const lado=z=="esquerda"||z=="direita",al=lado?"left":ar.al=="left"?"left":"center",cw=lado?W*(larga?.44:.5):W-2*M,x0=z=="direita"?W-M-cw:M,X=al=="center"?W/2:x0;
 cobre(o,"Fundo criado",A.foto,W,H,{z:.2,heroi:1});
 if(A.rec){const r=A.rec,h=Math.min(H*lim(+ar.ra||.74,.3,.95),(lado?W-cw:W*1.02)*r.height/r.width),cx=W*lim(+ar.rc||(z=="esquerda"?.72:z=="direita"?.28:.5),.15,.85);o.recorte("Recorte original",r,cx,H-h/2+2,h,{sombra:{r:46,y:18,op:.4,cor:"#000000"}})}
 A.frente&&cobre(o,"Frente da arte",A.frente,W,H,{z:.6});
 // medidas
 const up=L[f].up||ar.cx!="alta"?t=>t:t=>t.toUpperCase(),lh=L[f].up?1.02:1.05,gi=ar.esc=="gigante",lg=m._logo&&ar.logo!="nenhum",ltop=ar.logo!="base",LH=lg?Math.min(H*.085,W*(larga?.2:.36)/m._logo):S*.035;
 const s2=S*.04,topoL=ltop?M+LH+S*.075:M,baseL=ltop?H-M:H-M-LH-S*.075,ver=mapa(o,W,H),atras=A.rec?mapa(so(o),W,H):null;
 // procura o maior texto que cabe na parte calma da arte; só depois pensa em véu
 const tenta=(k,cl)=>{const w=cw*cl,T=linhas(up(x.capa),f,S*(gi?.175:.118)*k,S*.046,w,H*(lado?.5:gi?.34:.28)*k,lh),a=x.apoio?linhas(x.apoio,g,S*.042,S*.031,al=="center"?w*.9:w,H*.13,1.32):null,c=x.cta&&!x.pg?.length?linhas(up(x.cta),f,S*.036,S*.028,w-S*.09,S*.09,1.15):null,bh=c?.r.length==1?c.s*2.3:0,s1=S*.05,
  alto=T.s*L[f].a+(T.r.length-1)*T.s*lh+(a?T.s*.16+s1+a.r.length*a.s*1.32:0)+(c?s2+(bh||c.r.length*c.s*1.15):0)+T.s*.1;
  let y=z=="base"?baseL-alto:z=="topo"?topoL:Math.max(topoL,Math.min((H-alto)/2+(ltop?LH/2:-LH/2),baseL-alto));y=Math.max(y,z=="topo"||lado?topoL:M);
  const px=v=>al=="center"?W/2-v/2:x0,cx=[];let yy=y;const poe=(q,t,s,ld,g0)=>{yy+=g0;for(const r of q){const v=Math.min(w,mede(r,t,s).w);cx.push(ver(px(v)-S*.01,yy,v+S*.02,s*ld));yy+=s*ld}};
  poe(T.r,f,T.s,lh,0);yy=y+T.s*L[f].a+(T.r.length-1)*T.s*lh+T.s*.1;a&&poe(a.r,g,a.s,1.32,T.s*.06+s1);c&&!bh&&poe(c.r,f,c.s,1.15,s2);
  const p1=atras?atras(px(cw*.6),y,cw*.6,Math.max(1,alto)):cx[0],tt=tinta(ar,p1.cor),outra=tt=="#ffffff"?"#101014":"#ffffff",nota=(t,ag=0)=>{const v=cx.map(q=>q.ruim(t)+Math.max(0,q.sobe-.2)*ag);return Math.max(...v)*.6+v.reduce((a,b)=>a+b,0)/v.length*.4},t=!atras&&nota(outra)+(outra=="#ffffff"?.06:K(p1.cor,"#ffffff")>=2.5?9:.06)<nota(tt)?outra:tt;
  return{T,a,c,bh,s1,alto,y,t,p1,ruim:nota(t,.9),pior:Math.max(...(c&&!bh?cx.slice(0,-c.r.length):cx).map(q=>q.ruim(t))),fimR:cx.at(-1).ruim(t),todas:cx.flatMap(q=>q.cores),fim:cx.at(-1).cores,fimS:cx.at(-1).sobe,k}};
 let e=null;for(const cl of lado||al=="center"?[1]:[1,.82,.68])for(const k of[1,.9,.8,.7]){const n=tenta(k,cl);if(n.T.r.length<=(lado?6:4)&&(!e||n.ruim+(1-k)*.5+(1-cl)*.3<e.v))e={...n,v:n.ruim+(1-k)*.5+(1-cl)*.3}}
 const{T,a,c,bh,s1,alto,t}=e||(e=tenta(.7,1));let y=e.y;
 // véu só onde a letra ainda não lê: letra clara escurece multiplicando a cor da própria cena, sem lavar a arte; letra escura clareia
 const claro=K(t,"#000000")>K(t,"#ffffff");let vc="#000000",ve=A.rec&&z=="base"?.35:0;
 if(e.pior>.06)ve=lim(.5+e.pior*.6,ve,claro?1:.86);
 const sob=(v,a)=>claro?"#"+[1,3,5].map(i=>{const p=parseInt(v.slice(i,i+2),16);return Math.round(p*(1-a+a*parseInt(vc.slice(i,i+2),16)/255)).toString(16).padStart(2,"0")}).join(""):mix(v,vc,a);
 if(ve){const bom=e.todas.filter(v=>K(t,v)>=6),area=le(o,lado?x0:0,Math.max(0,y-S*.05),lado?cw:W,Math.min(H-y,alto+S*.1)),v=vc=claro?funda(daMarca(area,m.cor),.66):bom.length?bom.sort((p,q)=>K(t,q)-K(t,p))[bom.length>>1]:mix(e.p1.cor,"#ffffff",.7),q=alto*(z=="topo"?.35:.5)+S*.04;if(claro)ve=[.4,.52,.64,.76,.88].find(a=>e.todas.filter(p=>K(t,sob(p,a*.9))<4.4).length<e.todas.length*.05)||1;const k={z:.24,...claro&&{blend:"multiply"}},gr=[[0,v,ve],[.62,v,ve*.92],[.82,v,ve*.45],[1,v,0]];
  z=="base"?o.grad("Véu de leitura",gr,{y0:H,y1:Math.max(0,y-q),...k}):z=="topo"?o.grad("Véu de leitura",gr,{y0:0,y1:Math.min(H,y+alto+q),...k}):o.grad("Véu de leitura",gr,{x0:z=="esquerda"?0:W,x1:z=="esquerda"?x0+cw+S*.12:x0-S*.12,y0:0,y1:0,...k})}
 const fundo=(ve?e.todas.map(v=>sob(v,ve*.9)):e.todas).filter((v,i)=>i%5==0),ac=[ar.ac,m.ac,m.cor,...(m.cores||[])].find(v=>hex.test(v)&&fundo.filter(q=>K(v,q)<3).length<fundo.length*.08)||t,some=c&&!bh&&!ve&&(e.fimS>.16||e.fimR>.06),acC=some?t:(ve?e.fim.map(v=>sob(v,ve*.6)):e.fim).filter(q=>K(ac,q)<3).length<e.fim.length*.08?ac:t,rl=x.realce||/\d+\s+\S+/.exec(x.capa)?.[0]||"";
 // logo
 const lx=al=="center"&&!lado?W/2:lado?x0:M,ly=ltop?M+LH/2:H-M-LH/2,ls=Math.max(S*.03,W*.0135),pl=le(o,al=="center"&&!lado?W*.3:lx,ly-LH/2,W*.36,LH);
 o.t("Marca",marca,g,ls,lx,ly+ls*.36,tinta({},pl.cor),{al:al=="center"&&!lado?"center":"left",z:.4,lw:larga?.2:.36});
 // sombra suave só atrás da chamada, quando ela passa sobre folhas ou textura
 if(some){const cl2=K(t,"#000000")>K(t,"#ffffff"),q=e.todas.filter(v=>K(t,v)>=5).sort((p,q)=>K(t,q)-K(t,p)),cv2=q[q.length>>1]||(cl2?"#101014":"#ffffff"),lc=Math.max(...c.r.map(v=>mede(v,f,c.s).w)),px=al=="center"?W/2:x0+lc/2;o.grad("Sombra da chamada",[[0,cv2,.8],[.45,cv2,.6],[1,cv2,0]],{r:lc*.8,cx:px,cy:y+alto-T.s*.1-c.r.length*c.s*.575,z:.24})}
 // texto
 y+=T.s*L[f].a;realca(o,T.r,f,T.s,X,y,lh,al,t,ac,rl,cw);y+=(T.r.length-1)*T.s*lh;
 if(a){y+=T.s*.16+s1;const fw=Math.min(cw*.5,Math.max(...T.r.map(r=>mede(r,f,T.s).w))*.55);o.forma("Fio",ac,reto(al=="center"?W/2-fw/2:x0,y-s1*.5,fw,Math.max(2,S*.0035),2),{z:.3});o.t("Apoio",a.r,g,a.s,X,y+a.s*.8,t,{ld:1.32,al,z:.3});y+=a.r.length*a.s*1.32}
 if(bh){y+=s2;const bw=mede(c.r[0],f,c.s).w+c.s*2.2,bx=al=="center"?W/2-bw/2:x0,cor=K(ac,"#ffffff")<1.15&&t!="#ffffff"?t:ac;o.forma("Botão",cor,reto(bx,y,bw,bh,bh/2),{z:.36});o.t("Chamada",c.r,f,c.s,bx+bw/2,y+bh/2+c.s*.35,K(cor,"#ffffff")>=3?"#ffffff":"#101014",{ld:1.15,al:"center",z:.38})}
 else if(c){y+=s2;o.t("Chamada",c.r,f,c.s,X,y+c.s*.75,acC,{ld:1.15,al,z:.36})}
 o.dir="cheia";return o}
// telas de dentro do carrossel: a mesma arte, de perto e desfocada, com a cor da marca por cima
export function pagina({W,H,marca,m,o:p,i,n,A,ult,cta}){
 const o=palco(W,H,{}),[f,g]=letra(m),M=W*.085,im=A.foto,B=cv(W/6,H/6),q=B.getContext("2d");
 q.filter="blur(16px)";const e=2.1+i%3*.25,s=Math.max(B.width/im.width,B.height/im.height)*e;q.drawImage(im,-(im.width*s-B.width)*((i*.37+.2)%1),-(im.height*s-B.height)*((i*.53+.1)%1),im.width*s,im.height*s);
 o.nome=`${i+2} ${ult?"Chamada":p.t.slice(0,22)}`;o.img("Fundo da arte",B,0,0,W,H,{z:.1});
 const b=le(o,0,0,W,H),esc=K(b.cor,"#ffffff")>=2.4,v=mix(b.cor,esc?"#000000":"#ffffff",esc?.42:.6);o.grad("Véu",[[0,v,.8],[1,v,.62]],{y0:0,y1:H,z:.1});
 const fim=le(o,0,0,W,H).cor,t=tinta({},fim),ac=[m.ac,m.cor,...(m.cores||[])].find(c=>hex.test(c)&&K(c,fim)>=3)||t,up=m._cx=="alta"&&!L[f].up?a=>a.toUpperCase():a=>a,lh=1.05;
 o.t("Marca",marca,g,28,M,112,t,{z:.4,lw:.28});o.t("Página",`${i+2}/${n}`,g,30,W-M,112,t,{al:"right",z:.05});
 const T=linhas(up(ult?cta||"Fale com a gente":p.t),f,ult?170:128,58,W-2*M,H*.42,lh),x=!ult&&p.x?.trim()?linhas(p.x,g,46,33,W-2*M-20,H*.3,1.38):null,alto=T.r.length*T.s*lh+(x?48+x.r.length*x.s*1.38:0);
 let y=Math.max(210,(H-alto)/2+40)+T.s*L[f].a;realca(o,T.r,f,T.s,M,y,lh,"left",t,ac,p.r||"",W-2*M);y+=(T.r.length-1)*T.s*lh;
 x&&o.t("Texto",x.r,g,x.s,M,y+48+x.s,t,{ld:1.38,z:.3});o.dir="cheia";return o}
