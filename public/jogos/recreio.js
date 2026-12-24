/* Hora de brincar (antes "Recreio"). Uso: abrirRecreio("bola" | "tambor" | "foguete" | "urso" | "lousa") */
(function(){
const R=(a,b)=>a+Math.random()*(b-a);
document.head.insertAdjacentHTML("beforeend",'<style>.p{position:absolute;pointer-events:none;font-size:2rem;transform:translate(-50%,-50%);animation:rp 1s ease-out forwards}@keyframes rp{to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y)));opacity:0}}.treme{animation:rt .25s}@keyframes rt{25%{transform:scale(1.08) rotate(-3deg)}60%{transform:scale(.95) rotate(3deg)}}.c{position:absolute;left:50%;top:50%;translate:-50% -50%}</style>');
let ac,rel,raf;
function som(f,d=.2,tipo="sine",fim){try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=tipo;o.frequency.setValueAtTime(f,t);if(fim)o.frequency.exponentialRampToValueAtTime(fim,t+d);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
function el(tag,pai,css,txt){const x=document.createElement(tag);if(css)x.style.cssText=css;if(txt)x.textContent=txt;pai.appendChild(x);return x}
function part(a,x,y,e,n){for(let i=0;i<n;i++){const s=el("span",a,"",e);s.className="p";s.style.left=x+"px";s.style.top=y+"px";s.style.setProperty("--x",R(-90,90)+"px");s.style.setProperty("--y",R(-140,30)+"px");setTimeout(()=>s.remove(),1000)}}
const pos=(a,e)=>{const r=a.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function treme(x){x.classList.remove("treme");void x.offsetWidth;x.classList.add("treme")}
function bola(a,info){const b=el("div",a,"position:absolute;left:0;top:0;width:90px;height:90px;font-size:80px;line-height:90px","⚽");
 let x=a.clientWidth/2-45,y=a.clientHeight-90,vx=0,vy=0,ang=0,n=0,rec=0,ant;info("Toca na bola e não a deixes cair!");
 b.onpointerdown=e=>{vy=-750;vx=(x+45-pos(a,e)[0])*6+R(-60,60);n++;rec=Math.max(rec,n);info("Embaixadinhas: "+n+" · Recorde: "+rec);som(180,.12,"square",60);if(n%5==0)som(2000,.3,"square")};
 (function f(t){const dt=Math.min((t-(ant||t))/1000,.03);ant=t;const H=a.clientHeight-90,W=a.clientWidth-90;vy+=1300*dt;x+=vx*dt;y+=vy*dt;ang+=vx*dt;
  if(x<0||x>W){vx*=-1;x=Math.max(0,Math.min(W,x))}if(y<0){y=0;vy=0}
  if(y>=H){y=H;if(n){info("Caiu! Fizeste "+n+" · Recorde: "+rec);n=0;som(120,.3,"sawtooth",50)}vy=0;vx*=.9}
  b.style.transform="translate("+x+"px,"+y+"px) rotate("+ang+"deg)";raf=requestAnimationFrame(f)})(performance.now())}
function tambor(a,info){info("Meio: som grave · Beira: som agudo");const d=el("div",a,"width:min(75vw,300px);aspect-ratio:1;border-radius:50%;background:radial-gradient(#F5DEB3 55%,#DC2626 56% 64%,#FACC15 65% 72%,#15803D 73%)");d.className="c";
 d.onpointerdown=e=>{const r=d.getBoundingClientRect(),grave=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.28;grave?som(130,.4,"sine",50):som(420,.15,"triangle",220);treme(d);navigator.vibrate&&navigator.vibrate(30);const p=pos(a,e);part(a,p[0],p[1],grave?"💥":"🎵",2)}}
function foguete(a,info){info("Segura para abastecer e solta!");const f=el("div",a,"position:absolute;left:50%;bottom:20px;translate:-50% 0;font-size:90px","🚀");f.style.rotate="-45deg";
 const barra=el("div",a,"position:absolute;left:0;top:0;height:14px;width:0;background:#F97316");let t0=0,voa=false,carga;
 a.onpointerdown=()=>{if(voa)return;t0=Date.now();carga=setInterval(()=>{const c=Math.min(1,(Date.now()-t0)/2000);barra.style.width=c*100+"%";som(100+c*500,.1,"sawtooth")},100)};
 a.onpointerup=a.onpointercancel=()=>{if(!t0)return;clearInterval(carga);const c=Math.min(1,(Date.now()-t0)/2000);t0=0;voa=true;barra.style.width=0;som(100,1.2,"sawtooth",900);
  const h=(a.clientHeight+120)*Math.max(.25,c);f.animate([{transform:"none"},{transform:"translate("+h*.7+"px,"+(-h*.7)+"px)"}],{duration:1300,easing:"ease-in"});
  let k=0;const fogo=setInterval(()=>{const r=f.getBoundingClientRect(),q=a.getBoundingClientRect();part(a,r.left-q.left+30,r.bottom-q.top-20,k%2?"🔥":"⭐",2);if(++k>10){clearInterval(fogo);voa=false}},110)};
 const ob=new MutationObserver(()=>{if(!f.isConnected){clearInterval(carga);ob.disconnect()}});ob.observe(a,{childList:true})}
function urso(a,info){info("Faz cócegas ao ursinho!");const u=el("div",a,"font-size:min(50vw,200px);text-align:center","🧸");u.className="c";const h=el("div",a,"position:absolute;left:0;right:0;top:16px;font-size:3rem","🙂");let n=0,volta;
 u.onpointerdown=e=>{const F=["😄","😆","🥰","🤣","😍"];h.textContent=F[n++%5];info(["Hi hi hi!","Ha ha ha!","Que cócegas!"][n%3]);treme(u);[600,750,900,700].forEach((f,i)=>setTimeout(()=>som(f,.1,"triangle",f*1.3),i*90));const p=pos(a,e);part(a,p[0],p[1],"💖",5);clearTimeout(volta);volta=setTimeout(()=>h.textContent="🙂",1500)}}
function lousa(a,info){info("Desenha com o dedo!");const c=el("canvas",a,"display:block;background:#14532D");c.width=a.clientWidth;c.height=a.clientHeight;const g=c.getContext("2d");let cor="#fff",on=false,ant;
 const barra=el("div",a,"position:absolute;left:0;right:0;bottom:8px;display:flex;gap:8px;justify-content:center");
 ["#fff","#FACC15","#F87171","#60A5FA","#14532D"].forEach(v=>{const b=el("button",barra,"width:44px;height:44px;padding:0;border:2px solid #fff;background:"+v,v=="#14532D"?"🧽":"");b.onclick=()=>cor=v});
 el("button",barra,"padding:0 10px","Limpar").onclick=()=>g.clearRect(0,0,c.width,c.height);
 c.onpointerdown=e=>{on=true;ant=pos(a,e);c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>on=false;
 c.onpointermove=e=>{if(!on)return;const p=pos(a,e);g.strokeStyle=cor;g.lineWidth=cor=="#14532D"?36:8;g.lineCap="round";g.beginPath();g.moveTo(...ant);g.lineTo(...p);g.stroke();ant=p}}
const BR={bola:["⚽",bola],tambor:["🥁",tambor],foguete:["🚀",foguete],urso:["🧸",urso],lousa:["🎨",lousa]};
const $id=i=>document.getElementById(i);
function para(){
  clearInterval(rel);cancelAnimationFrame(raf);
  const a=$id("palco-brinquedo");[...a.children].forEach(c=>c.innerHTML="");a.innerHTML="";a.onpointerdown=a.onpointerup=a.onpointercancel=null;
}
window.abrirRecreio=function(nome){
  const b=BR[nome];if(!b)return;
  $id("modal-recreio").style.display="flex";para();
  $id("recreio-titulo").textContent=b[0]+" Hora de brincar!";
  const a=$id("palco-brinquedo");let s=60;
  const tempo=()=>$id("recreio-tempo").textContent="⏱️ "+s+"s";tempo();
  /* o brinquedo ocupa o palco; a frase de ajuda fica por cima */
  const area=el("div",a,"position:absolute;left:0;right:0;top:36px;bottom:0;overflow:hidden;touch-action:none");
  const ajuda=el("div",a,"position:absolute;left:8px;right:8px;top:8px;font-weight:800;pointer-events:none");
  b[1](area,t=>ajuda.textContent=t);
  rel=setInterval(()=>{s--;tempo();if(s<=0){para();el("div",a,"font-size:1.4rem;font-weight:900","A hora de brincar acabou! 👏");som(523,.5)}},1000);
};
window.fecharRecreio=function(){para();$id("modal-recreio").style.display="none"};
})();
