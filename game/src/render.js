// render.js: one job, painting the frame. The twin panels fill the screen
// because the hunt is the game; chrome is a stall-sign strip on top and a
// cobble strip below. Each district backdrop is its own silhouette (wheel,
// pier, stage, carriage), drawn identically in both panels so only prop
// mutations can differ. Props stay big: the cover shrinks to 768x480.

import { makeRng } from "./rng.js";
import { drawProp, INK } from "./props.js";
import { PANEL_W, PANEL_H, DISTRICTS, TIERS, TOTAL_DIFFERENCES } from "./scenes.js";
import { remaining, foundCount } from "./state.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANELS = [
  { x: 14, y: 92 },
  { x: 654, y: 92 },
];
const PAPER = "#fff3d6";
const AMBER = "#f6b73c";
const LIME = "#8ee63a";
const CHILI = "#e4572e";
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

function drawSky(ctx, scene, rng) {
  const { def } = scene;
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, def.skyTop);
  sky.addColorStop(0.62, def.skyLow);
  sky.addColorStop(0.63, "#3d2a44");
  sky.addColorStop(1, "#2c1e33");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = "rgba(255,243,214,0.9)";
  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    ctx.arc(rng.range(6, PANEL_W - 6), rng.range(6, 170), rng.range(1, 2.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(PANEL_W - 58, 50, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe9a8"; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
}

// One silhouette per district pattern: the street itself tells the hunter
// which district this is before a single prop is scanned.
function drawDistrictSilhouette(ctx, scene, rng) {
  const { def } = scene;
  const dark = "#2a2148";
  const darker = "#201839";
  ctx.fillStyle = dark;

  if (def.pattern === "ferris") {
    ctx.strokeStyle = darker; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(306, 238, 205, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(306, 238);
      ctx.lineTo(306 + Math.cos(a) * 205, 238 + Math.sin(a) * 205); ctx.stroke();
    }
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(306, 238); ctx.lineTo(196, 540);
    ctx.moveTo(306, 238); ctx.lineTo(416, 540); ctx.stroke();
    ctx.beginPath(); ctx.arc(306, 238, 30, 0, Math.PI * 2);
    ctx.fillStyle = AMBER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  } else if (def.pattern === "stage") {
    ctx.fillStyle = "#4a1f3d";
    ctx.fillRect(0, 60, 74, 480); ctx.fillRect(PANEL_W - 74, 60, 74, 480);
    ctx.fillRect(0, 40, PANEL_W, 64);
    ctx.fillStyle = def.awningA;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.arc(26 + i * 51, 104, 26, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = "#54341d";
    ctx.fillRect(60, 428, PANEL_W - 120, 26);
    ctx.fillRect(110, 462, PANEL_W - 220, 26);
    ctx.fillRect(160, 496, PANEL_W - 320, 26);
  } else if (def.pattern === "pier" || def.pattern === "harbour") {
    ctx.fillStyle = "#173a5e";
    ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
    ctx.strokeStyle = "rgba(255,243,214,0.35)"; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const y = 356 + rng.range(0, 160), x = rng.range(0, PANEL_W - 70);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rng.range(34, 70), y); ctx.stroke();
    }
    // Distant boat silhouettes and mooring posts give the water depth.
    ctx.fillStyle = "#12283f";
    for (const [bx, by, bs] of [[70, 318, 1], [430, 306, 0.8], [540, 330, 1.15]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 44 * bs, by); ctx.lineTo(bx + 44 * bs, by);
      ctx.lineTo(bx + 28 * bs, by + 16 * bs); ctx.lineTo(bx - 28 * bs, by + 16 * bs);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(bx - 2, by - 52 * bs, 4, 52 * bs);
      ctx.beginPath();
      ctx.moveTo(bx + 3, by - 50 * bs); ctx.lineTo(bx + 34 * bs, by - 4); ctx.lineTo(bx + 3, by - 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#6e4525";
    ctx.beginPath();
    ctx.moveTo(0, 300); ctx.lineTo(PANEL_W, 470); ctx.lineTo(PANEL_W, 512); ctx.lineTo(0, 352);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#4c2f18";
    for (let i = 0; i < 8; i++) ctx.fillRect(36 + i * 76, 330 + i * 21, 10, 58);
    ctx.strokeStyle = "#4c2f18"; ctx.lineWidth = 3;
    for (let i = 0; i < 11; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 62, 300 + i * 15.5); ctx.lineTo(i * 62, 352 + i * 16); ctx.stroke();
    }
  } else if (def.pattern === "train") {
    ctx.fillStyle = "#33255f";
    ctx.fillRect(24, 108, PANEL_W - 48, 300);
    ctx.fillStyle = darker;
    ctx.beginPath();
    ctx.moveTo(8, 112); ctx.lineTo(70, 66); ctx.lineTo(PANEL_W - 70, 66); ctx.lineTo(PANEL_W - 8, 112);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = def.awningA;
    ctx.fillRect(24, 372, PANEL_W - 48, 22);
    ctx.fillStyle = "#3a2b45";
    ctx.fillRect(0, 452, PANEL_W, PANEL_H - 452);
    ctx.strokeStyle = "#171233"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(PANEL_W, 500); ctx.stroke();
    for (let i = 0; i < 12; i++) ctx.fillRect(14 + i * 52, 492, 26, 16);
  } else if (def.pattern === "shelves") {
    ctx.fillStyle = "#3d2a44";
    ctx.fillRect(18, 84, PANEL_W - 36, 430);
    ctx.fillStyle = "#54341d";
    for (const y of [216, 384, 514]) ctx.fillRect(30, y, PANEL_W - 60, 14);
    ctx.fillRect(30, 84, 14, 430); ctx.fillRect(PANEL_W - 44, 84, 14, 430);
    ctx.fillRect(298, 84, 14, 430);
  } else if (def.pattern === "garden") {
    ctx.fillStyle = "#1e4636";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(36 + i * 68, 516, 44, Math.PI, 0); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(306, 486, 128, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2a7a9d"; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "rgba(255,243,214,0.8)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(306, 478);
    ctx.quadraticCurveTo(276, 396, 244, 452);
    ctx.moveTo(306, 478); ctx.quadraticCurveTo(306, 388, 306, 452);
    ctx.moveTo(306, 478); ctx.quadraticCurveTo(336, 396, 368, 452); ctx.stroke();
  } else if (def.pattern === "parade") {
    ctx.fillStyle = dark;
    ctx.fillRect(0, 150, 96, 390); ctx.fillRect(PANEL_W - 96, 150, 96, 390);
    ctx.beginPath();
    ctx.moveTo(96, 540); ctx.lineTo(252, 330); ctx.lineTo(360, 330); ctx.lineTo(PANEL_W - 96, 540);
    ctx.closePath(); ctx.fillStyle = "#4a3450"; ctx.fill();
    ctx.strokeStyle = AMBER; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(306, 330, 150, Math.PI, 0); ctx.stroke();
    // Lantern strings and a crowd silhouette fill the avenue so the
    // parade reads as a street, not icons on a gradient.
    for (const [x0, y0, x1, y1] of [[96, 190, 306, 300], [516, 190, 306, 300], [96, 330, 252, 420], [516, 330, 360, 420]]) {
      ctx.strokeStyle = "rgba(20,12,34,0.85)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      for (let i = 1; i < 6; i++) {
        const t = i / 6;
        ctx.beginPath();
        ctx.ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 12, 9, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = [AMBER, "#ff7bac", "#2ec4b6"][i % 3]; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    ctx.fillStyle = "#1c1430";
    for (let i = 0; i < 14; i++) {
      const cx = 24 + i * 44, cy = 532 - (i % 3) * 7;
      ctx.beginPath(); ctx.arc(cx, cy - 26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 15, cy - 16, 30, 30);
    }
  } else {
    // Food row, midway, cloth, spice: rooftops and stall awnings, with
    // the district awning colours carrying the identity.
    let bx = -10;
    while (bx < PANEL_W) {
      const bw = rng.range(84, 130), bh = rng.range(140, 220);
      ctx.fillStyle = rng.pick(["#2e2450", "#382a58", "#2a2148"]);
      ctx.fillRect(bx, 308 - bh, bw, bh);
      ctx.beginPath();
      ctx.moveTo(bx - 6, 308 - bh); ctx.lineTo(bx + bw / 2, 308 - bh - rng.range(22, 38));
      ctx.lineTo(bx + bw + 6, 308 - bh); ctx.closePath();
      ctx.fillStyle = darker; ctx.fill();
      bx += bw + rng.range(2, 12);
    }
    for (let stall = 0; stall < 3; stall++) {
      const sx = stall * (PANEL_W / 3), sw = PANEL_W / 3;
      for (let stripe = 0; stripe < 8; stripe++) {
        ctx.fillStyle = stripe % 2 ? def.awningB : def.awningA;
        const x0 = sx + (stripe * sw) / 8, x1 = sx + ((stripe + 1) * sw) / 8;
        ctx.beginPath();
        ctx.moveTo(x0, 356); ctx.lineTo(x1, 356);
        ctx.lineTo(x1 + 8, 398); ctx.lineTo(x0 - 8, 398);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.strokeRect(sx - 4, 356, sw + 8, 42);
      ctx.fillStyle = "#6e4525";
      ctx.fillRect(sx + 4, 486, sw - 8, 22);
    }
  }

  // Bunting over every street except the stage and the carriage.
  if (!["stage", "train", "shelves"].includes(def.pattern)) {
    ctx.strokeStyle = "rgba(20,12,34,0.8)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(PANEL_W / 2, 92, PANEL_W, 24); ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const fx = t * PANEL_W;
      const fy = (1 - t) * (1 - t) * 24 + 2 * (1 - t) * t * 92 + t * t * 24;
      ctx.beginPath();
      ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx, fy + 26);
      ctx.closePath();
      ctx.fillStyle = [def.awningA, AMBER, "#2ec4b6", "#ff7bac"][i % 4];
      ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  if (!["pier", "harbour", "train"].includes(def.pattern)) {
    ctx.fillStyle = "rgba(58,43,69,0.92)";
    ctx.fillRect(0, 500, PANEL_W, PANEL_H - 500);
    ctx.beginPath(); ctx.ellipse(PANEL_W * 0.3, 524, 74, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(246,183,60,0.32)"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(PANEL_W * 0.76, 532, 56, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(46,196,182,0.28)"; ctx.fill();
  }
}

function drawBackdrop(ctx, scene) {
  const rng = makeRng(scene.backdropSeed);
  drawSky(ctx, scene, rng);
  drawDistrictSilhouette(ctx, scene, rng);
}

function drawPanelContent(ctx, scene, side) {
  drawBackdrop(ctx, scene);
  const props = side === 0 ? scene.props : scene.twins;
  const sorted = props.slice().sort((a, b) => a.y - b.y);
  for (const p of sorted) drawProp(ctx, p);
}

function drawFoundRing(ctx, diff, elapsed) {
  const pop = Math.min(1, (elapsed - diff.foundAt) * 4);
  const r = Math.min(49, Math.max(32, diff.r * 0.82)) * (1.25 - 0.25 * pop);
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = LIME; ctx.lineWidth = 6; ctx.stroke();
  const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2);
  ctx.fillStyle = LIME; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 7, by); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 6);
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
    const pulse = 46 + Math.sin(game.elapsed * 6) * 7;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER; ctx.lineWidth = 7;
    ctx.setLineDash([15, 9]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(diff.x, diff.y, pulse + 10, 0, Math.PI * 2);
    ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const miss of game.misses) {
    const age = game.elapsed - miss.at;
    if (age > 1.1) continue;
    ctx.globalAlpha = 1 - age / 1.1;
    ctx.strokeStyle = CHILI; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(miss.x - 16, miss.y - 16); ctx.lineTo(miss.x + 16, miss.y + 16);
    ctx.moveTo(miss.x + 16, miss.y - 16); ctx.lineTo(miss.x - 16, miss.y + 16);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (game.lens.on && game.lens.panel === side) {
    // Keep the whole lens inside the panel, even at the picture edge.
    const x = Math.max(96, Math.min(PANEL_W - 96, game.lens.x));
    const y = Math.max(96, Math.min(PANEL_H - 96, game.lens.y));
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 94, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y); ctx.scale(1.9, 1.9); ctx.translate(-x, -y);
    drawPanelContent(ctx, game.scene, side);
    for (const diff of game.scene.diffs) if (diff.found) drawFoundRing(ctx, diff, game.elapsed);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, 94, 0, Math.PI * 2);
    ctx.strokeStyle = PAPER; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 94, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 68, y + 68); ctx.lineTo(x + 114, y + 114); ctx.stroke();
  }
  if (game.reticle.visible && game.reticle.panel === side) {
    const { x, y } = game.reticle;
    ctx.strokeStyle = PAPER; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = CHILI; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 40, y); ctx.lineTo(x - 15, y); ctx.moveTo(x + 15, y); ctx.lineTo(x + 40, y);
    ctx.moveTo(x, y - 40); ctx.lineTo(x, y - 15); ctx.moveTo(x, y + 15); ctx.lineTo(x, y + 40);
    ctx.stroke();
  }
  ctx.restore();
  roundBox(ctx, origin.x, origin.y, PANEL_W, PANEL_H, 12, null, INK, 4);
  const tag = side === 0 ? "PICTURE A" : "PICTURE B";
  roundBox(ctx, origin.x + 12, origin.y + 12, 128, 36, 8, INK, AMBER, 2.5);
  text(ctx, tag, origin.x + 76, origin.y + 31, 20, PAPER, "center");
}

function drawHud(ctx, game, soundOn) {
  const left = remaining(game);
  const def = game.scene.def;
  const modeLabel = game.playMode === "blitz" ? "BLITZ" : "CAMPAIGN";
  text(ctx, `District ${game.districtIndex + 1}/${DISTRICTS.length} · Tier ${def.tier + 1} · ${modeLabel}`,
    16, 24, 21, AMBER);
  text(ctx, def.name, 16, 58, 31, PAPER);

  // The remaining counter is the loudest thing on screen, by design.
  roundBox(ctx, 446, 8, 388, 70, 14, CHILI, PAPER, 4);
  text(ctx, `${left} LEFT TO FIND`, 640, 44, 41, PAPER, "center");

  const limit = game.playMode === "blitz" ? 150 : game.scene.timeLimit;
  const frac = Math.max(0, Math.min(1, game.timeLeft / limit));
  text(ctx, `${Math.ceil(game.timeLeft)}s`, 1264, 24, 31, frac < 0.2 ? CHILI : PAPER, "right");
  roundBox(ctx, 924, 44, 340, 22, 11, "#2c2145", PAPER, 2.5);
  if (frac > 0) {
    roundBox(ctx, 927, 47, Math.max(14, 334 * frac), 16, 8,
      frac < 0.2 ? CHILI : frac < 0.45 ? AMBER : LIME, null);
  }
  text(ctx, `Atlas ${game.campaignFound}/${TOTAL_DIFFERENCES} · ${game.score} pts · Streak x${game.streak} · Hints ${game.hintsLeft}`,
    16, 700, 20, PAPER);
  text(ctx, `Sound ${soundOn ? "on" : "off"} (S)`, 1264, 80, 16, PAPER, "right", 700);
  // Progress pips ride the centre divider: one lantern dot per
  // difference, lit as finds land, never covering the pictures.
  game.scene.diffs.forEach((diff, i) => {
    ctx.beginPath(); ctx.arc(640, 176 + i * 38, 10, 0, Math.PI * 2);
    ctx.fillStyle = diff.found ? LIME : "#4a3d6e"; ctx.fill();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 2.5; ctx.stroke();
  });
  for (const b of BUTTONS) {
    roundBox(ctx, b.x, b.y, b.w, b.h, 9, "#2c2145", AMBER, 2.5);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, PAPER, "center");
  }
  if (game.elapsed < game.messageUntil && game.mode === "playing") {
    // The message pill lives in the bottom strip, over the score line,
    // so it never hides a ring or an unfound difference in the pictures.
    ctx.font = `900 21px ${FONT}`;
    const w = Math.min(820, ctx.measureText(game.message).width + 40);
    roundBox(ctx, 16, 640, w, 36, 18, INK, AMBER, 3);
    text(ctx, game.message, 16 + w / 2, 659, 21, PAPER, "center");
  }
}

// The atlas map: twelve districts in three tier bands, cleared districts
// stamped, so campaign progress reads at a glance.
function drawMap(ctx, game) {
  ctx.fillStyle = "#171233";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, "Pasar Malam Atlas", 640, 46, 46, PAPER, "center");
  text(ctx, `12 districts, ${TOTAL_DIFFERENCES} differences, 3 tiers. Found ${game.campaignFound} so far. Pick a district, M to go back.`,
    640, 86, 21, AMBER, "center", 700);
  const cols = 4, cardW = 292, cardH = 168, gap = 16;
  const x0 = (VIEW_W - cols * cardW - (cols - 1) * gap) / 2, y0 = 112;
  DISTRICTS.forEach((def, i) => {
    const cx = x0 + (i % cols) * (cardW + gap);
    const cy = y0 + Math.floor(i / cols) * (cardH + gap);
    const sky = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
    sky.addColorStop(0, def.skyTop); sky.addColorStop(1, def.skyLow);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(cx, cy, cardW, cardH, 12); ctx.clip();
    ctx.fillStyle = sky; ctx.fillRect(cx, cy, cardW, cardH);
    for (let stripe = 0; stripe < 8; stripe++) {
      ctx.fillStyle = stripe % 2 ? def.awningB : def.awningA;
      ctx.fillRect(cx + (stripe * cardW) / 8, cy + 78, cardW / 8, 24);
    }
    ctx.fillStyle = "rgba(23,18,51,0.86)";
    ctx.fillRect(cx, cy + 102, cardW, cardH - 102);
    ctx.restore();
    const selected = i === game.districtIndex;
    roundBox(ctx, cx, cy, cardW, cardH, 12, null, selected ? LIME : PAPER, selected ? 5 : 2);
    text(ctx, `${i + 1}. ${def.name}`, cx + 14, cy + 28, 21, PAPER);
    text(ctx, `${TIERS[def.tier].name} · ${def.pattern}`, cx + 14, cy + 58, 18, AMBER, "left", 700);
    text(ctx, "11 differences", cx + 14, cy + 126, 20, PAPER, "left", 700);
    text(ctx, TIERS[def.tier].note, cx + 14, cy + 152, 16, "#cfc4ee", "left", 700);
    if (game.clearedDistricts.has(i)) {
      ctx.beginPath(); ctx.arc(cx + cardW - 30, cy + 30, 18, 0, Math.PI * 2);
      ctx.fillStyle = LIME; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + cardW - 39, cy + 30); ctx.lineTo(cx + cardW - 32, cy + 38);
      ctx.lineTo(cx + cardW - 20, cy + 21); ctx.stroke();
      text(ctx, "CLEARED", cx + cardW - 14, cy + 130, 18, LIME, "right");
    }
  });
}

function drawOverlay(ctx, game) {
  if (game.mode === "playing" || game.mode === "map") return;
  ctx.fillStyle = "rgba(18,11,36,0.72)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundBox(ctx, 320, 190, 640, 330, 20, "#241a42", AMBER, 4);
  if (game.mode === "paused") {
    text(ctx, "Paused", 640, 280, 54, PAPER, "center");
    text(ctx, "The lanterns wait for you.", 640, 340, 24, AMBER, "center", 700);
    text(ctx, "Press P to keep hunting", 640, 420, 26, PAPER, "center");
    return;
  }
  const cleared = game.mode === "cleared";
  const lastDistrict = game.districtIndex >= DISTRICTS.length - 1;
  text(ctx, cleared ? (lastDistrict ? "Atlas complete!" : "District cleared!") : "Lanterns out!",
    640, 262, 52, cleared ? LIME : CHILI, "center");
  text(ctx, cleared
    ? `All ${game.scene.diffs.length} differences found with ${Math.ceil(game.timeLeft)}s to spare. Atlas ${game.campaignFound}/${TOTAL_DIFFERENCES}.`
    : `You found ${foundCount(game)} of ${game.scene.diffs.length}. The rest stay hidden tonight.`,
    640, 322, 23, PAPER, "center", 700);
  text(ctx, `Score ${game.score}    Best streak x${game.bestStreak}`, 640, 372, 28, AMBER, "center");
  text(ctx, cleared && !lastDistrict ? "Press N for the next district, M for the atlas map"
    : "Press R to retry this district, M for the atlas map", 640, 442, 25, PAPER, "center");
}

export function drawFrame(ctx, game, soundOn) {
  ctx.fillStyle = "#171233";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = AMBER; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 92); ctx.lineTo(640, 632); ctx.stroke();
  drawPanel(ctx, game, 0);
  drawPanel(ctx, game, 1);
  drawHud(ctx, game, soundOn);
  if (game.mode === "map") drawMap(ctx, game);
  drawOverlay(ctx, game);
}
