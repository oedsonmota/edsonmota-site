/* Formulário de aplicação em pop-up, em 5 etapas.
   As respostas vão para a planilha do Google (Apps Script), que avisa o Edson por e-mail. */
(function(){
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxFaDvb_uSU7U50gtYZiBI9oktDc3abP5r8z6Ag4dJuvlIrZEGHet_M-Tx8_7H_5-TW/exec';
  var TOTAL = 5; /* etapas com pergunta; a seguinte é o agradecimento */
  var SETA = '<span class="seta" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h10.5M8.5 3.5L13 8l-4.5 4.5"/></svg></span>';

  function opcoes(nome, itens){
    return '<div class="apl-opcoes" role="radiogroup">' + itens.map(function(t){
      return '<label><input type="radio" name="'+nome+'" value="'+t+'"><span>'+t+'</span></label>';
    }).join('') + '</div>';
  }

  function entrega(icone, nome, serve){
    return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icone+'</svg><div><b>'+nome+'</b><span>'+serve+'</span></div></li>';
  }

  var html =
  '<div class="apl" id="aplicar" role="dialog" aria-modal="true" aria-labelledby="apl-titulo" hidden>'+
   '<div class="apl-fundo" data-fechar></div>'+
   '<div class="apl-caixa">'+
    '<button class="apl-fechar" type="button" aria-label="Fechar" data-fechar><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>'+
    '<div class="apl-topo"><span class="apl-passo">Etapa <b>1</b> de '+TOTAL+'</span><div class="apl-barra"><i></i></div></div>'+
    '<form novalidate>'+
     '<div class="apl-hp" aria-hidden="true"><label>Não preencha<input type="text" name="site_hp" tabindex="-1" autocomplete="off"></label></div>'+

     '<section class="apl-etapa ativa" data-etapa="1">'+
      '<h3 id="apl-titulo">Vamos começar <span class="dim">por&nbsp;você.</span></h3>'+
      '<p class="apl-sub">Leva uns dois minutos. Eu leio cada resposta&nbsp;pessoalmente.</p>'+
      '<div class="apl-campo"><label for="apl-nome">Seu nome</label><input id="apl-nome" name="nome" autocomplete="name" required><span class="apl-msg">Me diz seu nome.</span></div>'+
      '<div class="apl-campo"><label for="apl-email">E-mail</label><input id="apl-email" name="email" type="email" autocomplete="email" required><span class="apl-msg">Confere o e-mail.</span></div>'+
      '<div class="apl-campo"><label for="apl-whats">WhatsApp</label><input id="apl-whats" name="whatsapp" type="tel" autocomplete="tel" placeholder="(00) 00000-0000" required><span class="apl-msg">Deixa um número para eu te chamar.</span></div>'+
     '</section>'+

     '<section class="apl-etapa" data-etapa="2">'+
      '<h3>Agora, <span class="dim">o seu&nbsp;negócio.</span></h3>'+
      '<p class="apl-sub">Assim eu chego na conversa já sabendo onde&nbsp;você&nbsp;está.</p>'+
      '<div class="apl-campo"><label for="apl-empresa">Nome do negócio</label><input id="apl-empresa" name="empresa" required><span class="apl-msg">Qual é o nome do negócio?</span></div>'+
      '<div class="apl-campo"><label for="apl-link">Instagram ou site</label><input id="apl-link" name="link" placeholder="@seunegocio"></div>'+
      '<div class="apl-campo"><label for="apl-segmento">O que o negócio faz?</label><input id="apl-segmento" name="segmento" placeholder="Ex.: clínica, arquitetura, loja" required><span class="apl-msg">Me conta em poucas palavras.</span></div>'+
      '<div class="apl-campo" data-radio="equipe"><span class="apl-perg">Quantas pessoas trabalham com&nbsp;você?</span>'+opcoes('equipe',['Só eu','2 a 5','6 a 15','Mais de 15'])+'<span class="apl-msg">Escolhe uma opção.</span></div>'+
      
     '</section>'+

     '<section class="apl-etapa" data-etapa="3">'+
      '<h3>E o momento <span class="dim">de&nbsp;agora.</span></h3>'+
      '<p class="apl-sub">Aqui eu entendo qual problema a marca precisa&nbsp;resolver.</p>'+
      '<div class="apl-campo"><label for="apl-trava">O que mais está travando o negócio&nbsp;hoje?</label><textarea id="apl-trava" name="desafio" required></textarea><span class="apl-msg">Escreve com as suas palavras, do jeito que&nbsp;vier.</span></div>'+
      '<div class="apl-campo" data-radio="quando"><span class="apl-perg">Quando você quer&nbsp;começar?</span>'+opcoes('quando',['Agora','Nos próximos 3 meses','Ainda estou pesquisando'])+'<span class="apl-msg">Escolhe uma opção.</span></div>'+
     '</section>'+

     '<section class="apl-etapa" data-etapa="4">'+
      '<h3>Para você <span class="dim">ter uma&nbsp;base.</span></h3>'+
      '<p class="apl-sub apl-antes">Hoje, meus projetos começam a partir de R$&nbsp;6.000, com condições de pagamento&nbsp;flexíveis. Esse valor já&nbsp;inclui:</p>'+
      '<ul class="apl-lista">'+
       entrega('<circle cx="12" cy="12" r="8.5"/><path class="l" d="M15.500 8.500l-2 5-5 2 2-5z"/>','Direção para o&nbsp;negócio','A visão que você tem para a empresa vira um caminho claro: o que vender, para quem e como&nbsp;competir')+
       entrega('<circle cx="8.500" cy="12" r="5"/><circle class="l" cx="15.500" cy="12" r="5"/>','Diferenciação de&nbsp;marca','Estratégia e posicionamento a partir de três visões: a sua, a da equipe e a dos seus&nbsp;clientes')+
       entrega('<path d="M4 5.5h16v11h-9l-4.5 3.5v-3.5H4z"/><path class="l" d="M8.5 11h7"/>','Valor que o cliente&nbsp;entende','Identidade verbal e visual, criadas a partir dessa&nbsp;estratégia')+
       entrega('<path d="M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500z"/><path class="l" d="M12 6.500V20"/>','Marca pronta para&nbsp;vender','Manual, arquivos finais e orientação para usar a marca na oferta e atrair&nbsp;clientes')+
      '</ul>'+
      '<p class="apl-sub">O valor exato eu te passo depois de entender a sua&nbsp;empresa.</p>'+
      '<div class="apl-campo" data-radio="investimento"><span class="apl-perg">Faz sentido para você&nbsp;agora?</span>'+opcoes('investimento',['Faz sentido','Quero entender melhor','Ainda não é o momento'])+'<span class="apl-msg">Escolhe uma opção.</span></div>'+
     '</section>'+

     '<section class="apl-etapa" data-etapa="5">'+
      '<h3>Por fim, <span class="dim">a nossa&nbsp;conversa.</span></h3>'+
      '<p class="apl-sub">Eu te chamo no WhatsApp para confirmar o&nbsp;horário.</p>'+
      '<div class="apl-campo" data-radio="periodo"><span class="apl-perg">Qual o melhor período para a nossa conversa de 30&nbsp;minutos?</span>'+opcoes('periodo',['Manhã','Tarde','Noite'])+'<span class="apl-msg">Escolhe uma opção.</span></div>'+
      '<div class="apl-campo"><label for="apl-horarios">Dois horários bons para você, de segunda a&nbsp;sexta&nbsp;<span class="apl-opcional">(opcional)</span></label><input id="apl-horarios" name="horarios" autocomplete="off" placeholder="Ex.: terça às 10h, quinta às 15h"></div>'+
      '<div class="apl-campo apl-aceite"><label class="apl-check"><input type="checkbox" name="consentimento" value="Sim" required><span>O Edson pode usar meus dados para me responder e medir anúncios na Meta. <a href="privacidade.html" target="_blank" rel="noopener">Ver&nbsp;privacidade</a></span></label><span class="apl-msg">Preciso do seu ok para usar os&nbsp;dados.</span></div>'+
     '</section>'+

     '<section class="apl-etapa apl-fim" data-etapa="'+(TOTAL+1)+'">'+
      '<div class="apl-ok"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg></div>'+
      '<h3>Recebi. <span class="dim">Obrigado.</span></h3>'+
      '<p class="apl-sub">Eu leio tudo com calma e te chamo no WhatsApp em até dois dias&nbsp;úteis.</p>'+
      '<button class="btn btn-preto" type="button" data-fechar>Voltar ao site</button>'+
     '</section>'+

     '<p class="apl-falha" role="alert" hidden>Não consegui confirmar o envio. Suas respostas continuam aqui: tenta de novo em instantes ou me chama no <a href="https://www.instagram.com/oedsonmota/" target="_blank" rel="noopener">Instagram</a>.</p>'+
     '<div class="apl-acoes"><button class="apl-voltar" type="button" hidden>Voltar</button><button class="btn btn-laranja apl-seguir" type="submit">Continuar '+SETA+'</button></div>'+
    '</form>'+
   '</div>'+
  '</div>';

  document.body.insertAdjacentHTML('beforeend', html);
  var box = document.getElementById('aplicar');
  var form = box.querySelector('form');
  var etapas = box.querySelectorAll('.apl-etapa');
  var voltar = box.querySelector('.apl-voltar');
  var seguir = box.querySelector('.apl-seguir');
  var acoes = box.querySelector('.apl-acoes');
  var topo = box.querySelector('.apl-topo');
  var falha = box.querySelector('.apl-falha');
  var atual = 1, ultimoFoco = null;

  function mostra(n){
    atual = n; falha.hidden = true;
    etapas.forEach(function(e){ e.classList.toggle('ativa', +e.dataset.etapa === n); });
    box.querySelector('.apl-passo b').textContent = Math.min(n,TOTAL);
    box.querySelector('.apl-barra i').style.width = (Math.min(n,TOTAL)/TOTAL*100)+'%';
    voltar.hidden = n === 1;
    seguir.innerHTML = (n === TOTAL ? 'Enviar ' : 'Continuar ') + SETA;
    var fim = n > TOTAL; acoes.hidden = fim; topo.hidden = fim;
    var alvo = box.querySelector('.apl-etapa.ativa .apl-sub + .apl-campo:not([data-radio]) :is(input, textarea), .apl-etapa.ativa button');
    if (alvo) setTimeout(function(){ alvo.focus(); }, 60);
    box.querySelector('.apl-caixa').scrollTop = 0;
  }

  function valida(n){
    var ok = true, sec = box.querySelector('[data-etapa="'+n+'"]');
    sec.querySelectorAll('.apl-campo').forEach(function(c){
      var bom = true, inp = c.querySelector('input:not([type=radio]), textarea');
      if (c.dataset.radio) bom = !!sec.querySelector('input[name="'+c.dataset.radio+'"]:checked');
      else if (inp && inp.type === 'checkbox') bom = inp.checked;
      else if (inp && inp.required) {
        var v = inp.value.trim();
        bom = v.length > 1 && (inp.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) && (inp.type !== 'tel' || v.replace(/\D/g,'').length >= 10);
      }
      c.classList.toggle('erro', !bom); if (!bom) ok = false;
    });
    return ok;
  }

  function abre(e){
    if (e) e.preventDefault();
    ultimoFoco = document.activeElement;
    box.hidden = false; box.classList.add('aberto'); document.body.classList.add('apl-trava');
    if (window.emEvento) window.emEvento('AbriuAplicacao', {}, true);
    if (atual > TOTAL) { form.reset(); mostra(1); } else mostra(atual);
  }
  function fecha(){
    box.classList.remove('aberto'); box.hidden = true; document.body.classList.remove('apl-trava');
    if (ultimoFoco) ultimoFoco.focus();
  }

  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-aplicar], a[href="#aplicar"]');
    if (a) return abre(e);
    if (e.target.closest('[data-fechar]') && box.contains(e.target)) fecha();
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && box.classList.contains('aberto')) fecha(); });
  if (location.hash === '#aplicar') abre();

  voltar.addEventListener('click', function(){ mostra(atual - 1); });
  /* Limpa o aviso já ao digitar: se só sumisse ao sair do campo, a tela pulava e o próximo toque se perdia. */
  ['input','change'].forEach(function(ev){ box.addEventListener(ev, function(e){ var c = e.target.closest('.apl-campo'); if (c) c.classList.remove('erro'); }); });

  /* Só conta como enviado quando a planilha responde "ok". Sem resposta em 30 s, vale como falha. */
  function enviar(dados){
    var corte = new AbortController();
    var relogio = setTimeout(function(){ corte.abort(); }, 30000);
    return fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams(dados), signal: corte.signal })
      .then(function(r){ return r.text().then(function(t){ if (!r.ok || t.trim() !== 'ok') throw new Error('envio não confirmado'); }); })
      .finally(function(){ clearTimeout(relogio); });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!valida(atual)) return;
    if (window.emEvento) window.emEvento('EtapaFormulario', {etapa: atual + ' de ' + TOTAL}, true);
    if (atual < TOTAL) return mostra(atual + 1);
    if (form.site_hp.value) return mostra(TOTAL + 1);
    var dados = new FormData(form); dados.delete('site_hp');
    /* A planilha só tem as colunas antigas: o período e os horários seguem junto com "Quando quer começar". */
    dados.set('quando', form.quando.value + ' · Conversa: ' + form.periodo.value + (form.horarios.value.trim() ? ' · Horários: ' + form.horarios.value.trim() : ''));
    dados.append('origem', location.pathname.indexOf('projetos') > -1 ? 'Página de projetos' : 'Home');
    seguir.disabled = true; voltar.disabled = true; falha.hidden = true; seguir.innerHTML = 'Enviando…';
    enviar(dados).then(function(){
      mostra(TOTAL + 1);
      if (window.emPessoa) window.emPessoa({nome: form.nome.value, email: form.email.value, whatsapp: form.whatsapp.value});
      if (window.emEvento) window.emEvento('Lead', {content_name: 'Aplicação para projeto'});
    }, function(){
      falha.hidden = false; seguir.innerHTML = 'Tentar de novo ' + SETA;
    }).then(function(){ seguir.disabled = false; voltar.disabled = false; });
  });
})();
