(function () {
  const ITENS = [
    { nome: "Banana", img: "produtos/banana.webp" },
    { nome: "Manga", img: "produtos/manga.webp" },
    { nome: "Pão", img: "produtos/pao.webp" },
    { nome: "Leite", img: "produtos/leite.webp" },
    { nome: "Ovo", img: "produtos/ovo.webp" },
    { nome: "Sumo", img: "produtos/sumo.webp" },
    { nome: "Caderno", img: "produtos/caderno.webp" },
    { nome: "Arroz", img: "produtos/arroz.webp" },
    { nome: "Leão", img: "animais/leao.webp", som: "sons/leao.mp3" },
    { nome: "Girafa", img: "animais/girafa.webp" },
    { nome: "Elefante", img: "animais/elefante.webp", som: "sons/elefante.mp3" },
    { nome: "Tartaruga", img: "animais/tartaruga.webp" },
    { nome: "Sapo", img: "animais/sapo.webp", som: "sons/sapo.mp3" },
    { nome: "Pato", img: "animais/pato.webp" },
    { nome: "Ovelha", img: "animais/ovelha.webp", som: "sons/ovelha.mp3" },
    { nome: "Gato", img: "animais/gato.webp", som: "sons/gato.mp3" },
    { nome: "Cão", img: "animais/cao.webp", som: "sons/cao.mp3" },
    { nome: "Vaca", img: "animais/vaca.webp", som: "sons/vaca.mp3" },
    { nome: "Macaco", img: "animais/macaco.webp", som: "sons/macaco.mp3" },
    { nome: "Galo", img: "animais/galo.webp", som: "sons/galo.mp3" }
  ];

  const mesaEl = document.getElementById("mesa");
  const cortinaEl = document.getElementById("cortina");
  const opcoesEl = document.getElementById("opcoes");
  const instrucaoEl = document.getElementById("instrucao");
  const barraContainer = document.getElementById("barra-container");
  const barraTempo = document.getElementById("barra-tempo");
  const estrelasEl = document.getElementById("estrelas-count");
  const comboEl = document.getElementById("combo-badge");

  // 3 níveis; 5 rondas; passa com 3 certas à primeira (3, 4, 5 certas = 1, 2, 3 estrelas)
  const NIVEIS = [{ itens: 3, ms: 4500 }, { itens: 4, ms: 4000 }, { itens: 5, ms: 3500 }];
  const CHAVE = "O que falta na mesa?";
  let nivel = 0;
  let certas = 0;
  let falhou = false;
  let jogando = false;
  let esperas = [];
  const depois = (f, ms) => esperas.push(setTimeout(f, ms));
  let rodada = 1;
  let sequenciaAcertos = 0;
  let itensNaMesaAtual = [];
  let indiceFaltando = 0;
  let bloqueado = false;
  let timerInterval = null;

  const APP = window.parent !== window;
  const SOM = new URLSearchParams(location.search).get("som") !== "0";

  // Estrelas no mesmo total dos outros jogos (wk-niveis)
  function atualizarEstrelas(ganhas = 0) {
    let prog = {};
    try { prog = JSON.parse(localStorage.getItem("wk-niveis")) || {}; } catch (e) {}
    if (ganhas > 0) {
      prog["Mesa mágica"] = [((prog["Mesa mágica"] || [])[0] || 0) + ganhas];
      try { localStorage.setItem("wk-niveis", JSON.stringify(prog)); } catch (e) {}
    }
    if (estrelasEl) estrelasEl.textContent = window.WykenwiEconomia?WykenwiEconomia.getEstrelas():Number(localStorage.getItem("wykenwi_estrelas"))||0;
  }

  function enviar(tipo, valor) {
    if (APP) parent.postMessage({ tipo, valor }, location.origin === "null" ? "*" : location.origin);
  }

  // Voz para quem ainda não lê
  function dizer(texto) {
    instrucaoEl.textContent = texto;
    if (!SOM) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto.replace(/[^\p{L}\p{N}\s!?.,:]/gu, ""));
      u.lang = "pt-PT";
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function atualizarCombo() {
    if (!comboEl) return;
    comboEl.textContent = `🔥 ${sequenciaAcertos}`;
    comboEl.style.transform = "scale(1.2)";
    setTimeout(() => (comboEl.style.transform = "scale(1)"), 200);
  }

  function embaralhar(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  // Toca o som real do animal (se existir) ou efeito musical
  function tocarSomItem(item) {
    if (SOM && item && item.som) {
      const audio = new Audio(item.som);
      audio.volume = 0.85;
      audio.play().catch(() => {});
    }
  }

  let ctx = null;
  function tocarEfeito(tipo) {
    if (!SOM) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);

      if (tipo === "acerto") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.09);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.18);
        osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.27);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } else if (tipo === "magica") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {}
  }

  function soltarConfetes(origemEl) {
    const rect = origemEl.getBoundingClientRect();
    const centroX = rect.left + rect.width / 2;
    const centroY = rect.top + rect.height / 2;
    const cores = ["#FACC15", "#22C55E", "#3B82F6", "#EC4899", "#F97316"];

    for (let i = 0; i < 24; i++) {
      const c = document.createElement("div");
      c.className = "confete";
      c.style.left = centroX + "px";
      c.style.top = centroY + "px";
      c.style.background = cores[i % cores.length];

      const angulo = (Math.PI * 2 * i) / 24;
      const distancia = 70 + Math.random() * 90;
      c.style.setProperty("--dx", Math.cos(angulo) * distancia + "px");
      c.style.setProperty("--dy", Math.sin(angulo) * distancia - 30 + "px");

      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1250);
    }
  }

  function renderizarMesa(mostrarMisterio = false) {
    mesaEl.querySelectorAll(".item-mesa, .item-misterio").forEach(el => el.remove());

    itensNaMesaAtual.forEach((item, idx) => {
      if (mostrarMisterio && idx === indiceFaltando) {
        const misterio = document.createElement("div");
        misterio.className = "item-misterio";
        misterio.id = "slot-misterio";
        misterio.textContent = "?";
        mesaEl.appendChild(misterio);
      } else {
        const div = document.createElement("div");
        div.className = "item-mesa";
        div.innerHTML = `<img src="${item.img}" alt="${item.nome}">`;
        mesaEl.appendChild(div);
      }
    });
  }

  function iniciarRodada() {
    bloqueado = true;
    falhou = false;
    opcoesEl.classList.add("oculto");
    opcoesEl.innerHTML = "";
    cortinaEl.classList.remove("fechada");

    const { itens: qtdNaMesa, ms: tempoMemorizar } = NIVEIS[nivel];

    const embaralhados = embaralhar(ITENS);
    itensNaMesaAtual = embaralhados.slice(0, qtdNaMesa);
    const distratores = embaralhados.slice(qtdNaMesa, qtdNaMesa + 2);

    indiceFaltando = Math.floor(Math.random() * itensNaMesaAtual.length);
    const itemFaltando = itensNaMesaAtual[indiceFaltando];

    dizer(`👀 Ronda ${rodada} de 5. Memoriza tudo na mesa!`);
    renderizarMesa(false);

    barraContainer.classList.add("visivel");
    barraTempo.style.width = "100%";
    const inicio = Date.now();

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      const decorrido = Date.now() - inicio;
      const restante = Math.max(0, 100 - (decorrido / tempoMemorizar) * 100);
      barraTempo.style.width = restante + "%";

      const falta = Math.ceil((tempoMemorizar - decorrido) / 1000);
      let conta = document.getElementById("conta");
      if (falta >= 1 && falta <= 3) {
        if (!conta) {
          conta = document.createElement("div");
          conta.id = "conta";
          mesaEl.appendChild(conta);
        }
        conta.textContent = falta;
      }

      if (decorrido >= tempoMemorizar) {
        clearInterval(timerInterval);
        document.getElementById("conta")?.remove();
        esconderEPrepararPergunta(itemFaltando, distratores);
      }
    }, 50);
  }

  function esconderEPrepararPergunta(itemFaltando, distratores) {
    barraContainer.classList.remove("visivel");
    cortinaEl.classList.add("fechada");
    tocarEfeito("magica");
    dizer("🎩 Abracadabra...");

    depois(() => {
      renderizarMesa(true); // Mostra o cartão '?' no lugar do item
      cortinaEl.classList.remove("fechada");
      dizer("❓ O que desapareceu?");
      mostrarOpcoes([itemFaltando, ...distratores], itemFaltando);
      bloqueado = false;
    }, 950);
  }

  function mostrarOpcoes(listaOpcoes, itemFaltando) {
    const opcoesEmbaralhadas = embaralhar(listaOpcoes);
    opcoesEl.classList.remove("oculto");

    opcoesEmbaralhadas.forEach(item => {
      const btn = document.createElement("button");
      btn.className = "btn-opcao";
      btn.innerHTML = `
        <img src="${item.img}" alt="${item.nome}">
        <span>${item.nome}</span>
      `;

      btn.addEventListener("click", () => verificarResposta(btn, item, itemFaltando));
      opcoesEl.appendChild(btn);
    });
  }

  function verificarResposta(btn, escolhido, itemFaltando) {
    if (bloqueado) return;

    if (escolhido.nome === itemFaltando.nome) {
      bloqueado = true;
      sequenciaAcertos++;
      if (!falhou) certas++;
      atualizarCombo();

      btn.classList.add("certo");
      tocarEfeito("acerto");
      tocarSomItem(itemFaltando);
      soltarConfetes(btn);

      // Bônus de 2 estrelas a cada 3 acertos seguidos
      const bonus = sequenciaAcertos % 3 === 0 ? 2 : 1;
      dizer(
        bonus > 1
          ? `🔥 Super Memória! Era ${itemFaltando.nome}! +${bonus} ⭐`
          : `🎉 Isso mesmo! Era ${itemFaltando.nome}! +1 ⭐`
      );
      enviar("wk-acerto", 10);

      atualizarEstrelas(bonus);

      // Revela o item de volta no slot '?' com animação de festa
      const slotMisterio = document.getElementById("slot-misterio");
      if (slotMisterio) {
        slotMisterio.className = "item-mesa item-revelado";
        slotMisterio.innerHTML = `<img src="${itemFaltando.img}" alt="${itemFaltando.nome}">`;
      }

      rodada++;
      depois(rodada > 5 ? fimDoNivel : iniciarRodada, 1900);
    } else {
      falhou = true;
      sequenciaAcertos = 0;
      atualizarCombo();
      btn.classList.add("errado");
      tocarEfeito("erro");
      dizer("🙈 Não era esse! Tenta de novo.");
      setTimeout(() => btn.classList.remove("errado"), 500);
    }
  }

  function lerNiveis() {
    try { return JSON.parse(localStorage.getItem("wk-niveis")) || {}; } catch (e) { return {}; }
  }
  const estrelasNivel = (n) => "⭐".repeat(n) + "☆".repeat(3 - n);

  function limpar() {
    esperas.forEach(clearTimeout);
    esperas = [];
    clearInterval(timerInterval);
    document.getElementById("conta")?.remove();
    mesaEl.querySelectorAll(".item-mesa, .item-misterio").forEach((el) => el.remove());
    cortinaEl.classList.remove("fechada");
    barraContainer.classList.remove("visivel");
    opcoesEl.innerHTML = "";
    mesaEl.classList.add("oculto");
  }

  function botao(html, fazer) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-opcao largo";
    b.innerHTML = html;
    b.addEventListener("click", fazer);
    opcoesEl.classList.remove("oculto");
    opcoesEl.appendChild(b);
    return b;
  }

  function menuNiveis() {
    limpar();
    jogando = false;
    sequenciaAcertos = 0;
    atualizarCombo();
    atualizarEstrelas();
    dizer("Escolhe o nível");
    const feitos = lerNiveis()[CHAVE] || [0, 0, 0];
    feitos.forEach((e, i) => {
      const fechado = i > 0 && !feitos[i - 1];
      botao(`${fechado ? "🔒 " : ""}Nível ${i + 1} · ${estrelasNivel(e)}`, () => comecar(i)).disabled = fechado;
    });
  }

  function comecar(n) {
    limpar();
    nivel = n;
    rodada = 1;
    certas = 0;
    sequenciaAcertos = 0;
    jogando = true;
    atualizarCombo();
    mesaEl.classList.remove("oculto");
    iniciarRodada();
  }

  function fimDoNivel() {
    limpar();
    const passou = certas >= 3;
    const ganhas = passou ? certas - 2 : 0;
    const prog = lerNiveis();
    const feitos = prog[CHAVE] || [0, 0, 0];
    feitos[nivel] = Math.max(feitos[nivel], ganhas);
    prog[CHAVE] = feitos;
    try { localStorage.setItem("wk-niveis", JSON.stringify(prog)); } catch (e) {}
    atualizarEstrelas();
    dizer(`${passou ? "Passaste o nível!" : "Quase! Tenta outra vez."} ${certas} certas em 5. ${estrelasNivel(ganhas)}`);
    if (passou && nivel < 2) botao(`Nível ${nivel + 2} ▶`, () => comecar(nivel + 1));
    botao("Jogar outra vez", () => comecar(nivel));
    botao("Níveis", menuNiveis);
  }

  // Voltar: a meio do jogo vai para os níveis; nos níveis sai do jogo
  document.querySelector(".btn-voltar").addEventListener("click", (e) => {
    if (jogando) { e.preventDefault(); menuNiveis(); }
    else if (APP) { e.preventDefault(); enviar("wk-sair"); }
  });

  menuNiveis();
  window.addEventListener("load", () => setTimeout(atualizarEstrelas, 600));
})();
