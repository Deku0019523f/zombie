// Décor naturel et bâti à partir des gros packs (données pures) :
//   - terrain modulaire (assets/nouveau/modular_terrain, OBJ) : falaises, escarpements, montagnes et grottes en carrière ; collines et sous-bois à la campagne et en forêt ; plage dans le coin SE
//   - maisons médiévales complètes (assets/sources/medieval_houses/House_Full_ordinar) : quartiers du village et fermes isolées (décor non enterable)
//   - usine : modules et accessoires de assets/nouveau/abandoned_industrial_sampler en zone industrielle
// Chaque modèle du catalogue est posé au moins une fois (par grappes) ; rng à part, donc le reste du plan ne bouge pas.
import { TER, IND, MED } from './catalog.js';

const TP = 'nouveau/modular_terrain/', MP = 'sources/medieval_houses/House_Full_ordinar/', IP = '../nouveau/abandoned_industrial_sampler/GLB/';
const FLAT = /Flower|Grass|Mushroom|Stepping|Branch|Cattail|Shell|Star|Beach_Terrain|Dirt|Hanging|Wheat/i;
const PI2 = Math.PI / 2;

export function addScenery({ items, colliders, free, onRoad, zoneAt, houses, spot, H, rng }) {
  const r = (lo, hi) => lo + rng() * (hi - lo), pick = (a) => a[Math.floor(rng() * a.length)];
  const stats = { terrain: 0, houses: 0, industrial: 0 };
  const quarter = () => Math.floor(rng() * 4) * PI2;
  const foot = (e, yaw, s) => { const q = Math.round(yaw / PI2) % 2 !== 0; return [(q ? e.d : e.w) * s / 2, (q ? e.w : e.d) * s / 2]; };
  const stage = [];                                              // pièces d'une grappe, validées puis posées d'un coup (elles peuvent se chevaucher)
  const stageOne = (model, e, x, z, yaw, s, zone, solid) => {
    const [hw, hd] = foot(e, yaw, s);
    if (zone && zoneAt(x, z) !== zone) return false;
    if (!free(x, z, Math.min(Math.max(hw, hd), 2.5) * 0.8 + 0.2, false)) return false;
    if (houses.some(h => Math.abs(h.x - x) < h.ex + hw && Math.abs(h.z - z) < h.ez + hd)) return false;
    stage.push({ model, e, x, z, yaw, s, hw, hd, solid: solid ?? (e.h * s > 0.6 && Math.max(hw, hd) > 0.3 && !FLAT.test(e.n)) });
    return true;
  };
  const commit = () => {
    for (const p of stage) {
      items.push({ model: p.model, x: p.x, z: p.z, yaw: p.yaw, scale: p.s });
      if (p.solid) colliders.push({ x: p.x, z: p.z, hw: Math.max(p.hw - 0.15, 0.15), hd: Math.max(p.hd - 0.15, 0.15), h: p.e.h * p.s });
      stats.terrain++;
    }
    stage.length = 0;
  };
  // grappe : on cherche un centre libre dans la zone, puis on répartit les pièces autour (rayon rad)
  const cluster = (zone, list, scale, rad, opt = {}) => {
    for (let t = 0; t < 120; t++) {
      const cx = r(-H + rad + 8, H - rad - 8), cz = r(-H + rad + 8, H - rad - 8);
      if (zoneAt(cx, cz) !== zone || (opt.minAbs && (Math.abs(cx) < opt.minAbs || Math.abs(cz) < opt.minAbs))) continue;
      let ok = 0; stage.length = 0;
      for (const e of list) {
        const s = typeof scale === 'function' ? scale(e) : scale;
        for (let k = 0; k < 24; k++) {
          const a = rng() * 6.28, d = Math.sqrt(rng()) * rad;
          if (stageOne(TP + e.n + '.obj', e, cx + Math.cos(a) * d, cz + Math.sin(a) * d, quarter(), s, zone)) { ok++; break; }
        }
      }
      if (ok >= list.length * 0.6) { commit(); return true; }
    }
    stage.length = 0; return false;
  };
  const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const T = (re) => TER.filter(e => re.test(e.n));

  // ---- carrière : massifs de falaises, montagnes, mine (grottes, rails, étais) ----
  const cliffs = shuffle([...T(/^Cliff_Terrain|^Escarpment_Terrain|^Cave_Cliff|^Cliff_Prop/)]);
  for (const g of chunk(cliffs, 9)) cluster('quarry', g, 2.2, 11);
  for (const m of T(/^Mountain/)) cluster('quarry', [m], 3, 4);
  for (const g of chunk(shuffle(T(/^Cave_Terrain/)), 8)) cluster('quarry', g, 2.2, 9);
  for (const g of chunk(shuffle(T(/^Cave_Prop/)), 10)) cluster('quarry', g, 1.6, 8);
  cluster('quarry', T(/^Shared_/), 1.6, 8);

  // ---- campagne : collines, clôtures, ponts de bois, fleurs ; forêt : sous-bois, camps, ruines ----
  const hills = shuffle(T(/^Hilly_Terrain/));
  for (const g of chunk(hills, 6)) cluster('farm', g, 2.5, 10, { minAbs: 20 });
  const wild = T(/^Hilly_Prop_(Tree|Bush|Mushroom|Camp|Hollow|Stump|Branch|Ruins|Rock)/), tame = T(/^Hilly_Prop_(Fence|Flower|Grass|Cattail|Bridge|Stepping)/);
  for (const g of chunk(shuffle(wild), 8)) cluster('forest', g, 1.3, 9, { minAbs: 20 });
  for (const g of chunk(shuffle(tame), 8)) cluster('farm', g, 1.3, 9, { minAbs: 20 });

  // ---- plage : coin sud-est (zone campagne), tuiles de sable en damier puis accessoires ----
  {
    const sand = T(/^Beach_Terrain/), props = T(/^Beach_Prop/);
    stage.length = 0;
    sand.forEach((e, i) => { const gx = i % 4, gz = Math.floor(i / 4); stageOne(TP + e.n + '.obj', e, 121 + gx * 7.5, 121 + gz * 7.5, quarter(), 1.4, 'farm', false); });
    props.forEach((e, i) => { stageOne(TP + e.n + '.obj', e, 124 + (i % 5) * 6 + r(-1, 1), 124 + Math.floor(i / 5) * 8 + r(-1, 1), quarter(), 1.5, 'farm'); });
    commit();
  }

  // ---- maisons médiévales complètes : quartiers du village puis fermes isolées ----
  for (const e of shuffle(MED)) {
    const model = MP + e.n + '.fbx';
    for (let t = 0; t < 500; t++) {
      const village = t < 350, x = village ? r(-70, 70) : r(-H + 12, H - 12), z = village ? r(-70, 70) : r(-H + 12, H - 12), yaw = quarter(), [hw, hd] = foot(e, yaw, 1);
      if (zoneAt(x, z) === 'village' ? (Math.abs(x) < 22 || Math.abs(z) < 22) : (Math.abs(x) < 16 || Math.abs(z) < 16)) continue;
      if (!free(x, z, Math.hypot(hw, hd) + 1.5) || houses.some(h => Math.abs(h.x - x) < h.ex + hw + 1.5 && Math.abs(h.z - z) < h.ez + hd + 1.5)) continue;
      items.push({ model, x, z, yaw, scale: 1 }); colliders.push({ x, z, hw: hw - 0.25, hd: hd - 0.25, h: e.h }); stats.houses++; break;
    }
  }

  // ---- usine abandonnée : modules (colonnes, murs de briques, passerelle, portail, tuyaux) et accessoires en zone industrielle ----
  {
    let cx = 0, cz = 0, ok = false;
    for (let t = 0; t < 1500 && !ok; t++) { cx = r(26, H - 22); cz = r(-H + 22, -26); ok = zoneAt(cx, cz) === "industrial" && free(cx, cz, t < 700 ? 11 : 9); }
    if (ok) {
      const mod = IND.filter(e => e.n.startsWith('Modules/')), props = IND.filter(e => e.n.startsWith('Props/'));
      const find = (k) => mod.find(e => e.n.includes(k));
      const add = (e, x, z, yaw, solid = true) => {
        const [hw, hd] = foot(e, yaw, 1); items.push({ model: IP + e.n + '.glb', x, z, yaw, scale: 1 }); stats.industrial++;
        if (solid && e.h > 0.5 && Math.max(hw, hd) > 0.25) colliders.push({ x, z, hw: Math.max(hw - 0.1, 0.15), hd: Math.max(hd - 0.1, 0.15), h: e.h });
      };
      const col = find('Column'), wall = find('Wall_Brick'), ceil = find('Ceiling'), cat = find('Catwalk'), gate = find('Lift_Gate'), pipe = find('Pipe');
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(col, cx + sx * 8, cz + sz * 6, 0);
      for (const k of [-1, 1]) { add(wall, cx - 4, cz + k * 6, 0); add(wall, cx + 4, cz + k * 6, 0); }
      add(wall, cx - 8, cz - 2, PI2); add(wall, cx - 8, cz + 2, PI2);
      add(gate, cx + 8, cz, PI2); add(cat, cx - 6, cz - 4, 0, false); add(pipe, cx + 3, cz - 7.5, 0); add(ceil, cx, cz, 0, false);
      props.forEach((e, i) => { const a = i / props.length * 6.28; add(e, cx + Math.cos(a) * 4.2, cz + Math.sin(a) * 3.2, rng() * 6.28); });
    }
  }
  return stats;
}
