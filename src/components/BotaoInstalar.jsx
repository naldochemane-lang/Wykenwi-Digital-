import React, { useState, useEffect } from 'react';
import { useInstalarApp, initPwa } from '../pwa.js';

const CHAVE = 'lerbem-instalar-ocultar';
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

const foiOcultado = () => {
  try { return Date.now() - Number(localStorage.getItem(CHAVE) || 0) < SETE_DIAS; }
  catch { return false; }
};

export default function BotaoInstalar({ posicao = 'fixed', zIndex = 9999 }) {
  const { jaInstalada, podeInstalar, mostrarAjudaIOS, instalar } = useInstalarApp();
  useEffect(() => { initPwa(); }, []); // regista o service worker (só corre uma vez)
  const [oculto, setOculto] = useState(foiOcultado);
  if (jaInstalada || oculto || (!podeInstalar && !mostrarAjudaIOS)) return null;

  const fechar = () => {
    try { localStorage.setItem(CHAVE, String(Date.now())); } catch { /* ignora */ }
    setOculto(true);
  };
  const aoInstalar = async () => {
    const r = await instalar();
    if (r === 'dismissed') fechar();
  };

  return (
    <div role="dialog" aria-label="Instalar a Wykenwi School" style={{
      position: posicao, left: 12, right: 12, zIndex,
      bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
      background: '#fff', border: '3px solid #F97316', borderRadius: 20, padding: '12px 14px',
      boxShadow: '0 8px 0 #C2410C55, 0 12px 30px rgba(0,0,0,.25)',
      display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Nunito,sans-serif',
    }}>
      <div style={{ fontSize: '2rem' }}>📲</div>
      <div style={{ flex: 1, fontWeight: 800, fontSize: '.9rem', color: '#1C1917', lineHeight: 1.3 }}>
        {podeInstalar
          ? 'Instala a Wykenwi School no telemóvel e joga mesmo sem internet!'
          : 'Para instalar: toca em Partilhar ⬆️ e escolhe "Adicionar ao ecrã principal".'}
      </div>
      {podeInstalar && (
        <button onClick={aoInstalar} style={{
          background: 'linear-gradient(135deg,#F97316,#C2410C)', color: '#fff', border: 'none', borderRadius: 14,
          padding: '10px 16px', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem',
          boxShadow: '0 4px 0 #9A3412', cursor: 'pointer',
        }}>Instalar</button>
      )}
      <button onClick={fechar} aria-label="Fechar" style={{
        background: 'none', border: 'none', fontSize: '1.2rem', color: '#94A3B8', cursor: 'pointer', padding: 4,
      }}>✕</button>
    </div>
  );
}
