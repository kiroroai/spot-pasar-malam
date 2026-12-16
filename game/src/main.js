// main.js: one job, wiring. It owns the clock loop and connects input,
// state, sound, the HTML control buttons and rendering; the rules of the
// twelve-district campaign and Blitz mode live in state.js.

import { createGame, startDistrict, setPlayMode, guess, useHint, tick, remaining } from "./state.js";
import { drawFrame } from "./render.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { sound } from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shotName = params.get("shot");

const game = createGame(7);
startDistrict(game, 0);
const frozen = shotName ? applyShot(game, shotName) : false;

let lastSecond = Math.ceil(game.timeLeft);
let timeupAnnounced = false;

const modeButton = document.getElementById("btn-mode");
const soundButton = document.getElementById("btn-sound");
function syncButtons() {
  modeButton.setAttribute("aria-pressed", String(game.playMode === "blitz"));
  modeButton.textContent = game.playMode === "blitz" ? "Campaign" : "Blitz";
  soundButton.setAttribute("aria-pressed", String(sound.enabled));
  soundButton.textContent = sound.enabled ? "Sound on" : "Sound off";
}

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
  blitz() {
    setPlayMode(game, game.playMode === "blitz" ? "campaign" : "blitz");
    syncButtons();
  },
  pause() {
    if (game.mode === "playing") game.mode = "paused";
    else if (game.mode === "paused") game.mode = "playing";
  },
  restart() { startDistrict(game, game.districtIndex); },
  next() { startDistrict(game, game.districtIndex + 1); },
  sound() { sound.toggle(); syncButtons(); },
  pickDistrict(index) { startDistrict(game, index); },
};

attachInput(canvas, game, actions);
document.getElementById("btn-hint").addEventListener("click", () => { actions.hint(); canvas.focus(); });
document.getElementById("btn-map").addEventListener("click", () => { actions.map(); canvas.focus(); });
modeButton.addEventListener("click", () => { actions.blitz(); canvas.focus(); });
soundButton.addEventListener("click", () => { actions.sound(); canvas.focus(); });
syncButtons();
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
  // Signal after the first painted frame, on the body dataset: some
  // headless browsers drop expandos assigned to window.
  if (frozen && !document.body.dataset.shotReady) {
    document.body.dataset.shotReady = "true";
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
