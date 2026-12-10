import React from 'react';

export default function Hub({ xp, streak, onMundo, perfil, avatar, faixa, mundosData, daily, onLogout, onSync, onParent, syncStatus, faixas, mundosYoung, mundosOlder, ProgressBarComponent }) {
    const FAIXAS = faixas;
    const MUNDOS_YOUNG = mundosYoung;
    const MUNDOS_OLDER = mundosOlder;
    const F = FAIXAS[faixa];
    const nivel = Math.floor(xp / F.maxXpNivel) + 1;
    const isKids = faixa === 'young';
    const mundos = isKids ? MUNDOS_YOUNG : MUNDOS_OLDER;
    /* tema dinâmico por faixa */
    const tema = {
        fundo: isKids ? 'linear-gradient(135deg,#FFF7ED 0%,#EFF6FF 100%)' : '#0F172A',
        tituloCor: isKids ? '#F97316' : '#FFFFFF',
    };
    return (React.createElement("div", { style: {
            flex: 1, display: 'flex', flexDirection: 'column',
            justifyContent: 'space-between',
            background: tema.fundo,
            padding: '12px', boxSizing: 'border-box',
            overflow: 'hidden',
            fontFamily: "'Baloo 2','Nunito',sans-serif",
        } },
        React.createElement("div", { style: {
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: isKids ? '#FFFFFF' : 'rgba(255,255,255,.07)',
                padding: '10px 14px', borderRadius: 20,
                border: isKids ? '2px solid #E2E8F0' : '1px solid rgba(255,255,255,.12)',
                boxShadow: isKids ? '0 4px 0 #E2E8F0' : 'none',
                flexShrink: 0, gap: 8,
            } },
            React.createElement("button", { onClick: onLogout, style: {
                    background: isKids ? '#F1F5F9' : 'rgba(255,255,255,.1)',
                    border: 'none', borderRadius: 12, padding: '8px 12px',
                    fontSize: '.9rem', fontWeight: 'bold',
                    color: isKids ? '#64748B' : 'rgba(255,255,255,.7)',
                    cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
                } }, "\u21A9 Trocar"),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'center' } },
                React.createElement("span", { style: { fontSize: '1.4rem' } }, avatar),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FFFFFF',
                        fontSize: '1rem', fontFamily: 'inherit' } }, perfil || 'Explorador')),
            React.createElement("button", { onClick: onSync, title: 'Sincronizar com Firebase',
                style: {
                    background: syncStatus === 'ok'    ? (isKids ? '#DCFCE7' : 'rgba(34,197,94,.18)') :
                                syncStatus === 'erro'  ? (isKids ? '#FEE2E2' : 'rgba(239,68,68,.18)') :
                                syncStatus === 'sync'  ? (isKids ? '#DBEAFE' : 'rgba(99,102,241,.18)') :
                                                         (isKids ? '#F1F5F9' : 'rgba(255,255,255,.1)'),
                    border: 'none', borderRadius: 12, padding: '8px 10px',
                    fontSize: '1.1rem', cursor: onSync ? 'pointer' : 'default',
                    fontFamily: 'inherit', flexShrink: 0,
                    transition: 'all .3s',
                    animation: syncStatus === 'sync' ? 'spinSync .8s linear infinite' : 'none',
                },
                onPointerDown: e => { if(onSync) e.currentTarget.style.transform='scale(.92)'; },
                onPointerUp: e => { e.currentTarget.style.transform=''; },
                onPointerLeave: e => { e.currentTarget.style.transform=''; },
            },
            syncStatus === 'sync' ? '🔄' :
            syncStatus === 'ok'   ? '✅' :
            syncStatus === 'erro' ? '❌' : '☁️')),
        /* ── Barra de estado de sincronização ── */
        React.createElement("div", { style: {
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '5px 10px', borderRadius: 10, margin: '4px 0 0', flexShrink: 0,
            background: syncStatus === 'ok'   ? (isKids ? '#DCFCE7' : 'rgba(34,197,94,.1)') :
                        syncStatus === 'erro' ? (isKids ? '#FEE2E2' : 'rgba(239,68,68,.1)') :
                        syncStatus === 'sync' ? (isKids ? '#DBEAFE' : 'rgba(99,102,241,.1)') : 'transparent',
        }},
            React.createElement("span", { style: { fontSize: '.7rem', fontWeight: 700, fontFamily: 'Nunito,sans-serif',
                color: syncStatus === 'ok'   ? '#16A34A' :
                       syncStatus === 'erro' ? '#DC2626' :
                       syncStatus === 'sync' ? '#4F46E5' :
                       (isKids ? '#94A3B8' : 'rgba(255,255,255,.35)') } },
                syncStatus === 'ok'      ? '✅ Guardado na cloud' :
                syncStatus === 'erro'    ? '❌ Falha — verifica a internet' :
                syncStatus === 'sync'    ? '🔄 A sincronizar…' :
                syncStatus === 'offline' ? '📵 Sem internet' : '☁️ Toca em ☁️ para guardar'
            )
        ),
        React.createElement("div", { style: { textAlign: 'center', margin: '10px 0 4px', flexShrink: 0 } },
            React.createElement("h1", { style: {
                    fontSize: isKids ? '1.9rem' : '1.7rem',
                    fontWeight: 900, color: tema.tituloCor,
                    margin: '0 0 4px', lineHeight: 1.1,
                    textShadow: isKids ? 'none' : '2px 3px 0 rgba(0,0,0,.3)',
                } }, isKids ? 'Olá, Amiguinho! 👋' : 'Pronto para o Desafio? 🚀'),
            React.createElement("p", { style: { fontSize: '.88rem',
                    color: isKids ? '#64748B' : 'rgba(255,255,255,.6)',
                    fontWeight: 700, margin: 0 } }, isKids
                ? 'Escolhe um mundo colorido para jogar:'
                : 'Escolhe uma categoria para treinar:')),
        React.createElement("div", { style: {
                flex: 1, display: 'flex', flexDirection: 'column',
                gap: 10,
                overflowY: 'auto', padding: '4px 2px 14px',
            } }, mundos.map((m, i) => (React.createElement("button", { key: m.id, onClick: () => onMundo(m), style: {
                background: isKids ? '#FFFFFF' : `linear-gradient(135deg,${m.cor}22,${m.cor}0d)`,
                border: `3px solid ${m.cor}`,
                borderRadius: 24, padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: 14,
                textAlign: 'left', cursor: 'pointer',
                boxShadow: `0 6px 0 ${m.sombra}`,
                transition: 'transform .1s',
                width: '100%',
                animation: `slideIn .32s ease ${i * 60}ms both`,
                WebkitTapHighlightColor: 'transparent',
            }, onPointerDown: e => e.currentTarget.style.transform = 'translateY(4px)', onPointerUp: e => e.currentTarget.style.transform = '', onPointerLeave: e => e.currentTarget.style.transform = '' },
            React.createElement("div", { style: {
                    fontSize: '2.2rem',
                    background: isKids ? `${m.cor}22` : `linear-gradient(135deg,${m.cor},${m.sombra})`,
                    padding: '10px', borderRadius: 18, lineHeight: 1, flexShrink: 0,
                    boxShadow: isKids ? 'none' : `0 4px 0 ${m.sombra}`,
                } }, m.emoji),
            React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                React.createElement("div", { style: {
                        color: isKids ? m.sombra : '#FFFFFF',
                        fontSize: '1.15rem', fontWeight: 900, lineHeight: 1.1,
                    } }, m.nome),
                React.createElement("div", { style: {
                        color: isKids ? '#64748B' : 'rgba(255,255,255,.55)',
                        fontSize: '.78rem', fontWeight: 700, marginTop: 3,
                    } }, m.desc),
                React.createElement("div", { style: { marginTop: 6, height: 5, borderRadius: 4,
                        background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.12)' } },
                    React.createElement("div", { style: {
                            height: '100%', borderRadius: 4, background: m.cor,
                            width: `${Math.min(((mundosData[m.id] || 0) / m.max) * 100, 100)}%`,
                            transition: 'width .4s ease',
                        } }))),
            React.createElement("div", { style: {
                    background: `${m.cor}22`, color: m.cor,
                    borderRadius: 10, padding: '5px 12px',
                    fontFamily: "'Baloo 2',cursive", fontWeight: 900,
                    fontSize: '.82rem', flexShrink: 0,
                    boxShadow: `0 3px 0 ${m.cor}33`,
                } }, "\u2192"))))),
        React.createElement("div", { style: {
                background: isKids ? '#FFF7ED' : 'rgba(249,115,22,.12)',
                borderRadius: 20, padding: '12px 14px', marginTop: 6, flexShrink: 0,
                border: `2px solid ${isKids ? '#FED7AA' : 'rgba(249,115,22,.35)'}`,
            } },
            React.createElement("div", { style: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 } },
                React.createElement("div", { style: { color: isKids ? '#C2410C' : '#FDBA74', fontWeight:900, fontSize:'.9rem' } }, "🎯 Missão de hoje"),
                React.createElement("div", { style: { color: isKids ? '#64748B' : 'rgba(255,255,255,.65)', fontWeight:800, fontSize:'.72rem' } }, `${Math.min(daily?.activities || 0, 3)}/3 actividades`)),
            React.createElement("div", { style: { color: isKids ? '#64748B' : 'rgba(255,255,255,.65)', fontWeight:700, fontSize:'.75rem', marginBottom:7 } },
                (daily?.activities || 0) >= 3 ? 'Missão concluída! Amanhã há uma nova aventura.' : 'Completa 3 actividades para ganhar um prémio de consistência.'),
            React.createElement("div", { style: { height:7, borderRadius:9, background:isKids ? '#FED7AA' : 'rgba(255,255,255,.14)', overflow:'hidden' } },
                React.createElement("div", { style: { height:'100%', width:`${Math.min(((daily?.activities || 0)/3)*100,100)}%`, background:'#F97316', borderRadius:9, transition:'width .4s' } }))),
        React.createElement("button", { onClick:onParent, style: { width:'100%', borderRadius:14, padding:'9px 12px', marginTop:7, border:`2px solid ${isKids ? '#CBD5E1' : 'rgba(255,255,255,.2)'}`, background:isKids ? '#FFFFFF' : 'rgba(255,255,255,.06)', color:isKids ? '#475569' : '#E2E8F0', fontFamily:'inherit', fontWeight:900, cursor:'pointer' } }, "🔐 Área dos pais"),
        React.createElement("div", { style: {
                background: isKids ? '#FFFFFF' : 'rgba(255,255,255,.07)',
                borderRadius: 20, padding: '10px 16px',
                display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                border: isKids ? '2px solid #E2E8F0' : '1px solid rgba(255,255,255,.12)',
                marginTop: 6, flexShrink: 0,
            } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                React.createElement("span", { style: { fontSize: '1.2rem' } }, "\u2B50"),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FBBF24',
                        fontFamily: 'inherit', fontSize: '.95rem' } },
                    xp,
                    " XP")),
            React.createElement("div", { style: { width: 2, height: 20,
                    background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.15)' } }),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                React.createElement("span", { style: { fontSize: '1.2rem' } }, "\uD83C\uDFC5"),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FFFFFF',
                        fontFamily: 'inherit', fontSize: '.95rem' } },
                    "N\u00EDvel ",
                    nivel)),
            React.createElement("div", { style: { width: 2, height: 20,
                    background: isKids ? '#E2E8F0' : 'rgba(255,255,255,.15)' } }),
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                React.createElement("span", { style: { fontSize: '1.2rem' } }, "\uD83D\uDD25"),
                React.createElement("span", { style: { fontWeight: 900,
                        color: isKids ? '#1E293B' : '#FFFFFF',
                        fontFamily: 'inherit', fontSize: '.95rem' } },
                    streak,
                    " dias")))));
}
