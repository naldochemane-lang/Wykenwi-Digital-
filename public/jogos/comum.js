/* PERFIS SEPARADOS: estrelas, MT, compras e níveis são de cada criança. */
window.WkPerfil = window.WkPerfil || (function () {
  const CHAVES = ["wykenwi_estrelas", "wykenwi_saldo_mt", "wykenwi_itens_comprados", "wykenwi_estrelas_contadas", "wk-niveis", "wk-dia", "bola-loja", "wk-carteira-ts"];
  const P = Storage.prototype, ler = P.getItem, por = P.setItem, tirar = P.removeItem;
  let perfis = [];
  try { perfis = JSON.parse(ler.call(localStorage, "lerbem_perfis_v2")) || []; } catch (e) {}
  if (!perfis.length) perfis = [{ id: "kenny_4_6", nome: "Kenny", avatar: "🐣" }, { id: "wyston_7_8", nome: "Wyston", avatar: "🦅" }];
  let id = null;
  try { id = sessionStorage.getItem("wk-perfil"); } catch (e) {}
  if (window.name.indexOf("wk-perfil:") === 0) id = window.name.slice(10); /* ecrã dividido (dois.html) */
  /* um perfil escolhido na app vale mesmo que não esteja na lista guardada */
  const activo = perfis.find(p => p.id === id) || (id ? { id, nome: "Jogador" } : null);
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

const $=s=>document.querySelector(s);
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[R(0,a.length-1)];
const sh=a=>[...a].sort(()=>Math.random()-.5);
const P=new URLSearchParams(location.search),APP=window.parent!==window;
const send=(tipo,valor)=>{if(APP)window.parent.postMessage({tipo,valor},location.origin==="null"?"*":location.origin)};
let cur=null,lock=false,tm=0,F="Todos",pos=0;
/* Níveis: 5 perguntas; passa com 3 certas à primeira. 3, 4, 5 certas = 1, 2, 3 estrelas. */
let TOTAL=5,MIN=3;
const jogadas=()=>{TOTAL=5;MIN=3};
let nivel=1,res=[],falhou=false,prog={},filas={};
try{prog=JSON.parse(localStorage.getItem("wk-niveis"))||{}}catch(e){}
const est=g=>{const s=prog[g.k||g.n]||[];return Array.from({length:g.nl||3},(_,i)=>s[i]||0)};
const estrelas=n=>"⭐".repeat(Math.min(5,n))+"☆".repeat(Math.max(0,5-n));
/* O ⭐ do topo é o saldo da carteira (o mesmo da Loja e do mapa), não o total já ganho. */
const total=()=>{$("#stars").textContent="⭐ "+(Number(localStorage.getItem("wykenwi_estrelas"))||0)};
/* tira da lista sem repetir até saírem todos */
const vez=(k,a)=>{if(!filas[k]||!filas[k].length)filas[k]=sh(a);return filas[k].pop()};
function say(t){if(P.get("som")==="0")return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="pt-PT";u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
function msg(t){const m=$("#msg");if(m)m.textContent=t}
const U=["zero","um","dois","três","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","catorze","quinze","dezasseis","dezassete","dezoito","dezanove"];
{const D=["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"];
 for(let n=20;n<100;n++)U[n]=D[Math.floor(n/10)]+(n%10?" e "+U[n%10]:"");U[100]="cem"}
const kid=()=>cur&&cur.a==="4–6";
const clean=t=>String(t).replace(/[^\p{L}\p{N}\s!?.,-]/gu,"").trim();
function ear(t){const b=document.createElement("button");b.className="ear";b.textContent="🔊";b.setAttribute("aria-label","Ouvir outra vez");b.onclick=()=>say(t);$("#stage").prepend(b)}
function burst(){for(let i=0;i<16;i++){const s=document.createElement("span"),a=Math.random()*6.28,r=80+Math.random()*120;s.className="cf";s.textContent=pick(["⭐","✨","🎈","🎉","🌟"]);s.style.cssText="--x:"+Math.cos(a)*r+"px;--y:"+Math.sin(a)*r+"px";document.body.appendChild(s);setTimeout(()=>s.remove(),900)}}
function go(ms=1200){clearTimeout(tm);tm=setTimeout(()=>{lock=false;msg("");if(cur)seguinte()},ms)}
/* Cara de alegria no acerto e de tristeza no erro. Fotos em fotos/: feliz-4-6.jpg, triste-4-6.jpg, feliz-7-9.jpg, triste-7-9.jpg. Sem a foto, não aparece nada. */
function cara(feliz){
  const v=$(".cara");if(v)v.remove();
  const i=new Image();i.className="cara";i.alt=feliz?"Cara de alegria":"Cara de tristeza";
  i.onload=()=>{const a=$(".cara");if(a)a.remove();document.body.appendChild(i);setTimeout(()=>i.remove(),1100)};
  i.src="fotos/"+(feliz?"feliz":"triste")+"-"+(kid()?"4-6":"7-9")+".jpg";
}
/* JUICE: vibração, texto que sobe e tremor. Noutro jogo basta chamar Juice.acerto() ou Juice.erro(). */
document.head.appendChild(Object.assign(document.createElement("script"),{src:"jogos/ovo.js"}));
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
  /* toque em qualquer botão, e o botão para calar os sons novos */
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("button"))nota(660,0,.06,.07)},true);
  const botao=()=>{const b=document.createElement("button");const ver=()=>{b.textContent=mudo()?"🔕":"🔔"};ver();b.setAttribute("aria-label","Ligar ou calar os sons");
    b.style.cssText="position:fixed;right:10px;bottom:10px;z-index:9999;font-size:22px;border:2px solid #6366F1;border-radius:50%;width:46px;height:46px;background:#fff";
    b.onclick=()=>{try{localStorage.setItem("wk-mudo",mudo()?"0":"1")}catch(e){}if(mudo())parar();ver()};document.body.appendChild(b)};
  if(document.body)botao();else addEventListener("DOMContentLoaded",botao);
  return {vibrar,texto,tremer,confetes,mult,
    acerto(){seguidos++;const m=mult(),marco=[3,5,10].includes(seguidos);
      vibrar(seguidos>2?[30,40,60]:35);moedas();voar();confetes(marco?36:10);
      texto(seguidos===3?"🚀 MODO TURBO!":marco?"MT x"+m+"! 🔥":seguidos>2?"+1 ⭐ COMBO x"+seguidos+"! 🔥":"+1 ⭐");
      if(seguidos>2){turbo();tremer(4)}if(marco)aplausos()},
    erro(){seguidos=0;parar();vibrar(120);tremer(7);nota(330,0,.12,.1,"sine");nota(180,.12,.3,.1,"sine");texto("🙈 Ups! Tenta outra vez","#2563EB")},
    zerar(){seguidos=0;parar()}};
})();
/* Avisa a app: este jogo já mostra o "+1 ⭐" (a app não repete o seu aviso). */
send("wk-juice");
/* Na aplicação é o GameScreen que dá a estrela; aberto sozinho, o jogo dá-a aqui. */
function darEstrela(){
  if(!APP)try{localStorage.setItem("wykenwi_estrelas",(Number(localStorage.getItem("wykenwi_estrelas"))||0)+1);localStorage.setItem("wk-carteira-ts",Date.now())}catch(e){}
  setTimeout(()=>{if($("#stars"))total()},100);
}
function win(after,m,v){Juice.acerto();try{const k="p:"+(sessionStorage.getItem("wk-perfil")||"_")+":wk-missoes",d=new Date().toDateString();let m=JSON.parse(localStorage.getItem(k)||"null");if(!m||m.d!==d)m={d:d,c:{}};m.c.acertos=(m.c.acertos||0)+1;localStorage.setItem(k,JSON.stringify(m))}catch(e){}cara(true);res.push(!falhou);barra();send("wk-acerto",cur&&cur.n==="Relógio"?12:10);darEstrela();m=m||pick(["Muito bem! 🎉","Boa! ⭐","Fantástico! 🌟"]);msg(m);if(kid())say(v||clean(m));burst();after?after():go()}
function wrong(b,t,v){Juice.erro();cara(false);falhou=true;if($("#carro"))anda(onde,Math.max(.01,passo(pos)-.18));b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),400);msg(t||"Tenta outra vez 💪");if(kid())say(v||"Tenta outra vez")}
function near(n,st){const c=sh([n+st,n-st,n+2*st,n-2*st].filter(x=>x>=0&&x!==n));return sh([n,c[0],c[1]])}
/* emojis com foto em animais/; sem o ficheiro, fica o emoji */
const FOTOS={"🐘":"elefante","🦒":"girafa","🐢":"tartaruga","🐟":"peixe","🦆":"pato"};
const fig=e=>FOTOS[e]?'<img class="ft" src="animais/'+FOTOS[e]+'.webp" alt="'+e+'" draggable="false" onerror="this.replaceWith(this.alt)">':e;
/* fotos só para "Sons dos animais" (têm fundo, por isso não servem para as sombras) */
const ANIM_FOTO={"🐸":"sapo","🐄":"vaca","🐒":"macaco","🐑":"ovelha","🐶":"cao","🐔":"galo","🐓":"galo","🐱":"gato","🦁":"leao","🐊":"crocodilo"};
const bicho=e=>ANIM_FOTO[e]||FOTOS[e]?'<img class="bicho" src="animais/'+(ANIM_FOTO[e]||FOTOS[e])+'.webp" alt="'+e+'" draggable="false" onerror="this.replaceWith(this.alt)">':fig(e);
function mcq(o){
  $("#stage").innerHTML=(o.top||"")+(o.big?'<div class="big '+(o.cls||"")+'">'+o.big+"</div>":"")+'<div class="q">'+o.q+'</div><div class="opts'+(o.long?" l":o.opts.length!==3?" duo":"")+'"></div>';
  o.opts.forEach(v=>{const b=document.createElement("button");b.className="opt"+(o.em?" em":"");b.innerHTML=o.foto?bicho(v):v;
    b.onclick=()=>{if(lock)return;if(v===o.ans){lock=true;b.classList.add("good");win(o.after,o.good)}else wrong(b)};
    $(".opts").appendChild(b)});
  if(o.say){say(o.say);if(kid())ear(o.say)}
}

function serie(){
  let n=1;try{const t=new Date().toDateString(),y=new Date(Date.now()-864e5).toDateString(),o=JSON.parse(localStorage.getItem("wk-dia")||"{}");
    if(o.t===t)return o.n;n=o.t===y?o.n+1:1;localStorage.setItem("wk-dia",JSON.stringify({t,n}))}catch(e){}
  send("wk-acerto",30);return n;
}
function barra(){$("#prog").innerHTML=Array.from({length:TOTAL},(_,i)=>"<span>"+(i<res.length?(res[i]?"🟢":"🟠"):"⚪")+"</span>").join("")}
function seguinte(){if(res.length>=TOTAL)return fim();falhou=false;$("#stage").className="card";cur.run()}
function calar(){if(typeof pararMotor==="function")pararMotor();if(typeof som!=="undefined")som.pause()}
function parar(){calar();clearTimeout(tm);try{speechSynthesis.cancel()}catch(e){}lock=false;msg("")}
function jogar(n){
  jogadas();parar();Juice.zerar();nivel=n;res=[];pos=0;
  $("#main").innerHTML='<div class="prog" id="prog"></div><div class="card" id="stage"></div><div id="msg"></div>';
  if(typeof ze==="function"&&cur.run===ze)abasZe("comprar");
  barra();seguinte();
}
function niveis(){
  jogadas();parar();$("#main").innerHTML='<div class="card"><div class="big">'+cur.e+'</div><div class="q">Escolhe o nível<br><small>Acerta '+MIN+' em '+TOTAL+' para passar</small></div></div>';
  const s=est(cur);
  s.forEach((x,i)=>{const b=document.createElement("button");b.className="lv";b.style.setProperty("--c",cur.c);b.disabled=i>0&&!s[i-1];
    b.innerHTML="<span>"+(b.disabled?"🔒 ":"")+"Nível "+(i+1)+"</span><span>"+estrelas(x)+"</span>";b.onclick=()=>jogar(i+1);$("#main").appendChild(b)});
  if(typeof ze==="function"&&cur.run===ze)abasZe("comprar");
}
/* Vitória num nível: dinheiro real na carteira (5 MT por cada estrela do nível). */
function pagar(n){
  if(!(n>0))return;const mt=n*5*Juice.mult();
  try{localStorage.setItem("wykenwi_saldo_mt",(Number(localStorage.getItem("wykenwi_saldo_mt"))||0)+mt);localStorage.setItem("wk-carteira-ts",Date.now())}catch(e){return}
  const d=document.createElement("div");d.textContent="💵 Ganhaste "+mt+" MT!"+(Juice.mult()>1?" (x"+Juice.mult()+")":"");
  d.style.cssText="position:fixed;left:16px;right:16px;bottom:24px;z-index:100000;padding:16px;border-radius:20px;background:#DCFCE7;border:3px solid #22C55E;color:#15803D;font:900 22px system-ui;text-align:center";
  document.body.appendChild(d);setTimeout(()=>d.remove(),3000);
}
function fim(){
  $("#stage").className="card";
  const c=res.filter(Boolean).length,passou=c>=MIN,n=passou?5:0,s=[...est(cur)];
  s[nivel-1]=Math.max(s[nivel-1],n);prog[cur.k||cur.n]=s;try{localStorage.setItem("wk-niveis",JSON.stringify(prog))}catch(e){}total();pagar(n);if(n>0)setTimeout(()=>window.wkOvo&&wkOvo("animal"),1200);
  const t=passou?(nivel<(cur.nl||3)?"Passaste o nível!":"Completaste o último nível!"):"Quase! Tenta outra vez.";
  $("#prog").innerHTML="";$("#msg").textContent="";
  const corre=typeof corrida==="function"&&cur.run===corrida;
  $("#stage").innerHTML='<div class="big">'+(passou?"🏆":"💪")+'</div><div class="q">'+t+(corre?'<br>Chegaste à meta! 🏁':'')+'<br>'+c+' certas em '+TOTAL+'</div><div class="big">'+estrelas(n)+'</div>'+(passou&&typeof dia==="function"&&cur.run===dia?'<div class="q">🔥 Série: '+serie()+' dia(s)</div>':'');
  const bt=(x,f)=>{const b=document.createElement("button");b.className="ok";b.textContent=x;b.onclick=f;$("#stage").appendChild(b)};
  if(passou&&nivel<(cur.nl||3))bt("Nível "+(nivel+1)+(corre?" com carro novo":"")+" ▶",()=>jogar(nivel+1));
  bt("Jogar outra vez",()=>jogar(nivel));bt("Níveis",niveis);
  if(passou){burst();burst()}if(kid())say(t);
}
let ac,ultimo=0;
const rep=(a,b)=>Array(a).fill(b).join(" + ");

/* Carteira (⭐ e MT) em todos os jogos, mesmo que o HTML não inclua o economia.js */
window.addEventListener("DOMContentLoaded",()=>{
  if(window.WykenwiEconomia||document.querySelector('script[src$="economia.js"]'))return;
  const s=document.createElement("script");s.src="jogos/economia.js";s.onload=()=>{try{total()}catch(e){}};document.body.appendChild(s);
});
