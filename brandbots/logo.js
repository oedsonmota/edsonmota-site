// Logo em vetor (SVG, PDF em CMYK e PNG sem fundo) e logo animado.
import{TIPO,Traco,contraste,mix,letra,blob,zip}from"./arte.js?v=103";
import{poeSimbolo,modulo}from"./marca.js?v=103";
import{pdfVetor}from"./grafica.js?v=103";
const PI2=Math.PI*2,cv=(w,h)=>Object.assign(document.createElement("canvas"),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
let glifos=null;const pegaGlifos=()=>glifos??=fetch("contornos.json?v=103").then(r=>{if(!r.ok)throw Error("letras");return r.json()}).catch(e=>{glifos=null;throw e});
export const caixaDe=(nome,v)=>v.caixa=="alta"||TIPO[v.fonte].up?nome.toUpperCase():v.caixa=="baixa"?nome.toLowerCase():nome;
const mx=cv(4,4).getContext("2d");
// posição de cada letra igual à do desenho na tela, com o espaço e o ajuste entre pares da fonte
export const letras=(txt,f,s)=>{letra(mx,{f,w:TIPO[f].w,s,c:"#000"});const m=mx.measureText(txt),L=[...txt];let a="";const r=L.map(c=>{a+=c;return{c,x:mx.measureText(a).width-mx.measureText(c).width}});return{L:r,w:m.actualBoundingBoxRight+m.actualBoundingBoxLeft,e:m.actualBoundingBoxLeft,a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent}};
const doTraco=d=>{const t=new Traco;d(t);const c=[];for(const{n}of t.f){if(!n.length)continue;c.push(["M",n[0][2],n[0][3]]);for(let i=0;i<n.length;i++){const a=n[i],b=n[(i+1)%n.length];if(i==n.length-1&&n.length<2)break;const reta=a[4]==a[2]&&a[5]==a[3]&&b[0]==b[2]&&b[1]==b[3];c.push(reta?["L",b[2],b[3]]:["C",a[4],a[5],b[0],b[1],b[2],b[3]])}c.push(["Z"])}return c};
const doGlifo=(p,k,x,y,c)=>{let cx=0,cy=0;const X=v=>x+v*k,Y=v=>y-v*k;for(const[,o,r]of p.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)){const n=(r.match(/-?\d+/g)||[]).map(Number);if(o=="Z"){c.push(["Z"]);continue}
if(o=="H")for(const v of n)cx=v,c.push(["L",X(cx),Y(cy)]);else if(o=="V")for(const v of n)cy=v,c.push(["L",X(cx),Y(cy)]);else if(o=="Q")for(let i=0;i<n.length;i+=4){const[q,w,e,t]=n.slice(i,i+4);c.push(["C",X(cx+(q-cx)*2/3),Y(cy+(w-cy)*2/3),X(e+(q-e)*2/3),Y(t+(w-t)*2/3),X(e),Y(t)]);cx=e;cy=t}
else for(let i=0;i<n.length;i+=2)cx=n[i],cy=n[i+1],c.push([i||o=="L"?"L":"M",X(cx),Y(cy)])}};
const escrita=(G,txt,f,s,x,y,c)=>{const g=G[TIPO[f].fam||f];if(!g)throw Error("letras");for(const l of letras(txt,f,s).L){if(!l.c.trim())continue;if(!g.g[l.c])throw Error("letras");doGlifo(g.g[l.c],s/g.u,x+l.x,y,c)}};
// monta uma versão do logo como formas em vetor
function monta(G,nome,v,jeito,cor){const formas=[],p={fonte:v.fonte,forma:(n,k,d)=>/ miolo$/.test(n)?formas.at(-1).fura=doTraco(d):formas.push({cor:k,c:doTraco(d)}),t:(n,t,f,s,x,y)=>{const q=letras(t,f,s);const c=[];escrita(G,t,f,s,x-q.w/2+q.e,y,c);formas.at(-1).fura=c}};
if(jeito=="simbolo"){poeSimbolo(p,v.simbolo,0,0,400,cor,"#fff");return{formas,W:400,H:400}}
const txt=caixaDe(nome,v),s=200,m=letras(txt,v.fonte,s);
if(jeito=="horizontal"){const e=m.a*1.18,H=Math.max(e,e/2+m.a/2+m.d),W=e+72+m.w;poeSimbolo(p,v.simbolo,0,0,e,cor,"#fff");const c=[];escrita(G,txt,v.fonte,s,e+72+m.e,e/2+m.a/2,c);formas.push({cor,c});return{formas,W,H}}
const e=m.a*2.3,W=Math.max(m.w,e),H=e+56+m.a+m.d,c=[];poeSimbolo(p,v.simbolo,(W-e)/2,0,e,cor,"#fff");escrita(G,txt,v.fonte,s,(W-m.w)/2+m.e,e+56+m.a,c);formas.push({cor,c});return{formas,W,H}}
const n2=v=>+v.toFixed(2),dSvg=c=>c.map(([o,...p])=>o+p.map(n2).join(" ")).join("");
const svg=({formas,W,H},t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(W)} ${n2(H)}" role="img"><title>${t.replace(/[&<>"]/g,c=>"&#"+c.charCodeAt()+";")}</title>${formas.map((f,i)=>`${f.fura?`<clipPath id="f${i}"><path clip-rule="evenodd" d="M0 0H${n2(W)}V${n2(H)}H0Z${dSvg(f.fura)}"/></clipPath>`:""}<path fill="${f.cor}"${f.fura?` clip-path="url(#f${i})"`:""} d="${dSvg(f.c)}"/>`).join("")}</svg>`;
const png=async({formas,W,H},larg)=>{const k=larg/Math.max(W,H),c=cv(W*k,H*k),x=c.getContext("2d");x.scale(k,k);for(const f of formas){x.save();if(f.fura)x.clip(new Path2D(`M0 0H${W}V${H}H0Z${dSvg(f.fura)}`),"evenodd");x.fillStyle=f.cor;x.fill(new Path2D(dSvg(f.c)));x.restore()}return blob(c)};
export async function pacote(nome,v,anda){const G=await pegaGlifos(),t=new TextEncoder,r=[],cor=contraste(v.cores[0].hex,"#ffffff")>1.35?v.cores[0].hex:v.cores.map(c=>c.hex).sort((a,b)=>contraste(b,"#ffffff")-contraste(a,"#ffffff"))[0],J=["horizontal","vertical","simbolo"],C={cor,preto:"#000000",branco:"#ffffff"};let n=0;
for(const j of J)for(const[q,h]of Object.entries(C)){const L=monta(G,nome,v,j,h),a=`${j}_${q}`;r.push([`SVG/${a}.svg`,new Blob([t.encode(svg(L,nome))])]);r.push([`PNG sem fundo/${a}.png`,await png(L,3000)]);const k=(j=="simbolo"?170:283)/L.W;r.push([`PDF CMYK/${a}.pdf`,await pdfVetor(L.formas.map(f=>({cor:f.cor,c:f.c.map(([o,...p])=>[o,...p.map(x=>x*k)]),fura:f.fura?.map(([o,...p])=>[o,...p.map(x=>x*k)])})),L.W*k,L.H*k,nome)]);anda?.(++n/9)}
return zip(r)}

// ---------- movimento ----------
export const DURA=4.2;
const lim=v=>Math.max(0,Math.min(1,v)),em=(t,a,b)=>lim((t-a)/(b-a)),sai=x=>1-(1-x)**4,vai=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,pula=x=>x<=0?0:x>=1?1:1+2.4*(x-1)**3+1.4*(x-1)**2,entre=(a,b,x)=>a+(b-a)*x;
const claro=(f,v)=>{const c=[...v.cores.map(k=>k.hex),"#ffffff","#0c0c0f"];return c.filter(h=>contraste(h,f)>=4).sort((a,b)=>contraste(b,f)-contraste(a,f))[0]||(contraste(f,"#ffffff")>contraste(f,"#0c0c0f")?"#ffffff":"#0c0c0f")};
// peças do símbolo, cada uma com o próprio centro, para montar em movimento
function pecas(x,s,S,t,cor,fundo,fonte){x.fillStyle=cor;const monta=(i,n,cx,cy,d,giro=-Math.PI/2)=>{const a=i/n*.5,p=pula(em(t,a,a+.62));if(p<=0)return;x.save();x.translate(cx,cy);x.rotate(giro*(1-sai(em(t,a,a+.6))));x.scale(p,p);x.translate(-cx,-cy);d();x.restore()};
if(s.tipo=="grade"){const w=s.m[0].length,h=s.m.length,q=S/Math.max(w,h),X=(S-w*q)/2,Y=(S-h*q)/2,L=[];s.m.forEach((l,j)=>[...l].forEach((c,i)=>c!="."&&L.push([c,X+i*q,Y+j*q])));L.forEach(([c,a,b],i)=>monta(i,L.length,a+q/2,b+q/2,()=>{modulo(x,c,a,b,q);x.lineWidth=2.6;x.strokeStyle=cor;x.stroke()}))}
else if(s.tipo=="flor"){const n=s.n,d=S/2,r=d*Math.sin(Math.PI/n)/(1+Math.sin(Math.PI/n)),g=d-r;for(let i=0;i<n;i++){const a=i/n*PI2-Math.PI/2,k=pula(em(t,i/n*.5,i/n*.5+.6));if(k<=0)continue;x.beginPath();x.arc(d+Math.cos(a)*g*k,d+Math.sin(a)*g*k,r*1.04*Math.max(.01,k),0,PI2);x.fill()}x.beginPath();x.arc(d,d,Math.max(0,g-r*.62)*sai(em(t,0,.5)),0,PI2);x.fill();x.fillStyle=fundo;x.beginPath();x.arc(d,d,Math.max(4,(g-r)*.42+r*.18)*pula(em(t,.6,1.1)),0,PI2);x.fill()}
else if(s.tipo=="arcos"){const n=s.n,d=S/2,r=d/(n*1.55-.55);for(let i=0;i<n;i++){const a=(n-1-i)/n*.5,M=d-i*r*1.55,F=Math.max(0,M-r),p=vai(em(t,a,a+.7));if(p<=0)continue;x.beginPath();x.arc(d,d*1.5,M,Math.PI,Math.PI+Math.PI*p);x.arc(d,d*1.5,F,Math.PI+Math.PI*p,Math.PI,true);x.closePath();x.fill()}}
else{monta(0,1,S/2,S/2,()=>{const p={fonte,forma:(n,c,d)=>{x.fillStyle=c;d(x)},t(){}};poeSimbolo(p,s,0,0,S,cor,fundo)},0);const k=sai(em(t,.4,.95));if(k>0){const p={fonte,forma(){},t:(n,txt,f,q,X,Y,c)=>{x.save();x.beginPath();x.rect(0,0,S,Y+q*.06);x.clip();letra(x,{f,w:TIPO[f].w,s:q,c,al:"center"});x.fillText(txt,X,Y+(1-k)*q*1.1);x.restore()}};poeSimbolo(p,s,0,0,S,cor,fundo)}}}
// v: identidade criada pelo time. img: logo que a pessoa enviou, quando não há v
export function logoFilme(x,t,W,H,{nome,v,img,slogan="",fundo}){const f=fundo||v?.cores?.[0]?.hex||"#0c0c0f",antes=v?.cores?.[1]?.hex||mix(f,"#ffffff",.2),cor=claro(f,v||{cores:[]}),U=Math.min(W,H),pe=H>W;x.save();x.globalAlpha=1;x.globalCompositeOperation="source-over";x.fillStyle=antes;x.fillRect(0,0,W,H);const ab=vai(em(t,0,.6));x.fillStyle=f;x.beginPath();x.arc(W/2,H/2,Math.hypot(W,H)/2*ab,0,PI2);x.fill();
if(!v){if(img){const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=Math.min(W*.62/w,H*.34/h),p=sai(em(t,.35,1.25)),z=k*entre(1.25,1,p)*(1+.015*em(t,1.2,DURA));x.save();x.beginPath();x.rect(0,H/2-h*k*.62,W,h*k*1.24);x.clip();x.translate(W/2,H/2+(1-p)*h*k*1.1);x.scale(z,z);x.drawImage(img,-w/2,-h/2);x.restore()}x.restore();return}
const txt=caixaDe(nome,v),base=letras(txt,v.fonte,100),alvo=pe?W*.76:W*.6;let s,S,sx,sy,nx,ny;
if(pe){s=Math.min(100*alvo/base.w,H*.11);const a=base.a*s/100;S=Math.min(W*.42,a*3.2);const tot=S+U*.075+a;sx=(W-S)/2;sy=(H-tot)/2;nx=(W-base.w*s/100)/2;ny=sy+tot}
else{s=Math.min(alvo/((base.a*1.18+36+base.w)/100),H*.3);const a=base.a*s/100;S=a*1.18;const tot=S+.36*s+base.w*s/100;sx=(W-tot)/2;sy=(H-S)/2;nx=sx+S+.36*s;ny=H/2+a/2}
const G=U*.42,j=vai(em(t,1.15,1.8)),z=1+.018*em(t,1.8,DURA);x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2);const q=entre(G,S,j);x.save();x.translate(entre((W-G)/2,sx,j),entre((H-G)/2,sy,j));x.scale(q/400,q/400);pecas(x,v.simbolo,400,t-.3,cor,f,v.fonte);x.restore();
const L=letras(txt,v.fonte,s);x.save();x.beginPath();x.rect(0,ny-L.a*1.12,W,(L.a+L.d)*1.12+L.a*.1);x.clip();letra(x,{f:v.fonte,w:TIPO[v.fonte].w,s,c:cor});L.L.forEach((l,i)=>{const p=sai(em(t,1.4+i*.035,2+i*.035));p>0&&x.fillText(l.c,nx+L.e+l.x,ny+(1-p)*(L.a+L.d)*1.3)});x.restore();
if(slogan){const p=sai(em(t,2.2,2.9)),k=U*.042;letra(x,{f:"Inter 600",w:600,s:k,c:cor,al:"center"});const w=x.measureText(slogan).width;if(w>W*.84)x.font=x.font.replace(/[\d.]+px/,k*W*.84/w+"px");x.globalAlpha=p*.85;x.fillText(slogan,W/2,(pe?ny+U*.05:Math.max(sy+S,ny+L.d))+U*.075+(1-p)*U*.02)}x.restore()}
