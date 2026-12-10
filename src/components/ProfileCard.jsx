import React from 'react';

export default function ProfileCard({ profile, faixa, onSelect }) {
  return React.createElement('div', {
    className: 'profile-card',
    onClick: () => onSelect(profile),
    role: 'button',
    tabIndex: 0,
    onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') onSelect(profile); },
    style: {
      background: `linear-gradient(135deg,${faixa.cor}22,rgba(255,255,255,.06))`,
      border: `2.5px solid ${faixa.cor}66`, borderRadius: 22, padding: '16px 12px',
      textAlign: 'center', cursor: 'pointer', width: 100, flexShrink: 0,
      boxShadow: `0 6px 0 ${faixa.sombra}55`, transition: 'transform .15s',
      WebkitTapHighlightColor: 'transparent',
    },
    onPointerDown: event => { event.currentTarget.style.transform = 'translateY(4px)'; event.currentTarget.style.boxShadow = `0 2px 0 ${faixa.sombra}55`; },
    onPointerUp: event => { event.currentTarget.style.transform = ''; event.currentTarget.style.boxShadow = `0 6px 0 ${faixa.sombra}55`; },
    onPointerLeave: event => { event.currentTarget.style.transform = ''; event.currentTarget.style.boxShadow = `0 6px 0 ${faixa.sombra}55`; },
  },
    React.createElement('div', { style: { fontSize: '2.8rem', animation: 'mascotBreathe 3s ease-in-out infinite' } }, profile.avatar),
    React.createElement('div', { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '1rem', color: '#fff', marginTop: 6, lineHeight: 1.2 } }, profile.nome),
    React.createElement('div', { style: { fontFamily: 'Nunito,sans-serif', fontWeight: 700, fontSize: '.68rem', color: faixa.cor, marginTop: 4 } }, faixa.label),
  );
}
