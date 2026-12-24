import { useState } from 'react';
import { useInstallPrompt } from './hooks/useInstallPrompt.js';
import PwaChrome from './components/PwaChrome.jsx';
import ProfilesScreen from './screens/ProfilesScreen.jsx';
import GameScreen from './screens/GameScreen.jsx';
import { initPwa } from './services/pwa.js';
import { useEffect } from 'react';

export default function App() {
  const [activeProfile, setActiveProfile] = useState(null);
  useInstallPrompt();
  // Os jogos em /public usam este perfil para separar estrelas, MT e compras
  if (activeProfile) sessionStorage.setItem('wk-perfil', activeProfile.id);
  else sessionStorage.removeItem('wk-perfil');
  useEffect(() => { initPwa(); }, []);
  return (
    <>
      <PwaChrome />
      {activeProfile
        ? <GameScreen perfilSelecionado={activeProfile} onLogout={() => setActiveProfile(null)} />
        : <ProfilesScreen onSelect={setActiveProfile} />}
    </>
  );
}
