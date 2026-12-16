// state.js: one job, the rules of a hunt. Score, streak, hints, the clock
// and what counts as a find live here; drawing and keys live elsewhere.

import { buildScene, SCENE_DEFS } from "./scenes.js";

export const WRONG_PENALTY_SECONDS = 5;
export const HINTS_PER_SCENE = 3;

export function createGame(runSeed = 7) {
  return {
    runSeed,
    sceneIndex: 0,
    scene: null,
    mode: "playing", // playing | map | paused | cleared | timeup
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintDiffId: -1,
    hintUntil: 0,
    timeLeft: 0,
    elapsed: 0,
    misses: [],
    lastFindAt: -10,
    clearedScenes: new Set(),
    reticle: { panel: 0, x: 306, y: 270, visible: false },
    lens: { on: false, panel: 0, x: 306, y: 270 },
    message: "",
    messageUntil: 0,
  };
}

export function startScene(game, sceneIndex) {
  game.sceneIndex = ((sceneIndex % SCENE_DEFS.length) + SCENE_DEFS.length) % SCENE_DEFS.length;
  game.scene = buildScene(game.sceneIndex, game.runSeed);
  game.mode = "playing";
  game.streak = 0;
  game.hintsLeft = HINTS_PER_SCENE;
  game.hintDiffId = -1;
  game.timeLeft = game.scene.timeLimit;
  game.elapsed = 0;
  game.misses = [];
  game.message = `${game.scene.def.name}: find ${game.scene.diffs.length} differences`;
  game.messageUntil = 3.2;
  return game.scene;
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
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const bonus = 100 + (game.streak - 1) * 25;
    game.score += bonus;
    game.lastFindAt = game.elapsed;
    if (game.hintDiffId === nearest.id) game.hintDiffId = -1;
    game.message = game.streak >= 3
      ? `Streak x${game.streak}! +${bonus}`
      : `Found it: ${nearest.label}. +${bonus}`;
    game.messageUntil = game.elapsed + 2.4;
    if (remaining(game) === 0) {
      game.mode = "cleared";
      game.clearedScenes.add(game.sceneIndex);
      game.score += Math.round(game.timeLeft) * 5;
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
