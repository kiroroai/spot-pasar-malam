// props.js: one job, drawing every market prop with bold poster shapes.
// A prop is plain data {type,x,y,s,color,alt,glyph,flip,lit,count}; the
// left panel draws it as built, the right panel draws its mutated twin.
// Thick ink outlines keep each prop readable when the sheet shrinks.

export const INK = "#241536";
export const PROP_COLORS = [
  "#e8442e", "#ffb52e", "#2ec4b6", "#ff7bac", "#7ac74f",
  "#4d96ff", "#f6f0e6", "#ff8c42", "#9b5de5", "#00b4d8",
];

function outline(ctx, width) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill(); outline(ctx, 3); ctx.stroke();
}

function box(ctx, x, y, w, h, fill, r = 4) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
  ctx.fillStyle = fill; ctx.fill(); outline(ctx, 3); ctx.stroke();
}

const drawLantern = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x, y - s * 0.95); ctx.stroke();
  if (p.lit) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, s * 2.1);
    glow.addColorStop(0, "rgba(255,196,64,0.55)");
    glow.addColorStop(1, "rgba(255,196,64,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, s * 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.82, s, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.lit ? p.color : "#5b5470"; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.strokeStyle = "rgba(36,21,54,0.55)"; ctx.lineWidth = 2;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * s + 2, s * 0.98, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Painted bands and a lit core, so the lantern is paper and light,
  // not a flat oval.
  ctx.strokeStyle = p.lit ? "rgba(255,243,214,0.9)" : "rgba(255,243,214,0.35)";
  ctx.lineWidth = s * 0.13;
  for (const dy of [-0.42, 0.42]) {
    ctx.beginPath(); ctx.ellipse(x, y + dy * s, s * 0.72, s * 0.2, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  if (p.lit) {
    ctx.beginPath(); ctx.ellipse(x - s * 0.24, y - s * 0.3, s * 0.2, s * 0.36, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fill();
  }
  box(ctx, x, y - s * 1.02, s * 0.7, s * 0.28, "#8a5a2b", 2);
  ctx.strokeStyle = p.color; ctx.lineWidth = 3;
  for (const dx of [-0.25, 0, 0.25]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + s); ctx.lineTo(x + dx * s, y + s * 1.45); ctx.stroke();
  }
};

const drawSign = (ctx, p) => {
  const { x, y, s } = p;
  // Posts and a bulb row: a stall sign bolted to the street, not a label.
  ctx.strokeStyle = "#4c2f18"; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - s * 0.95, y + s * 0.4); ctx.lineTo(x - s * 0.95, y + s * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.95, y + s * 0.4); ctx.lineTo(x + s * 0.95, y + s * 1.55); ctx.stroke();
  box(ctx, x, y, s * 2.5, s * 1.15, p.color, 6);
  ctx.strokeStyle = "rgba(36,21,54,0.28)"; ctx.lineWidth = 2;
  for (const dy of [-0.32, 0.34]) {
    ctx.beginPath(); ctx.moveTo(x - s * 1.2, y + dy * s); ctx.lineTo(x + s * 1.2, y + dy * s); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    circle(ctx, x - s * 1.05 + i * s * 0.525, y - s * 0.68, s * 0.11, "#ffd76a");
  }
  ctx.strokeStyle = "rgba(255,243,214,0.9)"; ctx.lineWidth = 2.5;
  ctx.strokeRect(x - s * 1.12, y - s * 0.44, s * 2.24, s * 0.88);
  // Cream boards get ink letters; coloured boards get cream letters.
  ctx.fillStyle = p.color === "#f6f0e6" || p.color === "#ffb52e" ? INK : "#fff3d6";
  ctx.font = `900 ${Math.round(s * 0.72)}px "Trebuchet MS",sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.glyph, x, y + 1);
  circle(ctx, x - s * 1.05, y - s * 0.38, 3, "#fff3d6");
  circle(ctx, x + s * 1.05, y - s * 0.38, 3, "#fff3d6");
};

const drawCrate = (ctx, p) => {
  const { x, y, s } = p;
  box(ctx, x, y, s * 1.9, s * 1.35, "#b07a3f", 3);
  ctx.strokeStyle = "#7c5225"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.95, y - s * 0.22); ctx.lineTo(x + s * 0.95, y - s * 0.22);
  ctx.moveTo(x - s * 0.95, y + s * 0.25); ctx.lineTo(x + s * 0.95, y + s * 0.25);
  ctx.moveTo(x - s * 0.95, y - s * 0.67); ctx.lineTo(x + s * 0.95, y + s * 0.67);
  ctx.stroke();
  for (let i = 0; i < p.count; i++) {
    const fx = x - s * 0.6 + i * s * 0.6;
    circle(ctx, fx, y - s * 0.78, s * 0.34, p.color);
    ctx.beginPath(); ctx.arc(fx - s * 0.11, y - s * 0.9, s * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
    ctx.strokeStyle = "#3d7a2e"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(fx, y - s * 1.05); ctx.lineTo(fx + 4, y - s * 1.25); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(fx + s * 0.2, y - s * 1.18, s * 0.17, s * 0.08, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = "#43a85c"; ctx.fill(); outline(ctx, 1.8); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,243,214,0.9)";
  ctx.fillRect(x - s * 0.34, y + s * 0.34, s * 0.68, s * 0.3);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - s * 0.34, y + s * 0.34, s * 0.68, s * 0.3);
};

const drawFruitPile = (ctx, p) => {
  const { x, y, s } = p;
  ctx.beginPath();
  ctx.moveTo(x - s * 1.25, y + s * 0.55); ctx.lineTo(x + s * 1.25, y + s * 0.55);
  ctx.lineTo(x + s * 0.95, y + s * 0.95); ctx.lineTo(x - s * 0.95, y + s * 0.95);
  ctx.closePath(); ctx.fillStyle = "#8a5a2b"; ctx.fill(); outline(ctx, 3); ctx.stroke();
  const rows = [[-0.75, 0.3], [-0.25, 0.3], [0.25, 0.3], [0.75, 0.3],
                [-0.5, -0.12], [0, -0.12], [0.5, -0.12], [-0.25, -0.52], [0.25, -0.52]];
  rows.slice(0, p.count + 4).forEach(([dx, dy], i) => {
    circle(ctx, x + dx * s, y + dy * s, s * 0.34, i % 3 === 2 ? p.alt : p.color);
    ctx.beginPath(); ctx.arc(x + (dx - 0.11) * s, y + (dy - 0.12) * s, s * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
  });
  circle(ctx, x, y - s * 0.92, s * 0.34, p.color);
  ctx.beginPath(); ctx.ellipse(x + s * 0.22, y - s * 1.24, s * 0.2, s * 0.09, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = "#43a85c"; ctx.fill(); outline(ctx, 2); ctx.stroke();
  ctx.strokeStyle = "#5e3c1a"; ctx.lineWidth = 2.5;
  for (const dx of [-0.7, -0.24, 0.24, 0.7]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + s * 0.58); ctx.lineTo(x + dx * s * 0.82, y + s * 0.92); ctx.stroke();
  }
};

const drawUmbrella = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.lineTo(s * 0.28, s * 1.5); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i * Math.PI) / 6, a1 = Math.PI + ((i + 1) * Math.PI) / 6;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.1);
    ctx.arc(0, -s * 0.1, s * 1.45, a0, a1); ctx.closePath();
    ctx.fillStyle = i % 2 ? p.alt : p.color; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
    const am = Math.PI + ((i + 0.5) * Math.PI) / 6;
    ctx.beginPath();
    ctx.arc(Math.cos(am) * s * 1.08, -s * 0.1 + Math.sin(am) * s * 1.08, s * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,243,214,0.9)"; ctx.fill();
  }
  circle(ctx, 0, -s * 1.62, s * 0.14, p.color);
  ctx.restore();
};

const drawBalloon = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = "rgba(255,243,214,0.85)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.95);
  ctx.quadraticCurveTo(x + (p.flip ? -14 : 14), y + s * 1.7, x, y + s * 2.3); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.78, s, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.34, s * 0.98, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,243,214,0.34)"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - s * 0.3, y - s * 0.38, s * 0.2, s * 0.34, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 5, y + s * 0.95); ctx.lineTo(x + 5, y + s * 0.95); ctx.lineTo(x, y + s * 1.15);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 2); ctx.stroke();
};

const drawPlant = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = "#2e7d46"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < p.count + 3; i++) {
    const a = -Math.PI / 2 + (i - (p.count + 2) / 2) * 0.42;
    const tipX = x + Math.cos(a) * s * 1.5, tipY = y - s * 0.2 + Math.sin(a) * s * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.2);
    ctx.quadraticCurveTo(x + Math.cos(a) * s * 0.7, y - s * 0.2 + Math.sin(a) * s * 0.9, tipX, tipY);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(tipX, tipY, s * 0.34, s * 0.16, a, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? "#43a85c" : "#2e7d46"; ctx.fill(); outline(ctx, 2); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - s * 0.72, y); ctx.lineTo(x + s * 0.72, y);
  ctx.lineTo(x + s * 0.5, y + s * 0.95); ctx.lineTo(x - s * 0.5, y + s * 0.95);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.fillStyle = "rgba(255,243,214,0.85)";
  ctx.fillRect(x - s * 0.66, y + s * 0.16, s * 1.32, s * 0.16);
  for (const dx of [-0.38, 0, 0.38]) circle(ctx, x + dx * s, y + s * 0.58, s * 0.12, p.alt);
  for (const [dx, dy] of [[-0.72, -0.86], [0.66, -0.94], [0.04, -1.28]]) {
    circle(ctx, x + dx * s, y + dy * s, s * 0.16, p.alt);
    circle(ctx, x + dx * s, y + dy * s, s * 0.07, "#ffd76a");
  }
};

const drawWindow = (ctx, p) => {
  const { x, y, s } = p;
  box(ctx, x, y, s * 1.35, s * 1.7, p.lit ? "#ffd76a" : "#3a3260", 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.85); ctx.lineTo(x, y + s * 0.85);
  ctx.moveTo(x - s * 0.67, y); ctx.lineTo(x + s * 0.67, y);
  ctx.stroke();
  if (p.lit) {
    ctx.fillStyle = "rgba(36,21,54,0.75)";
    ctx.beginPath(); ctx.arc(x + (p.flip ? -s * 0.3 : s * 0.3), y + s * 0.28, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + (p.flip ? -s * 0.52 : s * 0.08), y + s * 0.45, s * 0.44, s * 0.4);
  }
  if (p.lit) {
    ctx.fillStyle = "rgba(232,68,46,0.75)";
    ctx.fillRect(x - s * 0.64, y - s * 0.82, s * 0.2, s * 1.6);
    ctx.fillRect(x + s * 0.44, y - s * 0.82, s * 0.2, s * 1.6);
  }
  box(ctx, x, y - s * 0.98, s * 1.6, s * 0.24, p.color, 3);
  for (let i = 0; i < 4; i++) circle(ctx, x - s * 0.6 + i * s * 0.4, y + s * 0.98, s * 0.11, p.alt);
};

const drawFlag = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.lineTo(0, s * 1.3); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.3);
  ctx.quadraticCurveTo(s * 0.9, -s * 1.05, s * 1.7, -s * 1.25);
  ctx.quadraticCurveTo(s * 0.9, -s * 0.55, 0, -s * 0.45);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.strokeStyle = "rgba(255,243,214,0.85)"; ctx.lineWidth = s * 0.13;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.86);
  ctx.quadraticCurveTo(s * 0.9, -s * 0.66, s * 1.66, -s * 0.84);
  ctx.stroke();
  circle(ctx, s * 0.62, -s * 0.88, s * 0.2, p.alt);
  circle(ctx, 0, -s * 1.38, s * 0.13, "#ffd76a");
  ctx.restore();
};

const drawPerson = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  // Trousers and shoes, not stick legs: the crowd has to read as people
  // at thumbnail size, with faces and clothing variety.
  ctx.strokeStyle = "#2e3a67"; ctx.lineWidth = s * 0.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-s * 0.14, s * 0.3); ctx.lineTo(-s * 0.46, s * 1.32); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.16, s * 0.3); ctx.lineTo(s * 0.52, s * 1.28); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.ellipse(-s * 0.52, s * 1.42, s * 0.26, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * 0.6, s * 1.38, s * 0.26, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  // Far arm behind the shirt, near arm carries the ball (flip reads here).
  ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.3;
  ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.55); ctx.lineTo(-s * 0.82, s * 0.22); ctx.stroke();
  circle(ctx, -s * 0.85, s * 0.3, s * 0.16, "#f2c79b");
  ctx.beginPath();
  ctx.moveTo(-s * 0.56, s * 0.42); ctx.lineTo(s * 0.56, s * 0.42);
  ctx.lineTo(s * 0.42, -s * 0.78); ctx.lineTo(-s * 0.42, -s * 0.78);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3); ctx.stroke();
  // Batik dots and a sash stripe: pattern identity, same in both twins
  // except when the shirt itself is the recolored difference.
  ctx.fillStyle = "rgba(255,243,214,0.85)";
  for (const [dx, dy] of [[-0.28, -0.5], [0.05, -0.58], [0.3, -0.42], [-0.12, -0.18], [0.22, -0.08], [-0.34, 0.08]]) {
    ctx.beginPath(); ctx.arc(dx * s, dy * s, s * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = p.alt; ctx.lineWidth = s * 0.18;
  ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.3); ctx.lineTo(s * 0.5, s * 0.3); ctx.stroke();
  ctx.strokeStyle = "rgba(36,21,54,0.55)"; ctx.lineWidth = s * 0.12;
  ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.72); ctx.lineTo(s * 0.34, s * 0.36); ctx.stroke();
  ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.32;
  ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.58); ctx.lineTo(s * 0.98, s * 0.02); ctx.stroke();
  circle(ctx, s * 1.04, s * 0.08, s * 0.17, "#f2c79b");
  circle(ctx, s * 1.18, s * 0.34, s * 0.34, p.alt);
  ctx.beginPath(); ctx.arc(s * 1.06, s * 0.22, s * 0.12, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
  // Face: eyes, smile, cheeks, hair under the hat brim.
  circle(ctx, 0, -s * 1.1, s * 0.46, "#f2c79b");
  ctx.fillStyle = "rgba(255,123,172,0.55)";
  ctx.beginPath(); ctx.arc(-s * 0.28, -s * 0.98, s * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.28, -s * 0.98, s * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-s * 0.16, -s * 1.14, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.16, -s * 1.14, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, -s * 1.04, s * 0.18, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -s * 1.38, s * 0.84, s * 0.21, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -s * 1.38, s * 0.46, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.strokeStyle = "rgba(36,21,54,0.6)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -s * 1.38, s * 0.46, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.restore();
};

const drawJar = (ctx, p) => {
  const { x, y, s } = p;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y - s * 0.95); ctx.lineTo(x + s * 0.42, y - s * 0.95);
  ctx.quadraticCurveTo(x + s * 0.95, y - s * 0.2, x + s * 0.8, y + s * 0.6);
  ctx.quadraticCurveTo(x + s * 0.7, y + s, x, y + s);
  ctx.quadraticCurveTo(x - s * 0.7, y + s, x - s * 0.8, y + s * 0.6);
  ctx.quadraticCurveTo(x - s * 0.95, y - s * 0.2, x - s * 0.42, y - s * 0.95);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.strokeStyle = "rgba(255,243,214,0.9)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - s * 0.78, y + s * 0.1); ctx.lineTo(x + s * 0.78, y + s * 0.1); ctx.stroke();
  ctx.fillStyle = "rgba(255,243,214,0.8)";
  for (const [dx, dy] of [[-0.45, -0.35], [0.42, -0.3], [-0.52, 0.42], [0.5, 0.48]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, s * 0.11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(x - s * 0.34, y - s * 0.42, s * 0.14, s * 0.34, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fill();
  box(ctx, x, y - s * 1.08, s * 0.95, s * 0.3, "#8a5a2b", 3);
  circle(ctx, x, y + s * 0.52, s * 0.2, p.alt);
};

const drawCat = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.5);
  ctx.quadraticCurveTo(-s * 1.5, s * 0.2, -s * 1.35, -s * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.95, s * 0.62, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3); ctx.stroke();
  circle(ctx, s * 0.85, -s * 0.25, s * 0.52, p.color);
  for (const dx of [0.55, 1.12]) {
    ctx.beginPath();
    ctx.moveTo(s * dx, -s * 0.62); ctx.lineTo(s * (dx + 0.12), -s * 1.05); ctx.lineTo(s * (dx + 0.34), -s * 0.55);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
  }
  circle(ctx, s * 0.72, -s * 0.3, s * 0.09, INK);
  circle(ctx, s * 1.02, -s * 0.3, s * 0.09, INK);
  ctx.beginPath(); ctx.ellipse(s * 0.87, -s * 0.08, s * 0.2, s * 0.14, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff3d6"; ctx.fill();
  ctx.fillStyle = "#ff7bac";
  ctx.beginPath(); ctx.moveTo(s * 0.8, -s * 0.14); ctx.lineTo(s * 0.94, -s * 0.14);
  ctx.lineTo(s * 0.87, -s * 0.04); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,243,214,0.9)"; ctx.lineWidth = 2; ctx.lineCap = "round";
  for (const dy of [-0.12, 0.02]) {
    ctx.beginPath(); ctx.moveTo(s * 0.98, dy * s); ctx.lineTo(s * 1.42, (dy - 0.08) * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.76, dy * s); ctx.lineTo(s * 0.38, (dy - 0.08) * s); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(36,21,54,0.45)"; ctx.lineWidth = s * 0.14;
  for (const dx of [-0.62, -0.05, 0.42]) {
    ctx.beginPath(); ctx.moveTo(dx * s, -s * 0.22); ctx.lineTo((dx + 0.1) * s, s * 0.78); ctx.stroke();
  }
  ctx.strokeStyle = p.alt; ctx.lineWidth = s * 0.2;
  ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.15); ctx.lineTo(-s * 0.18, s * 0.8); ctx.stroke();
  circle(ctx, -s * 0.22, s * 0.34, s * 0.13, "#ffd76a");
  ctx.restore();
};

const drawKite = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.25); ctx.lineTo(s * 0.95, 0); ctx.lineTo(0, s * 1.45); ctx.lineTo(-s * 0.95, 0);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.lineTo(0, s * 1.45);
  ctx.moveTo(-s * 0.95, 0); ctx.lineTo(s * 0.95, 0);
  ctx.strokeStyle = "rgba(36,21,54,0.6)"; ctx.lineWidth = 2.5; ctx.stroke();
  circle(ctx, 0, 0, s * 0.24, p.alt);
  ctx.fillStyle = "rgba(255,243,214,0.8)";
  for (const [dx, dy] of [[-0.45, -0.5], [0.45, -0.5], [-0.45, 0.55], [0.45, 0.55]]) {
    ctx.beginPath(); ctx.arc(dx * s, dy * s, s * 0.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,243,214,0.9)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, s * 1.45);
  ctx.quadraticCurveTo(s * 0.7, s * 2, s * 0.2, s * 2.6); ctx.stroke();
  for (const [tx, ty] of [[0.34, 1.78], [0.42, 2.12], [0.28, 2.46]]) {
    ctx.beginPath();
    ctx.moveTo(tx * s - s * 0.18, ty * s); ctx.lineTo(tx * s + s * 0.18, ty * s);
    ctx.lineTo(tx * s, ty * s + s * 0.22); ctx.closePath();
    ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 1.8); ctx.stroke();
  }
  ctx.restore();
};

const drawLampPost = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y + s * 1.6); ctx.lineTo(x, y - s * 1.1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - s * 1.1);
  ctx.quadraticCurveTo(x + (p.flip ? -s : s), y - s * 1.45, x + (p.flip ? -s * 1.15 : s * 1.15), y - s * 0.95);
  ctx.stroke();
  const lx = x + (p.flip ? -s * 1.15 : s * 1.15);
  if (p.lit) {
    const glow = ctx.createRadialGradient(lx, y - s * 0.7, 2, lx, y - s * 0.7, s * 1.9);
    glow.addColorStop(0, "rgba(255,214,106,0.6)");
    glow.addColorStop(1, "rgba(255,214,106,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, y - s * 0.7, s * 1.9, 0, Math.PI * 2); ctx.fill();
  }
  circle(ctx, lx, y - s * 0.7, s * 0.42, p.lit ? "#ffd76a" : "#5b5470");
  ctx.beginPath();
  ctx.moveTo(lx - s * 0.52, y - s * 1.02); ctx.lineTo(lx, y - s * 1.42); ctx.lineTo(lx + s * 0.52, y - s * 1.02);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
  circle(ctx, x, y + s * 0.55, s * 0.17, p.color);
  box(ctx, x, y + s * 1.62, s * 0.9, s * 0.28, p.color, 3);
};

const drawBasket = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y - s * 0.15, s * 0.85, Math.PI, 0); ctx.stroke();
  for (let i = 0; i < p.count; i++) {
    circle(ctx, x - s * 0.55 + i * s * 0.55, y - s * 0.28, s * 0.32, i % 2 ? p.alt : p.color);
  }
  ctx.beginPath();
  ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.72, y + s * 0.95);
  ctx.lineTo(x - s * 0.72, y + s * 0.95); ctx.closePath();
  ctx.fillStyle = "#c98d4b"; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 2.5;
  for (const t of [0.3, 0.62]) {
    ctx.beginPath(); ctx.moveTo(x - s * (1 - t * 0.28), y + s * t);
    ctx.lineTo(x + s * (1 - t * 0.28), y + s * t); ctx.stroke();
  }
  for (const dx of [-0.62, -0.22, 0.22, 0.62]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + s * 0.04);
    ctx.lineTo(x + dx * s * 0.74, y + s * 0.92); ctx.stroke();
  }
  ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.16;
  ctx.beginPath(); ctx.moveTo(x - s * 0.96, y + s * 0.1); ctx.lineTo(x + s * 0.96, y + s * 0.1); ctx.stroke();
};

const drawBanner = (ctx, p) => {
  const { x, y, s } = p;
  // Banners never mirror: their word must stay readable in both panels.
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-s * 1.5, -s * 0.7); ctx.lineTo(s * 1.5, -s * 0.7); ctx.lineTo(s * 1.5, s * 0.55);
  ctx.lineTo(0, s * 0.18); ctx.lineTo(-s * 1.5, s * 0.55); ctx.closePath();
  ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.strokeStyle = "rgba(255,243,214,0.85)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-s * 1.38, -s * 0.56); ctx.lineTo(s * 1.38, -s * 0.56); ctx.stroke();
  for (let i = 0; i < 6; i++) circle(ctx, -s * 1.25 + i * s * 0.5, -s * 0.82, s * 0.1, "#ffd76a");
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const dx of [-1.38, 1.38]) {
    ctx.beginPath(); ctx.moveTo(dx * s, -s * 0.7); ctx.lineTo(dx * s, s * 0.95); ctx.stroke();
  }
  ctx.fillStyle = "#fff3d6";
  ctx.font = `900 ${Math.round(s * 0.66)}px "Trebuchet MS",sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.glyph, 0, -s * 0.08);
  ctx.restore();
};

// District stock added for the Atlas campaign: each new district needed
// props its own street would sell, drawn at the same poster weight.

const drawCabin = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - s * 1.5); ctx.lineTo(x, y - s * 0.8); ctx.stroke();
  // An unlit cabin keeps its paint; only the window goes dark, so the
  // difference reads as a light out, not a broken grey box.
  box(ctx, x, y, s * 1.7, s * 1.55, p.color, 9);
  ctx.strokeStyle = "rgba(36,21,54,0.35)"; ctx.lineWidth = 2.5;
  for (const dx of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y - s * 0.72); ctx.lineTo(x + dx * s, y + s * 0.72); ctx.stroke();
  }
  box(ctx, x, y - s * 0.12, s * 1.25, s * 0.8, p.lit ? "#ffd76a" : "#3a3260", 6);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.52); ctx.lineTo(x, y + s * 0.28);
  ctx.moveTo(x - s * 0.62, y - s * 0.12); ctx.lineTo(x + s * 0.62, y - s * 0.12);
  ctx.stroke();
  if (p.lit) {
    // A passenger silhouette in the lit window.
    ctx.fillStyle = "rgba(36,21,54,0.85)";
    ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.2, s * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - s * 0.48, y - s * 0.05, s * 0.36, s * 0.32);
    ctx.beginPath(); ctx.arc(x + s * 0.34, y - s * 0.16, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + s * 0.2, y - s * 0.03, s * 0.3, s * 0.3);
  }
  for (let i = 0; i < 4; i++) circle(ctx, x - s * 0.6 + i * s * 0.4, y + s * 0.58, s * 0.1, p.alt);
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 0.78); ctx.lineTo(x, y - s * 1.35); ctx.lineTo(x + s, y - s * 0.78);
  ctx.closePath(); ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 3); ctx.stroke();
  circle(ctx, x, y - s * 1.45, s * 0.16, p.alt);
};

const drawBoat = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-s * 0.15, s * 0.35); ctx.lineTo(-s * 0.15, -s * 1.55); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.05, -s * 1.5); ctx.lineTo(s * 1.05, s * 0.3); ctx.lineTo(-s * 0.05, s * 0.3);
  ctx.closePath(); ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 1.45, s * 0.42); ctx.lineTo(s * 1.45, s * 0.42);
  ctx.lineTo(s * 0.95, s * 1.1); ctx.lineTo(-s * 0.95, s * 1.1);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.strokeStyle = "rgba(36,21,54,0.4)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-s * 1.24, s * 0.74); ctx.lineTo(s * 1.24, s * 0.74); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 1.05, s * 0.94); ctx.lineTo(s * 1.05, s * 0.94); ctx.stroke();
  circle(ctx, s * 0.45, s * 0.74, s * 0.18, "#fff3d6");
  circle(ctx, -s * 0.45, s * 0.74, s * 0.18, "#fff3d6");
  // Sail seam, mast flag and a stern lantern: a working harbour boat.
  ctx.strokeStyle = "rgba(36,21,54,0.45)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-s * 0.02, -s * 1.05); ctx.lineTo(s * 0.62, s * 0.28); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.15, -s * 1.55); ctx.lineTo(s * 0.42, -s * 1.42); ctx.lineTo(-s * 0.15, -s * 1.28);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 2); ctx.stroke();
  circle(ctx, -s * 1.32, s * 0.18, s * 0.17, "#ffd76a");
  ctx.restore();
};

const drawCloth = (ctx, p) => {
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-s * 1.2, -s * 1.35); ctx.lineTo(s * 1.2, -s * 1.35); ctx.stroke();
  box(ctx, 0, 0, s * 1.85, s * 2.5, p.color, 5);
  ctx.strokeStyle = p.alt; ctx.lineWidth = s * 0.22;
  for (const dy of [-0.75, 0, 0.75]) {
    ctx.beginPath(); ctx.moveTo(-s * 0.9, dy * s); ctx.lineTo(s * 0.9, dy * s); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,243,214,0.92)";
  for (const dx of [-0.5, 0, 0.5]) for (const dy of [-0.38, 0.38]) {
    ctx.beginPath(); ctx.arc(dx * s, dy * s, s * 0.13, 0, Math.PI * 2); ctx.fill();
  }
  // Batik diamonds between the stripes, fringe along the hem.
  ctx.strokeStyle = "rgba(255,243,214,0.9)"; ctx.lineWidth = 2.5;
  for (const dx of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, -s * 1.02); ctx.lineTo((dx + 0.2) * s, -s * 0.78);
    ctx.lineTo(dx * s, -s * 0.54); ctx.lineTo((dx - 0.2) * s, -s * 0.78);
    ctx.closePath(); ctx.stroke();
  }
  ctx.strokeStyle = p.alt; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const fx = -s * 0.84 + i * s * 0.28;
    ctx.beginPath(); ctx.moveTo(fx, s * 1.25); ctx.lineTo(fx, s * 1.52); ctx.stroke();
  }
  ctx.restore();
};

const drawSpice = (ctx, p) => {
  const { x, y, s } = p;
  ctx.beginPath();
  ctx.moveTo(x - s * 1.3, y + s * 0.95); ctx.lineTo(x, y - s * 1.25); ctx.lineTo(x + s * 1.3, y + s * 0.95);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.strokeStyle = "rgba(36,21,54,0.45)"; ctx.lineWidth = 3;
  for (let i = 0; i < p.count; i++) {
    const t = 0.3 + i * 0.22;
    ctx.beginPath();
    ctx.moveTo(x - s * 1.3 * t, y + s * (0.95 - 2.2 * (1 - t)) + s * 0.55);
    ctx.lineTo(x + s * 1.3 * t, y + s * (0.95 - 2.2 * (1 - t)) + s * 0.55);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,243,214,0.65)";
  for (const [dx, dy] of [[-0.5, 0.55], [0.34, 0.62], [-0.18, 0.12], [0.52, 0.18], [0.02, -0.42], [-0.72, 0.82], [0.78, 0.8]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, s * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s * 0.16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + s * 0.72, y + s * 0.5); ctx.lineTo(x + s * 1.28, y - s * 0.18); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + s * 1.34, y - s * 0.26, s * 0.2, s * 0.13, -0.7, 0, Math.PI * 2);
  ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 2); ctx.stroke();
  box(ctx, x, y + s * 1.08, s * 2.5, s * 0.34, "#8a5a2b", 3);
  circle(ctx, x, y - s * 1.32, s * 0.17, p.alt);
};

const drawHorse = (ctx, p) => {
  // A wooden rocking horse: rocker rail, four stub legs, arched neck and
  // a muzzle, so it reads as a horse and not a teapot at thumbnail size.
  const { x, y, s } = p;
  ctx.save(); ctx.translate(x, y); if (p.flip) ctx.scale(-1, 1);
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s * 0.26; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, s * 0.55, s * 1.3, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
  ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.34;
  for (const dx of [-0.62, 0.55]) {
    ctx.beginPath(); ctx.moveTo(dx * s, s * 0.35); ctx.lineTo(dx * s * 1.15, s * 1.05); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(-s * 0.08, 0, s * 1.02, s * 0.56, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.55, -s * 0.42);
  ctx.quadraticCurveTo(s * 0.95, -s * 1.15, s * 1.32, -s * 1.28);
  ctx.lineTo(s * 1.72, -s * 0.92);
  ctx.quadraticCurveTo(s * 1.35, -s * 0.68, s * 1.08, -s * 0.55);
  ctx.lineTo(s * 0.88, s * 0.18);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill(); outline(ctx, 3); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 1.18, -s * 1.3); ctx.lineTo(s * 1.34, -s * 1.62); ctx.lineTo(s * 1.5, -s * 1.24);
  ctx.closePath(); ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
  circle(ctx, s * 1.34, -s * 1.02, s * 0.1, INK);
  circle(ctx, s * 1.62, -s * 0.88, s * 0.07, INK);
  ctx.fillStyle = "rgba(255,243,214,0.55)";
  for (const [dx, dy, r] of [[-0.62, -0.18, 0.2], [0.28, 0.22, 0.16], [-0.3, 0.3, 0.13]]) {
    ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = p.alt; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(s * 0.72, -s * 0.62);
  ctx.quadraticCurveTo(s * 0.98, -s * 1.12, s * 1.3, -s * 1.3); ctx.stroke();
  box(ctx, -s * 0.18, -s * 0.5, s * 0.85, s * 0.44, p.alt, 5);
  ctx.fillStyle = "rgba(255,243,214,0.9)";
  for (const dx of [-0.42, -0.18, 0.06]) {
    ctx.beginPath(); ctx.arc(dx * s, -s * 0.5, s * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = p.alt; ctx.lineWidth = s * 0.3;
  ctx.beginPath(); ctx.moveTo(-s * 1.05, -s * 0.25);
  ctx.quadraticCurveTo(-s * 1.55, s * 0.25, -s * 1.35, s * 0.9); ctx.stroke();
  ctx.restore();
};

const drawDrum = (ctx, p) => {
  const { x, y, s } = p;
  box(ctx, x, y + s * 0.18, s * 1.75, s * 1.7, p.color, 8);
  ctx.beginPath(); ctx.ellipse(x, y - s * 0.68, s * 0.88, s * 0.3, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff3d6"; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
  ctx.strokeStyle = p.alt; ctx.lineWidth = 4;
  for (let i = 0; i < p.count; i++) {
    const dx = -s * 0.6 + i * (s * 1.2 / Math.max(1, p.count - 1 || 1));
    ctx.beginPath(); ctx.moveTo(x + dx, y - s * 0.35); ctx.lineTo(x + dx, y + s * 0.85); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,243,214,0.85)"; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const zx = x - s * 0.78 + i * s * 0.26;
    const zy = y + s * 0.62 + (i % 2 ? -s * 0.14 : s * 0.14);
    if (i === 0) ctx.moveTo(zx, zy); else ctx.lineTo(zx, zy);
  }
  ctx.stroke();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - s * 1.25, y - s * 1.3); ctx.lineTo(x - s * 0.35, y - s * 0.72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 1.25, y - s * 1.3); ctx.lineTo(x + s * 0.35, y - s * 0.72); ctx.stroke();
  circle(ctx, x - s * 1.28, y - s * 1.34, s * 0.14, p.alt);
  circle(ctx, x + s * 1.28, y - s * 1.34, s * 0.14, p.alt);
};

const drawTarget = (ctx, p) => {
  const { x, y, s } = p;
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.6); ctx.lineTo(x, y + s * 1.55); ctx.stroke();
  for (let i = 3; i >= 0; i--) {
    circle(ctx, x, y - s * 0.25, s * (0.42 + i * 0.34), i % 2 ? "#fff3d6" : p.color);
  }
  for (let i = 0; i < p.count; i++) {
    const a = i * 2.1 + 0.6;
    circle(ctx, x + Math.cos(a) * s * 0.62, y - s * 0.25 + Math.sin(a) * s * 0.62, s * 0.13, p.alt);
  }
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + s * 0.9, y - s * 1.15); ctx.lineTo(x + s * 0.18, y - s * 0.34); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.9, y - s * 1.15); ctx.lineTo(x + s * 1.28, y - s * 1.02); ctx.lineTo(x + s * 0.98, y - s * 0.82);
  ctx.closePath(); ctx.fillStyle = p.alt; ctx.fill(); outline(ctx, 2); ctx.stroke();
  box(ctx, x, y + s * 1.62, s * 1.15, s * 0.26, p.color, 3);
};

const drawSpeaker = (ctx, p) => {
  const { x, y, s } = p;
  box(ctx, x, y, s * 1.55, s * 2.3, "#33255f", 8);
  ctx.strokeStyle = "rgba(255,243,214,0.28)"; ctx.lineWidth = 2;
  for (let gy = -0.95; gy <= 1; gy += 0.24) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.68, y + gy * s); ctx.lineTo(x + s * 0.68, y + gy * s); ctx.stroke();
  }
  for (let i = 0; i < p.count; i++) {
    const cy = y - s * 0.72 + i * s * 0.72;
    circle(ctx, x, cy, s * 0.34, p.color);
    circle(ctx, x, cy, s * 0.15, INK);
    ctx.beginPath(); ctx.arc(x - s * 0.1, cy - s * 0.11, s * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fill();
  }
  box(ctx, x, y - s * 1.32, s * 1.15, s * 0.3, p.alt, 4);
};

export const PROP_DRAWERS = {
  lantern: drawLantern, sign: drawSign, crate: drawCrate, fruit: drawFruitPile,
  umbrella: drawUmbrella, balloon: drawBalloon, plant: drawPlant, window: drawWindow,
  flag: drawFlag, person: drawPerson, jar: drawJar, cat: drawCat, kite: drawKite,
  lamp: drawLampPost, basket: drawBasket, banner: drawBanner,
  cabin: drawCabin, boat: drawBoat, cloth: drawCloth, spice: drawSpice,
  horse: drawHorse, drum: drawDrum, target: drawTarget, speaker: drawSpeaker,
};

const GROUNDED = new Set(["person", "cat", "crate", "fruit", "jar", "basket",
  "plant", "spice", "horse", "drum", "target", "speaker", "boat", "cloth",
  "umbrella", "lamp", "window"]);

export function drawProp(ctx, prop) {
  if (prop.hidden) return;
  const draw = PROP_DRAWERS[prop.type];
  if (!draw) return;
  // v3 scale: hunt props render 1.42x their layout size so stalls, people
  // and stock overlap in depth rows instead of floating as small icons.
  // Positions and difference centres are unchanged, so rings still land
  // on the prop. Back-row stock renders smaller for depth.
  const scale = prop.back ? 1.24 : 1.42;
  if (GROUNDED.has(prop.type)) {
    ctx.beginPath();
    ctx.ellipse(prop.x, prop.y + prop.s * scale * 1.32, prop.s * scale * 1.02, prop.s * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(18,10,32,0.38)"; ctx.fill();
  }
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale(scale, scale);
  ctx.translate(-prop.x, -prop.y);
  draw(ctx, prop);
  ctx.restore();
}
