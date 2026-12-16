// shots.js: one job, deterministic screenshot states. ?shot=<name> puts
// the game mid-hunt with fixed finds, clock and streak so each frame
// shows a real, complete hunt: rings on found differences, several still
// unfound, the remaining counter loud, district and tier in the HUD.

import { startDistrict } from "./state.js";

function markFound(game, count, startAt) {
  game.scene.diffs.slice(0, count).forEach((diff, i) => {
    diff.found = true;
    diff.foundAt = startAt + i * 1.4;
  });
  game.campaignFound += count;
}

export const SHOT_NAMES = ["cover", "atlas-map", "tier3-parade", "blitz-hint"];

export function applyShot(game, name) {
  if (name === "cover") {
    // Deretan Kuliner: the densest street in the atlas, stalls and stock
    // wall to wall, seven rings on, four differences still hiding.
    startDistrict(game, 1);
    game.elapsed = 54;
    game.timeLeft = 128;
    game.score = 1480;
    game.streak = 5;
    game.bestStreak = 5;
    markFound(game, 7, 44);
    game.campaignFound = 18;
    game.clearedDistricts = new Set([0]);
    game.message = "Streak x5! Four differences still hide in the food row.";
    game.messageUntil = 999;
    return true;
  }
  if (name === "atlas-map") {
    startDistrict(game, 6);
    game.elapsed = 12;
    game.timeLeft = 168;
    game.score = 6400;
    game.campaignFound = 66;
    game.clearedDistricts = new Set([0, 1, 2, 3, 4, 5]);
    game.mode = "map";
    return true;
  }
  if (name === "tier3-parade") {
    // The closing parade at master tier: subtle turns and counts.
    startDistrict(game, 11);
    game.elapsed = 83;
    game.timeLeft = 67;
    game.score = 9120;
    game.streak = 4;
    game.bestStreak = 7;
    markFound(game, 6, 70);
    game.campaignFound = 127;
    game.clearedDistricts = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    // Same dashed hint ring as the Blitz shot, so the hint language is
    // one language across every frame a judge sees.
    const open = game.scene.diffs.find((d) => !d.found);
    game.hintsLeft = 2;
    game.hintDiffId = open.id;
    game.hintUntil = 999;
    game.message = "Tier 3: turns and counts, nothing vanishes.";
    game.messageUntil = 999;
    return true;
  }
  if (name === "blitz-hint") {
    // Blitz on the lantern pier: one clock, hint ring and lens up.
    game.playMode = "blitz";
    startDistrict(game, 4);
    game.elapsed = 96;
    game.timeLeft = 41;
    game.score = 4380;
    game.streak = 6;
    game.bestStreak = 6;
    markFound(game, 5, 84);
    game.campaignFound = 49;
    // Hint a difference near the middle so the lens shows a full scene.
    const open = game.scene.diffs.find((d) => !d.found && d.x > 180 && d.x < 460)
      || game.scene.diffs.find((d) => !d.found);
    game.hintsLeft = 2;
    game.hintDiffId = open.id;
    game.hintUntil = 999;
    game.lens.on = true;
    game.lens.panel = 1;
    game.lens.x = open.x;
    game.lens.y = open.y;
    game.message = `Blitz: each find buys 4s. Hint: where ${open.label}.`;
    game.messageUntil = 999;
    return true;
  }
  return false;
}
