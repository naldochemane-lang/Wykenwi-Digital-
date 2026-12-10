const PROFILE_KEY = 'lerbem_perfis_v2';
const PROGRESS_PREFIX = 'lerbem_v1_';

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadProfiles(defaultProfiles) {
  const stored = readJson(PROFILE_KEY, []);
  const profiles = Array.isArray(stored) ? stored : [];
  defaultProfiles.forEach(profile => {
    if (!profiles.some(item => item.id === profile.id)) profiles.unshift(profile);
  });
  writeJson(PROFILE_KEY, profiles);
  return profiles;
}

export function saveProfiles(profiles) {
  return writeJson(PROFILE_KEY, profiles);
}

export function loadProgress(profileId, defaults = {}) {
  return { ...defaults, ...readJson(`${PROGRESS_PREFIX}${profileId}`, {}) };
}

export function saveProgress(profileId, progress) {
  return writeJson(`${PROGRESS_PREFIX}${profileId}`, progress);
}

export function calculateStreak(data) {
  const now = Date.now();
  const last = data.lastDay || 0;
  const days = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  if (!data.lastDay) return { streak: 1, lastDay: now };
  if (days === 0) return { streak: data.streak, lastDay: data.lastDay };
  if (days === 1) return { streak: data.streak + 1, lastDay: now };
  return { streak: 1, lastDay: now };
}

export { PROFILE_KEY, PROGRESS_PREFIX };
