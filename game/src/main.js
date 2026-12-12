// The Verdigris Spire — game flow: title → map → rooms (combat / rest / shop /
// event / treasure) → the Heart. Owns the run, the UI state, input, and the
// deterministic ?shot= states used for screenshots.

import { newRun, nodeById, relicValue } from './state.js';
import { startCombat, playCard, endPlayerTurn, usePotion, cardNeedsTarget, healPlayer } from './combat.js';
import { resolveCard, rollCardOffer, cardPrice, CARD_BY_ID } from './cards.js';
import { RELICS, POTIONS, EVENTS, ENEMIES } from './foes.js';
import { render } from './ui.js';
import { sfx } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
let run = newRun(params.get('seed') || undefined);
const ui = { selected: null, floaters: [], deckOpen: false, helpOpen: false, muted: false, restMode: null, shopRemoveMode: false };

function draw() { stage.innerHTML = render(run, ui); }

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// ---------- helpers ----------

function unownedRelic() {
  const pool = RELICS.filter((r) => !run.relics.some((owned) => owned.id === r.id));
  return pool.length ? run.rng.pick(pool) : null;
}
function gainRelic(relic) {
  if (!relic) return null;
  run.relics.push(relic);
  if (relic.hook === 'maxHp') { run.maxHp += relic.value; run.hp += relic.value; }
  return relic;
}
function gainPotion() {
  if (run.potions.length >= 3) return null;
  const potion = run.rng.pick(POTIONS);
  run.potions.push(potion.id);
  return potion;
}
function gainGold(amount) {
  run.gold += amount;
  run.stats.goldEarned += amount;
}

function showEvents(events) {
  const fresh = [];
  for (const e of events) {
    if (e.type === 'damage' && e.amount > 0) fresh.push({ target: e.target, text: `-${e.amount}`, cls: e.blight ? 'blight' : 'dmg' });
    else if (e.type === 'damage' && e.blocked) fresh.push({ target: e.target, text: 'Blocked', cls: 'blocked' });
    else if (e.type === 'kill') { fresh.push({ target: e.target, text: '✦ felled', cls: 'kill' }); sfx.death(); }
    else if (e.type === 'status') fresh.push({ target: e.target, text: e.text, cls: 'status' });
    else if (e.type === 'enemyBlock') fresh.push({ target: e.target, text: `⛨ ${e.amount}`, cls: 'blocked' });
    else if (e.type === 'playerDamage') { fresh.push({ target: 'player', text: `-${e.amount}`, cls: 'hurt' }); sfx.hurt(); }
    else if (e.type === 'playerBlocked') fresh.push({ target: 'player', text: `⛨ ${e.amount}`, cls: 'blocked' });
    else if (e.type === 'block') { fresh.push({ target: 'player', text: `⛨ +${e.amount}`, cls: 'blocked' }); sfx.block(); }
    else if (e.type === 'heal') { fresh.push({ target: 'player', text: `+${e.amount} HP`, cls: 'heal' }); sfx.heal(); }
    else if (e.type === 'gold') { fresh.push({ target: 'player', text: `+${e.amount} gold`, cls: 'gold' }); sfx.gold(); }
    else if (e.type === 'playerStatus') fresh.push({ target: 'player', text: e.text, cls: 'status' });
  }
  fresh.forEach((f, i) => { f.x = 38 + ((i * 23) % 30); });
  ui.floaters = fresh;
  if (fresh.length) setTimeout(() => { ui.floaters = []; if (run.screen === 'combat') draw(); }, 1150);
}

// ---------- room flow ----------

function enterNode(id) {
  const node = nodeById(run, id);
  if (!node) return;
  run.atNode = id;
  run.floor = node.floor;
  run.visited.push(id);
  ui.selected = null; ui.restMode = null; ui.shopRemoveMode = false;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    run.screen = 'combat';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    run.shop = makeShop();
    run.screen = 'shop';
  } else if (node.type === 'event') {
    run.event = { def: run.rng.pick(EVENTS), result: null };
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    const relic = gainRelic(unownedRelic());
    const gold = run.rng.int(35, 70);
    gainGold(gold);
    run.reward = { relic, gold };
    run.screen = 'treasure';
    sfx.gold();
  }
  draw();
}

function makeShop() {
  const cards = rollCardOffer(run.rng, 3, 4).map((id) => ({
    id, price: Math.round(cardPrice(CARD_BY_ID[id]) * run.rng.int(90, 115) / 100), sold: false,
  }));
  const relicDef = unownedRelic();
  const potionDef = run.rng.pick(POTIONS);
  return {
    cards,
    relic: relicDef ? { def: relicDef, price: 160, sold: false } : null,
    potion: { def: potionDef, price: 45, sold: false },
    removePrice: 75,
  };
}

function afterCombat() {
  const c = run.combat;
  if (!c.won) {
    run.over = true; run.won = false; run.screen = 'end';
    sfx.defeat();
    draw();
    return;
  }
  run.stats.combats += 1;
  if (c.kind === 'elite') run.stats.elites += 1;
  const heal = relicValue(run, 'healAfter');
  if (heal) healPlayer(run, heal);
  if (c.kind === 'boss') {
    run.over = true; run.won = true; run.screen = 'end';
    sfx.victory();
    draw();
    return;
  }
  const baseGold = c.kind === 'elite' ? run.rng.int(55, 80) : run.rng.int(18, 38);
  const gold = Math.round(baseGold * (1 + relicValue(run, 'goldBonus')));
  gainGold(gold);
  const relic = c.kind === 'elite' ? gainRelic(unownedRelic()) : null;
  const potion = run.rng.chance(0.35) ? gainPotion() : null;
  const offerCount = relicValue(run, 'rewardCards', 3);
  run.reward = {
    gold, relic, potion, elite: c.kind === 'elite',
    cards: rollCardOffer(run.rng, offerCount, c.kind === 'elite' ? 10 : run.floor),
    flavor: c.kind === 'elite'
      ? 'The named horror folds into the floodwater, and something it guarded is yours.'
      : 'The stair is quiet again, except for the dripping. Choose how your deck grows.',
  };
  run.screen = 'reward';
  sfx.victory();
  draw();
}

function toMap() {
  run.screen = 'map';
  ui.selected = null; ui.restMode = null; ui.shopRemoveMode = false;
  draw();
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.gold) { gainGold(fx.gold); notes.push(`+${fx.gold} Gold`); }
  if (fx.heal) { healPlayer(run, fx.heal); notes.push(`healed ${fx.heal} HP`); }
  if (fx.hp) { run.hp = Math.max(1, run.hp + fx.hp); notes.push(`${fx.hp} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.upgradeRandom) {
    const candidates = run.deck.filter((c) => !c.up);
    if (candidates.length) {
      const card = run.rng.pick(candidates);
      card.up = true;
      notes.push(`${resolveCard(card).name} forged`);
    }
  }
  if (fx.relic) { const r = gainRelic(unownedRelic()); if (r) notes.push(`relic: ${r.name}`); }
  if (fx.relicOrGold) {
    const sun = RELICS.find((r) => r.id === 'sun-catcher');
    if (!run.relics.some((r) => r.id === sun.id)) { gainRelic(sun); notes.push(`relic: ${sun.name}`); }
    else { gainGold(fx.relicOrGold); notes.push(`+${fx.relicOrGold} Gold`); }
  }
  if (fx.potion) { const p = gainPotion(); notes.push(p ? `potion: ${p.name}` : 'potion belt full'); }
  if (fx.removeRandom && run.deck.length > 5) {
    const [removed] = run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
    notes.push(`${resolveCard(removed).name} pruned away`);
  }
  return notes.length ? `You gain: ${notes.join(' · ')}.` : 'The spire keeps its counsel.';
}

// ---------- actions ----------

const actions = {
  begin() { sfx.click(); run.screen = 'map'; draw(); },
  again() { run = newRun(); ui.selected = null; run.screen = 'map'; draw(); },
  'retry-seed'() { const seed = run.seed; run = newRun(seed); ui.selected = null; run.screen = 'map'; draw(); },
  help() { ui.helpOpen = true; draw(); },
  deck() { ui.deckOpen = true; draw(); },
  'close-overlay'() { ui.deckOpen = false; ui.helpOpen = false; draw(); },
  mute() { ui.muted = sfx.toggleMute(); draw(); },
  enter(el) { sfx.click(); enterNode(el.dataset.id); },
  leave() { sfx.click(); toMap(); },
  card(el) {
    const i = Number(el.dataset.i);
    const card = resolveCard(run.combat.hand[i]);
    if (card.cost > run.combat.energy) return;
    const foes = run.combat.enemies.filter((e) => e.hp > 0);
    if (cardNeedsTarget(card) && foes.length > 1) {
      ui.selected = ui.selected === i ? null : i;
      sfx.click(); draw();
    } else {
      const target = run.combat.enemies.findIndex((e) => e.hp > 0);
      playAt(i, target);
    }
  },
  target(el) {
    if (ui.selected == null) return;
    playAt(ui.selected, Number(el.dataset.i));
  },
  'end-turn'() {
    ui.selected = null;
    const events = endPlayerTurn(run);
    showEvents(events);
    if (events.some((e) => e.type === 'damage' && e.amount > 0)) sfx.hit();
    draw();
    if (run.combat.over) setTimeout(afterCombat, 900);
  },
  potion(el) {
    if (run.screen !== 'combat' || run.combat.over) return;
    const [id] = run.potions.splice(Number(el.dataset.i), 1);
    const def = POTIONS.find((p) => p.id === id);
    showEvents(usePotion(run, def));
    sfx.heal();
    draw();
    if (run.combat.over) setTimeout(afterCombat, 900);
  },
  'reward-card'(el) {
    const id = run.reward.cards[Number(el.dataset.i)];
    run.deck.push({ id, up: false, uid: Math.random().toString(36).slice(2, 9) });
    sfx.card();
    toMap();
  },
  'reward-skip'() { toMap(); },
  'rest-heal'() {
    healPlayer(run, Math.floor(run.maxHp * 0.3));
    sfx.heal();
    toMap();
  },
  'rest-forge'() { ui.restMode = 'upgrade'; draw(); },
  'rest-back'() { ui.restMode = null; draw(); },
  'rest-upgrade'(el) {
    run.deck[Number(el.dataset.i)].up = true;
    const bonus = relicValue(run, 'restBonus');
    if (bonus) healPlayer(run, bonus);
    sfx.gold();
    toMap();
  },
  'shop-card'(el) {
    const item = run.shop.cards[Number(el.dataset.i)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    run.deck.push({ id: item.id, up: false, uid: Math.random().toString(36).slice(2, 9) });
    sfx.gold(); draw();
  },
  'shop-relic'() {
    const item = run.shop.relic;
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    gainRelic(item.def);
    sfx.gold(); draw();
  },
  'shop-potion'() {
    const item = run.shop.potion;
    if (!item || item.sold || run.gold < item.price || run.potions.length >= 3) return;
    run.gold -= item.price; item.sold = true;
    run.potions.push(item.def.id);
    sfx.gold(); draw();
  },
  'shop-remove'() { ui.shopRemoveMode = true; draw(); },
  'shop-remove-card'(el) {
    if (run.gold < run.shop.removePrice) return;
    run.gold -= run.shop.removePrice;
    run.shop.removePrice += 25;
    run.deck.splice(Number(el.dataset.i), 1);
    ui.shopRemoveMode = false;
    sfx.card(); draw();
  },
  'event-choice'(el) {
    const choice = run.event.def.choices[Number(el.dataset.i)];
    run.event.result = applyEventFx(choice.fx);
    sfx.click(); draw();
  },
};

function playAt(handIndex, targetIndex) {
  ui.selected = null;
  const events = playCard(run, handIndex, targetIndex);
  showEvents(events);
  sfx.card();
  if (events.some((e) => e.type === 'damage' && e.amount > 0)) sfx.hit();
  draw();
  if (run.combat.over) setTimeout(afterCombat, 900);
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.act];
  if (action) action(el, event);
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (ui.deckOpen || ui.helpOpen) actions['close-overlay']();
    else if (ui.selected != null) { ui.selected = null; draw(); }
    return;
  }
  if (key === 'm') return actions.mute();
  if (key === 'd') { ui.deckOpen = !ui.deckOpen; draw(); return; }
  if (key === 'h') { ui.helpOpen = !ui.helpOpen; draw(); return; }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) return actions.begin();
  if (run.screen === 'combat' && !run.combat.over) {
    if (key === 'e' || key === 'enter') return actions['end-turn']();
    const n = Number(key);
    if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) {
      actions.card({ dataset: { i: String(n - 1) } });
    }
  }
  if (run.screen === 'map') {
    const n = Number(key);
    const nodes = [...stage.querySelectorAll('.map-node.reachable')];
    if (n >= 1 && nodes[n - 1]) enterNode(nodes[n - 1].dataset.id);
  }
});

// ---------- deterministic screenshot states (?shot=start|combat|map|reward) ----------

function setupShot(kind) {
  run = newRun(params.get('seed') || 'verdigris-1');
  if (kind === 'start') { run.screen = 'title'; return; }
  // A believable mid-run Thornwright for the other three shots.
  run.floor = 5;
  run.hp = 54; run.maxHp = 80; run.gold = 187;
  run.deck.push(
    { id: 'verdigris-lance', up: true, uid: 's1' }, { id: 'mothwing-dart', up: false, uid: 's2' },
    { id: 'thornmail', up: false, uid: 's3' }, { id: 'night-pollinator', up: false, uid: 's4' },
    { id: 'glasshouse-wall', up: false, uid: 's5' }, { id: 'cracked-bell', up: true, uid: 's6' },
  );
  gainRelic(RELICS.find((r) => r.id === 'ember-lantern'));
  gainRelic(RELICS.find((r) => r.id === 'thorn-circlet'));
  gainRelic(RELICS.find((r) => r.id === 'flood-bell'));
  run.potions = ['ember-draught', 'storm-phial'];
  run.visited = run.map.slice(0, 4).map((row) => row[0].id);
  run.atNode = run.map[3][0].id;
  if (kind === 'map') { run.screen = 'map'; return; }
  if (kind === 'combat' || kind === 'boss') {
    run.floor = kind === 'boss' ? 12 : 5;
    startCombat(run, kind === 'boss' ? 'boss' : 'combat');
    const c = run.combat;
    // Stage a rich mid-fight: statuses on both sides, Block up, a fat hand.
    c.turn = 3;
    c.playerBlock = 9;
    c.playerStatus.might = 1; c.playerStatus.thorns = 2;
    c.powers.regenBlock = 3;
    c.hand = [
      { id: 'verdigris-lance', up: true, uid: 'h1' }, { id: 'mothwing-dart', up: false, uid: 'h2' },
      { id: 'glasshouse-wall', up: false, uid: 'h3' }, { id: 'night-pollinator', up: false, uid: 'h4' },
      { id: 'thorn-jab', up: false, uid: 'h5' }, { id: 'kindling', up: false, uid: 'h6' },
    ];
    c.drawPile = run.deck.slice(0, 7).map((x) => ({ ...x }));
    c.discard = run.deck.slice(7, 11).map((x) => ({ ...x }));
    c.energy = 3;
    if (kind === 'combat') {
      const mk = (key, hpFrac, intentIdx) => {
        const def = ENEMIES[key];
        const maxHp = def.hp[1];
        return { uid: key + '-shot', key, name: def.name, kind: def.kind, blurb: def.blurb,
          hp: Math.floor(maxHp * hpFrac), maxHp, block: 0,
          status: { vuln: 0, weak: 0, blight: 0, might: 0, thorns: 0 },
          intent: def.moves[intentIdx], moveIndex: 0, elite: false, boss: false };
      };
      c.enemies = [mk('rustmoth', 0.7, 1), mk('brinehusk', 0.62, 0), mk('cinderwisp', 0.85, 2)];
      c.enemies[0].status.blight = 4;
      c.enemies[1].status.vuln = 2;
      c.enemies[2].status.might = 2; c.enemies[2].status.weak = 1; c.enemies[2].block = 5;
    } else {
      c.enemies.forEach((enemy) => { enemy.hp = Math.floor(enemy.maxHp * 0.78); enemy.status.vuln = 1; enemy.status.blight = 3; });
    }
    c.log = ['Wren plays Verdigris Lance+.', 'Blight eats at the foe.', 'Turn 3 — the water is rising.'];
    run.screen = 'combat';
    return;
  }
  if (kind === 'reward') {
    run.reward = {
      gold: 64, elite: true,
      relic: RELICS.find((r) => r.id === 'sun-catcher'),
      potion: POTIONS.find((p) => p.id === 'blight-ink'),
      cards: ['spore-cataclysm', 'cathedral-of-glass', 'wren-requiem'],
      flavor: 'The named horror folds into the floodwater, and something it guarded is yours.',
    };
    run.screen = 'reward';
  }
}

const shot = params.get('shot');
if (shot) setupShot(shot);
draw();
