/* O que falta na mesa? 3 níveis; 5 rondas; passa com 3 certas à primeira. */
(function(){
const $=s=>document.querySelector(s),sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const ITENS=[...["arroz","banana","caderno","leite","manga","ovo","sumo"].map(n=>[n,"produtos/"+n+".webp"]),
  ...[["vaca"],["macaco"],["ovelha"],["cão","cao"],["galo"],["gato"],["leão","leao"],["sapo"],["pato"],["elefante"]].map(([n,f])=>["o "+n,"animais/"+(f||n)+".webp"])]
  .map(([n,f])=>({n:n.replace(/^o /,""),f}));
const NIVEIS=[{itens:3,ms:4500},{itens:4,ms:4000},{itens:5,ms:3500}];
const CHAVE="O que falta na mesa?",APP=window.parent!==window,SOM=new URLSearchParams(location.search).get("som")!=="0";
let prog={},nivel=0,ronda=0,certas=0,falhou=false,temporizadores=[],jogando=false;
try{prog=JSON.parse(localStorage.getItem("wk-niveis"))||{}}catch(e){}
const est=()=>prog[CHAVE]||[0,0,0];
const estrelas=n=>"⭐".repeat(n)+"☆".repeat(3-n);
const depois=(f,ms)=>temporizadores.push(setTimeout(f,ms));
function diz(t){$("#instrucao").textContent=t;if(!SOM)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="pt-PT";speechSynthesis.speak(u)}catch(e){}}
const imagem=i=>'<img src="'+i.f+'" alt="'+i.n+'">';
function cara(feliz){const i=new Image();i.className="cara";i.alt="";i.onload=()=>{document.body.appendChild(i);setTimeout(()=>i.remove(),1100)};i.src="fotos/"+(feliz?"feliz":"triste")+"-4-6.jpg"}
function limpar(){temporizadores.forEach(clearTimeout);temporizadores=[];$("#opcoes").innerHTML="";$("#mesa").innerHTML="";$("#tempo").style.cssText="width:0"}
function botao(texto,fazer,classe){const b=document.createElement("button");b.className=classe||"btn";b.innerHTML=texto;b.onclick=fazer;$("#opcoes").appendChild(b);return b}
function menu(){
  limpar();jogando=false;
  $("#estrelas").textContent=Object.values(prog).flat().reduce((a,b)=>a+b,0);
  $("#mesa").style.display="none";$("#barra").style.display="none";
  diz("Escolhe o nível");
  est().forEach((e,i)=>{const fechado=i>0&&!est()[i-1];botao("<span>"+(fechado?"🔒 ":"")+"Nível "+(i+1)+"</span><span>"+estrelas(e)+"</span>",()=>comecar(i),"btn lv").disabled=fechado});
}
function comecar(n){nivel=n;ronda=0;certas=0;jogando=true;$("#mesa").style.display="";$("#barra").style.display="";novaRonda()}
function novaRonda(){
  limpar();falhou=false;
  const {itens,ms}=NIVEIS[nivel],todos=sh(ITENS),mesa=todos.slice(0,itens),falta=mesa[0],outros=todos.slice(itens,itens+2);
  const por=lista=>{$("#mesa").innerHTML='<div id="cortina">✨ Abracadabra! ✨</div>'+lista.map(i=>'<div class="item">'+imagem(i)+'</div>').join("")};
  por(sh(mesa));diz("Ronda "+(ronda+1)+" de 5. Olha bem para a mesa!");
  const t=$("#tempo");t.style.width="100%";t.offsetWidth;t.style.transition="width "+ms+"ms linear";t.style.width="0";
  depois(()=>{
    $("#cortina").classList.add("fechada");
    depois(()=>{
      por(sh(mesa.slice(1)));const c=$("#cortina");c.style.transition="none";c.classList.add("fechada");c.offsetWidth;c.style.transition="";c.classList.remove("fechada");
      diz("O que desapareceu?");
      let feito=false;
      sh([falta,...outros]).forEach(i=>{const b=botao(imagem(i)+i.n,()=>{
        if(feito)return;
        if(i!==falta){falhou=true;b.classList.add("errado");b.disabled=true;cara(false);diz("Tenta outra vez!");return}
        feito=true;b.classList.add("certo");cara(true);diz("Muito bem!");
        if(!falhou)certas++;ronda++;
        if(APP)parent.postMessage({tipo:"wk-acerto",valor:10},location.origin);
        depois(ronda<5?novaRonda:fim,1800);
      },"op")});
    },900);
  },ms);
}
function fim(){
  limpar();jogando=true;$("#mesa").style.display="none";$("#barra").style.display="none";
  const passou=certas>=3,n=passou?certas-2:0,s=[...est()];
  s[nivel]=Math.max(s[nivel],n);prog[CHAVE]=s;try{localStorage.setItem("wk-niveis",JSON.stringify(prog))}catch(e){}
  $("#estrelas").textContent=Object.values(prog).flat().reduce((a,b)=>a+b,0);
  diz((passou?"Passaste o nível! ":"Quase! Tenta outra vez. ")+certas+" certas em 5. "+estrelas(n));
  if(passou&&nivel<2)botao("Nível "+(nivel+2)+" ▶",()=>comecar(nivel+1));
  botao("Jogar outra vez",()=>comecar(nivel));botao("Níveis",menu);
}
$("#voltar").onclick=()=>{if(jogando)return menu();if(APP)parent.postMessage({tipo:"wk-sair"},location.origin);else location.href="jogos-novos.html"};
menu();
})();
