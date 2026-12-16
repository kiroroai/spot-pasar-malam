# Pasar Malam: Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kiroroai/spot-pasar-malam/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kiroroai/spot-pasar-malam/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

Two night-market stalls side by side, and one of them is lying. Pasar
Malam is a spot-the-difference hunt through twenty Indonesian night
market stalls, drawn entirely in canvas code: lantern strings, striped
awnings, sign boards, fruit piles, crates, cats, kites and crowds.

Differences are prop-level and fair: a lantern goes dark, a sign word
changes, a crate loses a mango, a cat turns around. Later stalls hide
more differences (8 rising to 20) in less time per find.

## Play

Serve `game/` with any static server and open `index.html`. No network,
no libraries, no build step.

- Click either picture to mark a difference
- Arrow keys move the reticle, Tab swaps picture, Enter guesses
- H: hint (3 per stall, rings a remaining difference)
- Z: magnifier lens, M: market map, P: pause, R: restart, N: next stall
- S: sound on or off
- Wrong guesses cost 5 seconds and break your streak; streaks pay bonus

## Layout

- `game/src/rng.js` deterministic seeded randomness
- `game/src/props.js` every market prop, drawn with bold poster shapes
- `game/src/scenes.js` the twenty stalls and their difference mutations
- `game/src/state.js` hunt rules: score, streak, hints, clock
- `game/src/render.js` backdrop, panels, HUD, map and overlays
- `game/src/input.js` mouse and keyboard
- `game/src/audio.js` WebAudio blips, no audio files
- `game/src/shots.js` deterministic `?shot=` screenshot states
- `main.ts` copies `game/` and `screenshots/` out and writes the dossier

MIT licensed. Built for the make.fun spot-the-difference competition.
