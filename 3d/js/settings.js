// Réglages du joueur, difficulté et statistiques (localStorage) : aucun accès à three.js ni au DOM, testable sous node.
import { CAMERA, WORLD, SURVIVAL, ZOMBIES } from './config.js';

const SKEY = 'zs3d_settings', TKEY = 'zs3d_stats';
const read = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return { ...d }; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

export const QUALITY = {
  low:  { name: 'BASSE',   dpr: 1,    fogFar: 62 },
  mid:  { name: 'MOYENNE', dpr: 1.25, fogFar: 74 },
  high: { name: 'HAUTE',   dpr: 1.75, fogFar: 85 },
};
// Difficulté : multiplicateurs appliqués aux constantes de config au lancement d'une partie.
export const DIFFICULTY = {
  easy:   { name: 'RÔDEUR',    desc: 'Moins de zombies, ils frappent moins fort, la faim et la soif arrivent lentement.', pop: 0.65, dmg: 0.7,  need: 0.7 },
  normal: { name: 'SURVIVANT', desc: "L'expérience prévue : la nuit est dangereuse, les ressources comptent.",              pop: 1,    dmg: 1,    need: 1 },
  hard:   { name: 'CAUCHEMAR', desc: 'Hordes denses, coups violents, faim et soif impitoyables. Chaque erreur coûte cher.',  pop: 1.45, dmg: 1.5,  need: 1.35 },
};

export const DEFAULTS = { volume: 0.8, sens: 1, quality: 'high', fps: false, difficulty: 'normal' };
export const settings = read(SKEY, DEFAULTS);
export const stats = read(TKEY, { games: 0, kills: 0, days: 0, bestDays: 0, bestKills: 0, playSec: 0 });

// valeurs d'origine, relevées une fois (les multiplicateurs repartent toujours de là)
const BASE = {
  sens: CAMERA.sens, fogFar: WORLD.fogFar,
  pop: { popDay: SURVIVAL.popDay, popNight: SURVIVAL.popNight, popStart: SURVIVAL.popStart, popMax: SURVIVAL.popMax },
  need: { hungerPerSec: SURVIVAL.hungerPerSec, thirstPerSec: SURVIVAL.thirstPerSec },
  dmg: Object.fromEntries(Object.entries(ZOMBIES).map(([k, z]) => [k, z.dmg])),
};

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export function applyDifficulty(id = settings.difficulty) {
  const d = DIFFICULTY[id] || DIFFICULTY.normal;
  for (const k of Object.keys(BASE.pop)) SURVIVAL[k] = Math.round(BASE.pop[k] * d.pop);
  for (const k of Object.keys(BASE.need)) SURVIVAL[k] = BASE.need[k] * d.need;
  for (const k of Object.keys(BASE.dmg)) ZOMBIES[k].dmg = Math.round(BASE.dmg[k] * d.dmg * 10) / 10;
}
export function applyTuning() {
  CAMERA.sens = BASE.sens * clamp(settings.sens, 0.4, 2.2);
  WORLD.fogFar = (QUALITY[settings.quality] || QUALITY.high).fogFar;
}
export function set(key, value) { settings[key] = value; write(SKEY, settings); applyTuning(); }
export const saveStats = () => write(TKEY, stats);
export function recordGame(info) {
  stats.games++; stats.kills += info.kills | 0; stats.days += info.days | 0;
  stats.bestDays = Math.max(stats.bestDays, info.days | 0); stats.bestKills = Math.max(stats.bestKills, info.kills | 0);
  saveStats();
}
export const fmtTime = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`; };
applyTuning();
