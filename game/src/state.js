// state.js: one job, the rules of the hunt. Campaign walks the twelve
// districts in tier order; Blitz is one 150 second clock across as many
// districts as eyes can clear, each find buying four seconds back.
// Score, streak, hints and what counts as a find live here; drawing and
// keys live elsewhere.

import { buildDistrict, DISTRICTS } from "./scenes.js";

export const WRONG_PENALTY_SECONDS = 5;
export const HINTS_PER_DISTRICT = 3;
export const BLITZ_SECONDS = 150;
export const BLITZ_FIND_BONUS_SECONDS = 4;

export function createGame(runSeed = 7) {
  return {
    runSeed,
    districtIndex: 0,
    scene: null,
    mode: "playing", // playing | map | paused | cleared | timeup
    playMode: "campaign", // campaign | blitz
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: HINTS_PER_DISTRICT,
    hintDiffId: -1,
    hintUntil: 0,
    timeLeft: 0,
    elapsed: 0,
    misses: [],
    lastFindAt: -10,
    clearedDistricts: new Set(),
    campaignFound: 0,
    reticle: { panel: 0, x: 306, y: 270, visible: false },
    lens: { on: false, panel: 0, x: 306, y: 270 },
    message: "",
    messageUntil: 0,
  };
}

export function startDistrict(game, districtIndex, keepClock = false) {
  game.districtIndex = ((districtIndex % DISTRICTS.length) + DISTRICTS.length) % DISTRICTS.length;
  game.scene = buildDistrict(game.districtIndex, game.runSeed);
  game.mode = "playing";
  game.streak = 0;
  game.hintsLeft = HINTS_PER_DISTRICT;
  game.hintDiffId = -1;
  if (!keepClock) {
    game.timeLeft = game.playMode === "blitz" ? BLITZ_SECONDS : game.scene.timeLimit;
    game.elapsed = 0;
  }
  game.misses = [];
  game.message = `${game.scene.def.name}: find ${game.scene.diffs.length} differences`;
  game.messageUntil = game.elapsed + 3.2;
  return game.scene;
}

export function setPlayMode(game, playMode) {
  game.playMode = playMode;
  game.score = 0;
  game.campaignFound = 0;
  return startDistrict(game, 0);
}

export function remaining(game) {
  return game.scene.diffs.filter((d) => !d.found).length;
}

export function foundCount(game) {
  return game.scene.diffs.length - remaining(game);
}

// A guess lands in panel coordinates. Returns "found" | "already" | "miss".
export function guess(game, x, y) {
  if (game.mode !== "playing") return "miss";
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of game.scene.diffs) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (nearest.found) return "already";
    nearest.found = true;
    nearest.foundAt = game.elapsed;
    game.campaignFound += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const tierBonus = game.scene.def.tier * 50;
    const bonus = 100 + tierBonus + (game.streak - 1) * 25;
    game.score += bonus;
    game.lastFindAt = game.elapsed;
    if (game.playMode === "blitz") {
      game.timeLeft = Math.min(BLITZ_SECONDS + 30, game.timeLeft + BLITZ_FIND_BONUS_SECONDS);
    }
    if (game.hintDiffId === nearest.id) game.hintDiffId = -1;
    game.message = game.streak >= 3
      ? `Streak x${game.streak}! +${bonus}`
      : `Found it: ${nearest.label}. +${bonus}`;
    game.messageUntil = game.elapsed + 2.4;
    if (remaining(game) === 0) {
      game.clearedDistricts.add(game.districtIndex);
      if (game.playMode === "blitz") {
        const next = game.districtIndex + 1;
        if (next >= DISTRICTS.length) {
          game.mode = "cleared";
          game.score += Math.round(game.timeLeft) * 10;
        } else {
          startDistrict(game, next, true);
          game.message = `District clear! Blitz rolls into ${game.scene.def.name}.`;
          game.messageUntil = game.elapsed + 3;
        }
      } else {
        game.mode = "cleared";
        game.score += Math.round(game.timeLeft) * 5;
      }
    }
    return "found";
  }
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_PENALTY_SECONDS);
  game.misses.push({ x, y, at: game.elapsed });
  game.message = `Not there. Minus ${WRONG_PENALTY_SECONDS} seconds.`;
  game.messageUntil = game.elapsed + 2;
  if (game.timeLeft <= 0) game.mode = "timeup";
  return "miss";
}

export function useHint(game) {
  if (game.mode !== "playing" || game.hintsLeft <= 0) return null;
  const open = game.scene.diffs.filter((d) => !d.found);
  if (!open.length) return null;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  // Hint the open difference nearest the reticle: help where eyes already are.
  const diff = open.reduce((best, d) =>
    Math.hypot(d.x - game.reticle.x, d.y - game.reticle.y) <
    Math.hypot(best.x - game.reticle.x, best.y - game.reticle.y) ? d : best, open[0]);
  game.hintDiffId = diff.id;
  game.hintUntil = game.elapsed + 3.5;
  game.message = `Hint: look for where ${diff.label}.`;
  game.messageUntil = game.elapsed + 3;
  return diff;
}

export function tick(game, dt) {
  if (game.mode !== "playing") return;
  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.mode = "timeup";
  }
}
