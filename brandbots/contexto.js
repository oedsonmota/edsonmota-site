// Memória da marca em texto puro, sem nada de tela: serve para o site e para o servidor.
const corta=(t,n)=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n).replace(/\s+\S*$/,"")+"…":t};
const limpa=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>Array.isArray(v)?v.length:v));
const peca=c=>limpa({pedido:corta(c.o||c.t,140),formato:c.fz?.n||c.f,ideia:corta(c.x?.conceito,170),titulo:corta(c.x?.capa,90),imagem:corta(c.x?.ar?.res||c.x?.cena,160),o_que_a_pessoa_pediu:(c.aj||[]).slice(-3).map(a=>corta(a,140))});
// o que a pessoa disse sobre as artes fica na marca com as palavras dela, na hora, sem passar por IA
export function anota(t,k,fala,e){
 const f=corta(fala,300);if(!t||!f||(t.ret||[]).some(r=>r.t==f&&r.p==(e?.id||"")))return;
 t.ret=[...t.ret||[],{k,t:f,c:corta(e?.x?.capa||e?.t,70),f:e?.f||"",p:e?.id||"",d:Date.now()}].slice(-40)}
const FOI={aj:"pediu ajuste em",rep:"reprovou",ap:"aprovou",fala:"comentou"};
export const retornos=t=>(t?.ret||[]).slice(-24).reverse().map(r=>`${new Date(r.d).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}, ${FOI[r.k]||"comentou"}${r.c?` “${r.c}”`:""}: ${r.t}`);
export const falas=t=>{const l=retornos(t);return l.length?{o_que_a_pessoa_ja_disse_sobre_as_artes:{como_ler:"São as palavras da pessoa, da mais nova para a mais antiga. Valem mais que o guia, as regras e as lições antigas; se duas se contradizem, vale a mais nova. O que ela reprovou não volta, e o que ela aprovou serve de nível.",falas:l}}:{}};
// opinião sobre a arte, e não só uma pergunta sobre o andamento
export const opina=t=>/\b(gost|amei|ador|odi|ru(im|ins)|p[ée]ssim|horr|fei[oa]|lind|bonit|melhor|pior|errad|estranh|exager|pequen|grande|sempre|nunca|jamais|evit|prefir|tir(a|e|ar)|troc|aument|diminu|us(e|ar|ando)|n[ãa]o (quero|us|coloqu|coloc|ponh|p[oõ]e|combin|ficou|faz sentido))/i.test(String(t||""));
// t = kit da marca, e = pedido atual (ou null), todos = todos os pedidos do quadro
export function memoria(t,e,marca,todos,curta){
 const d=(todos||[]).filter(c=>c!=e&&c.b==marca&&c.x?.capa&&c.gu?.t!="rep"),ap=d.filter(c=>c.w=="ok"||c.w=="arq"&&c.gu?.de=="ok"),ab=d.filter(c=>c.w!="ok"&&c.w!="arq");
 return limpa({
  como_a_marca_trabalha:corta(t.oficio,1800),
  fatos_que_a_pessoa_contou:(t.sab||[]).slice(-40).map(f=>corta(f.t,220)),
  ...(!curta&&{documentos_da_marca:corta(t.proj,7000),manual_da_marca:corta(t.manual?.texto,3500)}),
  pecas_aprovadas:ap.slice(0,curta?4:8).map(peca),
  pecas_em_andamento:ab.slice(0,curta?2:4).map(peca),
  ...(!curta&&{o_que_as_pesquisas_ja_acharam:d.flatMap(c=>[...(c.rf?.fat||[]).map(f=>f.t),c.rf?.fuga]).filter(Boolean).slice(0,8).map(f=>corta(f,180))})
 })}
// referências mais parecidas com a peça primeiro: assunto na descrição e proporção
const fora=/^(para|como|sobre|quero|preciso|post|arte|peca|marca|criar|fazer|imagem|uma?|esta?|esse|essa)$/;
const pal=t=>new Set(String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z]{4,}/g)?.filter(p=>!fora.test(p)).map(p=>p.slice(0,6))||[]);
export function parecidas(refs,texto,prop){
 const q=pal(texto);
 const todas=refs.map((r,i)=>{let n=0;for(const p of pal(r.desc))q.has(p)&&n++;return[n*2+(r.w&&r.h?-Math.min(1.5,Math.abs(Math.log(r.w/r.h/prop))*1.5):0)-i*.01,r]}).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
 // com muitas aprovadas, as últimas mostram o gosto de hoje: metade do que o time vê vem delas
 if(todas.length<11)return todas;
 const novas=new Set(refs.slice(-6)),a=todas.filter(k=>novas.has(k)),b=todas.filter(k=>!novas.has(k)),o=[];
 while(a.length||b.length)o.push(...a.splice(0,2),...b.splice(0,1));
 return o}
// pedido claro de peça vai direto; o resto é conversa
const VERBO=/^(por favor )?((oi|ola)[, ]+)?((eu )?(quero|queria|preciso( de)?|gostaria de)|faz|faca|fazer|faca|cri(a|e|em|ar)|mont(a|e|em|ar)|desenh(a|e|ar)|ger(a|e|ar)|prepar(a|e|ar))\b/;
const PECA=/\b(posts?|artes?|carrosse(l|is)|stor(y|ies)|videos?|reels?|folhetos?|flyers?|cartaz(es)?|outdoors?|banners?|cards?|capas?|anuncios?|convites?|cardapios?|identidade|logo|cartao|cartoes|pecas?|panfletos?|embalage(m|ns)|criativos?|conteudos?|publicac(ao|oes)|campanhas?|materia(l|is)|slides?|apresentac(ao|oes)|crachas?|placas?|adesivos?|rotulos?)\b/;
const nu=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export const ehPedido=t=>{const a=nu(t);if(/\?\s*$/.test(a)||/^(qual|quais|como|por ?que|quando|quem|onde|o que|sera que|voce|voces|me (explica|diz|fala|ajuda)|o que acha)/.test(a))return!1;return PECA.test(a)&&(VERBO.test(a)||PECA.exec(a).index<12)};
