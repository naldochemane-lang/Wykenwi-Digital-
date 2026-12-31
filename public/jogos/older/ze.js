/* 5 Mercado do Zé */
const PR=[["um pão",10,"🍞","pao","pães",0],["um ovo",5,"🥚","ovo","ovos",0],["uma manga",15,"🥭","manga","mangas",1],["um sumo",35,"🧃","sumo","sumos",0],["um quilo de arroz",60,"🍚","arroz","quilos de arroz",0],["um leite",45,"🥛","leite","leites",0],["uma banana",5,"🍌","banana","bananas",1],["um caderno",25,"📓","caderno","cadernos",0]];
/* fotos em produtos/: <nome>.webp = 1 unidade; <nome>-2.webp, -3, -4 = foto com essa quantidade certa (opcional; .jpg também serve).
   Sem a foto da quantidade, repete a foto de 1 unidade; sem fotos, mostra o emoji. */
const singles=(n,e,q)=>('<img src="produtos/'+n+'.webp" alt="'+e+'" onerror="pf(this)">').repeat(q);
function pf(i){if(i.dataset.t!=="1"){i.dataset.t="1";i.src=i.src.replace(".webp",".jpg")}else i.replaceWith(document.createTextNode(i.alt))}
function pq(i){if(i.dataset.t!=="1"){i.dataset.t="1";i.src=i.src.replace(".webp",".jpg")}else i.parentNode.innerHTML=singles(i.dataset.n,i.alt,+i.dataset.q)}
const prod=(x,q)=>'<figure class="pr"><div class="im">'+(q>1?'<img class="g" src="produtos/'+x[3]+'-'+q+'.webp" alt="'+x[2]+'" data-n="'+x[3]+'" data-q="'+q+'" onerror="pq(this)">':singles(x[3],x[2],1))+'</div><figcaption>'+(q>1?q+" × ":"")+x[1]+' MT'+(q>1?'<small class="soma">= '+rep(q,x[1])+' MT</small>':"")+'</figcaption></figure>';
const qtd=(x,q)=>q===1?x[0]:(q===2&&x[5]?"duas":U[q])+" "+x[4];
/* Perguntas preparadas: [produto, quantidade, 2.º produto (-1 = nenhum), quantidade, nota com que paga]
   Cada produto+quantidade usa a sua foto: produtos/<nome>.webp (1 unidade) ou produtos/<nome>-<qtd>.webp */
const ZQ=[[0,1,-1,0,20],[1,1,-1,0,10],[6,1,-1,0,10],[2,1,-1,0,20],[7,1,-1,0,50],[3,1,-1,0,50],
 [0,2,-1,0,50],[1,2,-1,0,20],[6,2,-1,0,20],[2,2,-1,0,50],[0,3,-1,0,50],[1,4,-1,0,50],
 [0,1,1,1,20],[1,1,6,1,20],[0,1,2,1,50],[0,2,1,2,50],[6,2,0,1,50]];
/* nível 1: 1 unidade; nível 2: 2 a 4; nível 3: dois produtos */
function proximaZ(){
  const g=window.Adapta?Adapta.grau(cur.k||cur.n):0;
  const total=z=>PR[z[0]][1]*z[1]+(z[2]>=0?PR[z[2]][1]*z[3]:0);
  const l=ZQ.filter(z=>(z[2]>=0?3:z[1]>1?2:1)===nivel).sort((a,b)=>total(a)-total(b)),m=Math.ceil(l.length*.6);
  return vez("ze"+nivel+"-"+g,g===0?l.slice(0,m):g===2?l.slice(-m):l);
}
/* as respostas mostram só notas e moedas; o número fica escondido (para o leitor de ecrã e para o código) */
function emMoedas(){
  [...$(".opts").children].forEach(b=>{const texto=b.textContent;let x=parseInt(texto,10),h="";
    [500,200,100,50,20,10,5,2,1].forEach(v=>{while(x>=v){x-=v;h+='<img src="'+nota(v)+'" alt="" draggable="false" style="width:'+(v<20?38:72)+'px;height:auto">'}});
    b.setAttribute("aria-label",texto);
    b.innerHTML='<span style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center">'+h+'</span><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">'+texto+'</span>'});
}
/* três respostas diferentes, sempre maiores que zero (0 MT não tem moedas para mostrar) */
const perto=n=>sh([n,...sh([n+5,n-5,n+10,n-10].filter(x=>x>0)).slice(0,2)]);
function ze(){
  const z=proximaZ(),a=PR[z[0]],qa=z[1],b=z[2]>=0?PR[z[2]]:null,qb=z[3],pay=z[4];
  const tot=a[1]*qa+(b?b[1]*qb:0),t=pay-tot;
  const figs=prod(a,qa)+(b?'<i class="mais">+</i>'+prod(b,qb):"");
  const linha=(x,q)=>"Compraste <b>"+qtd(x,q)+"</b>. "+(q>1?"Cada um custa ":"Custa ")+x[1]+" MT.";
  const contas=[...Array(qa).fill(a[1]),...(b?Array(qb).fill(b[1]):[])];
  const falar=x=>x.replace(/<br>/g," ").replace(/<[^>]*>/g,"").replace(/MT/g,"meticais");
  const pagar=()=>{
    const q="Gastaste <b>"+tot+" MT</b>.<br>Deste ao Zé <b>"+pay+" MT</b>.<br>Quanto dinheiro o Zé te devolve?<br><small>Faz: "+pay+" − "+tot+"</small>";
    mcq({q,big:figs,cls:"prods",opts:perto(t).map(x=>x+" MT"),ans:t+" MT",say:falar(q.split("<br><small>")[0]),good:"Certo! O troco é "+t+" MT 💰"});
    emMoedas();
  };
  if(contas.length===1)return pagar();
  const q=linha(a,qa)+(b?"<br>"+linha(b,qb):"")+"<br>Quanto gastaste ao todo?<br><small>Junta: "+contas.join(" + ")+"</small>";
  mcq({q,big:figs,cls:"prods",opts:perto(tot).map(x=>x+" MT"),ans:tot+" MT",say:falar(q.split("<br><small>")[0])});
  emMoedas();
  [...$(".opts").children].forEach(btn=>btn.onclick=()=>{if(lock)return;if(btn.textContent!==tot+" MT")return wrong(btn,"Conta outra vez, devagar 💪");
    lock=true;btn.classList.add("good");msg("Muito bem! Agora o troco.");clearTimeout(tm);const jogo=cur,st=$("#stage .opts");
    tm=setTimeout(()=>{if(cur===jogo&&st.isConnected){lock=false;msg("");pagar()}},1400)});
}

/* fotos em dinheiro/<valor>.webp */
const nota=v=>(window.DIN&&DIN[v])||"dinheiro/"+v+".webp";

/* NOVO MODO: DAR O TROCO (integrado no Mercado do Zé) */
const PRODUTOS_TROCO=["banana","manga","pao","leite","ovo","sumo","caderno","arroz"];
const NOTAS_MOEDAS=[1,2,5,10,20,50,100,200,500];
function trocoLivre(){
  parar();
  $("#main").innerHTML=`<div id="area-modo-troco">
  <div class="troco-balcao">
    <div class="troco-bloco"><img id="troco-prod-img" alt="Produto"><small>Preço</small><strong id="troco-preco"></strong></div>
    <div class="troco-bloco"><img id="troco-nota-img" alt="Nota"><small>Cliente pagou</small><strong id="troco-pago"></strong></div>
  </div>
  <div class="troco-bandeja">
    <div class="troco-bandeja-topo"><span>Troco na bandeja:</span><strong id="troco-soma">0 MT</strong></div>
    <div id="troco-itens" class="troco-itens"></div>
  </div>
  <p id="troco-msg" class="troco-msg" aria-live="polite"></p>
  <div id="troco-gaveta" class="troco-gaveta"></div>
  <div class="troco-botoes">
    <button id="troco-limpar" type="button">Limpar</button>
    <button id="troco-confirmar" type="button">Entregar Troco ✓</button>
  </div>
</div>`;
  abasZe("troco");
  const area=$("#area-modo-troco"),elMsg=$("#troco-msg");
  let esperado=0,bandeja=[],travado=false,errouTroco,acertouTroco;
  const total=()=>bandeja.reduce((a,n)=>a+n,0);
  const img=v=>`<img src="${nota(v)}" alt="${v} MT">`;
  function atualizarBandeja(){
    $("#troco-soma").textContent=total()+" MT";
    const itens=$("#troco-itens");itens.innerHTML="";
    bandeja.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.innerHTML=img(v);
      b.onclick=()=>{if(travado)return;bandeja.splice(i,1);atualizarBandeja()};itens.appendChild(b)});
  }
  function novaRodada(){
    travado=false;bandeja=[];atualizarBandeja();elMsg.textContent="";
    let pago,preco;
    const g=window.Adapta?Adapta.grau("troco"):0;
    let falhouTroco=false;
    errouTroco=()=>{if(!falhouTroco){falhouTroco=true;Adapta.resultado("troco",false)}};
    acertouTroco=()=>{if(!falhouTroco)Adapta.resultado("troco",true)};
    if(g===0){pago=pick([10,20]);preco=pick(pago===10?[5,7,8]:[10,12,15])}
    else if(g===1){pago=pick([50,100]);const min=pago===50?15:35;preco=R(0,(pago-5-min)/5)*5+min}
    else{pago=pick([50,100,200]);preco=R(8,pago-5)}
    esperado=pago-preco;
    $("#troco-prod-img").src="produtos/"+pick(PRODUTOS_TROCO)+".webp";
    $("#troco-preco").textContent=preco+" MT";
    $("#troco-nota-img").src=nota(pago);$("#troco-pago").textContent=pago+" MT";
  }
  NOTAS_MOEDAS.forEach(v=>{const b=document.createElement("button");b.type="button";b.innerHTML=img(v)+`<span>${v} MT</span>`;
    b.onclick=()=>{if(travado||bandeja.length>=20)return;bandeja.push(v);atualizarBandeja()};$("#troco-gaveta").appendChild(b)});
  $("#troco-limpar").onclick=()=>{if(travado)return;bandeja=[];atualizarBandeja();elMsg.textContent=""};
  $("#troco-confirmar").onclick=()=>{
    if(travado)return;
    if(total()===esperado){
      travado=true;acertouTroco();elMsg.style.color="#15803D";elMsg.textContent=`Certo! Troco de ${esperado} MT entregue! ⭐ +1`;
      /* a estrela entra no total dos jogos e a app recebe o XP */
      prog["Dar o Troco"]=[((prog["Dar o Troco"]||[])[0]||0)+1];
      try{localStorage.setItem("wk-niveis",JSON.stringify(prog))}catch(e){}
      total();
      send("wk-acerto",10);if(prog["Dar o Troco"][0]%5===0)pagar(2);try{const k="p:"+(sessionStorage.getItem("wk-perfil")||"_")+":wk-missoes",d=new Date().toDateString();let m=JSON.parse(localStorage.getItem(k)||"null");if(!m||m.d!==d)m={d:d,c:{}};m.c.trocos=(m.c.trocos||0)+1;localStorage.setItem(k,JSON.stringify(m))}catch(e){}try{const k="p:"+(sessionStorage.getItem("wk-perfil")||"_")+":wk-missoes",d=new Date().toDateString();let m=JSON.parse(localStorage.getItem(k)||"null");if(!m||m.d!==d)m={d:d,c:{}};m.c.acertos=(m.c.acertos||0)+1;localStorage.setItem(k,JSON.stringify(m))}catch(e){}
      setTimeout(()=>{if(area.isConnected)novaRodada()},1600);
    }else if(total()<esperado){elMsg.style.color="#B45309";elMsg.textContent="Ainda falta dinheiro na bandeja!"}
    else{errouTroco();elMsg.style.color="#DC2626";elMsg.textContent="Passou do troco! Toca numa nota na bandeja para tirar."}
  };
  say("Dá o troco certo");
  novaRodada();
}

/* Abas de troca de modo, logo abaixo do título */
function abasZe(ativa){
  $("#main").insertAdjacentHTML("afterbegin",`<div class="ze-abas">
  <button id="aba-comprar" type="button" class="ze-aba" onclick="alternarModoZe('comprar')">🛒 Comprar</button>
  <button id="aba-troco" type="button" class="ze-aba" onclick="alternarModoZe('troco')">💵 Dar o Troco</button>
</div>`);
  $("#aba-"+ativa).classList.add("ativa");
}
function alternarModoZe(modo){
  if($("#aba-"+modo).classList.contains("ativa"))return;
  modo==="troco"?trocoLivre():niveis();
}
document.head.insertAdjacentHTML("beforeend",`<style>
.ze-abas { display: flex; gap: 8px; justify-content: center; margin: 10px auto 14px; max-width: 420px; padding: 0 12px; }
.ze-aba { flex: 1; padding: 10px; border-radius: 14px; border: 2px solid #CBD5E1; background: #fff; font-weight: 800; font-size: 15px; color: #475569; cursor: pointer; }
.ze-aba.ativa { background: #16A34A; border-color: #15803D; color: #fff; }
#area-modo-troco { max-width: 440px; margin: 0 auto; padding: 0 14px 24px; display: flex; flex-direction: column; gap: 12px; }
.troco-balcao { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #fff; padding: 12px; border-radius: 18px; border: 2px solid #E2E8F0; }
.troco-bloco { display: flex; flex-direction: column; align-items: center; background: #F8FAFC; padding: 8px; border-radius: 14px; }
.troco-bloco img { height: 48px; object-fit: contain; margin-bottom: 4px; }
.troco-bloco small { font-size: 12px; color: #64748B; }
.troco-bloco strong { font-size: 19px; color: #0F172A; }
.troco-bandeja { background: #FEF3C7; border: 2px dashed #F59E0B; border-radius: 16px; padding: 10px; }
.troco-bandeja-topo { display: flex; justify-content: space-between; font-weight: 700; color: #92400E; margin-bottom: 6px; }
.troco-itens { display: flex; flex-wrap: wrap; gap: 6px; min-height: 38px; align-items: center; }
.troco-itens img { height: 36px; cursor: pointer; }
.troco-msg { text-align: center; font-weight: 700; min-height: 22px; margin: 0; }
.troco-gaveta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.troco-gaveta button { background: #fff; border: 2px solid #CBD5E1; border-radius: 12px; padding: 6px; display: flex; flex-direction: column; align-items: center; font-weight: 800; font-size: 12px; cursor: pointer; }
.troco-gaveta img { height: 34px; object-fit: contain; }
.troco-botoes { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; }
.troco-botoes button { padding: 12px; border: none; border-radius: 14px; font-weight: 800; font-size: 15px; cursor: pointer; }
#troco-limpar { background: #E2E8F0; color: #334155; }
#troco-confirmar { background: #16A34A; color: #fff; }
/* extras: emoji e moedas na bandeja */
.troco-itens button{border:0;background:none;padding:0;line-height:0}
.troco-gaveta button{color:#334155}
</style>`);
