// Tests des PNJ (gangs, police, marchands) : node tests/npc.mjs
import { buildLayout } from '../3d/js/layout.js';
import { Sim } from '../3d/js/sim.js';
import assert from 'node:assert/strict';
const L = buildLayout(1337);
let s0 = 7; const rng = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
const sim = new Sim(L, rng);
const ok = (n) => console.log('  ok', n);
assert(L.npcs.length >= 25); ok('PNJ placés : ' + L.npcs.length);
for (const r of ['gang', 'police', 'merchant']) assert(L.camps.some(c => c.role === r), r); ok('camps, postes, marchands');
const m = sim.npcs.find(n => n.role === 'merchant');
sim.player.x = m.x + Math.sin(m.face) * 2.6; sim.player.z = m.z + Math.cos(m.face) * 2.6; sim.update(0.05, { mx: 0, my: 0 });
assert.equal(sim.prompt && sim.prompt.label, 'Commercer'); ok('invite « Commercer »');
sim.inv.wood = 12; assert(sim.doDeal(m.id, 0)); assert.equal(sim.inv.wood, 6); assert.equal(sim.inv.food, 1); ok('troc : 6 bois → 1 conserve');
assert(!sim.doDeal(m.id, 4)); ok('troc refusé sans ressources');
const g = sim.npcs.find(n => n.type === 'gang_gun'); sim.player.x = g.x + 9; sim.player.z = g.z; sim.player.hp = 100;
let shots = 0; for (let i = 0; i < 200; i++) { sim.update(0.05, { mx: 0, my: 0 }); shots += sim.drain().filter(e => e.type === 'shot').length; }
assert(shots > 0); ok('un tireur de gang ouvre le feu');
sim.player.dead = false; sim.over = false; sim.player.hp = 100;
const mel = sim.npcs.find(n => n.type === 'gang_melee'); const pk = sim.pickups.length;
sim.damageZombie(mel, 999, true, [mel.x, 1, mel.z]); assert(mel.dead && mel.col.off && sim.pickups.length > pk); ok('un pillard tué lâche du butin');
const sim2 = new Sim(L, rng); assert(sim2.restore(sim.serialize())); assert(sim2.npcs.find(n => n.id === mel.id).dead); ok('sauvegarde des PNJ');
const po = sim.npcs.find(n => n.type === 'police'); const z = sim.spawnZombie('basic', {}); z.x = po.x + 6; z.z = po.z; z.state = 'idle'; sim.player.x = po.x + 10; sim.player.z = po.z + 5;
for (let i = 0; i < 160; i++) sim.update(0.05, { mx: 0, my: 0 }); assert(z.dead); ok('la police abat les zombies proches');

// ---- nouveautés : PNJ attaquables, gangs contre police / zombies, carburant
{
  const S = new Sim(L, rng); S.player.hp = 100;
  const step = (n, d = 0.05) => { for (let i = 0; i < n; i++) { S.update(d, { mx: 0, my: 0 }); S.drain(); } };
  const mer = S.npcs.find(n => n.role === 'merchant'), pol = S.npcs.find(n => n.role === 'police');
  // marchand attaqué : il s'enfuit, plus de troc, la police voisine devient hostile
  pol.x = mer.x + 6; pol.z = mer.z; S.syncNpcCol(pol); S.player.x = mer.x - 2; S.player.z = mer.z;
  const hp0 = mer.hp; S.damageZombie(mer, 10, false, [mer.x, 1, mer.z]);
  assert(mer.hp < hp0 && mer.fleeT > 0 && pol.angerT > 0); ok('un marchand attaqué fuit et la police devient hostile');
  const d0 = Math.hypot(S.player.x - mer.x, S.player.z - mer.z); step(20); assert(Math.hypot(S.player.x - mer.x, S.player.z - mer.z) > d0 + 1); ok('le marchand s’éloigne');
  // police provoquée : elle tire sur le joueur
  S.player.x = pol.x - 8; S.player.z = pol.z; S.player.hp = 100; let shots = 0, hurt = 0;
  for (let i = 0; i < 300; i++) { S.update(0.05, { mx: 0, my: 0 }); const ev = S.drain(); shots += ev.filter(e => e.type === 'shot').length; hurt += ev.filter(e => e.type === 'hurt').length; }
  assert(shots > 0); ok('la police provoquée ouvre le feu (' + shots + ' tirs, ' + hurt + ' touches)');
  // meurtre d'un marchand : butin + police hostile ; réapparition plus tard
  const mer2 = S.npcs.filter(n => n.role === 'merchant')[1], pk0 = S.pickups.length; S.damageZombie(mer2, 9999, false, [mer2.x, 1, mer2.z]);
  assert(mer2.dead && S.pickups.length > pk0); ok('marchand tué : marchandise lâchée');
  assert(!S.targets().includes(mer2)); ok('un PNJ mort n’est plus une cible');
  // visée assistée : ne vise pas un marchand pacifique
  const mer3 = S.npcs.find(n => n.role === 'merchant' && !n.dead && n.angerT === 0 && n.fleeT === 0);
  assert(mer3 && !S.foeOfPlayer(mer3)); ok('marchand pacifique non ciblé par l’aide à la visée');
}
{
  const S = new Sim(L, rng); S.player.hp = 100;
  const pol = S.npcs.find(n => n.type === 'police'), g = S.npcs.find(n => n.type === 'gang_gun');
  // gang contre police, joueur à distance (>45 m)
  g.home = { x: pol.x + 9, z: pol.z }; g.x = g.home.x; g.z = g.home.z; S.syncNpcCol(g);
  S.player.x = pol.x + 60; S.player.z = pol.z;
  const hpP = pol.hp, hpG = g.hp; for (let i = 0; i < 400; i++) { S.update(0.05, { mx: 0, my: 0 }); S.drain(); S.player.hp = 100; }
  assert(pol.hp < hpP || g.hp < hpG || pol.dead || g.dead); ok('gang et police se battent (police ' + Math.round(pol.hp) + ' PV, gang ' + Math.round(g.hp) + ' PV)');
}
{
  const S = new Sim(L, rng); S.player.hp = 100;
  const g = S.npcs.find(n => n.type === 'gang_melee'); const z = S.spawnZombie('basic', {});
  z.x = g.x + 2; z.z = g.z; z.state = 'idle'; z.alerted = false; S.player.x = g.x + 60; S.player.z = g.z;
  for (let i = 0; i < 200; i++) { S.update(0.05, { mx: 0, my: 0 }); S.drain(); S.player.hp = 100; }
  assert(z.dead || g.hp < g.maxHp); ok('un gang et un zombie s’affrontent');
}
{
  const S = new Sim(L, rng); S.player.hp = 100;
  const V = S.vehicles[0]; S.player.x = V.x; S.player.z = V.z + 3; S.enterVehicle(V);
  const f0 = V.fuel; assert(f0 > 0 && f0 <= V.type.tank);
  for (let i = 0; i < 400; i++) { S.update(0.05, { mx: 0, my: 1 }); S.drain(); }
  assert(V.fuel < f0); ok('le carburant diminue en roulant (' + Math.round(f0) + ' → ' + Math.round(V.fuel) + ')');
  V.fuel = 0.01; for (let i = 0; i < 100; i++) { S.update(0.05, { mx: 0, my: 1 }); S.drain(); }
  assert(V.fuel === 0 && Math.abs(V.v) < 1.5); ok('panne sèche : le véhicule s’arrête');
  S.inv.fuel = 1; S.useItem('fuel'); assert(V.fuel >= V.type.tank * 0.49 && S.inv.fuel === 0); ok('le jerrican remplit à moitié le réservoir');
  const S2 = new Sim(L, rng); assert(S2.restore(S.serialize())); assert(Math.abs(S2.vehicles[0].fuel - V.fuel) < 1); ok('carburant sauvegardé');
  assert(L.lootSpots.length > 100); const cnt = {}; for (const sp of L.lootSpots) cnt[sp.kind] = (cnt[sp.kind] || 0) + 1; console.log('  butin :', JSON.stringify(cnt));
}
console.log('\nPNJ OK');
