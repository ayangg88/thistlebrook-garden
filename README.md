![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ayangg88/thistlebrook-garden/reward.svg)

# 🌿 Thistlebrook Farm

A cozy, complete cottage gardening game for the [make.fun](https://make.fun/c/best-gardening-game-20261201-2200) bounty **"Make the best gardening game"**. Tend twelve beds beside a stream, let the water wheel fill your can, let the ducks eat the pests, turn Thistleberries into jam, and fill the farmers' market orders — grow your purse from 48 coins to 300 across a full year of four seasons.

Play it: open `game/index.html` in a desktop browser — no build step, no network requests, everything is local.

## How to play

- **Plant** — pick a seed in the Seed Pouch (left panel), then click an empty bed. Six crops ripen on different schedules: Sage 3 days, Thistleberry 4, Carrot 5, Sunflower 6, Lavender 7, Pumpkin 8.
- **Water** — the watering can (key `1`) is always in hand. Wet soil grows crops fast; thirsty soil barely grows. Water carries between days, and the stream's water wheel refills your can by +3 every morning.
- **Rain** — rainy days soak every bed for free and refill the can.
- **Pests & ducks** — pests nibble crops and halve their growth; your three ducks each gobble one pest a night.
- **Harvest** — pick crops with the basket (key `3`) when they flash **RIPE!**.
- **Jam** — 3 Thistleberries become 1 jar of jam worth 45 coins, the best coin in the garden.
- **Market** — every 7th day is market day, with three special orders that pay a bonus over the sell price.
- **Seasons** — the calendar at the top tracks all 112 days (Spring → Summer → Autumn → Winter, 28 days each). Each crop loves one season and grows 1.5× faster in it; Lavender is the only crop that loves Winter.
- **Win** — reach 300 coins by Day 112 to earn a golden year.

Keyboard: `1` can · `2` seeds · `3` basket · `4` shovel · `Space` end day · `S` sell basket · `J` make jam · `R` restart.

## What's in the garden

- 12 beds with crops at five growth stages — seed, sprout, growing, blooming, ripe — each crop drawn its own way, with soil-moisture bars and pest warnings on every bed.
- A stream with a turning water wheel, a duck patrol, and weather that changes the game.
- A watering can always in hand with a water gauge, a seed pouch and a harvest basket with prices, and a season calendar on screen.
- A farmers' market with weekly orders and a jam pot, plus tiny synthesized sound effects (WebAudio, no files).

## Files

- `game/index.html` — opens the game.
- `game/crops.js` — the six crops, their schedules, seasons and growth stages.
- `game/soil.js` — the 12 beds, moisture, planting, watering, harvesting and pests.
- `game/stream.js` — seasons, the water wheel, rain and weather.
- `game/market.js` — market orders, selling and jam-making.
- `game/render.js` — draws the whole game from the state.
- `game/audio.js` — tiny synthesized sounds (WebAudio, no files).
- `game/main.js` — game state, input, the day cycle and screenshot staging (`?shot=cover|play|harvest|shop`).
- `game/style.css` — fresh greens, cream and sky blue.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `buildDossier`.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `screenshots/` — real renders of the game's own code in a headless browser.

## Run it locally

Open `game/index.html` in a desktop browser, or serve it:

```sh
python3 -m http.server 8080 --directory game
```

To hand the entry in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Referral

Made with make.fun — referral code `ye9vf8mj`.
