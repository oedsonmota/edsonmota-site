// Arquivos de gráfica: PDF em CMYK (FOGRA39, 300% de tinta no máximo), com sangria de 3 mm e marcas de corte.
// A arte é desenhada em faixas, então o tamanho não depende do limite de canvas do navegador.
import{camada,Traco,medida}from"./arte.js?v=105";
let lut=null,icc=null,indo=null;
const N=33;
export const carrega=()=>indo??=Promise.all(["cmyk.bin?v=105","fogra39.icc?v=105"].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error("cmyk");return r.arrayBuffer()}))).then(([a,b])=>{lut=new Uint8Array(a);icc=new Uint8Array(b)}).catch(e=>{indo=null;throw e});
// interpolação tetraédrica na tabela de 33 x 33 x 33
const conv=(r,g,b,o,i)=>{const e=(N-1)/255,R=r*e,G=g*e,B=b*e,r0=Math.min(N-2,R|0),g0=Math.min(N-2,G|0),b0=Math.min(N-2,B|0),fr=R-r0,fg=G-g0,fb=B-b0,p=((r0*N+g0)*N+b0)*4,dr=N*N*4,dg=N*4,db=4;let a1,a2,f1,f2,f3;
if(fr>=fg)if(fg>=fb)a1=dr,a2=dr+dg,f1=fr,f2=fg,f3=fb;else if(fr>=fb)a1=dr,a2=dr+db,f1=fr,f2=fb,f3=fg;else a1=db,a2=db+dr,f1=fb,f2=fr,f3=fg;
else if(fr>=fb)a1=dg,a2=dg+dr,f1=fg,f2=fr,f3=fb;else if(fg>=fb)a1=dg,a2=dg+db,f1=fg,f2=fb,f3=fr;else a1=db,a2=db+dg,f1=fb,f2=fg,f3=fr;
const q=p+dr+dg+db;for(let c=0;c<4;c++)o[i+c]=lut[p+c]*(1-f1)+lut[p+a1+c]*(f1-f2)+lut[p+a2+c]*(f2-f3)+lut[q+c]*f3+.5};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),neutra=([r,g,b])=>Math.max(r,g,b)<48&&Math.max(r,g,b)-Math.min(r,g,b)<14;
// valores em porcentagem. Preto neutro sai só na tinta preta.
export const cmyk=h=>{if(!lut)return null;const c=rgb(h);if(neutra(c))return[0,0,0,100];const o=[0,0,0,0];conv(...c,o,0);return o.map(v=>Math.round(v/2.55))};
export const escreveCmyk=h=>{const c=cmyk(h);return c?c.map((v,i)=>"CMYK"[i]+v).join(" "):""};
const tinta=h=>cmyk(h).map(v=>(v/100).toFixed(3)).join(" ");

const enc=new TextEncoder,lat=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255);
export class Pdf{constructor(){this.p=[];this.n=0;this.s=[];this.poe("%PDF-1.4\n");this.poe(new Uint8Array([37,226,227,207,211,10]))}
poe(x){const b=typeof x=="string"?lat(x):x;this.p.push(b);this.n+=b.byteLength}
obj(i,t){this.s[i]=this.n;this.poe(`${i} 0 obj\n${t}\nendobj\n`)}
fluxo(i,d,b){const t=b.reduce((a,x)=>a+x.byteLength,0);this.s[i]=this.n;this.poe(`${i} 0 obj\n<<${d}/Length ${t}>>\nstream\n`);b.forEach(x=>this.poe(x));this.poe("\nendstream\nendobj\n")}
fim(raiz,info){const x=this.n,q=this.s.length,id=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>v.toString(16).padStart(2,"0")).join("");this.poe(`xref\n0 ${q}\n0000000000 65535 f \n${Array.from({length:q-1},(_,i)=>String(this.s[i+1]).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<</Size ${q}/Root ${raiz} 0 R/Info ${info} 0 R/ID[<${id}><${id}>]>>\nstartxref\n${x}\n%%EOF\n`);return new Blob(this.p,{type:"application/pdf"})}}
const texto=s=>"<FEFF"+[...s].flatMap(c=>c.length>1?[c.charCodeAt(0),c.charCodeAt(1)]:[c.charCodeAt(0)]).map(v=>v.toString(16).padStart(4,"0")).join("")+">";
const agora=()=>{const d=new Date,z=v=>String(v).padStart(2,"0");return`(D:${d.getUTCFullYear()}${z(d.getUTCMonth()+1)}${z(d.getUTCDate())}${z(d.getUTCHours())}${z(d.getUTCMinutes())}${z(d.getUTCSeconds())}Z)`};
const info=t=>`<</Title ${texto(t)}/Creator(BrandBots)/Producer(BrandBots)/CreationDate ${agora()}/ModDate ${agora()}/Trapped/False/GTS_PDFXVersion(PDF/X-1a:2003)>>`;
const intencao=i=>`/OutputIntents[<</Type/OutputIntent/S/GTS_PDFX/OutputConditionIdentifier(FOGRA39)/OutputCondition(Offset em papel couche, ISO 12647-2)/RegistryName(http://www.color.org)/Info(FOGRA39 coated)/DestOutputProfile ${i} 0 R>>]`;
const aperta=async gera=>{const c=new CompressionStream("deflate"),w=c.writable.getWriter(),sai=(async()=>{const r=c.readable.getReader(),b=[];for(;;){const{done,value}=await r.read();if(done)return b;b.push(value)}})();await gera(x=>w.write(x));await w.close();return sai};

const caixa=k=>{if(k.t){const m=medida(k.t);return m}if(k.img)return k.rot?[-1e6,-1e6,1e6,1e6]:[k.x,k.y,k.x+k.w,k.y+k.h];if(k.rot)return[-1e6,-1e6,1e6,1e6];const t=new Traco;k.d(t);const[x,y,w,h]=t.caixa();return[x,y,x+w,y+h]};
const toca=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];

// g: palco com as camadas; mm: tamanho final; dpi no arquivo. dir.escala: 10 para outdoor
export async function pdfGrafica(g,mm,{dpi=300,titulo="Arte",anda}={}){await carrega();
const pt=v=>v*72/25.4,sw=mm[0]+6,sh=mm[1]+6,W=Math.round(sw/25.4*dpi),H=Math.round(sh/25.4*dpi),l=Math.max(W/g.W,H/g.H),ox=(W-g.W*l)/2,oy=(H-g.H*l)/2,mmPx=W/sw/l;
// letra pequena e preta vai só na tinta preta, para não borrar no registro
const pretas=new Set(g.k.filter((k,i)=>k.t&&k.op!==0&&(k.op??1)==1&&!k.blend&&!k.contorno&&neutra(rgb(k.t.c))&&k.t.s/mmPx<9&&!g.k.slice(i+1).some(o=>!o.t&&!o.fx&&o.op!==0&&toca(caixa(o),caixa(k)))));
const F=512,faixa=(h)=>{const c=Object.assign(document.createElement("canvas"),{width:W,height:h});return[c,c.getContext("2d",{willReadFrequently:!0})]};
const dados=await aperta(async manda=>{let ant=new Uint8Array(W*4);for(let y=0;y<H;y+=F){const h=Math.min(F,H-y),[c,x]=faixa(h);x.fillStyle="#fff";x.fillRect(0,0,W,h);x.setTransform(l,0,0,l,ox,oy-y);g.k.forEach(k=>pretas.has(k)||camada(x,k));const d=x.getImageData(0,0,W,h).data;let m=null;if(pretas.size){const[c2,x2]=faixa(h);x2.setTransform(l,0,0,l,ox,oy-y);pretas.forEach(k=>camada(x2,k));m=x2.getImageData(0,0,W,h).data;c2.width=0}c.width=0;
const s=new Uint8Array((W*4+1)*h),lin=new Uint8Array(W*4);let ur=-1,ug,ub,uc=[0,0,0,0];
for(let j=0;j<h;j++){for(let i=0;i<W;i++){const p=(j*W+i)*4,o=i*4,r=d[p],gg=d[p+1],b=d[p+2];if(r!==ur||gg!==ug||b!==ub){conv(ur=r,ug=gg,ub=b,uc,0)}const a=m?m[p+3]:0;if(a){const f=1-a/255;lin[o]=uc[0]*f;lin[o+1]=uc[1]*f;lin[o+2]=uc[2]*f;lin[o+3]=uc[3]*f+a}else{lin[o]=uc[0];lin[o+1]=uc[1];lin[o+2]=uc[2];lin[o+3]=uc[3]}}
const q=j*(W*4+1);s[q]=2;for(let i=0;i<W*4;i++)s[q+1+i]=lin[i]-ant[i];ant.set(lin)}
await manda(s);anda?.(Math.min(1,(y+h)/H));await new Promise(r=>setTimeout(r))}});
const P=pt(sw+16),A=pt(sh+16),c=pt(8),w=pt(3),M=[],f=v=>v.toFixed(2);for(const r of[c+w,P-c-w])M.push(`${f(r)} 0 m ${f(r)} ${f(c-6)} l S ${f(r)} ${f(A)} m ${f(r)} ${f(A-c+6)} l S`);for(const r of[c+w,A-c-w])M.push(`0 ${f(r)} m ${f(c-6)} ${f(r)} l S ${f(P)} ${f(r)} m ${f(P-c+6)} ${f(r)} l S`);
const cx=(...v)=>`[${v.map(f).join(" ")}]`,D=new Pdf;D.obj(1,`<</Type/Catalog/Pages 2 0 R${intencao(6)}>>`);D.obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");
D.obj(3,`<</Type/Page/Parent 2 0 R/MediaBox${cx(0,0,P,A)}/BleedBox${cx(c,c,P-c,A-c)}/TrimBox${cx(c+w,c+w,P-c-w,A-c-w)}/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
D.fluxo(4,`/Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceCMYK/BitsPerComponent 8/Filter/FlateDecode/DecodeParms<</Predictor 15/Colors 4/BitsPerComponent 8/Columns ${W}>>`,dados);
D.fluxo(5,"",[enc.encode(`q ${f(pt(sw))} 0 0 ${f(pt(sh))} ${f(c)} ${f(c)} cm /I Do Q 0.35 w 0 0 0 1 K ${M.join(" ")}`)]);D.fluxo(6,"/N 4/Alternate/DeviceCMYK",[icc]);D.obj(7,info(titulo));return D.fim(1,7)}

// Vetor em CMYK: formas = [{cor, c:[["M",x,y]...], fura:[...]}], tamanho em pontos
export async function pdfVetor(formas,W,H,titulo="Logo"){await carrega();const n=v=>(+v.toFixed(3)).toString(),des=c=>c.map(([o,...p])=>o=="Z"?"h":p.map((v,i)=>n(i%2?H-v:v)).join(" ")+" "+{M:"m",L:"l",C:"c"}[o]).join("\n");
const t=formas.map(f=>`q\n${f.fura?`${n(0)} 0 ${n(W)} ${n(H)} re\n${des(f.fura)}\nW* n\n`:""}${tinta(f.cor)} k\n${des(f.c)}\nf\nQ`).join("\n"),D=new Pdf,b=`[0 0 ${n(W)} ${n(H)}]`;
D.obj(1,`<</Type/Catalog/Pages 2 0 R${intencao(5)}>>`);D.obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");D.obj(3,`<</Type/Page/Parent 2 0 R/MediaBox${b}/TrimBox${b}/Resources<<>>/Contents 4 0 R>>`);D.fluxo(4,"",[enc.encode(t)]);D.fluxo(5,"/N 4/Alternate/DeviceCMYK",[icc]);D.obj(6,info(titulo));return D.fim(1,6)}
