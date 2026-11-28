# Gobble Run — a turkey escape game

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/firehorse20/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![reward](https://make.fun/badge/turkey-run-game-01/firehorse20/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

One turkey. One farmer. Three stages to freedom. Gobble Run is a side-view escape game for
the make.fun turkey-run-game-01 bounty: the turkey runs the farmyard, hides in the barn, and
dodges the oven and the swinging carving knives in the kitchen, outrunning the farmer who
chases, searches and corners it, to reach the woods and cancel Thanksgiving.

## How it plays

- **Run** with arrow keys or WASD, **jump** with SPACE, **sprint** with SHIFT (stamina drains,
  corn restores it), **duck behind hay bales** with DOWN to break the farmer's line of sight.
- **The farmer** patrols until he spots the turkey, then chases; lose him behind hay or outrun
  him past his sight range. Get caught three times and Thanksgiving dinner is served.
- **Three stages** — Farmyard, The Barn, The Kitchen — each a run to the gate at its far end,
  with fences to jump, traps, hay bales to hide behind, ovens that burn, and carving knives
  swinging from above. Corn is worth 10 points and restores stamina; golden feathers are worth
  50 and refill stamina completely.
- **Score** comes from distance, corn, feathers, stage clears (+250) and escaping (+500). The
  best score is kept in the browser. Sounds are synthesised WebAudio — no audio files.
- Title screen, HUD (score, distance, stage, lives, stamina), pause (P or ESC), and end
  screens for both fates: CAUGHT and ESCAPED, each with a restart.

## Files

- `game/` — the playable game as static files: `index.html` plus ES modules under `game/src/`
  (`config.js` tuning, `world.js` rules and farmer AI, `render.js` drawing and HUD,
  `input.js`, `audio.js` synthesised sound, `shots.js` screenshot scenes, `main.js` loop).
  No dependencies, no network requests, no build step.
- `main.ts` — the entry program (Node 22, standard library only): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts`. It never launches a browser.
- `screenshots/` — four real renders of the game's own code: title, a farmyard run with the
  farmer chasing, the kitchen with its oven, and the ESCAPED end screen.
- `serve.ts` — a tiny static server for local play: `node serve.ts`, then open
  http://localhost:8080.

## Run it

```sh
node serve.ts        # play at http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in (dossier.json + game + screenshots)
```

MIT licensed.
