import React from 'react';
import ProfileCard from './ProfileCard.jsx';

export default function ProfileSelector({ profiles, faixas, onSelect, onCreate, rand }) {
  return React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '24px 16px', background: 'linear-gradient(160deg,#1E1B4B 0%,#312E81 50%,#0F172A 100%)', position: 'relative', overflow: 'hidden' } },
    [...Array(12)].map((_, i) => React.createElement('div', { key: i, style: { position: 'absolute', left: `${rand(2,98)}%`, top: `${rand(2,98)}%`, width: rand(2,4), height: rand(2,4), borderRadius: '50%', background: '#fff', opacity: Math.random() * .35 + .08, pointerEvents: 'none', animation: `twinkle ${rand(2,5)}s ease-in-out ${rand(0,3)}s infinite alternate` } })),
    React.createElement('div', { style: { textAlign: 'center', zIndex: 1 } },
      React.createElement('div', { style: { fontSize: '3rem', animation: 'mascotBreathe 3s ease-in-out infinite', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.4))' } }, '🦉'),
      React.createElement('h1', { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.9rem', color: '#fff', margin: '4px 0 2px', textShadow: '3px 3px 0 rgba(0,0,0,.3)', letterSpacing: -1 } }, 'Wykenwi ', React.createElement('span', { style: { color: '#FBBF24' } }, 'School')),
      React.createElement('p', { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.78rem', color: 'rgba(255,255,255,.55)', margin: 0 } }, 'Quem vai jogar hoje? 👋')),
    profiles.length > 0 && React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', zIndex: 1, width: '100%', maxWidth: 340 } },
      profiles.map(profile => React.createElement(ProfileCard, { key: profile.id, profile, faixa: faixas[profile.faixa || 'young'], onSelect }))),
    React.createElement('button', { onClick: onCreate, style: { background: 'linear-gradient(135deg,#F97316,#EA580C)', border: 'none', borderRadius: 20, padding: '14px 32px', color: '#fff', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1.05rem', cursor: 'pointer', boxShadow: '0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)', zIndex: 1, transition: 'transform .1s', WebkitTapHighlightColor: 'transparent' },
      onPointerDown: event => { event.currentTarget.style.transform = 'translateY(4px)'; event.currentTarget.style.boxShadow = '0 2px 0 #C2410C'; },
      onPointerUp: event => { event.currentTarget.style.transform = ''; event.currentTarget.style.boxShadow = '0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)'; },
      onPointerLeave: event => { event.currentTarget.style.transform = ''; event.currentTarget.style.boxShadow = '0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)'; },
    }, profiles.length === 0 ? '🌟 Criar Primeiro Perfil' : '+ Novo Perfil'),
  );
}
