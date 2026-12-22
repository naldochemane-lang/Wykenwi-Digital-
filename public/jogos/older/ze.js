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
function ze(){
  const z=proximaZ(),a=PR[z[0]],qa=z[1],b=z[2]>=0?PR[z[2]]:null,qb=z[3],pay=z[4];
  const tot=a[1]*qa+(b?b[1]*qb:0),t=pay-tot;
  const figs=prod(a,qa)+(b?'<i class="mais">+</i>'+prod(b,qb):"");
  const linha=(x,q)=>"Compraste <b>"+qtd(x,q)+"</b>. "+(q>1?"Cada um custa ":"Custa ")+x[1]+" MT.";
  const contas=[...Array(qa).fill(a[1]),...(b?Array(qb).fill(b[1]):[])];
  const falar=x=>x.replace(/<br>/g," ").replace(/<[^>]*>/g,"").replace(/MT/g,"meticais");
  const pagar=()=>{
    const q="Gastaste <b>"+tot+" MT</b>.<br>Deste ao Zé <b>"+pay+" MT</b>.<br>Quanto dinheiro o Zé te devolve?<br><small>Faz: "+pay+" − "+tot+"</small>";
    mcq({q,big:figs,cls:"prods",opts:near(t,5).map(x=>x+" MT"),ans:t+" MT",say:falar(q.split("<br><small>")[0]),good:"Certo! O troco é "+t+" MT 💰"});
  };
  if(contas.length===1)return pagar();
  const q=linha(a,qa)+(b?"<br>"+linha(b,qb):"")+"<br>Quanto gastaste ao todo?<br><small>Junta: "+contas.join(" + ")+"</small>";
  mcq({q,big:figs,cls:"prods",opts:near(tot,5).map(x=>x+" MT"),ans:tot+" MT",say:falar(q.split("<br><small>")[0])});
  [...$(".opts").children].forEach(btn=>btn.onclick=()=>{if(lock)return;if(btn.textContent!==tot+" MT")return wrong(btn,"Conta outra vez, devagar 💪");
    lock=true;btn.classList.add("good");msg("Muito bem! Agora o troco.");clearTimeout(tm);const jogo=cur,st=$("#stage .opts");
    tm=setTimeout(()=>{if(cur===jogo&&st.isConnected){lock=false;msg("");pagar()}},1400)});
}
