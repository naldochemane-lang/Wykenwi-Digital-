/* 7 Frases desordenadas */
const FS=[["O Zé vai à escola","A Ana bebe leite","O gato dorme muito","O sol é quente","A vaca come capim","Eu leio um livro"],
 ["O leão dorme na savana","Eu gosto de manga doce","As crianças brincam no quintal","O pai pesca no rio","A minha escola é bonita"],
 ["A mãe cozinha arroz com feijão","O mar de Maputo é azul","De manhã eu lavo os meus dentes","O elefante bebe água no grande rio","A avó conta uma história à noite"]];
function frases(){
  const g=window.Adapta?Adapta.grau(cur.k||cur.n):0,l=[...FS[nivel-1]].sort((a,b)=>a.length-b.length),m=Math.ceil(l.length*.6);
  const w=vez("fs"+nivel+"-"+g,g===0?l.slice(0,m):g===2?l.slice(-m):l).split(" ");let k=0;
  $("#stage").innerHTML='<div class="q">Toca nas palavras pela ordem certa</div><div class="sent" id="st">…</div><div class="chp"></div>';
  say("Ordena a frase");
  sh(w).forEach(x=>{const b=document.createElement("button");b.textContent=x;
    b.onclick=()=>{if(lock||b.disabled)return;if(x===w[k]){k++;b.disabled=true;$("#st").textContent=w.slice(0,k).join(" ");if(k===w.length){lock=true;say(w.join(" "));win()}}else wrong(b,"Essa palavra vem mais tarde")};
    $(".chp").appendChild(b)});
}
