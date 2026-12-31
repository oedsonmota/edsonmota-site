// Lista de formatos do pedido, com "Criar do zero". O <select id="qt"> segue por baixo como a fonte do valor.
import{IDEIAS,MM,sugere,erra,limpa,medida}from"./livre.js?v=108";
const d=i=>document.getElementById(i),m=t=>String(t??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt()+";");
const DET={post:"4:5",carrossel:"Várias telas",stories:"9:16",video:"9:16 e 16:9",folheto:"148 × 210 mm",cartaz:"297 × 420 mm",outdoor:"9 × 3 m",marca:"Logo e manual"};
const forma=(w,h)=>{const k=22/Math.max(w,h);return`<i style="width:${Math.max(5,w*k).toFixed(1)}px;height:${Math.max(5,h*k).toFixed(1)}px"></i>`};
const MAIS='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>';
export function seletor({G,lista,grava}){
let pronto=0,modo="",uso="i",u="mm",tocou=0;
const pega=v=>{const f=lista().find(f=>"l:"+f.id==v);return f?limpa(f):null},nome=v=>pega(v)?.n||[...d("qt").options].find(o=>o.value==v)?.textContent||"Post";
const opcoes=()=>{const s=d("qt"),v=s.value;s.querySelectorAll('[value^="l:"]').forEach(o=>o.remove());for(const f of lista())s.append(new Option(f.n,"l:"+f.id));s.value=v;if(s.selectedIndex<0)s.value="post"};
const cartao=(v,n,det,w,h,fora)=>`<div class="fqo"><button type="button" data-fq="${m(v)}" aria-pressed="${d("qt").value==v}"><span class="fqf">${forma(w,h)}</span><span><b>${m(n)}</b><small>${m(det)}</small></span></button>${fora?`<button type="button" class="fqx" data-fx="${m(v)}" aria-label="Tirar ${m(n)} da lista">×</button>`:""}</div>`;
const desenha=()=>{const q=d("qtl");d("qtb").setAttribute("aria-expanded",!!modo);q.hidden=!modo;if(!modo)return;
if(modo=="lista"){q.innerHTML=`<div class="fqg">${Object.keys(DET).map(k=>cartao(k,nome(k),DET[k],G[k][0],G[k][1])).join("")}${lista().map(f=>cartao("l:"+f.id,f.n,medida(f),f.w||4,f.h||5,1)).join("")}<div class="fqo"><button type="button" class="fqn" data-fnovo><span class="fqf">${MAIS}</span><span><b>Criar do zero</b><small>Qualquer peça e medida</small></span></button></div></div>`;return}
q.innerHTML=`<div class="fqz" role="group" aria-label="Criar formato do zero"><label class="fql fqt"><span>O que é a peça?</span><input id="fzn" type="text" maxlength="40" autocomplete="off" placeholder="Cartão de visita"></label>
<div class="fqi">${IDEIAS.map(i=>`<button type="button" data-fi="${m(i)}">${m(i)}</button>`).join("")}</div>
<div class="fqs" role="group" aria-label="Uso"><button type="button" data-fu="i">Para imprimir</button><button type="button" data-fu="t">Para tela</button></div>
<div class="fqm"><label class="fql"><span>Largura</span><input id="fzw" type="text" inputmode="decimal" maxlength="7" autocomplete="off"></label><em>×</em><label class="fql"><span>Altura</span><input id="fzh" type="text" inputmode="decimal" maxlength="7" autocomplete="off"></label><div class="fqs" role="group" aria-label="Unidade" id="fzu"></div></div>
<p class="fqd" id="fzd" aria-live="polite"></p>
<div class="fqa"><button type="button" class="b" data-fok>Usar este formato</button><button type="button" class="b s" data-fvolta>Voltar</button></div></div>`;pinta()};
const le=()=>({n:d("fzn").value.trim(),w:d("fzw").value,h:d("fzh").value,u});
const pinta=()=>{const n=d("fzn").value,un=uso=="i"?Object.keys(MM):["px"];if(!un.includes(u))u=un[0];
d("qtl").querySelectorAll("[data-fu]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fu==uso));d("fzu").innerHTML=un.map(k=>`<button type="button" data-fun="${k}" aria-pressed="${k==u}">${k}</button>`).join("");
const s=sugere(n,uso),k=s&&MM[s.u]?MM[s.u]/MM[u]:1;d("fzw").placeholder=s?String(+(s.w*k).toFixed(2)).replace(".",","):"";d("fzh").placeholder=s?String(+(s.h*k).toFixed(2)).replace(".",","):"";
const z=le(),e=erra(z),p=d("fzd");p.classList.toggle("er",!!e);p.textContent=e||(!z.w&&!z.h?s?"Sem medida, sai no tamanho mais comum.":"Sem medida, o time escolhe o tamanho.":uso=="i"?"O PDF sai em CMYK, com sangria de 3 mm.":"O PNG sai exatamente nesse tamanho.");return!e};
const abre=(k,foco)=>{modo=k;desenha();if(k=="novo")d("fzn").focus();else if(k)d("qtl").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});else foco&&d("qtb").focus()};
const escolhe=v=>{d("qt").value=v;d("qt").dispatchEvent(new Event("change"));abre("",1)};
const usa=()=>{const z=le();if(!z.n){d("fzn").focus();d("fzd").classList.add("er");d("fzd").textContent="Diga o que é a peça.";return}if(!pinta())return;
const s=!z.w&&!z.h&&sugere(z.n,uso);let f=limpa(s?{n:z.n,...s}:z);const L=lista(),ig=L.find(x=>x.n.toLowerCase()==f.n.toLowerCase()&&x.w==f.w&&x.h==f.h&&x.u==f.u);
if(ig)f=ig;else{f.id=Math.random().toString(36).slice(2,8);L.unshift(f);L.length>16&&(L.length=16);grava()}opcoes();escolhe("l:"+f.id);d("new").focus({preventScroll:true})};
const inicia=()=>{pronto=1;d("qtb").onclick=()=>abre(modo?"":"lista",1);const q=d("qtl");
q.onclick=e=>{const b=e.target.closest("button");if(!b)return;const t=b.dataset;
if(t.fq)escolhe(t.fq);else if("fnovo"in t){tocou=0;uso="i";u="mm";abre("novo")}else if("fvolta"in t)abre("lista");else if("fok"in t)usa();
else if(t.fx){const L=lista(),i=L.findIndex(f=>"l:"+f.id==t.fx);i>=0&&L.splice(i,1);grava();opcoes();sinc();desenha()}
else if(t.fi){d("fzn").value=t.fi;d("fzw").value=d("fzh").value="";auto();pinta()}
else if(t.fu){uso=t.fu;tocou=1;pinta()}else if(t.fun){u=t.fun;pinta();d("fzu").querySelector('[aria-pressed="true"]')?.focus()}};
q.oninput=e=>{e.target.id=="fzn"&&!tocou&&auto();pinta()};
// Enter aqui confirma o formato, sem enviar o pedido
q.onkeydown=e=>{if(e.key=="Enter"&&e.target.tagName=="INPUT"){e.preventDefault();usa()}};
d("ask").addEventListener("keydown",e=>{if(e.key=="Escape"&&modo){e.stopPropagation();abre("",1)}});
d("ask").addEventListener("submit",()=>abre(""));
document.addEventListener("click",e=>{modo=="lista"&&e.target.isConnected&&!e.target.closest("#qtl,#qtb")&&abre("")});opcoes()};
const auto=()=>{const s=sugere(d("fzn").value);if(s)uso=s.u=="px"?"t":"i"};
const sinc=()=>{if(!d("qtb"))return;pronto||inicia();const v=d("qt").value;v.slice(0,2)!="l:"&&d("qt").options.length-Object.keys(DET).length!=lista().length&&opcoes();d("qtn").textContent=nome(d("qt").value)};
return{sinc,pega}}
