// Enemies, relics, potions and events of the Sunken Spire.
// Enemy moves are weighted intents: the icon over a foe always tells the truth.

export const ENEMIES = {
  rustmoth: {
    name: 'Rustmoth', kind: 'moth', hp: [22, 27], tier: 1,
    blurb: 'Wings of flaked iron, hungry for lamplight.',
    moves: [
      { kind: 'attack', dmg: 6, weight: 3, label: 'Wing Buffet' },
      { kind: 'attack', dmg: 3, hits: 2, weight: 2, label: 'Double Flutter' },
      { kind: 'debuff', weak: 1, weight: 1, label: 'Iron Dust' },
    ],
  },
  brinehusk: {
    name: 'Brine Husk', kind: 'husk', hp: [32, 39], tier: 1,
    blurb: 'A drowned gardener, still tending nothing.',
    moves: [
      { kind: 'attack', dmg: 8, weight: 3, label: 'Silt Slam' },
      { kind: 'defend', block: 9, weight: 2, label: 'Shell Up' },
      { kind: 'attack', dmg: 5, vuln: 1, weight: 2, label: 'Brine Spit' },
    ],
  },
  cinderwisp: {
    name: 'Cinder Wisp', kind: 'wisp', hp: [17, 22], tier: 1,
    blurb: 'It remembers the fire that took the orchard.',
    moves: [
      { kind: 'attack', dmg: 5, weight: 3, label: 'Ember Kiss' },
      { kind: 'buff', might: 2, weight: 1, label: 'Stoke' },
      { kind: 'attack', dmg: 3, hits: 3, weight: 2, label: 'Spark Shower' },
    ],
  },
  glassbeetle: {
    name: 'Glass Beetle', kind: 'beetle', hp: [26, 32], tier: 1,
    blurb: 'Its shell is a window into somewhere worse.',
    moves: [
      { kind: 'defend', block: 11, weight: 2, label: 'Pane Shell' },
      { kind: 'attack', dmg: 7, weight: 3, label: 'Shard Charge' },
      { kind: 'attack', dmg: 10, weight: 1, label: 'Shatter Ram' },
    ],
  },
  pollendrifter: {
    name: 'Pollen Drifter', kind: 'drifter', hp: [20, 26], tier: 1,
    blurb: 'It sneezes other people\'s memories.',
    moves: [
      { kind: 'debuff', blight: 3, weight: 2, label: 'Sickly Pollen' },
      { kind: 'attack', dmg: 4, blight: 1, weight: 3, label: 'Sting Bloom' },
      { kind: 'buff', block: 6, might: 1, weight: 1, label: 'Photosynthesize' },
    ],
  },
  siltrevenant: {
    name: 'Silt Revenant', kind: 'revenant', hp: [34, 41], tier: 2,
    blurb: 'The flood kept its shape out of spite.',
    moves: [
      { kind: 'attack', dmg: 10, weight: 3, label: 'Drowning Grasp' },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2, label: 'Twin Currents' },
      { kind: 'debuff', vuln: 2, weight: 1, label: 'Cold Undertow' },
    ],
  },
  mirrorgardener: {
    name: 'Mirror Gardener', kind: 'mirror', hp: [39, 46], tier: 2,
    blurb: 'It prunes reflections. Yours is overgrown.',
    moves: [
      { kind: 'attack', dmg: 9, weight: 3, label: 'Shear the Double' },
      { kind: 'defend', block: 14, weight: 2, label: 'Polished Guard' },
      { kind: 'buff', might: 2, weight: 1, label: 'Hone' },
    ],
  },
  verdigrisgolem: {
    name: 'Verdigris Golem', kind: 'golem', hp: [51, 60], tier: 2, elite: true,
    blurb: 'Copper bones, cathedral patience.',
    moves: [
      { kind: 'attack', dmg: 12, weight: 3, label: 'Bell Toll Fist' },
      { kind: 'attack', dmg: 7, hits: 2, weight: 2, label: 'Twin Pistons' },
      { kind: 'buff', might: 2, block: 8, weight: 1, label: 'Oxidize' },
    ],
  },
  pruningsaint: {
    name: 'The Pruning Saint', kind: 'saint', hp: [48, 56], tier: 2, elite: true,
    blurb: 'She cut the spire\'s heart out, to save it.',
    moves: [
      { kind: 'attack', dmg: 8, hits: 2, weight: 2, label: 'Confession Cuts' },
      { kind: 'debuff', weak: 2, vuln: 1, weight: 2, label: 'Absolution Denied' },
      { kind: 'attack', dmg: 15, weight: 2, label: 'Final Snip' },
      { kind: 'defend', block: 12, weight: 1, label: 'Halo of Shears' },
    ],
  },
  heart: {
    name: 'The Verdigris Heart', kind: 'heart', hp: [126, 126], tier: 3, boss: true,
    blurb: 'The spire\'s drowned heart, still beating out of habit.',
    moves: [
      { kind: 'attack', dmg: 11, hits: 2, weight: 2, label: 'Systole, Diastole' },
      { kind: 'attack', dmg: 19, weight: 2, label: 'Flood Pulse' },
      { kind: 'debuff', blight: 4, weak: 1, weight: 1, label: 'Black Sap' },
      { kind: 'buff', might: 2, block: 16, weight: 1, label: 'Calcify' },
    ],
  },
};

/** Encounter tables by map depth (floor 1..12). */
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['heart'];
  if (kind === 'elite') return [rng.pick(['verdigrisgolem', 'pruningsaint'])];
  const early = [['rustmoth'], ['cinderwisp', 'cinderwisp'], ['glassbeetle'], ['pollendrifter', 'rustmoth'], ['brinehusk']];
  const mid = [['brinehusk', 'rustmoth'], ['glassbeetle', 'pollendrifter'], ['siltrevenant'], ['cinderwisp', 'cinderwisp', 'rustmoth'], ['mirrorgardener']];
  const late = [['siltrevenant', 'pollendrifter'], ['mirrorgardener', 'cinderwisp'], ['brinehusk', 'glassbeetle'], ['siltrevenant', 'rustmoth', 'rustmoth']];
  if (floor <= 3) return rng.pick(early);
  if (floor <= 7) return rng.pick(mid);
  return rng.pick(late);
}

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', text: 'Start each combat with 6 Block.', hook: 'combatBlock', value: 6 },
  { id: 'ember-lantern', name: 'Ember Lantern', icon: 'lantern', text: 'Draw 1 extra card on the first turn of combat.', hook: 'firstDraw', value: 1 },
  { id: 'copper-kettle', name: 'Copper Kettle', icon: 'kettle', text: 'Gain 1 extra Energy on the first turn of combat.', hook: 'firstEnergy', value: 1 },
  { id: 'thorn-circlet', name: 'Thorn Circlet', icon: 'circlet', text: 'Start each combat with 2 Thorns.', hook: 'combatThorns', value: 2 },
  { id: 'gilded-shears', name: 'Gilded Shears', icon: 'shears', text: 'Gain 25% more Gold from combat.', hook: 'goldBonus', value: 0.25 },
  { id: 'mossheart', name: 'Mossheart', icon: 'mossheart', text: 'Heal 3 HP after each combat.', hook: 'healAfter', value: 3 },
  { id: 'sun-catcher', name: 'Sun Catcher', icon: 'sun', text: 'Start each combat with 1 Might.', hook: 'combatMight', value: 1 },
  { id: 'flood-bell', name: 'Flood Bell', icon: 'bell', text: 'Enemies start combat with 1 Vulnerable.', hook: 'enemyVuln', value: 1 },
  { id: 'seed-vault', name: 'Seed Vault', icon: 'vault', text: 'Card rewards offer 4 cards instead of 3.', hook: 'rewardCards', value: 4 },
  { id: 'glass-slipper', name: 'Glass Slipper', icon: 'slipper', text: 'The first Attack each combat deals double damage.', hook: 'firstAttackDouble', value: 1 },
  { id: 'verdigris-key', name: 'Verdigris Key', icon: 'key', text: 'Rest sites also heal you for 10 HP when you upgrade.', hook: 'restBonus', value: 10 },
  { id: 'wren-feather', name: 'Wren Feather', icon: 'feather', text: 'Gain 8 Max HP. (On pickup.)', hook: 'maxHp', value: 8 },
];

export const POTIONS = [
  { id: 'ember-draught', name: 'Ember Draught', icon: 'flask-red', text: 'Deal 12 damage to a random enemy.', fx: { dmgRandom: 12 } },
  { id: 'glass-tonic', name: 'Glass Tonic', icon: 'flask-blue', text: 'Gain 12 Block.', fx: { block: 12 } },
  { id: 'sap-elixir', name: 'Sap Elixir', icon: 'flask-green', text: 'Heal 10 HP.', fx: { heal: 10 } },
  { id: 'storm-phial', name: 'Storm Phial', icon: 'flask-gold', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'blight-ink', name: 'Blight Ink', icon: 'flask-violet', text: 'Apply 8 Blight to ALL enemies.', fx: { blight: 8, aoe: 1 } },
  { id: 'might-mead', name: 'Might Mead', icon: 'flask-amber', text: 'Gain 2 Might this combat.', fx: { might: 2 } },
];

export const EVENTS = [
  {
    id: 'drowned-choir', title: 'The Drowned Choir',
    body: 'Behind a grille of green copper, something sings in harmony with the dripping water. A collection plate floats past, quite full.',
    choices: [
      { label: 'Take the offering', detail: 'Gain 60 Gold. The singing stops, pointedly.', fx: { gold: 60 } },
      { label: 'Sing along', detail: 'Heal 12 HP. You knew the words, somehow.', fx: { heal: 12 } },
      { label: 'Leave quietly', detail: 'Nothing happens. Probably.', fx: {} },
    ],
  },
  {
    id: 'glass-orchard', title: 'The Glass Orchard',
    body: 'Fruit of blown glass hangs from iron branches. One apple is warm. One is humming. One is watching you back.',
    choices: [
      { label: 'Eat the warm apple', detail: 'Gain 6 Max HP.', fx: { maxHp: 6 } },
      { label: 'Eat the humming apple', detail: 'Upgrade a random card in your deck.', fx: { upgradeRandom: 1 } },
      { label: 'Pocket the watching apple', detail: 'Gain a random relic. It keeps watching.', fx: { relic: 1 } },
    ],
  },
  {
    id: 'flooded-vault', title: 'The Flooded Vault',
    body: 'A strongbox sits in black water, chained to a statue of the first Thornwright. The water is very cold, and something brushes your ankle.',
    choices: [
      { label: 'Dive for it', detail: 'Lose 8 HP. Gain 110 Gold.', fx: { hp: -8, gold: 110 } },
      { label: 'Pry the chain', detail: 'Gain a random potion and 30 Gold.', fx: { potion: 1, gold: 30 } },
      { label: 'Walk away dry', detail: 'Heal 5 HP out of sheer smugness.', fx: { heal: 5 } },
    ],
  },
  {
    id: 'pruning-shrine', title: 'Shrine of the Pruning',
    body: 'A stone hand holds out shears the size of a door. An inscription: "WHAT IS CUT, GROWS."',
    choices: [
      { label: 'Offer a memory', detail: 'Remove a random card from your deck.', fx: { removeRandom: 1 } },
      { label: 'Offer blood', detail: 'Lose 6 HP. Gain 2 Might in your next combat... permanently, as a relic of resolve: gain Sun Catcher if unowned, else 50 Gold.', fx: { hp: -6, relicOrGold: 50 } },
      { label: 'Bow and pass', detail: 'Nothing happens.', fx: {} },
    ],
  },
];
