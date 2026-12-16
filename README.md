# Pasar Malam Atlas: 12 Districts, 132 Differences, 3 Tiers

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kiroroai/spot-pasar-malam/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kiroroai/spot-pasar-malam/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

Two pictures of the same night-market street, and one of them is lying.
Pasar Malam Atlas is a spot-the-difference campaign across twelve
Indonesian night market districts, drawn entirely in canvas code: the
Roda Ria ferris wheel, a food row, a games midway, a dangdut stage, a
lantern pier, batik cloth lines, a wooden toy shop, spice pyramids, a
flower garden, a night train platform, a boat harbour and the closing
parade. Each district is its own composition and its own stock, not a
recolor of the last street. Every panel is a crowded street in depth:
a lit skyline behind, stall counters with goods piles and string bulbs
in the middle, a back row of smaller stock between the hunt props, and
the crowd and corner crates cropping the foreground. People have faces,
batik shirts and hats; lanterns, cloth, drums and boats carry painted
pattern and shading, so the hunt happens in a busy market, not on an
empty gradient.

Every district hides exactly 11 differences, 132 across the campaign,
verified in code: each twin prop really differs, untouched props are
identical, and no difference sits outside the panel. Three tiers shape
the lies. Tier 1 vanishes and swaps boldly. Tier 2 changes sign words,
counts and colours. Tier 3 turns things around and nudges counts and
near colours, nothing vanishes.

## Play

Serve `game/` with any static server and open `index.html`. No network,
no libraries, no build step.

- Campaign: clear districts in tier order, atlas progress counts to 132
- Blitz (B): one 150 second clock across districts, each find buys 4s
- Click either picture to mark a difference
- Arrow keys move the reticle, Tab swaps picture, Enter guesses
- H: hint (3 per district, rings a remaining difference near your eyes)
- Z: magnifier lens, M: atlas map (click a district, or keys 1 to =),
  P: pause, R: restart, N: next district
- S: sound on or off
- Wrong guesses cost 5 seconds and break your streak; streaks and higher
  tiers pay bonus

## Layout

- `game/src/rng.js` deterministic seeded randomness
- `game/src/props.js` every market prop, drawn with bold poster shapes
- `game/src/scenes.js` the twelve districts, their compositions, the 132
  differences and the campaign verifier
- `game/src/state.js` hunt rules: campaign, Blitz, score, streak, hints
- `game/src/render.js` district silhouettes, panels, HUD, atlas map
- `game/src/input.js` mouse and keyboard
- `game/src/audio.js` WebAudio blips, no audio files
- `game/src/shots.js` deterministic `?shot=` screenshot states
- `main.ts` copies `game/` and `screenshots/` out and writes the dossier

MIT licensed. Built for the make.fun spot-the-difference competition.
