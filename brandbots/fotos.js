// Montagens com a foto inteira: a mesma cena entra em lugares diferentes da peça, com as formas da marca em volta e o texto na parte livre.
import{contraste as K,TIPO as L}from"./arte.js?v=105";
import{palco,mede,linhas}from"./cena.js?v=105";
import{lista,letra,mista,fortes,chaves}from"./composta.js?v=105";
import{papeis,rgb,sombreia,novo,a2,lim,gira}from"./planos.js?v=105";
export const COM_FOTO=["janela","onda","ceu"];
const bola=(q,x,y,rx,ry,c,o)=>{q.save();q.translate(x,y);q.scale(1,ry/rx);const s=q.createRadialGradient(0,0,0,0,0,rx);s.addColorStop(0,a2(c,o));s.addColorStop(.5,a2(c,o*.45));s.addColorStop(1,a2(c,0));q.fillStyle=s;q.fillRect(-rx,-rx,rx*2,rx*2);q.restore()};
// separa o título no termo-chave e no que vem antes e depois
const parte=x=>{const pal=x.capa.trim().split(/\s+/),lp=v=>v.toLowerCase().normalize("NFD").replace(/[^a-z0-9%$€]/g,""),alvo=(x.realce||"").split(/\s+/).map(lp).filter(Boolean);let i0=-1,n=alvo.length;if(n&&n<5)for(let i=0;i+n<=pal.length;i++)if(alvo.every((v,k)=>lp(pal[i+k])==v)){i0=i;break}
 if(i0<0){i0=pal.map((v,i)=>[lp(v).length+(/\d/.test(v)?6:0),i]).sort((a,b)=>b[0]-a[0])[0][1];n=1}
 while(n<3&&i0>0&&/^(n[oa]s?|d[eoa]s?|em|a|o|as|os|um|uma|seus?|suas?|sem|com|por|à|ao)$/i.test(pal[i0-1]))i0--,n++;
 return[pal.slice(0,i0).join(" "),pal.slice(i0,i0+n).join(" "),pal.slice(i0+n).join(" ")]};
export function compoe({W,H,marca,m,x,A,ar}){
 const o=palco(W,H,{}),jeito=H<W*1.15?"onda":ar.mont, // no quadrado só a onda deixa a cena inteira
 {p,a}=papeis(m,ar),S=Math.min(W,H),alta=H>W*1.6,M=S*.074,topo=alta?H*.115:S*.062,[f,fc,,g,gb]=letra(m),fl=L[f+" 400"]?f+" 400":g,esc=p[1]<.05;
 const pp=(l,c=1,h=0)=>rgb([l,p[1]*c,p[2]+h]),aa=(l,c=1,h=0)=>rgb([l,a[1]*c,a[2]+h]),F1=pp(esc?.34:.56,1.04,3),F2=pp(esc?.24:.44,1,-6),F3=pp(esc?.15:.31,.86,-12);
 const G=[aa(Math.min(.88,a[0]+.13),.95,18),aa(a[0],1.04),rgb([lim(a[0]-.07,.45,.7),Math.max(a[1],.17)*1.05,a[2]+gira(a[2],p[2])*.28]),rgb([lim(a[0]-.27,.3,.5),Math.max(a[1],.17),a[2]+gira(a[2],p[2])*.66])];
 const im=A.foto,lgd=m._logo&&ar.logo!="nenhum",LH=lgd?Math.min(H*.085,W*.295/m._logo):S*.03,[ant,chv,dep]=parte(x),up=L[f].up||ar.cx=="alta"||m._cx=="alta"||x.capa==x.capa.toUpperCase()?v=>v.toUpperCase():v=>v;
 // a parte calma da cena é cortada; quem importa fica
 const ay=ar.zona=="base"?.12:ar.zona=="topo"?jeito=="onda"?.94:.7:.6,ax=ar.zona=="esquerda"?.9:ar.zona=="direita"?.1:.5,enche=(q,X,Y,w,h,z=1)=>{const s=Math.max(w/im.width,h/im.height)*z,iw=im.width*s,ih=im.height*s;q.drawImage(im,X-(iw-w)*ax,Y-(ih-h)*ay,iw,ih)};
 const mg=Math.round(S*.09),forma=(nome,d,c,gr,luzes,z,sombra)=>{const im=novo(W+mg*2,H+mg*2,q=>{q.translate(mg,mg);q.fillStyle="#000";d(q);q.globalCompositeOperation="source-atop";const l=q.createLinearGradient(...gr.p);for(const[k,v]of gr.s)l.addColorStop(k,v);q.fillStyle=l;q.fillRect(-mg,-mg,W+mg*2,H+mg*2);for(const v of luzes)bola(q,...v)});
  sombra&&o.img("Sombra da "+nome.toLowerCase(),sombreia(W+mg*2,H+mg*2,sombra.cor,sombra.r,q=>{q.translate(mg,mg+sombra.dy);d(q)}),-mg,-mg,W+mg*2,H+mg*2,{z,op:sombra.op,blend:"multiply",soTela:1});o.img(nome,im,-mg,-mg,W+mg*2,H+mg*2,{z,gp:nome,d,cor:c,sombra:sombra&&{...sombra,dx:0},miolo:{gr,luz:luzes.map((v,i)=>({n:"Luz "+(i+1),img:novo(W+mg*2,H+mg*2,q=>{q.translate(mg,mg);bola(q,...v)})}))}})};
 // texto: devolve o bloco medido; y é o alto do bloco
 const bloco=(cw,b0,al="left")=>{const s1=b0*.54,it=[];let y=0;const poe=(q,t,ld,pes)=>{q&&(it.push({q,t,ld,pes,y:y+q.s*L[t].a}),y+=q.r.length*q.s*ld)};poe(ant?linhas(up(ant),fl,s1,S*.03,cw,s1*3.6,1.16):null,fl,1.14,0);poe(linhas(up(chv),f,b0,S*.046,cw,b0*2.2,1.02),f,1.03,1);if(dep){y+=S*.006;poe(linhas(up(dep),fl,s1,S*.03,cw,s1*3.6,1.16),fl,1.14,0)}return{it,h:y,al,cw}};
 let nt=0;const escreve=(b,X,Y,c,cv=c)=>{for(const q of b.it)q.q.r.forEach((r,i)=>o.t(`Título ${++nt}${q.pes?" realce":""}`,r,q.t,q.q.s,X-(q.pes&&b.al=="left"?q.q.s*.045:0),Y+q.y+i*q.q.s*q.ld,q.pes?cv:c,{z:.7,ld:q.ld,...b.al=="center"&&{al:"center"}}))};
 const itens=x.apoio?(x.apoio.split(/\s+[·•|]\s+/).map(v=>v.trim()).filter(Boolean)):[],emLista=itens.length>1&&itens.length<5,termos=ar.ng?.length?ar.ng:x.apoio?chaves(x.apoio):[];
 const seta=(X,y,s,c,i)=>{const cy=y-s*.35,h=s*.33,e=s*.11,w=s*.32;o.forma("Seta "+i,c,q=>{q.beginPath();q.moveTo(X,cy-h+e*.7);q.lineTo(X+e*.9,cy-h);q.lineTo(X+w+e*.6,cy);q.lineTo(X+e*.9,cy+h);q.lineTo(X,cy+h-e*.7);q.lineTo(X+w-e*.8,cy);q.closePath();q.fill()},{z:.7,gp:"Textos"})};
 const apoio=(X,Y,cw,c,cs,s0=S*.03)=>{if(!x.apoio)return 0;if(emLista&&!lista(x.apoio,g,s0,S*.021,cw-S*.03,H*.2)){const rx=s0*1.02;let y=Y;itens.forEach((t,i)=>{const q=linhas(t,g,s0,S*.02,cw-rx,s0*3,1.3);seta(X,y+q.s,q.s,cs,i+1);mista(o,"Apoio "+(i+1),q.r,fortes(q.r,termos),g,gb,q.s,X+rx,y+q.s,1.28,"left",c,c,.7);y+=q.r.length*q.s*1.28+q.s*.42});return y-Y}const ls=emLista&&lista(x.apoio,g,s0,S*.021,cw-S*.03,H*.2),q=ls||linhas(x.apoio,g,s0,S*.022,cw,H*.14,1.38),ld=ls?1.58:1.4,rx=ls?q.s*1.02:0;ls&&q.r.forEach((r,i)=>seta(X,Y+q.s+i*q.s*ld,q.s,cs,i+1));mista(o,"Apoio",q.r,fortes(q.r,termos),g,gb,q.s,X+rx,Y+q.s,ld,"left",c,c,.7);return q.r.length*q.s*ld};
 const cta=x.cta&&!x.pg?.length?x.cta.toUpperCase():"",curto=jeito=="onda"&&!alta,cs=S*(curto?.0215:.0232)*(alta?1.1:1),bh=cs*3.1,bw=cta?mede(cta,fc,cs,.075).w+cs*(curto?2.9:3.5):0,botao=(X,Y,c,ct)=>{if(!cta)return;o.forma("Botão",c,q=>{q.beginPath();q.roundRect(X,Y,bw,bh,bh/2);q.fill()},{z:.72,gp:"Chamada",liga:"botao"});o.t("Chamada",cta,fc,cs,X+bw/2+cs*.037,Y+bh/2+cs*.35,ct,{al:"center",z:.74,e:.075,ld:1.15,gp:"Chamada",liga:"botao"})};
 const nome=(c,X=M)=>{const s=Math.max(S*.03,W*.0135);o.t("Marca",marca,g,s,X,topo+LH/2+s*.36,c,{al:"left",z:.72,lw:.295})},yB=H-(alta?H*.1:S*.043)-bh,roxo=pp(.42,1,-4),ctB=[roxo,F3].find(v=>K(v,"#ffffff")>=5)||"#1c1c1c",viv=[G[0],aa(.82,.9,14)].find(v=>K(v,F2)>=3)||"#ffffff";
 const chao=c=>novo(W,H,q=>{const l=q.createLinearGradient(W*.3,0,W*.7,H);l.addColorStop(0,F2);l.addColorStop(.6,F3);l.addColorStop(1,pp(esc?.2:.36,.9,-10));q.fillStyle=l;q.fillRect(0,0,W,H);bola(q,W*.08,H*.02,W*.8,W*.8,F1,1);bola(q,W,H,W*.72,W*.72,F1,.75)});
 const base=()=>{o.forma("Fundo",F2,q=>{q.beginPath();q.roundRect(0,0,W,H,0);q.fill()})};
 if(jeito=="janela"){
  // a foto mora dentro da forma da marca, com outra forma acesa por trás
  base();o.img("Fundo com luz",chao(),0,0,W,H,{z:0});const b=bloco(W-2*M,S*.088),yt=topo+LH+S*.045,ya=yt+b.h+S*.022,qh=alta?.34:.3;
  const y0=ya+(emLista?0:S*.05)+S*.045,y1=yB-S*.04,h=y1-y0,seixo=(dx,dy,k)=>q=>{const X=v=>W*.5+(v-.5)*W*k+dx,Y=v=>y0+h*.5+(v-.5)*h*k+dy;q.beginPath();q.moveTo(X(-.06),Y(.5));q.bezierCurveTo(X(-.08),Y(.12),X(.2),Y(.2),X(.42),Y(.1));q.bezierCurveTo(X(.62),Y(.01),X(.78),Y(-.04),X(.95),Y(.05));q.bezierCurveTo(X(1.12),Y(.14),X(1.1),Y(.5),X(1.04),Y(.72));q.bezierCurveTo(X(.97),Y(.98),X(.74),Y(.93),X(.52),Y(.97));q.bezierCurveTo(X(.3),Y(1.01),X(-.03),Y(1.02),X(-.06),Y(.5));q.closePath();q.fill()};
  forma("Forma da marca",seixo(W*.02,-S*.035,1.05),G[1],{p:[W,y0,0,y1],s:[[0,G[0]],[.35,G[1]],[.68,G[2]],[1,G[3]]]},[[W*.82,y0+h*.02,W*.3,W*.14,rgb([.93,a[1]*.7,a[2]+26]),.75]],.1,{cor:pp(.17,.9,-14),op:.7,r:S*.021,dy:S*.02});
  const foto=novo(W,H,q=>{seixo(0,0,1)(q);q.globalCompositeOperation="source-in";enche(q,-W*.02,y0-h*.04,W*1.04,h*1.08)});o.img("Sombra da foto",sombreia(W+mg*2,H+mg*2,pp(.2,.8,-12),S*.016,q=>{q.translate(mg,mg+S*.01);seixo(0,0,1)(q)}),-mg,-mg,W+mg*2,H+mg*2,{z:.18,op:.55,blend:"multiply",soTela:1});o.img("Foto na forma",foto,0,0,W,H,{z:.2,heroi:1,aberta:novo(W,H,q=>enche(q,-W*.02,y0-h*.04,W*1.04,h*1.08)),masc:novo(W,H,q=>{q.fillStyle="#000";seixo(0,0,1)(q)})});
  nome("#ffffff");escreve(b,M,yt,"#ffffff");
  botao(M,yB,"#ffffff",ctB);if(x.apoio){const X=M+bw+S*.04,cw=W-M-X,t=itens.join(", ").toLowerCase().replace(/^./,v=>v.toUpperCase()),q=linhas(emLista?t:x.apoio,g,S*.0245,S*.02,cw,bh*1.25,1.36);mista(o,"Apoio",q.r,fortes(q.r,termos),g,gb,q.s,X,yB+bh/2-(q.r.length-1)*q.s*.68+q.s*.35,1.36,"left","#ffffff","#ffffff",.7)}
 }else if(jeito=="onda"){
  // botão e lista começam na mesma linha; botão longo leva a coluna inteira junto
  // a foto ocupa o alto, inteira; uma onda da marca sobe do pé com o texto
  const X=Math.min(W*.555,W-M-bw),cwA=W-M-X,larg=alta?W-2*M:X-M-S*.03,b=(()=>{let k=alta?.098:.078,b=bloco(larg,S*k);while(!alta&&b.h>S*.215&&k>.062)b=bloco(larg,S*(k-=.003));return b})(),hl=x.apoio?S*.034*1.58*Math.max(emLista?itens.length:2,1):0,alt=alta?S*.1+b.h+S*.03+hl+S*.045+bh:Math.max(b.h+S*.17,H*.3),yo=H-alt-S*.02-(alta?H*.1:0);o.img("Foto de fundo",novo(W,H,q=>enche(q,0,0,W,yo+S*.2)),0,0,W,H,{z:.05,heroi:1});
  lgd||o.grad("Véu do alto",[[0,F3,.55],[.5,F3,.2],[1,F3,0]],{y0:0,y1:topo+LH+S*.12,z:.1});
  const onda=(d,k)=>q=>{const Y=v=>yo+d+v*S;q.beginPath();q.moveTo(-20,Y(.02+k));q.bezierCurveTo(W*.18,Y(-.075+k),W*.34,Y(-.05),W*.52,Y(.0));q.bezierCurveTo(W*.7,Y(.05),W*.84,Y(.05-k),W+20,Y(-.09-k));q.lineTo(W+20,H+20);q.lineTo(-20,H+20);q.closePath();q.fill()};
  const sm={cor:pp(.17,.9,-14),op:.6,r:S*.016,dy:-S*.004};forma("Onda de trás",onda(-S*.036,.03),G[1],{p:[0,yo,W,yo],s:[[0,G[3]],[.45,G[2]],[.78,G[1]],[1,G[0]]]},[[W*.93,yo-S*.06,W*.22,W*.1,rgb([.93,a[1]*.7,a[2]+26]),.7]],.14,sm);
  forma("Onda da frente",onda(0,0),F2,{p:[0,yo,W,H],s:[[0,F1],[.5,F2],[1,F3]]},[[W*.12,yo+S*.05,W*.5,W*.2,F1,.9]],.2,sm);
  nome("#ffffff");const yt=yo+S*.085;escreve(b,M,yt,"#ffffff");if(alta){const h=apoio(M,yt+b.h+S*.03,W-2*M,"#ffffff",viv,S*.034);botao(M,yt+b.h+S*.03+h+S*.045,"#ffffff",ctB)}else{const h=apoio(X,yt+S*.006,cwA,"#ffffff",viv,S*.0265);botao(X,Math.min(yt+Math.max(h+S*.03,b.h-bh),H-S*.045-bh),"#ffffff",ctB)}
 }else{
  // a foto toma a peça toda; a cor da marca entra como luz do próprio céu e o texto fica nela
  o.img("Foto de fundo",novo(W,H,q=>enche(q,0,0,W,H)),0,0,W,H,{z:.05,heroi:1});
  o.img("Luz da marca",novo(W,H,q=>{q.scale(1,H*.62/W);const l=q.createRadialGradient(0,0,0,0,0,W);l.addColorStop(0,a2(F2,1));l.addColorStop(.5,a2(F1,.92));l.addColorStop(.75,a2(F1,.45));l.addColorStop(1,a2(F1,0));q.fillStyle=l;q.fillRect(0,0,W,W)}),0,0,W,H,{z:.1,blend:"multiply"});
  o.grad("Véu da base",[[0,F3,1],[.4,F3,.93],[.66,F3,.6],[1,F3,0]],{y0:H,y1:H-H*.31,z:.12});
  let t0=.098,b=bloco(W*.62,S*t0);while(b.h>H*.17&&t0>.07)b=bloco(W*.66,S*(t0-=.004));nome("#ffffff");escreve(b,M,topo+LH+S*.055,"#ffffff");
  // vantagens lado a lado no pé, separadas por fio
  if(emLista){const n=Math.min(3,itens.length),w=(W-2*M)/n,s=S*.0262,y=yB-S*.062-s*1.3,sz=Math.min(...itens.slice(0,3).map(t=>linhas(t,g,s,S*.0235,w-S*.045,s*4,1.3).s));itens.slice(0,3).forEach((t,i)=>{const q=linhas(t,g,sz,sz,w-S*.045,s*4,1.3);i&&o.forma("Fio "+i,a2("#ffffff",1),c=>{c.beginPath();c.roundRect(M+w*i-S*.02,y-s*.95,Math.max(1.5,S*.0015),s*2.6,1);c.fill()},{z:.7,op:.45});mista(o,"Apoio "+(i+1),q.r,fortes(q.r,termos),g,gb,q.s,M+w*i+(i?S*.012:0),y+(q.r.length<2?q.s*.65:0),1.3,"left","#ffffff","#ffffff",.7)})}else if(x.apoio){const q=linhas(x.apoio,g,S*.028,S*.022,W*.7,H*.1,1.38);mista(o,"Apoio",q.r,fortes(q.r,termos),g,gb,q.s,M,yB-S*.04-(q.r.length-1)*q.s*1.38,1.38,"left","#ffffff","#ffffff",.7)}
  botao(M,yB,"#ffffff",ctB);
 }
 o.dir="cheia";o.mont=jeito;return o}
