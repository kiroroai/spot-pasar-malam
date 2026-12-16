// scenes.js: one job, building the twenty market stalls. Each scene is a
// seeded crowd of props; the twin panel mutates a chosen few of them.
// Differences are prop-level and fair: a lantern goes dark, a sign word
// changes, a crate loses a mango, a cat turns around. Never pixel noise.

import { makeRng } from "./rng.js";
import { PROP_COLORS } from "./props.js";

export const PANEL_W = 612;
export const PANEL_H = 540;

const SIGN_WORDS = ["SATE", "KOPI", "BUAH", "ROTI", "BAJU", "MIE", "TEH", "ES", "JAMU", "KUE", "SOTO", "NASI"];
const BANNER_WORDS = ["PASAR", "MALAM", "RAMAI", "MURAH", "SEGAR", "ENAK", "BUKA", "FESTA"];

// name, sky top, sky low, awning pair, accent: dusk deepens as stalls advance.
export const SCENE_DEFS = [
  ["Gerbang Lampion", "#2b2a6e", "#b6503f", "#e8442e", "#fff3d6"],
  ["Lapak Sate Asap", "#33255f", "#c75b39", "#ffb52e", "#e8442e"],
  ["Gang Buah Segar", "#26356b", "#a84a63", "#2ec4b6", "#fff3d6"],
  ["Warung Kopi Senja", "#3a2456", "#b6503f", "#ff8c42", "#3a2456"],
  ["Pasar Baju Warna", "#2b2a6e", "#8e4a7a", "#ff7bac", "#fff3d6"],
  ["Deretan Gerobak", "#232a5e", "#c75b39", "#7ac74f", "#fff3d6"],
  ["Sudut Jamu Herbal", "#1f3a4d", "#7a5a3f", "#2ec4b6", "#ffb52e"],
  ["Panggung Kecil", "#3a2456", "#a84a63", "#9b5de5", "#fff3d6"],
  ["Lorong Kue Basah", "#33255f", "#b6503f", "#ff7bac", "#ffb52e"],
  ["Bengkel Sepeda Tua", "#26356b", "#6b5a8e", "#4d96ff", "#fff3d6"],
  ["Toko Mainan Kayu", "#2b2a6e", "#c75b39", "#ffb52e", "#2ec4b6"],
  ["Kedai Soto Malam", "#3a2456", "#8e4a3f", "#e8442e", "#ffb52e"],
  ["Barisan Payung", "#232a5e", "#a84a63", "#00b4d8", "#fff3d6"],
  ["Kios Bunga Rampai", "#33255f", "#7a4a7a", "#ff7bac", "#7ac74f"],
  ["Pelataran Masjid", "#1f3a4d", "#5a6b8e", "#2ec4b6", "#fff3d6"],
  ["Jembatan Kecil", "#26356b", "#b6503f", "#4d96ff", "#ffb52e"],
  ["Pasar Ikan Bakar", "#1f2a4d", "#8e5a3f", "#00b4d8", "#ff8c42"],
  ["Festival Layangan", "#2b2a6e", "#a84a63", "#9b5de5", "#ffb52e"],
  ["Alun Alun Ramai", "#221a4a", "#c75b39", "#e8442e", "#fff3d6"],
  ["Puncak Lampion", "#171233", "#8e3a5a", "#ffb52e", "#e8442e"],
].map(([name, skyTop, skyLow, awningA, awningB]) => ({ name, skyTop, skyLow, awningA, awningB }));

function prop(rng, type, x, y, s) {
  const color = rng.pick(PROP_COLORS);
  let alt = rng.pick(PROP_COLORS);
  if (alt === color) alt = PROP_COLORS[(PROP_COLORS.indexOf(color) + 3) % PROP_COLORS.length];
  return {
    type, x, y, s, color, alt,
    glyph: type === "banner" ? rng.pick(BANNER_WORDS) : rng.pick(SIGN_WORDS),
    flip: rng.chance(0.5), lit: rng.chance(0.82),
    count: rng.int(2, 4), hidden: false,
  };
}

// Fill the panel in bands so every square of the picture is worth studying:
// lantern strings up top, signs and windows behind the stalls, goods on the
// counters, people and plants along the cobbles.
function layOutProps(rng, density) {
  const props = [];
  const band = (type, n, yLo, yHi, sLo, sHi) => {
    for (let i = 0; i < n; i++) {
      const x = 42 + (PANEL_W - 84) * ((i + rng.range(0.15, 0.85)) / n);
      props.push(prop(rng, type, x, rng.range(yLo, yHi), rng.range(sLo, sHi)));
    }
  };
  band("lantern", 7 + density, 58, 96, 17, 23);
  band("flag", 3, 66, 92, 16, 20);
  band("banner", 2, 118, 132, 17, 20);
  band("window", 7, 148, 194, 19, 24);
  band("sign", 5, 236, 264, 19, 23);
  band("umbrella", 3, 292, 316, 24, 30);
  band("balloon", 4, 246, 302, 17, 22);
  band("lantern", 5, 206, 232, 12, 15);
  band("flag", 3, 268, 288, 14, 17);
  band("kite", 2, 120, 170, 18, 23);
  band("fruit", 4, 378, 398, 24, 29);
  band("crate", 4, 440, 458, 21, 26);
  band("jar", 3, 392, 412, 19, 24);
  band("basket", 3, 448, 466, 20, 25);
  band("plant", 4, 462, 484, 20, 26);
  band("person", 4, 448, 472, 24, 29);
  band("cat", 2, 492, 506, 16, 20);
  band("lamp", 2, 330, 356, 22, 26);
  band("lantern", 4, 150, 180, 13, 17);
  return props;
}

const MUTATIONS = {
  lantern: ["lit", "recolor", "hide"],
  sign: ["glyph", "recolor"],
  banner: ["glyph", "recolor"],
  window: ["lit", "flip"],
  crate: ["count", "recolor", "hide"],
  fruit: ["recolor", "count"],
  umbrella: ["recolor", "flip"],
  balloon: ["recolor", "hide", "flip"],
  plant: ["count", "recolor"],
  person: ["recolor", "flip"],
  jar: ["recolor", "hide"],
  cat: ["flip", "recolor", "hide"],
  kite: ["recolor", "flip"],
  lamp: ["lit", "flip"],
  basket: ["count", "recolor"],
  flag: ["flip", "recolor"],
};

const DIFF_LABEL = {
  lit: "a light changed", recolor: "a colour swapped", hide: "something vanished",
  glyph: "a sign word changed", flip: "something turned around", count: "a count changed",
};

function mutate(rng, twin, kind) {
  if (kind === "hide") twin.hidden = true;
  else if (kind === "lit") twin.lit = !twin.lit;
  else if (kind === "flip") twin.flip = !twin.flip;
  else if (kind === "count") twin.count = twin.count >= 4 ? twin.count - 2 : twin.count + 2;
  else if (kind === "glyph") {
    const pool = twin.type === "banner" ? BANNER_WORDS : SIGN_WORDS;
    twin.glyph = pool[(pool.indexOf(twin.glyph) + rng.int(1, pool.length - 1)) % pool.length];
  } else if (kind === "recolor") {
    const shift = rng.int(3, PROP_COLORS.length - 3);
    twin.color = PROP_COLORS[(PROP_COLORS.indexOf(twin.color) + shift) % PROP_COLORS.length];
    twin.alt = PROP_COLORS[(PROP_COLORS.indexOf(twin.alt) + shift) % PROP_COLORS.length];
  }
}

export function differenceCount(sceneIndex) {
  return 8 + Math.round((sceneIndex * 12) / (SCENE_DEFS.length - 1));
}

export function timeLimit(sceneIndex) {
  return Math.round(differenceCount(sceneIndex) * (17 - sceneIndex * 0.32));
}

export function buildScene(sceneIndex, runSeed = 7) {
  const def = SCENE_DEFS[sceneIndex % SCENE_DEFS.length];
  const rng = makeRng(`pasar-${runSeed}-${sceneIndex}`);
  const density = Math.min(4, Math.floor(sceneIndex / 5));
  const props = layOutProps(rng, density);
  const twins = props.map((p) => ({ ...p }));

  const wanted = differenceCount(sceneIndex);
  const order = rng.shuffle(props.map((_, i) => i));
  const chosen = [];
  for (const minGap of [92, 76, 58, 0]) {
    for (const i of order) {
      if (chosen.length >= wanted) break;
      if (chosen.includes(i)) continue;
      const p = props[i];
      if (chosen.every((j) => Math.hypot(props[j].x - p.x, props[j].y - p.y) >= minGap)) {
        chosen.push(i);
      }
    }
    if (chosen.length >= wanted) break;
  }

  const diffs = chosen.map((i, k) => {
    const kind = rng.pick(MUTATIONS[props[i].type]);
    mutate(rng, twins[i], kind);
    return {
      id: k, propIndex: i, kind, label: DIFF_LABEL[kind],
      x: props[i].x, y: props[i].y,
      r: Math.max(36, props[i].s * 1.75),
      found: false, foundAt: 0,
    };
  });

  return {
    index: sceneIndex, def, props, twins, diffs,
    backdropSeed: `backdrop-${runSeed}-${sceneIndex}`,
    timeLimit: timeLimit(sceneIndex),
  };
}
