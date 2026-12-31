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
  /* cenário: "Low Poly City-Pack" de medmgames (Sketchfab), CC BY 4.0, convertido em imagens leves */
  const CENARIO = {"arvore": "data:image/webp;base64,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", "pinheiro": "data:image/webp;base64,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", "redonda": "data:image/webp;base64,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", "alta": "data:image/webp;base64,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", "pedra": "data:image/webp;base64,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", "cone": "data:image/webp;base64,UklGRoYcAABXRUJQVlA4WAoAAAAQAAAAowAAPwEAQUxQSAIJAAAB8Idt2xlJ2/YlVdWFtlGD6rFt27Zt27Zt27aN7rFtNUfVRlWOm30l53kc598RMQESkl62Cm1nLluycO+98PDw8Ht7Fy5d0LpDheAAnSSQxjOg7o/nbiKRB1SvKhID1JsjEofU2ysSF9WLFYhi8erFW8ShcrJ66f3FYZJTPccEcbgMGl4WhpAvWnwOEoXcX7X41UgUWvzR4m8bUVioaOFcIAimC6DpeRcx8A/T5kUBMagToc3nymLQJ1WbuA5iMEfRBuYKgdt+0PiYjwhkuazV/bwiUNeu1duSItAyRau01gJgmAGaT9fTZ1yq3YkA+vJ+0u6ilb6CMdrFFqSvKTDYiL4BLCwyUud5ioXtrtT5vWbhvg91oU4WFBt1TYDJLsTJY9mYLdOmv8nGNR1t8g82FOKKONlIK0LbcEacg2jbA4zMpO0cI/CNNO8IZrwpq/uHlb8NKJvuYCW+A2HyBWBVOUFYyBNm4KaFrpwv2PlRi67Wv9n51YKu2Qo7ylyy3I8Aw2vI8jnN0t28VBV9ztKr4lS1SmQpsRVR+snA9ESZJpeVbB32oynnA7auZqGpRAxbnwvTVM/JllKXJHkkMD7NQJFlDWt7PCmyvmftkh9FWe2sJdgoagrMN6GoG3uL9PSYbrG31kCPyyv23rjQkwM4tNFTReGgNz2rgMNx9Jzm4S05LpE8RBuoKfCHB3slatom8pDcmZr1wGP6BmrOcQEPiLG+5uOllZZGsXxE16FlTDofvzvRMtvBB+wkxXwcOL2SmZL8j3l5V5aSFn95+dOMEHkicDuWEMsWfuYa6fDex8/t7HQUfsXPi4J01EvlJ7UeGbqxwPEYHRX6GTwd8KbC7wRPp/ypyB7FU1R2KmoD1zWo6MbXbD0NlmN8rTPS4P6UrzA3GoKdfCmBNNQCztvQMJK3aTRc4m0jDR95+0pC/iTekgpQUIm7tN4UbALe04dRcIQ7OE6A7wf+3nvhl/0LfzG18BuczN/vlvjNcvKn7EFPfwIQPKHDzu8WBo+yY1f2PQYfy2PXKwWD+P7YTXJiAPORc9sDKO52w63AYxzu5satxm8c3pTGrWEiDtAJNd0YQHKpO2Y+B7A4F4RZrg9YvM+NWZEILKA0YvIAQLOJDi/9BDy2WfDyOI/HGQ+8AhLwSAjGqw4gasWrFSZT8VqKyTK8nmPyHK0s6ZikW7Eqm4qJoytWSxRMnMOwOgio7kTK+AGXDwacckXgElsWp5Z2XOLa47RYwSVlJE6HkYFjKAU+BGQfBWOU8zk236phNDAVm+gGGI1Px8YxESHzXkB3txEfj+P43MuNT41IfJ4VwadpPD72RujIIwHh4ei4LMNopyc2mS9jdMGKTfEYjKJLY1M1DSOohYw8FFAeqcPFOBunHe64BL/B6Zo/LtYYnCAbLtUB6eqoyLOwmiVjYryG1U0jJoaHWDlcMAlQsHLmwaQNWjABkw2A9ipMjuL1FpOPeEXKeBT5g1diRzwGpOCV0h+PvYD4XjS8n2L2xAOLrK8w+14Zi+oRmMU0wGJ0Gmapo5DQ7wbUd+lw8LmIW1hWHLKF4/a6JA4NYnGLrovDcAU3ZTgKpvWA/GYLBt77sbseikHZWOwe5Magajx2idUQ0A0C9AfICEzGb6cnf5mf4HfElz/bV/w+ZeWvPBBYhr9OFIzX8WbcRMFKF95cH1Pw1YM37xQKwJu36kBifd660DCBt3M07OHtGQ0JnOVIoMEeylfJeBpSuvC1UqEhbQhfu4DIR1yZX1LxxspT2QgqfrfgaVgyFUkDeZrqpAJ28rQXyDyi4ycknI73Zfmp/YOObzX46ZpMR/pwfkak0wHTuTFtAULPZuYlRxglD/LwUv0PJb+rcyL3AVJ7cWKYS8tGNz48NtFyMoCPbM9peRrKRykHLY5SfPQCYgfKPOinULPJzIP3M2oOufLgE0VNrA8PlYDc8jw0pWcyB/JJeuZxIIXTE8aBbwo9KV7slSQorSV7Ex30OAaztw/oVdYwJ78gCF4ylyOCoqhCrFX7SZG9JWsLFIqSp7K2nSS4xJjvXSA5zIetTA9p+lyBrV5JNEXUZ2tYGk2wjCn9JiB6g56lLNeoumFjqXoUVY8LsNTATlVyJ5b6KlTBEB07lrVA9vkQdkLv0BVmY6dUAl0J5ZiRewDhldgZSdkSCytu2yjb68FKwAfK3gexUhRIt7LShrZmMhvyKNqW69jQn6PttJ4NczJtySY2yii0KdXZ6E3dNCZKJgPxT0oxUOEFkH83VDPbFaDfedSmkfWIUwBAOWLVxO8QCOJMvRajQBgrahD8TRyuyupNAYGsqlrVaJF4VVUl6z0QyisqjXaIxe8m6swQDNinivEECOZRgxp+N0TjcR41CjwTjY8V1KjwQTTel1OjrHC8K6NG/yTR+FLrn+Xu/g6E81oNr4y5t3gMIpq8q0RGfLbYQVBfdMzAQBDX7xX/T8efAgPPyv2Ppr9BaJ+U0UlSvvsguA+ySpYNILw9DYGvxeeajzVOfBKtjUGAG3cVoSXjRWiO3w/xSapiGCQ+O0xStmei86eyJJlXic41qyRJJZ4LTn9ZkqQcYWITWVn67zEpQrPB9D+yPBGZyKrS/56YLDA7DP/H67O4/Cwv/f+RirDskTMg/xAVezEpo3NF5biU4WYvBaVlxqSNYnLfmDFdMzFpKGdM8r8oIt+zS/+04hfxUKYa/pFU67NoKPutkop17wrGgcySqrkvC8WCzJLKOS6Kw7fxLpLqIdNiBeF8YYOkoT50YaxCXtrDToGS1jlXfKHN/rF/FYnFgmujCIvtXktiVN9g9luaHHe3NpFYLt5uYSw5l3Y3zG2UGDfmq7Y5lZCnGxsEe0tcmgNqnE9IVdBzOn7O6+Zllng215kT/jVCQcsRF3V1wkCzhGGm/Asv3v2Rik7656dnZ7YvIWEaWLv/ruOv/qCR/Oz24sGVckoIu3oXr9u299zl17+lcGT/evn40om9mxbOIaGuM2UpWKpK7xH7Xz6xs/V97471HasUL5gpwCiRqfMI8M9ks+Vq13L0iiW3wm9+U+Xt7VtLlixZ3rN1U5vNFuzuZpF4BVZQOCBeEwAAkGMAnQEqpABAAT49HIxEIiGhFVls5CADxKbrpfkG4/mfyZ7gTJvTP7V+vn9t/Y/5uLH/XPvp+QHRSl99kviX+D9vvwm/53tT/Mv+v9wX9Ff8v/Yv3S/uvct/m//M/1XsD/mX9R/7X+Y/f/5zv8P/cvYX/pP6T/Zv6r8AH9k/sXWGegB/FP5z/1/Zz/3/7L/CH+1H/w/1//o+Rf+gf4f/8fuN2gH/44ZD8Sf0a82vt8zLRuD+o8a/j+nsOAu+vnlTYvspoHoAfyn+xfqlz0fr72C/5d/cOs1+63sAfqQasyWmCSugCoLO6HvdexZyAeKkvRxyEo9vLGNZtKFXzXX9aCF/5yCtYf/H4WaXbzBh0kvUBBFR4QKxssYy2HHX1YA6oSHU83Mqk2nU9HNkq0Cp2YbdrzJFb5hf8OqBxemU627gZZO2tmnywqSUvgaY9WoHSeQqkulEMch/NWlbIGY7ow5vb48Eq6tP+z8NNuPhMo7a7GxnPsKRdz5YNded3eAgDMqs7x0reo+M85DXjGaUQzp27m5UM0ct25rVC78YjA5vC2SuHToe841LvVBgN8L76wcWnm8RZZRAQntawAPv4ptAkHdcaT9J7beyhcNjzBTHLAcpA10vWhpjxy3ImryFkJrdQ1R1k/NptWHP61d88f8+eZakdlz0A29ISJ08jlDVYPMUIUrXkYm9+2rZu0V9R23pCWwWUhKvAc8KxnMXCm57/p6/bGgxQyAL8kNaEQmNqH8ujrJRPG4Fo73BChJW4YHWL5sa87+YzJ1vKcbiFsSdah8ojMLOHnZNIiljc2+84YQ4pyD62gccGnV3UOs8rsm4DxZNexvK4r67sRiCvocymEibAZEq9AJk50vYMehcjwVad+gtzfP2qN/27MAZ6BhXJmVLW4UvPTw7upheIsXVnxDPS6l9YE7bLtjYCeudMefOYrfN/Oq6Rf6FFgZvwEQVp07CBLIw7/Z++EZqMpyPnraeFdiiH1XOZ3onFMWXGN7qLw4euHFFHjygkSFTbB21WPLCZGNebEpOu4h1vWJ5jFHW+eoluhKiuB2tJH7PfEPwAAD+/nyY674INL2D3OVxC8h4LSp0RHNjv50XevAwu9ehn30IThn8r1m/gOCp7nRHR8ZOp+VHTBm944u2is8TiH7C/4R6852P3RqDq7xBDJ6MqMZp6k9zCAEAWCFhSsfb642qUUqQomEVf06kuMtmWB9//9iPi5xOVlnYXNy/Hcm1ZyZJAp/rwpUb5H3+bN0kYAUv4TB09FBNOew/7qSgZ6id9odAun6oqzDFWutFI9AofA9svaQQwE5F3J7zHwjbxIehxJ92064/vSHFHY7oqOM15glPHOFPpS7qJww1sAw1UhZ4+GwJMKoB3RuPZfsLrCvhZ/JtV2XAwBQm5gH+x6KsI8UvqyN/AMQvK4H7/8JlyfJp4Uz62E5vT05Q/bC7r8cDmCEIqAtqqxx2cw5/zcszrVYsNahnW9TVFO+yh3DgzBSIi9KN7K7cWBamwWfV/DKke5qtgwy0qkCDz+YaIcN957VuGb/KNeSDMybGb3R5iNgiBDYHledSAD+AOwc96e8SX+JDEaH5F0+9OBd71SpFybhjrIXCc+EXO0wToxQjVevBfiMzUD8773U8THW0ZcHqUUER5YvsE6vIsNOj7vgXVd0OjfiTJIPQ9uoAwZChuY0XunmB9u03aaFZ1uH2eZiYTF49xjqL7bE68xc50pQOTFewABL+rSjA4K2PbgIVdWziklmxpYNvzd06kHBItGxEwTLxVxuzG5LC+riw3Vj23gMV0dOtxNWqNjYJw5UNdPcuuZomdDxiyE/IREDSNfUw6U7wnQpXu87dlzySD11HrnurncJDU67ig98RvaR+E96Zx4zEd+bTIz/Z7Ujxym/d5g44tCzJvVrpzlZcZTwh8BWkTsDSHL8PyJ8qh+sRP3y+Yik+heXAN/fYSb78RZ6XSOzuOB+mbN1yl4aSKVBqpt36tnzOaoeSO8TFTpFngfi9FTsnVDxofoyNh8YXHFIuoDaXR41/0gJbFr9uS2QmW//ukNykX3L3KzTg1cyo/2eR9yxQw+DPHjUs5TAOsmxWA6RXw5UPsO697237LM1TaURF+XyAe/dYYHhDX4/VBa/kvJG/ZvXlO/OHTBWFQLrfdDpqReCm0V6MFDw5AfloS6jW99ykVtL/D5l3Ca4Zqkzcaez456XeY4j38eSTQhn6fQkjS8YoOIJN1FTy0BocpNINWRTMkg9G+g6mwcG80PPa+1mgLC1gm5GlgL6cRQd0h7PDoWe59kLWG/T2P4bt/8XHl6XYoCxxKqkThPkkgKoUiMZHPfKNGKeZTEKYRTe7IEvpUeDhBbVPvkNscd6nZUX8BwuI9hvrQbzeAikAuuI/2HwqMNvxROOMV9+98GouZwKRMCHPBzPFj3iv7sV5OUr+MeWXjDIVG4uePRpfZTl/QZYgo2vw6wRvMkvV68ld9zDyRoBDFcPxNqRGpdrmu+zNgmQ3vXolTv7VMgB5K+VmuaRyIY1RPvWZVAGg5PBP9Pu9EbyT8Iw2Vcke88PPFADzVSQdPgJmDCQoFbyMswAWstUfSIoDl7BJoPDoD2k/3GuMKbyljgb9hOviXy/tdL8Pied3CgLQFoEc1SppicAx3jHi5cmi4Qj/S+9bsIOEBsgsJ3TJqCBDT2lnBalZgK6EV8sgIz+Wqd4Q1C+A01v0FoOuc3l8j1j6J975gJCsobYh2GFyhgyhQQjyBsK+6Uh1ETwct07ziuiV95N1gEkdMAAFjX7PXbkOrgnKUaZedZg/yIsz/FjMSDCvGVYvgjkARRANLCZ9m2RCIJYHWgXkVo3bCHeT2n+poC9mWqf/WeVjRS0L7yGDAvO07yJutz+EauP+ACfrJ9OVQgPexmKtyAAD8GnNVIUGjS7/MgVF+liObOv431ntaos5Pyudqq2wGGq27f0DifGJNTheEcaIda0xboUszun4TGrwe3cVg6T+lNMNeWJp/ro10p36SWhomirskKE1QMs94ztLX1nWBCCUsDsb0wOoxK0CLK/lkI2JrgFVscvv2ThHjP1gsRrZUhFBWAE5Qde+JoDZ4gvh78ulquYu88AoT2mxHdx7Bz8TmdIGiHjkMKJi26TJwIoh3J6j4y9zte2/GoCTjx+OtrexnHgBzTX0GLls1Dn9HQSx9UX5e6GkYkVa5peNCrJW2NcCBO5/ouDPKhh/dxmq+QYzheVgnwK/MIaydDt+Z7XEY6HD98jnRscRr22kfU3aUZ2FGTlp/RnbpUMbyFfWcpiKv9gik7/Zmjr2e1/F+2hA37SkWu8Ov0RQlBQVWZpkGTmizwzsP638hFKOwWFeOHBLYt/skuUE3FppQ3gteQ/nMkvq1/nmyXQJ4z+EAY+XFChaXsnQyFp9JPAvmGujyTCtue3Fqs8wcKW0zvwsQX86gCsbMTCEsnW1bP9A86KcearFXj8nwxKKkvU2z0POK1HmBvBwMs9UyfSfjChJS21cTo3Cez700mhpnsFcJBeuEKLo7HUtwc/rfrtu+AQ8O9NOM/Pnc6HDo0LVSE/iX47aGx9hG5pRUNZtOlS0t/Lmy/Ett3AdUmaXELV2hlhQz50SoyJE3vXJP+lqCBXVmi4RJByAFp0qIXyrytsA2bQi4sf6I/nLpFyX4KxhXPNPDlD3g48c7+3icKS2NF4FmoEcPWaOKjqNIgusSdgooYAcsR3Z9an2h+75pUJtr+2pWrSz8cOAK5NCigdPJpbio9u0wA7owxRwjVn538FJ/GCOEbw2cFMfrrdFp/vh71wup9xyMyOREKoXYu9IFpXtQEZkn6AwxRyyCLljauAcT2OCchiRdbkfY67hXG8fzNsK6kTRhnwbhzpGlrsX1Wztiud+jP/TUIZjIQhPTr8JtnD5xOT8RkX356XBEY/Xifn7jneTRCJfAAyU+Ic6ILctQkMICPH0SG/YaV9O2c5NtPeoeOS2nfBqi/xj01SySrq2nlX3qJ2/LytHQju7mdptA2AEJXpmlHLFVtqZmDhar4LxcYQIEfVmQUt2AdGPoFsHL2s5SgXqvicuA2A9g+LX0g5Ezb6qZutPICIgJ3SjI6iFBurBKWkTAI7RABKk5/fz2iX9Po85VGrFfVAmO3HzQ3dxoCw93ezxqPlDPu32K/PZBd4oTdTYOinV2cN/dTgy1dN/Ig2PgtNnicNyV/vVz/bYtqsC0WIpli38WSryqPQ//q6bWbTSuxEGH+evCfPWUQoYbmCJftEYD5sjg3fwFF0+XEH9CrQsayqcY2BwoGJHX/RP3fzlKD9yNzHLg/yATQrNf+aSatnvCDHl6+0odYfyQZNGu5xQdmqdCPzzU136hhBlCNyi5Gd9JVcUNh2kCNsaCn4hwnPWZlgVqKVic5H6WWKy53PF6xnoipC9pbuLjqQ9zzzudFgWJMf/9pt8yWrTp5PHDx52aoJbq1f/7o/3ZNhOAliNc74kTtOhPNaZ6zofhr0VToZbgXm5eeT93odTwa1fkDl602JwCGWIBu1B0b+rW9a8wlO5Is/tRBi3PKnJirxS4JUNSKGnyxn7R/iOWVtwazcKLVLnnLu84af0IvwDfpzVNEM3rd/QZXJYWrE+H6S1pjf0tmzfr1wESsGRN56JnS+ITsV8/5qKZTDoBMvE4FswWJT3md9CvOqEqy2aREJ22JlMt9r/NbPrJp9RDaVRfUZT/LH5TzvPka9HBKUA37NF5cgMDm1SIEHIqxvlgM3/NQTt6KtWnY3o//hE634yeu4GAKqzPpDrL1RtdxIa8D8N//4HhN9CGwlbKAz1OKnbe9CB2innKC7b2hzk826WQe/uiMPCBD1lNAxP5ZqmRT/G3rGlMtg66eZ1E1JMnVDHzM7X2qdlbxExl3Du7R4fQAXxUcd0t3syoou0mNTPypZgZaZjqxrg1hHShEuxg/vTpnzgyf/v4SWEwPZtdg2VVk1H776KNRt+02GEbMLDQg8YI1QaeKyVypsQ4tvfV0SjA3/zwukl4QuETje9LbUvs8Tnv/CAX0GRL/pea0N9bJscJTyMqTdWW4f3jZjTDJyREjeFIJcNkQQzBGwBy85AT5RcbJtvDwVOip6/Fes6bAxaW562LsPGubqspLFIsL8tZa6bnXAFyxkWddc34lrH64GyenzMYIYL1KS/whILcYuy6JczqHVst9gw3Yg7bnzEgQA6RxMo5TEqIo9MgcLEV7geVM/Obga1VdF9DK6CynTaIXGCOfmVLBfSZLwiROG9zgq3Ex3p/AkHLLRbrSpgjw53QyqWhY8gnVieyv42H1kQek2cV3u2ZFM2JBRHKAAPaH3KgD4XinQ20Iw6+8tQbhobqqURG3FO0YW7X3DWFUbCu8Ou5AwwKwP52wvtEieAZUokz4BVK1QonWfQBRtR393WfYCN3+gbuZOtj9PazdEFDuxKQ6pSgknURbQjZRlGzfnJOl2fA72vd4qjNuUEhxvil29o+IKqwgVop3ubGBIssi2wMQ2jp19qRGvs7wYsxQn/mMX5EMlXxZcm/aoD96tQzVYZUa0vqL8zccdHgPN2AD/i+HCLChCK6D501lAu8oMpKzR5WKWMEap2w1ZogA4IRGJe4nIaVz/ewnCkVgzIpp+yDBeJERmttokQzxPoKJq0nwelcR8hAyWpP/jSBGF8jd2QRciCg7DC4RPpCtIVf8B3eNSpuSZgUany6uiGIhZgt4HOapCLTYpp42oS6GlRE9N0mGn0YSrJNt1Pmrw/mCzGdEy+xh6D9jX4BjiRnNwD1xsdw1YW69FT+mhwuskmaKDgtkb3nL+r4/ssGkbtpmbYkgsMLXwoG8LzZUs6sZU6WOaY+65q4a7chF2i+q769BDc+KKkrn6vqdc60q2lqF4nGEmoUILwBecozrpnu5Ve1ImDBgkW2KK7RkjJI3dorF+rRuLWnufLQi5CXuvx09vBMXC2Ckv7eqQq3ruLD+8LoB6gb55JmBAeSLOsbPM/S2K+CUWGeqr0yGKQNVxNQd1R1whndYrX+RUyJ3Q5TizPR9bowMIpjlnwOUx+IQsCY4FOc6OZFVcoU8cuX6s+jHFv9vRXOV/MFgAbuKBx/4X+dYBBUsfwGtlRJoVrfQh7a75ujf3LM9Vbz8TFy36AUfFqGADJeufbYdvKV5vu5Hp7M8Q/ISL5VtvcHto6JqBBE/pTNSqiyN6Y/US+vfu8wwITjKuYhc3RKgAeWE46W8i0vyxPvn5HkwLpMiY2uH8Rbyh0Oc+qwu9AWK7/TISY7wjsm4woZg87LwFt2PSJnQbLIMLrAZKOc+QsugRvjPe2/oF4Pj3JvXolh8d+a+zJICHQ6VxhJ/r5KCSqFfsWd6GxKooMTraV974TXNuBQAo+dmkWq7ommUaDxTSLbpt36v1UrJ8uCpPvvh+SO2Mh91iUbKgXo+co4NXBZDOPp6vX8Hs3w4cufbZXbeEqNYqVhIKrbZq3J1O3RsZCezrspCaV0H6RXrCrsuDYplETA2W2VmMXdPNxc0jOygRe+Okw7KsM4vdHQosr34yFFrVV8vknXuZaEokd/6JPPSukxp92+a8fV5DGAJb1MNdcofPAM1+T73UNQCnAcL8AAAA=", "stop": "data:image/webp;base64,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", "semaforo": "data:image/webp;base64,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", "poste": "data:image/webp;base64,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", "casa": "data:image/webp;base64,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", "loja": "data:image/webp;base64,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", "predio": "data:image/webp;base64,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"};
  for (const id in CENARIO) carregar("c_" + id, CENARIO[id]);
  GENTE.forEach((u, i) => carregar("fa" + i, u));
  const SP = {
    ...Object.fromEntries(GENTE.map((u, i) => ["fa" + i, { img: "fa" + i, w: 520, salta: 1 }])),
    estrela: { emo: "⭐", w: 380, item: 1, subir: 150 },
    gasolina: { emo: "⛽", w: 520, item: 1, subir: 80 },
    cone: { img: "c_cone", w: 287, obst: 1 },
    barreira: { img: "barreira", w: 1050, obst: 1 },
    seta: { img: "seta", w: 900 }, aviso: { img: "aviso", w: 900 }, kmh60: { img: "kmh60", w: 800 },
    stop: { img: "c_stop", w: 558 }, semaforo: { img: "c_semaforo", w: 438 }, entrada: { img: "entrada", w: 800 },
    palma: { img: "c_pinheiro", w: 1181 }, arvore: { img: "c_arvore", w: 1300 }, flor: { img: "c_pedra", w: 788 },
    alta: { img: "c_alta", w: 1744 }, redonda: { img: "c_redonda", w: 725 },
    poste: { img: "c_poste", w: 650 }, casa: { img: "c_casa", w: 2584 }, loja: { img: "c_loja", w: 3368 }, predio: { img: "c_predio", w: 2324 },
  };
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const addSprite = (n, tipo, off, extra) => { const s = segs[((n % segs.length) + segs.length) % segs.length]; const o = Object.assign({ tipo, off, vivo: true }, extra || {}); s.sprites.push(o); return o; };

  function povoar() {
    segs.forEach(s => s.sprites = []);
    // árvores e flores ao longo da estrada
    for (let n = 2; n < segs.length; n += 3) {
      const lado = Math.random() < 0.5 ? -1 : 1;
      addSprite(n, pick(["palma", "arvore", "alta", "redonda"]), lado * R(2.2, 4.2));
      if (Math.random() < 0.08) addSprite(n + 1, "poste", -lado * 1.6);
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
    // público a torcer: grupos ao longo da pista e uma multidão na partida/meta
    const fas = (n, lado) => addSprite(n, "fa" + Math.floor(R(0, GENTE.length)), lado * R(1.3, 1.75), { off2: R(0, 6) });
    for (let n = 40; n < segs.length - 20; n += 70) { const lado = Math.random() < 0.5 ? -1 : 1; for (let k = 0; k < 6; k++) fas(n + k, lado); }
    for (let n = 8; n < 30; n += 2) { fas(n, -1); fas(n, 1); }
    addSprite(6, "semaforo", -1.55); addSprite(2, "entrada", -1.6);
    // estrelas (em fila) e obstáculos
    for (let n = 28; n < segs.length - 10; n += 20) {
      const f = pick([-0.55, 0, 0.55]);
      for (let k = 0; k < 4; k++) addSprite(n + k * 3, "estrela", f);
    }
    // bidões de combustível: um de 200 em 200 troços, em faixas alternadas
    for (let n = 120, i = 0; n < segs.length - 20; n += 200, i++) addSprite(n + 14, "gasolina", [-0.3, 0.3][i % 2]);
  }

  /* ---------- estado do jogo ---------- */
  const teclas = {}; let jogando = false, recorde = 0;
  let volante = 0, corpo = 0, pos = 0, vel = 0, px = 0, salto = 0, pontos = 0, resta = 60, ceuX = 0, batida = 0, ultimaSeg = 0, antes = 0, tempoAnim = 0;
  try { recorde = +localStorage.getItem("rc-recorde") || 0; } catch (e) {}
  $("rec").textContent = recorde;
  /* motor com Web Audio: uma só fonte, sempre a rodar; a velocidade muda o tom e o volume */
  const motor = (() => {
    let ctx, ganho, filtro, fonte = null, ligado = false, v = 0;   // v: 0 = parado, 1 = velocidade máxima
    // muda os valores suavemente, sem estalos
    function ajustar() {
      if (!fonte) return;
      const t = ctx.currentTime;
      fonte.playbackRate.setTargetAtTime(0.7 + v, t, 0.08);
      filtro.frequency.setTargetAtTime(900 + v * 5000, t, 0.08);                 // mais rugido a alta velocidade
      ganho.gain.setTargetAtTime(ligado ? 0.18 + Math.min(v, 1.3) * 0.55 : 0, t, ligado ? 0.1 : 0.04);
    }
    function preparar() {
      if (ctx) return;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ganho = ctx.createGain(); ganho.gain.value = 0; ganho.connect(ctx.destination);
      filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.connect(ganho);
      const bytes = Uint8Array.from(atob(MEDIA[0].split(",")[1]), c => c.charCodeAt(0));
      ctx.decodeAudioData(bytes.buffer, b => {
        fonte = ctx.createBufferSource(); fonte.buffer = b; fonte.loop = true;
        fonte.connect(filtro); fonte.start(); ajustar();
      }, () => {});
    }
    return {
      get paused() { return !ligado; },
      set playbackRate(r) { v = Math.max(0, r - 0.7); if (ctx && ligado && ctx.state !== "running") ctx.resume(); ajustar(); },
      play() { try { ligado = true; preparar(); ctx.resume(); ajustar(); } catch (e) {} return Promise.resolve(); },
      pause() { ligado = false; v = 0; ajustar(); }   // baixa o volume; a fonte nunca é parada
    };
  })();
  const arranque = new Audio(SOM_ARRANQUE), rugido = new Audio(SOM_TURBO), choque = new Audio(SOM_CHOQUE), partida = new Audio(SOM_PARTIDA), estouro = new Audio(SOM_EXPLOSAO), bomba = new Audio(SOM_BOMBA), vitoria = new Audio(SOM_VITORIA), aplausos = new Audio(SOM_APLAUSOS), buzinaCarro = new Audio(SOM_BUZINA), buzinaCamiao = new Audio(SOM_CAMIAO);
  const tocar = s => { s.currentTime = 0; s.play().catch(() => {}); };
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
  function meta(a, b, linha) {                       // linha de partida e chegada
    for (let i = 0; i < 12; i++) {
      const u = -1 + i / 6, v = u + 1 / 6;
      pol(a.x + a.w * u, a.y, a.x + a.w * v, a.y, b.x + b.w * v, b.y, b.x + b.w * u, b.y, (i + linha) % 2 ? "#111827" : "#F8FAFC");
    }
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
    if (d.salta) y -= Math.max(0, Math.sin(t * 6 + s.off2)) * dh * 0.07;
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

  /* ---------- adversários e missão ---------- */
  const LIM = 0.72;                      // adversários: o carro inteiro fica dentro das linhas amarelas
  // o teu carro é desenhado maior e muda com a câmara, por isso o limite é calculado
  const limJogador = () => 0.9 - 0.077 * CAMARAS[camara].zoom / (0.8 - CAMARAS[camara].h);
  const MISSOES = [
    { txt: "Termina em 1.º lugar", feita: l => l === 1 },
    { txt: "Apanha 10 ⭐ e fica no pódio", feita: l => l <= 3 && pontos >= 10 },
    { txt: "Fica em 1.º ou 2.º sem bater", feita: l => l <= 2 && !bateu }];
  let rivais = [], percorrido = 0, missao = 0, placaCorrida = null;
  let voltas = 3;
  try { voltas = +localStorage.getItem("rc-voltas") || 3; } catch (e) {}
  const lugar = () => 1 + rivais.filter(r => r.d > percorrido).length;
  function prepararRivais() {
    const ids = CARROS.map(c => c[0]).filter(id => id !== escolhido).sort(() => Math.random() - 0.5).slice(0, 3);
    rivais = ids.map((id, i) => ({ id, d: SEG * (5 + i * 5), faixa: [-0.55, 0.55, 0][i], off: [-0.55, 0.55, 0][i], ritmo: [0.74, 0.8, 0.86][i], v: 0, choque: 0 }));
    percorrido = 0;
    if (!placaCorrida) {
      placaCorrida = document.createElement("div");
      placaCorrida.id = "corrida";
      placaCorrida.style.cssText = "position:absolute;left:8px;top:248px;z-index:14;background:#0F172Acc;color:#fff;border-radius:12px;padding:6px 10px;font-weight:800;font-size:13px;max-width:62%;pointer-events:none";
      $("pista").appendChild(placaCorrida);
    }
    mostrarCorrida();
  }
  function mostrarCorrida() { placaCorrida.innerHTML = "🏁 " + lugar() + ".º de " + (rivais.length + 1) + " · Volta " + Math.max(1, Math.min(voltas, volta)) + "/" + voltas + "<br>🎯 " + MISSOES[missao].txt; }
  function moverRivais(dt) {
    percorrido += dt * vel;
    for (const r of rivais) {
      const dif = r.d - percorrido;                                      // + quer dizer à tua frente
      const ajuda = dif < -SEG * 30 ? 1.15 : 1;                          // quem fica para trás acelera; à frente ninguém espera
      r.v += (MAXV * r.ritmo * ajuda - r.v) * Math.min(1, dt * 0.7);
      r.d += r.v * dt;
      r.off += (r.faixa + Math.sin(tempoAnim * 0.7 + r.ritmo * 20) * 0.12 - r.off) * Math.min(1, dt * 2);
      r.off = Math.max(-LIM, Math.min(LIM, r.off));
      r.choque = Math.max(0, r.choque - dt);
      if (!r.choque && Math.abs(dif) < SEG * 1.6 && Math.abs(px - r.off) < 0.3 && !(salto > 0.08 && salto < 0.9)) {
        r.choque = 1.2; bateu = true; batida = 0.7; tocar(choque); explosao = { t: 0, lado: px < r.off ? 1 : -1 };
        if (dif > 0) { vel *= 0.55; turbo = 0; } else r.v *= 0.55;
        px = Math.max(-limJogador(), Math.min(limJogador(), px + (px < r.off ? -0.18 : 0.18)));
      }
    }
    mostrarCorrida();
  }
  // desenha os adversários que estão neste troço da estrada
  function desenharRivais(W, s) {
    for (const r of rivais) {
      const z = pos + PLAYERZ + (r.d - percorrido), dist = z - pos;
      if (dist < PLAYERZ * 0.55 || dist > VER * SEG * 0.8) continue;
      if (segDe(z % tamanho) !== s) continue;
      const k = ((z % SEG) + SEG) % SEG / SEG, a = s.p1.screen, b = s.p2.screen;
      const meia = interp(a.w, b.w, k), x = interp(a.x, b.x, k) + r.off * meia, y = Math.min(interp(a.y, b.y, k), s.clip), larg = Math.max(meia * 0.34, W * 0.05);   // tamanho mínimo: vê-se sempre ao longe
      if (M3D.desenhar(g, r.id, x, y, larg * 1.15, 0, 0, r.v / MAXV, tempoAnim, 0)) continue;
      const foto = IMG["hd_" + r.id] || IMG["pista_" + r.id];
      if (foto && foto.naturalWidth) { const fh = larg * foto.naturalHeight / foto.naturalWidth; g.drawImage(foto, x - larg / 2, y - fh * 0.92, larg, fh); }
    }
  }

  // quem ficou para trás aparece em baixo, com a distância
  function desenharAtras(W, H) {
    for (const r of rivais) {
      const dif = r.d - percorrido;
      const atras = dif < -PLAYERZ * 0.45, longe = dif > VER * SEG * 0.8 - PLAYERZ;
      if (!atras && !longe) continue;                                    // vê-se na estrada
      const x = atras ? W * (0.54 + r.off * 0.19) : W * (0.32 + 0.18 * rivais.indexOf(r)), y = atras ? H * 0.93 : H * (CAMARAS[camara].h + 0.04), larg = W * (atras ? 0.1 : 0.07);
      if (!M3D.desenhar(g, r.id, x, y, larg * 1.15, 0, 0, r.v / MAXV, tempoAnim, 0)) {
        g.fillStyle = "#F97316"; g.fillRect(x - larg / 2, y - larg * 0.6, larg, larg * 0.6);
      }
      g.save(); g.font = `800 ${W * 0.03}px system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "top";
      g.lineWidth = W * 0.008; g.strokeStyle = "#000"; g.fillStyle = "#FDE047";
      const t = (atras ? "▼ " : "▲ ") + Math.max(1, Math.round(Math.abs(dif) / SEG)) + " m";
      g.strokeText(t, x, y + H * 0.008); g.fillText(t, x, y + H * 0.008); g.restore();
    }
  }

  /* explosão das batidas: lado -1 = esquerda do carro, 1 = direita, 0 = à frente */
  let explosao = null;
  function desenharExplosao(W, H, dt) {
    const im = IMG.explosao; if (!explosao || !im || !im.naturalWidth) return;
    explosao.t += dt;
    const q = Math.floor(explosao.t * 40);             // 50 quadros em 1,25 s
    if (q >= 50) { explosao = null; return; }
    const s = W * 0.75, x = W / 2 + explosao.lado * W * 0.13 - s / 2, y = H * 0.8 - s * 0.9;
    g.drawImage(im, (q % 10) * 100, Math.floor(q / 10) * 100, 100, 100, x, y, s, s);
  }
  function desenhar(dt) {
    const W = cv.width, H = cv.height, cy = H * CAMARAS[camara].h;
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
      if (s.index >= 6 && s.index < 9) meta(s.p1.screen, s.p2.screen, s.index);
      maxy = s.p1.screen.y;
    }
    for (let n = VER - 1; n > 0; n--) {
      const s = segs[(base.index + n) % segs.length];
      for (const sp of s.sprites) {
        if (!sp.vivo) continue;
        const e = s.p1.screen.scale, sx = s.p1.screen.x + (e * sp.off * LARG * W / 2);
        desenharSprite(W, sp, e, sx, s.p1.screen.y, s.clip, tempoAnim);
      }
      desenharRivais(W, s);
      if (s === segJ) {                                                                 // o carro fica no meio da cena
        const alt = Math.sin(salto * Math.PI) * W * 0.11, vib = (vel > 0 ? Math.sin(tempoAnim * 40) * (vel / MAXV) * W * 0.002 : 0);
        const inc = corpo * 0.05 * Math.min(1, vel / MAXV * 2) + (batida > 0 ? Math.sin(tempoAnim * 60) * 0.12 : 0);
        riscos(W, H, Math.max(0, vel / MAXV)); carroTraseiro(W / 2, H * 0.8 + vib, W * 0.3 * CAMARAS[camara].zoom, inc, alt, !!teclas.re); rasto(W / 2, H * 0.8 + vib, W * 0.3 * CAMARAS[camara].zoom, alt, vel / MAXV);
      }
    }
    desenharAtras(W, H);
    desenharExplosao(W, H, dt);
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
  carregar("explosao", IMG_EXPLOSAO);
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
  const CREDITO = '<small style="color:#64748B">Público: “Background People add-on for Blender” (sketchfab.com/3d-models/background-people-add-on-for-blender-90c6afc1f0374bed98ecf404d9ce228c), de Jungle Jim, CC BY 4.0 (creativecommons.org/licenses/by/4.0). Convertido em imagens.</small>';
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
    botao(topo, "ℹ️", () => { painel = painel === "creditos" ? "" : "creditos"; mostrarGaragem(); }, "", false, "Créditos");
    botao(topo, "🏅 " + Object.keys(rc.med).length + "/" + MEDALHAS.length, () => { painel = painel === "medalhas" ? "" : "medalhas"; mostrarGaragem(); }, "", false, "Medalhas");
    novo(topo, "div", "saldo", "🪙 " + saldo + " MT");

    const palco = novo(garagem, "div", "palco");
    novo(palco, "div", "nome", "<b>" + nome + "</b><br>⚡ " + VMAX[id === "compact" ? "" : id] + " km/h" + (tem ? "" : " · " + preco + " MT"));
    {
      const tela = novo(palco, "canvas", "exposto"); tela.width = tela.height = 640;
      const ctx = tela.getContext("2d");
      const desenharCarro = () => { if (tela.isConnected && !M3D.expor(ctx, id, anguloMontra)) setTimeout(desenharCarro, 200); };
      desenharCarro();
      let antesG = 0;                      // o carro gira sozinho na plataforma
      const girar = agora => {
        if (!tela.isConnected || garagem.style.display !== "flex") return;
        if (x0 === null && antesG) { anguloMontra += Math.min(0.05, (agora - antesG) / 1000) * 0.7; M3D.expor(ctx, id, anguloMontra); }
        antesG = agora; requestAnimationFrame(girar);
      };
      requestAnimationFrame(girar);
      let x0 = null;                       // arrastar com o dedo roda o carro
      tela.onpointerdown = e => { x0 = e.clientX; tela.setPointerCapture(e.pointerId); };
      tela.onpointermove = e => { if (x0 === null) return; anguloMontra -= (e.clientX - x0) * 0.012; x0 = e.clientX; desenharCarro(); };
      tela.onpointerup = tela.onpointercancel = () => { x0 = null; };
      if (id === "goblin") novo(palco, "small", "", "Modelo 3D de ollitei (Sketchfab), CC BY 4.0");
    }
    botao(palco, "❮", () => mudar(-1), "seta esquerda", false, "Carro anterior");
    botao(palco, "❯", () => mudar(1), "seta direita", false, "Carro seguinte");

    if (painel === "creditos") novo(garagem, "div", "gaveta", "Cenário: Low Poly City-Pack de medmgames (Sketchfab), CC BY 4.0<br>" + CREDITO);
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
  /* contagem da partida, ao ritmo dos bipes: 3, 2, 1, vai! */
  let contagem = 0, marca = 0;
  function contar() {
    const agora = performance.now();            // relógio real, para não se atrasar dos bipes
    contagem -= Math.min(0.5, (agora - marca) / 1000); marca = agora;
    if (contagem > 0) { emPausa.textContent = Math.ceil(contagem); emPausa.style.display = "block"; }
    else { tocar(arranque); aviso("🏁 VAI!"); }
  }
  function comecar() {
    aplicarCarro(escolhido); pintar(); povoar(); volta = 1; prepararRivais(); bateu = false; turbo = 0; recarga = 0; explosao = null; mostrarTurbo(); pos = 0; vel = 0; px = 0; volante = 0; corpo = 0; salto = 0; pontos = 0; comb = 100; mostrarComb(); pausar(false); batida = 0; ultimaSeg = 0;
    $("pts").textContent = 0; $("aviso").style.display = "none"; jogando = true; volta = 1; mostrarCorrida(); motor.play(); vitoria.pause(); aplausos.pause(); contagem = 3; marca = performance.now(); tocar(partida);
  }
  /* ---------- recepção no fim da corrida: arena, pódio e público ---------- */
  carregar("arena", IMG_ARENA); carregar("podio", IMG_PODIO);
  const festa = document.createElement("div"); festa.id = "recepcao";
  festa.innerHTML = '<canvas></canvas><div class="quadro"><div></div><button id="outra">↻ Jogar outra vez</button><button id="ir-garagem">🏪 Garagem</button></div>';
  document.body.appendChild(festa);
  const tela = festa.querySelector("canvas"), resumo = festa.querySelector(".quadro div");
  const sorteio = (i, n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return v - Math.floor(v); };   // público sempre igual
  let carroFesta = null, podioFesta = 0;
  function recortarCarro() {                       // o carro da corrida, visto de frente
    const c = document.createElement("canvas"); c.width = c.height = 640;
    const x = c.getContext("2d", { willReadFrequently: true });
    pintar();
    if (!M3D.expor(x, escolhido || "compact", Math.PI + 0.75)) return null;
    const a = x.getImageData(0, 0, 640, 640).data; let x0 = 640, y0 = 640, x1 = 0, y1 = 0;
    for (let y = 0; y < 640; y += 2) for (let k = 0; k < 640; k += 2) if (a[(y * 640 + k) * 4 + 3] > 40) { x0 = Math.min(x0, k); x1 = Math.max(x1, k); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const r = document.createElement("canvas"); r.width = x1 - x0 + 2; r.height = y1 - y0 + 2;
    r.getContext("2d").drawImage(c, -x0, -y0); return r;
  }
  
  function pessoa(x, px_, py, h, i, t) {             // salta e balança; mais animada no pódio
    const n = (i >= 40 ? i - 42 : i) % GENTE.length, im = IMG["fa" + n]; if (!im || !im.naturalWidth) return;
    const ph = h, pw = ph * im.naturalWidth / im.naturalHeight;
    const salto_ = Math.max(0, Math.sin(t * (4 + sorteio(i, 1) * 3) + i)) * h * 0.09 * podioFesta;
    x.save(); x.translate(px_, py - salto_); x.rotate(Math.sin(t * 3 + i * 2) * 0.05 * podioFesta);
    if (sorteio(i, 2) > 0.5) x.scale(-1, 1);
    x.drawImage(im, -pw / 2, -ph, pw, ph); x.restore();
  }
  function animarFesta(ms) {
    if (festa.style.display !== "flex") return;
    requestAnimationFrame(animarFesta);
    const t = ms / 1000, W = tela.clientWidth, H = tela.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (tela.width !== Math.round(W * d)) { tela.width = Math.round(W * d); tela.height = Math.round(H * d); }
    const x = tela.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0);
    const ceu = x.createLinearGradient(0, 0, 0, H); ceu.addColorStop(0, "#1E1B4B"); ceu.addColorStop(1, "#0F172A");
    x.fillStyle = ceu; x.fillRect(0, 0, W, H);
    for (const l of [-1, 1]) {                     // holofotes
      const fim = W / 2 + Math.sin(t * 1.3 + l) * W * 0.25;
      x.fillStyle = "rgba(255,255,220,.09)"; x.beginPath(); x.moveTo(W / 2 + l * W * 0.5, 0); x.lineTo(fim - W * 0.18, H); x.lineTo(fim + W * 0.18, H); x.fill();
    }
    const arena = IMG.arena, podio = IMG.podio;
    if (!arena.naturalWidth || !podio.naturalWidth) return;
    const aw = Math.min(W * 1.25, H * 1.5), ah = aw * arena.naturalHeight / arena.naturalWidth, cx = W / 2, cy_ = H * 0.62;
    const h = Math.min(W * 0.24, H * 0.18);
    for (let i = 0; i < 18; i++) {                 // público atrás, à volta da arena
      const fila = i % 2, u = (i + 0.5) / 18 * 2 - 1;
      pessoa(x, cx + u * W * 0.52, cy_ - ah * 0.36 - Math.sqrt(1 - u * u * 0.8) * ah * 0.12 - fila * h * 0.35, h * (fila ? 0.8 : 0.9), i, t);
    }
    x.drawImage(arena, cx - aw / 2, cy_ - ah / 2, aw, ah);
    const pw = Math.min(W * 0.86, H * 0.9), ph = pw * podio.naturalHeight / podio.naturalWidth, topo = cy_ - ah * 0.04;
    x.drawImage(podio, cx - pw / 2, topo - ph * 0.3, pw, ph);
    carroFesta = carroFesta || recortarCarro();
    if (carroFesta) {
      const cw = pw * 0.74, ch = cw * carroFesta.height / carroFesta.width;
      x.drawImage(carroFesta, cx - cw / 2, topo + ph * 0.12 - ch, cw, ch);
    }
    [[-0.4, 0], [-0.24, 1], [0.02, 5], [0.27, 2], [0.42, 4]].forEach(([u, n], k) => pessoa(x, cx + u * W, H * 0.99 - (k % 2) * h * 0.1, h * 1.2, 42 + n, t));   // à frente
    if (podioFesta === 1) for (let i = 0; i < 80; i++) {      // confetes para quem sobe ao pódio
      const py = (sorteio(i, 4) + t * (0.12 + sorteio(i, 5) * 0.15)) % 1 * H, px_ = sorteio(i, 6) * W + Math.sin(t * 2 + i) * 10;
      x.fillStyle = ["#FACC15", "#EF4444", "#22C55E", "#38BDF8", "#EC4899"][i % 5];
      x.save(); x.translate(px_, py); x.rotate(t * 3 + i); x.fillRect(-3, -5, 6, 10); x.restore();
    }
  }
  function receber(terminou, posicao, detalhes) {
    podioFesta = terminou && posicao <= 3 ? 1 : 0.35; carroFesta = null;
    const titulo = !terminou ? "⛽ Sem combustível" : posicao === 1 ? "🥇 Campeão!" : posicao === 2 ? "🥈 2.º lugar!" : posicao === 3 ? "🥉 3.º lugar!" : "🏁 " + posicao + ".º lugar";
    resumo.innerHTML = "<h2>" + titulo + "</h2>" + detalhes;
    festa.style.display = "flex"; requestAnimationFrame(animarFesta);
  }
  function sairDaFesta() { festa.style.display = "none"; vitoria.pause(); aplausos.pause(); }
  festa.querySelector("#outra").onclick = () => { sairDaFesta(); comecar(); };
  festa.querySelector("#ir-garagem").onclick = () => { sairDaFesta(); mostrarGaragem(); };
  function acabar(terminou) {
    jogando = false; motor.pause();
    const hoje = new Date().toDateString(), ontem = new Date(Date.now() - 864e5).toDateString();
    if (rc.dia !== hoje) { rc.seguidos = rc.dia === ontem ? rc.seguidos + 1 : 1; rc.dia = hoje; guardar(); }
    const ganhas = medalha("primeira") + (pontos >= 10 ? medalha("dez") : "") + (pontos >= 25 ? medalha("vinte") : "") + (!bateu && pontos >= 5 ? medalha("limpa") : "") + (rc.seguidos >= 3 ? medalha("dias") : "");
    const posicao = lugar(), cumpriu = terminou === true && MISSOES[missao].feita(posicao);
    const fimCorrida = (terminou === true ? "<br>🏁 Ficaste em " + posicao + ".º<br>" : "<br>⛽ Sem combustível: não terminaste.<br>") + (cumpriu ? "🎯 Missão cumprida!" : "🎯 Missão: " + MISSOES[missao].txt + ". Tenta outra vez!");
    if (terminou === true) { tocar(aplausos); if (posicao === 1) tocar(vitoria); }   // fanfarra só para o 1.º lugar
    if (cumpriu) missao = (missao + 1) % MISSOES.length;
    const novo = pontos > recorde;
    if (novo) { recorde = pontos; $("rec").textContent = recorde; try { localStorage.setItem("rc-recorde", recorde); } catch (e) {} }
    $("texto").innerHTML = (novo ? "🏆 Novo recorde!" : "🏁 Muito bem!") + "<br>Apanhaste " + pontos + " ⭐" + fimCorrida + ganhas;
    $("comecar").textContent = "↻ Jogar outra vez"; $("aviso").style.display = "flex"; $("dica").style.opacity = 0;
    receber(terminou === true, posicao, $("texto").innerHTML);
  }
  function ligar(id) {
    const b = $(id);
    b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); teclas[id] = true; b.classList.add("press"); if ((id === "gas" || id === "re") && jogando) motor.play().catch(() => {}); };
    b.onpointerup = b.onpointercancel = () => { teclas[id] = false; b.classList.remove("press"); };
  }
  ["esq", "dir", "gas", "re"].forEach(ligar);
  let turbo = 0, recarga = 0, bateu = false;
  $("pista").appendChild($("turbo"));               // fica sobre a pista, por cima da buzina
  $("turbo").setAttribute("aria-label", "Turbo");
  function mostrarTurbo() {
    const meu = equipado("turbo"), b = $("turbo");
    b.style.display = ""; b.textContent = meu ? "🚀" : "🔒🚀"; b.classList.toggle("fechado", !meu);
  }
  mostrarTurbo();
  $("turbo").onpointerdown = () => { if (!equipado("turbo")) { emPausa.textContent = "🔒 Turbo: 150 MT na Garagem"; emPausa.style.display = "block"; setTimeout(() => { emPausa.textContent = "⏸ Em pausa"; if (!pausado) emPausa.style.display = "none"; }, 2000); return; } if (jogando && !recarga && equipado("turbo")) { turbo = 3; recarga = 9; tocar(rugido); motor.play().catch(() => {}); } };
  const saltar = () => { if (jogando && !salto) { salto = 0.001; som(250, 600, 0.3); } };
  $("buzina").onpointerdown = () => tocar(equipado("buzina") ? buzinaCamiao : buzinaCarro);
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
  // a corrida é por voltas: o contador de tempo sai do placar
  const relogio = $("tempo") && $("tempo").parentElement;
  if (relogio) (relogio.classList.contains("placar") ? $("tempo") : relogio).style.display = "none";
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
  const escolha = document.createElement("div");
  escolha.style.cssText = "display:flex;align-items:center;gap:8px;font-size:16px";
  $("comecar").parentNode.insertBefore(escolha, $("comecar"));
  function mostrarVoltas() {
    escolha.innerHTML = "<span>Voltas:</span>";
    for (const n of [1, 2, 3, 5]) {
      const b = document.createElement("button");
      b.textContent = n; b.setAttribute("aria-pressed", n === voltas);
      b.style.cssText = "width:48px;height:48px;padding:0;color:#111827;background:" + (n === voltas ? "#FDE047" : "#fff");
      b.onclick = () => { voltas = n; try { localStorage.setItem("rc-voltas", n); } catch (e) {} mostrarVoltas(); };
      escolha.appendChild(b);
    }
  }
  mostrarVoltas();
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
  /* ---------- combustível, câmara e pausa ---------- */
  const CAMARAS = [{ zoom: 1, h: 0.4, nome: "Normal" }, { zoom: 1.28, h: 0.43, nome: "Perto" }, { zoom: 0.78, h: 0.33, nome: "Longe" }];
  let camara = 0, pausado = false, comb = 100;
  try { camara = (+localStorage.getItem("rc-camara") || 0) % CAMARAS.length; } catch (e) {}
  const extra = (tag, id, html) => { const d = document.createElement(tag); d.id = id; d.innerHTML = html; $("pista").appendChild(d); return d; };
  const bPausa = extra("button", "pausa", "⏸"), bCam = extra("button", "camara", "🎥");
  extra("div", "fuel", "<span>COMBUSTÍVEL</span><i><b></b></i>");
  const emPausa = extra("div", "empausa", "⏸ Em pausa"), nivel = $("pista").querySelector("#fuel b");
  bPausa.setAttribute("aria-label", "Pausa"); bCam.setAttribute("aria-label", "Câmara");
  function pausar(sim) {
    if (typeof partida !== "undefined" && contagem > 0) { if (sim) partida.pause(); else { marca = performance.now(); partida.play().catch(() => {}); } }
    pausado = sim; bPausa.textContent = sim ? "▶" : "⏸"; emPausa.style.display = sim ? "block" : "none";
    if (sim) { motor.pause(); arranque.pause(); rugido.pause(); choque.pause(); estouro.pause(); bomba.pause(); buzinaCarro.pause(); buzinaCamiao.pause(); }
  }
  bPausa.onclick = () => { if (jogando) pausar(!pausado); };
  bCam.onclick = () => { camara = (camara + 1) % CAMARAS.length; try { localStorage.setItem("rc-camara", camara); } catch (e) {} };
  const mostrarComb = () => { nivel.style.width = comb + "%"; nivel.style.background = comb > 25 ? "#22C55E" : "#EF4444"; };
  document.addEventListener("visibilitychange", () => { if (document.hidden && jogando) pausar(true); });

  let volta = 1;
  function aviso(t) {
    emPausa.textContent = t; emPausa.style.display = "block";
    setTimeout(() => { emPausa.textContent = "⏸ Em pausa"; if (!pausado) emPausa.style.display = "none"; }, 1500);
  }
  function logica(dt) {
    const cabeca = segDe(pos + PLAYERZ), vp = vel / MAXV, dxm = dt * 2 * Math.max(0.35, vp);
    pos = ((pos + dt * vel) % tamanho + tamanho) % tamanho;
    ceuX += cabeca.curva * (dt * vel / SEG) * 0.9;
    const alvoDir = ((teclas.dir ? 1 : 0) - (teclas.esq ? 1 : 0)) || (modo === "volante" ? rodado / 90 : inclinacao);
    volante += (alvoDir - volante) * Math.min(1, dt * 14);     // rodas da frente: resposta imediata
    corpo += (volante - corpo) * Math.min(1, dt * 4);          // carroçaria: segue com atraso
    px += dxm * corpo;
    px -= dxm * vp * cabeca.curva * CENTRIF * (equipado("pneus") ? 0.55 : 1);
    recarga = Math.max(0, recarga - dt); turbo = Math.max(0, turbo - dt); $("turbo").disabled = !!recarga;
    comb = Math.max(0, comb - (turbo ? 2.5 : teclas.gas ? 1 : 0) * 2.2 * dt); mostrarComb();
    if (!comb) { turbo = 0; if (Math.abs(vel) < 40) return acabar(); }   // sem combustível o carro pára
    if (teclas.gas && comb) vel += ACEL * dt;
    else if (teclas.re) vel += (vel > 0 ? TRAVAO : -ACEL) * dt;
    else { const f = -DESAC * dt; vel = vel > 0 ? Math.max(0, vel - f) : Math.min(0, vel + f); }   // o atrito só trava: nunca muda o sentido
    if ((px < -1 || px > 1) && vel > FORALIM) vel += FORA * dt;
    if (turbo) vel += ACEL * 3 * dt;
    px = Math.max(-limJogador(), Math.min(limJogador(), px)); moverRivais(dt); vel = Math.max(RE, Math.min(turbo ? MAXV * 1.3 : Math.max(MAXV, vel - ACEL * dt), vel));
    if (percorrido >= voltas * tamanho) return acabar(true);
    const nova = Math.floor(percorrido / tamanho) + 1;
    if (nova > volta) { volta = nova; aviso(volta === voltas ? "🏁 Última volta!" : "🏁 Volta " + volta); }
    if (Math.abs(vel) < 40 && !teclas.gas && !teclas.re) vel = 0;
    motor.playbackRate = 0.7 + Math.abs(vel / MAXV); if (motor.paused) motor.play();   // ao ralenti quando parado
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
        if (sp.tipo === "gasolina") { if (sp.usado === volta) continue; sp.usado = volta; comb = Math.min(100, comb + 35); mostrarComb(); tocar(bomba); aviso("⛽ Abastecido!"); }   // fica no sítio para a volta seguinte
        else if (d.item) { sp.vivo = false; $("pts").textContent = ++pontos; window.Juice && Juice.acerto({ leve: true }); som(587, 880, 0.25); reposicionar("estrela"); }
        else if (!(salto > 0.08 && salto < 0.9)) { sp.vivo = false; tocar(choque); explosao = { t: 0, lado: 0 }; vel = 0; turbo = 0; bateu = true; batida = 1; window.Juice && Juice.erro({ leve: true, texto: "💥" }); reposicionar(sp.tipo); }
      }
    }
    ultimaSeg = atual;
    dica();
  }
  function ciclo(agora) {
    const dt = Math.min(0.05, (agora - (antes || agora)) / 1000); antes = agora; if (!pausado) tempoAnim += dt;
    requestAnimationFrame(ciclo);
    if (jogando && !pausado) { if (contagem > 0) contar(); else logica(dt); }
    else if (!jogando && contagem > 0) { contagem = 0; partida.pause(); emPausa.style.display = "none"; }
    desenhar(pausado ? 0 : dt);
  }
  povoar(); requestAnimationFrame(ciclo);
})();

/* Ecrã inteiro: ao primeiro toque esconde a barra do telemóvel; enquanto não der, fica escura em vez de laranja. */
(function () {
  try {
    const meta = window.parent.document.querySelector('meta[name="theme-color"]');
    if (meta) { const antes = meta.content; meta.content = "#0F172A"; window.addEventListener("pagehide", () => { meta.content = antes; }); }
  } catch (e) { /* sem acesso à página de fora */ }
  document.addEventListener("click", e => {
    if (document.fullscreenElement || e.target.closest("#voltar")) return;
    const pedir = document.documentElement.requestFullscreen;
    if (pedir) pedir.call(document.documentElement, { navigationUI: "hide" }).catch(() => {});
  }, true);
})();
