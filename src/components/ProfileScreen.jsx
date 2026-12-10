import React from 'react';
import { useState } from 'react';
import { hashPin } from '../services/profiles.js';
import { useProfiles } from '../hooks/useProfiles.js';
import ProfileSelector from './ProfileSelector.jsx';

export default function ProfileScreen({ onSelecionar, onNovoPerfil, faixas, firebaseApi }) {
    const FAIXAS = faixas;
    const FB = firebaseApi;
    const rand = (mn, mx) => Math.floor(Math.random() * (mx - mn + 1)) + mn;
    const { profiles: perfis } = useProfiles(FB);
    const [pinTarget, setPinTarget] = useState(null); // perfil a desbloquear
    const [pinDigits, setPinDigits] = useState('');
    const [pinErro, setPinErro] = useState(false);
    const [shake, setShake] = useState(false);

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

    return React.createElement(ProfileSelector, { profiles: perfis, faixas: FAIXAS, onSelect: onSelecionar, onCreate: onNovoPerfil, rand });

}
