// All art in The Verdigris Spire is generated here as inline SVG: card paintings,
// enemy figures, the Thornwright herself, relic and intent icons, and the spire
// backdrop. No image files, no network — gradients and paths only.

let uid = 0;
const gid = () => `g${++uid}`;

const PALETTES = {
  attack: ['#3a1408', '#8a2f12', '#e8763a', '#ffd9a0'],
  skill: ['#06222b', '#0e4d5c', '#2fa3a0', '#c8f4e4'],
  power: ['#1d0f33', '#4b2a7a', '#9a6ae0', '#ecd9ff'],
};
const RARITY_GLOW = { starter: '#9db8a4', common: '#c9d6c5', uncommon: '#57c8d8', rare: '#f2c14e' };

/** A small painted scene for a card, keyed by its art motif. */
export function cardArt(card) {
  const [deep, mid, bright, pale] = PALETTES[card.type];
  const a = gid(); const b = gid();
  const motif = MOTIFS[card.art] || MOTIFS.thorn;
  return `<svg viewBox="0 0 200 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${mid}"/><stop offset="0.55" stop-color="${deep}"/><stop offset="1" stop-color="#0a0f0c"/>
      </linearGradient>
      <radialGradient id="${b}" cx="0.5" cy="0.38" r="0.75">
        <stop offset="0" stop-color="${pale}" stop-opacity="0.85"/><stop offset="0.45" stop-color="${bright}" stop-opacity="0.35"/><stop offset="1" stop-color="${bright}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="200" height="128" fill="url(#${a})"/>
    <rect width="200" height="128" fill="url(#${b})"/>
    ${backdropArches(mid, bright)}
    ${motif(bright, pale, mid)}
    <rect width="200" height="128" fill="none" stroke="${RARITY_GLOW[card.rarity]}" stroke-opacity="0.25"/>
  </svg>`;
}

function backdropArches(mid, bright) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const x = 8 + i * 46;
    s += `<path d="M${x} 128 V58 Q${x + 17} 26 ${x + 34} 58 V128" fill="none" stroke="${bright}" stroke-opacity="0.16" stroke-width="5"/>`;
  }
  s += `<path d="M0 112 Q50 100 100 110 T200 106 V128 H0 Z" fill="#000" fill-opacity="0.35"/>`;
  for (let i = 0; i < 14; i++) {
    const x = (i * 53) % 200; const y = 14 + ((i * 37) % 70);
    s += `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.7}" fill="${bright}" fill-opacity="0.5"/>`;
  }
  return s;
}

const thornShape = (bright, pale) =>
  `<path d="M100 118 C96 84 104 52 96 20 C112 44 116 78 108 118 Z" fill="${bright}"/>
   <path d="M100 92 L74 72 L98 78 Z M102 66 L128 46 L104 54 Z M99 44 L80 28 L98 34 Z" fill="${pale}"/>
   <circle cx="97" cy="18" r="6" fill="${pale}"/>`;

const MOTIFS = {
  thorn: thornShape,
  shear: (b, p) => `<g stroke="${p}" stroke-width="7" stroke-linecap="round"><path d="M58 18 L138 104"/><path d="M142 18 L62 104"/></g><circle cx="100" cy="61" r="8" fill="${b}"/><circle cx="52" cy="112" r="13" fill="none" stroke="${b}" stroke-width="6"/><circle cx="148" cy="112" r="13" fill="none" stroke="${b}" stroke-width="6"/>`,
  whip: (b, p) => `<path d="M26 108 C70 30 120 128 168 34" fill="none" stroke="${b}" stroke-width="8" stroke-linecap="round"/><path d="M70 66 l-16-6 12 14 M122 84 l16-8-6 16 M152 52 l16-4-10 14" fill="${p}"/>`,
  sap: (b, p) => `<path d="M100 14 C118 44 132 62 132 84 a32 30 0 1 1 -64 0 C68 62 82 44 100 14Z" fill="${b}" fill-opacity="0.9"/><ellipse cx="86" cy="78" rx="9" ry="16" fill="${p}" fill-opacity="0.7"/>`,
  seed: (b, p) => `<ellipse cx="100" cy="84" rx="30" ry="38" fill="${b}"/><path d="M100 52 C96 34 82 26 66 28 C72 44 86 52 100 52 C114 52 128 44 134 28 C118 26 104 34 100 52Z" fill="${p}"/><path d="M100 58 V112" stroke="#0a0f0c" stroke-opacity="0.35" stroke-width="4"/>`,
  glass: (b, p) => `<path d="M100 12 L152 34 V74 C152 102 128 116 100 124 C72 116 48 102 48 74 V34 Z" fill="${b}" fill-opacity="0.55" stroke="${p}" stroke-width="4"/><path d="M100 12 V124 M48 62 H152" stroke="${p}" stroke-opacity="0.6" stroke-width="3"/>`,
  moss: (b, p) => `<path d="M34 112 a34 30 0 0 1 40-34 a40 36 0 0 1 62-6 a30 28 0 0 1 30 40Z" fill="${b}"/><circle cx="74" cy="74" r="7" fill="${p}"/><circle cx="118" cy="62" r="5" fill="${p}"/><circle cx="140" cy="86" r="6" fill="${p}"/>`,
  dew: (b, p) => [62, 100, 138].map((x, i) => `<path d="M${x} ${22 + i * 8} C${x + 13} ${48 + i * 8} ${x + 20} ${60 + i * 8} ${x + 20} ${76 + i * 8} a20 19 0 1 1 -40 0 C${x - 20} ${60 + i * 8} ${x - 13} ${48 + i * 8} ${x} ${22 + i * 8}Z" fill="${b}" fill-opacity="${0.65 + i * 0.15}"/>`).join(''),
  spore: (b, p) => `<path d="M52 84 a48 40 0 0 1 96 0Z" fill="${b}"/><rect x="90" y="82" width="20" height="34" rx="8" fill="${p}"/><circle cx="78" cy="62" r="6" fill="${p}"/><circle cx="116" cy="52" r="8" fill="${p}"/><circle cx="128" cy="72" r="5" fill="${p}"/>`,
  bell: (b, p) => `<path d="M100 16 a10 10 0 1 1 .1 0 M64 96 C64 58 76 34 100 34 C124 34 136 58 136 96 L146 108 H54Z" fill="${b}"/><circle cx="100" cy="116" r="8" fill="${p}"/><path d="M84 44 l14 20 l-10 14 l16 18" fill="none" stroke="#0a0f0c" stroke-opacity="0.5" stroke-width="4"/>`,
  root: (b, p) => `<path d="M100 10 V56 M100 56 C80 74 56 78 38 104 M100 56 C92 82 96 98 84 120 M100 56 C120 74 144 78 162 104 M100 56 C108 82 104 98 116 120" fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round"/><path d="M100 34 C84 20 66 18 54 26 C64 40 84 44 100 34 C116 44 136 40 146 26 C134 18 116 20 100 34Z" fill="${p}"/>`,
  flame: (b, p) => `<path d="M100 8 C112 36 140 52 140 84 a40 36 0 1 1 -80 0 C60 58 84 44 88 22 C96 34 100 40 104 46 C102 32 100 20 100 8Z" fill="${b}"/><path d="M100 58 C110 74 120 82 120 96 a20 18 0 1 1 -40 0 C80 82 92 74 100 58Z" fill="${p}"/>`,
  ironwood: (b, p) => `<rect x="88" y="30" width="24" height="88" rx="8" fill="${b}"/><path d="M100 30 C84 12 60 10 46 20 C58 36 82 40 100 30 C118 40 142 36 154 20 C140 10 116 12 100 30Z" fill="${p}"/><path d="M94 44 V104 M106 44 V104" stroke="#0a0f0c" stroke-opacity="0.4" stroke-width="4"/>`,
  pollen: (b, p) => Array.from({ length: 22 }, (_, i) => `<circle cx="${30 + (i * 67) % 145}" cy="${20 + (i * 41) % 88}" r="${3 + (i % 4)}" fill="${i % 3 ? b : p}" fill-opacity="0.85"/>`).join(''),
  bloom: (b, p) => Array.from({ length: 6 }, (_, i) => `<ellipse cx="100" cy="38" rx="17" ry="32" fill="${b}" transform="rotate(${i * 60} 100 72)"/>`).join('') + `<circle cx="100" cy="72" r="15" fill="${p}"/>`,
  lance: (b, p) => `<path d="M100 6 L118 52 L104 52 L108 122 H92 L96 52 L82 52Z" fill="${p}"/><path d="M100 6 L118 52 H100Z" fill="${b}"/>`,
  wall: (b, p) => `<path d="M30 118 V52 Q100 6 170 52 V118Z" fill="${b}" fill-opacity="0.4" stroke="${p}" stroke-width="4"/><path d="M65 118 V40 M100 118 V28 M135 118 V40 M30 84 H170" stroke="${p}" stroke-opacity="0.55" stroke-width="3"/>`,
  mantle: (b, p) => `<path d="M100 10 L140 40 L128 118 L100 104 L72 118 L60 40Z" fill="${b}"/>` + [52, 78, 104].map((y) => `<path d="M64 ${y} l-18-8 8 18 M136 ${y} l18-8-8 18" fill="${p}"/>`).join(''),
  sun: (b, p) => `<circle cx="100" cy="64" r="30" fill="${p}"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M100 14 L106 34 H94Z" fill="${b}" transform="rotate(${i * 30} 100 64)"/>`).join(''),
  roots: (b, p) => MOTIFS.root(b, p),
  carrion: (b, p) => MOTIFS.bloom(b, p) + `<circle cx="100" cy="72" r="8" fill="#0a0f0c"/><path d="M52 112 q12-10 24 0 M124 112 q12-10 24 0" stroke="${p}" stroke-width="4" fill="none"/>`,
  moth: (b, p) => `<ellipse cx="58" cy="56" rx="42" ry="24" fill="${b}" transform="rotate(-24 58 56)"/><ellipse cx="142" cy="56" rx="42" ry="24" fill="${b}" transform="rotate(24 142 56)"/><ellipse cx="100" cy="70" rx="13" ry="40" fill="${p}"/><circle cx="58" cy="52" r="8" fill="${p}"/><circle cx="142" cy="52" r="8" fill="${p}"/>`,
  brine: (b, p) => `<path d="M0 66 Q25 44 50 66 T100 66 T150 66 T200 66 V128 H0Z" fill="${b}" fill-opacity="0.8"/><path d="M0 88 Q25 68 50 88 T100 88 T150 88 T200 88" fill="none" stroke="${p}" stroke-width="5"/>`,
  knife: (b, p) => `<path d="M138 10 C120 44 96 72 60 92 L76 108 C104 84 128 52 146 22Z" fill="${p}"/><rect x="40" y="92" width="34" height="14" rx="6" fill="${b}" transform="rotate(38 57 99)"/>`,
  nightmoth: (b, p) => MOTIFS.moth(b, p) + `<path d="M164 14 a20 20 0 1 0 12 34 a16 16 0 1 1 -12-34Z" fill="${p}"/>`,
  trellis: (b, p) => `<path d="M50 118 L100 14 L150 118 M38 84 H162 M56 50 H144" stroke="${b}" stroke-width="7" fill="none"/><path d="M50 118 C80 84 120 96 150 40" stroke="${p}" stroke-width="5" fill="none"/>`,
  amber: (b, p) => `<path d="M100 8 L152 40 L140 104 L100 124 L60 104 L48 40Z" fill="${b}" fill-opacity="0.75" stroke="${p}" stroke-width="3"/><ellipse cx="100" cy="68" rx="12" ry="20" fill="#0a0f0c" fill-opacity="0.55"/>`,
  sunder: (b, p) => `<path d="M100 4 L116 64 L100 52 L88 124 L76 60 L60 84 L84 30Z" fill="${p}"/><path d="M30 118 L76 84 M170 118 L118 80" stroke="${b}" stroke-width="7"/>`,
  pruning: (b, p) => MOTIFS.shear(b, p),
  cathedral: (b, p) => MOTIFS.wall(b, p) + `<circle cx="100" cy="56" r="17" fill="none" stroke="${p}" stroke-width="4"/><path d="M100 39 V73 M83 56 H117" stroke="${p}" stroke-width="3"/>`,
  cataclysm: (b, p) => MOTIFS.spore(b, p) + Array.from({ length: 16 }, (_, i) => `<circle cx="${24 + (i * 47) % 155}" cy="${16 + (i * 29) % 60}" r="${2.5 + (i % 3)}" fill="${p}"/>`).join(''),
  requiem: (b, p) => `<path d="M100 118 C92 88 94 58 100 30 C106 58 108 88 100 118Z" fill="${b}"/><path d="M100 44 C76 30 54 34 42 52 C60 64 86 60 100 44 C114 60 140 64 158 52 C146 34 124 30 100 44Z" fill="${p}"/><circle cx="100" cy="24" r="7" fill="${p}"/>`,
  flood: (b, p) => MOTIFS.brine(b, p) + `<rect x="82" y="8" width="36" height="58" fill="${p}" fill-opacity="0.5"/>`,
  ages: (b, p) => MOTIFS.seed(b, p) + `<circle cx="100" cy="72" r="52" fill="none" stroke="${p}" stroke-width="3" stroke-dasharray="6 8"/>`,
  mirror: (b, p) => `<ellipse cx="100" cy="58" rx="38" ry="48" fill="${b}" fill-opacity="0.6" stroke="${p}" stroke-width="5"/><path d="M78 88 L118 28" stroke="${p}" stroke-width="7" stroke-opacity="0.7"/><rect x="92" y="106" width="16" height="16" fill="${p}"/>`,
};

/** The Thornwright: cloaked, shears in hand, lantern at her hip. */
export function heroArt() {
  const a = gid();
  return `<svg viewBox="0 0 220 300" aria-hidden="true">
    <defs><linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#35755c"/><stop offset="0.55" stop-color="#1a4636"/><stop offset="1" stop-color="#0b211b"/>
    </linearGradient></defs>
    <ellipse cx="110" cy="290" rx="74" ry="10" fill="#000" fill-opacity="0.45"/>
    <path d="M110 26 C66 40 52 96 58 158 L44 282 L74 268 L92 284 L110 270 L128 284 L146 268 L176 282 L162 158 C168 96 154 40 110 26Z" fill="url(#${a})"/>
    <path d="M110 26 C78 38 66 78 70 124 L150 124 C154 78 142 38 110 26Z" fill="#0e2a22"/>
    <path d="M84 66 C84 44 136 44 136 66 L134 108 C126 124 94 124 86 108Z" fill="#e8c39a"/>
    <path d="M82 74 C80 40 140 40 138 74 C130 56 90 56 82 74Z" fill="#4a2c18"/>
    <path d="M84 66 q-4 34 4 52 M136 66 q4 34-4 52" stroke="#4a2c18" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="99" cy="84" r="3.4" fill="#20140c"/><circle cx="121" cy="84" r="3.4" fill="#20140c"/>
    <path d="M102 100 Q110 106 118 100" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="90" cy="94" r="5" fill="#d8404f" fill-opacity="0.28"/><circle cx="130" cy="94" r="5" fill="#d8404f" fill-opacity="0.28"/>
    <path d="M78 122 Q110 140 142 122 L146 146 Q110 162 74 146Z" fill="#c9973f"/>
    <path d="M76 146 L144 146 L152 214 L68 214Z" fill="#123128"/>
    <path d="M68 196 H152 L154 214 H66Z" fill="#2a1c0e"/>
    <rect x="100" y="196" width="20" height="18" rx="3" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
    <path d="M74 152 C52 168 44 192 50 214" stroke="#1a4636" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle cx="51" cy="218" r="9" fill="#e8c39a"/>
    <g><path d="M51 222 v8" stroke="#c9973f" stroke-width="4"/>
    <rect x="33" y="230" width="36" height="46" rx="8" fill="#2a1c0e" stroke="#c9973f" stroke-width="3.5"/>
    <circle cx="51" cy="253" r="21" fill="#ffb84e" fill-opacity="0.35"/>
    <circle cx="51" cy="253" r="11" fill="#ffd9a0"/></g>
    <path d="M146 152 C168 164 178 186 176 208" stroke="#1a4636" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle cx="176" cy="212" r="9" fill="#e8c39a"/>
    <g stroke="#e6efe8" stroke-width="6.5" stroke-linecap="round"><path d="M176 212 L206 262"/><path d="M192 204 L168 256"/></g>
    <circle cx="182" cy="232" r="5.5" fill="#c9973f"/>
    <path d="M86 214 L82 272 M134 214 L138 272" stroke="#0b211b" stroke-width="17" stroke-linecap="round"/>
    <path d="M84 40 q-20-20-40-14 q12 20 40 14 M136 40 q20-20 40-14 q-12 20-40 14" fill="#57a773"/>
  </svg>`;
}

const FOE_BODY = {
  moth: (c, p) => `<ellipse cx="52" cy="86" rx="56" ry="32" fill="${c}" transform="rotate(-26 52 86)"/><ellipse cx="168" cy="86" rx="56" ry="32" fill="${c}" transform="rotate(26 168 86)"/><ellipse cx="66" cy="140" rx="40" ry="22" fill="${c}" fill-opacity="0.75" transform="rotate(20 66 140)"/><ellipse cx="154" cy="140" rx="40" ry="22" fill="${c}" fill-opacity="0.75" transform="rotate(-20 154 140)"/><ellipse cx="110" cy="116" rx="24" ry="62" fill="${p}"/><circle cx="52" cy="80" r="11" fill="#ffd9a0"/><circle cx="168" cy="80" r="11" fill="#ffd9a0"/>`,
  husk: (c, p) => `<path d="M110 26 C66 40 52 92 60 150 L48 238 Q110 220 172 238 L160 150 C168 92 154 40 110 26Z" fill="${c}"/><circle cx="110" cy="76" r="30" fill="${p}"/><path d="M60 150 C34 168 28 200 36 226 M160 150 C186 168 192 200 184 226" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/>`,
  wisp: (c, p) => `<path d="M110 14 C128 58 166 84 166 136 a56 54 0 1 1 -112 0 C54 88 92 58 98 30 C106 48 110 54 114 62 C112 44 110 28 110 14Z" fill="${c}"/><path d="M110 92 C124 116 136 128 136 150 a26 24 0 1 1 -52 0 C84 128 98 116 110 92Z" fill="${p}"/>`,
  beetle: (c, p) => `<ellipse cx="110" cy="138" rx="72" ry="84" fill="${c}"/><path d="M110 56 V220" stroke="#0a0f0c" stroke-opacity="0.45" stroke-width="6"/><path d="M52 96 q58-30 116 0 M44 150 q66-26 132 0" stroke="${p}" stroke-opacity="0.6" stroke-width="5" fill="none"/><path d="M84 58 C70 34 50 24 34 28 M136 58 C150 34 170 24 186 28" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  drifter: (c, p) => `<path d="M40 108 a70 58 0 0 1 140 0Z" fill="${c}"/><rect x="94" y="104" width="32" height="76" rx="14" fill="${p}"/><circle cx="76" cy="76" r="10" fill="${p}"/><circle cx="128" cy="58" r="13" fill="${p}"/><circle cx="146" cy="92" r="8" fill="${p}"/><path d="M66 196 q14 22 30 4 M118 200 q16 18 30-2" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  revenant: (c, p) => `<path d="M110 20 C62 36 48 96 58 156 L40 244 Q76 222 96 246 Q112 220 128 246 Q148 220 180 244 L162 156 C172 96 158 36 110 20Z" fill="${c}" fill-opacity="0.92"/><circle cx="110" cy="72" r="28" fill="${p}" fill-opacity="0.85"/><path d="M58 150 C30 170 22 204 30 232 M162 150 C190 170 198 204 190 232" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round"/>`,
  mirror: (c, p) => `<ellipse cx="110" cy="104" rx="62" ry="86" fill="${c}" fill-opacity="0.75" stroke="${p}" stroke-width="7"/><path d="M72 162 L146 48" stroke="${p}" stroke-width="11" stroke-opacity="0.65"/><path d="M110 190 L92 246 H128Z" fill="${c}"/><g stroke="${p}" stroke-width="6" stroke-linecap="round"><path d="M168 176 L202 226"/><path d="M190 168 L164 220"/></g>`,
  golem: (c, p) => `<rect x="52" y="66" width="116" height="128" rx="26" fill="${c}"/><rect x="76" y="18" width="68" height="58" rx="18" fill="${c}"/><rect x="14" y="82" width="40" height="108" rx="18" fill="${c}"/><rect x="166" y="82" width="40" height="108" rx="18" fill="${c}"/><rect x="66" y="194" width="34" height="54" rx="12" fill="${c}"/><rect x="120" y="194" width="34" height="54" rx="12" fill="${c}"/><circle cx="110" cy="128" r="24" fill="${p}"/><path d="M64 96 h92 M64 164 h92" stroke="#0a0f0c" stroke-opacity="0.35" stroke-width="6"/>`,
  saint: (c, p) => `<path d="M110 40 C72 56 60 112 66 168 L54 248 Q110 232 166 248 L154 168 C160 112 148 56 110 40Z" fill="${c}"/><circle cx="110" cy="88" r="27" fill="${p}"/><ellipse cx="110" cy="44" rx="42" ry="11" fill="none" stroke="#f2c14e" stroke-width="6"/><g stroke="#dfe9e2" stroke-width="6" stroke-linecap="round"><path d="M160 158 L198 216"/><path d="M184 150 L154 210"/><path d="M60 158 L22 216"/><path d="M36 150 L66 210"/></g>`,
  heart: (c, p) => `<path d="M110 236 C40 176 22 118 40 76 C56 38 104 34 110 72 C116 34 164 38 180 76 C198 118 180 176 110 236Z" fill="${c}"/><path d="M110 72 C96 110 100 156 88 196 M110 72 C128 104 124 140 138 176" stroke="${p}" stroke-width="7" fill="none" stroke-opacity="0.8"/><path d="M76 44 C66 22 48 12 32 16 M144 44 C154 22 172 12 188 16" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="110" cy="118" r="17" fill="${p}"/>`,
};
const FOE_COLORS = {
  moth: ['#8a5a2b', '#5c3a17'], husk: ['#3d5a4c', '#9db8a4'], wisp: ['#e8763a', '#ffd9a0'],
  beetle: ['#2fa3a0', '#c8f4e4'], drifter: ['#7a9a3d', '#e6f0c0'], revenant: ['#3a6b8a', '#bfe0f2'],
  mirror: ['#9a6ae0', '#ecd9ff'], golem: ['#2e7d6b', '#f2c14e'], saint: ['#e8e2d4', '#c9b896'],
  heart: ['#7a1f2b', '#e8763a'],
};

/** A full enemy figure with glowing eyes, sized by its tier. */
export function enemyArt(enemy) {
  const [body, accent] = FOE_COLORS[enemy.kind] || FOE_COLORS.husk;
  const a = gid();
  const eyes = enemy.kind === 'wisp' || enemy.kind === 'heart' ? '' :
    `<circle cx="96" cy="${enemy.kind === 'beetle' ? 96 : 82}" r="5" fill="#ffe9a8"/><circle cx="124" cy="${enemy.kind === 'beetle' ? 96 : 82}" r="5" fill="#ffe9a8"/>`;
  return `<svg viewBox="0 0 220 260" aria-hidden="true">
    <defs><radialGradient id="${a}" cx="0.5" cy="0.42" r="0.72">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.4"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient></defs>
    <ellipse cx="110" cy="128" rx="104" ry="118" fill="url(#${a})"/>
    <ellipse cx="110" cy="248" rx="76" ry="10" fill="#000" fill-opacity="0.5"/>
    ${(FOE_BODY[enemy.kind] || FOE_BODY.husk)(body, accent)}
    ${eyes}
  </svg>`;
}

/** Small glyphs: intents, statuses, map nodes, relics, potions, resources. */
export function icon(name, size = 20) {
  const paths = {
    sword: '<path d="M4 20 L16 8 M14 4 l6 6-4 1-3-3Z M3 15 l6 6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    shield: '<path d="M12 3 L20 6 V12 C20 17 16.5 20 12 21.5 C7.5 20 4 17 4 12 V6Z" fill="currentColor"/>',
    buff: '<path d="M12 3 L21 19 H3Z" fill="currentColor"/>',
    debuff: '<path d="M12 21 L3 5 H21Z" fill="currentColor"/>',
    unknown: '<text x="12" y="18" font-size="16" text-anchor="middle" fill="currentColor" font-weight="bold">?</text>',
    heart: '<path d="M12 20 C4 14 3 9 6 6 C8.5 3.8 12 5 12 8 C12 5 15.5 3.8 18 6 C21 9 20 14 12 20Z" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="currentColor"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#7a5510" stroke-width="2"/>',
    energy: '<path d="M13 2 L4 14 H11 L9 22 L20 9 H13Z" fill="currentColor"/>',
    deck: '<rect x="5" y="3" width="13" height="18" rx="2.5" fill="currentColor"/><rect x="8" y="6" width="13" height="18" rx="2.5" fill="currentColor" fill-opacity="0.55"/>',
    blight: '<path d="M12 3 C15 8 18 11 18 15 a6 6 0 1 1 -12 0 C6 11 9 8 12 3Z" fill="currentColor"/>',
    vuln: '<path d="M12 3 L14 9 L20 9 L15 13 L17 20 L12 16 L7 20 L9 13 L4 9 L10 9Z" fill="currentColor"/>',
    weak: '<path d="M5 5 q7 6 14 0 q-2 9-7 14 q-5-5-7-14Z" fill="currentColor"/>',
    might: '<path d="M6 21 V10 a6 6 0 0 1 12 0 V21 h-4 V12 h-4 v9Z" fill="currentColor"/>',
    thorns: '<path d="M12 2 L15 12 L22 8 L16 15 L21 21 L12 17 L3 21 L8 15 L2 8 L9 12Z" fill="currentColor"/>',
    combat: '<path d="M4 20 L16 8 M20 20 L8 8 M14 4 l6 6-4 1-3-3Z M10 4 L4 10 l4 1 3-3Z" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    elite: '<path d="M12 2 L15 8 L21 7 L17 12 L19 19 L12 15 L5 19 L7 12 L3 7 L9 8Z" fill="currentColor"/>',
    rest: '<path d="M12 3 C14 8 19 10 19 15 a7 7 0 1 1 -14 0 C5 10 10 8 12 3Z" fill="currentColor"/>',
    shop: '<path d="M4 7 h16 l-2 12 H6Z M8 7 a4 4 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    event: '<text x="12" y="19" font-size="18" text-anchor="middle" fill="currentColor" font-weight="bold">?</text>',
    treasure: '<rect x="3" y="9" width="18" height="11" rx="2" fill="currentColor"/><path d="M3 12 h18 M12 9 v11" stroke="#0a0f0c" stroke-opacity="0.4" stroke-width="2.4"/>',
    boss: '<path d="M12 20 C4 14 3 9 6 6 C8.5 3.8 12 5 12 8 C12 5 15.5 3.8 18 6 C21 9 20 14 12 20Z" fill="currentColor"/><path d="M12 8 v8" stroke="#0a0f0c" stroke-opacity="0.5" stroke-width="2"/>',
    compass: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 9 L13 13 L9 15 L11 11Z" fill="currentColor"/>',
    lantern: '<rect x="7" y="6" width="10" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="13" r="3.4" fill="currentColor"/><path d="M9 6 a3 3 0 0 1 6 0" stroke="currentColor" stroke-width="2.2" fill="none"/>',
    kettle: '<path d="M6 20 h12 l-1.5-11 h-9Z M17 12 l4-3 M9 9 a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    circlet: '<ellipse cx="12" cy="13" rx="9" ry="5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M6 10 l-2-4 M12 8 V3 M18 10 l2-4" stroke="currentColor" stroke-width="2.4"/>',
    shears: '<circle cx="6" cy="18" r="3.4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="18" cy="18" r="3.4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 15 L18 4 M16 15 L6 4" stroke="currentColor" stroke-width="2.4"/>',
    mossheart: '<path d="M12 20 C4 14 3 9 6 6 C8.5 3.8 12 5 12 8 C12 5 15.5 3.8 18 6 C21 9 20 14 12 20Z" fill="currentColor"/><path d="M12 8 C10 5 7 4 5 5 C6 8 9 9 12 8Z" fill="#0a0f0c" fill-opacity="0.35"/>',
    sun: '<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 2 v4 M12 18 v4 M2 12 h4 M18 12 h4 M5 5 l3 3 M16 16 l3 3 M19 5 l-3 3 M8 16 l-3 3" stroke="currentColor" stroke-width="2.4"/>',
    bell: '<path d="M6 18 C6 10 8 5 12 5 C16 5 18 10 18 18 L20 20 H4Z" fill="currentColor"/><circle cx="12" cy="22" r="1.8" fill="currentColor"/>',
    vault: '<rect x="4" y="6" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    slipper: '<path d="M3 17 C8 17 12 13 14 8 L18 12 C20 14 21 15 21 17Z" fill="currentColor"/>',
    key: '<circle cx="8" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M11.5 10.5 L20 2 M16 6 l4 1 M13.5 8.5 l3.5 1" stroke="currentColor" stroke-width="2.6"/>',
    feather: '<path d="M20 4 C12 4 5 10 4 20 C14 19 20 12 20 4Z" fill="currentColor"/><path d="M4 20 C8 14 13 9 18 6" stroke="#0a0f0c" stroke-opacity="0.4" stroke-width="2"/>',
    flask: '<path d="M10 3 h4 M11 3 v6 L6 19 a2.4 2.4 0 0 0 2 3.4 h8 A2.4 2.4 0 0 0 18 19 L13 9 V3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 15 h8 l2 4 H6Z" fill="currentColor"/>',
  };
  const body = paths[name] || paths[name.replace(/^flask-.*/, 'flask')] || paths.unknown;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

/** The layered spire interior behind every screen: arches, vines, floodwater. */
export function backdrop(mood = 'spire') {
  const a = gid();
  let arches = '';
  for (let i = 0; i < 7; i++) {
    const x = -40 + i * 205;
    arches += `<path d="M${x} 800 V300 Q${x + 92} 120 ${x + 184} 300 V800" fill="none" stroke="#57a773" stroke-opacity="0.13" stroke-width="26"/>`;
    arches += `<path d="M${x + 30} 800 V330 Q${x + 92} 190 ${x + 154} 330 V800" fill="#0d2b23" fill-opacity="0.55"/>`;
  }
  let vines = '';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % 1280; const len = 70 + ((i * 97) % 210);
    vines += `<path d="M${x} 0 q${(i % 5 - 2) * 14} ${len * 0.55} ${(i % 3 - 1) * 22} ${len}" stroke="#2e6b57" stroke-opacity="0.55" stroke-width="3.5" fill="none"/>`;
    vines += `<ellipse cx="${x + (i % 3 - 1) * 22}" cy="${len}" rx="11" ry="6" fill="#57a773" fill-opacity="0.6" transform="rotate(${i * 37} ${x} ${len})"/>`;
  }
  let motes = '';
  for (let i = 0; i < 46; i++) {
    motes += `<circle cx="${(i * 271) % 1280}" cy="${40 + ((i * 149) % 640)}" r="${1.4 + (i % 3)}" fill="#ffd9a0" fill-opacity="${0.14 + (i % 4) * 0.09}"/>`;
  }
  const tint = mood === 'boss' ? '#3d0f16' : mood === 'map' ? '#0a1f2b' : '#0a2018';
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#123a2e"/><stop offset="0.5" stop-color="${tint}"/><stop offset="1" stop-color="#050d0a"/>
    </linearGradient></defs>
    <rect width="1280" height="800" fill="url(#${a})"/>
    <circle cx="640" cy="210" r="300" fill="#ffd9a0" fill-opacity="0.07"/>
    ${arches}${vines}${motes}
    <path d="M0 726 Q320 700 640 720 T1280 712 V800 H0Z" fill="#071a20" fill-opacity="0.9"/>
    <path d="M0 726 Q320 700 640 720 T1280 712" fill="none" stroke="#2fa3a0" stroke-opacity="0.4" stroke-width="3"/>
  </svg>`;
}
