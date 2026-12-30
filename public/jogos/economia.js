/* PERFIS SEPARADOS: estrelas, MT, compras e níveis são de cada criança. */
window.WkPerfil = window.WkPerfil || (function () {
  const CHAVES = ["wykenwi_estrelas", "wykenwi_saldo_mt", "wykenwi_itens_comprados", "wykenwi_estrelas_contadas", "wk-niveis", "wk-dia", "bola-loja", "wk-carteira-ts", "wk-acertos-estrela"];
  const P = Storage.prototype, ler = P.getItem, por = P.setItem, tirar = P.removeItem;
  let perfis = [];
  try { perfis = JSON.parse(ler.call(localStorage, "lerbem_perfis_v2")) || []; } catch (e) {}
  if (!perfis.length) perfis = [{ id: "kenny_4_6", nome: "Kenny", avatar: "🐣" }, { id: "wyston_7_8", nome: "Wyston", avatar: "🦅" }];
  let id = null;
  try { id = sessionStorage.getItem("wk-perfil"); } catch (e) {}
  if (window.name.indexOf("wk-perfil:") === 0) id = window.name.slice(10); /* ecrã dividido (dois.html) */
  const activo = perfis.find(p => p.id === id);
  const chave = (store, k) => store === localStorage && CHAVES.includes(k) ? "p:" + (activo ? activo.id : "_") + ":" + k : k;
  P.getItem = function (k) { return ler.call(this, chave(this, k)); };
  P.setItem = function (k, v) { if (!activo && chave(this, k) !== k) return; por.call(this, chave(this, k), v); };
  P.removeItem = function (k) { tirar.call(this, chave(this, k)); };

  const hash = pin => { let h = 0; for (const c of pin) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(16); };
  function escolher() {
    const fundo = document.createElement("div");
    fundo.id = "wk-escolher";
    fundo.style.cssText = "position:fixed;inset:0;z-index:100000;background:#4F46E5;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;font:800 20px system-ui;text-align:center";
    const mostrar = (titulo, opcoes) => {
      fundo.innerHTML = "<div>" + titulo + "</div>";
      opcoes.forEach(([texto, fazer]) => {
        const b = document.createElement("button");
        b.textContent = texto; b.onclick = fazer;
        b.style.cssText = "font:inherit;border:0;border-radius:20px;padding:16px;width:100%;max-width:320px;background:#fff;color:#1E293B";
        fundo.appendChild(b);
      });
    };
    const entrar = p => {
      if (p.pinHash) { const pin = prompt("PIN de " + p.nome); if (pin === null || hash(pin) !== p.pinHash) return; }
      sessionStorage.setItem("wk-perfil", p.id); location.reload();
    };
    const quem = () => mostrar("Quem vai jogar?", perfis.map(p => [(p.avatar || "🙂") + " " + p.nome, () => entrar(p)]));
    // Uma só vez: o que já existia no aparelho passa para uma criança (ou apaga-se)
    const antigos = CHAVES.filter(k => ler.call(localStorage, k) !== null);
    if (antigos.length && !ler.call(localStorage, "wk-migrado")) {
      const dar = p => {
        antigos.forEach(k => { if (p) por.call(localStorage, "p:" + p.id + ":" + k, ler.call(localStorage, k)); tirar.call(localStorage, k); });
        por.call(localStorage, "wk-migrado", "1"); quem();
      };
      mostrar("Para os pais: de quem são as ⭐ e os MT que já estão neste aparelho?<br><br>⭐ " + (ler.call(localStorage, "wykenwi_estrelas") || 0) + " · 💵 " + (ler.call(localStorage, "wykenwi_saldo_mt") || 0) + " MT",
        perfis.map(p => ["De " + p.nome, () => dar(p)]).concat([["Começar os dois do zero", () => confirm("Apagar as ⭐ e os MT antigos?") && dar(null)]]));
    } else quem();
    document.body.appendChild(fundo);
  }
  function iniciar() {
    if (!activo) return escolher();
    if (window.parent !== window || /bola-baliza/.test(location.pathname)) return;
    const b = document.createElement("button");
    b.textContent = (activo.avatar || "🙂") + " " + activo.nome + " · trocar";
    b.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:9999;font:800 14px system-ui;border:2px solid #6366F1;border-radius:20px;padding:8px 12px;background:#fff;color:#312E81";
    b.onclick = () => { sessionStorage.removeItem("wk-perfil"); location.reload(); };
    document.body.appendChild(b);
  }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", iniciar); else setTimeout(iniciar, 0);
  return { activo };
})();

/* =========================================================
   SISTEMA DE PONTOS, CÂMBIO E CARTEIRA (Wykenwi School)
   ========================================================= */
window.WykenwiEconomia = window.WykenwiEconomia || (function () {
  const KEY_ESTRELAS = "wykenwi_estrelas";
  const KEY_SALDO_MT = "wykenwi_saldo_mt";
  const KEY_COMPRADOS = "wykenwi_itens_comprados";
  const KEY_CONTADAS = "wykenwi_estrelas_contadas"; // estrelas dos jogos já creditadas
  const TAXA_CONVERSAO = 5; // 1 Estrela = 5 MT

  const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const numero = k => parseInt(ler(k) || "0", 10) || 0;
  const setItemOriginal = Storage.prototype.setItem;
  const CARTEIRA = [KEY_ESTRELAS, KEY_SALDO_MT, KEY_COMPRADOS, KEY_CONTADAS];
  const gravar = (k, v) => { try { setItemOriginal.call(localStorage, k, v); if (CARTEIRA.includes(k)) setItemOriginal.call(localStorage, "wk-carteira-ts", String(Date.now())); } catch (e) {} };

  const getEstrelas = () => numero(KEY_ESTRELAS);
  const getSaldoMT = () => numero(KEY_SALDO_MT);
  function getComprados() {
    try { return JSON.parse(ler(KEY_COMPRADOS) || "[]"); } catch (e) { return []; }
  }

  // Os jogos guardam o progresso em "wk-niveis": as estrelas novas entram na carteira.
  function sincronizar() {
    let total = 0;
    try { total = Object.values(JSON.parse(ler("wk-niveis") || "{}")).flat().reduce((a, b) => a + (+b || 0), 0); } catch (e) { return; }
    const contadas = numero(KEY_CONTADAS);
    if (total > contadas) {
      gravar(KEY_ESTRELAS, getEstrelas() + total - contadas);
      gravar(KEY_CONTADAS, total);
    }
  }

  function atualizarBadgesNaTela() {
    document.querySelectorAll("#estrelas-count, .estrelas-count").forEach(el => { el.textContent = getEstrelas(); });
    document.querySelectorAll("#saldo-mt-count, .saldo-mt-count").forEach(el => { el.textContent = getSaldoMT() + " MT"; });
  }

  // Troca X estrelas por Meticais (1 estrela = 5 MT)
  function trocarEstrelasPorMT(qtd) {
    const atuais = getEstrelas();
    if (qtd <= 0 || atuais < qtd) return false;
    gravar(KEY_ESTRELAS, atuais - qtd);
    gravar(KEY_SALDO_MT, getSaldoMT() + qtd * TAXA_CONVERSAO);
    atualizarBadgesNaTela();
    return true;
  }

  // Compra um item da loja usando Meticais
  function comprarItem(idItem, precoMT) {
    const saldo = getSaldoMT(), comprados = getComprados();
    if (comprados.includes(idItem) || saldo < precoMT) return false;
    gravar(KEY_SALDO_MT, saldo - precoMT);
    comprados.push(idItem);
    gravar(KEY_COMPRADOS, JSON.stringify(comprados));
    atualizarBadgesNaTela();
    return true;
  }

  // Carteira no canto superior, ao lado das estrelas
  function injetarCarteiraNoTopo() {
    if (document.getElementById("badge-carteira-global") || /loja\.html$/.test(location.pathname)) return;
    const estrela = document.querySelector(".estrelas-badge, #stars, #estrelas-count");
    const alvo = estrela && (estrela.closest(".estrelas-badge, #stars") || estrela.parentElement);
    const a = document.createElement("a");
    a.id = "badge-carteira-global";
    a.href = "loja.html";
    a.title = "Trocar pontos e comprar itens";
    a.style.cssText = "background:#DCFCE7;border:2px solid #22C55E;border-radius:20px;padding:5px 12px;font:800 15px system-ui;color:#15803D;text-decoration:none;display:inline-flex;align-items:center;gap:5px;box-shadow:0 3px 0 #86EFAC;margin-left:6px;white-space:nowrap";
    a.innerHTML = '💵 <span class="saldo-mt-count"></span>';
    if (alvo && alvo.parentElement) alvo.insertAdjacentElement("afterend", a);
    else { a.style.cssText += ";position:fixed;right:12px;bottom:16px;z-index:9999"; document.body.appendChild(a); }
  }

  // Actualiza na hora quando um jogo guarda estrelas (nesta página ou noutra)
  Storage.prototype.setItem = function (k, v) {
    setItemOriginal.call(this, k, v);
    if (k === "wk-niveis") { sincronizar(); setTimeout(atualizarBadgesNaTela, 0); }
  };
  window.addEventListener("storage", () => { sincronizar(); atualizarBadgesNaTela(); });

  function iniciar() { sincronizar(); injetarCarteiraNoTopo(); atualizarBadgesNaTela(); }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", iniciar); else iniciar();

  return { TAXA_CONVERSAO, getEstrelas, getSaldoMT, getComprados, trocarEstrelasPorMT, comprarItem, atualizarBadgesNaTela };
})();

/* Aviso "Já podes comprar!" quando as estrelas e os MT chegam para um brinquedo novo (uma vez por brinquedo). */
(function () {
  if (/loja\.html$/.test(location.pathname)) return;
  const BRINQUEDOS = [["bola", "a Bola", 200], ["carro", "o Carro", 35], ["lousa", "a Lousa", 50]];
  function ver() {
    const E = window.WykenwiEconomia;
    if (!E || !document.body || document.getElementById("wk-aviso")) return;
    if (window.WkPerfil && !window.WkPerfil.activo) return;
    const chave = "wk-avisados:" + ((window.WkPerfil && window.WkPerfil.activo && window.WkPerfil.activo.id) || window.name || "");
    let avisados = [];
    try { avisados = JSON.parse(localStorage.getItem(chave)) || []; } catch (e) {}
    const tem = E.getComprados(), total = E.getSaldoMT() + E.getEstrelas() * 5;
    const novo = BRINQUEDOS.find(([id, , preco]) => total >= preco && !avisados.includes(id) && !tem.includes(id) && !tem.includes("brinq_" + id));
    if (!novo) return;
    localStorage.setItem(chave, JSON.stringify(avisados.concat(novo[0])));
    const a = document.createElement("div");
    a.id = "wk-aviso";
    a.textContent = "🎉 Já podes comprar " + novo[1] + " na Loja!" + (E.getSaldoMT() < novo[2] ? " Troca as tuas ⭐ no banco." : "");
    a.style.cssText = "position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));z-index:100001;padding:16px;border-radius:20px;background:linear-gradient(90deg,#FDE047,#FACC15);color:#713F12;font:900 18px system-ui;text-align:center;box-shadow:0 0 24px #FDE047;pointer-events:none";
    document.body.appendChild(a);
    setTimeout(() => a.remove(), 4500);
  }
  setInterval(ver, 2500);
})();
