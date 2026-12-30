// Ecrã inteiro em toda a app (como no jogo do carro): ao primeiro toque esconde a barra do telemóvel.
// Só em ecrãs de toque.
const emToque = () => window.matchMedia('(pointer: coarse)').matches;
const jaInteiro = () => window.matchMedia('(display-mode: fullscreen)').matches;

// O Chrome mostra o aviso "Para sair do ecrã inteiro, arraste..." de cada vez que um site entra em
// ecrã inteiro, e nenhuma página o consegue esconder. Por isso pedimos UMA só vez por abertura da app
// (se a criança sair, não voltamos a pedir). Na app instalada com "display: fullscreen" não há aviso.
let pedindo = false, jaEntrou = false;
export function entrarTelaInteira() {
  try {
    if (pedindo || jaEntrou || !emToque() || jaInteiro() || document.fullscreenElement || document.webkitFullscreenElement) return;
    const el = document.documentElement;
    const pedir = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!pedir) return;
    pedindo = true;
    const r = pedir.call(el, { navigationUI: 'hide' });
    if (r && r.then) r.then(() => { jaEntrou = true; pedindo = false; }).catch(() => { pedindo = false; });
    else { jaEntrou = true; pedindo = false; }
  } catch (e) { pedindo = false; }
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
