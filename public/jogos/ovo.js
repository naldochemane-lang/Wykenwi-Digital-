/* Ovo surpresa no ecrã de vitória: tocar 3 vezes para partir. wkOvo("animal") ou wkOvo("peixe") */
(function(){
const ANIMAIS=["cao","crocodilo","elefante","galo","gato","girafa","leao","macaco","ovelha","pato","peixe","sapo","tartaruga","vaca"];
const PEIXES=Array.from({length:12},(_,i)=>"f"+i);
const COM_SOM=["cao","crocodilo","elefante","galo","gato","leao","macaco","ovelha","sapo","vaca"];
const chave=k=>"p:"+(sessionStorage.getItem("wk-perfil")||"_")+":"+k;
const ler=(k,v)=>{try{return JSON.parse(localStorage.getItem(chave(k)))??v}catch(e){return v}};
window.wkOvo=function(tipo){
  if(document.getElementById("wk-ovo"))return;
  const lista=tipo==="peixe"?PEIXES:ANIMAIS,tidos=ler("wk-album",[]);
  const ganhos=tipo==="peixe"?Math.floor(ler("wk-pescados",0)/10)
    :Math.floor(Object.values(ler("wk-niveis",{})).flat().reduce((a,b)=>a+(+b||0),0)/3);
  const faltam=lista.filter(a=>!tidos.includes(a));
  if(!faltam.length||ganhos<=lista.length-faltam.length)return;
  const novo=faltam[Math.floor(Math.random()*faltam.length)];
  const f=document.createElement("div");f.id="wk-ovo";
  f.style.cssText="position:fixed;inset:0;z-index:100002;background:#312E81ee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff;font:900 24px system-ui;text-align:center";
  f.innerHTML='<div>Toca 3 vezes no ovo!</div><button style="font-size:130px;background:none;border:0">🥚</button><button style="font:800 16px system-ui;border:0;border-radius:14px;padding:10px 18px">Depois</button>';
  document.body.appendChild(f);
  const [titulo,ovo,sair]=f.children;let toques=0;
  sair.onclick=()=>f.remove();
  const treme=n=>ovo.animate&&ovo.animate([0,-n,n,-n,n,0].map(g=>({transform:"rotate("+g+"deg)"})),{duration:500,iterations:toques?1:Infinity});
  treme(8);
  ovo.onclick=()=>{
    if(toques>=3)return;
    ovo.getAnimations&&ovo.getAnimations().forEach(a=>a.cancel());
    toques++;try{navigator.vibrate&&navigator.vibrate(60*toques)}catch(e){}
    if(toques<3){treme(10+toques*10);titulo.textContent=toques===1?"Está a mexer…":"Só mais uma!";ovo.textContent=toques===2?"🐣":"🥚";return}
    try{localStorage.setItem(chave("wk-album"),JSON.stringify(ler("wk-album",[]).concat(novo)))}catch(e){}
    titulo.textContent=tipo==="peixe"?"Peixe novo! 🎉":"Animal novo! 🎉";sair.textContent="Continuar";
    if(tipo==="peixe"&&typeof FOLHAS!=="undefined"){ovo.textContent="";ovo.style.cssText="width:220px;height:165px;border:0;background:url("+FOLHAS[+novo.slice(1)]+") 0 0/800% 100%"}
    else ovo.innerHTML='<img src="animais/'+novo+'.webp" style="width:220px">';
    new Audio("sons/"+(COM_SOM.includes(novo)?novo+".mp3":"agua/bolha1.mp3")).play().catch(()=>{});
    for(let i=0;i<40;i++){const c=document.createElement("span");c.textContent=["🎊","✨","⭐","🎉"][i%4];
      c.style.cssText="position:absolute;left:50%;top:45%;font-size:26px;pointer-events:none";f.appendChild(c);
      c.animate&&c.animate([{},{transform:"translate("+(Math.random()-.5)*innerWidth+"px,"+(Math.random()-.5)*innerHeight+"px)",opacity:0}],{duration:1200,fill:"forwards"});
      setTimeout(()=>c.remove(),1200)}
  };
};
})();
