/* Carros 3D adaptados de "Generic passenger car pack" de Comrade1280, CC BY 4.0 */
const M3D = (() => {
  const S = 640, tela = document.createElement("canvas"); tela.width = tela.height = S;
  const gl = tela.getContext("webgl", { preserveDrawingBuffer: true, antialias: true });
  if (!gl) return { carregar() {}, desenhar() { return false; } };
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec3 p,n;attribute vec2 u;uniform mat4 vp,m;varying vec3 N;varying vec2 U;void main(){N=mat3(m)*n;U=u;gl_Position=vp*m*vec4(p,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec3 N;varying vec2 U;uniform sampler2D t;uniform vec4 c;uniform vec3 k;uniform float pm;uniform float br;void main(){vec3 n=normalize(N);float l=.62+.55*max(dot(n,normalize(vec3(.4,.8,.5))),0.)+.12*n.y;vec4 x=texture2D(t,U)*vec4(pow(c.rgb,vec3(.4545)),1.);vec3 q=x.rgb;float hi=max(q.r,max(q.g,q.b)),lo=min(q.r,min(q.g,q.b));if(pm>.5&&pm<1.5&&hi-lo>.35*hi&&hi>.08)q=k*min(1.,hi*1.15);if(pm>1.5&&hi>.025&&hi<.42)q=k*clamp(.72+hi*1.5,0.,1.);float h=pow(max(dot(n,normalize(vec3(.3,.75,.6))),0.),10.);gl_FragColor=vec4(q*l+br*(h*.32+max(n.y,0.)*.07+.035),1.);}"));
  gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.DEPTH_TEST); gl.viewport(0, 0, S, S);
  const loc = n => gl.getUniformLocation(pr, n), attr = ["p", "n", "u"].map(n => gl.getAttribLocation(pr, n));
  const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
  const T = (x, y, z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
  const RY = a => [Math.cos(a),0,-Math.sin(a),0, 0,1,0,0, Math.sin(a),0,Math.cos(a),0, 0,0,0,1];
  const RX = a => [1,0,0,0, 0,Math.cos(a),Math.sin(a),0, 0,-Math.sin(a),Math.cos(a),0, 0,0,0,1];
  const carros = {}, mats = {};
  let pintura = null, idActual = "";
  let vp, giro = 0, ultimo = 0;
  function render(c, az, alt, k, volante, corpo) {
    const [w, h, l] = c.dim, f = 1 / Math.tan(12 * Math.PI / 180), d = Math.max(w, h * 1.2) * k * f / 2 + l * 0.4;
    const olho = [Math.sin(az) * d, h * 0.5 + d * alt, Math.cos(az) * d], alvo = h * 0.45;
    const incl = Math.atan2(olho[1] - alvo, Math.hypot(olho[0], olho[2]));
    const vista = mul(RX(incl), mul(RY(-az), T(-olho[0], -olho[1], -olho[2])));
    vp = mul([f,0,0,0, 0,f,0,0, 0,0,-1.002,-1, 0,0,-0.2,0], vista);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(loc("vp"), false, vp);
    const base = RY(-corpo * 0.16);
    for (const q of c.parts) {
      let m = base;
      if (q.p) {          // roda: gira sobre si; as da frente (z negativo) viram
        const [x, y, z] = q.p;
        m = mul(base, mul(T(x, y, z), mul(RY(z < 0 ? -volante * 0.5 : 0), mul(RX(giro), T(-x, -y, -z)))));
      }
      gl.uniformMatrix4fv(loc("m"), false, m);
      gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib);
      attr.forEach((a, i) => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, i < 2 ? 3 : 2, gl.FLOAT, false, 32, i * 12); });
      gl.bindTexture(gl.TEXTURE_2D, mats[q.m].tex); gl.uniform4fv(loc("c"), mats[q.m].c);
      gl.uniform1f(loc("br"), idActual === "goblin" ? 1 : 0); gl.uniform1f(loc("pm"), idActual !== "goblin" && pintura && q.m === c.parts[0].m ? (idActual === "suv" ? 2 : 1) : 0); gl.uniform3fv(loc("k"), pintura || [0, 0, 0]);
      gl.drawElements(gl.TRIANGLES, q.ni, gl.UNSIGNED_SHORT, 0);
    }
  }
  return {
    pintar(rgb) { pintura = rgb; },
    expor(ctx, id, az) {              // carro grande na garagem, visto de qualquer lado
      const c = carros[id]; if (!c) return false;
      idActual = id; render(c, az, 0.22, 1.42 * Math.max(1, c.dim[2] * 0.62 / Math.max(c.dim[0], c.dim[1] * 1.2)), 0, 0);
      ctx.clearRect(0, 0, S, S); ctx.drawImage(tela, 0, 0); return true;
    },
    foto(id) { const c = carros[id]; if (!c) return null; idActual = id; render(c, 0.7, 0.3, 2.1, 0, 0); return tela.toDataURL(); },
    async carregar(D, pronto) {
      const bin = Uint8Array.from(atob(D.bin), x => x.charCodeAt(0)).buffer;
      for (const [id, m] of Object.entries(D.mats)) {
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        let img = new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1);
        if (m.t !== undefined) { img = new Image(); img.src = D.tex[m.t]; await img.decode(); }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        mats[id] = { tex, c: m.c };
      }
      const buf = (alvo, dados) => { const b = gl.createBuffer(); gl.bindBuffer(alvo, b); gl.bufferData(alvo, dados, gl.STATIC_DRAW); return b; };
      const abrir = q => {             // os pontos vêm compactados (13 bytes em vez de 32)
        const n = q.nv, p = new Int16Array(bin, q.v, n * 3), u = new Int16Array(bin, q.v + n * 6, n * 2), nr = new Int8Array(bin, q.v + n * 10, n * 3);
        const [x, y, z, sp, u0, v0, su] = q.e, min = [x, y, z], r = new Float32Array(n * 8);
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < 3; j++) { r[i * 8 + j] = min[j] + (p[i * 3 + j] + 32768) * sp; r[i * 8 + 3 + j] = nr[i * 3 + j] / 127; }
          r[i * 8 + 6] = u0 + (u[i * 2] + 32768) * su; r[i * 8 + 7] = v0 + (u[i * 2 + 1] + 32768) * su;
        }
        return r;
      };
      const fotos = {};
      for (const [id, c] of Object.entries(D.cars)) {
        for (const q of c.parts) {
          q.vb = buf(gl.ARRAY_BUFFER, abrir(q));
          q.ib = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, q.i, q.ni));
        }
        carros[id] = c; idActual = id; render(c, 0.7, 0.3, 2.1, 0, 0); fotos[id] = tela.toDataURL();
      }
      pronto(fotos);
    },
    desenhar(g, id, cx, cy, largura, volante, corpo, vel, tempo, incl) {
      const c = carros[id]; if (!c) return false;
      idActual = id; giro -= Math.min(0.05, Math.max(0, tempo - ultimo)) * vel * 25; ultimo = tempo;
      render(c, 0, 0.3, 1.5, volante, corpo);
      const z = c.dim[2] / 2, x = vp[8] * z + vp[12], y = vp[9] * z + vp[13], w = vp[11] * z + vp[15];
      const s = largura * 1.45, px = (x / w + 1) / 2 * s, py = (1 - y / w) / 2 * s;
      g.save(); g.translate(cx, cy); g.rotate(incl); g.drawImage(tela, -px, -py, s, s); g.restore();
      return true;
    }
  };
})();
