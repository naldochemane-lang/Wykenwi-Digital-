(function () {
  const CORES = [
    { id: "vermelho", nome: "Vermelhos", hex: "#EF4444" },
    { id: "azul", nome: "Azuis", hex: "#3B82F6" },
    { id: "verde", nome: "Verdes", hex: "#22C55E" },
    { id: "amarelo", nome: "Amarelos", hex: "#EAB308" },
    { id: "roxo", nome: "Roxos", hex: "#A855F7" },
    { id: "laranja", nome: "Laranjas", hex: "#F97316" }
  ];

  // Fotos que já existem em animais/ e produtos/
  const fotos = (pasta, lista) => lista.map((x) => {
    const [id, nome] = x.split(":");
    return { id, nome, img: `${pasta}/${id}.webp` };
  });
  const ANIMAIS = fotos("animais", ["leao:Leão", "gato:Gato", "cao:Cão", "vaca:Vaca", "pato:Pato", "sapo:Sapo", "ovelha:Ovelha", "galo:Galo", "macaco:Macaco", "elefante:Elefante", "girafa:Girafa", "tartaruga:Tartaruga"]);
  const PRODUTOS = fotos("produtos", ["banana:Banana", "manga:Manga", "pao:Pão", "leite:Leite", "ovo:Ovo", "sumo:Sumo", "caderno:Caderno", "arroz:Arroz"]);

  const arenaEl = document.getElementById("ceu-arena");
  const missaoTipoEl = document.getElementById("missao-tipo");
  const missaoTituloEl = document.getElementById("missao-titulo");
  const missaoAlvoEl = document.getElementById("missao-alvo");
  const progressoEl = document.getElementById("progresso-rodada");
  const estrelasEl = document.getElementById("estrelas-count");
  const comboEl = document.getElementById("combo-badge");

  const META_POR_RODADA = 5;
  let acertosNaRodada = 0;
  let rodada = 1;
  let combo = 0;
  let missaoAtual = null; // { modo: 'cor' | 'figura', alvo: obj }
  let spawnerInterval = null;

  const APP = window.parent !== window;
  const SOM = new URLSearchParams(location.search).get("som") !== "0";
  // 4 temas, cada um com 3 níveis; cada nível tem 3 missões. Os níveis sobem mais depressa.
  const NIVEIS = [{ subida: 8, ritmo: 950 }, { subida: 7, ritmo: 900 }, { subida: 5.8, ritmo: 800 }];
  const MISSOES = 3;
  const letras = (s) => [...s].map((l) => ({ id: l, nome: l, texto: l }));
  const numeros = (max) => Array.from({ length: max }, (_, i) => ({ id: String(i + 1), nome: String(i + 1), texto: String(i + 1), valor: i + 1 }));
  const TEMAS = [
    { nome: "Cores", emoji: "🎨", pool: (n) => CORES.slice(0, n ? 6 : 3),
      titulo: (a) => `Estoura os balões ${a.nome}!`, niveis: ["3 cores", "6 cores", "6 cores, rápido"] },
    { nome: "Animais", icone: "animais/leao.webp", pool: (n) => ANIMAIS.slice(0, [3, 6, ANIMAIS.length][n]),
      titulo: (a) => `Estoura os balões: ${a.nome}!`, niveis: ["3 animais", "6 animais", "12 animais, rápido"] },
    { nome: "Produtos", icone: "produtos/manga.webp", pool: (n) => PRODUTOS.slice(0, [3, 5, PRODUTOS.length][n]),
      titulo: (a) => `Estoura os balões: ${a.nome}!`, niveis: ["3 produtos", "5 produtos", "8 produtos, rápido"] },
    { nome: "Letras", emoji: "🔤", pool: (n) => letras(["AEIOU", "ABCDEFGHIJ", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"][n]),
      titulo: (a) => `Estoura os balões com a letra ${a.nome}!`, niveis: ["vogais", "A a J", "A a Z"] },
    { nome: "Números", emoji: "🔢", pool: (n) => numeros([10, 50, 100][n]),
      titulo: (a) => `Estoura os balões com o número ${a.nome}!`, niveis: ["1 a 10", "1 a 50", "1 a 100"] }
  ];
  const chave = () => "Balões " + TEMAS[tema].nome;
  const sorteio = (lista) => lista[Math.floor(Math.random() * lista.length)];
  let tema = 0;
  let alvoAnterior = "";
  let nivel = 0;
  let erros = 0;
  let jogando = false;
  let noTema = false; // no menu de níveis de um tema
  let fechada = false; // missão completa, à espera da próxima
  let esperaMissao = null;

  function lerProg() {
    try { return JSON.parse(localStorage.getItem("wk-niveis")) || {}; } catch (e) { return {}; }
  }
  function guardar(prog) {
    try { localStorage.setItem("wk-niveis", JSON.stringify(prog)); } catch (e) {}
  }
  // Estrelas no mesmo total dos outros jogos (wk-niveis)
  function atualizarEstrelas(ganhas = 0) {
    const prog = lerProg();
    if (ganhas > 0) {
      prog["Balões bónus"] = [((prog["Balões bónus"] || [])[0] || 0) + ganhas];
      guardar(prog);
    }
    estrelasEl.textContent = Object.values(prog).flat().reduce((x, y) => x + y, 0);
  }
  function enviar(tipo, valor) {
    if (APP) parent.postMessage({ tipo, valor }, location.origin === "null" ? "*" : location.origin);
  }
  function dizer(texto) {
    if (!SOM) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = "pt-PT";
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function atualizarCombo() {
    if (comboEl) comboEl.textContent = `🔥 ${combo}`;
  }

  // Som realista de estouro de balão ("POP") e efeito de erro
  let ctx = null; // um só: o navegador limita quantos se podem criar
  /* Seis estouros diferentes: estalo (ruído) + pancada grave + um efeito divertido.
     Um limitador deixa o som forte sem distorcer nem disparar o volume. */
  //           estalo(s) filtro(Hz) grave(Hz)  efeito: onda, de, para (Hz), duração
  const ESTOUROS = [
    [0.09, 1800, 180, null],                                   // PÁ!
    [0.16, 900, 130, null],                                    // BUM!
    [0.07, 3500, 240, ["square", 900, 1800, 0.08]],            // PLIM!
    [0.10, 2200, 200, ["sine", 1200, 250, 0.30]],              // FIUUU
    [0.10, 1500, 160, ["triangle", 250, 700, 0.22]],           // BOING
    [0.08, 2800, 220, ["triangle", 1568, 2093, 0.18]]          // TCHIM
  ];
  let anterior = -1, ruido = null, saida = null;
  function estouro() {
    if (!saida) {
      saida = ctx.createDynamicsCompressor();
      saida.threshold.value = -8; saida.knee.value = 4; saida.ratio.value = 20;
      saida.attack.value = 0.002; saida.release.value = 0.1;
      saida.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    let n;
    do { n = Math.floor(Math.random() * ESTOUROS.length); } while (n === anterior);
    anterior = n;
    const [dur, corte, grave, efeito] = ESTOUROS[n], t = ctx.currentTime;
    const tom = 0.9 + Math.random() * 0.2; // nunca soa exactamente igual
    const tocar = (fonte, volume, fim, filtro) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(volume, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + fim);
      if (filtro) { fonte.connect(filtro); filtro.connect(g); } else fonte.connect(g);
      g.connect(saida);
      fonte.start(t); fonte.stop(t + fim);
    };
    const estalo = ctx.createBufferSource(), filtro = ctx.createBiquadFilter();
    estalo.buffer = ruido;
    filtro.type = "bandpass"; filtro.frequency.value = corte * tom; filtro.Q.value = 0.6;
    tocar(estalo, 2.2, dur, filtro);
    const pancada = ctx.createOscillator();
    pancada.frequency.setValueAtTime(grave * tom, t);
    pancada.frequency.exponentialRampToValueAtTime(45, t + 0.14);
    tocar(pancada, 1.0, 0.16);
    if (efeito) {
      const [onda, de, para, d] = efeito, o = ctx.createOscillator();
      o.type = onda;
      o.frequency.setValueAtTime(de * tom, t + 0.02);
      o.frequency.exponentialRampToValueAtTime(para * tom, t + d);
      tocar(o, onda === "square" ? 0.18 : 0.4, d);
    }
  }

  function tocarSom(tipo) {
    if (!SOM) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      if (tipo === "pop") { estouro(); return; }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);

      if (tipo === "vitoria") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(190, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(240, ctx.currentTime + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {}
  }

  function criarParticulasPop(x, y, corHex) {
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("div");
      p.className = "particula-pop";
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.background = corHex;

      const ang = (Math.PI * 2 * i) / 14;
      const dist = 45 + Math.random() * 55;
      p.style.setProperty("--tx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--ty", Math.sin(ang) * dist + "px");

      document.body.appendChild(p);
      setTimeout(() => p.remove(), 600);
    }
  }

  function mostrarTextoFlutuante(x, y, texto) {
    const el = document.createElement("div");
    el.className = "texto-flutuante";
    el.textContent = texto;
    el.style.left = x - 20 + "px";
    el.style.top = y - 20 + "px";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }

  function renderizarProgresso() {
    progressoEl.innerHTML = "";
    for (let i = 0; i < META_POR_RODADA; i++) {
      const dot = document.createElement("div");
      dot.className = "ponto-meta" + (i < acertosNaRodada ? " feito" : "");
      progressoEl.appendChild(dot);
    }
  }

  function novaMissao() {
    acertosNaRodada = 0;
    fechada = false;
    renderizarProgresso();

    const T = TEMAS[tema];
    const alvo = sorteio(T.pool(nivel).filter((x) => x.id !== alvoAnterior));
    alvoAnterior = alvo.id;
    missaoAtual = { alvo };
    missaoTipoEl.textContent = `${T.nome} · Nível ${nivel + 1}`;
    missaoTituloEl.textContent = T.titulo(alvo);
    missaoAlvoEl.style.background = alvo.hex || "#F8FAFC";
    missaoAlvoEl.innerHTML = alvo.img ? `<img src="${alvo.img}" alt="${alvo.nome}">` : alvo.texto ? `<b>${alvo.texto}</b>` : "";
    // Os números são ditos por extenso (lista U do comum.js)
    dizer(alvo.valor && typeof U !== "undefined" ? T.titulo({ nome: U[alvo.valor] }) : missaoTituloEl.textContent);
  }

  function criarBalao() {
    if (!missaoAtual || fechada || document.hidden) return;

    const balao = document.createElement("div");
    balao.className = "balao";

    // 12% de chance de ser um Balão Dourado Bônus
    const ehDourado = Math.random() < 0.12;
    let ehAlvoCerto = false;
    let corUsada = sorteio(CORES);

    if (ehDourado) {
      balao.classList.add("dourado");
      balao.innerHTML = `<span style="font-size: 28px;">⭐</span><div class="balao-fio"></div>`;
      corUsada = { hex: "#FACC15" };
      ehAlvoCerto = true;
    } else {
      // 45% de chance de vir o certo, para manter o ritmo divertido
      const outros = TEMAS[tema].pool(nivel).filter((x) => x.id !== missaoAtual.alvo.id);
      const item = Math.random() < 0.45 ? missaoAtual.alvo : sorteio(outros);
      if (item.hex) corUsada = item;
      balao.style.background = corUsada.hex;
      balao.dataset.id = item.id;
      balao.innerHTML = (item.img ? `<img src="${item.img}" alt="${item.nome}">` : item.texto ? `<span class="simbolo">${item.texto}</span>` : "") + `<div class="balao-fio"></div>`;
      ehAlvoCerto = item.id === missaoAtual.alvo.id;
    }

    // Sem a foto, o balão mostra o nome
    const foto = balao.querySelector("img");
    if (foto) foto.onerror = () => foto.replaceWith(Object.assign(document.createElement("span"), { className: "sem-foto", textContent: foto.alt }));

    // Posição horizontal aleatória dentro da tela
    const larguraArena = arenaEl.clientWidth || window.innerWidth;
    const posX = 16 + Math.random() * Math.max(40, larguraArena - 110);
    balao.style.left = posX + "px";

    // Velocidade de subida (balões dourados sobem um pouco mais rápido)
    const duracao = ehDourado
      ? 4.2 + Math.random() * 1.2
      : NIVEIS[nivel].subida + Math.random() * 1.8;

    balao.style.transition = `bottom ${duracao}s linear`;
    arenaEl.appendChild(balao);

    // Inicia subida no próximo frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        balao.style.bottom = window.innerHeight + 140 + "px";
      });
    });

    // Evento de toque/clique no balão
    const aoTocar = (e) => {
      e.preventDefault();
      if (balao.dataset.estourado || fechada || !jogando) return;

      const rect = balao.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      if (ehAlvoCerto) {
        balao.dataset.estourado = "1";
        tocarSom("pop");
        criarParticulasPop(cx, cy, corUsada.hex);
        balao.remove();

        combo++;
        atualizarCombo();

        if (ehDourado) {
          atualizarEstrelas(2);
          mostrarTextoFlutuante(cx, cy, "⭐ +2 Bónus!");
        } else {
          acertosNaRodada++;
          renderizarProgresso();
          mostrarTextoFlutuante(cx, cy, "POP! ✨");
          enviar("wk-acerto", 10);

          if (acertosNaRodada >= META_POR_RODADA) {
            fechada = true;
            tocarSom("vitoria");
            atualizarEstrelas(1);
            mostrarTextoFlutuante(cx, cy - 25, "🎉 Missão Completa! +1 ⭐");
            rodada++;
            // Limpa balões restantes suavemente e lança nova missão
            esperaMissao = setTimeout(() => {
              arenaEl.querySelectorAll(".balao").forEach(b => b.remove());
              rodada > MISSOES ? fimDoNivel() : novaMissao();
            }, 900);
          }
        }
      } else {
        combo = 0;
        erros++;
        atualizarCombo();
        tocarSom("erro");
        balao.classList.remove("erro-shake");
        void balao.offsetWidth; // reinicia animação
        balao.classList.add("erro-shake");
      }
    };

    balao.addEventListener("pointerdown", aoTocar);

    // Remove o balão quando sair pelo topo da tela
    setTimeout(() => {
      if (balao.parentNode) balao.remove();
    }, duracao * 1000 + 200);
  }

  const cartaoEl = document.querySelector(".missao-card");
  const estrelasNivel = (n) => "⭐".repeat(n) + "☆".repeat(3 - n);

  function parar() {
    jogando = false;
    clearInterval(spawnerInterval);
    clearTimeout(esperaMissao);
    missaoAtual = null;
    arenaEl.innerHTML = "";
    cartaoEl.classList.add("escondido");
    progressoEl.classList.add("escondido");
  }

  function mostrarMenu(titulo, botoes) {
    parar();
    const menu = document.createElement("div");
    menu.className = "menu-niveis";
    const h = document.createElement("h2");
    h.textContent = titulo;
    menu.appendChild(h);
    botoes.forEach(([texto, fazer, trancado, icone]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = texto;
      if (icone) {
        const foto = new Image();
        foto.src = icone;
        foto.alt = "";
        foto.onerror = () => foto.remove();
        b.prepend(foto);
      }
      b.disabled = !!trancado;
      b.addEventListener("click", fazer);
      menu.appendChild(b);
    });
    arenaEl.appendChild(menu);
    dizer(titulo);
  }

  function menuTemas() {
    jogando = false;
    combo = 0;
    atualizarCombo();
    mostrarMenu("O que vamos aprender?", TEMAS.map((T, i) => {
      const soma = (lerProg()["Balões " + T.nome] || []).reduce((a, b) => a + b, 0);
      return [`${T.icone ? "" : T.emoji + " "}${T.nome} · ⭐ ${soma}/9`, () => { tema = i; menuNiveis(); }, false, T.icone];
    }));
    noTema = false;
  }

  function menuNiveis() {
    combo = 0;
    atualizarCombo();
    const T = TEMAS[tema];
    const feitos = lerProg()[chave()] || [0, 0, 0];
    mostrarMenu(`${T.nome}: escolhe o nível`, feitos.map((e, i) => {
      const trancado = i > 0 && !feitos[i - 1];
      return [`${trancado ? "🔒 " : ""}Nível ${i + 1} · ${T.niveis[i]} ${estrelasNivel(e)}`, () => comecar(i), trancado];
    }));
    noTema = true;
  }

  function comecar(n) {
    parar();
    nivel = n;
    rodada = 1;
    erros = 0;
    combo = 0;
    jogando = true;
    atualizarCombo();
    cartaoEl.classList.remove("escondido");
    progressoEl.classList.remove("escondido");
    novaMissao();
    criarBalao();
    spawnerInterval = setInterval(criarBalao, NIVEIS[n].ritmo);
  }

  // Estrelas do nível pelos balões errados: até 1 = 3, até 4 = 2, até 8 = 1; mais de 8 não passa
  function fimDoNivel() {
    const ganhas = erros <= 1 ? 3 : erros <= 4 ? 2 : erros <= 8 ? 1 : 0;
    const prog = lerProg();
    const feitos = prog[chave()] || [0, 0, 0];
    feitos[nivel] = Math.max(feitos[nivel], ganhas);
    prog[chave()] = feitos;
    guardar(prog);
    atualizarEstrelas();
    const n = nivel;
    const botoes = [];
    if (ganhas && n < 2) botoes.push([`Nível ${n + 2} ▶`, () => comecar(n + 1)]);
    botoes.push(["Jogar outra vez", () => comecar(n)], ["Níveis", menuNiveis], ["Temas", menuTemas]);
    mostrarMenu(`${ganhas ? "Passaste o nível!" : "Quase! Tenta outra vez."} ${estrelasNivel(ganhas)}`, botoes);
  }

  // Voltar: jogo → níveis → temas → sai do jogo
  document.querySelector(".btn-voltar").addEventListener("click", (e) => {
    if (jogando) { e.preventDefault(); menuNiveis(); }
    else if (noTema) { e.preventDefault(); menuTemas(); }
    else if (APP) { e.preventDefault(); enviar("wk-sair"); }
  });

  atualizarEstrelas();
  menuTemas();
})();
