// Turn-based card combat: energy, Block, status effects (Vulnerable, Weak,
// Blight, Might, Thorns) and honest enemy intents. The engine mutates the run
// and returns "fx events" the UI turns into floating numbers and shakes.

import { ENEMIES, rollEncounter } from './foes.js';
import { resolveCard } from './cards.js';
import { relicValue } from './state.js';

const freshStatus = () => ({ vuln: 0, weak: 0, blight: 0, might: 0, thorns: 0 });

export function startCombat(run, kind) {
  const keys = rollEncounter(run.rng, run.floor, kind);
  const enemies = keys.map((key, i) => {
    const def = ENEMIES[key];
    const hp = run.rng.int(def.hp[0], def.hp[1]) + (kind === 'elite' ? 6 : 0);
    return {
      uid: `${key}-${i}`, key, name: def.name, kind: def.kind, blurb: def.blurb,
      hp, maxHp: hp, block: 0, status: freshStatus(), intent: null, moveIndex: 0,
      elite: !!def.elite, boss: !!def.boss,
    };
  });
  for (const e of enemies) e.status.vuln += relicValue(run, 'enemyVuln');
  const combat = {
    kind, enemies,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, energyNext: 0,
    playerBlock: relicValue(run, 'combatBlock'),
    playerStatus: { ...freshStatus(), might: relicValue(run, 'combatMight'), thorns: relicValue(run, 'combatThorns') },
    powers: { regenBlock: 0, turnDamage: 0 },
    turn: 0, over: false, won: false, firstAttackUsed: false,
    log: [`${enemies.map((e) => e.name).join(' and ')} ${enemies.length > 1 ? 'bar' : 'bars'} the way up.`],
  };
  run.combat = combat;
  beginPlayerTurn(run, true);
  return combat;
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  const events = [];
  c.turn += 1;
  // Blight ticks on the player, then fades by one.
  if (c.playerStatus.blight > 0) {
    hurtPlayer(run, c.playerStatus.blight, events, true);
    c.playerStatus.blight -= 1;
  }
  if (!first) c.playerBlock = 0;
  if (c.powers.regenBlock) c.playerBlock += c.powers.regenBlock;
  if (c.powers.turnDamage) {
    for (const e of living(c)) damageEnemy(run, e, c.powers.turnDamage, events, { ignoreStatus: true });
  }
  c.energy = c.maxEnergy + c.energyNext + (first ? relicValue(run, 'firstEnergy') : 0);
  c.energyNext = 0;
  drawCards(run, 5 + (first ? relicValue(run, 'firstDraw') : 0), events);
  for (const e of living(c)) chooseIntent(run, e);
  checkEnd(run, events);
  return events;
}

export function drawCards(run, n, events = []) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      events.push({ type: 'shuffle' });
    }
    c.hand.push(c.drawPile.pop());
    events.push({ type: 'draw' });
  }
  return events;
}

function chooseIntent(run, enemy) {
  const def = ENEMIES[enemy.key];
  // The Heart escalates: every third turn it calcifies and grows Might.
  if (enemy.boss && c_turn(run) % 3 === 0) {
    enemy.intent = def.moves.find((m) => m.kind === 'buff');
    return;
  }
  const last = enemy.intent;
  let move = run.rng.weighted(def.moves.map((m) => [m, m.weight]));
  if (last && move === last && def.moves.length > 1 && run.rng.chance(0.7)) {
    move = run.rng.weighted(def.moves.filter((m) => m !== last).map((m) => [m, m.weight]));
  }
  enemy.intent = move;
}
const c_turn = (run) => run.combat.turn;

/** What an intent will actually do, after Might/Weak/Vulnerable. For display. */
export function intentPreview(run, enemy) {
  const move = enemy.intent;
  if (!move) return { icon: 'unknown', text: '…' };
  if (move.kind === 'attack') {
    let dmg = move.dmg + enemy.status.might;
    if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (run.combat.playerStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
    return { icon: 'sword', text: move.hits > 1 ? `${dmg}×${move.hits}` : `${dmg}`, label: move.label };
  }
  if (move.kind === 'defend') return { icon: 'shield', text: `${move.block}`, label: move.label };
  if (move.kind === 'buff') return { icon: 'buff', text: move.might ? `+${move.might}` : '', label: move.label };
  return { icon: 'debuff', text: '', label: move.label };
}

export const living = (combat) => combat.enemies.filter((e) => e.hp > 0);
export const cardNeedsTarget = (card) =>
  !card.fx.aoe && (card.fx.dmg || card.fx.vuln || card.fx.weak || card.fx.blight || card.fx.mirrorBlock);

export function canPlay(run, instance) {
  const card = resolveCard(instance);
  return !run.combat.over && card.cost <= run.combat.energy;
}

/** Play hand[handIndex] at enemies[targetIndex]. Returns fx events. */
export function playCard(run, handIndex, targetIndex) {
  const c = run.combat;
  const instance = c.hand[handIndex];
  if (!instance || c.over) return [];
  const card = resolveCard(instance);
  if (card.cost > c.energy) return [];
  const events = [{ type: 'play', card: card.name }];
  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  const fx = card.fx;
  const targets = fx.aoe ? living(c)
    : [c.enemies[targetIndex] && c.enemies[targetIndex].hp > 0 ? c.enemies[targetIndex] : living(c)[0]].filter(Boolean);

  if (fx.dmg) {
    const doubleFirst = card.type === 'attack' && !c.firstAttackUsed && relicValue(run, 'firstAttackDouble');
    for (const target of targets) {
      for (let hit = 0; hit < (fx.hits || 1); hit++) {
        if (target.hp <= 0) break;
        let dmg = fx.dmg + c.playerStatus.might;
        if (c.playerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (target.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
        if (doubleFirst) dmg *= 2;
        const killed = damageEnemy(run, target, dmg, events);
        if (killed && fx.goldOnKill) {
          run.gold += fx.goldOnKill;
          run.stats.goldEarned += fx.goldOnKill;
          events.push({ type: 'gold', amount: fx.goldOnKill });
        }
        if (fx.drain) healPlayer(run, fx.drain, events);
      }
    }
    if (card.type === 'attack') c.firstAttackUsed = true;
  }
  for (const target of targets) {
    if (target.hp <= 0) continue;
    if (fx.vuln) { target.status.vuln += fx.vuln; events.push({ type: 'status', target: target.uid, text: `Vulnerable ${fx.vuln}` }); }
    if (fx.weak) { target.status.weak += fx.weak; events.push({ type: 'status', target: target.uid, text: `Weak ${fx.weak}` }); }
    if (fx.blight) { target.status.blight += fx.blight; events.push({ type: 'status', target: target.uid, text: `Blight ${fx.blight}` }); }
  }
  if (fx.mirrorBlock && targets[0]) {
    const preview = intentPreview(run, targets[0]);
    const amount = targets[0].intent?.kind === 'attack'
      ? parseInt(preview.text) * (targets[0].intent.hits || 1) : 6;
    c.playerBlock += amount;
    events.push({ type: 'block', amount });
  }
  if (fx.block) { c.playerBlock += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.doubleBlock) { c.playerBlock *= 2; events.push({ type: 'block', amount: c.playerBlock }); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.might) c.playerStatus.might += fx.might;
  if (fx.thorns) c.playerStatus.thorns += fx.thorns;
  if (fx.regenBlock) c.powers.regenBlock += fx.regenBlock;
  if (fx.turnDamage) c.powers.turnDamage += fx.turnDamage;
  if (fx.heal) healPlayer(run, fx.heal, events);
  if (fx.draw) drawCards(run, fx.draw, events);

  if (card.type === 'power' || fx.exhaust) c.exhausted.push(instance);
  else c.discard.push(instance);
  c.log.push(`Wren plays ${card.name}.`);
  checkEnd(run, events);
  return events;
}

/** End the player's turn: discard hand, enemies act, then a fresh turn. */
export function endPlayerTurn(run) {
  const c = run.combat;
  if (c.over) return [];
  const events = [];
  c.discard.push(...c.hand);
  c.hand = [];
  decay(c.playerStatus);
  for (const enemy of living(c)) {
    if (run.hp <= 0) break;
    // Blight ticks at the start of the enemy's turn.
    if (enemy.status.blight > 0) {
      damageEnemy(run, enemy, enemy.status.blight, events, { ignoreStatus: true, blight: true });
      enemy.status.blight -= 1;
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    actEnemy(run, enemy, events);
    decay(enemy.status);
  }
  checkEnd(run, events);
  if (!c.over) events.push(...beginPlayerTurn(run));
  return events;
}

function actEnemy(run, enemy, events) {
  const c = run.combat;
  const move = enemy.intent;
  if (!move) return;
  c.log.push(`${enemy.name}: ${move.label}.`);
  events.push({ type: 'enemyAct', target: enemy.uid, label: move.label });
  if (move.kind === 'attack') {
    for (let hit = 0; hit < (move.hits || 1); hit++) {
      let dmg = move.dmg + enemy.status.might;
      if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (c.playerStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
      hurtPlayer(run, dmg, events);
      if (c.playerStatus.thorns > 0 && enemy.hp > 0) {
        damageEnemy(run, enemy, c.playerStatus.thorns, events, { ignoreStatus: true, thorns: true });
      }
      if (run.hp <= 0) break;
    }
    if (move.vuln) c.playerStatus.vuln += move.vuln;
    if (move.blight) c.playerStatus.blight += move.blight;
  } else if (move.kind === 'defend') {
    enemy.block += move.block;
    events.push({ type: 'enemyBlock', target: enemy.uid, amount: move.block });
  } else if (move.kind === 'buff') {
    if (move.might) enemy.status.might += move.might;
    if (move.block) enemy.block += move.block;
    events.push({ type: 'status', target: enemy.uid, text: move.might ? `Might +${move.might}` : `Block ${move.block}` });
  } else if (move.kind === 'debuff') {
    if (move.weak) c.playerStatus.weak += move.weak;
    if (move.vuln) c.playerStatus.vuln += move.vuln;
    if (move.blight) c.playerStatus.blight += move.blight;
    events.push({ type: 'playerStatus', text: move.label });
  }
}

function decay(status) {
  if (status.vuln > 0) status.vuln -= 1;
  if (status.weak > 0) status.weak -= 1;
}

/** Damage an enemy through its Block. Returns true if it died. */
export function damageEnemy(run, enemy, amount, events, opts = {}) {
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  run.stats.damageDealt += dealt;
  events.push({ type: 'damage', target: enemy.uid, amount: dealt, blocked, blight: opts.blight, thorns: opts.thorns });
  if (enemy.hp <= 0) {
    events.push({ type: 'kill', target: enemy.uid, name: enemy.name });
    run.combat.log.push(`${enemy.name} comes apart like wet paper.`);
    return true;
  }
  return false;
}

export function hurtPlayer(run, amount, events, ignoreBlock = false) {
  const c = run.combat;
  let remaining = amount;
  if (!ignoreBlock && c) {
    const blocked = Math.min(c.playerBlock, remaining);
    c.playerBlock -= blocked;
    remaining -= blocked;
    if (blocked) events.push({ type: 'playerBlocked', amount: blocked });
  }
  run.hp = Math.max(0, run.hp - remaining);
  if (remaining > 0) events.push({ type: 'playerDamage', amount: remaining });
}

export function healPlayer(run, amount, events = []) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  if (healed > 0) events.push({ type: 'heal', amount: healed });
  return healed;
}

function checkEnd(run, events) {
  const c = run.combat;
  if (c.over) return;
  if (run.hp <= 0) {
    c.over = true; c.won = false;
    events.push({ type: 'defeat' });
  } else if (living(c).length === 0) {
    c.over = true; c.won = true;
    events.push({ type: 'victory' });
  }
}

/** Use a potion from the belt during combat. */
export function usePotion(run, potionDef, events = []) {
  const c = run.combat;
  const fx = potionDef.fx;
  if (fx.dmgRandom) {
    const targets = living(c);
    if (targets.length) damageEnemy(run, run.rng.pick(targets), fx.dmgRandom, events);
  }
  if (fx.block) { c.playerBlock += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.heal) healPlayer(run, fx.heal, events);
  if (fx.energy) c.energy += fx.energy;
  if (fx.might) c.playerStatus.might += fx.might;
  if (fx.blight) for (const e of living(c)) { e.status.blight += fx.blight; events.push({ type: 'status', target: e.uid, text: `Blight ${fx.blight}` }); }
  c.log.push(`Wren drinks ${potionDef.name}.`);
  checkEnd(run, events);
  return events;
}
