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
const estrelas=n=>"⭐".repeat(n)+"☆".repeat(3-n);
const total=()=>{$("#stars").textContent="⭐ "+Object.values(prog).flat().reduce((a,b)=>a+b,0)};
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
function win(after,m,v){cara(true);res.push(!falhou);barra();send("wk-acerto",cur&&cur.n==="Relógio"?12:10);m=m||pick(["Muito bem! 🎉","Boa! ⭐","Fantástico! 🌟"]);msg(m);if(kid())say(v||clean(m));burst();after?after():go()}
function wrong(b,t,v){cara(false);falhou=true;if($("#carro"))anda(onde,Math.max(.01,passo(pos)-.18));b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),400);msg(t||"Tenta outra vez 💪");if(kid())say(v||"Tenta outra vez")}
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
  jogadas();parar();nivel=n;res=[];pos=0;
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
function fim(){
  $("#stage").className="card";
  const c=res.filter(Boolean).length,passou=c>=MIN,n=passou?(TOTAL===10?Math.max(1,c-7):c-MIN+1):0,s=[...est(cur)];
  s[nivel-1]=Math.max(s[nivel-1],n);prog[cur.k||cur.n]=s;try{localStorage.setItem("wk-niveis",JSON.stringify(prog))}catch(e){}total();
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
  const s=document.createElement("script");s.src="jogos/economia.js";document.body.appendChild(s);
});
