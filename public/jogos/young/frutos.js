/* 3 Mercado dos frutos */
const FR=[["🥭","mangas"],["🍌","bananas"],["🍍","ananases"],["🍉","melancias"],["🥥","cocos"],["🍊","laranjas"]];
function frutos(){
  const f=pick(FR),N=R(...[[2,4],[4,7],[7,12]][nivel-1]),pilha=[];let n=0;
  const bump=()=>{const c=$(".cesto");c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump")};
  const voa=b=>{const r=b.getBoundingClientRect(),c=$(".cesto").getBoundingClientRect(),s=document.createElement("span");
    s.className="voa";s.textContent=f[0];s.style.left=r.left+r.width/2-16+"px";s.style.top=r.top+r.height/2-16+"px";document.body.appendChild(s);b.classList.add("in");
    const fim=()=>{s.remove();m.style.opacity=1;m.classList.add("cai");$("#cnt").textContent=n;bump();if(n>0)say(U[n])};
    const m=document.createElement("span"),k=$(".dentro").children.length;let rw=0,rest=k;while(rest>=Math.max(5-rw,1))rest-=Math.max(5-rw++,1);
    const cap=Math.max(5-rw,1);m.textContent=f[0];m.style.opacity=0;
    m.style.left=((rest-(cap-1)/2)*29+(Math.random()*8-4))+"px";m.style.bottom=(rw*17+Math.random()*4)+"px";m.style.rotate=(Math.random()*40-20)+"deg";
    $(".dentro").appendChild(m);b._m=m;
    const mr=m.getBoundingClientRect(),dx=mr.left+mr.width/2-(r.left+r.width/2),dy=mr.top+mr.height/2-(r.top+r.height/2);
    if(s.animate)s.animate([{transform:"translate(0,0) scale(1)"},{transform:"translate("+dx/2+"px,"+(dy/2-40)+"px) scale(1.2)",offset:.45},{transform:"translate("+dx+"px,"+dy+"px) scale(.5)"}],{duration:500,easing:"ease-in"}).onfinish=fim;else fim()};
  $("#stage").innerHTML='<div class="tgt">'+f[0]+' <b>'+N+'</b></div><div class="dots">'+(nivel<3?"●".repeat(N):"")+'</div><div class="tray"></div><div class="cesto"><div class="bk"><img class="cb" src="cesto.webp" alt=""><div class="dentro"></div><img class="cfr" src="cesto.webp" alt=""><div class="num"><b id="cnt">0</b></div></div></div><button class="ok" id="cf">Confirmar ✔</button>';
  const ins="Põe "+U[N]+" "+f[1]+" no cesto";say(ins);ear(ins);
  for(let i=0;i<12;i++){const b=document.createElement("button");b.className="fr";b.textContent=f[0];
    b.onclick=()=>{if(lock||b.classList.contains("in"))return;n++;pilha.push(b);voa(b)};$(".tray").appendChild(b)}
  $(".cesto").onclick=()=>{if(lock||!pilha.length)return;const x=pilha.pop();x.classList.remove("in");x._m.remove();n--;$("#cnt").textContent=n;bump()};
  $("#cf").onclick=()=>{if(lock)return;if(n===N){lock=true;win(null,"Muito bem! 🎉","Muito bem! São "+U[N])}else{falhou=true;cara(false);const t=n<N?"Faltam "+(N-n):"Tens "+(n-N)+" a mais";msg(t);say(t.replace(/\d+/,x=>U[x]))}};
}
