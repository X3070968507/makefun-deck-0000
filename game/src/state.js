// Run state and the branching map of the Sunken Spire.
// A run is 12 floors: rows of rooms the Thornwright climbs, ending at the Heart.

import { Rng } from './rng.js';
import { starterDeck } from './cards.js';

export const FLOORS = 12;

export function newRun(seedText) {
  const seed = seedText || `spire-${Math.floor(Math.random() * 1e9).toString(36)}`;
  const rng = new Rng(seed);
  return {
    seed,
    rng,
    screen: 'title',
    floor: 0,
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: ['glass-tonic'],
    map: generateMap(rng),
    atNode: null,       // node id the player stands on (null = before floor 1)
    visited: [],
    combat: null,
    reward: null,
    shop: null,
    event: null,
    message: '',
    stats: { combats: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0 },
    over: false,
    won: false,
  };
}

/**
 * Generate a branching map: 12 rows, 2–4 rooms per row, each room linked to
 * 1–2 rooms above it. Row types are weighted, with guaranteed rest before the
 * boss, an elite band in the middle, and the Heart alone at the top.
 */
export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    if (floor === FLOORS) {
      rows.push([{ id: `f${floor}-0`, floor, col: 0, type: 'boss', next: [] }]);
      continue;
    }
    const count = floor === 1 ? 3 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < count; col++) {
      row.push({ id: `f${floor}-${col}`, floor, col, type: rollNodeType(rng, floor), next: [] });
    }
    rows.push(row);
  }
  // Link each room upward to the nearest rooms in the row above.
  for (let f = 0; f < FLOORS - 1; f++) {
    const row = rows[f]; const above = rows[f + 1];
    for (const node of row) {
      const x = (node.col + 0.5) / row.length;
      const sorted = [...above].sort((p, q) =>
        Math.abs((p.col + 0.5) / above.length - x) - Math.abs((q.col + 0.5) / above.length - x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // Make sure every room above is reachable from somewhere.
    for (const up of above) {
      if (!row.some((n) => n.next.includes(up.id))) {
        const x = (up.col + 0.5) / above.length;
        const nearest = [...row].sort((p, q) =>
          Math.abs((p.col + 0.5) / row.length - x) - Math.abs((q.col + 0.5) / row.length - x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return rows;
}

function rollNodeType(rng, floor) {
  if (floor === 1) return 'combat';
  if (floor === FLOORS - 1) return 'rest';
  if (floor === 6) return rng.weighted([['treasure', 3], ['combat', 2], ['event', 2]]);
  return rng.weighted([
    ['combat', 46],
    ['elite', floor >= 4 ? 13 : 0],
    ['event', 16],
    ['rest', 12],
    ['shop', 10],
    ['treasure', 3],
  ]);
}

export function nodeById(run, id) {
  for (const row of run.map) for (const node of row) if (node.id === id) return node;
  return null;
}

/** Rooms the player may enter next: floor 1 at the start, else linked rooms. */
export function reachableNodes(run) {
  if (!run.atNode) return run.map[0];
  const here = nodeById(run, run.atNode);
  return here.next.map((id) => nodeById(run, id)).filter(Boolean);
}

export function hasRelic(run, hook) {
  return run.relics.some((r) => r.hook === hook);
}
export function relicValue(run, hook, fallback = 0) {
  const relic = run.relics.find((r) => r.hook === hook);
  return relic ? relic.value : fallback;
}
