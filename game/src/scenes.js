// scenes.js: one job, building the twelve districts of the Pasar Malam
// Atlas campaign. Each district is a different composition, not a recolor:
// a ferris arc, a food row, a games midway, a stage, a lantern pier, cloth
// lines, toy shelves, spice pyramids, a garden spiral, a train platform,
// a boat harbour and the closing parade. Every district hides exactly 11
// prop-level differences, 132 across the campaign, in three tiers of
// subtlety. Differences are fair objects: a cabin changes colour, a sign
// word swaps, a crate loses a mango. Never pixel noise.

import { makeRng } from "./rng.js";
import { PROP_COLORS } from "./props.js";

export const PANEL_W = 612;
export const PANEL_H = 540;
export const DIFFERENCES_PER_DISTRICT = 11;
export const TOTAL_DIFFERENCES = 132;

export const TIERS = [
  { name: "Tier 1, Warm-up", note: "bold swaps and vanishings" },
  { name: "Tier 2, Sharp eyes", note: "sign words, counts, colours" },
  { name: "Tier 3, Lantern master", note: "turns, counts, near colours" },
];

const SIGN_WORDS = ["SATE", "KOPI", "BUAH", "ROTI", "BAJU", "MIE", "TEH", "ES", "JAMU", "KUE", "SOTO", "NASI"];
const BANNER_WORDS = ["PASAR", "MALAM", "RAMAI", "MURAH", "SEGAR", "ENAK", "BUKA", "FESTA"];

// name, tier, backdrop pattern, sky pair, awning pair, prop pool.
// The pool is the district's stock: what a hunter actually scans.
export const DISTRICTS = [
  { name: "Roda Ria Ferris", tier: 0, pattern: "ferris", skyTop: "#2b2a6e", skyLow: "#b6503f", awningA: "#e8442e", awningB: "#fff3d6",
    pool: ["cabin", "lantern", "balloon", "flag", "person", "kite", "lamp", "cat"] },
  { name: "Deretan Kuliner", tier: 0, pattern: "foodrow", skyTop: "#33255f", skyLow: "#c75b39", awningA: "#ffb52e", awningB: "#e8442e",
    pool: ["sign", "crate", "jar", "fruit", "banner", "person", "lantern", "basket"] },
  { name: "Wahana Permainan", tier: 0, pattern: "midway", skyTop: "#26356b", skyLow: "#a84a63", awningA: "#2ec4b6", awningB: "#fff3d6",
    pool: ["target", "balloon", "drum", "kite", "flag", "cat", "person", "lantern"] },
  { name: "Panggung Dangdut", tier: 0, pattern: "stage", skyTop: "#3a2456", skyLow: "#a84a63", awningA: "#9b5de5", awningB: "#fff3d6",
    pool: ["speaker", "drum", "banner", "lantern", "person", "flag", "lamp", "cat"] },
  { name: "Dermaga Lampion", tier: 1, pattern: "pier", skyTop: "#1f2a4d", skyLow: "#7a4a63", awningA: "#00b4d8", awningB: "#fff3d6",
    pool: ["boat", "lantern", "lamp", "crate", "cat", "flag", "person", "basket"] },
  { name: "Pasar Kain Batik", tier: 1, pattern: "cloth", skyTop: "#2b2a6e", skyLow: "#8e4a7a", awningA: "#ff7bac", awningB: "#fff3d6",
    pool: ["cloth", "umbrella", "sign", "person", "basket", "lantern", "jar", "cat"] },
  { name: "Toko Mainan Kayu", tier: 1, pattern: "shelves", skyTop: "#33255f", skyLow: "#b6503f", awningA: "#ffb52e", awningB: "#2ec4b6",
    pool: ["horse", "kite", "balloon", "crate", "drum", "sign", "cat", "jar"] },
  { name: "Gunungan Rempah", tier: 1, pattern: "spice", skyTop: "#3a2456", skyLow: "#8e4a3f", awningA: "#e8442e", awningB: "#ffb52e",
    pool: ["spice", "basket", "jar", "sign", "person", "lantern", "crate", "plant"] },
  { name: "Taman Bunga Rampai", tier: 2, pattern: "garden", skyTop: "#1f3a4d", skyLow: "#5a6b8e", awningA: "#2ec4b6", awningB: "#ff7bac",
    pool: ["plant", "umbrella", "lamp", "cat", "person", "lantern", "basket", "flag"] },
  { name: "Stasiun Kereta Malam", tier: 2, pattern: "train", skyTop: "#232a5e", skyLow: "#6b5a8e", awningA: "#4d96ff", awningB: "#fff3d6",
    pool: ["window", "sign", "crate", "person", "lamp", "banner", "cat", "basket"] },
  { name: "Pelabuhan Perahu", tier: 2, pattern: "harbour", skyTop: "#1f2a4d", skyLow: "#8e5a3f", awningA: "#00b4d8", awningB: "#ff8c42",
    pool: ["boat", "flag", "crate", "lantern", "cat", "person", "lamp", "basket"] },
  { name: "Parade Penutup", tier: 2, pattern: "parade", skyTop: "#171233", skyLow: "#8e3a5a", awningA: "#ffb52e", awningB: "#e8442e",
    pool: ["banner", "drum", "person", "kite", "balloon", "flag", "lantern", "horse"] },
];

function makeProp(rng, type, x, y, s) {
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

// Each pattern places the district pool in its own geometry, so the eye
// learns a new street twelve times. Positions stay inside the panel with
// big props: the cover is shrunk to 768x480 and must still read.
function layOutDistrict(rng, district) {
  const props = [];
  const pool = district.pool;
  const put = (i, x, y, s) => props.push(makeProp(rng, pool[i % pool.length], x, y, s));
  const jitter = (v, amt) => v + rng.range(-amt, amt);

  if (district.pattern === "ferris") {
    // Cabins, balloons and lanterns ride the rim and an inner ring; the
    // crowd, cats and lamps stay on the ground where they belong.
    const rim = ["cabin", "balloon", "cabin", "lantern", "cabin", "flag", "cabin", "balloon", "cabin", "lantern"];
    rim.forEach((type, i) => {
      const a = (i / rim.length) * Math.PI * 2 - Math.PI / 2;
      props.push(makeProp(rng, type, 306 + Math.cos(a) * 205, 238 + Math.sin(a) * 178, rng.range(22, 27)));
    });
    const inner = ["kite", "lantern", "balloon", "flag", "kite", "lantern", "balloon", "flag"];
    inner.forEach((type, i) => {
      const a = (i / inner.length) * Math.PI * 2 - Math.PI / 2 + 0.39;
      props.push(makeProp(rng, type, 306 + Math.cos(a) * 118, 238 + Math.sin(a) * 102, rng.range(18, 22)));
    });
    const ground = ["person", "cat", "lamp", "person", "balloon", "cat", "person", "lamp"];
    ground.forEach((type, i) => {
      props.push(makeProp(rng, type, 52 + i * 72, jitter(472, 8), rng.range(20, 25)));
    });
  } else if (district.pattern === "pier" || district.pattern === "harbour") {
    // A diagonal jetty: stock steps down toward the water, boats and
    // crates along the shore line below.
    for (let i = 0; i < 9; i++) {
      put(i, 58 + i * 62, 118 + i * 32 + jitter(0, 8), rng.range(21, 27));
    }
    for (let i = 0; i < 9; i++) put(9 + i, 58 + i * 62, jitter(478, 8), rng.range(19, 25));
    for (let i = 0; i < 6; i++) put(18 + i, 76 + i * 92, jitter(196, 10), rng.range(18, 22));
  } else if (district.pattern === "garden") {
    // A spiral path of pots and lamps around a fountain heart.
    for (let i = 0; i < 24; i++) {
      const a = i * 0.62, r = 36 + i * 9.5;
      put(i, 306 + Math.cos(a) * r * 1.08, 268 + Math.sin(a) * r * 0.84, rng.range(18, 24));
    }
  } else if (district.pattern === "parade") {
    // Four marching ranks with banners overhead.
    [118, 238, 358, 472].forEach((y, row) => {
      for (let i = 0; i < 6; i++) {
        put(row * 6 + i + (row % 2) * 3, 62 + i * 98, jitter(y, 9), rng.range(21, 27));
      }
    });
  } else if (district.pattern === "shelves" || district.pattern === "train") {
    // Shelf and carriage grids: strict rows, stock in every bay.
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        put(row * 6 + col, 62 + col * 98 + jitter(0, 7), 118 + row * 118 + jitter(0, 7), rng.range(20, 25));
      }
    }
  } else if (district.pattern === "stage") {
    // Steps rising to the stage, speakers flanking, crowd in front.
    for (let i = 0; i < 6; i++) put(i, 62 + i * 98, jitter(128, 8), rng.range(21, 26));
    for (let i = 0; i < 6; i++) put(6 + i, 62 + i * 98, 272 - Math.abs(i - 2.5) * 20, rng.range(23, 28));
    for (let i = 0; i < 6; i++) put(12 + i, 62 + i * 98, jitter(392, 8), rng.range(20, 25));
    for (let i = 0; i < 6; i++) put(18 + i, 62 + i * 98, jitter(486, 6), rng.range(19, 23));
  } else {
    // Food row, midway, cloth lines, spice: four stocked bands, but the
    // band heights and stock differ per district pool and awning.
    const bands = district.pattern === "cloth"
      ? [112, 232, 352, 466] : district.pattern === "spice" ? [126, 246, 366, 478] : [122, 242, 362, 474];
    bands.forEach((y, row) => {
      for (let col = 0; col < 6; col++) {
        put(row * 6 + col + (row % 2) * 3, 62 + col * 98 + jitter(0, 9), jitter(y, 10), rng.range(21, 27));
      }
    });
  }
  // Back-row stock: a second, smaller layer between the main rows so no
  // band of the panel is empty gradient. Back props are never chosen as
  // differences and are drawn behind the hunt props, so density rises
  // without ever hiding a lie behind a filler.
  const back = (i, x, y, s) => props.push({ ...makeProp(rng, pool[(i + 3) % pool.length], x, y, s), back: true });
  const backRow = (y, n, x0, dx, s0, s1, off) => {
    for (let i = 0; i < n; i++) back(off + i, x0 + i * dx + jitter(0, 8), jitter(y, 7), rng.range(s0, s1));
  };
  if (district.pattern === "ferris") {
    const ring = ["lantern", "balloon", "flag", "kite", "lantern", "balloon", "flag", "kite", "lantern", "balloon"];
    ring.forEach((type, i) => {
      const a = (i / ring.length) * Math.PI * 2 - Math.PI / 2 + 0.31;
      props.push({ ...makeProp(rng, type, 306 + Math.cos(a) * 158, 238 + Math.sin(a) * 138, rng.range(15, 19)), back: true });
    });
    backRow(438, 7, 66, 80, 15, 19, 2);
    backRow(66, 6, 70, 94, 14, 17, 5);
  } else if (district.pattern === "pier" || district.pattern === "harbour") {
    backRow(76, 7, 62, 82, 15, 19, 1);
    backRow(416, 6, 84, 92, 15, 19, 4);
    backRow(516, 7, 58, 84, 14, 17, 6);
  } else if (district.pattern === "garden") {
    for (let i = 0; i < 12; i++) {
      const a = i * 0.52 + 0.3;
      back(i, 306 + Math.cos(a) * 252, 268 + Math.sin(a) * 196, rng.range(15, 19));
    }
    backRow(70, 6, 70, 94, 14, 17, 3);
  } else if (district.pattern === "parade") {
    backRow(178, 6, 40, 106, 15, 19, 0);
    backRow(298, 6, 40, 106, 15, 19, 3);
    backRow(418, 6, 40, 106, 15, 19, 5);
  } else if (district.pattern === "shelves" || district.pattern === "train") {
    backRow(64, 6, 62, 98, 13, 16, 2);
    backRow(178, 6, 40, 106, 13, 16, 4);
    backRow(296, 6, 40, 106, 13, 16, 6);
    backRow(414, 6, 40, 106, 13, 16, 1);
  } else if (district.pattern === "stage") {
    backRow(196, 6, 40, 106, 15, 19, 2);
    backRow(332, 6, 40, 106, 15, 19, 5);
    backRow(442, 6, 40, 106, 14, 17, 7);
  } else {
    backRow(64, 6, 62, 98, 14, 17, 2);
    backRow(182, 6, 40, 106, 16, 20, 4);
    backRow(302, 6, 40, 106, 16, 20, 6);
    backRow(422, 6, 40, 106, 15, 19, 1);
  }
  return props;
}

const MUTATIONS = {
  lantern: ["lit", "recolor", "hide"], sign: ["glyph", "recolor"],
  banner: ["glyph", "recolor"], window: ["lit", "flip"],
  crate: ["count", "recolor", "hide"], fruit: ["recolor", "count"],
  umbrella: ["recolor", "flip"], balloon: ["recolor", "hide", "flip"],
  plant: ["count", "recolor"], person: ["recolor", "flip"],
  jar: ["recolor", "hide"], cat: ["flip", "recolor", "hide"],
  kite: ["recolor", "flip"], lamp: ["lit", "flip"],
  basket: ["count", "recolor"], flag: ["flip", "recolor"],
  cabin: ["recolor", "lit", "hide"], boat: ["flip", "recolor", "hide"],
  cloth: ["recolor", "flip"], spice: ["recolor", "count"],
  horse: ["flip", "recolor"], drum: ["recolor", "count"],
  target: ["recolor", "count"], speaker: ["count", "recolor"],
};

const DIFF_LABEL = {
  lit: "a light changed", recolor: "a colour swapped", hide: "something vanished",
  glyph: "a sign word changed", flip: "something turned around", count: "a count changed",
};

// Tier shapes the lie: warm-up districts vanish and swap boldly, the
// master tier turns things around and nudges counts and near colours.
function mutationFor(rng, type, tier) {
  const options = MUTATIONS[type] || ["recolor"];
  if (tier === 0) {
    const bold = options.filter((k) => k === "hide" || k === "lit" || k === "recolor");
    return rng.pick(bold.length ? bold : options);
  }
  if (tier === 2) {
    const subtle = options.filter((k) => k !== "hide");
    return rng.pick(subtle.length ? subtle : options);
  }
  return rng.pick(options);
}

function mutate(rng, twin, kind, tier) {
  if (kind === "hide") twin.hidden = true;
  else if (kind === "lit") twin.lit = !twin.lit;
  else if (kind === "flip") twin.flip = !twin.flip;
  else if (kind === "count") twin.count = twin.count >= 4 ? twin.count - 2 : twin.count + 2;
  else if (kind === "glyph") {
    const pool = twin.type === "banner" ? BANNER_WORDS : SIGN_WORDS;
    twin.glyph = pool[(pool.indexOf(twin.glyph) + rng.int(1, pool.length - 1)) % pool.length];
  } else if (kind === "recolor" && tier === 2) {
    // Master tier recolors stay in the same hue family and touch only the
    // main paint: a green horse turns teal, never white, and a person's
    // hat and ball keep their colours so the lie stays a near colour.
    const NEAR = {
      "#e8442e": "#ff8c42", "#ffb52e": "#ff8c42", "#2ec4b6": "#00b4d8",
      "#ff7bac": "#9b5de5", "#7ac74f": "#2ec4b6", "#4d96ff": "#00b4d8",
      "#f6f0e6": "#ffb52e", "#ff8c42": "#e8442e", "#9b5de5": "#ff7bac",
      "#00b4d8": "#2ec4b6",
    };
    twin.color = NEAR[twin.color] || twin.alt;
  } else if (kind === "recolor") {
    const shift = rng.int(3, PROP_COLORS.length - 3);
    twin.color = PROP_COLORS[(PROP_COLORS.indexOf(twin.color) + shift) % PROP_COLORS.length];
    twin.alt = PROP_COLORS[(PROP_COLORS.indexOf(twin.alt) + shift) % PROP_COLORS.length];
  }
}

export function districtTimeLimit(districtIndex) {
  const tier = DISTRICTS[districtIndex % DISTRICTS.length].tier;
  return [210, 180, 150][tier];
}

export function buildDistrict(districtIndex, runSeed = 7) {
  const index = ((districtIndex % DISTRICTS.length) + DISTRICTS.length) % DISTRICTS.length;
  const def = DISTRICTS[index];
  const rng = makeRng(`atlas-${runSeed}-${index}`);
  const props = layOutDistrict(rng, def);
  const twins = props.map((p) => ({ ...p }));

  // Eleven differences, spread so no corner of the picture is dead ground.
  const huntable = props.map((p, i) => (p.back ? -1 : i)).filter((i) => i >= 0);
  const order = rng.sample(huntable, huntable.length);
  const chosen = [];
  for (const minGap of [104, 88, 72, 0]) {
    for (const i of order) {
      if (chosen.length >= DIFFERENCES_PER_DISTRICT) break;
      if (chosen.includes(i)) continue;
      const p = props[i];
      if (chosen.every((j) => Math.hypot(props[j].x - p.x, props[j].y - p.y) >= minGap)) {
        chosen.push(i);
      }
    }
    if (chosen.length >= DIFFERENCES_PER_DISTRICT) break;
  }

  const diffs = chosen.map((i, k) => {
    const kind = mutationFor(rng, props[i].type, def.tier);
    mutate(rng, twins[i], kind, def.tier);
    return {
      id: k, propIndex: i, kind, label: DIFF_LABEL[kind],
      x: props[i].x, y: props[i].y,
      r: Math.max(46, props[i].s * 2.1),
      found: false, foundAt: 0,
    };
  });

  return {
    index, def, props, twins, diffs,
    backdropSeed: `atlas-backdrop-${runSeed}-${index}`,
    timeLimit: districtTimeLimit(index),
  };
}

// Machine check the campaign promise: 12 districts, 11 verified
// differences each, every twin really differs from its prop, no ghosts.
export function verifyCampaign(runSeed = 7) {
  const report = [];
  let total = 0;
  for (let i = 0; i < DISTRICTS.length; i++) {
    const scene = buildDistrict(i, runSeed);
    const seen = new Set();
    for (const diff of scene.diffs) {
      const a = scene.props[diff.propIndex];
      const b = scene.twins[diff.propIndex];
      const differs = JSON.stringify(a) !== JSON.stringify(b);
      if (!differs) throw new Error(`ghost difference in ${scene.def.name} #${diff.id}`);
      if (seen.has(diff.propIndex)) throw new Error(`duplicate prop in ${scene.def.name}`);
      seen.add(diff.propIndex);
      if (diff.x < 20 || diff.x > PANEL_W - 20 || diff.y < 30 || diff.y > PANEL_H - 16) {
        throw new Error(`difference out of panel in ${scene.def.name} #${diff.id}`);
      }
    }
    // Untouched props must be identical twins, or the hunt is unfair.
    scene.props.forEach((p, j) => {
      if (!seen.has(j) && JSON.stringify(p) !== JSON.stringify(scene.twins[j])) {
        throw new Error(`unlisted difference in ${scene.def.name} prop ${j}`);
      }
    });
    total += scene.diffs.length;
    report.push({ district: scene.def.name, tier: scene.def.tier + 1, differences: scene.diffs.length });
  }
  if (total !== TOTAL_DIFFERENCES) throw new Error(`campaign total ${total}, expected ${TOTAL_DIFFERENCES}`);
  return { districts: report, total };
}
