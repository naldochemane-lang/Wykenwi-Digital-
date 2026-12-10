import React from 'react';
import { useState, useEffect } from 'react';
import { DEFAULT_PROFILES } from '../data/profiles.js';
import { loadProfiles, saveProfiles } from '../services/storage.js';

export default function ProfileScreen({ onSelecionar, onNovoPerfil, faixas, firebaseApi }) {
    const FAIXAS = faixas;
    const FB = firebaseApi;
    const rand = (mn, mx) => Math.floor(Math.random() * (mx - mn + 1)) + mn;
    const carregarPerfisLocal = () => loadProfiles(DEFAULT_PROFILES);
    const guardarPerfisLocal = (lista) => saveProfiles(lista);
    const [perfis, setPerfis] = useState(carregarPerfisLocal);
    const [pinTarget, setPinTarget] = useState(null); // perfil a desbloquear
    const [pinDigits, setPinDigits] = useState('');
    const [pinErro, setPinErro] = useState(false);
    const [shake, setShake] = useState(false);

    // Sync Firebase na montagem
    useEffect(() => {
        if(typeof FB === 'undefined') return;
        FB.carregarPerfis().then(lista => {
            if(lista && lista.length > 0) {
                // Merge: Firebase prevalece para perfis existentes, mantém locais extras
                const merged = [...lista];
                carregarPerfisLocal().forEach(lp => {
                    if(!merged.find(fp => fp.id === lp.id)) merged.push(lp);
                });
                guardarPerfisLocal(merged);
                setPerfis(merged);
            }
        }).catch(()=>{});
    }, []);

    const tentarPin = (p, digits) => {
        if(digits.length < 4) return;
        if(hashPin(digits) === p.pinHash) {
            setPinTarget(null);
            setPinDigits('');
            setPinErro(false);
            onSelecionar(p);
        } else {
            setPinErro(true);
            setShake(true);
            setTimeout(()=>{ setShake(false); setPinDigits(''); setPinErro(false); }, 700);
        }
    };

    const digitoPin = (d) => {
        if(pinDigits.length >= 4) return;
        const novo = pinDigits + d;
        setPinDigits(novo);
        if(novo.length === 4) tentarPin(pinTarget, novo);
    };

    const apagar = () => setPinDigits(p => p.slice(0,-1));

    // ── Ecrã de PIN ──────────────────────────────────────────
    if(pinTarget) {
        const F = FAIXAS[pinTarget.faixa || 'young'];
        return React.createElement('div', { style:{
            flex:1, display:'flex', flexDirection:'column', alignItems:'center',
            justifyContent:'center', gap:20, padding:'24px 20px',
            background:'linear-gradient(160deg,#1E1B4B 0%,#312E81 50%,#0F172A 100%)',
            position:'relative', overflow:'hidden'
        }},
            [...Array(10)].map((_,i)=>React.createElement('div',{key:i,style:{
                position:'absolute', left:`${rand(2,98)}%`, top:`${rand(2,98)}%`,
                width:rand(2,3), height:rand(2,3), borderRadius:'50%', background:'#fff',
                opacity:Math.random()*.3+.08, pointerEvents:'none',
                animation:`twinkle ${rand(2,5)}s ease-in-out ${rand(0,3)}s infinite alternate`
            }})),
            React.createElement('div',{style:{textAlign:'center',zIndex:1}},
                React.createElement('div',{style:{fontSize:'3.5rem',marginBottom:8,
                    animation:'mascotBreathe 3s ease-in-out infinite'}}, pinTarget.avatar),
                React.createElement('div',{style:{fontFamily:"'Baloo 2',cursive",fontWeight:900,
                    fontSize:'1.4rem',color:'#fff'}}, pinTarget.nome),
                React.createElement('div',{style:{fontFamily:'Nunito,sans-serif',fontWeight:700,
                    fontSize:'.8rem',color:'rgba(255,255,255,.5)',marginTop:4}}, 'Introduz o teu PIN 🔐')
            ),
            // Pontos do PIN
            React.createElement('div',{style:{
                display:'flex', gap:14, zIndex:1,
                animation: shake ? 'shake .4s ease' : 'none'
            }},
                [0,1,2,3].map(i=>React.createElement('div',{key:i,style:{
                    width:18, height:18, borderRadius:'50%',
                    background: i < pinDigits.length ? F.cor : 'rgba(255,255,255,.2)',
                    border:`2.5px solid ${i < pinDigits.length ? F.cor : 'rgba(255,255,255,.35)'}`,
                    transition:'all .15s',
                    transform: i < pinDigits.length ? 'scale(1.2)' : 'scale(1)',
                }}))
            ),
            pinErro && React.createElement('div',{style:{color:'#EF4444',fontFamily:'Nunito,sans-serif',
                fontWeight:800,fontSize:'.85rem',zIndex:1}}, '❌ PIN errado, tenta outra vez!'),
            // Teclado numérico
            React.createElement('div',{style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',
                gap:10,zIndex:1,width:'100%',maxWidth:260}},
                ['1','2','3','4','5','6','7','8','9','','0','⌫'].map((d,i)=>
                    React.createElement('button',{key:i,
                        onClick: d==='' ? undefined : d==='⌫' ? apagar : ()=>digitoPin(d),
                        disabled: d==='',
                        style:{
                            aspectRatio:'1', borderRadius:18, border:'none',
                            background: d==='' ? 'transparent' : d==='⌫' ? 'rgba(239,68,68,.25)' : 'rgba(255,255,255,.10)',
                            color: d==='⌫' ? '#EF4444' : '#fff',
                            fontSize:'1.5rem', fontWeight:900,
                            fontFamily:"'Baloo 2',cursive",
                            cursor: d==='' ? 'default' : 'pointer',
                            boxShadow: d==='' ? 'none' : `0 4px 0 rgba(0,0,0,.3)`,
                            transition:'transform .1s',
                            WebkitTapHighlightColor:'transparent',
                        },
                        onPointerDown: d&&d!=='' ? e=>{e.currentTarget.style.transform='scale(.93) translateY(3px)'} : undefined,
                        onPointerUp: d&&d!=='' ? e=>{e.currentTarget.style.transform=''} : undefined,
                        onPointerLeave: d&&d!=='' ? e=>{e.currentTarget.style.transform=''} : undefined,
                    }, d)
                )
            ),
            React.createElement('button',{
                onClick:()=>{setPinTarget(null);setPinDigits('');},
                style:{background:'none',border:'none',color:'rgba(255,255,255,.45)',
                    fontFamily:'Nunito,sans-serif',fontWeight:800,fontSize:'.85rem',
                    cursor:'pointer',zIndex:1,marginTop:4}
            }, '← Voltar aos perfis')
        );
    }

    // ── Lista de perfis ──────────────────────────────────────
    return React.createElement('div',{style:{
        flex:1, display:'flex', flexDirection:'column', alignItems:'center',
        justifyContent:'center', gap:16, padding:'24px 16px',
        background:'linear-gradient(160deg,#1E1B4B 0%,#312E81 50%,#0F172A 100%)',
        position:'relative', overflow:'hidden'
    }},
        [...Array(12)].map((_,i)=>React.createElement('div',{key:i,style:{
            position:'absolute', left:`${rand(2,98)}%`, top:`${rand(2,98)}%`,
            width:rand(2,4), height:rand(2,4), borderRadius:'50%', background:'#fff',
            opacity:Math.random()*.35+.08, pointerEvents:'none',
            animation:`twinkle ${rand(2,5)}s ease-in-out ${rand(0,3)}s infinite alternate`
        }})),
        // Título
        React.createElement('div',{style:{textAlign:'center',zIndex:1}},
            React.createElement('div',{style:{fontSize:'3rem',animation:'mascotBreathe 3s ease-in-out infinite',
                filter:'drop-shadow(0 8px 16px rgba(0,0,0,.4))'}}, '🦉'),
            React.createElement('h1',{style:{fontFamily:"'Baloo 2',cursive",fontWeight:900,fontSize:'1.9rem',
                color:'#fff',margin:'4px 0 2px',textShadow:'3px 3px 0 rgba(0,0,0,.3)',letterSpacing:-1}},
                'Ler', React.createElement('span',{style:{color:'#FBBF24'}},'Bem')),
            React.createElement('p',{style:{fontFamily:'Nunito,sans-serif',fontWeight:700,fontSize:'.78rem',
                color:'rgba(255,255,255,.55)',margin:0}}, 'Quem vai jogar hoje? 👋')
        ),
        // Cartões de perfis
        perfis.length > 0 && React.createElement('div',{style:{
            display:'flex', flexWrap:'wrap', gap:12, justifyContent:'center',
            zIndex:1, width:'100%', maxWidth:340
        }},
            perfis.map(p => {
                const F = FAIXAS[p.faixa || 'young'];
                return React.createElement('div',{key:p.id,
                    onClick:()=>onSelecionar(p),
                    style:{
                        background:`linear-gradient(135deg,${F.cor}22,rgba(255,255,255,.06))`,
                        border:`2.5px solid ${F.cor}66`,
                        borderRadius:22, padding:'16px 12px', textAlign:'center',
                        cursor:'pointer', width:100, flexShrink:0,
                        boxShadow:`0 6px 0 ${F.sombra}55`,
                        transition:'transform .15s',
                        WebkitTapHighlightColor:'transparent',
                    },
                    onPointerDown:e=>{e.currentTarget.style.transform='translateY(4px)';e.currentTarget.style.boxShadow=`0 2px 0 ${F.sombra}55`},
                    onPointerUp:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow=`0 6px 0 ${F.sombra}55`},
                    onPointerLeave:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow=`0 6px 0 ${F.sombra}55`},
                },
                    React.createElement('div',{style:{fontSize:'2.8rem',animation:'mascotBreathe 3s ease-in-out infinite'}}, p.avatar),
                    React.createElement('div',{style:{fontFamily:"'Baloo 2',cursive",fontWeight:900,fontSize:'1rem',
                        color:'#fff',marginTop:6,lineHeight:1.2}}, p.nome),
                    React.createElement('div',{style:{fontFamily:'Nunito,sans-serif',fontWeight:700,fontSize:'.68rem',
                        color:F.cor,marginTop:4}}, F.label),
                );
            })
        ),
        // Botão novo perfil
        React.createElement('button',{
            onClick: onNovoPerfil,
            style:{
                background:'linear-gradient(135deg,#F97316,#EA580C)',
                border:'none', borderRadius:20, padding:'14px 32px',
                color:'#fff', fontFamily:"'Baloo 2',cursive", fontWeight:900,
                fontSize:'1.05rem', cursor:'pointer',
                boxShadow:'0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)',
                zIndex:1, transition:'transform .1s',
                WebkitTapHighlightColor:'transparent',
            },
            onPointerDown:e=>{e.currentTarget.style.transform='translateY(4px)';e.currentTarget.style.boxShadow='0 2px 0 #C2410C'},
            onPointerUp:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)'},
            onPointerLeave:e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 6px 0 #C2410C,0 10px 30px rgba(249,115,22,.35)'},
        }, perfis.length === 0 ? '🌟 Criar Primeiro Perfil' : '+ Novo Perfil')
    );
}

