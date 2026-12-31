// Lista de espera: o formulário que substitui o cadastro e, na conta do Edson, a lista de quem se inscreveu.
const el=(t,x,c)=>{const n=document.createElement(t);return x&&(n.textContent=x),c&&(n.className=c),n};
const T={
  lista:["Entre na lista de espera","O BrandBots ainda está em teste. Deixe o seu e-mail e avisamos quando ele abrir."],
  entrar:["Que bom te ver de novo","Entre com o Google e continue de onde parou."],
  convite:["Você foi convidado","Entre com o Google para participar do quadro."],
  pronto:["Você está na lista","Avisamos no seu e-mail quando o BrandBots abrir."]
};
const ERRO={email:"Confira o e-mail.",nome:"Escreva o seu nome.",cheio:"Muitas tentativas seguidas. Tente de novo mais tarde.",rede:"Não deu para enviar agora. Confira a internet e tente de novo."};
const confere=(nome,email)=>nome.length<2?"nome":/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)?"":"email";
// Cadastro dentro dos cartões dos planos. Quem se inscreve em um vê a confirmação nos dois.
export const direto=d=>{
  const F=[...document.querySelectorAll(".esp_f")];
  for(const f of F){
    const [n,m]=f.querySelectorAll("input"),av=f.querySelector(".esp_e"),b=f.querySelector("button");
    f.oninput=()=>{av.textContent=""};
    f.onsubmit=async e=>{
      e.preventDefault();if(b.disabled)return;
      const nome=n.value.trim(),email=m.value.trim();let r=confere(nome,email);
      if(!r){b.disabled=!0,b.textContent="Enviando…";try{r=await d.entraEspera(nome,email)}catch{r="rede"}b.disabled=!1,b.textContent="Entrar na lista de espera"}
      if(r!="ok"){av.textContent=ERRO[r]||ERRO.rede;(r=="nome"?n:r=="email"?m:b).focus();return}
      for(const x of F){const p=el("p");p.setAttribute("role","status"),p.append(el("b","Você está na lista")),x.replaceChildren(p,el("p",T.pronto[1])),x.classList.add("ok")}
    }
  }
};
export const espera=(a,d,cai)=>{
  let modo="entrar";
  const mostra=(m,erro="")=>{
    modo=m;[a("eh").textContent,a("ep").textContent]=T[m];
    a("wc").hidden=m!="lista",a("gog").hidden=m=="lista"||m=="pronto",a("ea").hidden=m=="lista"||m=="pronto";
    a("wt").textContent={lista:"Já tenho conta",entrar:"Ainda não tenho conta",convite:"",pronto:"Voltar ao site"}[m],a("wt").hidden=m=="convite"||m=="lista"&&!!d.eu;
    a("er").textContent=erro;
    ({lista:a("wn"),pronto:a("wt")}[m]||a("gog")).focus({preventScroll:!0})
  };
  a("wt").onclick=()=>modo=="pronto"?a("ex").click():mostra(modo=="lista"?"entrar":"lista");
  a("wc").oninput=()=>{a("er").textContent=""};
  const envia=async()=>{
    if(modo!="lista"||a("wb").disabled)return;
    const nome=a("wn").value.trim(),email=a("we").value.trim(),falha=confere(nome,email);
    const diz=q=>{a("er").textContent=ERRO[q]||ERRO.rede,cai.nega(),q=="nome"?a("wn").focus():q=="email"&&a("we").focus()};
    if(falha)return diz(falha);
    a("wb").disabled=!0,a("wb").textContent="Enviando…";let r;
    try{r=await d.entraEspera(nome,email)}catch{r="rede"}
    a("wb").disabled=!1,a("wb").textContent="Entrar na lista";
    if(modo!="lista")return;
    if(r!="ok")return diz(r);
    a("wn").value=a("we").value="",mostra("pronto")
  };
  return{mostra,envia}
};
import{diario}from"./diario.js?v=105";
// Aparece só na conta do Edson. O servidor recusa qualquer outra, mesmo que a tela seja mexida.
export const inscritos=(a,d)=>{
  let L=[],vez=0,tudo=!1;const dia_=diario(a("led"),d);
  const dia=x=>new Date(x).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"}),bt=(x,f,c="b m s")=>{const b=el("button",x,c);b.type="button",b.onclick=()=>f(b);return b};
  // planilha: aspas dobradas e nada que comece como fórmula
  const cel=x=>'"'+String(x).replace(/^[\s]*[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const pinta=(aviso="")=>{
    const p=el("p"),u=el("ul"),r=el("div","","ba"),s=el("p",aviso,"nt");s.setAttribute("role","status");
    p.append(el("b",L.length?L.length==1?"1 pessoa inscrita.":L.length+" pessoas inscritas.":"Ninguém se inscreveu ainda."),L.length?" As mais recentes vêm primeiro.":" Quando alguém entrar na lista, aparece aqui.");
    for(const x of tudo?L:L.slice(0,8)){
      const l=el("li"),w=el("span");w.append(el("b",x.nome),el("small",x.email));
      const t=bt("Tirar",async b=>{if(!b.dataset.ok){b.dataset.ok=1,b.textContent="Toque de novo para tirar";return}b.disabled=!0;try{await d.tiraEspera(x.email),L=L.filter(y=>y!=x),pinta("Pronto. "+x.email+" saiu da lista.")}catch{b.disabled=!1,s.textContent="Não deu para tirar agora. Tente de novo."}},"");
      t.setAttribute("aria-label","Tirar "+x.email),l.append(w,el("time",dia(x.quando)),t),u.append(l)
    }
    if(L.length)r.append(bt("Baixar a lista",()=>{const n=el("a");n.href=URL.createObjectURL(new Blob(["\ufeff"+[["Nome","E-mail","Data"],...L.map(x=>[x.nome,x.email,dia(x.quando)])].map(x=>x.map(cel).join(";")).join("\r\n")],{type:"text/csv"})),n.download="lista-de-espera.csv",document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(n.href),6e4)}),
      bt("Copiar os e-mails",async()=>{try{await navigator.clipboard.writeText(L.map(x=>x.email).join(", ")),s.textContent="E-mails copiados."}catch{s.textContent="O navegador não deixou copiar. Use Baixar a lista."}}));
    if(L.length>8)r.append(bt(tudo?"Ver menos":"Ver todas",()=>{tudo=!tudo,pinta()}));
    a("lec").replaceChildren(p,...L.length?[u,r]:[],s)
  };
  const mostra=async()=>{
    const q=d.quadro(),n=++vez;
    if(!d.eu||!q.meu||q.plano!="casa")return zera();
    a("le").hidden=!1,dia_.mostra();
    try{const x=await d.listaEspera();if(n!=vez)return;L=x,pinta()}
    catch{if(n==vez)a("lec").replaceChildren(el("p","Não deu para abrir a lista agora."),bt("Tentar de novo",mostra))}
  },zera=()=>{dia_.zera(),vez++,L=[],tudo=!1,a("le").hidden=!0,a("lec").replaceChildren()};
  return{mostra,zera}
};
