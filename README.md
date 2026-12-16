# Lantern Row — Spot the Difference

[![badge](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![badge](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Hagai17/spot-difference-dec16/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![badge](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Hagai17/spot-difference-dec16/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A complete spot-the-difference game in the browser: six hand-painted picture
pairs across a lantern-lit night market, a harbor at first light, and a
midnight bakery — then all three again, harder, at festival time.

## How to play

Two near-identical pictures sit side by side. Click a difference in **either**
picture: a green ring marks it on both, the counter of differences remaining
drops, and fast consecutive finds chain a combo streak for bonus points.
Mistakes cost a heart (and five seconds in Blitz mode), hints circle one
hidden change with a lantern glow, and clearing a level banks a time bonus
and up to three stars. Progress, stars and best scores are saved locally.

- **6 levels** — 7 to 10 differences each, rising difficulty
- **3 modes** — Classic, Blitz (half the clock), Zen (no clock, no hearts)
- **Systems** — combo streaks, hint lanterns, hearts, timer bar, level map
  with stars, synthesized WebAudio chimes, mirrored cursor rings
- **Controls** — mouse to click; `H` hint, `P` pause, `R` restart, `M` map,
  `1`–`6` jump to an unlocked level

## Run it

Serve the static game folder and open it in a desktop browser:

    node serve.ts
    # then open http://localhost:8080

Or build the make.fun entry output (game, screenshots, dossier):

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

Everything is original: the scenes are painted procedurally on canvas from
fixed seeds, the sounds are synthesized, and the game makes no network
requests. Source is split by job under `game/src/` — scene painter, level
catalogue, difference engine, scoring/combo, hint system, audio synth, save
state, HUD renderer, and the main game loop.
