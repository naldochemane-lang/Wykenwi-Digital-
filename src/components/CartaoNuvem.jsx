import React, { useState } from 'react';
import { codigoLocal, enviar } from '../services/sincronizacao.js';

// Área dos pais: o código do perfil e o botão para guardar o progresso na nuvem.
export default function CartaoNuvem({ perfil }) {
  const codigo = codigoLocal(perfil);
  const [estado, setEstado] = useState('');
  const guardar = async () => {
    setEstado('A guardar…');
    const r = await enviar(perfil);
    setEstado(r === 'ok' ? '✅ Guardado na nuvem.' : r === 'sem-codigo' ? 'Este perfil ainda não tem código. Sai e entra outra vez.' : '📴 Sem internet. Fica guardado no telemóvel e envia depois.');
  };
  return (
    <div style={{ background: '#fff', border: '2px solid #DBEAFE', borderRadius: 16, padding: 14, marginTop: 10, color: '#334155' }}>
      <b>☁️ Levar para outro aparelho</b>
      <div style={{ fontSize: '.8rem', color: '#64748B', margin: '6px 0 8px' }}>
        No outro aparelho, toca em <b>“Já tenho um código”</b> e escreve:
      </div>
      <div style={{ textAlign: 'center', fontFamily: "'Baloo 2',cursive", fontSize: '1.9rem', letterSpacing: 3, color: '#1D4ED8', background: '#EFF6FF', borderRadius: 12, padding: '6px 0' }}>
        {codigo || '—'}
      </div>
      <button type="button" onClick={guardar} style={{ width: '100%', marginTop: 10, border: 0, borderRadius: 12, padding: '10px 0', background: '#3B82F6', color: '#fff', fontWeight: 900, fontSize: '1rem', cursor: 'pointer' }}>
        Guardar agora
      </button>
      {estado && <div style={{ marginTop: 8, fontSize: '.85rem', fontWeight: 800 }}>{estado}</div>}
      <div style={{ marginTop: 8, fontSize: '.72rem', color: '#94A3B8' }}>Quem souber o código vê o progresso deste perfil. Guarda-o só para a família.</div>
    </div>
  );
}
