// Plan de la ville (données pures) : routes, maisons, épaves, obstacles, arbres.
// Le rendu (world.js) instancie ces éléments ; la simulation (sim.js) utilise `colliders`.
import { WORLD } from './config.js';
import { makeRng, pushOut } from './logic.js';
import { HOUSE_PLANS, planModels, wallBoxes, doorX } from './housePlans.js';
import { zoneAt, VILLAGE_HALF } from './zones.js';
import { furnishHouse, furnitureModels } from './furnish.js';
import { addScenery } from './scenery.js';

// Dimensions [largeur x, longueur z] des modèles (yaw 0), mesurées dans les fichiers glTF.
const DIM = {
  'vehicles/Vehicle_Pickup': [2.31, 5.18], 'vehicles/Vehicle_Pickup_Armored': [2.4, 5.3],
  'vehicles/Vehicle_Truck': [2.71, 5.26], 'vehicles/Vehicle_Truck_Armored': [2.8, 5.4],
  'vehicles/Vehicle_Sports': [2.1, 4.6], 'vehicles/Vehicle_Sports_Armored': [2.2, 4.7],
  'environment/Container_Red': [5.71, 2.56], 'environment/Container_Green': [5.71, 2.56],
};
const ROAD = 8;             // taille d'une dalle de route
const CAB = { a: -110, b: -104, n: 6 };   // cabane de départ (au cœur de la forêt) : coin (a,b), 6 x 6 m, sur la grille de 2 m (sommets pairs)
const HOUSE_HALF = 4.1;     // marge pour les objets autour d'une maison

export function buildLayout(seed = 1337) {
  const rng = makeRng(seed), H = WORLD.half, frng = makeRng(seed + 5151), furniture = new Set();   // frng : meubles (rng à part, ne décale pas le reste du plan)
  const items = [];          // { model, x, z, yaw, scale? }
  const houses = [];         // { x, z, yaw, model, hw, hd }
  const colliders = [];
  const trees = [];          // { x, z, s, col }
  const ringTrees = [];
  const rocks = [];          // { x, z, s, col } : rochers à casser à la pioche
  const lootSpots = [];      // { id, kind, x, z, hw, hd } : points de fouille
  const spot = (kind, x, z, hw = 0.4, hd = 0.4) => lootSpots.push({ id: lootSpots.length, kind, x, z, hw, hd });

  // --- routes en croix (traversent tout le territoire) ---
  const RK = Math.floor((H - 4) / ROAD);
  for (let k = -RK; k <= RK; k++) {
    items.push({ model: k === 0 ? 'environment/Street_4Way.gltf' : 'environment/Street_Straight.gltf', x: k * ROAD, z: 0, yaw: k === 0 ? 0 : Math.PI / 2 });
    if (k !== 0) items.push({ model: 'environment/Street_Straight.gltf', x: 0, z: k * ROAD, yaw: 0 });
  }
  const onRoad = (x, z, m = 0) => Math.abs(z) < 4 + m || Math.abs(x) < 4 + m;

  const addBox = (model, x, z, yaw, jitter = 0, h = 1.6) => {
    const d = DIM[model]; if (!d) return null;
    const q = Math.round(yaw / (Math.PI / 2)) % 2 !== 0;   // quart de tour : on échange largeur/longueur
    const hw = (q ? d[1] : d[0]) / 2 - 0.1, hd = (q ? d[0] : d[1]) / 2 - 0.1;
    items.push({ model: model + '.gltf', x, z, yaw: yaw + jitter });
    colliders.push({ x, z, hw, hd, h });
    return { hw, hd };
  };
  const addCircle = (model, x, z, r, yaw = 0, scale = 1) => {
    items.push({ model: model + '.gltf', x, z, yaw, scale });
    if (r > 0) colliders.push({ x, z, r });
  };
  // sentier dégagé entre la cabane et la route principale (pour y rouler)
  const TRK = CAB.a + CAB.n / 2;
  const onTrack = (x, z, r = 0) => Math.abs(x - TRK) < 4 + r && z > CAB.b + CAB.n - 1 && z < 5;
  const free = (x, z, r, roadOk = false) => {
    if (onTrack(x, z, r)) return false;
    if (Math.abs(x) > H - 3 || Math.abs(z) > H - 3) return false;
    if (x > CAB.a - 3 - r && x < CAB.a + CAB.n + 3 + r && z > CAB.b - 3 - r && z < CAB.b + CAB.n + 3 + r) return false;   // la cabane et ses abords restent dégagés
    if (!roadOk && onRoad(x, z, 1)) return false;
    const p = { x, z };
    return pushOut(p, r, colliders) === 0 && !houses.some(h => Math.abs(h.x - x) < h.hw + r + 0.5 && Math.abs(h.z - z) < h.hd + r + 0.5);
  };

  // --- CABANE DE DÉPART (6 x 6 m) : murs statiques + toit + lit + caisse ; la porte est une pièce de la simulation ---
  const { a, b, n } = CAB, cx = a + n / 2, cz = b + n / 2, cp = [];
  const P = 'village/', PL = Math.PI;
  const sideModels = {
    back:  ['Wall_Plaster_Window_Wide_Flat', 'Wall_Plaster_Straight', 'Wall_Plaster_Window_Thin_Round'],
    front: ['Wall_Plaster_Straight', null, 'Wall_Plaster_Window_Wide_Flat'],
    left:  ['Wall_Plaster_Straight', 'Wall_Plaster_Window_Wide_Flat', 'Wall_Plaster_Straight'],
    right: ['Wall_Plaster_Straight', 'Wall_Plaster_Window_Thin_Round', 'Wall_Plaster_Straight'],
  };
  for (let i = 0; i < 3; i++) {
    const o = 1 + 2 * i;
    const add = (side, x, z, yaw, hw, hd) => { const m = sideModels[side][i]; if (!m) return; cp.push({ m: P + m + '.gltf', x, z, yaw }); colliders.push({ x, z, hw, hd, h: 3.1 }); };
    add('back', a + o, b, PL, 1, 0.22); add('front', a + o, b + n, 0, 1, 0.22);
    add('left', a, b + o, -PL / 2, 0.22, 1); add('right', a + n, b + o, PL / 2, 0.22, 1);
  }
  for (const [x, z] of [[a, b], [a + n, b], [a, b + n], [a + n, b + n]]) cp.push({ m: P + 'Corner_Exterior_Wood.gltf', x, z, yaw: 0 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cp.push({ m: P + 'Floor_WoodDark.gltf', x: a + 1 + 2 * i, z: b + 1 + 2 * j, yaw: 0, y: 0.015 });
  cp.push({ m: P + 'Roof_RoundTiles_6x6.gltf', x: cx, z: cz, yaw: 0, y: 3.9, s: [0.74, 1, 0.75] });
  // mobilier « Cozy Interiors » (assets/models/interiors) : lit, table de chevet, armoire, table + chaise, tapis, lampe
  const IN = 'interiors/';
  cp.push({ m: IN + 'Decor/CI_Decor_Rug_LargeRect.glb', x: a + 3, z: b + 3, yaw: 0, y: 0.03 });
  cp.push({ m: IN + 'Bedroom/CI_Bedroom_Bed_Single.glb', x: a + 0.6, z: b + 1.15, yaw: 0 });          // le « lit »
  colliders.push({ x: a + 0.6, z: b + 1.15, hw: 0.45, hd: 1.0, h: 0.8 });
  cp.push({ m: IN + 'Bedroom/CI_Bedroom_BedsideTable_Drawer.glb', x: a + 1.4, z: b + 0.35, yaw: 0 });
  colliders.push({ x: a + 1.4, z: b + 0.35, hw: 0.23, hd: 0.2, h: 0.58 });
  cp.push({ m: IN + 'Bedroom/CI_Bedroom_Wardrobe_Narrow.glb', x: a + 3.2, z: b + 0.35, yaw: 0 });
  colliders.push({ x: a + 3.2, z: b + 0.35, hw: 0.36, hd: 0.3, h: 1.5 });
  cp.push({ m: IN + 'Kitchen/CI_Kitchen_Table.glb', x: a + 5.1, z: b + 4.6, yaw: 0 });
  colliders.push({ x: a + 5.1, z: b + 4.6, hw: 0.7, hd: 0.4, h: 0.75 });
  cp.push({ m: IN + 'Kitchen/CI_Kitchen_Chair.glb', x: a + 5.1, z: b + 3.8, yaw: Math.PI });
  colliders.push({ x: a + 5.1, z: b + 3.8, r: 0.22 });
  cp.push({ m: IN + 'Living/CI_Living_Lamp_Floor.glb', x: a + 0.5, z: b + 5.5, yaw: 0 });
  colliders.push({ x: a + 0.5, z: b + 5.5, r: 0.21 });
  cp.push({ m: P + 'Prop_Crate.gltf', x: a + 5, z: b + 1, yaw: 0.3, s: [0.8, 0.8, 0.8] });   // caisse : 1 conserve + 1 bandage
  colliders.push({ x: a + 5, z: b + 1, hw: 0.45, hd: 0.45, h: 0.9 });
  spot('cabin', a + 5, b + 1, 0.45, 0.45);
  cp.push({ m: 'environment/Chest.gltf', x: a + n + 4, z: b + n - 1, yaw: -PL / 2 });         // coffre à outils devant la cabane : la pioche
  colliders.push({ x: a + n + 4, z: b + n - 1, hw: 0.55, hd: 0.55, h: 0.9 });
  spot('tools', a + n + 4, b + n - 1, 0.55, 0.55);
  const cabin = { a, b, n, cx, cz, lights: [{ x: a + 0.5, y: 1.4, z: b + 5.5 }], pieces: cp, door: { x: a + 3, z: b + n, yaw: 0 }, models: [...new Set(cp.map(q => q.m))] };
  const spawn = { x: cx, z: cz + 0.2, yaw: 0 };

  // --- aides de placement ---
  const V = VILLAGE_HALF, rnd = (lo, hi) => lo + rng() * (hi - lo);
  const scatter = (zone, n, fn, r = 1, roadOk = false) => {
    for (let i = 0, ok = 0; i < n * 8 && ok < n; i++) {
      const x = rnd(-H + 6, H - 6), z = rnd(-H + 6, H - 6);
      if (zoneAt(x, z) !== zone || !free(x, z, r, roadOk)) continue;
      fn(x, z); ok++;
    }
  };

  // --- maisons : 6 modèles bâtis avec Parts/ (voir housePlans.js). phi = rotation ; la façade regarde (sin phi, cos phi). ---
  const placeHouse = (plan, cxw, czw, phi) => {
    const W = plan.W, D = plan.D, q = Math.abs(Math.round(phi / (Math.PI / 2))) % 2 === 1, ex = (q ? D : W) / 2, ez = (q ? W : D) / 2;
    if (Math.abs(cxw) + ex > H - 8 || Math.abs(czw) + ez > H - 8) return false;
    if (cxw + ex > CAB.a - 6 && cxw - ex < CAB.a + CAB.n + 6 && czw + ez > CAB.b - 6 && czw - ez < CAB.b + CAB.n + 6) return false;
    if ((cxw + ex > -5.5 && cxw - ex < 5.5) || (czw + ez > -5.5 && czw - ez < 5.5)) return false;   // jamais sur la route
    if (cxw + ex > TRK - 4 && cxw - ex < TRK + 4 && czw + ez > CAB.b && czw - ez < 6) return false;   // ni sur le sentier de la cabane
    if (houses.some(h => Math.abs(h.x - cxw) < h.ex + ex + 1.5 && Math.abs(h.z - czw) < h.ez + ez + 1.5)) return false;
    const c = Math.cos(phi), sn = Math.sin(phi);
    const T = (lx, lz) => { const u = lx - W / 2, v = lz - D / 2; return [cxw + u * c + v * sn, czw - u * sn + v * c]; };   // repère maison -> monde
    const dx = doorX(plan), door = T(dx, D);
    const h = { x: cxw, z: czw, yaw: phi, plan, hw: W / 2, hd: D / 2, ex, ez, door: { x: door[0], z: door[1] } };
    h.props = furnishHouse(plan, plan.props, dx, houses.length, frng);
    for (const m of furnitureModels(h.props)) furniture.add(m);
    houses.push(h);
    for (const [bx, bz, hx, hz] of wallBoxes(plan)) { const [wx, wz] = T(bx, bz); colliders.push({ x: wx, z: wz, hw: q ? hz : hx, hd: q ? hx : hz, h: 5 }); }
    for (const [, px, pz, yw, hx, hz, , ph, kind] of h.props) {            // seuls les meubles posés au sol et assez hauts bloquent le passage
      if (kind && (kind !== 'f' || ph < 0.4)) continue;
      const [wx, wz] = T(px, pz), qq = Math.abs(Math.sin(yw + phi)) > 0.5; colliders.push({ x: wx, z: wz, hw: qq ? hz : hx, hd: qq ? hx : hz, h: 1.2 });
    }
    { const [lx, lz] = T(plan.loot[0], plan.loot[1]); spot('house', lx, lz, 0.6, 0.6); h.crate = { x: lx, z: lz }; colliders.push({ x: lx, z: lz, hw: 0.3, hd: 0.3, h: 0.6 }); }
    const [px, pz] = T(dx + 1.4, D + 0.9);                          // porche : une caisse devant la porte
    items.push({ model: 'village/Prop_Crate.gltf', x: px, z: pz, yaw: rng() * 3, scale: 0.55 });
    spot('house', px, pz, 0.35, 0.35);
    return true;
  };
  const pickPlan = (list) => HOUSE_PLANS[list[Math.floor(rng() * list.length)]];
  // village : deux rues de maisons le long de chaque axe (jamais deux voisines identiques)
  let prev = -1;
  const along = [-62, -50, -38, -26, -14, 14, 26, 38, 50, 62];
  for (const axis of ['x', 'z']) for (const s of [-1, 1]) for (const t of along) {
    if (rng() < 0.2) continue;
    prev = (prev + 1 + Math.floor(rng() * (HOUSE_PLANS.length - 1)) + HOUSE_PLANS.length) % HOUSE_PLANS.length;
    const plan = HOUSE_PLANS[prev];
    if (axis === 'x') placeHouse(plan, t, s * (7.5 + plan.D / 2), s < 0 ? 0 : Math.PI);
    else placeHouse(plan, s * (7.5 + plan.D / 2), t, s < 0 ? Math.PI / 2 : -Math.PI / 2);
  }
  // hors du village : habitations isolées selon la zone (indices : 0 cabane, 1 maisonnette, 2 familiale, 3 ferme, 4 étage, 5 villa)
  const outskirts = { forest: [[0, 1], 5], farm: [[3, 3, 2, 1], 9], industrial: [[2, 3, 4], 4], quarry: [[0, 1, 2], 4] };
  for (const [zone, [list, n]] of Object.entries(outskirts)) {
    for (let i = 0, ok = 0; i < 200 && ok < n; i++) {
      const x = rnd(-H + 14, H - 14), z = rnd(-H + 14, H - 14);
      if (zoneAt(x, z) !== zone || (Math.abs(x) < 16 || Math.abs(z) < 16)) continue;
      if (placeHouse(pickPlan(list), x, z, Math.floor(rng() * 4) * Math.PI / 2)) ok++;
    }
  }
  if (zoneAt(CAB.a, CAB.b) !== 'forest') console.warn('[layout] la cabane devrait être en forêt');

  // --- épaves de véhicules sur les routes (axes alignés pour que la boîte de collision colle) ---
  const cars = ['vehicles/Vehicle_Pickup', 'vehicles/Vehicle_Truck', 'vehicles/Vehicle_Sports', 'vehicles/Vehicle_Pickup_Armored', 'vehicles/Vehicle_Sports_Armored'];
  for (let i = 0; i < 70; i++) {
    const alongX = rng() < 0.5, t = (rng() * 2 - 1) * (H - 14);
    if (Math.abs(t) < 9) continue;                       // laisser le carrefour libre
    const lane = (rng() < 0.5 ? -1 : 1) * (1.4 + rng() * 0.8);
    const x = alongX ? t : lane, z = alongX ? lane : t;
    const yaw = (alongX ? Math.PI / 2 : 0) + (rng() < 0.5 ? 0 : Math.PI);
    if (!free(x, z, 3, true)) continue;
    const bx = addBox(cars[Math.floor(rng() * cars.length)], x, z, yaw, (rng() - 0.5) * 0.12, 1.6);
    if (bx) spot('car', x, z, bx.hw, bx.hd);
  }

  // --- véhicules utilisables (voir vehicles.js) : un pick-up devant la cabane, les autres garés sur les routes ---
  const vehicles = [], vModels = ['vehicles/Vehicle_Pickup.gltf', 'vehicles/Vehicle_Sports.gltf', 'vehicles/Vehicle_Truck.gltf', 'vehicles/Vehicle_Pickup_Armored.gltf', 'vehicles/Vehicle_Sports_Armored.gltf', 'vehicles/Vehicle_Truck_Armored.gltf'];
  const addVehicle = (model, x, z, yaw) => vehicles.push({ id: vehicles.length, model, x, z, yaw });
  addVehicle(vModels[0], TRK, CAB.b + CAB.n + 11, 0);
  for (let i = 0, ok = 0; i < 400 && ok < 22; i++) {
    const alongX = rng() < 0.5, t = (rng() * 2 - 1) * (H - 16);
    if (Math.abs(t) < 12) continue;
    const lane = (rng() < 0.5 ? -1 : 1) * 2;
    const x = alongX ? t : lane, z = alongX ? lane : t, yaw = (alongX ? Math.PI / 2 : 0) + (rng() < 0.5 ? 0 : Math.PI);
    if (!free(x, z, 3.2, true) || vehicles.some(v => Math.hypot(v.x - x, v.z - z) < 14)) continue;
    addVehicle(vModels[1 + Math.floor(rng() * 5)], x, z, yaw); ok++;
  }

  // --- lampadaires le long de l'axe X, dans le village ---
  for (let x = -64; x <= 64; x += 16) { if (Math.abs(x) < 6) continue; addCircle('environment/StreetLights', x, 5.1, 0.25, Math.PI); addCircle('environment/StreetLights', x + 8, -5.1, 0.25, 0); }

  // --- décor propre à chaque zone ---
  const container = (x, z) => { const bx = addBox(rng() < 0.5 ? 'environment/Container_Red' : 'environment/Container_Green', x, z, rng() < 0.5 ? 0 : Math.PI / 2, 0, 2.6); if (bx) spot('container', x, z, bx.hw, bx.hd); };
  const smalls = {
    village:    [['environment/Barrel', 0.4], ['village/Prop_Crate', 0.4], ['environment/TrashBag_1', 0], ['environment/TrashBag_2', 0], ['environment/Pallet', 0], ['environment/CinderBlock', 0.25]],
    industrial: [['environment/Barrel', 0.4], ['environment/Barrel', 0.4], ['environment/PlasticBarrier', 0.5], ['environment/Pallet', 0], ['environment/TrafficCone_1', 0], ['environment/FireHydrant', 0.3], ['environment/Wheels_Stack', 0.5]],
    farm:       [['village/Prop_Crate', 0.4], ['environment/Barrel', 0.4], ['environment/Pallet', 0], ['environment/TrashBag_1', 0]],
    quarry:     [['environment/CinderBlock', 0.25], ['environment/Wheels_Stack', 0.5], ['environment/Barrel', 0.4], ['environment/Pallet', 0]],
    forest:     [['environment/TrashBag_2', 0], ['village/Prop_Crate', 0.4]],
  };
  const smallCount = { village: 40, industrial: 90, farm: 55, quarry: 40, forest: 18 };
  for (const zone of Object.keys(smallCount)) {
    const list = smalls[zone];
    scatter(zone, smallCount[zone], (x, z) => {
      const [m, r] = list[Math.floor(rng() * list.length)];
      addCircle(m, x, z, r, rng() * Math.PI * 2);
      if (m.endsWith('Barrel') && r > 0.3) spot('barrel', x, z, 0.3, 0.3);
      else if (m.includes('TrashBag')) spot('trash', x, z, 0.3, 0.3);
    }, 0.8, zone === 'village');
  }
  scatter('industrial', 22, container, 3.2); scatter('quarry', 4, container, 3.2); scatter('farm', 3, container, 3.2); scatter('village', 2, container, 3.2);
  scatter('industrial', 4, (x, z) => addCircle('environment/WaterTower', x, z, 1.7), 2.5); scatter('farm', 2, (x, z) => addCircle('environment/WaterTower', x, z, 1.7), 2.5);

  // --- arbres (tronc = collision) ---
  // essence (indice dans la liste des arbres détaillés de world.js) : forêt = feuillus + pins, village / campagne = feuillus + automne, industrie / carrière = arbres morts
  const TSP = { forest: [0, 1, 2, 3, 4, 5, 5, 6, 6], village: [0, 1, 2, 3, 4, 9], farm: [0, 1, 3, 9, 9, 2], industrial: [7, 8, 7, 8, 0], quarry: [7, 8, 8, 7] };
  const treeV = (zone, x, z) => { const a = TSP[zone] || TSP.forest; return a[Math.floor((Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1) * a.length)]; };
  const addTree = (x, z, lo = 0.8, hi = 1.5, zone = 'forest') => { const s = rnd(lo, hi), col = { x, z, r: 0.35 * s }; trees.push({ x, z, s, v: treeV(zone, x, z), col }); colliders.push(col); };
  const treeCount = { forest: 520, village: 30, farm: 70, industrial: 28, quarry: 26 };
  for (const zone of Object.keys(treeCount)) scatter(zone, treeCount[zone], (x, z) => addTree(x, z, 0.8, 1.5, zone), 0.7);
  // quelques arbres et rochers à portée de la cabane (premiers matériaux)
  const near = (count, rMin, rMax, rad, make) => {
    for (let i = 0, ok = 0; i < 80 && ok < count; i++) {
      const ang = rng() * Math.PI * 2, d = rMin + rng() * (rMax - rMin), x = cx + Math.cos(ang) * d, z = cz + Math.sin(ang) * d;
      const q = { x, z }; if (Math.abs(x) > H - 4 || Math.abs(z) > H - 4 || onTrack(x, z, rad) || pushOut(q, rad, colliders) > 0) continue;
      if (x > a - 2 && x < a + n + 2 && z > b - 2 && z < b + n + 2) continue;
      make(x, z); ok++;
    }
  };
  near(7, 7, 15, 1.0, (x, z) => addTree(x, z, 0.9, 1.5));
  const addRock = (x, z) => { const s = 0.8 + rng() * 0.8, col = { x, z, r: 0.62 * s }; rocks.push({ x, z, s, col }); colliders.push(col); };
  near(3, 8, 16, 1.2, addRock);
  const rockCount = { quarry: 80, forest: 14, industrial: 8, farm: 10, village: 5 };
  for (const zone of Object.keys(rockCount)) scatter(zone, rockCount[zone], addRock, 1.2);
  // couronne d'arbres décoratifs autour de l'enceinte
  for (let i = 0; i < 520; i++) {
    const side = Math.floor(rng() * 4), t = rnd(-H - 16, H + 16), o = H + 2 + rng() * 14;
    const x = side < 2 ? t : (side === 2 ? -o : o), z = side < 2 ? (side === 0 ? -o : o) : t;
    ringTrees.push({ x, z, s: 1 + rng() * 0.9 });
  }
  // enceinte : clôture métallique sur tout le pourtour (instanciée par morceaux de 1,95 m)
  const fence = 'village/Prop_MetalFence_Simple.gltf', step = 1.95;
  for (let x = -H; x <= H; x += step) { items.push({ model: fence, x, z: H, yaw: 0 }, { model: fence, x, z: -H, yaw: Math.PI }); }
  for (let z = -H; z <= H; z += step) { items.push({ model: fence, x: H, z, yaw: Math.PI / 2 }, { model: fence, x: -H, z, yaw: -Math.PI / 2 }); }

  // --- herbe décorative (aucune collision), plus dense en forêt et à la campagne ---
  const grass = [], grassCount = { village: 150, forest: 700, industrial: 80, farm: 650, quarry: 110 };
  for (const zone of Object.keys(grassCount)) {
    for (let i = 0, ok = 0; i < grassCount[zone] * 4 && ok < grassCount[zone]; i++) {
      const x = rnd(-H + 1, H - 1), z = rnd(-H + 1, H - 1);
      if (zoneAt(x, z) !== zone || onRoad(x, z, 0.5) || (Math.abs(x - cabin.cx) < 5 && Math.abs(z - cabin.cz) < 5)) continue;      // pas d'herbe dans la cabane
      if (houses.some(h => Math.abs(h.x - x) < h.ex + 0.5 && Math.abs(h.z - z) < h.ez + 0.5)) continue;
      grass.push({ model: 'vegetation/Grass_' + (1 + Math.floor(rng() * 4)) + '.glb', x, z, yaw: rng() * Math.PI * 2, scale: 0.9 + rng() * 0.8 }); ok++;
    }
  }


  // --- PNJ : camps de gang, postes de police, étals de marchand (rng à part : ne décale pas le reste du plan) ---
  const nrng = makeRng(seed + 777), nr = (lo, hi) => lo + nrng() * (hi - lo);
  const npcs = [], camps = [], CJ = '../nouveau/cenji_urban_props/';
  const addNpc = (type, x, z, yaw, kind) => npcs.push({ id: npcs.length, type, x, z, yaw, kind });
  const prop = (m, x, z, yaw, r = 0, scale = 1) => { items.push({ model: CJ + m + '.glb', x, z, yaw, scale }); if (r > 0) colliders.push({ x, z, r }); };
  const farFromVeh = (x, z, d) => !vehicles.some(v => Math.hypot(v.x - x, v.z - z) < d);
  const findSpot = (zones, r, ok = () => true, tries = 500, roadOk = false) => {
    for (let i = 0; i < tries; i++) {
      const x = nr(-H + 20, H - 20), z = nr(-H + 20, H - 20);
      if (zones.includes(zoneAt(x, z)) && free(x, z, r, roadOk) && farFromVeh(x, z, r + 3) && ok(x, z)) return [x, z];
    }
    return null;
  };
  const farFromCab = (d) => (x, z) => Math.hypot(x - cabin.cx, z - cabin.cz) > d;
  const campFar = (x, z) => camps.every(c => Math.hypot(c.x - x, c.z - z) > 60);
  // camp de gang : enceinte de barricades, fûts, caisses ; 3 pillards au corps à corps, 2 tireurs, 1 chien
  const gangCamp = (zones, far = 0) => {
    const p = findSpot(zones, 9, (x, z) => campFar(x, z) && farFromCab(Math.max(far, 70))(x, z) && Math.hypot(x, z) > 60); if (!p) return;
    const [x, z] = p, a0 = nr(0, 6.28); camps.push({ role: 'gang', x, z });
    for (let k = 0; k < 7; k++) { const a = a0 + k * Math.PI * 2 / 7; if (k === 0) continue; prop('Barricade_Striped', x + Math.sin(a) * 6.5, z + Math.cos(a) * 6.5, a + Math.PI / 2, 0.8); }
    for (let k = 0; k < 3; k++) prop('Oil_Drum', x + nr(-3, 3), z + nr(-3, 3), nr(0, 6), 0.4);
    prop('Crate_Stack', x + 2.5, z - 1.5, nr(0, 6), 0.7); prop('Crate_Stack', x - 2.2, z + 2, nr(0, 6), 0.7); prop('Traffic_Cone_Worn', x + 1, z + 3, 0, 0, 1);
    for (let k = 0; k < 3; k++) items.push({ model: 'environment/Blood_' + (1 + k) + '.gltf', x: x + nr(-3.5, 3.5), z: z + nr(-3.5, 3.5), yaw: nr(0, 6.28), scale: 1 });
    spot('camp', x + 2.5, z - 1.5, 0.8, 0.8); spot('camp', x - 2.2, z + 2, 0.8, 0.8);          // caisses du camp : le meilleur butin, mais gardé
    const spots = [[2, 1], [-2, 2], [0, -3], [3, 3], [-3, -1], [1, 4]].map(([dx, dz]) => [x + dx, z + dz]);
    ['gang_melee', 'gang_melee', 'gang_melee', 'gang_gun', 'gang_gun', 'gang_dog'].forEach((t, k) => addNpc(t, spots[k][0], spots[k][1], nr(0, 6.28)));
  };
  gangCamp(['industrial']); gangCamp(['industrial']); gangCamp(['quarry']); gangCamp(['farm']); gangCamp(['forest'], 55);
  // poste de police sur l'axe est-ouest du village : deux barricades laissant passer un véhicule, cônes, deux agents
  for (const sx of [-1, 1]) {
    for (let t = 20; t <= 66; t += 2) {
      const x = sx * t;
      if (!free(x, 0, 3.6, true) || !free(x + sx * 2.2, 4.9, 1, true) || !free(x + sx * 2.2, -4.9, 1, true) || !farFromVeh(x, 0, 6)) continue;
      camps.push({ role: 'police', x, z: 0 });
      if (free(x - sx * 1.2, 6.6, 0.8, true)) { prop('Crate_Stack', x - sx * 1.2, 6.6, 0, 0.7); spot('post', x - sx * 1.2, 6.6, 0.8, 0.8); }
      for (const s of [-1, 1]) { prop('Barricade_Striped', x, s * 3.1, Math.PI / 2, 0.8); prop('Traffic_Cone_Clean', x - sx * 2.5, s * 1.7, 0); prop('Traffic_Cone_Clean', x - sx * 4.5, s * 2.2, 0); addNpc('police', x + sx * 2.2, s * 4.9, s < 0 ? 0 : Math.PI); }
      break;
    }
  }
  // étal de marchand : table(s) devant lui, parasol, caisses ; il fait face à `yaw`
  const stall = (x, z, yaw, kind) => {
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    camps.push({ role: 'merchant', x, z });
    addNpc('merchant', x, z, yaw, kind);
    prop('Cafe_Table', x + fx * 1.3, z + fz * 1.3, yaw, 0.55); prop('Cafe_Table', x + fx * 1.3 + rx * 1.3, z + fz * 1.3 + rz * 1.3, yaw, 0.55);
    prop('Cafe_Umbrella_Stand', x - rx * 1.3, z - rz * 1.3, 0, 0.4); prop('Crate_Stack', x - fx * 1.4, z - fz * 1.4, yaw, 0.7);
    prop('Sandwich_Board', x + fx * 2.3 - rx * 0.9, z + fz * 2.3 - rz * 0.9, yaw + 0.4, 0.35);
  };
  const stallAt = (zones, kind, ok) => { const p = findSpot(zones, 3.2, ok); if (p) stall(p[0], p[1], Math.floor(nr(0, 4)) * Math.PI / 2, kind); };
  stallAt(['village'], 'general', (x, z) => Math.abs(x) > 12 && Math.abs(z) > 12);
  stallAt(['forest'], 'general', (x, z) => { const d = Math.hypot(x - cabin.cx, z - cabin.cz); return d > 24 && d < 55; });
  stallAt(['farm'], 'farm'); stallAt(['industrial'], 'arms', campFar); stallAt(['quarry'], 'arms', campFar);


  // --- décor naturel Quaternius : buissons, souches, champs de blé / maïs (rng à part) ---
  const grng = makeRng(seed + 4242), gr = (lo, hi) => lo + grng() * (hi - lo);
  const bushes = [], stumps = [], fields = [];
  const gscatter = (zone, count, fn, r) => { for (let i = 0, ok = 0; i < count * 8 && ok < count; i++) { const x = gr(-H + 8, H - 8), z = gr(-H + 8, H - 8); if (zoneAt(x, z) === zone && free(x, z, r)) { fn(x, z); ok++; } } };
  const bushCount = { forest: 120, village: 40, farm: 40, industrial: 10, quarry: 12 };
  for (const zone of Object.keys(bushCount)) gscatter(zone, bushCount[zone], (x, z) => bushes.push({ x, z, s: gr(0.8, 1.4), yaw: gr(0, 6.28), v: Math.floor(gr(0, 3)) }), 0.8);
  const stumpCount = { forest: 40, quarry: 12, farm: 8 };
  for (const zone of Object.keys(stumpCount)) gscatter(zone, stumpCount[zone], (x, z) => { stumps.push({ x, z, s: gr(0.8, 1.2), yaw: gr(0, 6.28), moss: zone === 'forest' }); colliders.push({ x, z, r: 0.5 }); }, 1.0);
  // champs : carrés plantés, un modèle par plante (blé serré, maïs plus espacé)
  for (let f = 0; f < 6; f++) {
    const crop = f % 2 ? 'corn' : 'wheat', side = crop === 'wheat' ? 10 : 11, step = crop === 'wheat' ? 0.75 : 1.2;
    let p = null;
    for (let i = 0; i < 400 && !p; i++) { const x = gr(-H + 20, H - 20), z = gr(-H + 20, H - 20); if (zoneAt(x, z) === 'farm' && Math.abs(x) > 24 && Math.abs(z) > 24 && free(x, z, side * 0.75) && fields.every(q => Math.hypot(q.x - x, q.z - z) > 18)) p = [x, z]; }
    if (!p) continue;
    const plants = [], n2 = Math.floor(side / step);
    for (let i = 0; i < n2; i++) for (let j = 0; j < n2; j++) plants.push({ x: p[0] + (i - (n2 - 1) / 2) * step + gr(-0.12, 0.12), z: p[1] + (j - (n2 - 1) / 2) * step + gr(-0.12, 0.12), s: gr(0.9, 1.3), yaw: gr(0, 6.28) });
    fields.push({ x: p[0], z: p[1], side, crop, plants });
  }

  // plantes décoratives (aucune collision) : cactus en carrière, fleurs et herbes à la campagne, sous-bois en forêt
  const decor = [];
  const dscatter = (zone, count, files, lo, hi) => gscatter(zone, count, (x, z) => decor.push({ f: files[Math.floor(gr(0, files.length))], x, z, s: gr(lo, hi), yaw: gr(0, 6.28) }), 0.5);
  dscatter('quarry', 26, ['Cactus_1', 'Cactus_2', 'Cactus_3', 'CactusFlowers_2'], 0.9, 1.5); dscatter('quarry', 20, ['Grass_Short'], 1, 1.5);
  dscatter('farm', 45, ['Flowers'], 0.9, 1.3); dscatter('farm', 70, ['Grass', 'Grass_Short'], 1, 1.6); dscatter('village', 26, ['Flowers', 'Grass_Short'], 0.9, 1.3);
  dscatter('forest', 110, ['Plant_1', 'Plant_2', 'Plant_3'], 0.9, 1.6); dscatter('forest', 70, ['Grass', 'Grass_2'], 1, 1.6);

  // --- habillage Cenji / Kenney / usine abandonnée (rng à part) : maisons de banlieue décoratives, mobilier urbain, fouilles ---
  const xrng = makeRng(seed + 9090), xr = (lo, hi) => lo + xrng() * (hi - lo), xpick = (a) => a[Math.floor(xrng() * a.length)];
  const KN = '../nouveau/kenney_city_suburban/', AI = '../nouveau/abandoned_industrial_sampler/GLB/Props/AIK_';
  const cj = (m, x, z, yaw, r = 0, scale = 1) => { items.push({ model: m.includes('/') ? m : CJ + m + '.glb', x, z, yaw, scale }); if (r > 0) colliders.push({ x, z, r }); };
  // bâtiments PSX (grands entrepôts / tour, décor non enterable) en zone industrielle et en carrière : [modèle, largeur x, longueur z]
  const PSX = 'nouveau/psx_buildings/PSX_Buildings.fbx#Building_', PD = { E: [12, 20], D: [15, 15], B: [15, 15], C: [12, 12], A: [12, 12] };
  for (const [zone, list] of [['industrial', ['E', 'D', 'B', 'C']], ['quarry', ['A', 'C']]]) for (const k of list) {
    for (let i = 0; i < 1500; i++) {
      const x = xr(-H + 20, H - 20), z = xr(-H + 20, H - 20), yaw = Math.floor(xr(0, 4)) * Math.PI / 2, q = Math.round(yaw / (Math.PI / 2)) % 2 !== 0, hw = (q ? PD[k][1] : PD[k][0]) / 2, hd = (q ? PD[k][0] : PD[k][1]) / 2;
      if (zoneAt(x, z) !== zone || Math.abs(x) < 24 || Math.abs(z) < 24 || !free(x, z, Math.hypot(hw, hd) * 0.8 + 1) || camps.some(c => Math.hypot(c.x - x, c.z - z) < 30)) continue;
      items.push({ model: PSX + k, x, z, yaw, scale: 1 }); colliders.push({ x, z, hw: hw - 0.3, hd: hd - 0.3, h: 7 });
      if (free(x + Math.sin(yaw) * (hd + 1.5), z + Math.cos(yaw) * (hd + 1.5), 0.6)) { const lx = x + Math.sin(yaw) * (hd + 1.5), lz = z + Math.cos(yaw) * (hd + 1.5); cj('Crate_Stack', lx, lz, yaw, 0.7); spot('container', lx, lz, 0.7, 0.7); }
      break;
    }
  }
  // maisons de banlieue (non enterables, 2 à 3 fois plus grandes que le modèle d'origine) dans les quartiers du village entre les deux rues
  const SUB = { 1: [1.3, 0.92], 2: [1.31, 1.41], 3: [1.71, 0.92], 4: [1.29, 0.92], 5: [1.31, 1.31], 6: [1.3, 1.32], 7: [1.3, 0.92], 9: [1.3, 0.92], 12: [1.3, 1.01],
    8: [1.74, 1.01], 10: [1.81, 1.4], 11: [1.26, 1.09], 13: [1.35, 0.92], 14: [1.31, 0.92], 15: [0.9, 0.9], 16: [0.92, 0.9], 17: [1.41, 1.11], 18: [1.25, 0.92], 19: [1.2, 0.81], 20: [1.2, 0.81], 21: [0.86, 0.9] };
  const SS = 7;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    if (xrng() < 0.3) continue;
    const x = sx * (26 + i * 15 + xr(-1, 1)), z = sz * (26 + j * 15 + xr(-1, 1)), t = xpick(Object.keys(SUB)), yaw = Math.floor(xr(0, 4)) * Math.PI / 2;
    const q = Math.round(yaw / (Math.PI / 2)) % 2 !== 0, hw = (q ? SUB[t][1] : SUB[t][0]) * SS / 2, hd = (q ? SUB[t][0] : SUB[t][1]) * SS / 2;
    if (!free(x, z, Math.max(hw, hd) + 1) || Math.abs(x) > V - 4 || Math.abs(z) > V - 4) continue;
    items.push({ model: KN + 'house_type' + String(t).padStart(2, '0') + '.glb', x, z, yaw, scale: SS });
    colliders.push({ x, z, hw: hw - 0.2, hd: hd - 0.2, h: 5 });
    // caisse de ravitaillement à côté de la maison : point de fouille
    const cxs = x + Math.cos(yaw) * (hw + 1.2), czs = z - Math.sin(yaw) * (hw + 1.2);
    if (free(cxs, czs, 0.6)) { cj('Crate_Wood', cxs, czs, xr(0, 6), 0.5); spot('house', cxs, czs, 0.5, 0.5); }
    if (xrng() < 0.6) { const tx = x + (xrng() < 0.5 ? -1 : 1) * (hw + 1.6), tz = z + xr(-hd, hd); if (free(tx, tz, 0.6)) { items.push({ model: KN + (xrng() < 0.5 ? 'tree_large' : 'tree_small') + '.glb', x: tx, z: tz, yaw: xr(0, 6.28), scale: SS }); colliders.push({ x: tx, z: tz, r: 0.45 }); } }
    if (xrng() < 0.5) { const bx = x + xr(-2, 2), bz = z + (hd + 2.2) * (xrng() < 0.5 ? 1 : -1); if (free(bx, bz, 0.5)) cj(xpick(['Bench_Timber_Slat', 'Planter_Decorative', 'Mailbox_Public']), bx, bz, xr(0, 6), 0.5); }
  }
  // mobilier urbain, bennes (fouille), caisses, selon la zone
  const dress = {
    village:    [['Dumpster_Closed_Detailed', 1.0, 'trash'], ['Dumpster_Open_Detailed', 1.0, 'trash'], ['Bench_Concrete_Modern', 0.7], ['Newspaper_Box', 0.3], ['Vending_Machine_Detailed', 0.5, 'barrel'], ['Bus_Shelter_Compact', 1.0], ['Park_Trash_Bin', 0.3], ['Fire_Hydrant', 0.3], ['Shopping_Cart', 0.4], ['Planter_Street_Large', 0.6],
      ['Streetlight_Heritage', 0.25], ['Streetlight_Modern', 0.25], ['Bench_Heritage', 0.7], ['Bench_Transit', 0.7], ['Bus_Shelter_Detailed', 1.2], ['Newspaper_Stand', 0.4], ['Notice_Board', 0.5], ['Parking_Meter', 0.2], ['Planter_Wall', 0.6], ['Recycling_Bin', 0.4], ['Trash_Bin_Public', 0.35, 'trash'], ['Sign_Bus_Stop', 0.15], ['Sign_Stop', 0.15], ['Sign_No_Entry', 0.15], ['Sign_Parking', 0.15], ['Sign_Yield', 0.15], ['Shop_Sign_Hanging', 0.2], ['Sidewalk_A_Frame', 0.3], ['Menu_Board', 0.3], ['Cafe_Chair', 0.3], ['ATM_Detailed', 0.5, 'barrel'], ['Map_Kiosk_Detailed', 0.5], ['Ticket_Kiosk', 0.5], ['Utility_Pole', 0.25], ['Electrical_Cabinet', 0.5], ['Drinking_Fountain', 0.3], ['Bollard_Round', 0.2], ['Bike_Rack_Loops', 0.3], ['Info_Charging_Terminal', 0.4], ['Public_Bike_Pump', 0.2], ['Loose_Garbage_Pile', 0.6, 'trash'], ['Basket_Cart_Rolling', 0.4], ['Manhole_Cover', 0], ['Storm_Drain', 0], ['Fountain_Public', 1.4], ['Billboard_Small', 0.5], ['Pedestrian_Crossing_Pole', 0.2], ['Traffic_Signal_Pole', 0.25]],
    industrial: [['Generator_Portable', 0.6], ['Cable_Spool', 0.7], ['Dumpster_Closed_Detailed', 1.0, 'trash'], ['Pallet_Wood', 0], ['Utility_Box_Large', 0.5], ['Transformer_Box', 0.7], ['Tool_Chest_Rolling', 0.5, 'barrel'], ['Crate_Plastic', 0.4], ['Rebar_Bundle', 0.5], ['Jackhammer', 0], ['Worklight_Twin_Tripod', 0.3],
      ['Barrier_Metal_Crowd', 0.6], ['Road_Divider_Concrete', 0.7], ['Construction_Fence_Gate', 0.9], ['Fence_Portable', 0.8], ['Sawhorse_Pair', 0.5], ['Scaffold_Platform', 1.0], ['Maintenance_Cart', 0.6, 'barrel'], ['Mop_Bucket', 0], ['Caution_Tape_Post', 0.15], ['Traffic_Drum', 0.3], ['Fuse_Box', 0.3], ['Electrical_Cabinet', 0.5], ['Utility_Pole', 0.25], ['Pallet_Broken', 0], ['Loose_Garbage_Pile', 0.6, 'trash'], ['Delivery_Hand_Truck', 0.3], ['Ladder_Step', 0.3], ['CCTV_Pole', 0.2], ['Warning_Sign_Portable', 0.2], ['Sign_Construction', 0.2], ['Barrier_Plastic', 0.5], ['Detour_Sign_Stand', 0.25], ['Announcement_Speaker_Pole', 0.2],
      ['props/PropaneTank.glb', 0.5, 'barrel'], ['props/Trashcan.glb', 0.4, 'trash'], ['environment/Pipes.gltf', 0.5], ['environment/TrafficBarrier_1.gltf', 0.7], ['environment/TrafficBarrier_2.gltf', 0.7], ['environment/Pallet_Broken.gltf', 0]],
    farm:       [['Wheelbarrow', 0.5], ['Bucket', 0], ['Picnic_Table', 0.9], ['Crate_Wood', 0.5, 'barrel'], ['Barrel_Wood', 0.4], ['Cardboard_Box_Stack', 0.5], ['Ladder_Folded', 0],
      ['Broom', 0], ['Delivery_Hand_Truck', 0.3], ['Fence_Portable', 0.8], ['Utility_Pole', 0.25], ['Planter_Wall', 0.6], ['Basket_Cart_Rolling', 0.4], ['Mop_Bucket', 0], ['Loose_Garbage_Pile', 0.6, 'trash'], ['props/Trashcan.glb', 0.4, 'trash']],
    quarry:     [['Generator_Portable', 0.6], ['Cement_Bag_Stack', 0.6], ['Rebar_Bundle', 0.5], ['Worklight_Twin_Tripod', 0.3], ['Sawhorse_Road', 0.5], ['Jackhammer', 0], ['Crate_Wood', 0.5, 'barrel'],
      ['Barrier_Plastic', 0.5], ['Traffic_Drum', 0.3], ['Caution_Tape_Post', 0.15], ['Warning_Sign_Portable', 0.2], ['Scaffold_Platform', 1.0], ['Fuse_Box', 0.3], ['Maintenance_Cart', 0.6, 'barrel'], ['Sign_Construction', 0.2], ['Detour_Sign_Stand', 0.25], ['props/PropaneTank.glb', 0.5, 'barrel']],
    forest:     [['Picnic_Table', 0.9], ['Trash_Bag_Pile', 0], ['Crate_Wood', 0.5, 'barrel'], ['Bench_Heritage', 0.7], ['Bucket', 0], ['Loose_Garbage_Pile', 0.6, 'trash'], ['Sign_Street_Name', 0.15]],
  };
  const dressCount = { village: 85, industrial: 100, farm: 42, quarry: 42, forest: 16 };
  for (const zone of Object.keys(dress)) gscatterX(zone, dressCount[zone]);
  function gscatterX(zone, count) {
    for (let i = 0, ok = 0; i < count * 8 && ok < count; i++) {
      const x = xr(-H + 8, H - 8), z = xr(-H + 8, H - 8); if (zoneAt(x, z) !== zone || !free(x, z, 1.3, zone === 'village') || (Math.abs(x) < 14 && Math.abs(z) < 14)) continue;   // carrefour central dégagé
      const [m, r, kind] = xpick(dress[zone]); cj(m, x, z, xr(0, 6.28), r); if (kind) spot(kind, x, z, Math.max(0.4, r), Math.max(0.4, r)); ok++;
    }
  }
  // immeubles Kenney « sample » (maisons mitoyennes et tours, 17 à 26 m) : quartier d'affaires de la zone industrielle ; [modèle, largeur x, longueur z] (échelle SS)
  const KM = '../nouveau/kenney_modular_buildings/', KMB = [['building-sample-tower-a', 1.1, 1.25], ['building-sample-tower-b', 1.1, 1.25], ['building-sample-tower-c', 1.1, 1.28], ['building-sample-tower-d', 1.1, 1.1], ['building-sample-house-a', 1.1, 2.0], ['building-sample-house-b', 1.09, 2.2], ['building-sample-house-c', 2.0, 2.2]];
  for (const [m, bw, bd] of KMB) for (let i = 0; i < 400; i++) {
    const x = xr(-H + 20, H - 20), z = xr(-H + 20, H - 20), yaw = Math.floor(xr(0, 4)) * Math.PI / 2, q = Math.round(yaw / (Math.PI / 2)) % 2 !== 0, hw = (q ? bd : bw) * SS / 2, hd = (q ? bw : bd) * SS / 2;
    if (zoneAt(x, z) !== 'industrial' || Math.abs(x) < 24 || Math.abs(z) < 24 || !free(x, z, Math.hypot(hw, hd) + 1) || camps.some(c => Math.hypot(c.x - x, c.z - z) < 30)) continue;
    items.push({ model: KM + m + '.glb', x, z, yaw, scale: SS }); colliders.push({ x, z, hw: hw - 0.2, hd: hd - 0.2, h: 14 }); break;
  }
  // usine abandonnée : accessoires du pack industriel dans la zone industrielle et la carrière
  const aik = [['LG_Transformer', 0.8], ['LG_IBC', 0.7], ['LG_DrillPress', 0.6], ['LG_Duct_Fallen', 0.8], ['MD_Anvil', 0.4], ['MD_Bench_Locker', 0.8], ['MD_Drum_200L', 0.4], ['MD_Tarp_Heap', 0.6], ['MD_Tyre_Truck', 0.4], ['SM_CableSpool_Small', 0], ['SM_GlassShards', 0]];
  for (const [zone, count] of [['industrial', 45], ['quarry', 14]]) for (let i = 0, ok = 0; i < count * 8 && ok < count; i++) {
    const x = xr(-H + 8, H - 8), z = xr(-H + 8, H - 8); if (zoneAt(x, z) !== zone || !free(x, z, 1.3)) continue;
    const [m, r] = xpick(aik); items.push({ model: AI + m + '.glb', x, z, yaw: xr(0, 6.28), scale: 1 }); if (r > 0) colliders.push({ x, z, r }); if (/IBC|Drum|Locker|Transformer/.test(m)) spot('barrel', x, z, Math.max(0.5, r), Math.max(0.5, r)); ok++;
  }

  // petits camps de randonneurs (Cenji hiver) en forêt : feu de camp, bois, banc, lanterne, panneau ; le bois est fouillable
  const WN = '../nouveau/cenji_winter_nature/';
  const wp = (m, x, z, yaw, r = 0) => { items.push({ model: WN + m + '.glb', x, z, yaw, scale: 1 }); if (r > 0) colliders.push({ x, z, r }); };
  for (let c = 0, tries = 0; c < 5 && tries < 400; tries++) {
    const x = xr(-H + 20, H - 20), z = xr(-H + 20, H - 20); if (zoneAt(x, z) !== 'forest' || !free(x, z, 4) || Math.hypot(x - cx, z - cz) < 35) continue;
    c++; const yw = xr(0, 6.28), fx = Math.sin(yw), fz = Math.cos(yw);
    items.push({ model: 'props/Tent.glb', x: x + fz * 4.6 + fx * 0.8, z: z - fx * 4.6 + fz * 0.8, yaw: yw + 1.2, scale: 0.14 }); colliders.push({ x: x + fz * 4.6 + fx * 0.8, z: z - fx * 4.6 + fz * 0.8, r: 1.4 });
    wp('PROP_09_CampfireRingSnowy', x, z, yw, 0.9); wp('PROP_11_FirewoodStackSnowy', x + fx * 2.4, z + fz * 2.4, yw, 0.7); spot('trash', x + fx * 2.4, z + fz * 2.4, 0.7, 0.7);
    wp('PROP_08_WinterBench', x - fz * 2.2, z + fx * 2.2, yw + Math.PI / 2, 0.8); wp('PROP_10_LanternPost', x + fz * 2.2, z - fx * 2.2, 0, 0.3); wp('PROP_04_WinterSignpost', x - fx * 3.4, z - fz * 3.4, yw, 0.3);
  }

  const scenery = addScenery({ items, colliders, free, onRoad, zoneAt, houses, spot, H, rng: makeRng(seed + 6262), CAB });
  const models = new Set([...items.map(i => i.model), ...grass.map(g => g.model), ...vehicles.map(v => v.model)]);
  return { half: H, items, houses, colliders, trees, ringTrees, rocks, lootSpots, cabin, spawn, grass, vehicles, npcs, camps, bushes, stumps, fields, decor, models: [...models], houseModels: [...planModels(), ...furniture], isFree: free, onRoad, rng, zoneAt };
}
