// Falar em vez de digitar. No computador, o microfone é reforçado antes de o navegador ouvir, para pegar voz baixa.
// Com a conta de IA da pessoa ligada, a gravação também passa por uma transcrição melhor, paga por ela. Sem conta, vale o texto do navegador.
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,vi=document.getElementById("vi");
const ICONE='<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2.5" width="6" height="10.5" rx="3"/><path d="M4.5 10.5a6.5 6.5 0 0 0 13 0M11 17v2.5"/></svg>';
const CAMPO={ask:"new",fcv:"cvi"},TIME=["Fatia","Astro","Hexa","Pipa"];
const uad=navigator.userAgentData,MESA=!!uad&&!uad.mobile&&uad.brands.some(b=>b.brand=="Chromium"&&+b.version>=133),GRAVA=!!(window.MediaRecorder&&navigator.mediaDevices?.getUserMedia);
const TIPO=GRAVA&&["audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
let s=null,ia=null,ligada=!1; // s: {form, card, rec, antes, dito, ouvindo, aviso, som}
const conta=async()=>{try{ia??=await window.claude?.use?.("sample");ligada=!!(await ia?.conta?.estado())?.ligada}catch{ligada=!1}return ligada};
const form=()=>s&&document.getElementById(s.form),certo=()=>{const f=form();return f&&(f.dataset.id||"")==s.card?f:null};
const pinta=()=>{for(const id in CAMPO){const f=document.getElementById(id);if(!f)continue;let b=f.querySelector(".mic");if(!b){if(!SR&&!(ligada&&TIPO))continue;b=document.createElement("button");b.type="button";b.className="mic";b.innerHTML=ICONE;f.querySelector("#"+CAMPO[id]).after(b);const p=document.createElement("p");p.className="mics";p.setAttribute("role","status");id=="ask"?f.querySelector(".en").after(p):f.append(p)}
const meu=s?.form==id&&(f.dataset.id||"")==s.card,on=!!(meu&&s.ouvindo),t=meu?s.aviso:"",p=f.querySelector(".mics");b.classList.toggle("on",on);b.classList.toggle("som",on&&!!s.som);on||b.style.removeProperty("--v");b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"Parar de ouvir e mandar":"Falar em vez de digitar");p.textContent!=t&&(p.textContent=t)}};
const avisa=t=>{s&&(s.aviso=t);pinta()};
const solta=eu=>{clearTimeout(eu.calma);cancelAnimationFrame(eu.volta);const r=eu.rec;eu.rec=null;try{r?.abort()}catch{}try{eu.fita?.state=="recording"&&eu.fita.stop()}catch{}eu.som?.mic.getTracks().forEach(t=>t.stop());eu.som?.ctx.close().catch(()=>{})};
const limpa=()=>{if(!s)return;const eu=s;s=null;solta(eu);pinta()};
const ERRO={"not-allowed":"O microfone está bloqueado. Libere o microfone para este site no navegador e tente de novo.","service-not-allowed":"Este navegador não deixa usar a voz aqui. Escreva o pedido.","audio-capture":"Não achei um microfone neste aparelho.",network:"Sem internet para entender a voz. Tente de novo.","no-speech":"Não ouvi nada. Toque no microfone e fale de novo."},FALHA="A voz falhou agora. Tente de novo ou escreva.";
const chao=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
// ordem curta: não precisa esperar a pessoa continuar
const ORDEM=/^((ta |esta )?aprov\w+|pode (aprovar|seguir|subir|continuar|parar)|continu\w+|segue|pare?|para tudo|(quero |gostei d|vamos com |escolho |prefiro |fica com )?(o |a )?(caminho |opcao |numero )?(primeir|segund|terceir)[oa])$/;
// frase que termina assim ainda não acabou
const MEIO=/(^| )(e|ou|de|do|da|dos|das|com|sem|para|pra|por|em|no|na|um|uma|o|a|os|as|que|mas|porque|tipo|sobre)$/;
const pausa=eu=>{const t=chao(eu.dito);return eu.form=="fcv"&&ORDEM.test(t)?500:MEIO.test(t)?2200:eu.form=="fcv"?eu.certeza?600:1e3:eu.certeza?1e3:1500};
// se o som indica que a pessoa ainda fala, espera mais um pouco, mas nunca fica preso por causa de barulho
const marca=eu=>{clearTimeout(eu.calma);const ate=performance.now()+pausa(eu)+900,ordem=eu.form=="fcv"&&ORDEM.test(chao(eu.dito)),ve=()=>{if(s!=eu)return;!ordem&&eu.voz&&performance.now()-eu.voz<350&&performance.now()<ate?eu.calma=setTimeout(ve,150):fecha(eu)};eu.calma=setTimeout(ve,pausa(eu))};
const poe=(eu,t)=>{const f=certo();if(!f)return!1;const c=document.getElementById(CAMPO[eu.form]);eu.dito=t;c.value=((eu.antes?eu.antes+" ":"")+t).slice(0,c.maxLength>0?c.maxLength:void 0);c.scrollLeft=c.scrollWidth;return!0};
const termos=()=>[...new Set([...[...document.querySelectorAll("#qm option")].map(o=>o.value).filter(v=>v&&v!="+"),...TIME])].map(t=>t.replace(/[<>\r\n]/g," ").trim().slice(0,60)).filter(Boolean).slice(0,40);
// Acabou de falar: melhora o texto se der, dentro do tempo, e manda.
const fecha=async eu=>{if(s!=eu||!eu.ouvindo)return;eu.ouvindo=!1;const fita=eu.fita,grava=fita?.state=="recording"&&!(eu.form=="fcv"&&ORDEM.test(chao(eu.dito)))&&(eu.dito||eu.ouviu);let pronta=null;
if(grava)pronta=new Promise(k=>{fita.onstop=()=>k(new Blob(eu.partes,{type:fita.mimeType}))});
solta(eu);if(!eu.dito&&!grava){avisa(eu.erro||ERRO["no-speech"]);return}
if(grava){avisa("Entendendo…");const ab=new AbortController,t=setTimeout(()=>ab.abort(),eu.dito?2200:9e3);try{const x=await ia.ouve(await pronta,termos(),ab.signal);if(s!=eu)return;x&&poe(eu,x)}catch{}clearTimeout(t);if(s!=eu)return}
if(!eu.dito){avisa(FALHA);return}const f=certo();s=null;pinta();f?.requestSubmit()};
// Reforça a voz: tira o ronco grave, aproxima fala baixa de fala alta e mede o volume para o botão reagir.
const abreSom=async eu=>{const mic=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}});if(s!=eu){mic.getTracks().forEach(t=>t.stop());return}
const ctx=new AudioContext,de=ctx.createMediaStreamSource(mic),corta=ctx.createBiquadFilter(),junta=ctx.createDynamicsCompressor(),ganho=ctx.createGain(),mede=ctx.createAnalyser(),sai=ctx.createMediaStreamDestination();
corta.type="highpass";corta.frequency.value=85;junta.threshold.value=-42;junta.knee.value=24;junta.ratio.value=5;junta.attack.value=.004;junta.release.value=.2;ganho.gain.value=2;mede.fftSize=1024;de.connect(corta).connect(junta).connect(ganho).connect(sai);ganho.connect(mede);ctx.resume().catch(()=>{});
eu.som={mic,ctx,trilha:sai.stream.getAudioTracks()[0]};const d=new Float32Array(mede.fftSize);let chaoSom=.02,fala=0;const nasce=performance.now();
const olha=()=>{if(s!=eu||!eu.ouvindo)return;mede.getFloatTimeDomainData(d);let q=0;for(const x of d)q+=x*x;const v=Math.sqrt(q/d.length),agora=performance.now();chaoSom=v<chaoSom?v*.2+chaoSom*.8:chaoSom*.9985+v*.0015;if(v>Math.max(.012,chaoSom*2.6)){fala++;eu.voz=agora;fala>8&&(eu.ouviu=!0)}else fala=Math.max(0,fala-1);
document.querySelector("#"+eu.form+" .mic")?.style.setProperty("--v",Math.min(1,v*5).toFixed(2));
if(!eu.rec){if(eu.ouviu&&agora-eu.voz>1300)return fecha(eu);if(!eu.ouviu&&agora-nasce>9e3)return fecha(eu)}eu.volta=requestAnimationFrame(olha)};
if(ligada&&TIPO){eu.partes=[];eu.fita=new MediaRecorder(sai.stream,{mimeType:TIPO,audioBitsPerSecond:32e3});eu.fita.ondataavailable=e=>e.data.size&&eu.partes.push(e.data);eu.fita.start()}olha()};
const escuta=eu=>{const rec=eu.rec=new SR;rec.lang="pt-BR";rec.interimResults=!0;rec.maxAlternatives=3;rec.continuous=!/Android/i.test(navigator.userAgent);const nomes=termos().map(chao);
rec.onresult=e=>{if(s!=eu||eu.rec!=rec||!eu.ouvindo)return;let certeza=!0;const t=[...e.results].map(r=>{r.isFinal||(certeza=!1);const o=[...r].map(x=>x.transcript.trim());return o.find(x=>nomes.some(n=>chao(x).includes(n)))||o[0]}).join(" ").replace(/\s+/g," ").trim();if(!t)return;eu.certeza=certeza;if(!poe(eu,t))return limpa();marca(eu)};
rec.onstart=()=>{s==eu&&eu.ouvindo&&!eu.dito&&avisa("Pode falar. Eu mando quando você parar.")};
rec.onerror=e=>{if(s!=eu||eu.rec!=rec||e.error=="aborted")return;if(eu.trilha&&!eu.dito&&["audio-capture","not-allowed","language-not-supported"].includes(e.error)){eu.trilha=null;eu.denovo=!0;return}eu.erro=ERRO[e.error]||FALHA};
rec.onend=()=>{if(s!=eu||eu.rec!=rec||!eu.ouvindo)return;if(eu.denovo){eu.denovo=!1;return escuta(eu)}if(!eu.dito&&eu.fita&&eu.ouviu){eu.rec=null;return}fecha(eu)};
try{eu.trilha?rec.start(eu.trilha):rec.start()}catch{if(eu.trilha){eu.trilha=null;return escuta(eu)}eu.rec=null;eu.ouvindo=!1;avisa(FALHA)}};
const ouve=async f=>{limpa();const c=document.getElementById(CAMPO[f.id]),eu={form:f.id,card:f.dataset.id||"",antes:c.value.trim(),dito:"",ouvindo:!0,aviso:"Abrindo o microfone…"};s=eu;pinta();conta();
if(MESA&&SR||!SR){try{await abreSom(eu)}catch(e){if(s!=eu)return;if(!SR||e?.name=="NotAllowedError"){eu.ouvindo=!1;solta(eu);avisa(e?.name=="NotAllowedError"?ERRO["not-allowed"]:e?.name=="NotFoundError"?ERRO["audio-capture"]:FALHA);return}}if(s!=eu)return;eu.trilha=eu.som?.trilha;pinta()}
SR?escuta(eu):avisa("Pode falar. Eu mando quando você parar.")};
if((SR||TIPO)&&vi){new MutationObserver(()=>document.getElementById("fcv")?.querySelector(".mic")||pinta()).observe(vi,{childList:!0,subtree:!0});pinta();
SR||document.addEventListener("salvo",()=>conta().then(pinta),{once:!0});
vi.addEventListener("click",e=>{const b=e.target.closest(".mic");if(!b)return;if(b.classList.contains("on")){s.dito||s.ouviu?fecha(s):limpa();return}ouve(b.form)});
// passou o mouse ou o dedo no microfone: já confere a conta, para não esperar depois
vi.addEventListener("pointerover",e=>e.target.closest(".mic")&&conta());
// mexeu no texto: a pessoa quer corrigir, então não manda sozinho
for(const n of ["pointerdown","keydown"])vi.addEventListener(n,e=>{s&&e.target.id==CAMPO[s.form]&&e.key!="Escape"&&limpa()});
addEventListener("keydown",e=>{if(e.key!="Escape"||!s?.ouvindo)return;e.stopImmediatePropagation();const c=certo()&&document.getElementById(CAMPO[s.form]);c&&(c.value=s.antes);limpa()},!0);
vi.addEventListener("submit",()=>s&&limpa(),!0);document.addEventListener("visibilitychange",()=>document.hidden&&s&&limpa())}
