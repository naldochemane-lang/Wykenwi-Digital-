/* 11 Sequência musical */
let acS;
function nota(f){try{acS=acS||new AudioContext();acS.resume();const o=acS.createOscillator(),g=acS.createGain(),t=acS.currentTime;o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g).connect(acS.destination);o.start(t);o.stop(t+.45)}catch(e){}}
function musica(){
  const seq=Array.from({length:nivel+1+(kid()?0:Math.floor(res.length/2))},()=>R(0,3));let k=0,ouvir=true;
  $("#stage").innerHTML='<div class="torcida" id="mc"><span>🐒</span></div><div class="q" id="iq">Ouve e olha…</div><div id="sim" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%"></div>';
  const q=$("#iq"),bs=[["#DC2626",262],["#2563EB",330],["#16A34A",392],["#EAB308",523]].map(([c,f],i)=>{const b=document.createElement("button");b.setAttribute("aria-label",["Vermelho","Azul","Verde","Amarelo"][i]);
    b.style.cssText="height:110px;border:0;border-radius:28px;opacity:.45;transition:.15s;background:"+c;
    b.acende=()=>{nota(f);b.style.opacity=1;b.style.transform="scale(1.1)";b.style.boxShadow="0 0 30px 10px "+c;navigator.vibrate&&navigator.vibrate(40);const n=document.createElement("span"),r=b.getBoundingClientRect();n.className="cf";n.textContent=["🎵","🎶","✨","⭐"][i];n.style.cssText="left:"+(r.left+r.width/2)+"px;top:"+r.top+"px;--x:"+R(-50,50)+"px;--y:-110px";document.body.appendChild(n);setTimeout(()=>n.remove(),900);setTimeout(()=>{b.style.opacity=.45;b.style.transform="";b.style.boxShadow=""},330)};
    b.onclick=()=>{if(ouvir||lock)return;b.acende();
      if(i!==seq[k]){ouvir=true;nota(110);navigator.vibrate&&navigator.vibrate(200);$("#mc").innerHTML="<span>🙈</span>";wrong(b,"Ouve outra vez 👂");setTimeout(toca,1000);return}
      if(++k===seq.length){lock=true;$("#mc").innerHTML="<span>🐒</span><span>💃🏾</span><span>🕺🏾</span>";[523,659,784,1047].forEach((f,j)=>setTimeout(()=>nota(f),350+j*130));burst();burst();win(null,"Boa memória! 🎵")}};
    $("#sim").appendChild(b);return b});
  function toca(){if(!q.isConnected)return;ouvir=true;k=0;$("#mc").innerHTML="<span>🐒</span>";q.textContent="Ouve e olha…";
    seq.forEach((v,j)=>setTimeout(()=>{if(q.isConnected)bs[v].acende()},600+j*(kid()?850:600)));
    setTimeout(()=>{if(q.isConnected){ouvir=false;q.textContent="Agora é a tua vez!"}},600+seq.length*(kid()?850:600))}
  toca();
}
