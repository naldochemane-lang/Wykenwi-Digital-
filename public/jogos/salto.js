/* Salto das Letras: apanhar as letras por ordem para soletrar. Envia "wk-acerto" e "wk-sair" à app. */
(() => {
  const $ = id => document.getElementById(id);
  // as mesmas palavras e níveis do Soletrar (src/data/gamesOlder.js)
  const NIVEIS = [
    [['gato', '🐱'], ['bola', '⚽'], ['casa', '🏠'], ['sapo', '🐸'], ['peixe', '🐟'], ['flor', '🌸'], ['pato', '🦆']],
    [['banana', '🍌'], ['cavalo', '🐴'], ['girafa', '🦒'], ['abelha', '🐝'], ['chapéu', '🎩'], ['pássaro', '🐦'], ['laranja', '🍊'], ['sereia', '🧜']],
    [['borboleta', '🦋'], ['elefante', '🐘'], ['guitarra', '🎸'], ['tartaruga', '🐢'], ['floresta', '🌲'], ['cogumelo', '🍄']]
  ];
  const FOTOS = ['gato', 'sapo', 'pato', 'peixe', 'girafa', 'elefante', 'tartaruga'];
  const ALFABETO = 'abcdefghijlmnopqrstuvz';
  const PALAVRAS = 5, PARA_PASSAR = 3;
  const P = new URLSearchParams(location.search), APP = window.parent !== window;
  const enviar = (tipo, valor) => { if (APP) window.parent.postMessage({ tipo, valor }, location.origin === 'null' ? '*' : location.origin); };
  const baralhar = a => [...a].sort(() => Math.random() - .5);
  let quem = '_';
  try { quem = sessionStorage.getItem('wk-perfil') || '_'; } catch (e) {}
  const CHAVE = 'p:' + quem + ':wk-salto';                       // nível aberto, por criança
  let aberto = 1;
  try { aberto = Number(localStorage.getItem(CHAVE)) || 1; } catch (e) {}

  let nivel = 1, lista = [], n = 0, pos = 0, certas = 0, errou = false, faixa = 1, ondas = [], correr = false, antes = 0, espera = 0, proxima = 0;

  // o carro escolhido por cada criança
  const CARROS = window.CARROS_SALTO || [];
  let meuCarro = 'compact';
  try { meuCarro = localStorage.getItem(CHAVE + '-carro') || 'compact'; } catch (e) {}
  function usarCarro(id) {
    const c = CARROS.find(c => c[0] === id) || CARROS[0];
    if (!c) return;
    meuCarro = c[0]; $('carro').src = c[2]; $('carro').alt = c[1];
    try { localStorage.setItem(CHAVE + '-carro', meuCarro); } catch (e) {}
  }
  function garagem() {
    const g = document.createElement('div'); g.id = 'garagem';
    CARROS.forEach(([id, nome, img]) => {
      const b = document.createElement('button'); b.setAttribute('aria-label', nome);
      if (id === meuCarro) b.className = 'meu';
      b.innerHTML = '<img src="' + img + '" alt="">';
      b.onclick = () => { usarCarro(id); [...g.children].forEach(x => x.classList.toggle('meu', x === b)); falar(nome); };
      g.appendChild(b);
    });
    $('painel').appendChild(g);
  }

  function falar(t) {
    if (P.get('som') === '0') return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-PT'; u.rate = .8; speechSynthesis.speak(u); } catch (e) {}
  }
  const altura = i => $('pista').clientHeight * (i + .5) / 3;
  function irPara(i) { faixa = Math.max(0, Math.min(2, i)); $('carro').style.top = altura(faixa) + 'px'; }
  const limpar = () => { ondas.forEach(o => o.els.forEach(e => e.el.remove())); ondas = []; };

  function mostrarPalavra() {
    const t = lista[n][0];
    $('palavra').innerHTML = [...t].map((l, i) => '<span class="' + (i < pos ? 'feito' : i === pos ? 'agora' : '') + '">' + (i < pos ? l : '') + '</span>').join('');
    $('estado').textContent = 'Nível ' + nivel + ' · ' + (n + 1) + '/' + lista.length;
  }
  function novaPalavra() {
    const [t, emoji] = lista[n];
    pos = 0; errou = false; limpar(); espera = 0; proxima = .8;
    $('figura').innerHTML = FOTOS.includes(t) ? '<img src="animais/' + t + '.webp" alt="' + emoji + '">' : emoji;
    mostrarPalavra(); falar(t);
  }
  function lancarOnda() {                                        // a letra certa vem sempre numa das faixas
    const certa = lista[n][0][pos];
    const outras = baralhar([...ALFABETO].filter(l => l !== certa)).slice(0, 2);
    const letras = baralhar([certa, ...outras]);
    const els = letras.map((l, i) => {
      const el = document.createElement('div'); el.className = 'letra'; el.textContent = l;
      el.style.top = altura(i) + 'px'; $('pista').appendChild(el);
      return { el, l };
    });
    ondas.push({ x: $('pista').clientWidth + 10, els, vista: false });
  }
  function apanhar(letra) {
    const t = lista[n][0];
    if (letra !== t[pos]) {
      errou = true;
      const c = $('carro'); c.classList.remove('erro', 'boa'); void c.offsetWidth; c.classList.add('erro');
      try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
      return;
    }
    pos++; mostrarPalavra();
    const c = $('carro'); c.classList.remove('boa', 'erro'); void c.offsetWidth; c.classList.add('boa');
    if (pos < t.length) return;
    if (!errou) certas++;
    enviar('wk-acerto', 15);                                     // conta no Progresso (Soletrar)
    falar('Muito bem! ' + t); limpar(); espera = 1.8;
  }
  function ciclo(agora) {
    if (!correr) return;
    requestAnimationFrame(ciclo);
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
    if (espera > 0) {                                            // pausa curta depois de acertar a palavra
      espera -= dt;
      if (espera <= 0) { if (++n >= lista.length) fim(); else novaPalavra(); }
      return;
    }
    const largura = $('pista').clientWidth, vel = largura * (.3 + nivel * .05);
    proxima -= dt;
    if (proxima <= 0 && !ondas.some(o => !o.vista)) lancarOnda();
    for (const o of [...ondas]) {
      o.x -= vel * dt;
      o.els.forEach(e => { e.el.style.transform = 'translateX(' + o.x + 'px)'; });
      if (!o.vista && o.x <= 100) {                              // chegou ao carro
        o.vista = true; proxima = .35;
        const e = o.els[faixa]; e.el.style.visibility = 'hidden';
        apanhar(e.l);
      }
      if (o.x < -70 && ondas.includes(o)) { o.els.forEach(e => e.el.remove()); ondas.splice(ondas.indexOf(o), 1); }
    }
  }
  function comecar(k) {
    nivel = k; n = 0; certas = 0; lista = baralhar(NIVEIS[k - 1]).slice(0, PALAVRAS);
    $('painel').hidden = true; irPara(1); novaPalavra();
    correr = true; document.body.classList.add('anda'); antes = performance.now(); requestAnimationFrame(ciclo);
  }
  function botao(texto, fazer, fechado) {
    const b = document.createElement('button'); b.textContent = texto; b.onclick = fazer; b.disabled = !!fechado; $('painel').appendChild(b);
  }
  function menu(titulo) {
    correr = false; document.body.classList.remove('anda'); limpar();
    $('painel').hidden = false; $('estado').textContent = '🏎️ Salto das Letras';
    $('painel').innerHTML = '<div style="font-size:56px">🏎️</div><div>' + (titulo || 'Muda de faixa e apanha as letras por ordem!') + '</div>';
    $('painel').insertAdjacentHTML('beforeend', '<div>Escolhe o teu carro:</div>');
    garagem();
    NIVEIS.forEach((_, i) => botao((i + 1 > aberto ? '🔒 ' : '') + 'Nível ' + (i + 1), () => comecar(i + 1), i + 1 > aberto));
    botao('Sair', () => { if (APP) enviar('wk-sair'); else location.href = './'; });
    $('painel').insertAdjacentHTML('beforeend', '<small>Carros: Comrade1280 e ollitei (Sketchfab), · Cenário: medmgames, CC BY 4.0</small>');
    $('painel').scrollTop = 0;
  }
  function fim() {
    const passou = certas >= PARA_PASSAR;
    if (passou && nivel === aberto && aberto < NIVEIS.length) { aberto++; try { localStorage.setItem(CHAVE, aberto); } catch (e) {} }
    menu((passou ? '🏆 Passaste!' : '💪 Quase! Tenta outra vez.') + '<br>' + certas + ' palavras sem erros em ' + lista.length);
  }
  $('cima').onpointerdown = () => irPara(faixa - 1);
  $('baixo').onpointerdown = () => irPara(faixa + 1);
  $('pista').onpointerdown = e => { const r = $('pista').getBoundingClientRect(); irPara(Math.floor((e.clientY - r.top) / r.height * 3)); };
  addEventListener('keydown', e => { if (e.key === 'ArrowUp') irPara(faixa - 1); if (e.key === 'ArrowDown') irPara(faixa + 1); });
  addEventListener('resize', () => { irPara(faixa); ondas.forEach(o => o.els.forEach((x, i) => { x.el.style.top = altura(i) + 'px'; })); });
  $('ouvir').onclick = () => { if (correr) falar(lista[n][0]); };
  $('voltar').onclick = () => { if (correr) menu(); else if (APP) enviar('wk-sair'); else location.href = './'; };
  usarCarro(meuCarro);
  menu();
})();
