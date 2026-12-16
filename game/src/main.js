// main.js: one job, wiring. It owns the clock loop and connects input,
// state, sound and rendering; the rules themselves live in state.js.

import { createGame, startScene, guess, useHint, tick, remaining } from "./state.js";
import { drawFrame } from "./render.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { sound } from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shotName = params.get("shot");

const game = createGame(7);
startScene(game, 0);
const frozen = shotName ? applyShot(game, shotName) : false;

let lastSecond = Math.ceil(game.timeLeft);
let timeupAnnounced = false;

const actions = {
  guess(x, y) {
    const before = remaining(game);
    const result = guess(game, x, y);
    if (result === "found") {
      sound.found(game.streak);
      if (remaining(game) === 0 && before > 0) sound.clear();
    } else if (result === "miss" && game.mode === "playing") {
      sound.miss();
    } else if (game.mode === "timeup") {
      sound.lose();
    }
  },
  hint() { if (useHint(game)) sound.hint(); },
  lens() { game.lens.on = !game.lens.on; },
  map() {
    if (game.mode === "map") game.mode = "playing";
    else if (game.mode === "playing" || game.mode === "cleared" || game.mode === "timeup") {
      game.mode = "map";
    }
  },
  pause() {
    if (game.mode === "playing") game.mode = "paused";
    else if (game.mode === "paused") game.mode = "playing";
  },
  restart() { startScene(game, game.sceneIndex); },
  next() { startScene(game, game.sceneIndex + 1); },
  sound() { sound.toggle(); },
  pickScene(index) { startScene(game, index); },
};

attachInput(canvas, game, actions);
canvas.focus();

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!frozen) {
    tick(game, dt);
    const second = Math.ceil(game.timeLeft);
    if (game.mode === "playing" && second !== lastSecond && second <= 10 && second > 0) {
      sound.tick();
    }
    if (game.mode === "timeup" && !timeupAnnounced) {
      timeupAnnounced = true;
      sound.lose();
    }
    if (game.mode === "playing") timeupAnnounced = false;
    lastSecond = second;
  }
  drawFrame(ctx, game, sound.enabled);
  if (frozen && !window.__shotReady) {
    // Two painted frames, then tell the screenshot driver we are ready.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.__shotReady = true;
    }));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
