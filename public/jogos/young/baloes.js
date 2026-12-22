/* 1 Balões */
const COL=["#EF4444","#F97316","#6366F1","#0EA5E9","#EC4899","#16A34A"];
function pum(){
  if(P.get("som")==="0")return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
    const n=Math.floor(ac.sampleRate*.15),buf=ac.createBuffer(1,n,ac.sampleRate),x=buf.getChannelData(0);
    for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);
    const src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start()}catch(e){}
}
function estouro(b){
  const r=b.getBoundingClientRect(),c=b.style.getPropertyValue("--c");
  for(let i=0;i<13;i++){const s=document.createElement("span"),a=i*.52,d=45+Math.random()*45;s.className="cf";s.textContent=i?"●":"💥";
    s.style.cssText="left:"+(r.left+r.width/2-10)+"px;top:"+(r.top+r.height/2-14)+"px;color:"+c+";--x:"+(i?Math.cos(a)*d:0)+"px;--y:"+(i?Math.sin(a)*d:0)+"px"+(i?"":";font-size:3.5rem;margin:-14px 0 0 -18px");
    document.body.appendChild(s);setTimeout(()=>s.remove(),900)}
  try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}
}
function baloes(){
  const max=[10,50,100][nivel-1];let t=R(1,max);while(t===ultimo)t=R(1,max);ultimo=t;const v=[t,t,t];while(v.length<9){const x=R(1,max);if(x!==t&&!v.includes(x))v.push(x)}
  $("#stage").innerHTML='<div class="tgt">🎈 <b>'+t+'</b></div><div class="dots">'+(t<=10?"●".repeat(t):"")+'</div><div class="bal"></div>';
  const ins="Rebenta os balões com o número "+U[t];say(ins);ear(ins);let left=3;
  sh(v).forEach((x,i)=>{const b=document.createElement("button");b.className="ball";b.style.cssText="--c:"+COL[i%6]+";animation-delay:"+i*.25+"s";b.textContent=x;
    b.onclick=()=>{if(lock||b.disabled)return;if(x===t){b.style.animationDelay="0s";b.classList.add("pop");b.disabled=true;pum();estouro(b);if(--left===0){lock=true;win(()=>go(1800))}else msg("Pum! Faltam "+left)}else wrong(b,"Esse é o "+x,"Esse é o "+U[x]+". Procura o "+U[t])};
    $(".bal").appendChild(b)});
}
