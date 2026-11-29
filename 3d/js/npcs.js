// PNJ avec métiers (simulation pure, greffée sur Sim comme survival.js / vehicles.js) :
//   gangs  (hostiles : couteau/batte, pistolet, chiens) qui tiennent un camp ;
//   police (alliée : tient un poste de contrôle et tire sur les zombies proches) ;
//   marchands (troc : on échange du bois / de la pierre / des vivres contre des objets).
// Tous les PNJ vivants sont des cibles du joueur (sim.targets()) ; gangs et police se battent entre eux et contre les zombies. Ils ont un cercle de collision dans sim.cols.
import { clamp, lerpAngle, pushOut, blockedBetween } from './logic.js';
import { ZOMBIES, WEAPONS, ITEMS, SURVIVAL as S } from './config.js';

const CH = 'characters/Characters_';
// Champs communs avec ZOMBIES (h, radius, hp, stagger, model, scale) pour que le combat du joueur fonctionne tel quel.
export const NPC_TYPES = {
  gang_melee: { role: 'gang', name: 'Pillard', model: CH + 'Sam_SingleWeapon.gltf', builtin: 'WoodenBat_Saw', scale: 1.1, h: 1.75, radius: 0.4, hp: 75, speed: 3.0, dmg: 14, range: 1.4, cycle: 1.0, hitAt: 0.45, stagger: 0.3, sight: 17 },
  gang_gun:   { role: 'gang', name: 'Pillard armé', model: CH + 'Matt_SingleWeapon.gltf', gun: true, scale: 1.1, h: 1.75, radius: 0.4, hp: 65, speed: 2.6, dmg: 9, range: 11, cycle: 1.5, hitAt: 0, stagger: 0.3, sight: 20 },
  gang_dog:   { role: 'gang', name: 'Chien de garde', model: 'characters/Characters_GermanShepherd.gltf', dog: true, scale: 1.0, h: 0.9, radius: 0.38, hp: 40, speed: 4.4, dmg: 9, range: 1.25, cycle: 0.8, hitAt: 0.3, stagger: 0.2, sight: 18 },
  police:     { role: 'police', name: 'Policier', model: CH + 'Shaun_SingleWeapon.gltf', gun: true, scale: 1.1, h: 1.75, radius: 0.4, hp: 200, speed: 2.4, dmg: 30, range: 16, cycle: 1.1, hitAt: 0, stagger: 0.2, sight: 16 },
  merchant:   { role: 'merchant', name: 'Marchand', model: CH + 'Lis_SingleWeapon.gltf', scale: 1.1, h: 1.7, radius: 0.4, hp: 100, speed: 0, dmg: 0, range: 0, cycle: 1, hitAt: 0, stagger: 0.2, sight: 8 },
};
export const npcDef = (n) => NPC_TYPES[n.type];
export const NPC_MODELS = [...new Set(Object.values(NPC_TYPES).map(t => t.model))];

// Échanges : give → get. Les armes se donnent par leur identifiant d'arme (config WEAPONS).
export const DEALS = {
  general: { title: 'Marchand', deals: [
    { give: { wood: 6 }, get: { food: 1 } }, { give: { wood: 6 }, get: { water: 1 } },
    { give: { wood: 10, stone: 4 }, get: { bandage: 1 } }, { give: { stone: 8 }, get: { ammo: 12 } },
    { give: { wood: 15, stone: 10 }, get: { backpack: 1 } }, { give: { wood: 6, stone: 4 }, get: { fuel: 1 } },
  ] },
  farm: { title: 'Fermier', deals: [
    { give: { wood: 4 }, get: { food: 2 } }, { give: { wood: 4 }, get: { water: 2 } },
    { give: { wood: 8 }, get: { bandage: 1 } }, { give: { stone: 4 }, get: { match: 1 } }, { give: { wood: 6 }, get: { fuel: 1 } },
  ] },
  arms: { title: 'Marchand d’armes', deals: [
    { give: { stone: 10 }, get: { ammo: 18 } }, { give: { food: 2 }, get: { bandage: 1 } },
    { give: { wood: 15, stone: 10 }, get: { pistol: 1 } }, { give: { wood: 20, stone: 15 }, get: { shotgun: 1 } },
    { give: { wood: 25, stone: 20 }, get: { smg: 1 } }, { give: { wood: 30, stone: 25 }, get: { rifle: 1 } },
  ] },
};
export const GANG = { respawn: 480, respawnCivil: 900, away: 70, active: 95, leash: 48, dogAlert: 24, hit: 0.55 };
const WANTED = 120;      // s pendant lesquelles la police reste hostile après une agression

export const npcMethods = {
  initNpcs() {
    this.npcs = (this.layout.npcs || []).map(d => {
      const T = NPC_TYPES[d.type];
      const n = { id: d.id, npc: true, type: d.type, role: T.role, kind: d.kind || null, x: d.x, z: d.z, face: d.yaw || 0, home: { x: d.x, z: d.z }, hp: T.hp, maxHp: T.hp,
        hostile: T.role === 'gang', angerT: 0, fleeT: 0, npcFoe: null, foeT: 0, state: 'idle', alerted: false, anim: 'idle', atkT: 0, hitDone: false, shootT: 1 + (d.id % 5) * 0.3, stagger: 0, dead: false, deadT: 0, wanderT: 2 + (d.id % 7), target: null, lostT: 0, spawnAt: 0 };
      n.col = { x: n.x, z: n.z, r: T.radius + 0.05, npc: n }; this.cols.push(n.col);
      return n;
    });
  },
  // cibles du joueur : zombies + tous les PNJ vivants (marchands et policiers aussi : on peut les attaquer)
  targets() { return this.npcs.length ? this.zombies.concat(this.npcs.filter(n => !n.dead)) : this.zombies; },
  // un PNJ est un ennemi du joueur : gang toujours, police / marchand seulement s'ils ont été attaqués (angerT)
  foeOfPlayer(n) { return n.role === 'gang' || n.angerT > 0; },

  alertGang(x, z, r) { for (const n of this.npcs) if (n.hostile && !n.dead && Math.hypot(n.x - x, n.z - z) < r) n.alerted = true; },

  // le joueur s'en prend à un policier ou à un marchand : la police du coin lui devient hostile pour un moment
  provoke(n, murder) {
    const P = this.player, was = this.npcs.some(o => o.role === 'police' && o.angerT > 0);
    if (n.role === 'merchant') n.fleeT = 14;
    for (const o of this.npcs) {
      if (o.role !== 'police' || o.dead) continue;
      const d = Math.hypot(o.x - n.x, o.z - n.z);
      if (o === n || d < (murder ? 70 : 40)) { o.angerT = Math.max(o.angerT, WANTED); o.alerted = true; }
    }
    if (!was && this.npcs.some(o => o.role === 'police' && o.angerT > 0)) this.emit({ type: 'tip', text: 'La police vous prend pour cible !' });
  },

  damageNpc(n, dmg, head, pt) {
    const T = NPC_TYPES[n.type];
    n.hp -= dmg; n.state = 'chase'; n.lostT = 0;
    this.emit({ type: 'hit', id: n.id, pt, head, dmg, kill: n.hp <= 0 });
    if (n.role === 'gang') { n.alerted = true; this.alertGang(n.x, n.z, GANG.dogAlert); } else this.provoke(n, n.hp <= 0);
    if (n.hp <= 0) { this.killNpc(n, head, true); return; }
    if (dmg >= T.hp * 0.2 || this.rng() < 0.25) { n.stagger = T.stagger; n.atkT = 0; n.hitDone = false; }
  },
  // dégâts infligés à un PNJ par un zombie ou un autre PNJ (pas de crédit pour le joueur)
  hurtNpc(n, dmg, att, pt) {
    if (n.dead) return;
    n.hp -= dmg; this.emit({ type: 'hit', id: n.id, pt, head: false, dmg, kill: n.hp <= 0 });
    if (n.hp <= 0) { this.killNpc(n, false, false); return; }
    if (att && n.role !== 'merchant') n.npcFoe = att;
    if (dmg >= NPC_TYPES[n.type].hp * 0.2 || this.rng() < 0.2) { n.stagger = NPC_TYPES[n.type].stagger; n.atkT = 0; n.hitDone = false; }
  },
  killNpc(n, head, byPlayer = true) {
    const T = NPC_TYPES[n.type];
    n.dead = true; n.deadT = 0; n.anim = 'death'; n.col.off = true; n.spawnAt = this.t + (n.role === 'gang' ? GANG.respawn : GANG.respawnCivil); n.fleeT = 0; n.angerT = 0; n.npcFoe = null;
    if (byPlayer) this.kills++;
    this.emit({ type: 'kill', id: n.id, head, x: n.x, z: n.z });
    if (T.dog) return;
    const drops = n.role === 'merchant' ? ['food', 'water', 'bandage', 'fuel'] : n.role === 'police' ? ['ammo', 'ammo', 'bandage'] : null;
    if (drops) {                                           // la marchandise ou l'équipement tombe au sol
      const k = n.role === 'merchant' ? 3 : 2;
      for (let i = 0; i < k; i++) { const id = drops[Math.floor(this.rng() * drops.length)], a = this.rng() * 6.28, pk = this.addPickup(id, n.x + Math.sin(a) * 0.9, n.z + Math.cos(a) * 0.9); if (id === 'ammo') pk.n = 8 + Math.floor(this.rng() * 8); }
      if (byPlayer) this.provoke(n, true);
      return;
    }
    const r = this.rng();
    const pk = this.addPickup(r < 0.45 ? 'ammo' : r < 0.7 ? 'bandage' : r < 0.9 ? 'food' : 'water', n.x, n.z);
    if (pk.kind === 'ammo') pk.n = 6 + Math.floor(this.rng() * 8);
  },

  // ---------------------------------------------------------------- boucle des PNJ
  updateNpcs(dt) {
    const P = this.player, cols = this.cols, H = this.layout.half - 1;
    for (const n of this.npcs) {
      const T = NPC_TYPES[n.type], d = Math.hypot(P.x - n.x, P.z - n.z);
      if (n.dead) {
        n.deadT += dt;
        if (this.t > n.spawnAt && d > GANG.away) { n.dead = false; n.hp = n.maxHp; n.x = n.home.x; n.z = n.home.z; n.state = 'idle'; n.col.off = false; n.anim = 'idle'; n.alerted = false; n.angerT = 0; n.fleeT = 0; n.npcFoe = null; this.syncNpcCol(n); }
        continue;
      }
      if (d > GANG.active) continue;                       // trop loin : figé (économie de calcul)
      if (n.angerT > 0) n.angerT = Math.max(0, n.angerT - dt);
      if (n.fleeT > 0) n.fleeT = Math.max(0, n.fleeT - dt);
      if (n.stagger > 0) { n.stagger -= dt; n.anim = 'hit'; continue; }
      if (T.role === 'merchant') this.merchantAI(n, T, d, dt, cols, H);
      else this.fightAI(n, T, d, dt, cols, H);
      this.syncNpcCol(n);
    }
  },
  syncNpcCol(n) { n.col.x = n.x; n.col.z = n.z; },

  // déplacement avec collisions (le cercle du PNJ lui-même est ignoré le temps du calcul)
  stepNpc(n, T, ux, uz, sp, dt, cols, H) {
    const p = { x: clamp(n.x + ux * sp * dt, -H, H), z: clamp(n.z + uz * sp * dt, -H, H) };
    n.col.off = true; pushOut(p, T.radius, cols); n.col.off = false;
    n.x = p.x; n.z = p.z; n.face = lerpAngle(n.face, Math.atan2(ux, uz), Math.min(1, 10 * dt));
  },
  wanderNpc(n, T, dt, cols, H, rad, speedK) {
    n.wanderT -= dt;
    if (!n.target && n.wanderT <= 0) n.target = { x: n.home.x + (this.rng() * 2 - 1) * rad, z: n.home.z + (this.rng() * 2 - 1) * rad };
    if (!n.target) { n.anim = 'idle'; return; }
    const dx = n.target.x - n.x, dz = n.target.z - n.z, dd = Math.hypot(dx, dz);
    if (dd < 0.5 || n.wanderT < -10) { n.target = null; n.wanderT = 3 + this.rng() * 6; n.anim = 'idle'; return; }
    this.stepNpc(n, T, dx / dd, dz / dd, T.speed * speedK, dt, cols, H); n.anim = 'walk';
  },

  // marchand : accueille le joueur ; s'il est attaqué, il s'enfuit puis revient à son étal
  merchantAI(n, T, d, dt, cols, H) {
    const P = this.player;
    if (n.fleeT > 0) {
      const dx = n.x - P.x, dz = n.z - P.z, l = Math.hypot(dx, dz) || 1;
      n.fbT = (n.fbT || 0) - dt;                         // bloqué contre un mur : il part de côté un instant
      if (n.fbT <= 0) { n.fb = 0; if (n.fpx !== undefined && Math.hypot(n.x - n.fpx, n.z - n.fpz) < 0.5 * 4.3 * 0.4) { n.fb = (this.rng() < 0.5 ? -1 : 1) * 1.4; n.fbT = 1.2; } else n.fbT = 0.4; n.fpx = n.x; n.fpz = n.z; }
      const c = Math.cos(n.fb || 0), sn = Math.sin(n.fb || 0), ux = (dx * c - dz * sn) / l, uz = (dx * sn + dz * c) / l;
      this.stepNpc(n, T, ux, uz, 4.3, dt, cols, H); n.anim = 'run'; return;
    }
    const hx = n.home.x - n.x, hz = n.home.z - n.z, hl = Math.hypot(hx, hz);
    if (hl > 0.8) { this.stepNpc(n, T, hx / hl, hz / hl, 2.2, dt, cols, H); n.anim = 'walk'; return; }
    if (d < 7) n.face = lerpAngle(n.face, Math.atan2(P.x - n.x, P.z - n.z), Math.min(1, 5 * dt));
    n.anim = d < 5 ? 'wave' : 'idle';
  },

  // Dégâts d'un tireur sur un zombie : ni butin ni compteur de victimes du joueur.
  policeHit(z, dmg, pt) {
    z.hp -= dmg; z.stagger = 0.3; z.atkT = 0; z.hitDone = false; z.alerted = true;
    this.emit({ type: 'hit', id: z.id, pt, head: false, dmg, kill: z.hp <= 0 });
    if (z.hp <= 0) { z.dead = true; z.deadT = 0; z.anim = 'death'; this.emit({ type: 'kill', id: z.id, head: false, x: z.x, z: z.z }); }
  },
  foeHurt(att, f, dmg, pt) {
    if (f === this.player) this.hurtPlayer(dmg, att);
    else if (f.npc) this.hurtNpc(f, dmg, att, pt);
    else this.policeHit(f, dmg, pt);
  },
  // meilleure cible non-joueur à portée de vue : zombies, et camp adverse (gang ↔ police)
  pickFoe(n, T) {
    let best = null, bd = 1e9;
    const consider = (f, dist) => { if (dist < bd && !blockedBetween(n.x, n.z, f.x, f.z, this.cols, 1.0)) { bd = dist; best = f; } };
    const zr = T.role === 'police' ? T.range : Math.min(T.sight, 15);
    for (const z of this.zombies) { if (z.dead) continue; const dd = Math.hypot(z.x - n.x, z.z - n.z); if (dd < zr) consider(z, dd); }
    const enemy = T.role === 'gang' ? 'police' : 'gang';
    for (const o of this.npcs) { if (o.dead || o.role !== enemy) continue; const dd = Math.hypot(o.x - n.x, o.z - n.z); if (dd < T.sight) consider(o, dd); }
    return best;
  },

  // Gangs et police : même logique de combat. Cibles possibles : le joueur (gang toujours, police si provoquée), les zombies, le camp adverse.
  fightAI(n, T, d, dt, cols, H) {
    const P = this.player, police = T.role === 'police';
    const hostileP = !P.dead && (T.role === 'gang' || n.angerT > 0);
    if (!hostileP && n.state === 'chase') { n.state = 'idle'; n.alerted = false; }
    if (hostileP && n.state !== 'chase') {
      const sight = T.sight * (this.isNight() ? 0.75 : 1) * (P.sprinting ? 1.4 : P.moving ? 1 : 0.6) * (P.crouch ? 0.6 : 1);
      if (n.alerted || (d < sight && !blockedBetween(n.x, n.z, P.x, P.z, cols))) { n.state = 'chase'; n.alerted = false; n.lostT = 0; if (!T.dog && !police) this.alertGang(n.x, n.z, GANG.dogAlert); }
    }
    n.foeT = (n.foeT || 0) - dt;
    if (n.foeT <= 0) { n.foeT = 0.35 + this.rng() * 0.15; const f = this.pickFoe(n, T); if (f) n.npcFoe = f; else if (n.npcFoe && (n.npcFoe.dead || Math.hypot(n.npcFoe.x - n.x, n.npcFoe.z - n.z) > T.sight + 4)) n.npcFoe = null; }
    if (n.npcFoe && n.npcFoe.dead) n.npcFoe = null;
    let foe = hostileP && n.state === 'chase' ? P : null;
    if (n.npcFoe) { const fd = Math.hypot(n.npcFoe.x - n.x, n.npcFoe.z - n.z); if (!foe || fd < d * 0.8) foe = n.npcFoe; }
    if (!foe) { this.wanderNpc(n, T, dt, cols, H, police ? 2.5 : 5, police ? 0.5 : 0.45); return; }

    const isP = foe === P, fd = isP ? d : Math.hypot(foe.x - n.x, foe.z - n.z) || 0.001;
    const dx = foe.x - n.x, dz = foe.z - n.z, hd = Math.hypot(n.x - n.home.x, n.z - n.home.z);
    const los = !blockedBetween(n.x, n.z, foe.x, foe.z, cols, 1.0);
    if (isP) n.lostT = los ? 0 : n.lostT + dt;
    const leash = police && !isP ? 14 : GANG.leash;
    if (hd > leash || (isP && (d > GANG.leash + 8 || n.lostT > 8))) {         // retour au camp
      if (isP) n.state = 'idle'; n.target = null; n.npcFoe = null; const hx = n.home.x - n.x, hz = n.home.z - n.z, hl = Math.hypot(hx, hz) || 1;
      if (hl > 1) { this.stepNpc(n, T, hx / hl, hz / hl, T.speed, dt, cols, H); n.anim = T.gun ? 'walkgun' : 'run'; } return;
    }
    if (T.gun) {                                                           // tireur : garde ses distances et tire
      n.face = lerpAngle(n.face, Math.atan2(dx, dz), Math.min(1, 10 * dt));
      if (fd > T.range - 2 || !los) { this.stepNpc(n, T, dx / fd, dz / fd, T.speed * 1.3, dt, cols, H); n.anim = 'walkgun'; }
      else if (fd < 4) { this.stepNpc(n, T, -dx / fd, -dz / fd, T.speed, dt, cols, H); n.anim = 'walkgun'; }
      else n.anim = 'aim';
      n.shootT -= dt;
      if (los && fd < T.range + 2 && n.shootT <= 0) {
        n.shootT = T.cycle * (0.8 + this.rng() * 0.5);
        const acc = isP ? GANG.hit * (P.sprinting ? 0.55 : P.moving ? 0.8 : 1) * (P.crouch ? 0.7 : 1) * (this.driving ? 0.5 : 1) : 0.75;
        const hit = this.rng() < acc, spread = hit ? 0 : (this.rng() < 0.5 ? -1 : 1) * (0.8 + this.rng());
        const ey = isP ? 1.1 + (P.y || 0) : (foe.npc ? NPC_TYPES[foe.type].h : ZOMBIES[foe.type].h) * 0.62, pt = [foe.x - dz / fd * spread, ey, foe.z + dx / fd * spread];
        if (isP || Math.hypot(n.x - P.x, n.z - P.z) < 45) this.emit({ type: 'shot', w: 'pistol', from: [n.x + Math.sin(n.face) * 0.5, 1.35, n.z + Math.cos(n.face) * 0.5], to: pt, hit, first: true });
        if (hit) this.foeHurt(n, foe, isP && police ? T.dmg * 0.7 : T.dmg, [foe.x, ey, foe.z]);
        if (isP) { this.alertGang(n.x, n.z, 14); this.noise(n.x, n.z, 20); }
      }
      return;
    }
    // mêlée (pillard ou chien)
    if (fd < T.range && los) {
      n.anim = 'attack'; n.atkT += dt; n.face = lerpAngle(n.face, Math.atan2(dx, dz), Math.min(1, 12 * dt));
      if (!n.hitDone && n.atkT >= T.hitAt) {
        n.hitDone = true;
        if (fd < T.range + 0.5 && (!isP || (P.y || 0) < 0.5)) this.foeHurt(n, foe, T.dmg, [foe.x, 1.1, foe.z]);
      }
      if (n.atkT >= T.cycle) { n.atkT = 0; n.hitDone = false; }
      return;
    }
    n.atkT = 0; n.hitDone = false;
    this.stepNpc(n, T, dx / fd, dz / fd, T.speed, dt, cols, H); n.anim = 'run';
  },

  // un zombie qui n'a pas repéré le joueur attaque le PNJ armé le plus proche (gangs et police ; pas les marchands)
  zombieVsNpc(z, T, dt, cols, H) {
    z.npcT = (z.npcT || 0) - dt;
    if (z.npcT <= 0) {
      z.npcT = 0.5 + this.rng() * 0.3; z.npcFoe = null; let bd = 11;
      for (const n of this.npcs) { if (n.dead || n.role === 'merchant') continue; const dd = Math.hypot(n.x - z.x, n.z - z.z); if (dd < bd && !blockedBetween(z.x, z.z, n.x, n.z, cols, 1.0)) { bd = dd; z.npcFoe = n; } }
    }
    const f = z.npcFoe; if (!f || f.dead) { z.npcFoe = null; return false; }
    const dx = f.x - z.x, dz = f.z - z.z, d = Math.hypot(dx, dz) || 0.001;
    if (z.stagger > 0) { z.stagger -= dt; z.anim = 'hit'; return true; }
    if (d < T.range + 0.45) {
      z.anim = 'attack'; z.atkT += dt; z.face = lerpAngle(z.face, Math.atan2(dx, dz), Math.min(1, 12 * dt));
      if (!z.hitDone && z.atkT >= T.hitAt) { z.hitDone = true; this.hurtNpc(f, T.dmg, z, [f.x, 1.1, f.z]); }
      if (z.atkT >= T.cycle) { z.atkT = 0; z.hitDone = false; }
      return true;
    }
    z.atkT = 0; z.hitDone = false;
    const p = { x: clamp(z.x + dx / d * z.speed * dt, -H, H), z: clamp(z.z + dz / d * z.speed * dt, -H, H) };
    pushOut(p, T.radius, cols); z.x = p.x; z.z = p.z; z.face = lerpAngle(z.face, Math.atan2(dx, dz), Math.min(1, 10 * dt));
    z.anim = z.speed > 2.6 ? 'run' : 'walk';
    return true;
  },

  // ---------------------------------------------------------------- commerce
  npcById(id) { return this.npcs.find(n => n.id === id); },
  dealsOf(id) { const n = this.npcById(id); return n && n.kind ? DEALS[n.kind] : null; },
  dealState(deal) {
    const gets = Object.entries(deal.get);
    if (!this.canAfford(deal.give)) return { ok: false, why: 'Il vous manque des ressources' };
    for (const [id, k] of gets) {
      if (id === 'backpack' && this.hasBag()) return { ok: false, why: 'Vous avez déjà un sac' };
      if (!WEAPONS[id] && this.room(id) < k) return { ok: false, why: 'Plus de place dans le sac' };
    }
    return { ok: true, why: '' };
  },
  doDeal(id, k) {
    const set = this.dealsOf(id), deal = set && set.deals[k]; if (!deal) return false;
    const st = this.dealState(deal);
    if (!st.ok) { this.emit({ type: 'tip', text: st.why }); return false; }
    this.pay(deal.give);
    for (const [it, q] of Object.entries(deal.get)) this.giveItem(it, q);
    this.emit({ type: 'trade-done', id, k });
    return true;
  },
  itemLabel(id) { return WEAPONS[id] ? WEAPONS[id].name : (ITEMS[id] ? ITEMS[id].name : id); },
};
