/* Primeira letra */
const LT=[["🍌","banana"],["🐱","gato"],["🏠","casa"],["⚽","bola"],["🌞","sol"],["🐟","peixe"],["🥭","manga"],["🍍","ananás"],["🐘","elefante"],["🦁","leão"],["🥚","ovo"],["🐸","sapo"],["🚗","carro"],["🌙","lua"],["🍞","pão"],["🐔","galinha"],["🦒","girafa"],["🍉","melancia"],["✏️","lápis"],["📖","livro"],["🥥","coco"],["🐶","cão"]];
let ultLetra="";
function letras(){
  let a=pick(LT);while(a[1]===ultLetra)a=pick(LT);ultLetra=a[1];
  const L=a[1][0].toUpperCase(),outras=[...new Set(LT.map(x=>x[1][0].toUpperCase()))].filter(x=>x!==L),o=sh([L,...sh(outras).slice(0,Math.min(3,nivel+(window.Adapta&&Adapta.grau(cur.k||cur.n)===2?1:0)))]);
  mcq({q:"Com que letra começa “"+a[1]+"”?",big:a[0],opts:o,ans:L,em:1,say:"Com que letra começa "+a[1]+"?",good:a[1]+" começa com a letra "+L+"! 🎉"});
}
