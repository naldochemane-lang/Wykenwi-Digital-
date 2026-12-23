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
  return vez("ze"+nivel,ZQ.filter(z=>(z[2]>=0?3:z[1]>1?2:1)===nivel));
}
/* o mesmo dinheiro em todos os níveis: desenha um valor com moedas e notas */
function emMoedas(){
  [...$(".opts").children].forEach(b=>{let x=parseInt(b.textContent,10),h="";
    [10,5,2,1].forEach(v=>{while(x>=v){x-=v;h+='<img src="'+nota(v)+'" alt="" draggable="false" style="width:'+32+'px;height:auto">'}});
    b.insertAdjacentHTML("afterbegin",'<span style="display:flex;flex-wrap:wrap;gap:2px;justify-content:center;align-items:center;margin-bottom:4px">'+h+'</span>')});
}
function ze(){
  if(nivel>3)return troco();
  const z=proximaZ(),a=PR[z[0]],qa=z[1],b=z[2]>=0?PR[z[2]]:null,qb=z[3],pay=z[4];
  const tot=a[1]*qa+(b?b[1]*qb:0),t=pay-tot;
  const figs=prod(a,qa)+(b?'<i class="mais">+</i>'+prod(b,qb):"");
  const linha=(x,q)=>"Compraste <b>"+qtd(x,q)+"</b>. "+(q>1?"Cada um custa ":"Custa ")+x[1]+" MT.";
  const contas=[...Array(qa).fill(a[1]),...(b?Array(qb).fill(b[1]):[])];
  const falar=x=>x.replace(/<br>/g," ").replace(/<[^>]*>/g,"").replace(/MT/g,"meticais");
  const pagar=()=>{
    const q="Gastaste <b>"+tot+" MT</b>.<br>Deste ao Zé <b>"+pay+" MT</b>.<br>Quanto dinheiro o Zé te devolve?<br><small>Faz: "+pay+" − "+tot+"</small>";
    mcq({q,big:figs,cls:"prods",opts:near(t,5).map(x=>x+" MT"),ans:t+" MT",say:falar(q.split("<br><small>")[0]),good:"Certo! O troco é "+t+" MT 💰"});
    emMoedas();
  };
  if(contas.length===1)return pagar();
  const q=linha(a,qa)+(b?"<br>"+linha(b,qb):"")+"<br>Quanto gastaste ao todo?<br><small>Junta: "+contas.join(" + ")+"</small>";
  mcq({q,big:figs,cls:"prods",opts:near(tot,5).map(x=>x+" MT"),ans:tot+" MT",say:falar(q.split("<br><small>")[0])});
  emMoedas();
  [...$(".opts").children].forEach(btn=>btn.onclick=()=>{if(lock)return;if(btn.textContent!==tot+" MT")return wrong(btn,"Conta outra vez, devagar 💪");
    lock=true;btn.classList.add("good");msg("Muito bem! Agora o troco.");clearTimeout(tm);const jogo=cur,st=$("#stage .opts");
    tm=setTimeout(()=>{if(cur===jogo&&st.isConnected){lock=false;msg("");pagar()}},1400)});
}

/* níveis 4, 5 e 6: Troco Certo (caixa da barraca) */
const COMPRAS=[["🍞","pão"],["🧃","sumo"],["📓","caderno"],["🥭","cesto de mangas"],["🥛","leite"],["🐟","peixe"],["🧼","sabão"],["🥥","cesto de cocos"]];
/* fotos em dinheiro/<valor>.webp */
const nota=v=>(window.DIN&&DIN[v])||"dinheiro/"+v+".webp";
function troco(){
  const [e,n]=vez("troco",COMPRAS),cfg={4:{t:60,pay:[50],p:()=>5*R(2,9)},5:{t:50,pay:[100],p:()=>5*R(5,19)},6:{t:60,pay:[100,200,500,1000],p:x=>x<500?R(23,97):5*R(30,x/5-10)}}[nivel];
  const pay=pick(cfg.pay),preco=cfg.p(pay),t=pay-preco,dados=[];
  const din=()=>"background:none;border:0;padding:0;line-height:0";
  const foto=(v,k=1)=>'<img src="'+nota(v)+'" alt="'+v+' MT" draggable="false" style="width:'+k*(v<20?{1:48,2:52,5:56,10:60}[v]:88)+'px;height:auto;border-radius:'+(v<20?0:5)+'px;box-shadow:'+(v<20?"none":"0 2px 5px #0005")+'">';
  $("#stage").innerHTML='<div class="big">'+e+'</div><div class="q">O cliente comprou <b>'+n+'</b> por <b>'+preco+' MT</b>.<br>Pagou com <b>'+pay+' MT</b>. Dá o troco!</div>'+foto(pay,1.3)+'<div id="tempo" style="width:100%;height:12px;border-radius:9px;background:#8883;overflow:hidden"><i style="display:block;height:100%;width:100%;background:#16A34A"></i></div><div id="mesa" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;min-height:62px;width:100%"></div><div class="q" id="soma"></div><div id="caixa" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div><button class="ok" id="dar">Entregar troco ✔</button>';
  say("Dá o troco certo");
  const barraT=$("#tempo"),mesa=$("#mesa"),soma=()=>dados.reduce((a,b)=>a+b,0);
  const mostra=()=>{$("#soma").textContent="Juntaste: "+soma()+" MT";mesa.innerHTML="";dados.forEach((v,i)=>{const b=document.createElement("button");b.innerHTML=foto(v,.8);b.style.cssText=din();b.onclick=()=>{if(lock)return;dados.splice(i,1);mostra()};mesa.appendChild(b)})};
  [1,2,5,10,20,50,100,200,500].forEach(v=>{const b=document.createElement("button");b.innerHTML=foto(v);b.style.cssText=din();b.onclick=()=>{if(lock||dados.length>=20)return;dados.push(v);mostra()};$("#caixa").appendChild(b)});
  $("#dar").onclick=()=>{if(lock)return;if(soma()!==t)return wrong($("#dar"),soma()<t?"Falta dinheiro. Junta mais 💪":"Deste a mais. Toca numa moeda para tirar.");lock=true;clearInterval(rel);win(null,"Troco certo: "+t+" MT! 💰")};
  const fim=Date.now()+cfg.t*1000;
  const rel=setInterval(()=>{
    if(!barraT.isConnected||lock)return clearInterval(rel);
    const resta=Math.max(0,fim-Date.now())/(cfg.t*1000);barraT.firstChild.style.width=resta*100+"%";if(resta<.25)barraT.firstChild.style.background="#DC2626";
    if(!resta){clearInterval(rel);lock=true;res.push(false);barra();msg("Acabou o tempo! O troco era "+t+" MT ⏰");go(2500)}
  },200);
  mostra();
}
