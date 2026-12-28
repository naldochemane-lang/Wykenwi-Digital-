/* Estrada em perspectiva. Cenário: medmgames (Sketchfab), CC BY 4.0 */
window.ESTRADA = (() => {
  const S0 = .28;                                              // largura ao fundo (1 = junto ao carro)
  const jogo = document.getElementById('jogo'), pista = document.getElementById('pista');
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
  jogo.prepend(cv);
  let dist = 0, tiras = [];
  // as árvores vêm das tiras que já estão no estrada.css
  ['.berma', '.berma.d'].forEach((sel, i) => {
    const el = document.querySelector(sel);
    const m = getComputedStyle(el, '::before').backgroundImage.match(/url\("?(.*?)"?\)/);
    if (m) { const im = new Image(); im.onload = () => desenhar(0); im.src = m[1]; tiras[i] = im; }
  });
  const escala = t => S0 / (1 - (1 - S0) * t);                 // t: 0 = horizonte, 1 = fundo do ecrã
  const horizonte = () => pista.clientHeight * .08;
  function ponto(x, y) {                                       // lugar plano -> lugar no ecrã
    const W = pista.clientWidth, H = pista.clientHeight, s = escala(y / H), h = horizonte();
    return { x: W / 2 + (x - W / 2) * s, y: h + (H - h) * (s - S0) / (1 - S0), s };
  }
  function faixa(a, b, t1, t2, cor) {                          // trapézio; a e b medidos em larguras da estrada
    const W = pista.clientWidth, H = pista.clientHeight, e = pista.offsetLeft;
    const p = [ponto(a * W, t1 * H), ponto(b * W, t1 * H), ponto(b * W, t2 * H), ponto(a * W, t2 * H)];
    g.fillStyle = cor; g.beginPath(); p.forEach(q => g.lineTo(q.x + e, q.y)); g.fill();
  }
  function desenhar(passo) {
    const w = jogo.clientWidth, h = jogo.clientHeight, H = pista.clientHeight, W = pista.clientWidth;
    if (!w || !H) return;
    const d = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    dist += passo / H;
    g.fillStyle = '#2F8F3F'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#BAE6FD'; g.fillRect(0, 0, w, horizonte());
    faixa(0, 1, 0, 1.05, '#2B2B2D');
    const P = .14;                                             // comprimento de um traço + intervalo
    for (let t = dist % P - P; t < 1.05; t += P) {
      const a = Math.max(0, t), b = Math.max(0, t + P / 2);
      [1 / 3, 2 / 3].forEach(x => faixa(x - .007, x + .007, a, b, '#F8F8F8'));
      const meio = Math.max(0, t + P);
      [[-.04, 0], [1, 1.04]].forEach(([i, f]) => { faixa(i, f, a, b, '#D7192B'); faixa(i, f, b, meio, '#F8F8F8'); });
    }
    faixa(0, .016, 0, 1.05, '#E8B14C'); faixa(.984, 1, 0, 1.05, '#E8B14C');
    const Q = .2, n0 = Math.floor(dist / Q);                   // árvores e casas, de longe para perto
    for (let k = 0; k < 7; k++) {
      const n = n0 - k + 1, t = dist - n * Q;
      if (t < 0 || t > 1.15) continue;
      tiras.forEach((im, lado) => {
        if (!im || !im.complete) return;
        const p = ponto(lado ? W * 1.16 : -W * .16, t * H), L = W * .22 * p.s, A = L * 150 / 88;
        g.drawImage(im, 0, ((n % 6 + 6) % 6) * 150, 88, 150, p.x + pista.offsetLeft - L / 2, p.y - A * .85, L, A);
      });
    }
  }
  return { ponto, desenhar };
})();
