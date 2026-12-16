// render.js: one job, painting the frame. Panels fill the screen edge to
// edge because the hunt is the game; chrome is a stall-sign strip on top
// and a cobble strip below. The backdrop is identical in both panels, so
// only prop mutations can differ.

import { makeRng } from "./rng.js";
import { drawProp, INK } from "./props.js";
import { PANEL_W, PANEL_H, SCENE_DEFS, differenceCount } from "./scenes.js";
import { remaining, foundCount } from "./state.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANELS = [
  { x: 14, y: 92 },
  { x: 654, y: 92 },
];
const PAPER = "#fff3d6";
const AMBER = "#ffb52e";
const LIME = "#8ee63a";
const CHILI = "#e8442e";
const FONT = '"Trebuchet MS","Segoe UI",sans-serif';

export const BUTTONS = [
  { id: "hint", label: "Hint (H)", x: 852, y: 656, w: 96, h: 44 },
  { id: "lens", label: "Lens (Z)", x: 956, y: 656, w: 96, h: 44 },
  { id: "map", label: "Map (M)", x: 1060, y: 656, w: 96, h: 44 },
  { id: "next", label: "Next (N)", x: 1164, y: 656, w: 102, h: 44 },
];

function text(ctx, str, x, y, size, color, align = "left", weight = 900) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function roundBox(ctx, x, y, w, h, r, fill, stroke, lineWidth = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

// The shared street: dusk sky, rooftops, bunting, striped awnings, wooden
// counters and cobbles. Seeded once per scene, drawn identically twice.
function drawBackdrop(ctx, scene) {
  const { def } = scene;
  const rng = makeRng(scene.backdropSeed);
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, def.skyTop);
  sky.addColorStop(0.55, def.skyLow);
  sky.addColorStop(0.56, "#4a2f3f");
  sky.addColorStop(1, "#2c1e33");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  ctx.fillStyle = "rgba(255,243,214,0.9)";
  for (let i = 0; i < 46; i++) {
    const sx = rng.range(6, PANEL_W - 6), sy = rng.range(6, 190), sr = rng.range(1, 2.6);
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(PANEL_W - 64, 52, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe9a8"; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(PANEL_W - 76, 44, 6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(180,140,60,0.5)"; ctx.fill();

  // Rooftop silhouettes behind the stalls.
  let bx = -10;
  while (bx < PANEL_W) {
    const bw = rng.range(78, 128), bh = rng.range(150, 235);
    ctx.fillStyle = rng.pick(["#2e2450", "#382a58", "#2a2148"]);
    ctx.fillRect(bx, 300 - bh, bw, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 6, 300 - bh); ctx.lineTo(bx + bw / 2, 300 - bh - rng.range(22, 40));
    ctx.lineTo(bx + bw + 6, 300 - bh); ctx.closePath();
    ctx.fillStyle = "#241a42"; ctx.fill();
    bx += bw + rng.range(2, 14);
  }

  // Bunting strings sagging across the street.
  for (const [y0, sag] of [[26, 34], [104, 28]]) {
    ctx.strokeStyle = "rgba(20,12,34,0.8)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W, y0); ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const fx = t * PANEL_W;
      const fy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      ctx.beginPath();
      ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx, fy + 26);
      ctx.closePath();
      ctx.fillStyle = [def.awningA, AMBER, "#2ec4b6", "#ff7bac"][i % 4];
      ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  // Stall awnings and counters: three stalls shoulder to shoulder.
  for (let stall = 0; stall < 3; stall++) {
    const sx = stall * (PANEL_W / 3);
    const sw = PANEL_W / 3;
    for (let stripe = 0; stripe < 8; stripe++) {
      ctx.fillStyle = stripe % 2 ? def.awningB : def.awningA;
      const x0 = sx + (stripe * sw) / 8, x1 = sx + ((stripe + 1) * sw) / 8;
      ctx.beginPath();
      ctx.moveTo(x0, 322); ctx.lineTo(x1, 322);
      ctx.lineTo(x1 + 8, 368); ctx.lineTo(x0 - 8, 368);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.strokeRect(sx - 4, 322, sw + 8, 46);
    ctx.fillStyle = "rgba(255,183,94,0.28)";
    ctx.fillRect(sx + 8, 368, sw - 16, 104);
    // Shelf rows of jars and tins behind the goods, same in both panels.
    for (const shelfY of [396, 428]) {
      ctx.fillStyle = "#54341d";
      ctx.fillRect(sx + 14, shelfY + 16, sw - 28, 5);
      for (let jar = 0; jar < 7; jar++) {
        const jx = sx + 28 + jar * ((sw - 52) / 6) + rng.range(-3, 3);
        ctx.fillStyle = rng.pick(["#c96f4a", "#7ac74f", "#e8b64c", "#4d96ff", "#ff7bac"]);
        ctx.beginPath(); ctx.roundRect(jx - 8, shelfY - 6, 16, 22, 4); ctx.fill();
        ctx.strokeStyle = "rgba(36,21,54,0.65)"; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    ctx.fillStyle = "#6e4525";
    ctx.fillRect(sx + 4, 452, sw - 8, 22);
    ctx.strokeStyle = "#4c2f18"; ctx.lineWidth = 2;
    for (let plank = 1; plank < 5; plank++) {
      ctx.beginPath();
      ctx.moveTo(sx + 4, 452 + plank * 4.4); ctx.lineTo(sx + sw - 4, 452 + plank * 4.4);
      ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx + 12, 368); ctx.lineTo(sx + 12, 500);
    ctx.moveTo(sx + sw - 12, 368); ctx.lineTo(sx + sw - 12, 500);
    ctx.stroke();
  }

  // Cobbles with puddle shine.
  ctx.fillStyle = "#3a2b45";
  ctx.fillRect(0, 500, PANEL_W, PANEL_H - 500);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 16; i++) {
      const cx = (i + (row % 2) * 0.5) * (PANEL_W / 15) + rng.range(-4, 4);
      const cy = 512 + row * 15;
      ctx.beginPath(); ctx.ellipse(cx, cy, 19, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = rng.pick(["#463657", "#4f3d63", "#3f3154"]); ctx.fill();
    }
  }
  ctx.beginPath(); ctx.ellipse(PANEL_W * 0.3, 524, 74, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,181,46,0.35)"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(PANEL_W * 0.76, 532, 56, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(46,196,182,0.3)"; ctx.fill();
}

function drawPanelContent(ctx, scene, side) {
  drawBackdrop(ctx, scene);
  const props = side === 0 ? scene.props : scene.twins;
  const sorted = props.slice().sort((a, b) => a.y - b.y);
  for (const p of sorted) drawProp(ctx, p);
}

function drawFoundRing(ctx, diff, elapsed) {
  const pop = Math.min(1, (elapsed - diff.foundAt) * 4);
  const r = Math.min(47, Math.max(30, diff.r * 0.8)) * (1.25 - 0.25 * pop);
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = LIME; ctx.lineWidth = 5.5; ctx.stroke();
  const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = LIME; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
  ctx.stroke();
}

function drawPanel(ctx, game, side) {
  const origin = PANELS[side];
  ctx.save();
  ctx.beginPath(); ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(origin.x, origin.y);
  drawPanelContent(ctx, game.scene, side);

  for (const diff of game.scene.diffs) {
    if (diff.found) drawFoundRing(ctx, diff, game.elapsed);
  }
  if (game.hintDiffId >= 0 && game.elapsed < game.hintUntil) {
    const diff = game.scene.diffs[game.hintDiffId];
    const pulse = 44 + Math.sin(game.elapsed * 6) * 7;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER; ctx.lineWidth = 6;
    ctx.setLineDash([14, 9]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(diff.x, diff.y, pulse + 9, 0, Math.PI * 2);
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.stroke();
  }
  for (const miss of game.misses) {
    const age = game.elapsed - miss.at;
    if (age > 1.1) continue;
    ctx.globalAlpha = 1 - age / 1.1;
    ctx.strokeStyle = CHILI; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(miss.x - 15, miss.y - 15); ctx.lineTo(miss.x + 15, miss.y + 15);
    ctx.moveTo(miss.x + 15, miss.y - 15); ctx.lineTo(miss.x - 15, miss.y + 15);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (game.lens.on && game.lens.panel === side) {
    const { x, y } = game.lens;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 92, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y); ctx.scale(1.9, 1.9); ctx.translate(-x, -y);
    drawPanelContent(ctx, game.scene, side);
    for (const diff of game.scene.diffs) if (diff.found) drawFoundRing(ctx, diff, game.elapsed);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, 92, 0, Math.PI * 2);
    ctx.strokeStyle = PAPER; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 92, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 66, y + 66); ctx.lineTo(x + 112, y + 112); ctx.stroke();
  }
  if (game.reticle.visible && game.reticle.panel === side) {
    const { x, y } = game.reticle;
    ctx.strokeStyle = PAPER; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = CHILI; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y); ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
    ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38);
    ctx.stroke();
  }
  ctx.restore();
  roundBox(ctx, origin.x, origin.y, PANEL_W, PANEL_H, 12, null, INK, 4);
  const tag = side === 0 ? "STALL A" : "STALL B";
  roundBox(ctx, origin.x + 12, origin.y + 12, 104, 34, 8, INK, AMBER, 2.5);
  text(ctx, tag, origin.x + 64, origin.y + 30, 19, PAPER, "center");
}

function drawHud(ctx, game, soundOn) {
  const left = remaining(game);
  text(ctx, `Stall ${game.sceneIndex + 1} of ${SCENE_DEFS.length}`, 16, 26, 21, AMBER);
  text(ctx, game.scene.def.name, 16, 58, 30, PAPER);

  // The remaining counter is the loudest thing on screen, by design.
  roundBox(ctx, 452, 8, 376, 70, 14, CHILI, PAPER, 4);
  text(ctx, `${left} LEFT TO FIND`, 640, 44, 40, PAPER, "center");

  const frac = Math.max(0, game.timeLeft / game.scene.timeLimit);
  text(ctx, `${Math.ceil(game.timeLeft)}s`, 1264, 26, 30, frac < 0.2 ? CHILI : PAPER, "right");
  roundBox(ctx, 924, 46, 340, 22, 11, "#2c2145", PAPER, 2.5);
  if (frac > 0) {
    roundBox(ctx, 927, 49, Math.max(14, 334 * frac), 16, 8,
      frac < 0.2 ? CHILI : frac < 0.45 ? AMBER : LIME, null);
  }
  text(ctx, `Score ${game.score}   Streak x${game.streak}   Hints ${game.hintsLeft}`,
    16, 672, 22, PAPER);
  text(ctx, `Sound ${soundOn ? "on" : "off"} (S)`, 1264, 82, 16, PAPER, "right", 700);
  // Progress pips: one lantern dot per difference.
  const total = game.scene.diffs.length;
  const startX = 640 - (total - 1) * 11;
  game.scene.diffs.forEach((diff, i) => {
    ctx.beginPath(); ctx.arc(startX + i * 22, 672, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = diff.found ? LIME : "#4a3d6e"; ctx.fill();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.stroke();
  });
  for (const b of BUTTONS) {
    roundBox(ctx, b.x, b.y, b.w, b.h, 9, "#2c2145", AMBER, 2.5);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, PAPER, "center");
  }
  if (game.elapsed < game.messageUntil && game.mode === "playing") {
    ctx.font = `900 24px ${FONT}`;
    const w = ctx.measureText(game.message).width + 44;
    roundBox(ctx, 640 - w / 2, 596, w, 42, 21, INK, AMBER, 3);
    text(ctx, game.message, 640, 618, 24, PAPER, "center");
  }
}

function drawMap(ctx, game) {
  ctx.fillStyle = "#171233";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, "Market Map", 640, 52, 46, PAPER, "center");
  text(ctx, "Pick a stall. Later stalls hide more differences in less time. Press M to go back.",
    640, 92, 21, AMBER, "center", 700);
  const cols = 5, cardW = 232, cardH = 128, gap = 16;
  const x0 = (VIEW_W - cols * cardW - (cols - 1) * gap) / 2, y0 = 122;
  SCENE_DEFS.forEach((def, i) => {
    const cx = x0 + (i % cols) * (cardW + gap);
    const cy = y0 + Math.floor(i / cols) * (cardH + gap);
    const sky = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
    sky.addColorStop(0, def.skyTop); sky.addColorStop(1, def.skyLow);
    roundBox(ctx, cx, cy, cardW, cardH, 12, null, null);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(cx, cy, cardW, cardH, 12); ctx.clip();
    ctx.fillStyle = sky; ctx.fillRect(cx, cy, cardW, cardH);
    for (let stripe = 0; stripe < 8; stripe++) {
      ctx.fillStyle = stripe % 2 ? def.awningB : def.awningA;
      ctx.fillRect(cx + (stripe * cardW) / 8, cy + 62, cardW / 8, 20);
    }
    ctx.fillStyle = "rgba(23,18,51,0.82)";
    ctx.fillRect(cx, cy + 82, cardW, cardH - 82);
    ctx.restore();
    const selected = i === game.sceneIndex;
    roundBox(ctx, cx, cy, cardW, cardH, 12, null, selected ? LIME : PAPER, selected ? 5 : 2);
    text(ctx, `${i + 1}. ${def.name}`, cx + 12, cy + 24, 16.5, PAPER);
    text(ctx, `${differenceCount(i)} differences`, cx + 12, cy + 104, 18, AMBER, "left", 700);
    if (game.clearedScenes.has(i)) {
      ctx.beginPath(); ctx.arc(cx + cardW - 26, cy + 26, 16, 0, Math.PI * 2);
      ctx.fillStyle = LIME; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + cardW - 34, cy + 26); ctx.lineTo(cx + cardW - 28, cy + 33);
      ctx.lineTo(cx + cardW - 17, cy + 18); ctx.stroke();
    }
  });
}

function drawOverlay(ctx, game) {
  if (game.mode === "playing" || game.mode === "map") return;
  ctx.fillStyle = "rgba(18,11,36,0.72)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundBox(ctx, 340, 190, 600, 330, 20, "#241a42", AMBER, 4);
  if (game.mode === "paused") {
    text(ctx, "Paused", 640, 280, 54, PAPER, "center");
    text(ctx, "The lanterns wait for you.", 640, 340, 24, AMBER, "center", 700);
    text(ctx, "Press P to keep hunting", 640, 420, 26, PAPER, "center");
    return;
  }
  const cleared = game.mode === "cleared";
  text(ctx, cleared ? "Stall cleared!" : "Lanterns out!", 640, 262, 52,
    cleared ? LIME : CHILI, "center");
  text(ctx, cleared
    ? `All ${game.scene.diffs.length} differences found with ${Math.ceil(game.timeLeft)}s to spare.`
    : `You found ${foundCount(game)} of ${game.scene.diffs.length}. The rest stay hidden tonight.`,
    640, 322, 23, PAPER, "center", 700);
  text(ctx, `Score ${game.score}    Best streak x${game.bestStreak}`, 640, 372, 28, AMBER, "center");
  text(ctx, cleared ? "Press N for the next stall, M for the map"
    : "Press R to retry this stall, M for the map", 640, 442, 25, PAPER, "center");
}

export function drawFrame(ctx, game, soundOn) {
  ctx.fillStyle = "#171233";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Centre divider lantern between the twins.
  ctx.strokeStyle = AMBER; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 92); ctx.lineTo(640, 632); ctx.stroke();
  drawPanel(ctx, game, 0);
  drawPanel(ctx, game, 1);
  ctx.beginPath(); ctx.ellipse(640, 362, 17, 23, 0, 0, Math.PI * 2);
  ctx.fillStyle = AMBER; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, "?", 640, 363, 26, INK, "center");
  drawHud(ctx, game, soundOn);
  if (game.mode === "map") drawMap(ctx, game);
  drawOverlay(ctx, game);
}
