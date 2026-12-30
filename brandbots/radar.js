// Radar da marca: o que o agente Fatia achou em volta dela, com fonte e data. A busca roda no servidor; aqui só mostra e entrega ao time.
import{radarF}from"./nuvem.js?v=101";
const NOME={mercado:"Mercado",politica:"Lei e política",concorrente:"Concorrente",cultura:"Cultura",tendencia:"Tendência",perfil:"Perfil"};
const hoje=()=>new Date().toISOString().slice(0,10),data=d=>d.split("-").reverse().join("/"),vale=x=>x?.t&&/^https:\/\//.test(x.u||"")&&(!x.v||x.v>=hoje());
const fora=/^(para|como|sobre|quero|preciso|post|arte|peca|marca|criar|fazer|imagem|umas?|esta?|esse|essa|mais|pela|pelo|com|que|carros|storie)$/;
const pal=t=>new Set((String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z]{4,}/g)||[]).filter(p=>!fora.test(p)).map(p=>p.slice(0,6)).filter(p=>!fora.test(p)));
// Texto curto para a criação: primeiro o que fala do pedido, depois o mais novo. Vazio quando não há nada que valha.
export const radar=(marca,pedido)=>{
  const q=pal(pedido),l=(marca?.rad||[]).filter(vale).map(x=>({x,n:[...pal(x.t+" "+x.g+" "+x.i)].filter(p=>q.has(p)).length})).sort((a,b)=>b.n-a.n||(a.x.d<b.x.d?1:-1));
  const perto=l.filter(a=>a.n>0).slice(0,5),resto=l.filter(a=>!a.n&&a.x.k!="concorrente").slice(0,Math.max(0,3-perto.length));
  let s="";
  for(const{x}of[...perto,...resto]){const p=`${x.k=="concorrente"?"[já dito por concorrente, não repetir] ":""}${x.t} (${data(x.d)}, ${x.f}, ${x.u}) Por que importa: ${x.g} Gancho possível: ${x.i}\n`;if(s.length+p.length>1900)continue;s+=p}
  return s.trim()
};
// o relógio semanal do servidor ainda não foi ligado: enquanto for 0, a opção não aparece
const RELOGIO=0;
let C=null,E={},relogio=0,lido=0,aviso="",todos=new Set;
const FALHA={conta:"Ligue a sua conta de IA para o agente Fatia pesquisar.",saldo:"Sua conta de IA está sem saldo.",dia:"O limite de hoje já foi usado. Amanhã volta.",mes:"O limite do mês já foi usado.",plano:"O radar funciona nos planos pagos.",dono:"Só quem é dono do quadro atualiza o radar.",andando:"O agente Fatia já está pesquisando.",vazio:"Desta vez nada passou na conferência da fonte. O que já estava aqui continua."};
const diz=c=>FALHA[c]||"A pesquisa não terminou. O que já estava aqui continua. Tente de novo mais tarde.";
const igual=(a,b)=>JSON.stringify(a||[])==JSON.stringify(b||[]);
async function busca(){
  clearTimeout(relogio);
  try{
    const{radares}=await radarF({acao:"lista"});let mudou=0;
    E=Object.fromEntries(radares.map(x=>[x.marca,x]));
    for(const x of radares){const t=C.marcas()[x.marca],n=x.achados.slice(0,24);t&&!igual(t.rad,n)&&(t.rad=n,mudou=1)}
    mudou&&C.guarda();C.desenha();
    if(radares.some(x=>x.andando))relogio=setTimeout(busca,6e3)
  }catch{}
}
const receita=n=>{const t=C.marcas()[n];return{o_que_vende:t.ctx||"",publico:t.pub||t.dna?.publico||"",nunca_fazer:t.nunca||"",regras:t.r||[],links:t.links||[],fatos_que_a_pessoa_contou:(t.sab||[]).map(x=>x.t),ja_postado:[...(t.rep||[]).slice(-5).map(x=>"ideia recusada, não repetir: "+x.i),...C.titulos(n)],motor:C.motor(t)}};
export const cartao=(n,t,m)=>{
  const x=E[n]||{},l=(t.rad||[]).filter(vale),v=todos.has(n)?l:l.slice(0,3),quando=x.em?new Date(x.em).toLocaleDateString("pt-BR"):"";
  return`<section class="rdr" aria-label="Radar da ${m(n)}"><header><img src="a5.webp" width="72" height="72" alt=""><div><h2>Radar da ${m(n)}</h2><p>${x.andando?"O agente Fatia está pesquisando. Pode sair desta tela.":l.length?`O que está acontecendo em volta da marca${quando?", visto em "+quando:""}.`:"O agente Fatia procura notícias, leis, concorrentes e cultura ligados à marca."}</p></div><button type="button" class="b m" data-rd="vai" ${x.andando?"disabled":""}>${x.andando?"Pesquisando…":l.length?"Atualizar":"Pesquisar agora"}</button></header>${aviso||x.erro?`<p class="rda" role="status">${m(aviso||diz(x.erro))}</p>`:""}${v.length?`<ul>${v.map(a=>`<li><small>${NOME[a.k]||"Mercado"} · ${data(a.d)}</small><h3>${m(a.t)}</h3><p>${m(a.g)}</p><p class="rdi"><b>Ideia</b> ${m(a.i)}</p><div><button type="button" class="b m s" data-rd="usa" data-u="${m(a.u)}">Levar para o pedido</button><a href="${m(a.u)}" target="_blank" rel="noopener noreferrer">${m(a.f)}</a><button type="button" class="tx" data-rd="tira" data-u="${m(a.u)}">Não serve</button></div></li>`).join("")}</ul>`:""}${l.length>3?`<button type="button" class="tx" data-rd="todos">${todos.has(n)?"Mostrar menos":`Ver os ${l.length} achados`}</button>`:""}<footer>${RELOGIO?`<label><input type="checkbox" data-rd="so" ${x.sozinho?"checked":""}>Atualizar sozinho toda semana</label>`:""}<span>Cada pesquisa custa no máximo US$ 0,25 da sua conta de IA.</span></footer></section>`
};
// c: marcas(), guarda(), desenha(), pede(texto), atual(), titulos(nome), motor(marca)
export function liga(el,c){
  C=c;
  el.addEventListener("click",async e=>{
    const b=e.target.closest("[data-rd]");if(!b)return;
    const n=C.atual(),a=b.dataset.rd,t=C.marcas()[n];if(!t)return;
    if(a=="todos"){todos.has(n)?todos.delete(n):todos.add(n);return C.desenha()}
    if(a=="usa"){const x=t.rad.find(y=>y.u==b.dataset.u);return x&&C.pede(x.i)}
    aviso="";
    if(a=="tira"){const u=b.dataset.u;t.rad=t.rad.filter(y=>y.u!=u);C.guarda();C.desenha();try{await radarF({acao:"tira",marca:n,u})}catch{}return}
    const liga=a=="so"&&b.checked;
    try{b.disabled=!0;await radarF(a=="so"?{acao:"sozinho",marca:n,liga,receita:receita(n)}:{acao:"atualiza",marca:n,receita:receita(n)});E[n]={...E[n],marca:n,...(a=="so"?{sozinho:liga}:{andando:!0,erro:""})}}
    catch(x){aviso=diz(x?.code)}
    C.desenha();a=="vai"&&!aviso&&(relogio=setTimeout(busca,6e3))
  })
}
// uma leitura ao abrir a tela Marca; não gasta IA
export const abre=()=>{C&&Date.now()-lido>6e4&&(lido=Date.now(),busca())};
