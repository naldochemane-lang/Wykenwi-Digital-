import { useEffect, useState } from 'react';

// Os peixes vêm da mesma imagem da Pescaria (public/peixes.js), carregada só quando é precisa.
export function usePeixes(preciso) {
  const [, redesenhar] = useState(0);
  useEffect(() => {
    if (!preciso || typeof FOLHAS !== 'undefined') return undefined; // eslint-disable-line no-undef
    let s = document.getElementById('wk-peixes');
    if (!s) {
      s = Object.assign(document.createElement('script'), { id: 'wk-peixes', src: 'peixes.js' });
      s.onerror = () => s.remove();
      document.head.appendChild(s);
    }
    const pronto = () => redesenhar(n => n + 1);
    s.addEventListener('load', pronto);
    return () => s.removeEventListener('load', pronto);
  }, [preciso]);
  return typeof FOLHAS !== 'undefined' ? FOLHAS : []; // eslint-disable-line no-undef
}

// O avatar é um emoji ou "img:<animal>" (ex.: img:leao, img:f3 para um peixe).
export default function Avatar({ valor }) {
  const id = String(valor).startsWith('img:') ? valor.slice(4) : null;
  const peixe = id && /^f\d+$/.test(id) ? Number(id.slice(1)) : null;
  const folhas = usePeixes(peixe !== null);
  if (!id) return valor;
  if (peixe === null) return <img src={`animais/${id}.webp`} alt={id} style={{ width: '90%', height: '90%', objectFit: 'contain' }} />;
  return folhas[peixe]
    ? <span role="img" aria-label="peixe" style={{ display: 'block', width: '95%', aspectRatio: '4/3', background: `url(${folhas[peixe]}) 0 0/800% 100%` }} />
    : '🐟';
}
