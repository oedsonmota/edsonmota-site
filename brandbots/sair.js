const a=i=>document.getElementById(i),p=location.hash.slice(1);
history.replaceState(null,"",location.pathname);
if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(p))a("t").textContent="Este link está incompleto. Abra de novo pelo botão do e-mail ou escreva para contato@edsonmota.com.",a("b").hidden=!0;
a("b").onclick=async()=>{
  a("b").disabled=!0;
  try{
    const k="sb_publishable_CbXnWjQEilYJS-7D7L4aVg_yKdXa3fY",r=await fetch("https://whujclhkzyfvhwtibauz.supabase.co/rest/v1/rpc/sai_da_espera",{method:"POST",headers:{apikey:k,"Content-Type":"application/json"},body:JSON.stringify({p})});
    if(!r.ok)throw 0;
    a("h").textContent="Você saiu da lista",a("t").textContent="Não vamos mais escrever para você. Se mudar de ideia, entre de novo pelo site.",a("b").hidden=!0
  }catch{a("t").textContent="Não deu para sair agora. Confira a internet e tente de novo.",a("b").disabled=!1}
};
