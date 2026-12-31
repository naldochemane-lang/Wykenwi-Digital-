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

  let nivel = 1, lista = [], n = 0, pos = 0, certas = 0, errou = false, carX = .5, alvo = .5, carY = 0, carW = 56, carH = 120, inclBase = null, incl = 0, dedo = false, ondas = [], correr = false, antes = 0, espera = 0, proxima = 0;

  // o carro escolhido por cada criança
  let carro = null, rodar = 0;
  // carros desbloqueados: 2 no início, mais 3 por cada nível concluído
  const LIBERTOS = [2, 5, 8, 11];
  let feitos = aberto - 1;
  try { feitos = Math.max(feitos, Number(localStorage.getItem(CHAVE + '-feitos')) || 0); } catch (e) {}
  const libertos = () => LIBERTOS[Math.min(feitos, 3)];
  const CARROS = window.CARROS_SALTO || [];
  let meuCarro = 'compact';
  try { meuCarro = localStorage.getItem(CHAVE + '-carro') || 'compact'; } catch (e) {}
  function usarCarro(id) {
    const c = CARROS.slice(0, libertos()).find(c => c[0] === id) || CARROS[0];
    if (!c) return;
    meuCarro = c[0]; const d = $('carro').firstElementChild; d.style.backgroundImage = tela.parentNode ? 'none' : 'url(' + c[3] + ')'; d.setAttribute('aria-label', c[1]);
    carro = c; medir();
    try { localStorage.setItem(CHAVE + '-carro', meuCarro); } catch (e) {}
  }
  function garagem() {
    const g = document.createElement('div'); g.id = 'garagem';
    CARROS.forEach(([id, nome, img], i) => {
      const b = document.createElement('button'), fechado = i >= libertos(), qual = LIBERTOS.findIndex(q => i < q);
      b.setAttribute('aria-label', nome + (fechado ? ' (conclui o Nível ' + qual + ')' : ''));
      if (id === meuCarro) b.className = 'meu';
      if (fechado) b.className = 'fechado';
      b.innerHTML = '<img src="' + img + '" alt="">';
      b.onclick = () => {
        if (fechado) return falar('Conclui o nível ' + qual);
        usarCarro(id); [...g.children].forEach(x => x.classList.toggle('meu', x === b)); falar(nome);
      };
      g.appendChild(b);
    });
    $('painel').appendChild(g);
  }

  function falar(t) {
    if (P.get('som') === '0') return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-PT'; u.rate = .8; speechSynthesis.speak(u); } catch (e) {}
  }
  const faixaX = i => $('pista').clientWidth * (i + .5) / 3;
  function medir() {                                             // tamanho e lugar do carro
    const W = $('pista').clientWidth, H = $('pista').clientHeight;
    if (!carro || !W || !H) return;
    carW = Math.min(W / 3 * .88 * (carro[5] || 1), H * .3 / carro[4]); carH = carW * carro[4]; carY = H - carH - 14;
    const c = $('carro'); c.style.width = carW + 'px'; c.style.height = carH + 'px';
    mover();
    ESTRADA.desenhar(0); desenhar3d(0);
  }
  function mover(virar) {                                        // carX e alvo vão de 0 a 1 na estrada
    const W = $('pista').clientWidth, min = (carW / (carro && carro[5] || 1) * .6 + 6) / W;
    alvo = Math.max(min, Math.min(1 - min, alvo)); carX = Math.max(min, Math.min(1 - min, carX));
    $('carro').style.transform = 'translate(' + (carX * W - carW / 2) + 'px,' + carY + 'px) rotate(' + (virar || 0) + 'deg)';
  }
  /* direção: o dedo vira as rodas; a carroçaria segue com atraso e só depois o carro muda de lugar */
  let rodas = 0, corpo = 0, vx = 0, marcas = [], tFumo = 0, tChiar = 0;
  function conduzir(dt) {
    const quer = Math.max(-1, Math.min(1, ((alvo - carX) * 11 - vx * .9) / 1.8));
    rodas += (quer - rodas) * Math.min(1, dt * 22);              // volante: quase imediato
    corpo += (rodas - corpo) * Math.min(1, dt * 9);              // carroçaria: cerca de um décimo de segundo depois
    vx = corpo * 1.8; carX += vx * dt;
  }
  /* carro em 3D (rodas verdadeiras); enquanto carrega, ou sem WebGL, fica a imagem */
  let tem3d = false;
  const tela = document.createElement('canvas'), g3d = tela.getContext('2d');
  function desenhar3d(vel) {
    if (!tem3d || !carro) return;
    const L = Math.round(carW * 2), A = Math.round(carH * 1.8), r = Math.min(2, window.devicePixelRatio || 1);
    if (tela.width !== Math.round(L * r) || tela.height !== Math.round(A * r)) {
      tela.width = Math.round(L * r); tela.height = Math.round(A * r);
      Object.assign(tela.style, { width: L + 'px', height: A + 'px', left: (carW - L) / 2 + 'px', top: carH - A * .85 + 'px' });
    }
    g3d.setTransform(r, 0, 0, r, 0, 0); g3d.clearRect(0, 0, L, A);
    const d = $('carro').firstElementChild;
    if (M3D.desenhar(g3d, carro[0], L / 2, A * .85, carW, rodas, corpo, vel, performance.now() / 1000, 0) && !tela.parentNode) {
      d.style.backgroundImage = 'none'; d.appendChild(tela);
    }
  }
  function efeitos(dt, vel) {                                    // fumo do escape, marcas de pneu e chiar
    const pista = $('pista'), x = carX * pista.clientWidth, meio = carW / (carro && carro[5] || 1) * .36, y = carY + carH * .86;
    tFumo -= dt;
    if (tFumo <= 0) {
      tFumo = .14; const f = document.createElement('div'); f.className = 'fumo';
      f.style.left = x + meio * .45 + 'px'; f.style.top = y + 'px'; pista.appendChild(f); setTimeout(() => f.remove(), 700);
    }
    if (Math.abs(corpo) > .5) [-1, 1].forEach(l => {
      const el = document.createElement('i'); el.className = 'marca'; pista.appendChild(el);
      marcas.push({ el, x: x + l * meio, y, a: -corpo * 18, v: .5 });
    });
    for (const m of [...marcas]) {
      m.y += vel * dt * 1.25; m.v -= dt * .7;
      if (m.v <= 0 || m.y > pista.clientHeight + 20) { m.el.remove(); marcas.splice(marcas.indexOf(m), 1); continue; }
      m.el.style.opacity = m.v; m.el.style.transform = 'translate(' + m.x + 'px,' + m.y + 'px) rotate(' + m.a + 'deg)';
    }
    tChiar -= dt;
    if (Math.abs(rodas) > .85 && tChiar <= 0) { tChiar = .6; MOTOR.chiar(); }
    MOTOR.rotacao(58 + nivel * 7 + Math.abs(rodas) * 22);
  }
  const MOTOR = (() => {                                         // som do motor feito no próprio telefone (sem ficheiros)
    let ac, ganho, osc = [];
    const ligar = () => {
      if (P.get('som') === '0') return;
      try {
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          const filtro = ac.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 420;
          ganho = ac.createGain(); ganho.gain.value = 0; filtro.connect(ganho); ganho.connect(ac.destination);
          osc = [['sawtooth', 1], ['square', .5]].map(([t, m]) => { const o = ac.createOscillator(); o.type = t; o.frequency.value = 60 * m; o.connect(filtro); o.start(); return [o, m]; });
        }
        ac.resume(); ganho.gain.setTargetAtTime(.055, ac.currentTime, .2);
      } catch (e) {}
    };
    const desligar = () => { if (ac) ganho.gain.setTargetAtTime(0, ac.currentTime, .08); };
    const rotacao = hz => { if (ac) osc.forEach(([o, m]) => o.frequency.setTargetAtTime(hz * m, ac.currentTime, .12)); };
    function chiar() {
      if (!ac || P.get('som') === '0') return;
      const n = ac.sampleRate * .22 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 9; g.gain.value = .12;
      s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) desligar(); else if (correr) ligar(); });
    return { ligar, desligar, rotacao, chiar };
  })();
  const travar = () => { rodas = corpo = vx = 0; marcas.forEach(m => m.el.remove()); marcas = []; desenhar3d(0); };
  function quadro(lado) { $('carro').firstElementChild.style.backgroundPosition = (rodar | 0) * 100 / 3 + '% ' + lado * 50 + '%'; }
  function inclinar(e) {                                         // inclinar o telefone também desvia
    if (e.gamma == null) return;
    if (inclBase === null) inclBase = e.gamma;
    incl = e.gamma - inclBase;
  }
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
    const letras = baralhar([certa, ...outras.slice(0, nivel === 1 ? 1 : 2), ...(nivel === 1 ? [''] : [])]);
    const els = letras.map((l, i) => {
      const el = document.createElement('div'); el.className = 'letra'; el.textContent = l;
      if (!l) el.hidden = true; else $('pista').appendChild(el);
      return { el, l, x: faixaX(i) };
    });
    ondas.push({ y: -40, els, vista: false });
    desenharOnda(ondas[ondas.length - 1]);
  }
  function apanhar(letra) {
    const t = lista[n][0];
    if (letra !== t[pos]) {
      errou = true;
      const c = $('carro'); c.classList.remove('erro', 'boa'); void c.offsetWidth; c.classList.add('erro'); window.Juice && Juice.erro({ leve: true, texto: '🙈 Ups!' });
      try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
      return;
    }
    pos++; mostrarPalavra();
    const c = $('carro'); c.classList.remove('boa', 'erro'); void c.offsetWidth; c.classList.add('boa'); window.Juice && Juice.acerto({ leve: true, estrela: false });
    if (pos < t.length) return;
    if (!errou) certas++;
    window.Adapta && Adapta.resultado('salto', !errou); ritmo();
    window.Juice && Juice.texto('+1 ⭐');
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
    const H = $('pista').clientHeight, vel = H * (.3 + nivel * .05 + grau() * .03);
    if (!dedo && Math.abs(incl) > 3) alvo += Math.max(-1, Math.min(1, incl / 20)) * 1.3 * dt;
    conduzir(dt);
    rodar = (rodar + dt * 16) % 4;                               // rodas a girar
    quadro(Math.abs(corpo) < .22 ? 1 : corpo > 0 ? 2 : 0);
    mover(corpo * 9);
    desenhar3d(.6 + nivel * .1); efeitos(dt, vel);
    ESTRADA.desenhar(vel * dt);
    proxima -= dt;
    if (proxima <= 0 && !ondas.some(o => !o.vista)) lancarOnda();
    const x = carX * $('pista').clientWidth;
    for (const o of [...ondas]) {
      o.y += vel * dt; desenharOnda(o);
      const ecra = ESTRADA.ponto(o.els[0].x, o.y).y;
      if (!o.vista && ecra >= carY - 18) {                        // a letra chegou ao carro
        const e = o.els.find(e => e.l && Math.abs(e.x - x) < $('pista').clientWidth * .15);
        if (e) { o.vista = true; proxima = .5; e.el.style.visibility = 'hidden'; apanhar(e.l); }
        else if (ecra > carY + carH) { o.vista = true; proxima = .2; }   // desviou-se
      }
      if (ecra > H + 40 && ondas.includes(o)) { o.els.forEach(e => e.el.remove()); ondas.splice(ondas.indexOf(o), 1); }
    }
  }
  const desenharOnda = o => o.els.forEach(e => {
    const p = ESTRADA.ponto(e.x, o.y);
    e.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) scale(' + p.s + ')';
  });
  const grau = () => window.Adapta ? Adapta.grau('salto') : 0;
  function ritmo() {                                             // a estrada corre à mesma velocidade das letras
    const vel = $('pista').clientHeight * (.3 + nivel * .05 + grau() * .03), s = document.body.style;
    s.setProperty('--t-faixa', 72 / vel + 's'); s.setProperty('--t-berma', 60 / vel + 's'); s.setProperty('--t-arvores', 348 / vel + 's');
  }
  function comecar(k) {
    nivel = k; n = 0; certas = 0; lista = baralhar(NIVEIS[k - 1]).slice(0, PALAVRAS);
    $('painel').hidden = true; carX = alvo = .5; travar(); quadro(1); MOTOR.ligar(); inclBase = null; incl = 0; novaPalavra(); medir(); ritmo();
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) {}
    correr = true; document.body.classList.add('anda'); antes = performance.now(); requestAnimationFrame(ciclo);
  }
  function botao(texto, fazer, fechado) {
    const b = document.createElement('button'); b.textContent = texto; b.onclick = fazer; b.disabled = !!fechado; $('painel').appendChild(b);
  }
  function menu(titulo) {
    correr = false; document.body.classList.remove('anda'); limpar(); MOTOR.desligar(); travar(); quadro(1); mover();
    $('painel').hidden = false; $('estado').textContent = '🏎️ Salto das Letras';
    $('painel').innerHTML = '<div style="font-size:56px">🏎️</div><div>' + (titulo || 'Desvia o carro com o dedo ou inclinando o telefone e apanha as letras por ordem!') + '</div>';
    $('painel').insertAdjacentHTML('beforeend', '<div>Escolhe o teu carro:</div>');
    garagem();
    NIVEIS.forEach((_, i) => botao((i + 1 > aberto ? '🔒 ' : '') + 'Nível ' + (i + 1), () => comecar(i + 1), i + 1 > aberto));
    botao('Sair', () => { if (APP) enviar('wk-sair'); else location.href = './'; });
    $('painel').insertAdjacentHTML('beforeend', '<small>Carros: Comrade1280 e ollitei (Sketchfab) · Cenário: medmgames, CC BY 4.0</small>');
    $('painel').scrollTop = 0;
  }
  function fim() {
    const passou = certas >= PARA_PASSAR;
    const antes_ = libertos();
    if (passou && nivel > feitos) { feitos = nivel; try { localStorage.setItem(CHAVE + '-feitos', feitos); } catch (e) {} }
    const novos = libertos() - antes_;
    if (novos) falar('Ganhaste ' + novos + ' carros novos!');
    if (passou && nivel === aberto && aberto < NIVEIS.length) { aberto++; try { localStorage.setItem(CHAVE, aberto); } catch (e) {} }
    menu((passou ? '🏆 Passaste!' : '💪 Quase! Tenta outra vez.') + '<br>' + certas + ' palavras sem erros em ' + lista.length + (novos ? '<br>🔓 ' + novos + ' carros novos!' : ''));
  }
  const seguir = e => { const r = $('pista').getBoundingClientRect(); alvo = (e.clientX - r.left) / r.width; };
  $('jogo').onpointerdown = e => { dedo = true; $('jogo').setPointerCapture(e.pointerId); seguir(e); };
  $('jogo').onpointermove = e => { if (dedo) seguir(e); };
  $('jogo').onpointerup = $('jogo').onpointercancel = () => { dedo = false; };
  addEventListener('deviceorientation', inclinar);
  if (window.ResizeObserver) new ResizeObserver(() => medir()).observe($('pista'));
  addEventListener('keydown', e => { if (e.key === 'ArrowLeft') alvo -= .33; if (e.key === 'ArrowRight') alvo += .33; });
  addEventListener('resize', () => { medir(); ritmo(); ondas.forEach(o => { o.els.forEach((e, i) => { e.x = faixaX(i); }); desenharOnda(o); }); });
  $('ouvir').onclick = () => { if (correr) falar(lista[n][0]); };
  $('voltar').onclick = () => { if (correr) menu(); else if (APP) enviar('wk-sair'); else location.href = './'; };
  usarCarro(meuCarro); quadro(1);
  menu();
  if (typeof DADOS3D !== 'undefined') M3D.carregar(DADOS3D, () => { tem3d = true; desenhar3d(0); });
})();
