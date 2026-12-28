import React, { useState } from 'react';
import { FAIXAS } from '../games/shared.js';
import { MUNDOS_YOUNG, MUNDOS_OLDER } from '../data/worlds.js';
import { hashPin } from '../services/profiles.js';
import CartaoNuvem from '../components/CartaoNuvem.jsx';

export function PainelParental({ perfil, faixa, xp, streak, mundosData, daily, onVoltar }) {
    const [fase, setFase] = useState('dados');
    const [pin, setPin] = useState('');
    const [erro, setErro] = useState('');
    const confirmar = () => {
        if (hashPin(pin) === perfil.pinHash) { setFase('dados'); setErro(''); }
        else { setErro('PIN incorrecto.'); setPin(''); }
    };
    const mundos = faixa === 'young' ? MUNDOS_YOUNG : MUNDOS_OLDER;
    const total = mundos.reduce((a,m) => a + (mundosData[m.id] || 0), 0);
    const melhor = [...mundos].sort((a,b) => (mundosData[b.id]||0) - (mundosData[a.id]||0))[0];
    const precisa = [...mundos].sort((a,b) => (mundosData[a.id]||0) - (mundosData[b.id]||0))[0];
    const card = { background:'#fff', borderRadius:18, padding:'12px 14px', border:'2px solid #E2E8F0', boxShadow:'0 4px 0 #E2E8F0' };
    const linhas = mundos.map(m => React.createElement('div', { key: m.id, style:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginTop:6,fontSize:'.75rem',color:'#475569'} },
        React.createElement('span', null, m.nome),
        React.createElement('strong', null, `${mundosData[m.id] || 0}/${m.max}`),
        React.createElement('div', { style:{height:6,flex:1,background:'#E2E8F0',borderRadius:6,overflow:'hidden'} },
            React.createElement('div', { style:{height:'100%',width:`${Math.min(((mundosData[m.id] || 0) / m.max) * 100, 100)}%`,background:m.cor,borderRadius:6} }))));
    if (fase === 'pin') return React.createElement('div',{style:{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,background:'linear-gradient(160deg,#1E1B4B,#312E81)',color:'#fff'}},
        React.createElement('div',{style:{fontSize:'3rem'}},'🔐'),
        React.createElement('h2',{style:{fontFamily:"'Baloo 2',cursive",margin:'8px 0'}},'Área dos pais'),
        React.createElement('p',{style:{fontFamily:'Nunito,sans-serif',fontSize:'.8rem',opacity:.7,textAlign:'center'}},'Introduz o PIN criado para este perfil.'),
        React.createElement('input',{type:'password',inputMode:'numeric',maxLength:4,value:pin,onChange:e=>setPin(e.target.value.replace(/\\D/g,'').slice(0,4)),onKeyDown:e=>e.key==='Enter'&&confirmar(),placeholder:'••••',style:{width:150,textAlign:'center',letterSpacing:10,fontSize:'1.6rem',padding:12,borderRadius:14,border:'none',margin:'12px 0'}}),
        erro && React.createElement('div',{style:{color:'#FCA5A5',fontFamily:'Nunito,sans-serif',fontWeight:800,marginBottom:8}},erro),
        React.createElement('button',{onClick:confirmar,disabled:pin.length!==4,style:{padding:'12px 28px',border:0,borderRadius:14,background:'#F97316',color:'#fff',fontFamily:'inherit',fontWeight:900,cursor:'pointer'}},'Ver progresso'),
        React.createElement('button',{onClick:onVoltar,style:{marginTop:15,background:'none',border:0,color:'rgba(255,255,255,.55)',fontFamily:'Nunito,sans-serif',cursor:'pointer'}},'← Voltar'));
    return React.createElement('div',{style:{flex:1,overflowY:'auto',padding:18,background:'linear-gradient(160deg,#F8FAFC,#EEF2FF)',fontFamily:"'Nunito',sans-serif"}},
        React.createElement('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}},
            React.createElement('h2',{style:{margin:0,color:'#1E293B',fontFamily:"'Baloo 2',cursive"}},'Progresso de '+perfil.nome),
            React.createElement('button',{onClick:onVoltar,style:{border:0,borderRadius:12,padding:'8px 12px',background:'#fff',color:'#64748B',fontWeight:900,cursor:'pointer'}},'Fechar')),
        React.createElement('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}},
            React.createElement('div',{style:card},React.createElement('b',null,xp+' XP'),React.createElement('div',{style:{fontSize:'.72rem',color:'#64748B'}},'experiência')),
            React.createElement('div',{style:card},React.createElement('b',null,streak+' dias'),React.createElement('div',{style:{fontSize:'.72rem',color:'#64748B'}},'sequência actual'))),
        React.createElement('div',{style:{...card,marginTop:10}},React.createElement('b',null,'Missão diária'),React.createElement('div',{style:{color:'#64748B',fontSize:'.8rem',marginTop:5}},`${Math.min(daily?.activities||0,3)}/3 actividades concluídas hoje`)),
        React.createElement('div',{style:{...card,marginTop:10}},React.createElement('b',null,'Áreas praticadas'),React.createElement('div',{style:{color:'#64748B',fontSize:'.8rem',marginTop:5}},total+' pontos acumulados.'),React.createElement('div',{style:{marginTop:8}},linhas)),
        React.createElement('div',{style:{...card,marginTop:10,color:'#475569',fontSize:'.8rem'}},'Sugestão: praticar mais ',React.createElement('b',null,precisa?.nome||'uma actividade'),' e continuar a reforçar ',React.createElement('b',null,melhor?.nome||'as competências actuais'),'.'),
        React.createElement(CartaoNuvem,{perfil}));
}

export default PainelParental;
