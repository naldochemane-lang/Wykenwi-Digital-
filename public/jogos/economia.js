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
  const gravar = (k, v) => { try { setItemOriginal.call(localStorage, k, v); } catch (e) {} };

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
