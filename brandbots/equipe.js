// A equipe: quem é cada agente, com que modelo pensa, o que pode usar e o que precisa estar certo para a entrega dele valer.
// O harness (harness.js) roda o ciclo; aqui fica só o papel de cada um e a conferência do que ele entrega.
import{roda,nova}from"./harness.js?v=107";
export const EQUIPE={
 Rolando:{faz:"Entende o pedido inteiro e decide quem trabalha",usa:[],termina:"tudo o que a pessoa citou está na lista, com as palavras dela"},
 Fatia:{faz:"Responde a pergunta do time com fato e fonte",usa:["busca na internet","leitura de links"],termina:"cada fato tem um endereço que apareceu na busca"},
 Quadra:{faz:"Cria a ideia, o texto e as cenas",usa:["perguntar_fatia"],termina:"o pedido inteiro está na peça, sem número inventado nem frase proibida"},
 Astro:{faz:"Fotografa, desenha, olha e corrige a peça",usa:["fotografar","separar","desenhar","mudar","voltar","ver","consultar","pedir_texto"],termina:"viu a versão final, não há defeito medido e o Hexa achou cada item na imagem"},
 Hexa:{faz:"Confere a peça pronta com olhos de fora",usa:[],termina:"respondeu item por item"},
 Pipa:{faz:"Dá movimento à peça",usa:[],termina:"gancho e detalhes do filme escritos"},
 Ponta:{faz:"Nomeia e entrega os arquivos",usa:[],termina:"arquivos separados, sem IA"}};
// que força cada um usa. O design fica no modelo forte só na hora de desenhar; quem escreve usa o do meio; quem organiza, pesquisa e confere usa o leve.
// "leve" que o servidor ainda não conhecer vira o do meio, então nada para de funcionar
export const nivel=(quem,o,web,modo,motor)=>{const forte=o&&o!="r"&&!web;
 if(quem=="Astro")return forte&&modo!="leve"?o==2&&modo=="forte"?"alto":"complex":motor=="gpt"?"leve":"default";
 return(quem=="Quadra"||quem=="Pipa")&&forte?"default":"leve"};
// ---------- um agente que entrega texto ----------
// pensa(ids, ficha, vez) é a chamada de IA. Se a entrega não passa na conferência, volta para o mesmo agente com o motivo. Fica a melhor.
export async function trabalha({pensa,ids,ficha,usa={},ajuda={},confere=()=>[],voltas=2,recusas=1}){
 const mem=nova(),tem=Object.keys(usa);let melhor=null;
 await roda({mem,voltas:voltas+tem.length,recusas,ferramentas:usa,cabe:()=>!0,marca:()=>mem.vez,
  decide:async m=>{const h=m.hist.length,livres=Object.fromEntries(Object.entries(ajuda).filter(([k])=>!m.hist.some(x=>x.fez.startsWith(k)))),v=await pensa(ids+(h||Object.keys(livres).length?"⟦c21f0e0⟧":""),{...ficha,...Object.keys(livres).length&&{ferramentas:livres},...h&&{o_que_ja_aconteceu:m.hist.map(({fez,deu})=>({fez,deu})),...melhor&&{sua_resposta_anterior:melhor.v}}},m.vez);return{acoes:[tem.includes(v?.usa)?v:{...v,usa:"entregar"}]}},
  entrega:a=>{const{usa:_,...v}=a,f=confere(v);(!melhor||f.length<=melhor.f.length)&&(melhor={v,f});return f}});
 if(!melhor)throw{code:"torto"};return melhor.v}
// ---------- conferências ----------
const nu=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),VAZIA=/^(que|para|com|uma?|uns|umas|dos?|das?|nos?|nas?|por|sobre|como|mais|sugestao|etc|mostrar|mostrando|mensagem|arte|post|peca|formato|carrossel|stories|imagem|foto|tipo|todos?|todas?|tamanho|folha|a\d)$/;
export const raizes=t=>[...new Set((nu(t).match(/[a-z0-9]{2,}/g)||[]).filter(p=>!VAZIA.test(p)&&(p.length>2||/\d/.test(p))).map(p=>p.length>5?p.slice(0,5):p.replace(/s$/,"")))];
// quanto de um item está em um texto, de 0 a 1
export const cobre=(item,texto)=>{const a=raizes(item),b=raizes(texto);return a.length?a.filter(p=>b.includes(p)).length/a.length:1};
// Bolota: nada do que a pessoa listou pode sumir, e nada pode aparecer do nada
export const confereOrdem=(v,pedido)=>{const f=[],c=(Array.isArray(v?.cita)?v.cita:[]).filter(q=>typeof q=="string"&&q.trim()),todo=c.join(" "),p=String(pedido||"");
 if(!c.length&&raizes(p).length>3)f.push("cita veio vazia: liste o que a pessoa mandou mostrar ou dizer");
 for(const q of c)!/sugest/i.test(q)&&cobre(q,p)<.5&&f.push(`“${q.slice(0,50)}” não está no pedido: use as palavras da pessoa ou marque com (sugestão)`);
 // lista escrita com vírgulas: os itens do meio são sempre coisas pedidas
 for(const fr of p.split(/[.;:!?\n]/)){const it=fr.split(/,| e (?=[^,]*$)/).map(q=>q.trim());if(it.length<4)continue;for(const q of it.slice(1,-1))if(q&&q.split(/\s+/).length<4&&raizes(q).length&&cobre(q,todo)<.5)f.push(`faltou “${q}”, que está no pedido`)}
 return f.slice(0,6)};
// Fatia: fato sem endereço que veio da busca não entra
export const confereFatos=(v,vieram,limpa)=>{const F=(Array.isArray(v?.fatos)?v.fatos:[]).filter(q=>q?.t);if(!F.length)return[];const r=F.filter(q=>!vieram.has(limpa(String(q.url||""))));return r.length==F.length?["nenhum fato veio com um endereço que apareceu na busca: copie o endereço exato da página ou tire o fato"]:[]};
const PROIBIDO=/\b(descubra|transforme|eleve|potencialize\w*|desbloque\w+|jornada|qualidade de vida|experi[eê]ncia [uú]nica|n[aã]o [eé] s[oó]|muito mais do que|mais do que (um|uma))\b/i;
const numeros=t=>(String(t||"").match(/\d[\d.,]*/g)||[]).map(q=>q.replace(/[.,]+$/,"").replace(/[.,]/g,"")).filter(q=>q.length>1);
export const confereTexto=(t,fonte,nome="o texto")=>{const f=[],p=PROIBIDO.exec(t);p&&f.push(`${nome} usa “${p[0]}”, que é frase gasta`);/!/.test(t)&&f.push(`${nome} tem exclamação`);const n=numeros(fonte);for(const q of numeros(t))n.includes(q)||f.push(`o número ${q} em ${nome} não está em nada do que você recebeu`);return f};
// Dado: a peça inteira contra o pedido. q é a resposta crua, x é a peça já limpa
export const conferePeca=(q,x,{cita=[],fonte="",carrossel,pronto}={})=>{if(!x)return["faltou o título ou as telas: entregue a ideia completa, no formato"];if(pronto)return[];const f=[],pg=[...x.pg||[],...x.fim?[x.fim]:[]],tudo=[x.capa,x.apoio,x.cta,...pg.flatMap(p=>[p.t,p.x])].join(" . "),cenas=[...(x.cenas||[]).flatMap(c=>[c.t,c.c]),...(x.mais||[]).map(c=>c.t),...pg.map(p=>p.c)].join(" . ");
 String(q?.capa||"").length>74&&f.push(`o título tem ${q.capa.length} letras: fique em até 60`);String(q?.apoio||"").length>150&&f.push(`o apoio tem ${q.apoio.length} letras: fique em até 110`);
 x.realce&&!nu(x.capa).includes(nu(x.realce))&&f.push(`realce “${x.realce}” não está escrito no título`);
 f.push(...confereTexto(tudo,fonte,"a peça"));
 x.apoio&&raizes(x.apoio).length>2&&cobre(x.apoio,x.capa)>.65&&f.push("o apoio repete o título em vez de acrescentar");
 for(const c of cita)!/sugest/i.test(c)&&raizes(c).length&&cobre(c,tudo+" "+cenas)<.34&&f.push(`“${c}” foi pedido e não aparece em cena, rótulo nem texto`);
 if(carrossel){const t=pg.map(p=>nu(p.t));pg.length<3&&f.push("o carrossel tem poucas telas: entregue de 4 a 7");new Set(t).size<t.length&&f.push("duas telas têm o mesmo título")}
 return f.slice(0,6)};
