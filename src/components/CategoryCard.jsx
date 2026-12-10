import React from 'react';

export default function CategoryCard({ world, index, isKids, progress, onSelect }) {
  const m = world;
  return React.createElement('button', { onClick: () => onSelect(m), style: {
    background: isKids ? '#FFFFFF' : `linear-gradient(135deg,${m.cor}22,${m.cor}0d)`,
    border: `3px solid ${m.cor}`, borderRadius: 24, padding: '14px 16px', display: 'flex',
    alignItems: 'center', gap: 14, textAlign: 'left', cursor: 'pointer',
    boxShadow: `0 6px 0 ${m.sombra}`, transition: 'transform .1s', width: '100%',
    animation: `slideIn .32s ease ${index * 60}ms both`, WebkitTapHighlightColor: 'transparent',
  }, onPointerDown: e => e.currentTarget.style.transform = 'translateY(4px)', onPointerUp: e => e.currentTarget.style.transform = '', onPointerLeave: e => e.currentTarget.style.transform = '' },
    React.createElement('div', { style: { fontSize: '2.2rem', background: isKids ? `${m.cor}22` : `linear-gradient(135deg,${m.cor},${m.sombra})`, padding: 10, borderRadius: 18, lineHeight: 1, flexShrink: 0, boxShadow: isKids ? 'none' : `0 4px 0 ${m.sombra}` } }, m.emoji),
    React.createElement('div', { style: { flex: 1, minWidth: 0 } },
      React.createElement('div', { style: { color: isKids ? m.sombra : '#FFFFFF', fontSize: '1.15rem', fontWeight: 900, lineHeight: 1.1 } }, m.nome),
      React.createElement('div', { style: { color: isKids ? '#64748B' : 'rgba(255,255,255,.55)', fontSize: '.78rem', fontWeight: 700, marginTop: 3 } }, m.desc),
      React.createElement('div', { style: { marginTop: 6, height: 5, borderRadius: 4, background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.12)' } },
        React.createElement('div', { style: { height: '100%', borderRadius: 4, background: m.cor, width: `${Math.min((progress / m.max) * 100, 100)}%`, transition: 'width .4s ease' } }))),
    React.createElement('div', { style: { background: `${m.cor}22`, color: m.cor, borderRadius: 10, padding: '5px 12px', fontFamily: "'Baloo 2',cursive", fontWeight: 900, fontSize: '.82rem', flexShrink: 0, boxShadow: `0 3px 0 ${m.cor}33` } }, '→'),
  );
}
