// Rendering: every screen of The Verdigris Spire as HTML over generated SVG art.
// The stage is a fixed 1280×800 diorama, scaled to fit the window by main.js.

import { resolveCard, CARD_TYPES } from './cards.js';
import { POTIONS } from './foes.js';
import { backdrop, cardArt, enemyArt, heroArt, icon } from './art.js';
import { intentPreview, living } from './combat.js';
import { reachableNodes, FLOORS } from './state.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

const NODE_META = {
  combat: { label: 'Combat', hint: 'Foes bar the stair. Win gold and a card.' },
  elite: { label: 'Elite', hint: 'A named horror. Win a relic.' },
  rest: { label: 'Rest Site', hint: 'Heal, or forge a card stronger.' },
  shop: { label: 'Shop', hint: 'Spend gold on cards, relics, potions.' },
  event: { label: 'Unknown', hint: 'Something stirs in the green dark.' },
  treasure: { label: 'Treasure', hint: 'A cache left by a previous Thornwright.' },
  boss: { label: 'The Verdigris Heart', hint: 'End the run — one way or another.' },
};

export function render(run, ui) {
  const mood = run.screen === 'combat' && run.combat?.kind === 'boss' ? 'boss'
    : run.screen === 'map' ? 'map' : 'spire';
  let body = '';
  switch (run.screen) {
    case 'title': body = titleScreen(run); break;
    case 'map': body = mapScreen(run, ui); break;
    case 'combat': body = combatScreen(run, ui); break;
    case 'reward': body = rewardScreen(run, ui); break;
    case 'rest': body = restScreen(run, ui); break;
    case 'shop': body = shopScreen(run, ui); break;
    case 'event': body = eventScreen(run); break;
    case 'treasure': body = treasureScreen(run); break;
    case 'end': body = endScreen(run); break;
    default: body = titleScreen(run);
  }
  return `${backdrop(mood)}<div class="screen screen-${run.screen}">${body}</div>
    ${ui.deckOpen ? deckOverlay(run) : ''}${ui.helpOpen ? helpOverlay() : ''}`;
}

// ---------- shared pieces ----------

function topBar(run, ui) {
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((r) =>
    `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon, 21)}</span>`).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    const usable = run.screen === 'combat' && run.combat && !run.combat.over;
    return `<button class="potion-chip ${usable ? 'usable' : ''}" data-act="potion" data-i="${i}"
      title="${esc(p.name)} — ${esc(p.text)}${usable ? ' (click to drink)' : ''}">${icon(p.icon, 21)}</button>`;
  }).join('');
  return `<header class="topbar">
    <div class="tb-hero"><span class="tb-name">Wren, Thornwright</span>
      <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div>
      <span>${icon('heart', 15)} ${run.hp} / ${run.maxHp}</span></div>
    </div>
    <div class="tb-stat gold">${icon('coin', 19)} ${run.gold}</div>
    <div class="tb-stat">${run.floor ? `Floor ${run.floor} / ${FLOORS}` : 'The Sunken Spire'}</div>
    <div class="tb-relics">${relics || '<span class="tb-none">no relics yet</span>'}</div>
    <div class="tb-potions">${potions}</div>
    <button class="tb-btn" data-act="deck" title="View your deck (D)">${icon('deck', 18)} Deck ${run.deck.length}</button>
    <button class="tb-btn" data-act="help" title="How to play (H)">?</button>
    <button class="tb-btn" data-act="mute" title="Sound on/off (M)">${ui.muted ? '✕♪' : '♪'}</button>
  </header>`;
}

export function cardHTML(instance, opts = {}) {
  const card = resolveCard(instance);
  const cls = ['card', `type-${card.type}`, `rarity-${card.rarity}`,
    opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '',
    opts.playable ? 'playable' : '', opts.small ? 'small' : '', opts.big ? 'big' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const act = opts.act ? ` data-act="${opts.act}" data-i="${opts.index ?? 0}"` : '';
  const tag = opts.act ? 'button' : 'div';
  return `<${tag} class="${cls}"${style}${act} title="${esc(card.name)} — ${esc(card.text)}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-art">${cardArt(card)}</span>
    <span class="card-type">${CARD_TYPES[card.type]} · ${card.rarity}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${opts.price != null ? `<span class="card-price">${icon('coin', 15)} ${opts.price}</span>` : ''}
    ${opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : ''}
  </${tag}>`;
}

function statusChips(status) {
  const chips = [];
  if (status.vuln) chips.push(`<span class="chip vuln" title="Vulnerable: takes 50% more attack damage">${icon('vuln', 14)} ${status.vuln}</span>`);
  if (status.weak) chips.push(`<span class="chip weak" title="Weak: deals 25% less attack damage">${icon('weak', 14)} ${status.weak}</span>`);
  if (status.blight) chips.push(`<span class="chip blight" title="Blight: loses this much HP each turn, then fades by 1">${icon('blight', 14)} ${status.blight}</span>`);
  if (status.might) chips.push(`<span class="chip might" title="Might: +damage on attacks">${icon('might', 14)} ${status.might}</span>`);
  if (status.thorns) chips.push(`<span class="chip thorns" title="Thorns: attackers take this much damage">${icon('thorns', 14)} ${status.thorns}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function floatersFor(ui, target) {
  return ui.floaters.filter((f) => f.target === target)
    .map((f) => `<span class="floater ${f.cls}" style="left:${f.x}%">${esc(f.text)}</span>`).join('');
}

// ---------- title ----------

function titleScreen(run) {
  const preview = ['thorn-jab', 'seedburst', 'glass-guard', 'verdigris-lance', 'spore-cataclysm']
    .map((id, i) => cardHTML({ id, up: i === 3 }, { style: `transform:rotate(${(i - 2) * 6}deg) translateY(${Math.abs(i - 2) * 12}px)` }))
    .join('');
  return `<div class="title-wrap">
    <div class="title-left">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1 class="game-title">The Verdigris<br>Spire</h1>
      <p class="title-blurb">The greenhouse tower drowned a century ago, but its heart still beats
      at the top. You are <b>Wren, the Thornwright</b> — climb twelve flooded floors with a deck of
      thorns, glass and spores. Draft a card after every fight, court elites for relics, rest,
      haggle, and prune the Verdigris Heart before it prunes you.</p>
      <div class="title-features">
        <span>${icon('combat', 17)} Branching map · elites, shops, events</span>
        <span>${icon('sword', 17)} Honest enemy intents · Block, Blight, Might</span>
        <span>${icon('deck', 17)} 38 cards · relics · potions · upgrades</span>
      </div>
      <div class="title-actions">
        <button class="btn primary big-btn" data-act="begin">Begin the Climb ⏎</button>
        <button class="btn" data-act="help">How to Play</button>
      </div>
      <div class="title-seed">Seed <code>${esc(run.seed)}</code> · seeded &amp; reproducible · keys <b>1–9</b> cards · <b>E</b> end turn · <b>D</b> deck</div>
    </div>
    <div class="title-right">
      <div class="title-hero">${heroArt()}</div>
      <div class="title-cards">${preview}</div>
    </div>
  </div>`;
}

// ---------- map ----------

function mapScreen(run, ui) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const W = 860; const H = 664;
  const pos = (node) => {
    const row = run.map[node.floor - 1];
    const jitter = ((node.floor * 37 + node.col * 53) % 41) - 20;
    const x = ((node.col + 0.5) / row.length) * W + (row.length > 1 ? jitter : 0);
    const y = H - ((node.floor - 0.5) / FLOORS) * H;
    return { x, y };
  };
  let edges = '';
  for (const row of run.map) for (const node of row) {
    const p = pos(node);
    for (const nextId of node.next) {
      const target = run.map.flat().find((n) => n.id === nextId);
      const q = pos(target);
      const hot = run.atNode === node.id && reachable.has(nextId);
      const walked = run.visited.includes(node.id) && run.visited.includes(nextId);
      edges += `<path d="M${p.x} ${p.y} C ${p.x} ${p.y - 34}, ${q.x} ${q.y + 34}, ${q.x} ${q.y}"
        class="edge ${hot ? 'hot' : ''} ${walked ? 'walked' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const row of run.map) for (const node of row) {
    const p = pos(node);
    const state = run.atNode === node.id ? 'here'
      : reachable.has(node.id) ? 'reachable'
      : run.visited.includes(node.id) ? 'visited' : 'locked';
    const meta = NODE_META[node.type];
    nodes += `<button class="map-node type-${node.type} ${state}" style="left:${p.x}px;top:${p.y}px"
      ${state === 'reachable' ? `data-act="enter" data-id="${node.id}"` : 'disabled'}
      title="Floor ${node.floor} — ${meta.label}: ${meta.hint}">
      ${icon(node.type, node.type === 'boss' ? 34 : 24)}
      <span class="map-node-label">${node.type === 'boss' ? 'THE HEART' : meta.label}</span>
    </button>`;
  }
  const legend = Object.entries(NODE_META).map(([type, meta]) =>
    `<div class="legend-row"><span class="legend-ic type-${type}">${icon(type, 18)}</span>
     <b>${meta.label}</b><span>${meta.hint}</span></div>`).join('');
  const deckCounts = {};
  for (const c of run.deck) { const r = resolveCard(c); deckCounts[r.type] = (deckCounts[r.type] || 0) + 1; }
  return `${topBar(run, ui)}
  <div class="map-wrap">
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 ${W} ${H}">${edges}</svg>
      ${nodes}
      <div class="map-caption">${run.atNode ? 'Choose your next room — the Heart waits at the top.'
        : 'Twelve floors up, the Heart is beating. Choose your first room.'}</div>
    </div>
    <aside class="map-side panel">
      <h2>The Climb</h2>
      <div class="side-stats">
        <div><span>Health</span><b>${run.hp} / ${run.maxHp}</b></div>
        <div><span>Gold</span><b>${run.gold}</b></div>
        <div><span>Deck</span><b>${run.deck.length} cards</b></div>
        <div><span>Relics</span><b>${run.relics.length}</b></div>
        <div><span>Potions</span><b>${run.potions.length} / 3</b></div>
        <div><span>Floor</span><b>${run.floor || '—'} / ${FLOORS}</b></div>
      </div>
      <div class="deck-mix">
        <span class="mix attack" style="flex:${deckCounts.attack || 0}">⚔ ${deckCounts.attack || 0}</span>
        <span class="mix skill" style="flex:${deckCounts.skill || 0}">⛨ ${deckCounts.skill || 0}</span>
        <span class="mix power" style="flex:${deckCounts.power || 0}">✦ ${deckCounts.power || 0}</span>
      </div>
      <h3>Rooms of the Spire</h3>
      ${legend}
      <p class="side-note">Elites guard relics. Rest before the Heart — floor ${FLOORS - 1} is always
      a campfire. Death is permanent; the seed is not.</p>
    </aside>
  </div>`;
}

// ---------- combat ----------

function combatScreen(run, ui) {
  const c = run.combat;
  const selected = ui.selected != null ? resolveCard(c.hand[ui.selected]) : null;
  const targeting = selected && !selected.fx.aoe &&
    (selected.fx.dmg || selected.fx.vuln || selected.fx.weak || selected.fx.blight || selected.fx.mirrorBlock);
  const enemies = c.enemies.map((enemy, i) => {
    const intent = intentPreview(run, enemy);
    const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    const dead = enemy.hp <= 0;
    return `<div class="enemy ${dead ? 'dead' : ''} ${enemy.boss ? 'boss' : ''} ${targeting && !dead ? 'targetable' : ''}"
        ${targeting && !dead ? `data-act="target" data-i="${i}"` : ''}>
      ${dead ? '' : `<div class="intent intent-${enemy.intent?.kind || 'unknown'}"
          title="${esc(intent.label || '')} — the foe's next move, honestly telegraphed">
          ${icon(intent.icon, 22)}<b>${esc(intent.text)}</b><span>${esc(intent.label || '')}</span></div>`}
      <div class="enemy-art">${enemyArt(enemy)}${floatersFor(ui, enemy.uid)}</div>
      <div class="enemy-name">${esc(enemy.name)}${enemy.elite ? ' ★' : ''}</div>
      <div class="hpbar enemy-hp"><div class="hpfill" style="width:${hpPct}%"></div>
        <span>${enemy.hp} / ${enemy.maxHp}</span>
        ${enemy.block ? `<em class="block-badge">${icon('shield', 14)} ${enemy.block}</em>` : ''}</div>
      ${statusChips(enemy.status)}
    </div>`;
  }).join('');
  const hand = c.hand.map((instance, i) => {
    const card = resolveCard(instance);
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHTML(instance, {
      act: 'card', index: i,
      selected: ui.selected === i,
      playable: card.cost <= c.energy && !c.over,
      disabled: card.cost > c.energy,
      keyHint: i < 9 ? `${i + 1}` : '',
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');
  const energyPips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="pip ${i < c.energy ? 'full' : ''}"></span>`).join('');
  const log = c.log.slice(-3).map((line) => `<div>${esc(line)}</div>`).join('');
  const heading = c.kind === 'boss' ? 'The Verdigris Heart'
    : c.kind === 'elite' ? `Elite — Floor ${run.floor}` : `Floor ${run.floor} — Combat`;
  return `${topBar(run, ui)}
  <div class="combat-head"><span class="combat-title">${heading}</span>
    <span class="combat-turn">Turn ${c.turn}</span>
    <span class="combat-log">${log}</span></div>
  <div class="arena">
    <div class="hero-side">
      <div class="hero-art">${heroArt()}${floatersFor(ui, 'player')}</div>
      <div class="enemy-name">Wren, Thornwright</div>
      <div class="hpbar enemy-hp hero-hp"><div class="hpfill" style="width:${(run.hp / run.maxHp) * 100}%"></div>
        <span>${run.hp} / ${run.maxHp}</span>
        ${c.playerBlock ? `<em class="block-badge">${icon('shield', 14)} ${c.playerBlock}</em>` : ''}</div>
      ${statusChips(c.playerStatus)}
      ${c.powers.regenBlock || c.powers.turnDamage ? `<div class="powers">
        ${c.powers.regenBlock ? `<span>☀ Photosynthesis ${c.powers.regenBlock}</span>` : ''}
        ${c.powers.turnDamage ? `<span>✂ Long Pruning ${c.powers.turnDamage}</span>` : ''}</div>` : ''}
    </div>
    <div class="enemies">${enemies}</div>
  </div>
  <div class="combat-bottom">
    <div class="pile draw-pile" title="Draw pile — ${c.drawPile.length} cards. Discard reshuffles in when empty.">
      <div class="pile-card back">${icon('deck', 30)}</div><b>${c.drawPile.length}</b><span>Draw</span></div>
    <div class="energy-orb" title="Energy: ${c.energy} of ${c.maxEnergy}. Refills each turn.">
      <div class="orb-core">${icon('energy', 30)}<b>${c.energy}<small>/${c.maxEnergy}</small></b></div>
      <div class="pips">${energyPips}</div><span>Energy</span></div>
    <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end your turn.</div>'}</div>
    <div class="turn-box">
      ${targeting ? `<div class="target-hint">Choose a target for <b>${esc(selected.name)}</b><br><small>Esc to cancel</small></div>` : ''}
      <button class="btn primary end-turn" data-act="end-turn" ${c.over ? 'disabled' : ''}>End Turn ⏎<small>E</small></button>
      <div class="pile discard-pile" title="Discard pile — ${c.discard.length} cards${c.exhausted.length ? `, ${c.exhausted.length} exhausted` : ''}">
        <div class="pile-card spent">${icon('deck', 26)}</div><b>${c.discard.length}</b><span>Discard</span></div>
    </div>
  </div>`;
}

// ---------- reward / rest / shop / event / treasure / end ----------

function rewardScreen(run, ui) {
  const r = run.reward;
  const cards = r.cards.map((id, i) => cardHTML({ id, up: false }, { act: 'reward-card', index: i, big: true, playable: true })).join('');
  const extras = [
    r.gold ? `<span class="loot">${icon('coin', 20)} ${r.gold} Gold</span>` : '',
    r.relic ? `<span class="loot relic-loot">${icon(r.relic.icon, 20)} <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</span>` : '',
    r.potion ? `<span class="loot">${icon(r.potion.icon, 20)} <b>${esc(r.potion.name)}</b> potion</span>` : '',
  ].join('');
  return `${topBar(run, ui)}
  <div class="center-wrap">
    <h2 class="screen-title">${r.boss ? 'The Heart Still' : r.elite ? 'Elite Felled' : 'Victory'}</h2>
    <p class="screen-sub">${esc(r.flavor)}</p>
    <div class="loot-row">${extras}</div>
    <h3 class="choose-label">Add a card to your deck <span>(deck: ${run.deck.length} cards — it grows with every fight)</span></h3>
    <div class="reward-cards">${cards}</div>
    <button class="btn" data-act="reward-skip">Skip — keep the deck lean</button>
  </div>`;
}

function restScreen(run, ui) {
  if (ui.restMode === 'upgrade') {
    const cards = run.deck.map((instance, i) => instance.up
      ? cardHTML(instance, { small: true, disabled: true })
      : cardHTML(instance, { act: 'rest-upgrade', index: i, small: true, playable: true })).join('');
    return `${topBar(run, ui)}<div class="center-wrap">
      <h2 class="screen-title">Forge at the Campfire</h2>
      <p class="screen-sub">Choose a card to upgrade permanently. Upgraded cards gain a <b>+</b> and stronger numbers.</p>
      <div class="deck-grid">${cards}</div>
      <button class="btn" data-act="rest-back">Back</button></div>`;
  }
  const heal = Math.floor(run.maxHp * 0.3);
  const upgradable = run.deck.some((c) => !c.up);
  return `${topBar(run, ui)}
  <div class="center-wrap">
    <div class="campfire">${icon('rest', 74)}</div>
    <h2 class="screen-title">Rest Site — Floor ${run.floor}</h2>
    <p class="screen-sub">A campfire in a drowned stairwell. The water steams where it laps the stones.
    Above, ${run.floor >= FLOORS - 1 ? 'the Heart is beating through the floor.' : 'the spire groans and settles.'}</p>
    <div class="choice-row">
      <button class="choice-card" data-act="rest-heal">
        <span class="choice-ic heal">${icon('heart', 40)}</span><b>Rest</b>
        <span>Heal ${heal} HP (30% of max).<br>Currently ${run.hp} / ${run.maxHp}.</span></button>
      <button class="choice-card" data-act="rest-forge" ${upgradable ? '' : 'disabled'}>
        <span class="choice-ic forge">${icon('shears', 40)}</span><b>Forge</b>
        <span>Upgrade a card in your deck<br>permanently.</span></button>
    </div>
  </div>`;
}

function shopScreen(run, ui) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">SOLD</div>'
    : cardHTML({ id: item.id, up: false }, { act: 'shop-card', index: i, price: item.price, disabled: run.gold < item.price })).join('');
  return `${topBar(run, ui)}
  <div class="center-wrap shop-wrap">
    <h2 class="screen-title">The Sunken Stall — Floor ${run.floor}</h2>
    <p class="screen-sub">“Everything's water-damaged, love. That's why it's <i>authentic</i>.”
    You carry <b class="gold-text">${icon('coin', 16)} ${run.gold}</b>.</p>
    <div class="reward-cards shop-cards">${cards}</div>
    <div class="shop-extras">
      ${s.relic && !s.relic.sold ? `<button class="choice-card small-choice" data-act="shop-relic" ${run.gold < s.relic.price ? 'disabled' : ''}>
        <span class="choice-ic">${icon(s.relic.def.icon, 34)}</span><b>${esc(s.relic.def.name)}</b>
        <span>${esc(s.relic.def.text)}</span><span class="price">${icon('coin', 15)} ${s.relic.price}</span></button>` : ''}
      ${s.potion && !s.potion.sold ? `<button class="choice-card small-choice" data-act="shop-potion" ${run.gold < s.potion.price || run.potions.length >= 3 ? 'disabled' : ''}>
        <span class="choice-ic">${icon(s.potion.def.icon, 34)}</span><b>${esc(s.potion.def.name)}</b>
        <span>${esc(s.potion.def.text)}</span><span class="price">${icon('coin', 15)} ${s.potion.price}</span></button>` : ''}
      <button class="choice-card small-choice" data-act="shop-remove" ${run.gold < s.removePrice || ui.shopRemoveMode ? 'disabled' : ''}>
        <span class="choice-ic">${icon('shears', 34)}</span><b>Pruning Service</b>
        <span>Remove a card from your deck forever.</span><span class="price">${icon('coin', 15)} ${s.removePrice}</span></button>
    </div>
    ${ui.shopRemoveMode ? `<h3 class="choose-label">Choose a card to prune away</h3>
      <div class="deck-grid">${run.deck.map((instance, i) =>
        cardHTML(instance, { act: 'shop-remove-card', index: i, small: true, playable: true })).join('')}</div>` : ''}
    <button class="btn primary" data-act="leave">Leave the Stall → Map</button>
  </div>`;
}

function eventScreen(run) {
  const ev = run.event;
  const choices = ev.def.choices.map((choice, i) =>
    `<button class="event-choice" data-act="event-choice" data-i="${i}">
       <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('');
  return `${topBar(run, { muted: false })}
  <div class="center-wrap">
    <div class="event-mark">${icon('event', 64)}</div>
    <h2 class="screen-title">${esc(ev.def.title)}</h2>
    <p class="event-body">${esc(ev.def.body)}</p>
    ${ev.result ? `<p class="event-result">${esc(ev.result)}</p>
      <button class="btn primary" data-act="leave">Continue → Map</button>`
    : `<div class="event-choices">${choices}</div>`}
  </div>`;
}

function treasureScreen(run) {
  const t = run.reward;
  return `${topBar(run, { muted: false })}
  <div class="center-wrap">
    <div class="event-mark gold-mark">${icon('treasure', 84)}</div>
    <h2 class="screen-title">A Thornwright's Cache</h2>
    <p class="screen-sub">Oilcloth, twine, and a note: <i>“For whoever climbs next. Mind the moths. — E.”</i></p>
    <div class="loot-row">
      ${t.relic ? `<span class="loot relic-loot">${icon(t.relic.icon, 22)} <b>${esc(t.relic.name)}</b> — ${esc(t.relic.text)}</span>` : ''}
      <span class="loot">${icon('coin', 20)} ${t.gold} Gold</span>
    </div>
    <button class="btn primary big-btn" data-act="leave">Take It → Map</button>
  </div>`;
}

function endScreen(run) {
  const s = run.stats;
  const rows = [
    ['Floors climbed', `${run.floor} / ${FLOORS}`],
    ['Combats won', s.combats], ['Elites felled', s.elites],
    ['Cards played', s.cardsPlayed], ['Damage dealt', s.damageDealt],
    ['Gold earned', s.goldEarned], ['Final deck', `${run.deck.length} cards`],
    ['Relics carried', run.relics.length],
  ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  const deck = run.deck.map((instance) => cardHTML(instance, { small: true })).join('');
  return `<div class="center-wrap end-wrap">
    <div class="end-hero">${heroArt()}</div>
    <h2 class="screen-title ${run.won ? 'win' : 'lose'}">${run.won ? 'The Spire Breathes Again' : 'The Water Keeps You'}</h2>
    <p class="screen-sub">${run.won
      ? 'The Verdigris Heart slows, greens, and — for the first time in a century — rests. Dawn comes up through the glass like something forgiven.'
      : `Wren falls on floor ${run.floor}. Somewhere above, the Heart keeps beating, patient as copper. The seed remembers the way.`}</p>
    <div class="end-stats panel">${rows}</div>
    <div class="deck-grid end-deck">${deck}</div>
    <div class="title-actions">
      <button class="btn primary big-btn" data-act="again">Climb Again (new seed)</button>
      <button class="btn" data-act="retry-seed">Retry Seed ${esc(run.seed)}</button>
    </div>
  </div>`;
}

function deckOverlay(run) {
  const sorted = [...run.deck].sort((a, b) => resolveCard(a).name.localeCompare(resolveCard(b).name));
  return `<div class="overlay" data-act="close-overlay"><div class="overlay-box">
    <h2>Your Deck — ${run.deck.length} cards</h2>
    <p>Drafted after victories, pruned at shops, forged at campfires. Click anywhere to close.</p>
    <div class="deck-grid">${sorted.map((instance) => cardHTML(instance, { small: true })).join('')}</div>
  </div></div>`;
}

function helpOverlay() {
  return `<div class="overlay" data-act="close-overlay"><div class="overlay-box help-box">
    <h2>How to Play</h2>
    <div class="help-cols">
      <div><h3>The Climb</h3><p>Pick a reachable room on the map each floor. Twelve floors end at
      <b>The Verdigris Heart</b>. Elites drop relics, rest sites heal or upgrade a card, shops sell
      cards and prune your deck, and <b>?</b> rooms hold strange bargains.</p>
      <h3>Combat</h3><p>You have <b>3 Energy</b> a turn and draw 5 cards. Click a card (or press
      <b>1–9</b>), then click a target if it needs one. <b>Block</b> absorbs damage and fades next turn.
      The icon over each foe is its <b>intent</b> — exactly what it will do when you end your turn (<b>E</b>).</p></div>
      <div><h3>Status Effects</h3><p><b>Vulnerable</b> +50% attack damage taken ·
      <b>Weak</b> −25% attack damage dealt · <b>Blight</b> poison that ticks each turn ·
      <b>Might</b> +damage on every attack · <b>Thorns</b> reflects damage to attackers.</p>
      <h3>Deckbuilding</h3><p>After each victory, add 1 of 3 cards — or skip to stay lean.
      Powers stay in play all combat; Exhaust cards leave until the fight ends. Potions (top bar)
      are free to drink. <b>D</b> views your deck, <b>M</b> mutes, <b>Esc</b> cancels targeting.</p></div>
    </div>
    <button class="btn primary" data-act="close-overlay">Back to the Spire</button>
  </div></div>`;
}
