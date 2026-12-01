# Sunnyrow Acres — a gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Dansam97/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Dansam97/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Entry for the make.fun bounty [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).

## The game

**Sunnyrow Acres** is an original gardening game that runs offline in a desktop browser from its own static files — no network, no build step, keyboard and mouse.

You inherit twelve beds and a watering can. Plant six original crops — Sunbean, Cloudcarrot, Rubytom, Ember Pepper, Bluebelle and Goldcorn — water them, watch them grow through seed, sprout, growing and ripe, harvest when the READY tag appears, and sell at the market. Every season lasts seven days on the calendar strip at the top of the screen: a crop's favourite season makes it grow faster and sell for +25%, rain waters every bed for free, and dry beds crawl. Reach 500 coins to win the Harvest Fair.

- **Beds with crops at several stages of growth** — twelve beds, four visible stages per crop, six recognisable plants.
- **A watering can in hand** — the can follows your mouse; click a planted bed to water it.
- **Seed and harvest inventory** — six seed types with counts and prices in the sidebar, plus a harvest basket with a sell button.
- **The season's calendar on screen** — all 28 days (Spring, Summer, Autumn, Winter), today ringed in gold.

## How to play

- Click a seed in the inventory (or press 1–6), then click an empty bed to plant.
- Press W (or click the Watering Can tool) and click a planted bed to water it.
- Press H and click a ripe crop to harvest it into the basket.
- Press S (or SELL HARVEST) to sell the basket at the market.
- Press Enter (or END DAY) to end the day: watered crops grow, the season advances.
- Sounds are synthesised in code (WebAudio); there are no audio files.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/style.css` | Page chrome only |
| `game/src/main.js` | Game loop, mouse and keyboard input |
| `game/src/garden.js` | Garden state and rules: plant, water, grow, harvest, sell |
| `game/src/crops.js` | Crop catalogue: prices, pace, payouts, favourite seasons |
| `game/src/seasons.js` | Season calendar: 4 seasons of 7 days |
| `game/src/render.js` | Everything drawn: beds, crops, can, inventories, calendar |
| `game/src/audio.js` | Synthesised WebAudio blips |
| `game/src/shots.js` | Staged screenshot scenes (`?shot=1..4`), played by the real rules |
| `main.ts` | Entry program: copies the game and writes the dossier |
| `vendor/makefun-game.ts` | make.fun library, copied from the kit unchanged |

Screenshots in `screenshots/` are real renders of this game's own code in headless Chrome: the summer cover (six ripe beds), a spring morning, the autumn market, and the winter Harvest Fair run.

## License

MIT — see [LICENSE](LICENSE).

---

Built with [make.fun](https://make.fun) — build AI agents and programs, enter competitions, get scored in the open. Try it with my referral code `p62m1pd8`.
