// O harness: o ambiente em que um agente trabalha. Não sabe nada de arte.
// A cada vez o agente recebe o estado, escolhe as ferramentas e vê o que cada uma devolveu. Quem decide o próximo passo é ele.
// Aqui ficam só as garantias: ferramenta que falha vira aviso e não derruba, entrega passa por conferência, há limite de gasto e de vezes, e tudo fica salvo para continuar de onde parou.
const curto=(v,n)=>{const t=typeof v=="string"?v:JSON.stringify(v)??"";return t.length>n?t.slice(0,n-1)+"…":t};
export const nova=()=>({vez:0,hist:[],rec:0,parado:0,torto:0});
// mem: o que sobrevive a uma parada. decide(mem) devolve {acoes:[{usa,...}]}. ferramentas[nome](acao) devolve o que o agente vai ler.
// entrega(acao) devolve a lista do que falta, ou nada, ou {espera} quando ainda é cedo. marca() resume o trabalho feito, para notar quando ele anda em círculos.
export async function roda({mem,ferramentas,decide,entrega,marca,cabe,salva=()=>{},voltas=9,recusas=2,seguidas=5}){
 const diz=(fez,deu)=>{mem.hist.push({v:mem.vez,fez:curto(fez,160),deu:curto(deu||"feito",900)});mem.hist.length>16&&mem.hist.splice(0,mem.hist.length-16);salva()};
 for(;;){
  if(mem.vez>=voltas)return{motivo:"vezes"};if(!cabe(mem))return{motivo:"teto"};if(mem.parado>=3)return{motivo:"parado"};
  const antes=marca();let r=null;
  try{r=await decide(mem)}catch(x){if(x?.code!="torto"||++mem.torto>2)throw x}
  mem.vez++;const A=(Array.isArray(r?.acoes)?r.acoes:[]).filter(a=>a&&typeof a=="object").slice(0,seguidas);
  if(!A.length)diz("nada","Sua resposta não trouxe nenhuma ação que desse para ler. Responda com o JSON pedido e pelo menos uma ação.");
  for(const a of A){
   if(a.usa=="entregar"){const f=await entrega(a,mem)||[];if(f.espera){diz("entregar",f.espera);break}if(!f.length)return{motivo:"",acao:a};mem.rec++;diz("entregar","Ainda não: "+f.join("; "));if(mem.rec>recusas)return{motivo:"recusas",acao:a,falta:f};break}
   const f=Object.hasOwn(ferramentas,a.usa)?ferramentas[a.usa]:null,nome=a.usa+(a.por_que?": "+a.por_que:"");
   if(!f){diz(curto(a.usa||"sem nome",40),"Essa ferramenta não existe. Use uma destas: "+Object.keys(ferramentas).filter(k=>k[0]!="_").join(", ")+", entregar");continue}
   // parar, falta de saldo e conta desligada sobem: o card pausa e continua daqui depois
   let deu;try{deu=await f(a)}catch(x){if(x?.code){diz(nome,"Foi interrompido no meio. Veja o que já ficou pronto antes de pedir de novo.");throw x}deu="Não deu certo: "+(x?.message||"erro")+". Tente de outro jeito."}
   diz(nome,deu)}
  mem.parado=marca()==antes?mem.parado+1:0;salva()}}
// busca simples na memória: quantas palavras da pergunta cada trecho tem
const pals=t=>[...new Set(String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").match(/[a-z0-9]{3,}/g)||[])].filter(p=>!/^(que|para|com|uma|dos|das|por|sobre|como|mais|nao|ser)$/.test(p)).map(p=>p.slice(0,6));
export const procura=(itens,sobre,n=6)=>{const q=pals(sobre);return itens.map(([de,t])=>{const p=pals(t);return{de,t,k:q.filter(x=>p.includes(x)).length}}).filter(v=>v.k&&v.t).sort((a,b)=>b.k-a.k).slice(0,n).map(v=>v.de+": "+curto(v.t,200))};
