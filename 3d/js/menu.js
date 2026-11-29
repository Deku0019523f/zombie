// Menu principal, pause, options, aide, records, crédits : branchement du DOM (voir index.html) sur settings.js.
import { settings, set, stats, QUALITY, DIFFICULTY, fmtTime } from './settings.js';

const $ = (id) => document.getElementById(id);
const hide = (id) => $(id).classList.add('hidden');
const show = (id) => $(id).classList.remove('hidden');
const SUBS = ['screenNew', 'screenOptions', 'screenHelp', 'screenStats', 'screenCredits'];

export function hideSubs() { SUBS.forEach(hide); }

// onChange(key) : le jeu applique le réglage (volume, qualité…) ; getSaveInfo() : résumé de la sauvegarde pour « Continuer »
export function initMenu({ onChange, getSaveInfo }) {
  let origin = 'screenMenu';
  const go = (id) => {
    const vis = ['screenMenu', 'screenPause'].find(s => !$(s).classList.contains('hidden'));
    if (vis) origin = vis;
    hide('screenMenu'); hide('screenPause'); hideSubs(); refresh(id); show(id);
  };
  const back = () => { hideSubs(); show(origin); };
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => go(b.dataset.open)));
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', back));
  $('btnNew').addEventListener('click', () => go('screenNew'));
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && SUBS.some(s => !$(s).classList.contains('hidden'))) back(); });

  // --- segments (qualité, difficulté) ---
  const seg = (host, table, key, after) => {
    const el = $(host); el.innerHTML = '';
    for (const [id, v] of Object.entries(table)) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = v.name; b.dataset.v = id;
      b.addEventListener('click', () => { set(key, id); onChange(key); paint(); if (after) after(); });
      el.appendChild(b);
    }
  };
  // --- cartes de difficulté (écran « Nouvelle partie ») ---
  const cards = $('diffCards'); cards.innerHTML = '';
  for (const [id, d] of Object.entries(DIFFICULTY)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'card'; b.dataset.v = id;
    b.innerHTML = `<b>${d.name}</b><span>${id === 'easy' ? '●○○' : id === 'normal' ? '●●○' : '●●●'}</span>`;
    b.addEventListener('click', () => { set('difficulty', id); paint(); });
    cards.appendChild(b);
  }
  seg('optQ', QUALITY, 'quality'); seg('optD', DIFFICULTY, 'difficulty');
  $('optVol').addEventListener('input', (e) => { set('volume', e.target.value / 100); onChange('volume'); paint(); });
  $('optSens').addEventListener('input', (e) => { set('sens', e.target.value / 100); onChange('sens'); paint(); });
  $('optFps').addEventListener('click', () => { set('fps', !settings.fps); onChange('fps'); paint(); });

  // --- onglets d'aide ---
  $('helpTabs').addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (!t) return;
    $('helpTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t));
    $('helpBody').querySelectorAll('[data-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.pane !== t.dataset.tab));
  });

  function paint() {
    $('optVol').value = Math.round(settings.volume * 100); $('outVol').textContent = Math.round(settings.volume * 100) + ' %';
    $('optSens').value = Math.round(settings.sens * 100); $('outSens').textContent = '× ' + settings.sens.toFixed(1);
    $('optFps').setAttribute('aria-pressed', String(!!settings.fps)); $('optFps').textContent = settings.fps ? 'OUI' : 'NON';
    for (const host of ['optQ', 'optD']) $(host).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === (host === 'optQ' ? settings.quality : settings.difficulty)));
    cards.querySelectorAll('.card').forEach(b => b.classList.toggle('on', b.dataset.v === settings.difficulty));
    $('diffDesc').textContent = (DIFFICULTY[settings.difficulty] || DIFFICULTY.normal).desc;
  }
  function refresh(id) {
    paint();
    if (id === 'screenStats') {
      const rows = [['Meilleure survie', stats.bestDays + (stats.bestDays > 1 ? ' jours' : ' jour')], ['Record de zombies', stats.bestKills], ['Parties jouées', stats.games], ['Zombies abattus (total)', stats.kills], ['Jours survécus (total)', stats.days], ['Temps de jeu', fmtTime(stats.playSec)]];
      $('statGrid').innerHTML = rows.map(([k, v]) => `<div class="stat"><span>${k}</span><b>${v}</b></div>`).join('');
    }
  }
  paint();
  return {
    refreshMenu() { const info = getSaveInfo(); $('saveInfo').textContent = info || ''; },
    paint,
  };
}
