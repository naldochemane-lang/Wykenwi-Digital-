import React from 'react';

export function ProgressBar({ valor, max, cor, h = 10 }) {
    const pct = Math.min(100, (valor / Math.max(max, 1)) * 100);
    return (React.createElement("div", { style: { background: 'rgba(0,0,0,.12)', borderRadius: 99, height: h, overflow: 'hidden' } },
        React.createElement("div", { style: { height: '100%', borderRadius: 99,
                background: `linear-gradient(90deg,${cor},${cor}bb)`,
                width: `${pct}%`, transition: 'width .55s cubic-bezier(.34,1.56,.64,1)',
                boxShadow: `0 0 8px ${cor}66` } })));
}

export default ProgressBar;
