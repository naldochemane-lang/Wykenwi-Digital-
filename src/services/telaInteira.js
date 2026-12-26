// Ecrã inteiro em toda a app (como no jogo do carro): ao primeiro toque esconde a barra do telemóvel.
// Só em ecrãs de toque. Se a criança sair (gesto do sistema), volta a entrar no toque seguinte.
const emToque = () => window.matchMedia('(pointer: coarse)').matches;
const jaInteiro = () => window.matchMedia('(display-mode: fullscreen)').matches;

export function entrarTelaInteira() {
  try {
    if (!emToque() || jaInteiro() || document.fullscreenElement || document.webkitFullscreenElement) return;
    const el = document.documentElement;
    const pedir = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!pedir) return;
    const r = pedir.call(el, { navigationUI: 'hide' });
    if (r && r.catch) r.catch(() => {});
  } catch (e) { /* sem suporte */ }
}

export function iniciarTelaInteira() {
  document.addEventListener('click', entrarTelaInteira, true);
  document.addEventListener('touchend', entrarTelaInteira, true);
}

// Jogos dentro de iframes (mesma origem): um toque dentro do jogo também conta.
export function ligarTelaInteira(iframe) {
  try {
    const d = iframe && iframe.contentDocument;
    if (!d) return;
    d.addEventListener('click', entrarTelaInteira, true);
    d.addEventListener('touchend', entrarTelaInteira, true);
  } catch (e) { /* outra origem */ }
}
