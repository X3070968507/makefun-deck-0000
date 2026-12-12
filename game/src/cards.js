// The card pool of The Verdigris Spire. Every card is declarative: cost, type,
// rarity, an art motif, rules text, and an effect bundle the combat engine reads.
// `up` is the upgraded (+) version forged at rest sites and in shops.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };
export const RARITY = { starter: 'Starter', common: 'Common', uncommon: 'Uncommon', rare: 'Rare' };

const C = (id, name, cost, type, rarity, art, text, fx, up) =>
  ({ id, name, cost, type, rarity, art, text, fx, up });

export const CARDS = [
  // ---- starter deck ----
  C('thorn-jab', 'Thorn Jab', 1, 'attack', 'starter', 'thorn', 'Deal 7 damage.', { dmg: 7 },
    { text: 'Deal 9 damage.', fx: { dmg: 9 } }),
  C('glass-guard', 'Glass Guard', 1, 'skill', 'starter', 'glass', 'Gain 6 Block.', { block: 6 },
    { text: 'Gain 8 Block.', fx: { block: 8 } }),
  C('seedburst', 'Seedburst', 1, 'attack', 'starter', 'seed', 'Deal 4 damage to ALL enemies. Apply 2 Blight.', { dmg: 4, aoe: 1, blight: 2 },
    { text: 'Deal 6 damage to ALL enemies. Apply 3 Blight.', fx: { dmg: 6, aoe: 1, blight: 3 } }),

  // ---- common ----
  C('pruning-shear', 'Pruning Shear', 1, 'attack', 'common', 'shear', 'Deal 8 damage.', { dmg: 8 },
    { text: 'Deal 11 damage.', fx: { dmg: 11 } }),
  C('bramble-whip', 'Bramble Whip', 1, 'attack', 'common', 'whip', 'Deal 5 damage twice.', { dmg: 5, hits: 2 },
    { text: 'Deal 7 damage twice.', fx: { dmg: 7, hits: 2 } }),
  C('sap-sling', 'Sap Sling', 0, 'attack', 'common', 'sap', 'Deal 4 damage. Draw 1 card.', { dmg: 4, draw: 1 },
    { text: 'Deal 6 damage. Draw 1 card.', fx: { dmg: 6, draw: 1 } }),
  C('moss-wrap', 'Moss Wrap', 1, 'skill', 'common', 'moss', 'Gain 7 Block.', { block: 7 },
    { text: 'Gain 10 Block.', fx: { block: 10 } }),
  C('dew-collector', 'Dew Collector', 1, 'skill', 'common', 'dew', 'Gain 4 Block. Draw 2 cards.', { block: 4, draw: 2 },
    { text: 'Gain 6 Block. Draw 2 cards.', fx: { block: 6, draw: 2 } }),
  C('spore-cloud', 'Spore Cloud', 1, 'skill', 'common', 'spore', 'Apply 3 Weak to ALL enemies.', { weak: 3, aoe: 1 },
    { text: 'Apply 4 Weak to ALL enemies.', fx: { weak: 4, aoe: 1 } }),
  C('cracked-bell', 'Cracked Bell', 1, 'attack', 'common', 'bell', 'Deal 7 damage. Apply 1 Vulnerable.', { dmg: 7, vuln: 1 },
    { text: 'Deal 9 damage. Apply 2 Vulnerable.', fx: { dmg: 9, vuln: 2 } }),
  C('root-snare', 'Root Snare', 1, 'skill', 'common', 'root', 'Apply 2 Vulnerable and 2 Weak.', { vuln: 2, weak: 2 },
    { cost: 0, text: 'Apply 2 Vulnerable and 2 Weak.', fx: { vuln: 2, weak: 2 } }),
  C('kindling', 'Kindling', 0, 'skill', 'common', 'flame', 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: 1 },
    { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: 1 } }),
  C('ironwood-strike', 'Ironwood Strike', 2, 'attack', 'common', 'ironwood', 'Deal 14 damage.', { dmg: 14 },
    { text: 'Deal 18 damage.', fx: { dmg: 18 } }),
  C('pollen-drift', 'Pollen Drift', 1, 'skill', 'common', 'pollen', 'Apply 4 Blight.', { blight: 4 },
    { text: 'Apply 6 Blight.', fx: { blight: 6 } }),
  C('second-bloom', 'Second Bloom', 1, 'skill', 'common', 'bloom', 'Heal 4 HP. Exhaust.', { heal: 4, exhaust: 1 },
    { text: 'Heal 7 HP. Exhaust.', fx: { heal: 7, exhaust: 1 } }),

  // ---- uncommon ----
  C('verdigris-lance', 'Verdigris Lance', 2, 'attack', 'uncommon', 'lance', 'Deal 12 damage. Apply 2 Vulnerable.', { dmg: 12, vuln: 2 },
    { text: 'Deal 16 damage. Apply 3 Vulnerable.', fx: { dmg: 16, vuln: 3 } }),
  C('glasshouse-wall', 'Glasshouse Wall', 2, 'skill', 'uncommon', 'wall', 'Gain 14 Block.', { block: 14 },
    { text: 'Gain 18 Block.', fx: { block: 18 } }),
  C('thornmail', 'Thornmail Mantle', 1, 'power', 'uncommon', 'mantle', 'Gain 3 Thorns.', { thorns: 3 },
    { text: 'Gain 5 Thorns.', fx: { thorns: 5 } }),
  C('photosynthesis', 'Photosynthesis', 1, 'power', 'uncommon', 'sun', 'At the start of your turn, gain 3 Block.', { regenBlock: 3 },
    { text: 'At the start of your turn, gain 5 Block.', fx: { regenBlock: 5 } }),
  C('deep-roots', 'Deep Roots', 1, 'power', 'uncommon', 'roots', 'Gain 1 Might.', { might: 1 },
    { cost: 0, text: 'Gain 1 Might.', fx: { might: 1 } }),
  C('carrion-bloom', 'Carrion Bloom', 2, 'attack', 'uncommon', 'carrion', 'Deal 9 damage to ALL enemies. Heal 1 HP per enemy hit.', { dmg: 9, aoe: 1, drain: 1 },
    { text: 'Deal 12 damage to ALL enemies. Heal 1 HP per enemy hit.', fx: { dmg: 12, aoe: 1, drain: 1 } }),
  C('mothwing-dart', 'Mothwing Dart', 1, 'attack', 'uncommon', 'moth', 'Deal 4 damage 3 times.', { dmg: 4, hits: 3 },
    { text: 'Deal 5 damage 3 times.', fx: { dmg: 5, hits: 3 } }),
  C('brine-bulwark', 'Brine Bulwark', 1, 'skill', 'uncommon', 'brine', 'Gain 6 Block. Gain 1 Energy next turn.', { block: 6, energyNext: 1 },
    { text: 'Gain 9 Block. Gain 1 Energy next turn.', fx: { block: 9, energyNext: 1 } }),
  C('grafting-knife', 'Grafting Knife', 1, 'attack', 'uncommon', 'knife', 'Deal 7 damage. If this kills, gain 15 Gold.', { dmg: 7, goldOnKill: 15 },
    { text: 'Deal 10 damage. If this kills, gain 20 Gold.', fx: { dmg: 10, goldOnKill: 20 } }),
  C('night-pollinator', 'Night Pollinator', 2, 'skill', 'uncommon', 'nightmoth', 'Apply 5 Blight to ALL enemies. Draw 1 card.', { blight: 5, aoe: 1, draw: 1 },
    { text: 'Apply 7 Blight to ALL enemies. Draw 1 card.', fx: { blight: 7, aoe: 1, draw: 1 } }),
  C('trellis-stance', 'Trellis Stance', 1, 'skill', 'uncommon', 'trellis', 'Double your Block.', { doubleBlock: 1 },
    { cost: 0, text: 'Double your Block.', fx: { doubleBlock: 1 } }),
  C('amber-prison', 'Amber Prison', 2, 'skill', 'uncommon', 'amber', 'Apply 3 Vulnerable and 3 Weak. Exhaust.', { vuln: 3, weak: 3, exhaust: 1 },
    { text: 'Apply 4 Vulnerable and 4 Weak. Exhaust.', fx: { vuln: 4, weak: 4, exhaust: 1 } }),

  // ---- rare ----
  C('heartwood-sunder', 'Heartwood Sunder', 3, 'attack', 'rare', 'sunder', 'Deal 26 damage.', { dmg: 26 },
    { text: 'Deal 34 damage.', fx: { dmg: 34 } }),
  C('the-long-pruning', 'The Long Pruning', 2, 'power', 'rare', 'pruning', 'At the start of your turn, deal 4 damage to ALL enemies.', { turnDamage: 4 },
    { text: 'At the start of your turn, deal 6 damage to ALL enemies.', fx: { turnDamage: 6 } }),
  C('cathedral-of-glass', 'Cathedral of Glass', 3, 'skill', 'rare', 'cathedral', 'Gain 24 Block. Draw 2 cards.', { block: 24, draw: 2 },
    { cost: 2, text: 'Gain 24 Block. Draw 2 cards.', fx: { block: 24, draw: 2 } }),
  C('spore-cataclysm', 'Spore Cataclysm', 2, 'attack', 'rare', 'cataclysm', 'Deal 10 damage to ALL enemies. Apply 6 Blight to ALL.', { dmg: 10, aoe: 1, blight: 6 },
    { text: 'Deal 14 damage to ALL enemies. Apply 8 Blight to ALL.', fx: { dmg: 14, aoe: 1, blight: 8 } }),
  C('wren-requiem', "Wren's Requiem", 1, 'power', 'rare', 'requiem', 'Gain 2 Might. Gain 2 Thorns.', { might: 2, thorns: 2 },
    { text: 'Gain 3 Might. Gain 3 Thorns.', fx: { might: 3, thorns: 3 } }),
  C('floodgate', 'Floodgate', 2, 'attack', 'rare', 'flood', 'Deal 8 damage to ALL enemies. Gain 8 Block.', { dmg: 8, aoe: 1, block: 8 },
    { text: 'Deal 11 damage to ALL enemies. Gain 11 Block.', fx: { dmg: 11, aoe: 1, block: 11 } }),
  C('seed-of-ages', 'Seed of Ages', 0, 'skill', 'rare', 'ages', 'Gain 2 Energy. Draw 2 cards. Exhaust.', { energy: 2, draw: 2, exhaust: 1 },
    { text: 'Gain 2 Energy. Draw 3 cards. Exhaust.', fx: { energy: 2, draw: 3, exhaust: 1 } }),
  C('mirror-sapling', 'Mirror Sapling', 1, 'skill', 'rare', 'mirror', 'Gain Block equal to the damage the targeted enemy intends to deal.', { mirrorBlock: 1 },
    { cost: 0, text: 'Gain Block equal to the damage the targeted enemy intends to deal.', fx: { mirrorBlock: 1 } }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    ...Array(5).fill('thorn-jab'),
    ...Array(4).fill('glass-guard'),
    'seedburst',
  ].map((id) => ({ id, up: false, uid: Math.random().toString(36).slice(2, 9) }));
}

/** Resolve a deck instance {id, up} into its effective card definition. */
export function resolveCard(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.up || !base.up) return { ...base, up: false, uid: instance.uid };
  return {
    ...base,
    up: true,
    uid: instance.uid,
    name: base.name + '+',
    cost: base.up.cost ?? base.cost,
    text: base.up.text,
    fx: base.up.fx,
  };
}

/** Roll a reward/shop offer: rarity-weighted, never a starter card. */
export function rollCardOffer(rng, count, luck = 0) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const offered = [];
  const seen = new Set();
  let guard = 0;
  while (offered.length < count && guard++ < 200) {
    const rarity = rng.weighted([
      ['common', 62 - luck],
      ['uncommon', 30 + luck * 0.6],
      ['rare', 8 + luck * 0.4],
    ]);
    const candidates = pool.filter((c) => c.rarity === rarity && !seen.has(c.id));
    if (!candidates.length) continue;
    const card = rng.pick(candidates);
    seen.add(card.id);
    offered.push(card.id);
  }
  return offered;
}

export function cardPrice(card) {
  return { common: 45, uncommon: 75, rare: 150, starter: 30 }[card.rarity];
}
