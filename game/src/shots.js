// shots.js: one job, deterministic screenshot states. ?shot=<name> puts
// the game mid-hunt with fixed finds, clock and streak so the cover shows
// a real, complete hunt: rings on found differences, several still
// unfound, and the remaining counter loud in the middle.

import { startScene } from "./state.js";

function markFound(game, count, startAt) {
  game.scene.diffs.slice(0, count).forEach((diff, i) => {
    diff.found = true;
    diff.foundAt = startAt + i * 1.4;
  });
}

export const SHOT_NAMES = ["cover", "hint-lens", "map", "streak"];

export function applyShot(game, name) {
  if (name === "cover") {
    startScene(game, 17); // Festival Layangan: busy, 18 differences
    game.elapsed = 46;
    game.timeLeft = game.scene.timeLimit - 46;
    game.score = 1450;
    game.streak = 4;
    game.bestStreak = 4;
    markFound(game, 7, 38);
    game.message = "Streak x4! Keep scanning the stalls.";
    game.messageUntil = 999;
    return true;
  }
  if (name === "hint-lens") {
    startScene(game, 11);
    game.elapsed = 38;
    game.timeLeft = game.scene.timeLimit - 38;
    game.score = 820;
    game.streak = 2;
    markFound(game, 5, 30);
    const open = game.scene.diffs.find((d) => !d.found);
    game.hintsLeft = 2;
    game.hintDiffId = open.id;
    game.hintUntil = 999;
    game.lens.on = true;
    game.lens.panel = 1;
    game.lens.x = open.x;
    game.lens.y = open.y;
    game.message = `Hint: look for where ${open.label}.`;
    game.messageUntil = 999;
    return true;
  }
  if (name === "map") {
    startScene(game, 9);
    game.elapsed = 12;
    game.timeLeft = game.scene.timeLimit - 12;
    game.score = 2600;
    [0, 1, 2, 3, 4, 5, 6, 8].forEach((i) => game.clearedScenes.add(i));
    game.mode = "map";
    return true;
  }
  if (name === "streak") {
    startScene(game, 19); // Puncak Lampion: all 20 differences
    game.elapsed = 88;
    game.timeLeft = game.scene.timeLimit - 88;
    game.score = 3200;
    game.streak = 9;
    game.bestStreak = 9;
    markFound(game, 13, 70);
    game.reticle.visible = true;
    game.reticle.panel = 0;
    const open = game.scene.diffs.find((d) => !d.found);
    game.reticle.x = open.x;
    game.reticle.y = open.y;
    game.message = `Streak x9! ${game.scene.diffs.length - 13} differences still hide.`;
    game.messageUntil = 999;
    return true;
  }
  return false;
}
