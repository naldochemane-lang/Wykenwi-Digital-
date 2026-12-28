const firebase = window.firebase;

// ══════════════════════════════════════════════════════
  //  🔥 FIREBASE CONFIG
  // ══════════════════════════════════════════════════════
  const FIREBASE_CONFIG = {
    apiKey:            "AIzaSyDQXckIMzNJ-VoQXfXqWR53QuPjNNIpvXI",
    authDomain:        "bio-esesjc-1295d.firebaseapp.com",
    databaseURL:       "https://bio-esesjc-1295d-default-rtdb.firebaseio.com",
    projectId:         "bio-esesjc-1295d",
    storageBucket:     "bio-esesjc-1295d.firebasestorage.app",
    messagingSenderId: "82347620978",
    appId:             "1:82347620978:web:53ec762e9374b3dd1a20eb",
    measurementId:     "G-YLEPQ00LX5"
  };

  // ── ID estável por dispositivo (sem Firebase Auth) ────
  // Gera um UUID único na primeira vez e guarda no localStorage
  function _getDeviceId() {
    const KEY = 'lerbem_device_id';
    let id = localStorage.getItem(KEY);
    if (!id) {
      // Gera UUID v4 simples
      id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      localStorage.setItem(KEY, id);
    }
    return id;
  }

  const _fbReady = !FIREBASE_CONFIG.apiKey.startsWith('COLE_');
  let _db = null;
  const _deviceId = _getDeviceId(); // estável mesmo offline

  if (_fbReady) {
    try {
      firebase.initializeApp(FIREBASE_CONFIG);
      _db = firebase.firestore();
      // Cache offline para funcionar sem internet
      _db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    } catch(e) { console.warn('[LerBem] Firebase init falhou:', e); }
  }

  // ── API Firebase usada pela app ────────────────────────
  const FB = {
    _uid() { return _deviceId; },

    async salvar(perfilId, dados) {
      if (!_db) return;
      try {
        await _db.collection('lerbem').doc(_deviceId)
          .collection('perfis').doc(String(perfilId))
          .set(dados, { merge: true });
      } catch(e) { console.warn('[FB] salvar:', e); }
    },

    async carregar(perfilId) {
      if (!_db) return null;
      try {
        const snap = await _db.collection('lerbem').doc(_deviceId)
          .collection('perfis').doc(String(perfilId)).get();
        return snap.exists ? snap.data() : null;
      } catch(e) { console.warn('[FB] carregar:', e); return null; }
    },

    async salvarPerfis(lista) {
      if (!_db) return;
      try {
        await _db.collection('lerbem').doc(_deviceId)
          .set({ perfis: lista, updatedAt: Date.now() }, { merge: true });
      } catch(e) { console.warn('[FB] salvarPerfis:', e); }
    },

    async carregarPerfis() {
      if (!_db) return null;
      try {
        const snap = await _db.collection('lerbem').doc(_deviceId).get();
        return snap.exists ? (snap.data().perfis || null) : null;
      } catch(e) { console.warn('[FB] carregarPerfis:', e); return null; }
    },

    // ── Códigos de perfil (levar o progresso para outros aparelhos) ──
    // carregarCodigo: documento | null (não existe) | undefined (sem rede)
    async carregarCodigo(codigo) {
      if (!_db) return undefined;
      try {
        const snap = await _db.collection('codigos').doc(codigo).get();
        return snap.exists ? snap.data() : null;
      } catch(e) { console.warn('[FB] carregarCodigo:', e); return e && e.code === 'permission-denied' ? 'negado' : undefined; }
    },

    async salvarCodigo(codigo, doc) {
      if (!_db) return false;
      try { await _db.collection('codigos').doc(codigo).set(doc); return true; }
      catch(e) { console.warn('[FB] salvarCodigo:', e); return false; }
    },

    async pronto() {
      return _fbReady && !!_db;
    },
  };

export { FB };

