/* 2 Sons dos animais */
const AN=[["🦁","Roarrr","leão"],["🐘","Pruuum","elefante"],["🐊","Nham-nham","crocodilo"],["🐒","Uh-uh-ah","macaco"],["🐄","Muuu","vaca"],["🐔","Cocorocó","galo"],["🐶","Au-au","cão"],["🐱","Miau","gato"],["🐸","Croac","sapo"],["🐑","Béé","ovelha"]];
const som=new Audio();
/* baralha os animais e só repete depois de saírem todos; a fila fica guardada entre aberturas */
let fila=[],anterior="";
function proximoAnimal(){
  try{const g=JSON.parse(localStorage.getItem("wk-animais"));if(g){fila=g.fila;anterior=g.anterior}}catch(e){}
  fila=fila.filter(n=>AN.some(x=>x[0]===n));
  if(!fila.length){fila=sh(AN.map(x=>x[0]));if(fila[0]===anterior)fila.push(fila.shift())}
  anterior=fila.shift();
  try{localStorage.setItem("wk-animais",JSON.stringify({fila,anterior}))}catch(e){}
  return AN.find(x=>x[0]===anterior);
}
function animais(){
  const a=proximoAnimal(),o=sh([a[0],...sh(AN.filter(x=>x[0]!==a[0])).slice(0,nivel).map(x=>x[0])]);
  mcq({q:"Quem faz este som?",big:"🔊",opts:o,ans:a[0],em:1,foto:1,good:"É o "+a[2]+"! 🎉"});
  let falta=false;
  const ouvir=()=>{
    if(P.get("som")==="0")return;
    if(falta){say("Quem faz "+a[1]+"?");return}
    som.currentTime=0;som.play().catch(()=>{});
  };
  /* sem a gravação, volta a ler o som */
  som.onerror=()=>{if(cur&&cur.run===animais){falta=true;const q=$("#stage .q");if(q)q.textContent="Quem faz “"+a[1]+"”?";ouvir()}};
  som.src="sons/"+a[2].normalize("NFD").replace(/[\u0300-\u036f]/g,"")+".mp3";
  ear("");$("#stage .ear").onclick=ouvir;ouvir();
}
