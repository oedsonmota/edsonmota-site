// E-mails da lista de espera, no painel de Edson: etapas, textos, teste e envio. O servidor recusa qualquer outra conta.
const el=(t,x,c)=>{const n=document.createElement(t);return x&&(n.textContent=x),c&&(n.className=c),n};
const ET=["A ideia","O time","A marca","O acabamento","Os convidados","A abertura"];
const pes=n=>n==1?"1 pessoa":n+" pessoas";
export const diario=(cx,d)=>{
  let D=null,aberta=0,vez=0,rasc={};
  const bt=(x,f,c="b m s")=>{const b=el("button",x,c);b.type="button",b.onclick=()=>f(b);return b};
  const quantos=c=>D.recebem[c.geral?"geral":"diario"];
  const situa=c=>{
    if(c.foi||c.fila||c.enviada)return[c.fila?`Enviando: ${c.foi} de ${c.foi+c.fila+c.erro}`:`Enviado a ${pes(c.foi)}`,c.clicou&&(c.clicou==1?"1 clicou":c.clicou+" clicaram"),c.erro&&(c.erro==1?"1 não chegou":c.erro+" não chegaram")].filter(Boolean).join(", ");
    return c.dias===0?"Sai sozinho após a inscrição":c.dias?`Sai sozinho ${c.dias} dias depois`:"Só sai com o seu ok"
  };
  const carta=c=>{
    const x=el("details"),s=el("summary"),t=el("span");x.open=aberta==c.n;
    t.append(el("b",c.n+". "+c.nome),el("small",situa(c))),s.append(t),x.append(s);
    x.ontoggle=()=>{x.open?aberta=c.n:aberta==c.n&&(aberta=0)};
    const f=el("form","","cp"),av=el("p","","nt"),v=rasc[c.n]||c;av.setAttribute("role","status");
    const campo=(nome,k,max,area)=>{const l=el("label",nome),i=el(area?"textarea":"input");i.value=v[k],i.maxLength=max,area&&(i.rows=11),i.disabled=!!c.enviada,i.oninput=()=>{(rasc[c.n]||={...c})[k]=i.value,av.textContent=""},l.append(i),f.append(l)};
    campo("Assunto","assunto",120),campo("Texto","texto",4000,1),campo("Botão","botao",40),campo("Link do botão","link",300);
    const guarda=async()=>{const r=rasc[c.n];if(!r)return!0;const q=await d.correio("guarda",{p_n:c.n,p_assunto:r.assunto,p_texto:r.texto,p_botao:r.botao,p_link:r.link});
      if(q=="link"){av.textContent="O link precisa começar com https://";return!1}
      if(q!="ok"){av.textContent="Este e-mail já foi enviado e não muda mais.";return!1}
      Object.assign(c,r),delete rasc[c.n];return!0};
    const faz=g=>async b=>{const y=b.textContent;b.disabled=!0;try{await g(b)}catch(e){av.textContent=e?.code=="fechado"?"O serviço de envio ainda não foi ligado.":"Não deu agora. Tente de novo."}b.disabled=!1;b.dataset.ok||(b.textContent=y)};
    const ba=el("div","","ba");
    if(!c.enviada)ba.append(bt("Guardar",faz(async()=>{await guarda()&&(av.textContent="Guardado.")})));
    ba.append(bt("Mandar um teste para mim",faz(async()=>{if(c.enviada||await guarda())await d.correioTeste(c.n),av.textContent="Teste enviado ao seu e-mail."})));
    if(c.dias===null&&!c.enviada)ba.append(bt("Enviar para "+pes(quantos(c)),faz(async b=>{
      if(!await guarda())return;
      if(!b.dataset.ok){b.dataset.ok=1,b.textContent="Toque de novo para enviar";setTimeout(()=>{delete b.dataset.ok,b.textContent="Enviar para "+pes(quantos(c))},6e3);return}
      const q=await d.correio("envia",{p_n:c.n});delete b.dataset.ok;
      if(q=="ok")return mostra("Pronto. Os e-mails começam a sair em um minuto.");
      av.textContent={lacuna:"Falta preencher o que está entre colchetes.",desligado:"O serviço de envio ainda não foi ligado.",ninguem:"Ninguém para receber ainda.",enviada:"Este e-mail já foi enviado."}[q]||"Não deu agora. Tente de novo."
    }),"b m"));
    f.onsubmit=e=>e.preventDefault(),f.append(ba,av),x.append(f);return x
  };
  const pinta=(aviso="")=>{
    const n=el("div","","led_n"),g=el("div","","led_e"),L=el("div","","led_c"),a=el("p",aviso,"nt");a.setAttribute("role","status");
    for(const[q,t]of[[D.novos,"novos em 7 dias"],[D.recebem.diario,"recebem as etapas"],[D.saiu,"saíram"]]){const x=el("p");x.append(el("b",String(q)),t),n.append(x)}
    ET.forEach((t,i)=>{const b=bt(i+1+". "+t,async()=>{if(D.etapa==i+1)return;const era=D.etapa;D.etapa=i+1,pinta();try{await d.correio("etapa",{p:i+1})}catch{D.etapa=era,pinta("Não deu para mudar a etapa. Tente de novo.")}},i<D.etapa?"on":"");i+1==D.etapa&&b.setAttribute("aria-current","step"),g.append(b)});
    D.cartas.forEach(c=>L.append(carta(c)));
    cx.replaceChildren(el("p",D.ligado?"O envio está ligado.":"O envio ainda está desligado. Você já pode ler e ajustar os textos."),n,el("h3","Etapa da construção"),g,el("h3","E-mails"),L,a)
  };
  const mostra=async(aviso)=>{const n=++vez;try{const x=await d.correio("painel");if(n!=vez||!x?.cartas)return;D=x,pinta(typeof aviso=="string"?aviso:"")}catch{n==vez&&cx.replaceChildren(el("p","Não deu para abrir os e-mails agora."),bt("Tentar de novo",mostra))}};
  return{mostra,zera(){vez++,D=null,aberta=0,rasc={},cx.replaceChildren()}}
};
