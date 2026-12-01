// Ameublement automatique des maisons (données pures) : meubles Cozy Interiors (assets/models/interiors) et « household » (assets/sources/household_fbx).
// Chaque maison reçoit un thème (chambre, salon, cuisine, bains, bureau, boulangerie, café, chambre d'enfant…) ; on choisit en priorité les modèles
// les MOINS utilisés jusque-là, pour que tout le catalogue serve. Les petits objets vont sur les tables / comptoirs, les grands contre les murs.
// Entrée de meuble : [modèle, x, z, yaw, demi-x, demi-z, y, hauteur] (repère de la maison, yaw 0 = regarde la façade +z).
import { INT, HH } from './catalog.js';

const mk = (list, pre, post) => list.map(e => ({ ...e, model: pre + e.n + post, hh: pre.includes('household') }));
const ALL = [...mk(INT, 'interiors/', '.glb'), ...mk(HH, 'sources/household_fbx/', '.fbx')].filter(e => !e.n.startsWith('Shell/'));
const cat = (e) => e.n.split('/')[0] + (e.hh ? '*' : '');
const BY = {};
for (const e of ALL) (BY[cat(e)] = BY[cat(e)] || []).push(e);

// thèmes : listes de catégories (« * » = pack household)
const THEMES = [
  ['Bedroom', 'Beds*', 'Drawers*', 'Decor', 'Lights*'],
  ['Living', 'Sofas*', 'Electronics*', 'Carpets*', 'Decor'],
  ['Kitchen', 'Kitchen*', 'Tables*', 'Chairs*', 'Miscellaneous*'],
  ['Bathroom', 'Bathroom*', 'Miscellaneous*', 'Decor'],
  ['Office', 'Shelves*', 'Electronics*', 'Tables*', 'Chairs*'],
  ['Bakery', 'Kitchen*', 'Tables*'],
  ['Cafe', 'Tables*', 'Chairs*', 'Kitchen*'],
  ['Kids', 'Beds*', 'Decor', 'Carpets*'],
  ['Living', 'Bedroom', 'Shelves*', 'Windows*', 'Doors*'],
  ['Kitchen', 'Cafe', 'Bakery', 'Miscellaneous*'],
];
const SURFACE = /Table|Desk|Counter|Drawer|Cupboard|Bench|Chest|Console|Bedside|Workbench|Display|Shelf|Dresser|Sideboard|Cabinet/i;
const WALLHUNG = /Wall[ _]|Mirror|Clock|Light Switch|Socket|Vent|Curtains|Window|Sconce|MenuBoard|PriceBoard|RobeHooks|Frame|Painting|Poster|Calendar|Hook/i;
const CEILING = /Ceiling|Pendant|Chandelier/i;
const used = new Map();           // modèle -> nombre de placements (tout le jeu)
export const furnishUsage = () => used;

export function furnishHouse(plan, base, doorLocalX, k, rng) {
  const { W, D } = plan, out = base.map(p => p.slice()), area = W * D;
  const occ = [], wallOcc = [];
  const rect = (x, z, hx, hz) => ({ x, z, hx, hz });
  const hit = (r, list) => list.some(o => Math.abs(o.x - r.x) < o.hx + r.hx + 0.04 && Math.abs(o.z - r.z) < o.hz + r.hz + 0.04);
  for (const p of base) occ.push(rect(p[1], p[2], p[4], p[5]));
  occ.push(rect(plan.loot[0], plan.loot[1], 0.55, 0.55));                       // coffre de fouille
  occ.push(rect(doorLocalX, D - 1.2, 1.0, 1.25));                              // devant la porte
  occ.push(rect(doorLocalX, D - 2.6, 0.55, 0.6));                              // couloir d'entrée
  { const ax = doorLocalX, az = D - 1.2, bx = plan.loot[0], bz = plan.loot[1], len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 0.5);       // couloir libre porte -> coffre (largeur ~1 m)
    for (let i = 0; i <= n; i++) occ.push(rect(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 0.5, 0.5)); }
  const themes = [THEMES[(k * 3) % THEMES.length], THEMES[(k * 3 + 1 + (k >> 2)) % THEMES.length]];
  const pool = [...new Set(themes.flat())].flatMap(c => BY[c] || []);
  const pick = (filter) => {
    let best = null, bv = 1e9;
    for (let i = 0; i < 40; i++) {                                              // échantillon aléatoire, on garde le moins utilisé
      const e = pool[Math.floor(rng() * pool.length)]; if (!e || !filter(e)) continue;
      const u = (used.get(e.model) || 0) + rng() * 0.5; if (u < bv) { bv = u; best = e; }
    }
    return best;
  };
  const note = (e) => used.set(e.model, (used.get(e.model) || 0) + 1);
  const surfaces = [];
  const budget = Math.min(16, Math.round(area * 0.3) + 2);
  const small = (e) => Math.max(e.w, e.d) <= 0.36 && e.h <= 0.45;
  const lim = Math.min(W, D) * 0.7;
  let placed = 0;
  // 1) meubles au sol, adossés aux murs
  for (let tries = 0; tries < 60 && placed < budget; tries++) {
    const e = pick(x => !small(x) && !CEILING.test(x.n) && Math.max(x.w, x.d) <= lim && x.h > 0.06); if (!e) continue;
    const wallHung = WALLHUNG.test(e.n), wall = Math.floor(rng() * 4);
    const w = e.w, d = Math.max(e.d, 0.12), along = (wall < 2 ? W : D) - w - 0.4;
    if (along < 0) continue;
    const t = 0.15 + rng() * along + w / 2;
    let x, z, yaw, hx, hz;
    if (wall === 0) { x = t; z = 0.15 + d / 2; yaw = 0; hx = w / 2; hz = d / 2; }
    else if (wall === 1) { x = t; z = D - 0.15 - d / 2; yaw = Math.PI; hx = w / 2; hz = d / 2; }
    else if (wall === 2) { x = 0.15 + d / 2; z = t; yaw = Math.PI / 2; hx = d / 2; hz = w / 2; }
    else { x = W - 0.15 - d / 2; z = t; yaw = -Math.PI / 2; hx = d / 2; hz = w / 2; }
    if (x - hx < 0.1 || x + hx > W - 0.1 || z - hz < 0.1 || z + hz > D - 0.1) continue;
    const r = rect(x, z, hx, hz);
    if (wallHung) {
      if (hit(r, wallOcc)) continue;
      wallOcc.push(r); out.push([e.model, x, z, yaw, hx, hz, e.hh ? 1.3 : 0, e.h, 'w']); note(e); placed++; continue;
    }
    if (hit(r, occ)) continue;
    occ.push(r);
    out.push([e.model, x, z, yaw, hx, hz, 0, e.h, 'f']); note(e); placed++;
    if (e.h >= 0.45 && e.h <= 1.15 && SURFACE.test(e.n) && w * d > 0.25) surfaces.push({ x, z, hx, hz, h: e.h });
  }
  // 2) tapis au centre (sous les meubles), objets au plafond
  const rug = pick(e => e.h <= 0.06 && Math.max(e.w, e.d) <= lim);
  if (rug && area > 14) { out.push([rug.model, W / 2, D / 2 - 0.4, 0, 0, 0, 0.01, rug.h, 'r']); note(rug); }
  const ceil = pick(e => CEILING.test(e.n));
  if (ceil) { out.push([ceil.model, W / 2, D / 2, 0, 0, 0, ceil.hh ? 2.9 - ceil.h : 2.9, ceil.h, 'c']); note(ceil); }
  // 3) petits objets : sur les tables d'abord, sinon posés au sol (désordre)
  const nSmall = Math.min(10, Math.round(area * 0.25) + 2);
  for (let i = 0; i < nSmall; i++) {
    const e = pick(small); if (!e) continue;
    const s = surfaces.length && rng() < 0.85 ? surfaces[Math.floor(rng() * surfaces.length)] : null;
    if (s) {
      const x = s.x + (rng() * 2 - 1) * Math.max(0, s.hx - e.w / 2 - 0.03), z = s.z + (rng() * 2 - 1) * Math.max(0, s.hz - e.d / 2 - 0.03);
      out.push([e.model, x, z, rng() * 6.28, 0, 0, s.h + 0.02, e.h, 't']); note(e);
    } else {
      const x = 0.4 + rng() * (W - 0.8), z = 0.4 + rng() * (D - 0.8 - 1.4), r = rect(x, z, e.w / 2, e.d / 2);
      if (hit(r, occ)) continue;
      occ.push(r); out.push([e.model, x, z, rng() * 6.28, e.w / 2, e.d / 2, 0, e.h, 's']); note(e);
    }
  }
  return out;
}

// Tous les fichiers à charger pour une liste d'entrées de meubles.
export const furnitureModels = (props) => props.map(p => p[0]).filter(m => m.includes('.'));
