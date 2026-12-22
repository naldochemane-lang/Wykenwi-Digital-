/* 4 Sombras */
let ultSombra="";
function sombras(){
  const S=["🦒","🐘","🦁","🍍","🥭","🚗","⭐","🏠","🐢","🦋","🐟","🌳","🍌","🍉","⚽","🚲","✈️","⛵","🐘","🐓","🐐","🐸","🔑","☂️","🦆"].filter((x,i,a)=>a.indexOf(x)===i),t=pick(S.filter(x=>x!==ultSombra)),o=sh([t,...sh(S.filter(x=>x!==t)).slice()]);ultSombra=t;
  $("#stage").className="";$("#stage").innerHTML='<div class="card" style="min-height:0;padding:10px;gap:8px"><div class="q">Arrasta a peça certa para a sombra</div><div id="alvo" style="margin:0 auto;width:108px;height:108px;border:4px dashed #6366F1;border-radius:28px;display:flex;align-items:center;justify-content:center"><span class="shadow" style="font-size:4rem">'+fig(t)+'</span></div></div><div id="pecas" style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px;margin-top:8px;text-align:center"></div>';
  say("Arrasta a peça certa para a sombra");
  const alvo=$("#alvo");
  o.forEach(v=>{const b=document.createElement("button");b.innerHTML=fig(v);b.style.cssText="font-size:min(12vw,3.1rem);line-height:1.2;min-width:0;background:none;border:0;padding:0;touch-action:none;position:relative;z-index:5";
    let x0,y0,on=false;const volta=()=>{on=false;b.style.transform=""};
    b.onpointerdown=e=>{if(lock)return;on=true;x0=e.clientX;y0=e.clientY;b.setPointerCapture(e.pointerId)};
    b.onpointermove=e=>{if(on)b.style.transform="translate("+(e.clientX-x0)+"px,"+(e.clientY-y0)+"px) scale(1.15)"};
    b.onpointercancel=volta;
    b.onpointerup=e=>{if(!on||lock)return volta();const r=alvo.getBoundingClientRect(),dentro=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom;volta();
      if(!dentro)return;if(v===t){lock=true;b.style.visibility="hidden";alvo.firstChild.classList.remove("shadow");alvo.style.borderColor="#16A34A";win(null,"Encaixou! 🎉")}else wrong(b,"Essa peça não encaixa")};
    $("#pecas").appendChild(b)});
}
