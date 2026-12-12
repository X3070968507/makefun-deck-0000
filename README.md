# makefun-deck-0000

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/X3070968507/makefun-deck-0000/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/X3070968507/makefun-deck-0000/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**The Verdigris Spire** — an original, complete roguelike deckbuilder for the
desktop browser. The greenhouse tower drowned a century ago, but its heart
still beats at the top. You are Wren, the Thornwright: climb twelve flooded
floors on a branching map of combat, elite, rest, shop, event and treasure
rooms, drafting a card after every victory, until you face the Verdigris
Heart itself. All art is generated inline SVG, all sound is synthesised
WebAudio — no images, no libraries, no network requests.

Features:

- Branching 12-floor map that ends a run: elites guard relics, floor 11 is
  always a campfire, the Heart waits alone at the top
- Turn-based card combat: 3 Energy, a hand of 5, draw/discard/exhaust piles,
  Block, and honest enemy intents telegraphing every foe's next move
- Status effects — Vulnerable, Weak, Blight (poison), Might, Thorns — plus
  Powers that persist through a fight
- 38 original cards (starter/common/uncommon/rare, each with an upgraded +
  form), card rewards (choose 1 of 3, or skip), 12 relics, 6 potions
- Rest sites (heal or forge an upgrade), a shop (buy cards/relics/potions,
  pay to prune your deck), story events with real choices, treasure caches
- Seeded runs (`?seed=anything`), keyboard and mouse, win/lose screens with
  run statistics and your final deck

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Play cards, pick targets, choose rooms and rewards |
| 1–9 | Play the card in that hand slot |
| E / Enter | End turn |
| Esc | Cancel targeting / close overlay |
| D / H / M | Deck view / help / mute |

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. `node main.ts`
copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`)
and writes the `dossier.json` summary with the vendored make.fun library.
Screenshots are real renders of the game's `?shot=start|combat|map|reward`
states (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
