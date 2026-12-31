/* JUICE: vibração, texto que sobe e tremor.
   Em qualquer jogo: <script src="jogos/juice.js"></script> e depois Juice.acerto({leve:true}) ou Juice.erro({leve:true}). */
window.Juice=(()=>{
  let seguidos=0,ctx,musica,espera;
  const calmo=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const activo=()=>!navigator.userActivation||navigator.userActivation.hasBeenActive;
  const mudo=()=>{try{return localStorage.getItem("wk-mudo")==="1"}catch(e){return false}};
  const vibrar=p=>{try{if(activo()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
  /* sons criados pelo próprio telemóvel: não gastam dados e funcionam sem internet */
  const nota=(f,quando=0,dura=.12,vol=.12,tipo="triangle")=>{
    if(mudo()||!activo())return;
    try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();
      const t=ctx.currentTime+quando,o=ctx.createOscillator(),g=ctx.createGain();o.type=tipo;o.frequency.value=f;
      g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dura);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+dura)}catch(e){}};
  const moedas=()=>{nota(988,0,.09,.1,"square");nota(1319,.08,.25,.1,"square")};
  const aplausos=()=>{for(let i=0;i<30;i++)nota(200+Math.random()*1800,Math.random()*.7,.03,.05,"sawtooth")};
  const parar=()=>{clearInterval(musica);musica=null;clearTimeout(espera)};
  const turbo=()=>{clearTimeout(espera);espera=setTimeout(parar,8000);if(musica)return;let i=0;
    musica=setInterval(()=>nota([523,659,784,1047,784,659][i++%6],0,.14,.05),170)};
  const peca=(t,x,y,dx,dy,dura)=>{const s=document.createElement("span");s.textContent=t;
    s.style.cssText="position:fixed;left:"+x+"px;top:"+y+"px;z-index:9997;pointer-events:none;font-size:24px";document.body.appendChild(s);
    if(s.animate)s.animate([{transform:"none",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) rotate(360deg)",opacity:.2}],{duration:dura,easing:"ease-out",fill:"forwards"});
    setTimeout(()=>s.remove(),dura)};
  const confetes=n=>{if(calmo())return;for(let i=0;i<n;i++)peca(["🎊","✨","⭐","🟡","🔵"][i%5],innerWidth/2,innerHeight*.45,(Math.random()-.5)*innerWidth,(Math.random()-.5)*innerHeight*.7,800)};
  const voar=()=>{const c=document.querySelector("#stars");if(!c||calmo())return;const r=c.getBoundingClientRect(),x=innerWidth/2,y=innerHeight*.5;
    peca("⭐",x,y,r.left-x,r.top-y,700)};
  const texto=(t,cor="#F59E0B")=>{const s=document.createElement("div");s.textContent=t;
    s.style.cssText="position:fixed;left:0;right:0;top:40%;text-align:center;z-index:9998;pointer-events:none;font:900 34px system-ui;-webkit-text-stroke:6px #fff;paint-order:stroke fill;color:"+cor;
    document.body.appendChild(s);
    if(s.animate&&!calmo())s.animate([{transform:"translateY(20px) scale(.6)",opacity:0},{transform:"none",opacity:1,offset:.25},{transform:"translateY(-70px)",opacity:0}],{duration:900,fill:"forwards"});
    setTimeout(()=>s.remove(),900)};
  const tremer=(f=6,el=document.querySelector("#main")||document.body)=>{if(el.animate&&!calmo())el.animate([0,-f,f,-f/2,f/2,0].map(x=>({translate:x+"px 0"})),{duration:280})};
  const mult=()=>seguidos>=10?3:seguidos>=5?2:1;
  /* só nos jogos do comum.js: som ao tocar num botão e o 🔔 para calar */
  if(window.JUICE_BOTOES){
  /* toque em qualquer botão, e o botão para calar os sons novos */
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("button"))nota(660,0,.06,.07)},true);
  const botao=()=>{const b=document.createElement("button");const ver=()=>{b.textContent=mudo()?"🔕":"🔔"};ver();b.setAttribute("aria-label","Ligar ou calar os sons");
    b.style.cssText="position:fixed;right:10px;bottom:10px;z-index:9999;font-size:22px;border:2px solid #6366F1;border-radius:50%;width:46px;height:46px;background:#fff";
    b.onclick=()=>{try{localStorage.setItem("wk-mudo",mudo()?"0":"1")}catch(e){}if(mudo())parar();ver()};document.body.appendChild(b)};
  if(document.body)botao();else addEventListener("DOMContentLoaded",botao);
  }
  const avisarApp=()=>{if(window.parent!==window)try{window.parent.postMessage({tipo:"wk-juice"},location.origin==="null"?"*":location.origin)}catch(e){}};
  return {vibrar,texto,tremer,confetes,mult,
    acerto(op={}){seguidos++;
      if(op.leve){vibrar(seguidos>2?[30,40,60]:35);avisarApp();
        const t=op.texto!==undefined?op.texto:seguidos>2?"COMBO x"+seguidos+"! 🔥":op.estrela===false?"":"+1 ⭐";
        if(t)texto(t);if(seguidos>2)tremer(4);return}
      const m=mult(),marco=[3,5,10].includes(seguidos);
      vibrar(seguidos>2?[30,40,60]:35);moedas();voar();confetes(marco?36:10);
      texto(seguidos===3?"🚀 MODO TURBO!":marco?"MT x"+m+"! 🔥":seguidos>2?"+1 ⭐ COMBO x"+seguidos+"! 🔥":"+1 ⭐");
      if(seguidos>2){turbo();tremer(4)}if(marco)aplausos()},
    erro(op={}){seguidos=0;parar();vibrar(120);tremer(7);
      if(op.leve){const t=op.texto!==undefined?op.texto:"🙈 Ups! Tenta outra vez";if(t)texto(t,"#2563EB");return}
      nota(330,0,.12,.1,"sine");nota(180,.12,.3,.1,"sine");texto("🙈 Ups! Tenta outra vez","#2563EB")},
    zerar(){seguidos=0;parar()}};
})();

/* Dificuldade automática (invisível): 3 certas à primeira sobem um degrau, 2 falhas seguidas descem. Guardada por criança e por jogo. */
window.Adapta = (() => {
  const chave = () => { let q = '_'; try { q = sessionStorage.getItem('wk-perfil') || '_'; } catch (e) {} return 'p:' + q + ':wk-adapta'; };
  const ler = () => { try { return JSON.parse(localStorage.getItem(chave())) || {}; } catch (e) { return {}; } };
  return {
    grau: j => (ler()[j] || [0])[0],                 // 0 fácil, 1 médio, 2 difícil
    resultado(j, certo) {
      const d = ler(); let [g, s] = d[j] || [0, 0];
      s = certo ? Math.max(0, s) + 1 : Math.min(0, s) - 1;
      if (s >= 3) { g = Math.min(2, g + 1); s = 0; }
      if (s <= -2) { g = Math.max(0, g - 1); s = 0; }
      d[j] = [g, s];
      try { localStorage.setItem(chave(), JSON.stringify(d)); } catch (e) {}
    }
  };
})();
