/* 9 Relógio */
function face(h,m){
  let t="";for(let i=1;i<=12;i++){const r=i*Math.PI/6;t+='<text x="'+(50+36*Math.sin(r))+'" y="'+(53-36*Math.cos(r))+'" font-size="9" text-anchor="middle" fill="currentColor">'+i+"</text>"}
  return '<svg viewBox="0 0 100 100" width="190" height="190" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="var(--card)" stroke="#F97316" stroke-width="4"/>'+t+'<line x1="50" y1="50" x2="50" y2="29" stroke="currentColor" stroke-width="4" stroke-linecap="round" transform="rotate('+((h%12)*30+m*.5)+' 50 50)"/><line x1="50" y1="50" x2="50" y2="17" stroke="#F97316" stroke-width="3" stroke-linecap="round" transform="rotate('+m*6+' 50 50)"/><circle cx="50" cy="50" r="3" fill="currentColor"/></svg>';
}
function relogio(){
  const f=(H,M)=>H+"h"+String(M).padStart(2,"0"),h=R(1,12),M=[[0],[0,30],[0,15,30,45]][nivel-1],m=pick(M),ans=f(h,m),s=new Set([ans]);let g=0;
  while(s.size<3&&g++<60)s.add(f(R(1,12),pick(M)));
  mcq({big:face(h,m),q:"Que horas são?",opts:sh([...s]),ans:ans,say:"Que horas são?",good:"Hora certa! 🕒"});
}
