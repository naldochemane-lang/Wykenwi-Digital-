(function () {
  "use strict";
  const $ = i => document.getElementById(i);
  const pista = $("pista"), cv = $("cv"), g = cv.getContext("2d"), mapa = $("mapa"), gm = mapa.getContext("2d");

  /* ---------- imagens ---------- */
  const IMG = {};
  const carregar = (nome, src) => { const i = new Image(); i.src = src; IMG[nome] = i; };
  carregar("hor", HOR64);
  for (const k in SPR64) carregar(k, "data:image/webp;base64," + SPR64[k]);
  const EMO = {};
  function emoji(ch) {                       // emoji -> imagem (desenha-se muito mais depressa)
    if (EMO[ch]) return EMO[ch];
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"); x.font = '104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 64, 70);
    return (EMO[ch] = c);
  }

  /* ---------- constantes do motor ---------- */
  const SEG = 200, LARG = 2800, FOV = 100, CAMH = 1000, VER = 160, RUMBLE = 3, LANES = 2;
  const DEPTH = 1 / Math.tan((FOV / 2) * Math.PI / 180), PLAYERZ = CAMH * DEPTH;
  const BASEV = SEG * 60 * 0.85;
  /* cada carro é mais rápido que o anterior (km/h no velocímetro) */
  const VMAX = { "": 120, hatch: 135, sedan: 150, wagon: 160, mini: 165, suv: 175, offroad: 180, pickup: 185, coupe: 210, sport: 240, goblin: 270 };
  let MAXV, ACEL, TRAVAO, DESAC, FORA, FORALIM, RE;
  function aplicarCarro(id) {
    MAXV = BASEV * (VMAX[id] || 120) / 120;
    ACEL = MAXV / 4.5; TRAVAO = -MAXV * 0.9; DESAC = -MAXV / 5; FORA = -MAXV * 0.95; FORALIM = MAXV / 4; RE = -MAXV * 0.3;
  }
  aplicarCarro("");
  const CENTRIF = 0.2, FOGO = 4;
  const COR = {
    claro: { estrada: "#2B2B2D", relva: "#2F8F3F", kerb: "#D7192B", faixa: "#F8F8F8" },
    escuro: { estrada: "#252527", relva: "#278036", kerb: "#FFFFFF", faixa: null },
  };
  const AMARELO = "#E8B14C", NEVOA = "#C9B49A";

  /* ---------- traçado: todas as curvas e sentidos ----------
     [nome, nº de segmentos, volta em graus (+ direita / − esquerda), desnível em segmentos] */
  const SECCOES = [
    ["recta de partida", 50, 0, 0],
    ["curva suave à direita", 60, 35, 8],
    ["curva suave à esquerda", 60, -35, 8],
    ["S: direita", 45, 45, -4],
    ["S: esquerda", 45, -45, -4],
    ["descida em recta", 60, 0, -14],
    ["curva fechada à esquerda", 70, -70, 0],
    ["recta", 40, 0, 8],
    ["GANCHO À DIREITA", 100, 180, 0],
    ["subida em recta", 55, 0, 18],
    ["curva larga à esquerda", 80, -50, -12],
    ["S rápido: direita", 40, 40, 8],
    ["S rápido: esquerda", 40, -40, -8],
    ["GANCHO À ESQUERDA", 100, -180, 0],
    ["recta", 40, 0, 0],
    ["curva aberta à direita", 80, 150, -12],
  ];
  const KMAP = 0.5625;                                   // graus por (curva × segmento) — usado no mapa
  const PERF = [0.3, 0.4, 0.3];                          // entrada, manutenção, saída da curva
  let soma = SECCOES.reduce((s, x) => s + x[2], 0);
  const alvo = soma > 0 ? 360 : -360;                    // volta completa: o circuito fecha-se
  let resto = alvo - soma;
  if (Math.abs(resto) > 1) {
    const nc = Math.ceil(Math.abs(resto) / 120), p = resto / nc;                  // curvas longas iguais, sem exagerar
    for (let i = 0; i < nc; i++) { SECCOES.push(["recta", 30, 0, 0]); SECCOES.push([p > 0 ? "curva longa à direita" : "curva longa à esquerda", 90, p, i % 2 ? 6 : -6]); }
  }
  let dh = SECCOES.reduce((s, x) => s + x[3], 0);
  SECCOES.push(["regresso à partida", 40, 0, -dh]);      // a altura volta ao zero: sem salto na meta

  let segs = [], info = [], tamanho = 0;
  const ease = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5);
  const easeIn = (a, b, p) => a + (b - a) * p * p;
  const ultimoY = () => segs.length ? segs[segs.length - 1].p2.world.y : 0;
  function addSeg(curva, y) {
    const n = segs.length;
    segs.push({ index: n, curva, sprites: [], cor: Math.floor(n / RUMBLE) % 2 ? COR.escuro : COR.claro,
      p1: { world: { y: ultimoY(), z: n * SEG }, camera: {}, screen: {} }, p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function construir() {
    segs = []; info = [];
    for (const [nome, n, th, h] of SECCOES) {
      const ini = segs.length, e = Math.round(n * PERF[0]), s = Math.round(n * PERF[2]), m = n - e - s;
      const c = th / (KMAP * (PERF[0] / 3 + PERF[1] + PERF[2] / 2) * n);       // curva que dá exactamente "th" graus
      const y0 = ultimoY(), y1 = y0 + h * SEG;
      for (let i = 0; i < e; i++) addSeg(easeIn(0, c, i / e), ease(y0, y1, i / n));
      for (let i = 0; i < m; i++) addSeg(c, ease(y0, y1, (e + i) / n));
      for (let i = 0; i < s; i++) addSeg(ease(c, 0, i / s), ease(y0, y1, (e + m + i) / n));
      info.push({ nome, ini, n, th });
    }
    tamanho = segs.length * SEG;
  }
  construir();

  /* ---------- mapa do circuito (vista de cima) ---------- */
  let pts = [];
  (function mapaPista() {
    let ang = -90, x = 0, y = 0; pts = [];
    for (const s of segs) { ang += s.curva * KMAP; x += Math.cos(ang * Math.PI / 180) * 10; y += Math.sin(ang * Math.PI / 180) * 10; pts.push([x, y]); }
    const gx = x, gy = y, N = pts.length;                // fecha o circuito espalhando o erro de fecho
    pts = pts.map((p, i) => [p[0] - gx * i / N, p[1] - gy * i / N]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    const S = 84, pad = 8, k = Math.min((S - 2 * pad) / (x1 - x0), (S - 2 * pad) / (y1 - y0));
    const ox = (S - (x1 - x0) * k) / 2 - x0 * k, oy = (S - (y1 - y0) * k) / 2 - y0 * k;
    pts = pts.map(p => [p[0] * k + ox, p[1] * k + oy]);
  })();
  const baseMapa = document.createElement("canvas"); baseMapa.width = baseMapa.height = 84;
  (function () {
    const b = baseMapa.getContext("2d"); b.lineJoin = b.lineCap = "round";
    b.beginPath(); pts.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath();
    b.strokeStyle = "#0b1220"; b.lineWidth = 7; b.stroke(); b.strokeStyle = "#94A3B8"; b.lineWidth = 4.5; b.stroke();
    b.strokeStyle = AMARELO; b.lineWidth = 1; b.setLineDash([3, 3]); b.stroke(); b.setLineDash([]);
    b.fillStyle = "#fff"; b.fillRect(pts[0][0] - 4, pts[0][1] - 1.5, 8, 3);       // meta
  })();

  /* ---------- sprites ---------- */
  // w = largura no mundo; obst = obstáculo; item = apanha-se; subir = altura acima do chão
  const SP = {
    estrela: { emo: "⭐", w: 380, item: 1, subir: 150 },
    cone: { img: "cones", w: 500, obst: 1 },
    barreira: { img: "barreira", w: 1050, obst: 1 },
    seta: { img: "seta", w: 900 }, aviso: { img: "aviso", w: 900 }, kmh60: { img: "kmh60", w: 800 },
    stop: { img: "stop", w: 800 }, semaforo: { img: "semaforo", w: 440 }, entrada: { img: "entrada", w: 800 },
    palma: { emo: "🌴", w: 2400 }, arvore: { emo: "🌳", w: 2200 }, flor: { emo: "🌺", w: 700 },
  };
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const addSprite = (n, tipo, off, extra) => { const s = segs[((n % segs.length) + segs.length) % segs.length]; const o = Object.assign({ tipo, off, vivo: true }, extra || {}); s.sprites.push(o); return o; };

  function povoar() {
    segs.forEach(s => s.sprites = []);
    // árvores e flores ao longo da estrada
    for (let n = 2; n < segs.length; n += 3) {
      const lado = Math.random() < 0.5 ? -1 : 1;
      addSprite(n, Math.random() < 0.62 ? "palma" : "arvore", lado * R(2.2, 4.2));
      if (Math.random() < 0.18) addSprite(n, "flor", -lado * R(1.6, 2.6));
    }
    // sinais: setas antes das curvas, aviso antes dos ganchos
    for (const s of info) {
      if (Math.abs(s.th) >= 30) {
        const lado = Math.sign(s.th), mir = lado < 0;
        addSprite(s.ini - 28, "seta", lado * 1.55, { esp: mir });
        addSprite(s.ini - 14, "seta", lado * 1.55, { esp: mir });
        if (Math.abs(s.th) >= 150) { addSprite(s.ini - 55, "aviso", -lado * 1.5); addSprite(s.ini - 55, "aviso", lado * 1.5); addSprite(s.ini - 42, "kmh60", lado * 1.55); }
        addSprite(s.ini + Math.round(s.n * 0.5), "barreira", lado * 1.45, { decor: 1 }); // protecção no lado de fora da curva
      }
    }
    addSprite(6, "stop", 1.5); addSprite(6, "semaforo", -1.55); addSprite(2, "entrada", -1.6);
    // estrelas (em fila) e obstáculos
    for (let n = 28; n < segs.length - 10; n += 20) {
      const f = pick([-0.55, 0, 0.55]);
      for (let k = 0; k < 4; k++) addSprite(n + k * 3, "estrela", f);
      if (Math.random() < 0.25) addSprite(n + 11 + Math.floor(R(0, 5)), pick(["cone", "cone", "barreira"]), pick([-0.55, 0, 0.55].filter(v => v !== f)));
    }
  }

  /* ---------- estado do jogo ---------- */
  const teclas = {}; let jogando = false, recorde = 0;
  let volante = 0, corpo = 0, pos = 0, vel = 0, px = 0, salto = 0, pontos = 0, resta = 60, ceuX = 0, batida = 0, ultimaSeg = 0, antes = 0, tempoAnim = 0;
  try { recorde = +localStorage.getItem("rc-recorde") || 0; } catch (e) {}
  $("rec").textContent = recorde;
  const motor = new Audio(MEDIA[0]); motor.loop = true; motor.volume = 0.45;
  let ac;
  function som(f1, f2, dur, tipo = "triangle") {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime;
      o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.setValueAtTime(f2, t + dur / 2);
      gn.gain.setValueAtTime(0.4, t); gn.gain.exponentialRampToValueAtTime(0.01, t + dur);
      o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + dur); } catch (e) {}
  }

  const segDe = z => segs[Math.floor(((z % tamanho) + tamanho) % tamanho / SEG)];
  const interp = (a, b, p) => a + (b - a) * p;
  function ajustar() {
    const d = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(pista.clientWidth * d); cv.height = Math.round(pista.clientHeight * d);
    g.imageSmoothingQuality = "high";
  }
  window.addEventListener("resize", ajustar); ajustar();

  /* ---------- desenho ---------- */
  function pol(x1, y1, x2, y2, x3, y3, x4, y4, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function projectar(p, camX, camY, camZ, W, H, cy) {
    p.camera.x = (p.world.x || 0) - camX; p.camera.y = p.world.y - camY; p.camera.z = p.world.z - camZ;
    const e = DEPTH / p.camera.z; p.screen.scale = e;
    p.screen.x = Math.round(W / 2 + e * p.camera.x * W / 2);
    p.screen.y = Math.round(cy - e * p.camera.y * H / 2);
    p.screen.w = Math.round(e * LARG * W / 2);
  }
  function segmento(W, x1, y1, w1, x2, y2, w2, nevoa, cor) {
    const r1 = w1 / Math.max(6, 2 * LANES), r2 = w2 / Math.max(6, 2 * LANES);
    g.fillStyle = cor.relva; g.fillRect(0, y2, W, y1 - y2);
    pol(x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, cor.kerb);
    pol(x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, cor.kerb);
    pol(x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, cor.estrada);
    const e1 = w1 / 36, e2 = w2 / 36;                                           // linhas amarelas nas bordas
    pol(x1 - w1 + e1, y1, x1 - w1 + e1 * 3, y1, x2 - w2 + e2 * 3, y2, x2 - w2 + e2, y2, AMARELO);
    pol(x1 + w1 - e1 * 3, y1, x1 + w1 - e1, y1, x2 + w2 - e2, y2, x2 + w2 - e2 * 3, y2, AMARELO);
    if (cor.faixa) {                                                            // tracejado branco ao centro
      const l1 = w1 / 40, l2 = w2 / 40;
      pol(x1 - l1, y1, x1 + l1, y1, x2 + l2, y2, x2 - l2, y2, cor.faixa);
    }
    if (nevoa < 1) { g.globalAlpha = 1 - nevoa; g.fillStyle = NEVOA; g.fillRect(0, y2, W, y1 - y2); g.globalAlpha = 1; }
  }
  function desenharSprite(W, s, escalaSeg, spriteX, spriteY, clip, t) {
    const d = SP[s.tipo]; if (!d) return;
    const im = d.emo ? emoji(d.emo) : IMG[d.img]; if (!im || !(im.width || im.naturalWidth)) return;
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    const dw = d.w * escalaSeg * W / 2, dh = dw * ih / iw;
    if (dw < 2) return;
    let y = spriteY - dh - (d.subir || 0) * escalaSeg * W / 2;
    if (d.item) y -= Math.sin(t * 5 + s.off * 4) * dh * 0.06;
    const x = spriteX - dw / 2;
    const corte = Math.max(0, y + dh - clip);
    if (corte >= dh) return;
    g.save();
    if (corte) { g.beginPath(); g.rect(0, 0, W, clip); g.clip(); }
    if (s.esp) { g.translate(spriteX, 0); g.scale(-1, 1); g.drawImage(im, -dw / 2, y, dw, dh); }
    else g.drawImage(im, x, y, dw, dh);
    g.restore();
  }
  function rodasFrente(cx, cy, w, alt) {             // espreitam atrás da carroçaria quando viras
    const foto = IMG["hd_" + escolhido], temFoto = foto && foto.naturalWidth;
    const fw = temFoto ? w * 1.35 : w, fh = temFoto ? fw * foto.naturalHeight / foto.naturalWidth : w * 0.6;
    const vira = Math.abs(volante);
    if (vira < 0.05) return;
    for (const lado of [-1, 1]) {
      const rw = fw * (0.09 + 0.07 * vira), rh = fh * 0.34;
      g.save(); g.translate(cx + lado * fw * 0.4 + volante * fw * 0.15, cy - alt - fh * 0.42); g.rotate(volante * 0.32);
      g.fillStyle = "#0b0b0b"; g.beginPath(); g.roundRect(-rw / 2, -rh / 2, rw, rh, rw * 0.35); g.fill();
      g.fillStyle = "#9CA3AF"; g.beginPath(); g.ellipse(volante * rw * 0.12, 0, rw * 0.22 * vira, rh * 0.3, 0, 0, 7); g.fill();
      g.restore();
    }
  }
  function carroTraseiro(cx, cy, w, inclina, alt, trava) {
    if (M3D.desenhar(g, escolhido || "compact", cx, cy - alt, w * 1.35, volante, corpo, vel / MAXV, tempoAnim, inclina)) return;
    const h = w * 0.66;
    let foto = IMG["hd_" + escolhido] || IMG["pista_" + escolhido];
    // nas curvas mostra um pouco do lado do carro
    if (escolhido === "goblin" && Math.abs(volante) > 0.3) foto = IMG["pista_goblin" + (volante > 0 ? "_d" : "_e")] || foto;
    if (foto && foto.naturalWidth) {   // o carro comprado: a própria fotografia, recortada
      const fw = w * (["goblin", "azul", "vermelho", "roxo", "branco"].includes(escolhido) ? 1.35 : 1.5), fh = fw * foto.naturalHeight / foto.naturalWidth;
      g.save(); g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(cx, cy, fw * 0.45, h * 0.12, 0, 0, 7); g.fill();
      g.translate(cx, cy - alt); g.rotate(inclina); g.transform(1, 0, -corpo * 0.14, 1, 0, 0); g.drawImage(foto, -fw / 2, -fh * 0.92, fw, fh); g.restore(); return;
    }
    g.save();
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(cx, cy + h * 0.05, w * (0.52 - alt * 0.0006), h * 0.12, 0, 0, 7); g.fill();
    g.translate(cx, cy - alt); g.rotate(inclina);
    const rr = (x, y, ww, hh, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); };
    rr(-w * 0.53, -h * 0.40, w * 0.17, h * 0.44, w * 0.04, "#0d0d0d"); rr(w * 0.36, -h * 0.40, w * 0.17, h * 0.44, w * 0.04, "#0d0d0d");     // rodas
    const gr = g.createLinearGradient(0, -h * 0.9, 0, 0); gr.addColorStop(0, cor()); gr.addColorStop(1, cor());
    rr(-w * 0.47, -h * 0.58, w * 0.94, h * 0.58, w * 0.11, gr);                                  // carroçaria
    rr(-w * 0.34, -h * 0.98, w * 0.68, h * 0.46, w * 0.13, cor());                           // cabine
    g.fillStyle = "#7DD3FC"; g.beginPath(); g.roundRect(-w * 0.27, -h * 0.90, w * 0.54, h * 0.30, w * 0.08); g.fill();    // vidro
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(-w * 0.22, -h * 0.88); g.lineTo(-w * 0.06, -h * 0.88); g.lineTo(-w * 0.16, -h * 0.62); g.lineTo(-w * 0.25, -h * 0.62); g.fill();
    const luz = trava ? "#FF1E1E" : "#B3151B";
    rr(-w * 0.44, -h * 0.40, w * 0.2, h * 0.12, w * 0.03, luz); rr(w * 0.24, -h * 0.40, w * 0.2, h * 0.12, w * 0.03, luz);          // luzes
    if (trava) { g.shadowColor = "#FF2D2D"; g.shadowBlur = w * 0.15; rr(-w * 0.44, -h * 0.40, w * 0.2, h * 0.12, w * 0.03, luz); rr(w * 0.24, -h * 0.40, w * 0.2, h * 0.12, w * 0.03, luz); g.shadowBlur = 0; }
    rr(-w * 0.16, -h * 0.26, w * 0.32, h * 0.13, w * 0.02, "#FACC15");                           // matrícula
    g.fillStyle = "#1E293B"; g.font = `800 ${h * 0.1}px system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MZ", 0, -h * 0.195);
    rr(-w * 0.47, -h * 0.07, w * 0.94, h * 0.09, w * 0.03, "#1F2937");                           // pára-choques
    g.restore();
  }

  /* fotos direitas e nítidas usadas na pista */
  const HD = {};
  for (const id in HD) carregar("hd_" + id, HD[id]);

  /* ---------- efeitos de movimento ---------- */
  /* posição dos escapes em cada foto: [x1, x2] em fracção da largura, y em fracção da altura */
  const ESCAPES = { goblin: [-0.14, 0.14, -0.4], "": [-0.14, 0.14, -0.46], hatch: [-0.14, 0.14, -0.46], sedan: [-0.14, 0.14, -0.46], wagon: [-0.14, 0.14, -0.46], mini: [-0.14, 0.14, -0.46], suv: [-0.14, 0.14, -0.46], offroad: [-0.14, 0.14, -0.46], pickup: [-0.14, 0.14, -0.46], coupe: [-0.14, 0.14, -0.46], sport: [-0.14, 0.14, -0.46], vermelho: [-0.19, 0.19, -0.37], azul: [-0.23, 0.23, -0.39], roxo: [-0.2, 0.2, -0.37], branco: [-0.38, 0.38, -0.1] };
  function riscos(W, H, vp) {                       // linhas de velocidade a fugir do horizonte
    if (vp < 0.25) return;
    g.save(); g.lineCap = "round"; g.lineWidth = Math.max(1, W * 0.005);
    for (let i = 0; i < 28; i++) {
      const a = i * 2.399, p = (tempoAnim * (0.9 + vp) + i * 0.137) % 1;
      const r = W * (0.45 + p * 0.6), c = W * 0.25 * vp * p;
      const x = Math.cos(a), y = Math.sin(a) * 1.3;
      g.strokeStyle = "rgba(255,255,255," + (vp * p * 0.7).toFixed(3) + ")";
      g.beginPath(); g.moveTo(W / 2 + x * r, H * 0.45 + y * r); g.lineTo(W / 2 + x * (r + c), H * 0.45 + y * (r + c)); g.stroke();
    }
    g.restore();
  }
  function rasto(cx, cy, w, alt, vp) {              // fogo nos escapes, fumo ao travar, pó na relva
    const foto = IMG["hd_" + escolhido] || IMG["pista_" + escolhido];
    const fw = w * 1.35, fh = foto && foto.naturalWidth ? fw * foto.naturalHeight / foto.naturalWidth : w * 0.6;
    const [a, b, ey] = ESCAPES[escolhido || ""] || [-0.18, 0.18, -0.1];
    const bola = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
    g.save();
    if ((teclas.gas || turbo) && vel > 0) for (const ex of [a, b]) {
      const x = cx + ex * fw, y = cy - alt + ey * fh, t = w * (0.035 + 0.012 * Math.sin(tempoAnim * 50 + ex * 20));
      bola(x, y + t * 0.6, t * 1.5, "rgba(255,110,0,.55)"); bola(x, y + t * 0.3, t, "rgba(255,200,40,.85)"); bola(x, y, t * 0.45, "#fff");
    }
    const relva = (px < -1 || px > 1) && Math.abs(vp) > 0.05, trava = teclas.re && vel > MAXV * 0.15;
    if ((relva || trava || vp > 0.6) && !alt) for (const lado of [-1, 1]) for (let i = 0; i < 6; i++) {
      const p = (tempoAnim * 2.5 + i / 6) % 1;
      const forca = relva || trava ? 0.6 : 0.22;
      bola(cx + lado * w * (0.48 + p * 0.3), cy - p * w * 0.1, w * (0.03 + p * 0.09),
        (relva ? "rgba(150,110,60," : "rgba(225,225,225,") + (forca * (1 - p)).toFixed(3) + ")");
    }
    g.restore();
  }

  function desenhar(dt) {
    const W = cv.width, H = cv.height, cy = H * 0.4;
    const base = segDe(pos), pBase = (pos % SEG) / SEG, segJ = segDe(pos + PLAYERZ), pJ = ((pos + PLAYERZ) % SEG) / SEG;
    const jy = interp(segJ.p1.world.y, segJ.p2.world.y, pJ);
    // céu (parallax com as curvas)
    const hh = Math.max(40, cy + 6);
    g.fillStyle = "#7EC3EE"; g.fillRect(0, 0, W, cy + 4);
    const im = IMG.hor;
    if (im && im.naturalWidth) { const escala = hh / im.naturalHeight, lw = im.naturalWidth * escala; let x0 = -((ceuX * escala * 0.5) % lw); if (x0 > 0) x0 -= lw; for (let x = x0; x < W; x += lw) g.drawImage(im, x, 0, lw + 1, hh); }
    let maxy = H, x = 0, dx = -(base.curva * pBase);
    for (let n = 0; n < VER; n++) {
      const s = segs[(base.index + n) % segs.length], looped = s.index < base.index;
      s.nevoa = 1 / Math.pow(Math.E, (n / VER) * (n / VER) * FOGO); s.clip = maxy;
      projectar(s.p1, px * LARG - x, jy + CAMH, pos - (looped ? tamanho : 0), W, H, cy);
      projectar(s.p2, px * LARG - x - dx, jy + CAMH, pos - (looped ? tamanho : 0), W, H, cy);
      x += dx; dx += s.curva;
      if (s.p1.camera.z <= DEPTH || s.p2.screen.y >= s.p1.screen.y || s.p2.screen.y >= maxy) continue;
      segmento(W, s.p1.screen.x, s.p1.screen.y, s.p1.screen.w, s.p2.screen.x, s.p2.screen.y, s.p2.screen.w, s.nevoa, s.cor);
      maxy = s.p1.screen.y;
    }
    for (let n = VER - 1; n > 0; n--) {
      const s = segs[(base.index + n) % segs.length];
      for (const sp of s.sprites) {
        if (!sp.vivo) continue;
        const e = s.p1.screen.scale, sx = s.p1.screen.x + (e * sp.off * LARG * W / 2);
        desenharSprite(W, sp, e, sx, s.p1.screen.y, s.clip, tempoAnim);
      }
      if (s === segJ) {                                                                 // o carro fica no meio da cena
        const alt = Math.sin(salto * Math.PI) * W * 0.11, vib = (vel > 0 ? Math.sin(tempoAnim * 40) * (vel / MAXV) * W * 0.002 : 0);
        const inc = corpo * 0.05 * Math.min(1, vel / MAXV * 2) + (batida > 0 ? Math.sin(tempoAnim * 60) * 0.12 : 0);
        riscos(W, H, Math.max(0, vel / MAXV)); carroTraseiro(W / 2, H * 0.9 + vib, W * 0.3, inc, alt, !!teclas.re); rasto(W / 2, H * 0.9 + vib, W * 0.3, alt, vel / MAXV);
      }
    }
    // faísca de batida
    if (batida > 0) { g.fillStyle = `rgba(255,60,60,${batida * 0.35})`; g.fillRect(0, 0, W, H); }
    // mapa
    gm.clearRect(0, 0, 84, 84); gm.drawImage(baseMapa, 0, 0);
    const i = Math.floor(((pos + PLAYERZ) % tamanho) / SEG) % pts.length, p = pts[i];
    gm.fillStyle = "#EF4444"; gm.strokeStyle = "#fff"; gm.lineWidth = 1.6; gm.beginPath(); gm.arc(p[0], p[1], 3.6, 0, 7); gm.fill(); gm.stroke();
  }

  /* ---------- aviso de curva ---------- */
  function dica() {
    const s = segDe(pos + PLAYERZ + SEG * 28), c = s.curva, k = Math.abs(c);
    const el = $("dica"); let t = "";
    if (k > 3.4) t = c > 0 ? "↪️ Gancho à direita!" : "↩️ Gancho à esquerda!";
    else if (k > 1.2) t = c > 0 ? "➡️ Curva à direita" : "⬅️ Curva à esquerda";
    if (k > 2.6 && vel > MAXV * 0.65) t += " · abranda!";
    el.textContent = t; el.style.opacity = t ? 1 : 0;
  }


  /* ---------- garagem: carros comprados com os MT da carteira ---------- */
  const CARROS = [["hatch", "Hatchback", 150, "#2563EB"], ["sedan", "Sedan", 200, "#2563EB"], ["wagon", "Carrinha", 250, "#2563EB"], ["mini", "Monovolume", 300, "#2563EB"], ["suv", "SUV", 350, "#2563EB"], ["offroad", "Todo-o-terreno", 400, "#2563EB"], ["pickup", "Pickup", 450, "#2563EB"], ["coupe", "Coupé", 500, "#2563EB"], ["sport", "Desportivo", 600, "#2563EB"], ["goblin", "V12 Goblin", 700, "#111827"]];
  const E = window.WykenwiEconomia, garagem = $("garagem");
  let escolhido = "";
  try { escolhido = localStorage.getItem("rc-carro") || ""; } catch (e) {}
  const cor = () => (CARROS.find(c => c[0] === escolhido) || [0, 0, 0, "#DC2626"])[3];
  const FOTOS = {}; const FOTO = id => FOTOS[id];
  M3D.carregar(DADOS3D, fotos => {
    Object.assign(FOTOS, fotos);
    for (const [id, nome] of CARROS) document.querySelectorAll('img[alt="' + nome + '"]').forEach(i => i.src = FOTOS[id]);
  });
  /* V12 Goblin: imagens feitas a partir do modelo 3D (ollitei, Sketchfab, CC BY 4.0) */
  FOTOS.goblin = MEDIA[1];
  carregar("pista_goblin", MEDIA[2]);
  carregar("pista_goblin_e", MEDIA[3]);
  carregar("pista_goblin_d", MEDIA[4]);

  
  const TRAS = {};
  for (const id in TRAS) carregar("pista_" + id, TRAS[id]);
  const PISTA = {};
  for (const id in PISTA) carregar("pista_" + id, PISTA[id]);
  carregar("tras", MEDIA[5]);
  /* cada perfil guarda o que equipou e as suas medalhas */
  const PF = k => k + ":" + ((window.WkPerfil && window.WkPerfil.activo && window.WkPerfil.activo.id) || "");
  let rc = { cor: "", off: {}, med: {}, dia: "", seguidos: 0 };
  try { Object.assign(rc, JSON.parse(localStorage.getItem(PF("rc-extra")))); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(PF("rc-extra"), JSON.stringify(rc)); } catch (e) {} };
  const CORES = [["", "Original", "#E2E8F0", 0], ["verm", "Vermelho", "#DC2626", 30], ["azul", "Azul", "#2563EB", 30], ["verde", "Verde", "#16A34A", 30], ["amar", "Amarelo", "#FACC15", 30], ["rosa", "Rosa", "#EC4899", 30], ["roxo", "Roxo", "#7C3AED", 30]];
  const EXTRAS = [["buzina", "📯 Buzina de camião", 50, "Faz FOOOM!"], ["pneus", "🛞 Pneus de corrida", 100, "Agarram melhor nas curvas"], ["turbo", "🚀 Turbo", 150, "3 segundos a toda a velocidade"]];
  const MEDALHAS = [["primeira", "🏁", "Primeira corrida"], ["dez", "⭐", "10 estrelas numa corrida"], ["vinte", "🌟", "25 estrelas numa corrida"], ["limpa", "🛡️", "Sem bater (5 estrelas)"], ["dias", "📅", "3 dias seguidos"], ["colec", "🏆", "3 carros comprados"]];
  const equipado = id => E.getComprados().includes("rc_" + id) && !rc.off[id];
  const pintar = () => { const c = CORES.find(c => c[0] === rc.cor && c[0] && E.getComprados().includes("rc_cor_" + c[0])); M3D.pintar(c ? [1, 3, 5].map(i => parseInt(c[2].slice(i, i + 2), 16) / 255) : null); };
  function medalha(id) { if (rc.med[id]) return ""; rc.med[id] = 1; guardar(); const m = MEDALHAS.find(m => m[0] === id); return "<br>Nova medalha: " + m[1] + " " + m[2]; }
  /* ---------- garagem em salão de exposição ---------- */
  let ver = null, painel = "", anguloMontra = Math.PI + 0.75;
  function mostrarGaragem() {
    jogando = false; motor.pause(); $("dica").style.opacity = 0;
    const saldo = E.getSaldoMT(), meus = E.getComprados(); pintar();
    if (garagem.style.display !== "flex") { ver = escolhido; painel = ""; }
    garagem.style.display = "flex"; garagem.innerHTML = "";
    const novo = (pai, tag, classe, html) => { const d = document.createElement(tag); if (classe) d.className = classe; if (html) d.innerHTML = html; pai.appendChild(d); return d; };
    const botao = (pai, html, fazer, classe, fora, rotulo) => { const b = novo(pai, "button", classe, html); b.onclick = fazer; b.disabled = !!fora; if (rotulo) b.setAttribute("aria-label", rotulo); return b; };
    const feito = () => { som(523, 880, 0.3); mostrarGaragem(); };
    const jogar = () => { garagem.style.display = "none"; $("aviso").style.display = "flex"; };
    const todos = [["compact", "Compacto", 0], ...CARROS];
    let n = Math.max(0, todos.findIndex(c => c[0] === (ver || "compact")));
    const [id, nome, preco] = todos[n], tem = !preco || meus.includes("carro_" + id);
    const mudar = d => { ver = todos[(n + d + todos.length) % todos.length][0]; mostrarGaragem(); };

    const topo = novo(garagem, "div", "topo");
    botao(topo, "↩", jogar, "", false, "Voltar");
    botao(topo, "🏅 " + Object.keys(rc.med).length + "/" + MEDALHAS.length, () => { painel = painel === "medalhas" ? "" : "medalhas"; mostrarGaragem(); }, "", false, "Medalhas");
    novo(topo, "div", "saldo", "🪙 " + saldo + " MT");

    const palco = novo(garagem, "div", "palco");
    novo(palco, "div", "nome", "<b>" + nome + "</b><br>⚡ " + VMAX[id === "compact" ? "" : id] + " km/h" + (tem ? "" : " · " + preco + " MT"));
    {
      const tela = novo(palco, "canvas", "exposto"); tela.width = tela.height = 640;
      const ctx = tela.getContext("2d");
      const desenharCarro = () => { if (tela.isConnected && !M3D.expor(ctx, id, anguloMontra)) setTimeout(desenharCarro, 200); };
      desenharCarro();
      let x0 = null;                       // arrastar com o dedo roda o carro
      tela.onpointerdown = e => { x0 = e.clientX; tela.setPointerCapture(e.pointerId); };
      tela.onpointermove = e => { if (x0 === null) return; anguloMontra -= (e.clientX - x0) * 0.012; x0 = e.clientX; desenharCarro(); };
      tela.onpointerup = tela.onpointercancel = () => { x0 = null; };
      if (id === "goblin") novo(palco, "small", "", "Modelo 3D de ollitei (Sketchfab), CC BY 4.0");
    }
    botao(palco, "❮", () => mudar(-1), "seta esquerda", false, "Carro anterior");
    botao(palco, "❯", () => mudar(1), "seta direita", false, "Carro seguinte");

    if (painel === "medalhas") novo(garagem, "div", "gaveta", MEDALHAS.map(([m, e, t]) => "<div style='opacity:" + (rc.med[m] ? 1 : 0.4) + "'>" + (rc.med[m] ? e : "🔒") + " " + t + "</div>").join(""));
    if (painel === "cor") {
      const g_ = novo(garagem, "div", "gaveta tintas");
      if (id === "goblin") novo(g_, "div", "", "O V12 Goblin não muda de cor.");
      else for (const [cid, cnome, hex, pc] of CORES) {
        const minha = !cid || meus.includes("rc_cor_" + cid);
        botao(g_, "<i style='background:" + hex + "'></i>" + (minha ? "&nbsp;" : pc + " MT"), () => {
          if (!minha && !E.comprarItem("rc_cor_" + cid, pc)) return;
          rc.cor = cid; guardar(); feito();
        }, rc.cor === cid ? "visto" : "", !minha && saldo < pc, cnome);
      }
    }

    const barra = novo(garagem, "div", "barra");
    botao(barra, "<em>CORES</em>🎨<span>Cor</span>", () => { painel = painel === "cor" ? "" : "cor"; mostrarGaragem(); }, painel === "cor" ? "visto" : "", false, "Cor");
    for (const [x, rotulo, pc] of EXTRAS) {
      const meu = meus.includes("rc_" + x), [icone, ...resto] = rotulo.split(" ");
      botao(barra, "<em" + (meu ? " class='meu'" : "") + ">" + (!meu ? pc + " MT" : rc.off[x] ? "EQUIPAR" : "✅ ATIVO") + "</em>" + icone + "<span>" + resto[0] + "</span>", () => {
        if (!meu) { if (!E.comprarItem("rc_" + x, pc)) return; delete rc.off[x]; } else rc.off[x] = !rc.off[x];
        guardar(); feito();
      }, "", !meu && saldo < pc, resto.join(" "));
    }

    const f = botao(garagem, tem ? "▶ JOGAR" : "COMPRAR · " + preco + " MT", () => {
      if (!tem) {
        if (!E.comprarItem("carro_" + id, preco)) return;
        if (E.getComprados().filter(x => x.indexOf("carro_") === 0).length >= 3) medalha("colec");
        feito(); return;
      }
      escolhido = id === "compact" ? "" : id;
      try { localStorage.setItem("rc-carro", escolhido); } catch (e) {}
      jogar();
    }, "", !tem && saldo < preco);
    f.id = "fechar";
  }
  $("abrir").onclick = mostrarGaragem;

  /* ---------- jogo ---------- */
  function comecar() {
    aplicarCarro(escolhido); pintar(); povoar(); bateu = false; turbo = 0; recarga = 0; $("turbo").style.display = equipado("turbo") ? "" : "none"; pos = 0; vel = 0; px = 0; volante = 0; corpo = 0; salto = 0; pontos = 0; resta = 60; batida = 0; ultimaSeg = 0;
    $("pts").textContent = 0; $("aviso").style.display = "none"; jogando = true; som(523, 784, 0.3);
  }
  function acabar() {
    jogando = false; motor.pause();
    const hoje = new Date().toDateString(), ontem = new Date(Date.now() - 864e5).toDateString();
    if (rc.dia !== hoje) { rc.seguidos = rc.dia === ontem ? rc.seguidos + 1 : 1; rc.dia = hoje; guardar(); }
    const ganhas = medalha("primeira") + (pontos >= 10 ? medalha("dez") : "") + (pontos >= 25 ? medalha("vinte") : "") + (!bateu && pontos >= 5 ? medalha("limpa") : "") + (rc.seguidos >= 3 ? medalha("dias") : "");
    const novo = pontos > recorde;
    if (novo) { recorde = pontos; $("rec").textContent = recorde; try { localStorage.setItem("rc-recorde", recorde); } catch (e) {} }
    $("texto").innerHTML = (novo ? "🏆 Novo recorde!" : "🏁 Muito bem!") + "<br>Apanhaste " + pontos + " ⭐" + ganhas;
    $("comecar").textContent = "↻ Jogar outra vez"; $("aviso").style.display = "flex"; $("dica").style.opacity = 0;
  }
  function ligar(id) {
    const b = $(id);
    b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); teclas[id] = true; b.classList.add("press"); if ((id === "gas" || id === "re") && jogando) motor.play().catch(() => {}); };
    b.onpointerup = b.onpointercancel = () => { teclas[id] = false; b.classList.remove("press"); };
  }
  ["esq", "dir", "gas", "re"].forEach(ligar);
  let turbo = 0, recarga = 0, bateu = false;
  $("turbo").onpointerdown = () => { if (jogando && !recarga && equipado("turbo")) { turbo = 3; recarga = 9; som(200, 900, 0.5, "sawtooth"); motor.play().catch(() => {}); } };
  const saltar = () => { if (jogando && !salto) { salto = 0.001; som(250, 600, 0.3); } };
  $("buzina").onpointerdown = () => { if (equipado("buzina")) { som(155, 155, 0.9, "sawtooth"); som(196, 196, 0.9, "square"); } else som(340, 420, 0.35, "sawtooth"); };
  $("saltar").onpointerdown = saltar;
  /* ---------- direcção por inclinação do telemóvel ---------- */
  let inclinacao = 0, sensorLigado = false;
  function aoInclinar(e) {
    if (e.gamma === null || e.beta === null) return;          // sem sensor: ficam os botões
    const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    const graus = ang === 90 ? e.beta : ang === 270 || ang === -90 ? -e.beta : e.gamma;
    const forca = Math.max(0, Math.abs(graus) - 3) / 22;       // 3° de folga, 25° vira tudo
    inclinacao = Math.sign(graus) * Math.min(1, forca);
    sensorOk = true; mostrarModo();
  }
  async function ligarSensor() {
    if (sensorLigado || !window.DeviceOrientationEvent) return;
    sensorLigado = true;
    window.addEventListener("deviceorientation", aoInclinar);  // sem autorização não chegam dados
    try {                                                      // o iPhone pede autorização
      if (DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission();
    } catch (e) { sensorLigado = false; }
  }
  /* ---------- escolha: movimento ou volante ---------- */
  let modo = "volante", sensorOk = false, rodado = 0, dedo = null, antesAng = 0;
  try { if (localStorage.getItem("direccao") === "movimento") modo = "movimento"; } catch (e) {}
  const vol = $("vol"), roda = vol.firstElementChild;
  function mostrarModo() {
    const volante_ = modo === "volante";
    $("modo").textContent = volante_ ? "🛞 Volante" : "📱 Movimento";
    vol.style.display = volante_ ? "block" : "none";
    $("esq").style.display = $("dir").style.display = volante_ || sensorOk ? "none" : "";
  }
  function rodar(g_) { rodado = Math.max(-110, Math.min(110, g_)); roda.style.transform = "rotate(" + rodado + "deg)"; }
  const angulo = e => { const r = vol.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  vol.onpointerdown = e => { e.preventDefault(); dedo = e.pointerId; vol.setPointerCapture(dedo); antesAng = angulo(e); };
  vol.onpointermove = e => {
    if (e.pointerId !== dedo) return;
    const a = angulo(e), d = ((a - antesAng + 540) % 360) - 180; antesAng = a; rodar(rodado + d);
  };
  vol.onpointerup = vol.onpointercancel = () => { dedo = null; rodar(0); };   // larga e volta ao centro
  $("modo").onclick = () => {
    modo = modo === "volante" ? "movimento" : "volante"; rodar(0); mostrarModo();
    if (modo === "movimento") ligarSensor();
    try { localStorage.setItem("direccao", modo); } catch (e) {}
  };
  mostrarModo();
  $("comecar").onclick = () => { ligarSensor(); comecar(); };
  $("voltar").onclick = () => location.href = "loja.html";
  document.addEventListener("visibilitychange", () => { if (document.hidden) motor.pause(); });
  const TECLA = { ArrowLeft: "esq", a: "esq", ArrowRight: "dir", d: "dir", ArrowUp: "gas", w: "gas", ArrowDown: "re", s: "re" };
  addEventListener("keydown", e => { if (e.key === " ") { e.preventDefault(); saltar(); } else if (TECLA[e.key]) { teclas[TECLA[e.key]] = true; if (jogando && (TECLA[e.key] === "gas" || TECLA[e.key] === "re")) motor.play().catch(() => {}); } });
  addEventListener("keyup", e => { if (TECLA[e.key]) teclas[TECLA[e.key]] = false; });

  function reposicionar(tipo) {                                                       // novo sítio, mais à frente
    const n = Math.floor(((pos + PLAYERZ) % tamanho) / SEG) + Math.floor(R(70, 200));
    addSprite(n, tipo, pick([-0.6, -0.3, 0, 0.3, 0.6]));
  }
  function logica(dt) {
    resta -= dt; $("tempo").textContent = Math.max(0, Math.ceil(resta));
    if (resta <= 0) return acabar();
    const cabeca = segDe(pos + PLAYERZ), vp = vel / MAXV, dxm = dt * 2 * Math.max(0.35, vp);
    pos = ((pos + dt * vel) % tamanho + tamanho) % tamanho;
    ceuX += cabeca.curva * (dt * vel / SEG) * 0.9;
    const alvoDir = ((teclas.dir ? 1 : 0) - (teclas.esq ? 1 : 0)) || (modo === "volante" ? rodado / 90 : inclinacao);
    volante += (alvoDir - volante) * Math.min(1, dt * 14);     // rodas da frente: resposta imediata
    corpo += (volante - corpo) * Math.min(1, dt * 4);          // carroçaria: segue com atraso
    px += dxm * corpo;
    px -= dxm * vp * cabeca.curva * CENTRIF * (equipado("pneus") ? 0.55 : 1);
    recarga = Math.max(0, recarga - dt); turbo = Math.max(0, turbo - dt); $("turbo").disabled = !!recarga;
    if (teclas.gas) vel += ACEL * dt;
    else if (teclas.re) vel += (vel > 0 ? TRAVAO : -ACEL) * dt;
    else { const f = -DESAC * dt; vel = vel > 0 ? Math.max(0, vel - f) : Math.min(0, vel + f); }   // o atrito só trava: nunca muda o sentido
    if ((px < -1 || px > 1) && vel > FORALIM) vel += FORA * dt;
    if (turbo) vel += ACEL * 3 * dt;
    px = Math.max(-1.55, Math.min(1.55, px)); vel = Math.max(RE, Math.min(turbo ? MAXV * 1.3 : Math.max(MAXV, vel - ACEL * dt), vel));
    if (Math.abs(vel) < 40 && !teclas.gas && !teclas.re) vel = 0;
    if (Math.abs(vel) < 1) motor.pause(); else { motor.playbackRate = 0.8 + Math.abs(vel / MAXV) * 0.9; if (motor.paused) motor.play().catch(() => {}); }
    if (salto) { salto += dt / 0.85; if (salto >= 1) salto = 0; }
    if (batida > 0) batida = Math.max(0, batida - dt * 2.2);
    { const k = Math.round(Math.abs(vel) / BASEV * 120); $("vel").textContent = k; $("kmh").textContent = k; $("agulha").style.transform = "rotate(" + (-120 + Math.min(k, 270) / 270 * 240) + "deg)"; }
    // colisões: todos os segmentos por onde o carro passou neste instante
    const atual = Math.floor(((pos + PLAYERZ) % tamanho) / SEG);
    const a = ultimaSeg;
    const total = segs.length; let sem = (atual - a + total) % total; if (sem > 6) sem = 0;
    for (let k = 0; k <= sem; k++) {
      const s = segs[(a + k) % total];
      for (const sp of s.sprites) {
        if (!sp.vivo) continue;
        const d = SP[sp.tipo]; if (!d.item && !d.obst) continue;
        if (Math.abs(px - sp.off) > (0.3 + d.w / LARG) / 2) continue;
        if (d.item) { sp.vivo = false; $("pts").textContent = ++pontos; som(587, 880, 0.25); reposicionar("estrela"); if (pontos % 5 === 0) reposicionar(pick(["cone", "barreira"])); }
        else if (!(salto > 0.08 && salto < 0.9)) { sp.vivo = false; som(140, 70, 0.4, "square"); vel = 0; turbo = 0; bateu = true; resta -= 3; batida = 1; reposicionar(sp.tipo); }
      }
    }
    ultimaSeg = atual;
    dica();
  }
  function ciclo(agora) {
    const dt = Math.min(0.05, (agora - (antes || agora)) / 1000); antes = agora; tempoAnim += dt;
    requestAnimationFrame(ciclo);
    if (jogando) logica(dt);
    desenhar(dt);
  }
  povoar(); requestAnimationFrame(ciclo);
})();
