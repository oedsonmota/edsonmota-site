// Bloco "Seu plano" do painel: assinar, acompanhar e cancelar. O pagamento acontece na página do Mercado Pago.
const PL={solo:["Solo","R$ 197"],estudio:["Estúdio","R$ 247"]};
const dia=e=>{const t=new Date(e);return isNaN(t)?"":t.toLocaleDateString("pt-BR",{day:"numeric",month:"long"})};
const guarda=e=>{try{if(e===void 0)return sessionStorage.getItem("assinando");e?sessionStorage.setItem("assinando",e):sessionStorage.removeItem("assinando")}catch{}return""};
// Enquanto a compra está pausada (tabela abertura, no banco), os botões de assinar viram "Me avise quando abrir".
const VENDE=!1;
export const plano=(a,d,estado)=>{
  let de=null,ass=null,vez=0,rec=!1,erro=!1;
  const el=(t,x,c)=>{const n=document.createElement(t);return x&&(n.textContent=x),c&&(n.className=c),n};
  const poe=(titulo,texto,...mais)=>{const p=el("p");p.append(el("b",titulo),"\u0020"+texto);a("asc").replaceChildren(p,...mais.filter(Boolean))};
  const cancela=()=>{
    const b=el("button","Cancelar o plano","cz");b.type="button",b.onclick=sair;
    return b
  };
  const sair=()=>{
    const k=ass.plano,[n,v]=PL[k],lim=new Date(ass.devolve||0),volta=lim>new Date,ate=dia(ass.proxima);
    const j=el("dialog"),fecha=()=>{j.close()},x=el("button","","x"),g=el("div","","gente"),h=el("h2","Vai dispensar o time?"),t=el("div","","fic"),av=el("p","","vlt"),m=el("p","","av"),fica=el("button","Manter o plano","b"),vai=el("button","Tenho certeza, cancelar o plano","cz");
    j.id="dlc",h.id="dlch",j.setAttribute("aria-labelledby","dlch"),x.setAttribute("aria-label","Fechar"),m.setAttribute("role","status"),t.setAttribute("role","list"),x.type=fica.type=vai.type="button";
    for(let i=0;i<7;i++){const f=el("img");f.src=`a${i}.webp`,f.alt="",f.width=f.height=224,f.style.animationDelay=-i*.37+"s",g.append(f)}
    const s=estado?.()?.q||{},um=(q,a,b)=>q==1?a:b,mk=Object.keys(s.m||{}),pc=(s.c||[]).filter(c=>c.x?.capa),ok=pc.filter(c=>c.w=="ok").length,anda=(s.c||[]).filter(c=>c.w!="ok").length,sabe=mk.reduce((q,b)=>q+(s.m[b].lic?.length||0),0),nm=mk.length>2?mk[0]+` e mais ${mk.length-1}`:mk.join(" e ");
    const li=(q,b,x)=>{const r=el("div"),w=el("p");r.setAttribute("role","listitem"),w.append(el("b",b),el("span",x)),r.append(el("strong",q>99?"99+":q+""),w),t.append(r)};
    [[mk.length,um(mk.length,"marca com kit pronto","marcas com kit pronto"),nm+um(mk.length," fica"," ficam")+" sem time."],[anda,um(anda,"peça em andamento","peças em andamento"),um(anda,"Pode parar","Podem parar")+" no meio."],[sabe,um(sabe,"ajuste aprendido","ajustes aprendidos"),"Em outro lugar, começa do zero."],[ok,um(ok,"peça aprovada","peças aprovadas"),um(ok,"Continua sua.","Continuam suas.")+" As próximas param."],[7,"agentes no seu time","Param de criar para você."]].filter(y=>y[0]).slice(0,3).forEach(y=>li(...y));
    av.append(el("b",volta?`Seus ${v} voltam inteiros`:ate?`O plano vale até ${ate}`:"Não há nova cobrança"),el("span",volta?`se você cancelar até ${dia(lim)}. O plano fecha na hora.`:"e não há nova cobrança."));
    if(!volta&&!ate)av.lastChild.remove();
    fica.onclick=x.onclick=fecha,j.onclose=()=>{setTimeout(()=>j.remove(),400),ass||a("asc").querySelector("button")?.focus()};
    j.oncancel=e=>{vai.disabled&&e.preventDefault()};
    vai.onclick=async()=>{
      x.disabled=fica.disabled=vai.disabled=!0,vai.textContent="Cancelando…",m.textContent="";
      try{
        const r=await d.assina({acao:"cancelar"}),q=d.quadro().plano,txt=r?.devolucao=="feita"?`O Mercado Pago já está devolvendo os ${v}. No cartão, o valor volta na fatura.`:r?.devolucao=="pendente"?`A devolução dos ${v} ainda não saiu, e vamos tentar de novo sozinhos. Se demorar, escreva para contato@edsonmota.com.`:"Não vai haver nova cobrança."+(PL[q]?" O plano continua até o fim do período que você já pagou.":"");
        ass=null,poe("Plano cancelado.",txt),j.classList.add("fim"),h.textContent="Plano cancelado",m.className="",m.textContent=txt+" O seu kit e as suas peças continuam aqui.",fica.textContent="Voltar ao painel",x.disabled=fica.disabled=!1,t.remove(),av.remove(),vai.remove(),fica.focus()
      }catch{x.disabled=fica.disabled=vai.disabled=!1,vai.textContent="Tenho certeza, cancelar o plano",m.textContent="O Mercado Pago não respondeu, e o plano não foi cancelado. Tente de novo em instantes."}
    };
    const c=el("div","","cx"),lado=el("div","","lado");lado.append(h,av,g),c.append(t,m,fica,vai),j.append(x,lado,c),document.body.append(j),j.showModal(),fica.focus()
  };
  const avisa=async()=>{
    poe("Só um instante.","");let r;
    try{r=await d.entraEspera(d.eu.user_metadata?.full_name||d.eu.email.split("@")[0],d.eu.email)}catch{}
    if(r=="ok")return poe("Anotado.","Avisamos em "+d.eu.email+" quando os planos abrirem.");
    poe("Não deu para anotar agora.","Tente de novo em instantes.",botaoAvisa())
  },botaoAvisa=()=>{const b=el("button","Me avise quando abrir","b m"),r=el("div","","ba");b.type="button",b.onclick=avisa,r.append(b);return r};
  const escolhe=k=>{
    if(!VENDE)return avisa();
    const [n,v]=PL[k],f=el("form"),l=el("label","E-mail da sua conta no Mercado Pago"),i=el("input"),m=el("p","","av"),b=el("button","Ir para o Mercado Pago","b m"),o=k=="solo"?"estudio":"solo",t=el("button","Prefiro o "+PL[o][0]+", "+PL[o][1],"tx");
    i.type="text",i.inputMode="email",i.autocomplete="email",i.value=d.eu.email||"",i.required=!0,l.append(i),t.type="button",t.onclick=()=>escolhe(o),m.setAttribute("role","status");
    const r=el("div","","ba");r.append(b,t),f.append(l,r,m);
    f.onsubmit=async e=>{
      e.preventDefault(),b.disabled=!0,b.textContent="Abrindo…",m.textContent="";
      try{const x=await d.assina({acao:"assinar",plano:k,email:i.value.trim()});guarda(d.eu.id);location.assign(x.ir);return}
      catch(x){
        if(x?.code=="fechado"){try{await d.quer(k)}catch{}poe("Anotado.","A assinatura ainda não está aberta. A gente avisa no seu e-mail. Nada foi cobrado.");return}
        if(x?.code=="ja"){de=null,mostra();return}
        m.textContent=x?.code=="email"?"Confira o e-mail.":x?.code=="rede"?"Sem internet agora. Tente de novo.":"O Mercado Pago não respondeu. Nada foi cobrado. Tente de novo em instantes."
      }
      b.disabled=!1,b.textContent="Ir para o Mercado Pago"
    };
    poe(`Plano ${n}, ${v} por mês.`,"A cobrança se repete todo mês até você cancelar aqui mesmo. Ela paga a ferramenta. A IA é paga à parte, na sua conta do OpenRouter, conforme o seu uso. Se não gostar, cancele nos primeiros 7 dias e receba a mensalidade inteira de volta. A devolução automática vale uma vez por pessoa.",f)
  };
  const mostra=async()=>{
    const q=d.quadro(),eu=d.eu?.id;
    if(!eu||!q.meu||q.plano=="casa"||!q.plano){a("as").hidden=!0;return}
    a("as").hidden=!1;
    if(de!=eu){
      const n=++vez;let r=null;
      let ab=!1;rec=erro=!1;try{const y=await d.assina({acao:"estado"});r=y.assinatura,ab=y.abriu,rec=y.recusado}catch{erro=!0}
      if(n!=vez||d.eu?.id!=eu)return;
      if(ab&&!PL[q.plano]){guarda(null),poe("Pagamento confirmado.","O seu plano está aberto.");return void location.assign(location.pathname+"?entrou=1")}
      de=erro?null:eu,ass=r
    }else if(a("asc").firstChild)return;
    const p=PL[q.plano];
    if(p){guarda(null);const x=ass?.estado=="authorized"&&dia(ass.proxima);return poe(`Plano ${p[0]} ativo.`,erro?"Não deu para ver a próxima cobrança agora. Recarregue a página em instantes.":rec?"O cartão foi recusado nesta cobrança. O Mercado Pago tenta de novo nos próximos dias. Para não parar, confira o cartão na sua conta do Mercado Pago.":ass?x?`Próxima cobrança em ${x}, ${p[1]}.`:"":"Ele vale até o fim do período que você já pagou.",ass&&cancela())}
    if(ass&&rec)return poe("O cartão foi recusado.","Nada foi cobrado. O Mercado Pago tenta de novo nos próximos dias. Para usar outro cartão, troque na sua conta do Mercado Pago, ou cancele aqui e assine de novo.",cancela());
    if(ass)return poe("Falta confirmar o pagamento.","O Mercado Pago ainda não confirmou a cobrança. Assim que confirmar, o plano abre aqui. Recarregue a página para conferir.",cancela());
    if(erro){const b=el("button","Conferir de novo","b m s");b.type="button",b.onclick=()=>{a("asc").replaceChildren(),mostra()};return poe("Seu plano.","Não deu para conferir a sua assinatura agora. Se você já pagou, não pague de novo.",b)}
    if(!VENDE)return poe("Teste grátis.","São 2 criações, foto ou vídeo. Os planos ainda não abriram.",botaoAvisa());
    const r=el("div","","ba");
    for(const k in PL){const b=el("button",`Assinar o ${PL[k][0]}, ${PL[k][1]}`,k=="solo"?"b m":"b m s");b.type="button",b.onclick=()=>escolhe(k),r.append(b)}
    poe("Teste grátis.",guarda()==eu?"Se você concluiu o pagamento, a confirmação pode demorar um pouco. Recarregue a página para conferir antes de tentar de novo.":"São 2 criações, foto ou vídeo. No plano, as peças não têm limite, e a IA é paga à parte na sua conta do OpenRouter.",r)
  };
  return{mostra,zera:()=>{de=null,vez++,a("asc").replaceChildren(),a("as").hidden=!0},escolhe:k=>{vez++,de=d.eu?.id,a("as").hidden=!1,escolhe(k),a("as").scrollIntoView({block:"center",behavior:"smooth"})}}
};
