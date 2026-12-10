import React from 'react';

export function GameHeader({ titulo, emoji, cor, sombra, idx, total, combo, faixa, onMenu }) {
    return (React.createElement("div", { style: { background: `linear-gradient(135deg,${cor},${sombra})`,
            padding: `${faixa === 'young' ? 14 : 12}px 14px ${faixa === 'young' ? 16 : 14}px`,
            flexShrink: 0, boxShadow: `0 6px 0 ${sombra}55` } },
        React.createElement("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                React.createElement("button", { onClick: onMenu, style: { background: 'rgba(255,255,255,.22)', border: 'none',
                        borderRadius: 10, width: faixa === 'young' ? 36 : 32, height: faixa === 'young' ? 36 : 32,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', fontSize: faixa === 'young' ? '1.1rem' : '1rem', color: '#fff' } }, "\u2190"),
                React.createElement("span", { style: { fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: faixa === 'young' ? '1.05rem' : '.95rem', color: '#fff' } },
                    emoji,
                    " ",
                    titulo)),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                combo >= 2 && React.createElement("span", { style: { background: 'rgba(255,255,255,.25)', borderRadius: 10,
                        padding: '2px 9px', fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                        fontSize: faixa === 'young' ? '.9rem' : '.78rem', color: '#fff', display: 'inline-block',
                        animation: combo >= 3 ? 'comboPulse .45s ease-in-out infinite alternate' : undefined } },
                    "\uD83D\uDD25\u00D7",
                    combo),
                React.createElement("span", { style: { background: 'rgba(255,255,255,.2)', color: '#fff', borderRadius: 10,
                        padding: '2px 10px', fontFamily: 'Nunito,sans-serif', fontWeight: 900,
                        fontSize: faixa === 'young' ? '.85rem' : '.78rem' } },
                    idx + 1,
                    "/",
                    total))),
        React.createElement("div", { style: { background: 'rgba(0,0,0,.15)', borderRadius: 99, height: faixa === 'young' ? 10 : 8, overflow: 'hidden' } },
            React.createElement("div", { style: { height: '100%', borderRadius: 99, background: 'rgba(255,255,255,.85)',
                    width: `${(idx / total) * 100}%`, transition: 'width .5s cubic-bezier(.34,1.56,.64,1)' } }))));
}

export default GameHeader;
