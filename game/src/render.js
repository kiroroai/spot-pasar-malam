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

// Density layers, identical in both panels because every layer is drawn
// from the same backdrop seed. Purpose, per antislop: a night market is
// crowded by definition, so skyline, stalls, string bulbs and cobbles are
// the hunt ground itself, not decoration. Glow belongs only to real light
// sources (bulbs, lanterns, lit windows).
const BULBS = ["#ffb52e", "#ff7bac", "#2ec4b6", "#fff3d6", "#ff8c42"];

function bulb(ctx, x, y, r, color) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.4);
  glow.addColorStop(0, "rgba(255,196,64,0.3)");
  glow.addColorStop(1, "rgba(255,196,64,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill();
}

function stringLights(ctx, rng, rows) {
  rows.forEach(([y, sag, step], row) => {
    ctx.strokeStyle = "rgba(20,12,34,0.9)"; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = -10; x <= PANEL_W + 10; x += 18) {
      const t = (x + 10) / (PANEL_W + 20);
      const yy = y + Math.sin(t * Math.PI) * sag;
      if (x === -10) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    let i = 0;
    for (let x = 16 + (row % 2) * 19; x < PANEL_W - 8; x += step, i++) {
      const t = x / PANEL_W;
      const yy = y + Math.sin(t * Math.PI) * sag;
      ctx.strokeStyle = "rgba(20,12,34,0.9)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 9); ctx.stroke();
      bulb(ctx, x, yy + 15, 5.4, BULBS[(i + row * 2) % BULBS.length]);
    }
  });
}

function skyline(ctx, rng, def) {
  // Rooftops with lit windows fill the sky band behind every street.
  let bx = -14;
  let n = 0;
  while (bx < PANEL_W + 10) {
    const bw = rng.range(58, 102);
    const bh = rng.range(188, 294);
    const top = 336 - bh;
    ctx.fillStyle = ["#2e2450", "#382a58", "#241c42", "#33255f"][n % 4];
    ctx.fillRect(bx, top, bw, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 5, top); ctx.lineTo(bx + bw / 2, top - rng.range(20, 40));
    ctx.lineTo(bx + bw + 5, top); ctx.closePath();
    ctx.fillStyle = "#1c1436"; ctx.fill();
    ctx.strokeStyle = "rgba(255,243,214,0.16)"; ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 2, top + 2, bw - 4, bh - 4);
    for (let wy = top + 18; wy < 318; wy += 27) {
      for (let wx = bx + 11; wx < bx + bw - 12; wx += 22) {
        const lit = rng.chance(0.42);
        ctx.fillStyle = lit ? rng.pick(["rgba(255,214,106,0.78)", "rgba(255,181,46,0.72)", "rgba(46,196,182,0.55)"]) : "rgba(20,14,40,0.9)";
        ctx.fillRect(wx, wy, 11, 15);
        ctx.strokeStyle = "rgba(20,12,34,0.8)"; ctx.lineWidth = 1.2;
        ctx.strokeRect(wx, wy, 12, 16);
        if (lit && rng.chance(0.4)) {
          ctx.fillStyle = "rgba(36,21,54,0.8)";
          ctx.beginPath(); ctx.arc(wx + 6, wy + 9, 3.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(wx + 2.5, wy + 11, 7, 5);
        }
      }
    }
    if (n % 3 === 1) {
      // A vertical shop sign with bulb dots: market identity, not filler.
      const sx = bx + bw - 15;
      ctx.fillStyle = rng.pick([def.awningA, "#e8442e", "#2ec4b6", "#ffb52e"]);
      ctx.fillRect(sx, top + 26, 15, 74);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(sx, top + 26, 15, 74);
      for (let d = 0; d < 4; d++) bulb(ctx, sx + 7.5, top + 38 + d * 18, 3.2, "#fff3d6");
    }
    bx += bw + rng.range(1, 7);
    n++;
  }
}

function goodsPile(ctx, rng, x, y, w) {
  const cols = ["#e8442e", "#ffb52e", "#7ac74f", "#ff8c42", "#ff7bac", "#2ec4b6"];
  for (let row = 0; row < 3; row++) {
    const count = 6 - row * 2;
    for (let i = 0; i < count; i++) {
      const gx = x - w / 2 + (i + 0.5) * (w / count) + row * 5;
      const gy = y - row * 13;
      ctx.beginPath(); ctx.arc(gx, gy, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = cols[Math.floor(rng.range(0, cols.length)) % cols.length];
      ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(gx - 2.6, gy - 2.8, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
    }
  }
}

function shopfronts(ctx, rng, def) {
  // Four stalls with counters and stock: the mid ground every hunter scans.
  for (let stall = 0; stall < 4; stall++) {
    const sx = stall * (PANEL_W / 4), sw = PANEL_W / 4;
    ctx.fillStyle = "rgba(34,24,58,0.88)";
    ctx.fillRect(sx + 5, 344, sw - 10, 138);
    ctx.strokeStyle = "rgba(255,243,214,0.14)"; ctx.lineWidth = 1.5;
    for (let px = sx + 18; px < sx + sw - 8; px += 17) {
      ctx.beginPath(); ctx.moveTo(px, 348); ctx.lineTo(px, 478); ctx.stroke();
    }
    for (let stripe = 0; stripe < 6; stripe++) {
      ctx.fillStyle = stripe % 2 ? def.awningB : def.awningA;
      const x0 = sx + 2 + (stripe * (sw - 4)) / 6, x1 = sx + 2 + ((stripe + 1) * (sw - 4)) / 6;
      ctx.beginPath();
      ctx.moveTo(x0, 316); ctx.lineTo(x1, 316); ctx.lineTo(x1 + 6, 350); ctx.lineTo(x0 - 6, 350);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc((x0 + x1) / 2, 350, (x1 - x0) / 2, 0, Math.PI); ctx.fill();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.strokeRect(sx + 1, 315, sw - 2, 36);
    ctx.fillStyle = "#4c2f18";
    ctx.fillRect(sx + 8, 350, 8, 132); ctx.fillRect(sx + sw - 16, 350, 8, 132);
    for (let i = 0; i < 4; i++) bulb(ctx, sx + 26 + i * ((sw - 52) / 3), 366, 5.5, BULBS[(i + stall) % BULBS.length]);
    // Hanging stock silhouettes under the awning.
    for (let i = 0; i < 5; i++) {
      const hx = sx + 24 + i * ((sw - 48) / 4);
      ctx.strokeStyle = "rgba(20,12,34,0.85)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx, 352); ctx.lineTo(hx, 384); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx, 398, 10, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = BULBS[(i + stall * 2) % BULBS.length]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "rgba(36,21,54,0.5)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(hx, 398, 4.5, 13, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Counter with wood planks, goods piles and jars.
    ctx.fillStyle = "#6e4525"; ctx.fillRect(sx + 4, 440, sw - 8, 44);
    ctx.strokeStyle = "#4c2f18"; ctx.lineWidth = 2.5;
    for (const py of [452, 465, 477]) {
      ctx.beginPath(); ctx.moveTo(sx + 4, py); ctx.lineTo(sx + sw - 4, py); ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(sx + 4, 440, sw - 8, 44);
    goodsPile(ctx, rng, sx + sw * 0.3, 434, 74);
    goodsPile(ctx, rng, sx + sw * 0.72, 434, 62);
    for (let j = 0; j < 3; j++) {
      const jx = sx + 20 + j * 22;
      ctx.beginPath(); ctx.ellipse(jx, 424, 8, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = BULBS[(j + stall + 1) % BULBS.length]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
  }
}

function crowdRow(ctx, rng, y, step, scale, dark) {
  const skins = ["#f2c79b", "#d99a63", "#a96b3f", "#f6d7b0"];
  const hairs = ["#241536", "#3d2a1a", "#171233", "#54341d"];
  const clothes = dark
    ? ["#2a2148", "#33255f", "#3d2a44", "#26356b"]
    : ["#e8442e", "#2ec4b6", "#ffb52e", "#ff7bac", "#4d96ff", "#7ac74f"];
  let i = 0;
  for (let x = 18; x < PANEL_W; x += step, i++) {
    const r = rng.range(12, 16) * scale;
    const cy = y + rng.range(-4, 4);
    ctx.beginPath();
    ctx.moveTo(x - r * 1.5, PANEL_H + 4);
    ctx.quadraticCurveTo(x - r * 1.4, cy + r * 0.9, x, cy + r * 0.85);
    ctx.quadraticCurveTo(x + r * 1.4, cy + r * 0.9, x + r * 1.5, PANEL_H + 4);
    ctx.closePath();
    ctx.fillStyle = clothes[i % clothes.length]; ctx.fill();
    ctx.strokeStyle = "rgba(20,12,34,0.85)"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = dark ? hairs[i % hairs.length] : skins[i % skins.length]; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    if (i % 3 === 0) {
      ctx.beginPath(); ctx.ellipse(x, cy - r * 0.72, r * 1.35, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fillStyle = BULBS[i % BULBS.length]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    } else if (!dark) {
      ctx.beginPath(); ctx.arc(x, cy - r * 0.18, r * 0.96, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = hairs[i % hairs.length]; ctx.lineWidth = r * 0.5; ctx.stroke();
    }
  }
}

function groundTexture(ctx, rng, def) {
  ctx.fillStyle = "#3a2b45"; ctx.fillRect(0, 496, PANEL_W, PANEL_H - 496);
  // Woven mats under the stalls: batik identity at ground level.
  for (let m = 0; m < 3; m++) {
    const mx = 18 + m * 202;
    ctx.fillStyle = [def.awningA, "#2ec4b6", "#ff7bac"][m];
    ctx.globalAlpha = 0.34; ctx.fillRect(mx, 502, 178, 34); ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,243,214,0.5)"; ctx.lineWidth = 2;
    ctx.strokeRect(mx + 5, 506, 168, 26);
    ctx.fillStyle = "rgba(255,243,214,0.55)";
    for (let d = 0; d < 7; d++) {
      ctx.beginPath(); ctx.arc(mx + 22 + d * 24, 519, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(20,12,34,0.55)"; ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 506 + row * 14;
    for (let x = (row % 2) * 26 - 10; x < PANEL_W + 20; x += 52) {
      ctx.beginPath(); ctx.ellipse(x, y, 27, 7.5, 0, 0, Math.PI); ctx.stroke();
    }
  }
  for (const [px, pw, col] of [[0.24, 86, "rgba(246,183,60,0.34)"], [0.62, 66, "rgba(46,196,182,0.3)"], [0.86, 54, "rgba(255,123,172,0.28)"]]) {
    ctx.beginPath(); ctx.ellipse(PANEL_W * px, 528, pw, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
  }
}

function drawDensity(ctx, scene, rng) {
  const { def } = scene;
  // Skyline goes behind the district silhouette (called first from
  // drawBackdrop); everything below is the mid ground in front of it.
  if (["foodrow", "midway", "cloth", "spice", "ferris"].includes(def.pattern)) {
    shopfronts(ctx, rng, def);
  } else if (def.pattern === "garden") {
    // Hedge rows and flower beds instead of stalls.
    for (let row = 0; row < 3; row++) {
      const y = 372 + row * 52;
      for (let x = 20; x < PANEL_W; x += 46) {
        ctx.beginPath(); ctx.arc(x + (row % 2) * 22, y, 27, Math.PI, 0);
        ctx.fillStyle = row % 2 ? "#1e4636" : "#27604a"; ctx.fill();
        ctx.strokeStyle = "rgba(20,12,34,0.7)"; ctx.lineWidth = 2.5; ctx.stroke();
        for (let f = 0; f < 4; f++) {
          ctx.beginPath();
          ctx.arc(x + (row % 2) * 22 + rng.range(-18, 18), y - rng.range(2, 20), 4, 0, Math.PI * 2);
          ctx.fillStyle = BULBS[Math.floor(rng.range(0, 5)) % 5]; ctx.fill();
        }
      }
    }
    for (const tx of [52, 560]) {
      ctx.fillStyle = "#4c2f18"; ctx.fillRect(tx - 7, 300, 14, 190);
      for (const [ox, oy, r] of [[0, 268, 62], [-42, 300, 44], [42, 300, 44], [0, 222, 46]]) {
        ctx.beginPath(); ctx.arc(tx + ox, oy, r, 0, Math.PI * 2);
        ctx.fillStyle = "#1e4636"; ctx.fill();
        ctx.strokeStyle = "rgba(20,12,34,0.7)"; ctx.lineWidth = 3; ctx.stroke();
      }
      for (let i = 0; i < 9; i++) bulb(ctx, tx + rng.range(-58, 58), rng.range(216, 330), 5, BULBS[i % 5]);
    }
  } else if (def.pattern === "stage") {
    // Spotlight beams and a front audience: the stage has a crowd.
    for (const [x0, x1] of [[90, 250], [522, 362], [306, 306]]) {
      const beam = ctx.createLinearGradient(x0, 110, x1, 440);
      beam.addColorStop(0, "rgba(255,214,106,0.34)");
      beam.addColorStop(1, "rgba(255,214,106,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x0 - 14, 108); ctx.lineTo(x0 + 14, 108);
      ctx.lineTo(x1 + 86, 448); ctx.lineTo(x1 - 86, 448);
      ctx.closePath(); ctx.fill();
    }
    crowdRow(ctx, rng, 512, 44, 1, true);
  } else if (def.pattern === "parade") {
    // Marching crowd silhouettes fill the avenue between the ranks.
    crowdRow(ctx, rng, 508, 42, 1.05, false);
    for (const px of [120, 492]) {
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(px, 540); ctx.lineTo(px, 196); ctx.stroke();
      for (let i = 0; i < 4; i++) bulb(ctx, px, 222 + i * 74, 9, BULBS[(i + (px > 300 ? 2 : 0)) % 5]);
    }
  } else if (def.pattern === "train") {
    // Platform crowd, luggage and hanging lamps in front of the carriage.
    for (let i = 0; i < 7; i++) bulb(ctx, 60 + i * 82, 92, 7, BULBS[i % 5]);
    crowdRow(ctx, rng, 500, 52, 0.95, false);
    for (let i = 0; i < 6; i++) {
      const lx = 44 + i * 102;
      ctx.fillStyle = BULBS[(i + 1) % 5];
      ctx.fillRect(lx, 492, 34, 26);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(lx, 492, 34, 26);
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx + 8, 492); ctx.lineTo(lx + 8, 482);
      ctx.lineTo(lx + 26, 482); ctx.lineTo(lx + 26, 492); ctx.stroke();
    }
  } else if (def.pattern === "shelves") {
    // Shelf back stock: jar and toy silhouettes behind the hunt props.
    for (const y of [150, 300, 448]) {
      for (let x = 52; x < PANEL_W - 30; x += 42) {
        ctx.beginPath(); ctx.ellipse(x, y, 13, 19, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(84,52,29,0.85)"; ctx.fill();
        ctx.strokeStyle = "rgba(20,12,34,0.8)"; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(x - 4, y - 7, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,214,106,0.7)"; ctx.fill();
      }
    }
  } else if (def.pattern === "pier" || def.pattern === "harbour") {
    // Light reflections and extra hulls so the water is never flat.
    for (let i = 0; i < 26; i++) {
      const x = rng.range(8, PANEL_W - 40), y = rng.range(352, 528);
      ctx.strokeStyle = rng.pick(["rgba(255,214,106,0.5)", "rgba(46,196,182,0.45)", "rgba(255,243,214,0.4)"]);
      ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rng.range(18, 44), y); ctx.stroke();
    }
    for (let i = 0; i < 8; i++) bulb(ctx, 40 + i * 76, 322 + (i % 2) * 14, 6, BULBS[i % 5]);
    // Foreground dock boards and barrels: the viewer stands on the pier,
    // so the bottom strip is wood, not open water.
    ctx.fillStyle = "#5e3c1a"; ctx.fillRect(0, 502, PANEL_W, PANEL_H - 502);
    ctx.strokeStyle = "#3d2712"; ctx.lineWidth = 3;
    for (let x = 0; x <= PANEL_W; x += 54) {
      ctx.beginPath(); ctx.moveTo(x, 502); ctx.lineTo(x - 14, PANEL_H); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(PANEL_W, 520); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const bx2 = 96 + i * 112;
      ctx.beginPath(); ctx.ellipse(bx2, 492, 17, 21, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#8a5a2b"; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = "#5e3c1a"; ctx.lineWidth = 3;
      for (const dy of [-9, 2, 12]) {
        ctx.beginPath(); ctx.ellipse(bx2, 492 + dy, 16, 5, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
    }
  }
  stringLights(ctx, rng, def.pattern === "shelves" || def.pattern === "train"
    ? [[44, 30, 44]]
    : [[58, 42, 42], [152, 48, 46], [258, 44, 50]]);
  if (!["pier", "harbour", "train"].includes(def.pattern)) groundTexture(ctx, rng, def);
}

// Foreground framing, drawn over the props at the panel edges only: the
// viewer stands inside the crowd, so heads and corner crates crop the
// frame. Identical in both panels, never over a hunt prop centre.
function drawForeground(ctx, scene) {
  const rng = makeRng(`${scene.backdropSeed}-fg`);
  for (const sideX of [14, PANEL_W - 14]) {
    ctx.fillStyle = "#241536";
    ctx.fillRect(sideX - 5, 0, 10, PANEL_H);
    ctx.fillStyle = "rgba(255,243,214,0.25)";
    ctx.fillRect(sideX - 5, 0, 3, PANEL_H);
    [96, 226, 356].forEach((y, i) => {
      bulb(ctx, sideX, y, 11, BULBS[(i + (sideX > 300 ? 2 : 0)) % BULBS.length]);
    });
  }
  for (const cx of [36, PANEL_W - 36]) {
    for (let level = 0; level < 2; level++) {
      const y = 522 - level * 34;
      ctx.fillStyle = level ? "#b07a3f" : "#8a5a2b";
      ctx.fillRect(cx - 34, y - 16, 68, 34);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(cx - 34, y - 16, 68, 34);
      ctx.strokeStyle = "#5e3c1a"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 34, y - 16); ctx.lineTo(cx + 34, y + 18);
      ctx.moveTo(cx - 34, y + 1); ctx.lineTo(cx + 34, y + 1);
      ctx.stroke();
    }
    goodsPile(ctx, rng, cx, 478, 58);
  }
  crowdRow(ctx, rng, 526, 46, 1, true);
}

function drawBackdrop(ctx, scene) {
  const rng = makeRng(scene.backdropSeed);
  drawSky(ctx, scene, rng);
  skyline(ctx, rng, scene.def);
  drawDistrictSilhouette(ctx, scene, rng);
  drawDensity(ctx, scene, rng);
}

function drawPanelContent(ctx, scene, side) {
  drawBackdrop(ctx, scene);
  const props = side === 0 ? scene.props : scene.twins;
  const sorted = props.slice().sort((a, b) =>
    ((a.back ? 0 : 1) - (b.back ? 0 : 1)) || (a.y - b.y));
  for (const p of sorted) drawProp(ctx, p);
  drawForeground(ctx, scene);
}

function drawFoundRing(ctx, diff, elapsed) {
  const pop = Math.min(1, (elapsed - diff.foundAt) * 4);
  const r = Math.min(60, Math.max(40, diff.r * 0.92)) * (1.25 - 0.25 * pop);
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
    // Mini street in every card: rooftops, lit windows, string bulbs and
    // a goods counter, so the atlas shows the market, not blank bands.
    const cardRng = makeRng(`atlas-card-${i}`);
    let bx = cx - 6;
    while (bx < cx + cardW) {
      const bw = cardRng.range(34, 58), bh = cardRng.range(38, 66);
      ctx.fillStyle = "rgba(28,20,54,0.88)";
      ctx.fillRect(bx, cy + 102 - bh, bw, bh);
      ctx.beginPath();
      ctx.moveTo(bx - 3, cy + 102 - bh); ctx.lineTo(bx + bw / 2, cy + 88 - bh);
      ctx.lineTo(bx + bw + 3, cy + 102 - bh); ctx.closePath(); ctx.fill();
      for (let wy = cy + 110 - bh; wy < cy + 94; wy += 15) {
        for (let wx = bx + 7; wx < bx + bw - 8; wx += 14) {
          ctx.fillStyle = cardRng.chance(0.5) ? "rgba(255,214,106,0.9)" : "rgba(20,14,40,0.9)";
          ctx.fillRect(wx, wy, 7, 9);
        }
      }
      bx += bw + 3;
    }
    for (let b = 0; b < 9; b++) {
      bulb(ctx, cx + 20 + b * 31, cy + 72 + Math.sin((b / 8) * Math.PI) * 12, 4, BULBS[(b + i) % BULBS.length]);
    }
    for (let stripe = 0; stripe < 8; stripe++) {
      ctx.fillStyle = stripe % 2 ? def.awningB : def.awningA;
      ctx.fillRect(cx + (stripe * cardW) / 8, cy + 84, cardW / 8, 18);
      ctx.beginPath();
      ctx.arc(cx + (stripe + 0.5) * (cardW / 8), cy + 102, cardW / 16, 0, Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.strokeRect(cx, cy + 84, cardW, 18);
    ctx.fillStyle = "rgba(23,18,51,0.9)";
    ctx.fillRect(cx, cy + 104, cardW, cardH - 104);
    // Goods piles peeking over the card footer.
    for (let g = 0; g < 12; g++) {
      ctx.beginPath(); ctx.arc(cx + 16 + g * 24, cy + 108, 7, 0, Math.PI * 2);
      ctx.fillStyle = BULBS[(g + i * 2) % BULBS.length]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "rgba(23,18,51,0.48)";
    ctx.fillRect(cx + 2, cy + 2, cardW - 4, 70);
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
