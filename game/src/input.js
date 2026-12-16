// input.js: one job, turning mouse and keyboard into game actions.
// Click either panel to guess; arrows move a reticle, Tab swaps panels,
// Enter guesses, so the whole hunt is playable without a mouse.

import { PANELS, BUTTONS } from "./render.js";
import { PANEL_W, PANEL_H } from "./scenes.js";

export function panelAt(px, py) {
  for (let side = 0; side < 2; side++) {
    const o = PANELS[side];
    if (px >= o.x && px < o.x + PANEL_W && py >= o.y && py < o.y + PANEL_H) {
      return { side, x: px - o.x, y: py - o.y };
    }
  }
  return null;
}

export function buttonAt(px, py) {
  const hit = BUTTONS.find((b) => px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h);
  return hit ? hit.id : null;
}

export function toCanvasCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// actions: {guess(x,y,side), hint, toggleLens, toggleMap, pause, restart,
//           next, sound, pickScene(index)}
export function attachInput(canvas, game, actions) {
  canvas.addEventListener("pointerdown", (event) => {
    canvas.focus();
    const { x, y } = toCanvasCoords(canvas, event);
    if (game.mode === "map") {
      const cols = 5, cardW = 232, cardH = 128, gap = 16;
      const x0 = (1280 - cols * cardW - (cols - 1) * gap) / 2, y0 = 122;
      const col = Math.floor((x - x0) / (cardW + gap));
      const row = Math.floor((y - y0) / (cardH + gap));
      const inCardX = x - x0 - col * (cardW + gap) < cardW;
      const inCardY = y - y0 - row * (cardH + gap) < cardH;
      if (col >= 0 && col < cols && row >= 0 && row < 4 && inCardX && inCardY) {
        actions.pickScene(row * cols + col);
      }
      return;
    }
    const button = buttonAt(x, y);
    if (button) { actions[button === "next" ? "next" : button](); return; }
    const hit = panelAt(x, y);
    if (hit) {
      game.reticle.panel = hit.side;
      game.reticle.x = hit.x; game.reticle.y = hit.y;
      actions.guess(hit.x, hit.y, hit.side);
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    const { x, y } = toCanvasCoords(canvas, event);
    const hit = panelAt(x, y);
    if (hit) {
      game.lens.panel = hit.side;
      game.lens.x = hit.x; game.lens.y = hit.y;
      if (!game.reticle.visible) {
        game.reticle.panel = hit.side;
        game.reticle.x = hit.x; game.reticle.y = hit.y;
      }
    }
  });

  canvas.addEventListener("keydown", (event) => {
    const key = event.key;
    const step = event.shiftKey ? 6 : 22;
    const move = (dx, dy) => {
      game.reticle.visible = true;
      game.reticle.x = clamp(game.reticle.x + dx, 8, PANEL_W - 8);
      game.reticle.y = clamp(game.reticle.y + dy, 8, PANEL_H - 8);
      game.lens.panel = game.reticle.panel;
      game.lens.x = game.reticle.x; game.lens.y = game.reticle.y;
    };
    if (key === "ArrowLeft") { move(-step, 0); event.preventDefault(); }
    else if (key === "ArrowRight") { move(step, 0); event.preventDefault(); }
    else if (key === "ArrowUp") { move(0, -step); event.preventDefault(); }
    else if (key === "ArrowDown") { move(0, step); event.preventDefault(); }
    else if (key === "Tab") {
      game.reticle.visible = true;
      game.reticle.panel = 1 - game.reticle.panel;
      event.preventDefault();
    } else if (key === "Enter" || key === " ") {
      actions.guess(game.reticle.x, game.reticle.y, game.reticle.panel);
      event.preventDefault();
    } else if (key === "h" || key === "H") actions.hint();
    else if (key === "z" || key === "Z") actions.lens();
    else if (key === "m" || key === "M") actions.map();
    else if (key === "p" || key === "P" || key === "Escape") actions.pause();
    else if (key === "r" || key === "R") actions.restart();
    else if (key === "n" || key === "N") actions.next();
    else if (key === "s" || key === "S") actions.sound();
  });
}
