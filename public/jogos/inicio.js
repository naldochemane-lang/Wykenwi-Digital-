const G=[
 {n:"Balões",e:"🎈",c:"#EF4444",a:"4–6",run:typeof baloes==="function"?baloes:null},
 {n:"Sons dos animais",e:"🦁",c:"#F59E0B",a:"4–6",run:typeof animais==="function"?animais:null},
 {n:"Mercado dos frutos",e:"🥭",c:"#16A34A",a:"4–6",run:typeof frutos==="function"?frutos:null},
 {n:"Sombras",e:"🦒",c:"#6366F1",a:"4–6",run:typeof sombras==="function"?sombras:null},
 {n:"Primeira letra",e:"🔠",c:"#EC4899",a:"4–6",run:typeof letras==="function"?letras:null},
 {n:"Mercado do Zé",e:"🛒",c:"#0EA5E9",a:"7–9",run:typeof ze==="function"?ze:null},
 {n:"Corrida de contas",e:"🏎️",c:"#F97316",a:"7–9",run:typeof corrida==="function"?corrida:null},
 {n:"Frases desordenadas",e:"🔤",c:"#EC4899",a:"7–9",run:typeof frases==="function"?frases:null},
 {n:"Quiz de Moçambique",e:"🇲🇿",c:"#15803D",a:"7–9",run:typeof quiz==="function"?quiz:null},
 {n:"Relógio",e:"🕒",c:"#8B5CF6",a:"7–9",run:typeof relogio==="function"?relogio:null},
 {n:"Desafio do dia",e:"🔥",c:"#DC2626",a:"7–9",run:typeof dia==="function"?dia:null},
 {n:"Sequência musical",e:"🎵",c:"#7C3AED",a:"7–9",run:typeof musica==="function"?musica:null},
 {n:"Liga os pontos",e:"✨",c:"#1D4ED8",a:"7–9",run:typeof pontos==="function"?pontos:null},
 {n:"Sequência musical",k:"musica46",e:"🎵",c:"#7C3AED",a:"4–6",run:typeof musica==="function"?musica:null},
 {n:"Liga os pontos",k:"pontos46",e:"✨",c:"#1D4ED8",a:"4–6",run:typeof pontos==="function"?pontos:null}];
function menu(){
  if(window.PAGINA){if(APP)send("wk-sair");else location.href="./";return}
  calar();clearTimeout(tm);try{speechSynthesis.cancel()}catch(e){}
  cur=null;lock=false;pos=0;total();$("#back").hidden=true;$("#ttl").textContent="Jogos novos";
  $("#main").innerHTML='<div class="chips" id="fl"></div><div class="grid" id="gr"></div>';
  ["Todos","4–6","7–9"].forEach(x=>{const b=document.createElement("button");b.className="chip"+(x===F?" on":"");b.textContent=x==="Todos"?x:x+" anos";b.onclick=()=>{F=x;menu()};$("#fl").appendChild(b)});
  G.forEach(g=>{if(F!=="Todos"&&g.a!==F)return;const b=document.createElement("button");b.className="tile";b.style.setProperty("--c",g.c);
    b.innerHTML="<b>"+g.e+"</b><span>"+g.n+"</span><small>"+g.a+" anos</small>";b.onclick=()=>open(g);$("#gr").appendChild(b)});
}
function open(g){cur=g;$("#back").hidden=false;$("#ttl").textContent=g.n;
  total();niveis()}
const IDS_46=["musica46","pontos46"];
const IDS=["baloes","animais","frutos","sombras","letras","ze","corrida","frases","quiz","relogio","desafio","musica","pontos"];
const direct=G[[...IDS,...IDS_46].indexOf(window.JOGO||P.get("jogo"))];
$("#back").onclick=()=>{
  if($("#stage"))return niveis();
  if(direct&&APP){parar();send("wk-sair")}else menu();
};
if(direct)open(direct);else menu();
if(direct&&P.has("surpresa")){$("header").hidden=true;jogar(1);const a=$(".ze-abas");if(a)a.hidden=true}

