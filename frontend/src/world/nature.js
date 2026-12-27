// Dynamic 16-bit nature, water, canopy sway & weather ambience layer for Vitalia.
// Fixed-size pooled particle arrays (zero per-frame allocations / zero per-frame gradients).

const DEFAULT_WEATHER = {
  id: 'sunny',
  wind: 0.45,
  flowSpeed: 1.0,
  rain: 0,
  mist: 0,
  petals: 0.35,
  leaves: 0.45,
  sun: 1.0,
  gustWave: 0,
};

const PETAL_COLORS = ['#ff9ec4', '#ffc8de', '#fff0f7'];
const LEAF_COLORS = ['#4ea946', '#86cc42', '#c9e458', '#e8a848'];
const BUTTERFLY_COLORS = [
  ['#ffe066', '#fff6b8'],
  ['#78e8ff', '#dcfaff'],
  ['#ffa8d0', '#ffe4f2'],
];
const EMBER_COLORS = ['#ff7330', '#ffaa44', '#ffe28a'];
const SPORE_COLORS = ['#4be8c8', '#8ef5ec', '#c9fff8'];

const VILLAGE_CHERRY_BBOX = [2, 26, 126, 136];
const VILLAGE_EMERALD_BBOXES = [
  [182, 0, 276, 62],
  [364, 0, 466, 68],
  [0, 122, 62, 206],
  [0, 276, 92, 360],
  [104, 294, 198, 360],
  [414, 296, 506, 360],
  [208, 240, 264, 294],
  [572, 0, 640, 74],
];

// Curated village sprigs placed around meadow edges, flowerbeds, and creek rocks (outside walkable road rects).
const VILLAGE_SPRIGS = [
  { x: 18, y: 214, h: 6, flower: '#ff9ec4', phase: 0.3 },
  { x: 34, y: 226, h: 7, flower: '#ffe87c', phase: 1.1 },
  { x: 52, y: 206, h: 5, flower: null, phase: 2.0 },
  { x: 96, y: 138, h: 6, flower: '#fff0f7', phase: 0.8 },
  { x: 118, y: 146, h: 5, flower: '#ff9ec4', phase: 1.9 },
  { x: 196, y: 66, h: 6, flower: null, phase: 2.7 },
  { x: 224, y: 288, h: 6, flower: '#ffe066', phase: 0.5 },
  { x: 248, y: 296, h: 7, flower: '#fff6c8', phase: 1.6 },
  { x: 274, y: 284, h: 5, flower: null, phase: 3.1 },
  { x: 368, y: 62, h: 6, flower: null, phase: 4.0 },
  { x: 438, y: 294, h: 6, flower: '#ff9eb8', phase: 0.9 },
  { x: 468, y: 312, h: 5, flower: null, phase: 2.4 },
  // Riverside reeds along creek banks (skipping bridge planks y=160..193)
  { x: 522, y: 34, h: 9, flower: null, phase: 0.4, reed: true },
  { x: 576, y: 88, h: 8, flower: null, phase: 1.5, reed: true },
  { x: 572, y: 152, h: 9, flower: null, phase: 2.6, reed: true },
  { x: 566, y: 232, h: 10, flower: null, phase: 3.2, reed: true },
  { x: 588, y: 278, h: 9, flower: null, phase: 4.1, reed: true },
  { x: 518, y: 334, h: 10, flower: null, phase: 5.0, reed: true },
];

// Creek mask geometry covering village.webp right margin (x = 512..640, y = 0..360).
const CREEK_MASK_X0 = 512;
const CREEK_MASK_W = 128;
const CREEK_MASK_H = 360;

// Centerline spline matching village.webp's real painted creek channel (bridge gap y = 160..193).
export const CREEK_SPLINE = [
  { x: 606, y: 46, halfW: 10 },
  { x: 604, y: 68, halfW: 12 },
  { x: 584, y: 82, halfW: 14 },
  { x: 594, y: 102, halfW: 18 },
  { x: 608, y: 120, halfW: 16 },
  { x: 606, y: 140, halfW: 18 },
  { x: 596, y: 155, halfW: 14 },
  // Bridge exclusion y = 160..193
  { x: 604, y: 196, halfW: 16 },
  { x: 600, y: 214, halfW: 18 },
  { x: 596, y: 236, halfW: 20 },
  { x: 622, y: 256, halfW: 14 },
  { x: 620, y: 278, halfW: 16 },
  { x: 604, y: 300, halfW: 18 },
  { x: 586, y: 320, halfW: 22 },
  { x: 556, y: 338, halfW: 24 },
  { x: 538, y: 356, halfW: 22 },
];

// Hand-painted pink lotuses & green lily pads in village.webp (excluded from water mask).
const LOTUS_EXCLUSIONS = [
  { cx: 614, cy: 224, rx: 16, ry: 9 },
  { cx: 581, cy: 242, rx: 8, ry: 6 },
  { cx: 604, cy: 312, rx: 20, ry: 12 },
  { cx: 534, cy: 344, rx: 20, ry: 10 },
  { cx: 564, cy: 354, rx: 12, ry: 8 },
];

// Authentic waterfall cascades aligned to village.webp's real painted falls.
const WATERFALLS = [
  { key: 'upper', x0: 596, x1: 615, y0: 46, y1: 72 },
  { key: 'ledge', x0: 572, x1: 592, y0: 74, y1: 92 },
  { key: 'mid', x0: 594, x1: 624, y0: 118, y1: 144 },
  { key: 'lower', x0: 612, x1: 638, y0: 260, y1: 280 },
];

// Quiet pools eligible for raindrop ripples & sunny sparkle glints (all clear of bridge & lotuses).
const POOL_RECTS = [
  [582, 92, 616, 114],
  [580, 144, 612, 157],
  [578, 214, 597, 232],
  [576, 236, 610, 250],
  [596, 282, 628, 298],
  [546, 322, 588, 336],
];

const VILLAGE_LEAF_SOURCES = [
  [396, 134],
  [228, 30],
  [414, 34],
  [30, 160],
  [46, 300],
  [150, 315],
  [460, 318],
  [604, 38],
];

const MARKET_LEAF_SOURCES = [
  [166, 78],
  [314, 78],
  [432, 82],
];

function quant(v) {
  return Math.round(v * 2) / 2;
}

function makePool(count, factory) {
  const arr = new Array(count);
  for (let i = 0; i < count; i++) arr[i] = factory(i);
  return arr;
}

function drawThreeStrips(c, sprite, dx, dy, cw, ch, sway) {
  const h1 = Math.max(1, Math.round(ch * 0.38));
  const h2 = Math.max(1, Math.round(ch * 0.36));
  const h3 = Math.max(0, ch - h1 - h2);
  c.drawImage(sprite, 0, 0, cw, h1, dx + quant(sway), dy, cw, h1);
  c.drawImage(sprite, 0, h1, cw, h2, dx + quant(sway * 0.55), dy + h1, cw, h2);
  if (h3 > 0) {
    c.drawImage(sprite, 0, h1 + h2, cw, h3, dx + quant(sway * 0.2), dy + h1 + h2, cw, h3);
  }
}

function inLotusExclusion(x, y) {
  for (let i = 0; i < LOTUS_EXCLUSIONS.length; i++) {
    const e = LOTUS_EXCLUSIONS[i];
    const nx = (x - e.cx) / e.rx;
    const ny = (y - e.cy) / e.ry;
    if (nx * nx + ny * ny <= 1.0) return true;
  }
  return false;
}

function inWaterfallBox(x, y) {
  for (let i = 0; i < WATERFALLS.length; i++) {
    const wf = WATERFALLS[i];
    if (x >= wf.x0 && x <= wf.x1 && y >= wf.y0 && y <= wf.y1) return true;
  }
  return false;
}

function inBridgeExclusion(x, y) {
  if (y >= 160 && y <= 193) return true;
  // Exclude upper arch bridge railing over x = 572..640
  if (y >= 151 && y < 160 && x >= 572) return true;
  return false;
}

function sampleCreekSpline(y) {
  if (y <= CREEK_SPLINE[0].y) return CREEK_SPLINE[0];
  const last = CREEK_SPLINE[CREEK_SPLINE.length - 1];
  if (y >= last.y) return last;
  for (let i = 0; i < CREEK_SPLINE.length - 1; i++) {
    const a = CREEK_SPLINE[i];
    const b = CREEK_SPLINE[i + 1];
    if (y >= a.y && y <= b.y) {
      const f = (y - a.y) / Math.max(1, b.y - a.y);
      return {
        x: a.x + (b.x - a.x) * f,
        y,
        halfW: a.halfW + (b.halfW - a.halfW) * f,
      };
    }
  }
  return last;
}

function inSplineChannel(x, y) {
  if (y < 44 || y > 359 || inBridgeExclusion(x, y) || inLotusExclusion(x, y)) return false;
  if (inWaterfallBox(x, y)) return true;
  const sp = sampleCreekSpline(y);
  return Math.abs(x - sp.x) <= sp.halfW;
}

export function createNature() {
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  let activeRoom = '';
  let flowPhase = 0;
  let cachedVillageImg = null;
  let villageCrowns = null;
  let cachedWaterImg = null;
  let waterMask = null; // 128x360 Uint8Array alpha mask (1 = water)
  let waterSourceCanvas = null; // 128x360 masked copy of villageImg creek pixels
  let waterTintCanvas = null; // 128x360 solid slate-blue mask for rain tint

  const MAX_PETALS = 40;
  const MAX_LEAVES = 28;
  const MAX_SMOKE = 16;
  const MAX_BUTTERFLIES = 3;
  const MAX_RAIN = 90;
  const MAX_SPLASHES = 28;
  const MAX_RIPPLES = 24;
  const MAX_STREAM_PETALS = 14;
  const MAX_EMBERS = 22;
  const MAX_SPORES = 24;

  const petals = makePool(MAX_PETALS, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 6, phase: 0, colorIdx: 0,
  }));
  const leaves = makePool(MAX_LEAVES, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 7, phase: 0, colorIdx: 0,
  }));
  const smoke = makePool(MAX_SMOKE, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 3.6, size: 3,
  }));
  const butterflies = makePool(MAX_BUTTERFLIES, (i) => ({
    active: false, x: 180 + i * 110, y: 180 + (i % 2) * 35, homeX: 180 + i * 110, homeY: 180, phase: i * 2.1, colorIdx: i % 3,
  }));
  const rain = makePool(MAX_RAIN, () => ({
    active: false, x: 0, y: 0, speed: 240, len: 8, groundY: 260,
  }));
  const splashes = makePool(MAX_SPLASHES, () => ({
    active: false, x: 0, y: 0, age: 0, life: 0.28,
  }));
  const ripples = makePool(MAX_RIPPLES, () => ({
    active: false, x: 0, y: 0, age: 0, life: 0.85,
  }));
  const streamPetals = makePool(MAX_STREAM_PETALS, () => ({
    active: false, x: 0, y: 0, t: 0, lane: 0, colorIdx: 0,
  }));
  const embers = makePool(MAX_EMBERS, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 2.8, phase: 0, colorIdx: 0,
  }));
  const spores = makePool(MAX_SPORES, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 4.5, phase: 0, colorIdx: 0,
  }));

  let smokeTimer = 0;
  let rippleTimer = 0;

  function isWaterPixel(wx, wy) {
    if (wx < CREEK_MASK_X0 || wx >= 640 || wy < 0 || wy >= CREEK_MASK_H) return false;
    if (inBridgeExclusion(wx, wy) || inLotusExclusion(wx, wy)) return false;
    if (waterMask) return waterMask[wy * CREEK_MASK_W + (wx - CREEK_MASK_X0)] === 1;
    return inSplineChannel(wx, wy);
  }

  function ensureWaterCache(villageImg) {
    if (typeof document === 'undefined') return null;
    if (!villageImg || !villageImg.complete || !villageImg.naturalWidth) return waterSourceCanvas;
    if (cachedWaterImg === villageImg && waterMask && waterSourceCanvas) return waterSourceCanvas;
    cachedWaterImg = villageImg;
    waterMask = new Uint8Array(CREEK_MASK_W * CREEK_MASK_H);
    try {
      const off = document.createElement('canvas');
      off.width = CREEK_MASK_W;
      off.height = CREEK_MASK_H;
      const octx = off.getContext('2d');
      octx.imageSmoothingEnabled = false;
      // Crop village creek region (x = 512..640, y = 0..360) scaled to logical 640x360 space
      const sx = (CREEK_MASK_X0 / 640) * villageImg.naturalWidth;
      const sw = (CREEK_MASK_W / 640) * villageImg.naturalWidth;
      octx.drawImage(villageImg, sx, 0, sw, villageImg.naturalHeight, 0, 0, CREEK_MASK_W, CREEK_MASK_H);

      const imgData = octx.getImageData(0, 0, CREEK_MASK_W, CREEK_MASK_H);
      const data = imgData.data;

      const tintOff = document.createElement('canvas');
      tintOff.width = CREEK_MASK_W;
      tintOff.height = CREEK_MASK_H;
      const tctx = tintOff.getContext('2d');
      const tintData = tctx.createImageData(CREEK_MASK_W, CREEK_MASK_H);
      const td = tintData.data;

      for (let y = 0; y < CREEK_MASK_H; y++) {
        for (let x = 0; x < CREEK_MASK_W; x++) {
          const wx = CREEK_MASK_X0 + x;
          const idx = (y * CREEK_MASK_W + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          let keep = false;
          if (a > 128 && y >= 44 && !inBridgeExclusion(wx, y) && !inLotusExclusion(wx, y)) {
            const isPinkLotus = r > 175 && b > 125 && r - g > 24;
            const isGreenPad = g > r + 24 && g > b + 16;
            const isTealWater = b > 86 && g > 92 && b >= r + 10 && g >= r + 14;
            const isBrightFoam = r > 185 && g > 225 && b > 225 && b >= r;
            if (!isPinkLotus && !isGreenPad && (isTealWater || (isBrightFoam && inSplineChannel(wx, y)))) {
              keep = true;
            }
          }

          if (keep) {
            waterMask[y * CREEK_MASK_W + x] = 1;
            td[idx] = 18;
            td[idx + 1] = 52;
            td[idx + 2] = 74;
            td[idx + 3] = 255;
          } else {
            data[idx + 3] = 0;
            td[idx + 3] = 0;
          }
        }
      }

      octx.putImageData(imgData, 0, 0);
      tctx.putImageData(tintData, 0, 0);
      waterSourceCanvas = off;
      waterTintCanvas = tintOff;
    } catch {
      waterMask = null;
      waterSourceCanvas = null;
      waterTintCanvas = null;
    }
    return waterSourceCanvas;
  }

  function spawnEmber(e, spread) {
    const sources = [
      [98, 52],
      [186, 52],
      [294, 52],
      [382, 52],
      [54, 192],
      [426, 192],
      [108, 192],
      [240, 142],
    ];
    const src = sources[Math.floor(rand() * sources.length)];
    e.active = true;
    e.x = src[0] + (rand() - 0.5) * 26;
    e.y = src[1] + (rand() - 0.5) * 14 - (spread ? rand() * 58 : 0);
    e.vx = (rand() - 0.5) * 8;
    e.vy = -12 - rand() * 14;
    e.age = spread ? rand() * 1.8 : 0;
    e.life = 2.0 + rand() * 1.6;
    e.phase = rand() * Math.PI * 2;
    e.colorIdx = Math.floor(rand() * EMBER_COLORS.length);
  }

  function spawnSpore(sp, spread) {
    sp.active = true;
    sp.x = 120 + rand() * 240 + (rand() - 0.5) * 90;
    sp.y = spread ? 96 + rand() * 165 : 158 + (rand() - 0.5) * 44;
    sp.vx = (rand() - 0.5) * 10;
    sp.vy = -5 - rand() * 9;
    sp.age = spread ? rand() * 3.0 : 0;
    sp.life = 3.4 + rand() * 2.4;
    sp.phase = rand() * Math.PI * 2;
    sp.colorIdx = Math.floor(rand() * SPORE_COLORS.length);
  }

  function resetPools(room, w, h) {
    activeRoom = room;
    smokeTimer = 0;
    rippleTimer = 0;
    for (let i = 0; i < MAX_PETALS; i++) petals[i].active = false;
    for (let i = 0; i < MAX_LEAVES; i++) leaves[i].active = false;
    for (let i = 0; i < MAX_SMOKE; i++) smoke[i].active = false;
    for (let i = 0; i < MAX_RAIN; i++) rain[i].active = false;
    for (let i = 0; i < MAX_SPLASHES; i++) splashes[i].active = false;
    for (let i = 0; i < MAX_RIPPLES; i++) ripples[i].active = false;
    for (let i = 0; i < MAX_EMBERS; i++) embers[i].active = false;
    for (let i = 0; i < MAX_SPORES; i++) spores[i].active = false;
    for (let i = 0; i < MAX_STREAM_PETALS; i++) {
      const sp = streamPetals[i];
      sp.active = room === 'village' || room === 'market';
      sp.t = rand();
      sp.lane = (rand() - 0.5) * 1.4;
      sp.colorIdx = i % PETAL_COLORS.length;
    }

    if (room === 'village') {
      const spots = [[156, 178], [326, 206], [462, 198]];
      for (let i = 0; i < MAX_BUTTERFLIES; i++) {
        butterflies[i].active = true;
        butterflies[i].homeX = spots[i][0];
        butterflies[i].homeY = spots[i][1];
        butterflies[i].x = spots[i][0];
        butterflies[i].y = spots[i][1];
        butterflies[i].phase = i * 2.1;
      }
    } else if (room === 'market') {
      const spots = [[134, 152], [308, 166], [398, 150]];
      for (let i = 0; i < MAX_BUTTERFLIES; i++) {
        butterflies[i].active = i < 2;
        butterflies[i].homeX = spots[i][0];
        butterflies[i].homeY = spots[i][1];
        butterflies[i].x = spots[i][0];
        butterflies[i].y = spots[i][1];
        butterflies[i].phase = i * 2.4;
      }
    } else {
      for (let i = 0; i < MAX_BUTTERFLIES; i++) butterflies[i].active = false;
    }

    if (room === 'village' || room === 'market' || room === 'garden') {
      for (let i = 0; i < 10; i++) spawnPetal(petals[i], room, w, h, true);
      for (let i = 0; i < 6; i++) spawnLeaf(leaves[i], room, w, h, true);
    }
    if (room === 'village') {
      for (let i = 0; i < 5; i++) {
        const s = smoke[i];
        s.active = true;
        s.age = i * 0.65;
        s.life = 3.4;
        s.x = 525 + s.age * 9;
        s.y = 198 - s.age * 11;
        s.vx = 8;
        s.vy = -12;
        s.size = 3 + (i % 3);
      }
    }
    if (room === 'dungeon') {
      for (let i = 0; i < 14; i++) spawnEmber(embers[i], true);
    } else if (room === 'sanctum') {
      for (let i = 0; i < 16; i++) spawnSpore(spores[i], true);
    }
  }

  function spawnPetal(p, room, w, h, spread) {
    p.active = true;
    p.age = spread ? rand() * 3.2 : 0;
    p.life = 5.0 + rand() * 4.5;
    p.phase = rand() * Math.PI * 2;
    p.colorIdx = Math.floor(rand() * PETAL_COLORS.length);
    if (room === 'village') {
      p.x = 10 + rand() * 108 + (spread ? rand() * 240 : 0);
      p.y = 38 + rand() * 74 + (spread ? rand() * 130 : 0);
    } else if (room === 'market') {
      p.x = 24 + rand() * 48 + (spread ? rand() * 210 : 0);
      p.y = 66 + rand() * 36 + (spread ? rand() * 120 : 0);
    } else {
      p.x = rand() * (w * 0.85);
      p.y = spread ? rand() * h * 0.75 : -4;
    }
    p.vx = 10 + rand() * 12;
    p.vy = 10 + rand() * 10;
  }

  function spawnLeaf(l, room, w, h, spread) {
    l.active = true;
    l.age = spread ? rand() * 3.5 : 0;
    l.life = 5.5 + rand() * 4.5;
    l.phase = rand() * Math.PI * 2;
    l.colorIdx = rand() < 0.16 ? 3 : Math.floor(rand() * 3);
    if (room === 'village') {
      const src = VILLAGE_LEAF_SOURCES[Math.floor(rand() * VILLAGE_LEAF_SOURCES.length)];
      l.x = src[0] + (rand() - 0.5) * 44 + (spread ? (rand() - 0.3) * 70 : 0);
      l.y = src[1] + (rand() - 0.5) * 26 + (spread ? rand() * 60 : 0);
    } else if (room === 'market') {
      const src = MARKET_LEAF_SOURCES[Math.floor(rand() * MARKET_LEAF_SOURCES.length)];
      l.x = src[0] + (rand() - 0.5) * 38;
      l.y = src[1] + (rand() - 0.5) * 22 + (spread ? rand() * 75 : 0);
    } else {
      l.x = rand() * w;
      l.y = spread ? rand() * h * 0.75 : -4;
    }
    l.vx = 8 + rand() * 14;
    l.vy = 11 + rand() * 9;
  }

  function spawnRainDrop(d, w, h, spread) {
    d.active = true;
    d.x = rand() * (w + 90) - 45;
    d.y = spread ? rand() * h : -12 - rand() * 40;
    d.speed = 230 + rand() * 95;
    d.len = 6 + Math.floor(rand() * 5);
    d.groundY = 48 + rand() * (h - 54);
  }

  function spawnSplash(x, y) {
    for (let i = 0; i < MAX_SPLASHES; i++) {
      const s = splashes[i];
      if (!s.active) {
        s.active = true;
        s.x = x;
        s.y = y;
        s.age = 0;
        s.life = 0.22 + rand() * 0.14;
        return;
      }
    }
  }

  function spawnWaterRipple(room) {
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripples[i];
      if (rp.active) continue;
      rp.active = true;
      rp.age = 0;
      rp.life = 0.65 + rand() * 0.35;
      if (room === 'village') {
        const pool = POOL_RECTS[Math.floor(rand() * POOL_RECTS.length)];
        rp.x = pool[0] + rand() * (pool[2] - pool[0]);
        rp.y = pool[1] + rand() * (pool[3] - pool[1]);
      } else {
        const top = rand() < 0.38;
        rp.x = 8 + rand() * 464;
        rp.y = top ? 6 + rand() * 28 : 262 + rand() * 32;
      }
      return;
    }
  }

  function ensureVillageCrowns(villageImg) {
    if (!villageImg || !villageImg.complete || !villageImg.naturalWidth) return null;
    if (cachedVillageImg === villageImg && villageCrowns) return villageCrowns;
    cachedVillageImg = villageImg;
    villageCrowns = [];
    try {
      const off = document.createElement('canvas');
      off.width = 640;
      off.height = 360;
      const octx = off.getContext('2d');
      octx.imageSmoothingEnabled = false;
      octx.drawImage(villageImg, 0, 0, 640, 360);

      const specs = [{ box: VILLAGE_CHERRY_BBOX, blossom: true, phase: 0.4 }];
      for (let i = 0; i < VILLAGE_EMERALD_BBOXES.length; i++) {
        specs.push({ box: VILLAGE_EMERALD_BBOXES[i], blossom: false, phase: 1.1 + i * 0.93 });
      }

      for (let s = 0; s < specs.length; s++) {
        const { box, blossom, phase } = specs[s];
        const [x0, y0, x1, y1] = box;
        const cw = x1 - x0;
        const ch = y1 - y0;
        const imgData = octx.getImageData(x0, y0, cw, ch);
        const data = imgData.data;
        let kept = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          const match = blossom
            ? a > 128 && r > 150 && b > 100 && r - g > 24
            : a > 128 && g > 92 && g > r + 10 && g > b + 16;
          if (match) {
            kept++;
          } else {
            data[i + 3] = 0;
          }
        }
        if (kept > 24) {
          const canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          canvas.getContext('2d').putImageData(imgData, 0, 0);
          villageCrowns.push({ x0, y0, cw, ch, canvas, phase, blossom });
        }
      }
    } catch {
      villageCrowns = [];
    }
    return villageCrowns;
  }

  function update(dtMs, clockMs, room, w, h, weather, night, reduced) {
    const wx = weather || DEFAULT_WEATHER;
    const dt = Math.min(0.08, Math.max(0, (dtMs || 0) / 1000));
    if (room !== activeRoom) resetPools(room, w, h);

    if (reduced || dt <= 0) return;

    // Subterranean Dungeon embers & Sanctum bioluminescent spores
    if (room === 'dungeon') {
      let activeEmbers = 0;
      for (let i = 0; i < MAX_EMBERS; i++) {
        const e = embers[i];
        if (!e.active) continue;
        e.age += dt;
        e.x += (e.vx + Math.sin(clockMs * 0.004 + e.phase) * 9) * dt;
        e.y += e.vy * dt;
        if (e.age >= e.life || e.y < 14) {
          e.active = false;
        } else {
          activeEmbers++;
        }
      }
      for (let i = 0; i < MAX_EMBERS && activeEmbers < 18; i++) {
        if (!embers[i].active) {
          spawnEmber(embers[i], false);
          activeEmbers++;
        }
      }
      return;
    }

    if (room === 'sanctum') {
      let activeSpores = 0;
      for (let i = 0; i < MAX_SPORES; i++) {
        const sp = spores[i];
        if (!sp.active) continue;
        sp.age += dt;
        sp.x += (sp.vx + Math.sin(clockMs * 0.0018 + sp.phase) * 11) * dt;
        sp.y += (sp.vy + Math.cos(clockMs * 0.0022 + sp.phase) * 3) * dt;
        if (sp.age >= sp.life || sp.y < 24) {
          sp.active = false;
        } else {
          activeSpores++;
        }
      }
      for (let i = 0; i < MAX_SPORES && activeSpores < 20; i++) {
        if (!spores[i].active) {
          spawnSpore(spores[i], false);
          activeSpores++;
        }
      }
      return;
    }

    const outdoor = room === 'village' || room === 'market' || room === 'garden' || room === 'field';
    if (!outdoor) return;

    flowPhase += dt * wx.flowSpeed;
    const windVel = (wx.wind + wx.gustWave * 0.45) * 24;

    // 1. Floating downstream petals on creek / river
    if (room === 'village' || room === 'market') {
      const targetStream = room === 'village'
        ? Math.min(MAX_STREAM_PETALS, Math.round(3 + wx.petals * 10))
        : Math.min(MAX_STREAM_PETALS, Math.round(2 + wx.petals * 8));
      for (let i = 0; i < MAX_STREAM_PETALS; i++) {
        const sp = streamPetals[i];
        sp.active = i < targetStream;
        if (sp.active) {
          sp.t += dt * 0.08 * wx.flowSpeed * (0.78 + (i % 3) * 0.18);
          if (sp.t > 1) {
            sp.t -= 1;
            sp.lane = (rand() - 0.5) * 1.4;
          }
        }
      }
    }

    // 2. Sakura petals
    const maxActivePetals =
      room === 'village' || room === 'market'
        ? Math.min(MAX_PETALS, Math.round(wx.petals * 36))
        : room === 'garden'
          ? Math.min(MAX_PETALS, Math.round(wx.petals * 14))
          : 0;
    let activePetals = 0;
    for (let i = 0; i < MAX_PETALS; i++) {
      const p = petals[i];
      if (!p.active) continue;
      p.age += dt;
      p.x += (p.vx + windVel * 0.7 + Math.sin(clockMs * 0.002 + p.phase) * 14) * dt;
      p.y += (p.vy + Math.cos(clockMs * 0.003 + p.phase) * 4) * dt;
      if (p.age > p.life || p.x > w + 18 || p.x < -18 || p.y > h + 12) {
        p.active = false;
      } else {
        activePetals++;
      }
    }
    for (let i = 0; i < MAX_PETALS && activePetals < maxActivePetals; i++) {
      if (!petals[i].active) {
        spawnPetal(petals[i], room, w, h, false);
        activePetals++;
      }
    }

    // 3. Tree leaves
    const maxActiveLeaves =
      room === 'village'
        ? Math.min(MAX_LEAVES, Math.round(4 + wx.leaves * 20))
        : room === 'market'
          ? Math.min(MAX_LEAVES, Math.round(3 + wx.leaves * 16))
          : room === 'garden'
            ? Math.min(MAX_LEAVES, Math.round(2 + wx.leaves * 10))
            : Math.min(MAX_LEAVES, Math.round(wx.leaves * 8));
    let activeLeaves = 0;
    for (let i = 0; i < MAX_LEAVES; i++) {
      const l = leaves[i];
      if (!l.active) continue;
      l.age += dt;
      l.x += (l.vx + windVel * 0.85 + Math.sin(clockMs * 0.0018 + l.phase) * 18) * dt;
      l.y += (l.vy + Math.sin(clockMs * 0.004 + l.phase) * 5) * dt;
      if (l.age > l.life || l.x > w + 18 || l.x < -18 || l.y > h + 12) {
        l.active = false;
      } else {
        activeLeaves++;
      }
    }
    for (let i = 0; i < MAX_LEAVES && activeLeaves < maxActiveLeaves; i++) {
      if (!leaves[i].active) {
        spawnLeaf(leaves[i], room, w, h, false);
        activeLeaves++;
      }
    }

    // 4. Hana's chimney smoke in village
    if (room === 'village') {
      smokeTimer += dt;
      if (smokeTimer >= 0.36) {
        smokeTimer = 0;
        for (let i = 0; i < MAX_SMOKE; i++) {
          const s = smoke[i];
          if (!s.active) {
            s.active = true;
            s.x = 525 + (rand() - 0.5) * 2;
            s.y = 198;
            s.vx = 4 + wx.wind * 12;
            s.vy = -12 - rand() * 5;
            s.age = 0;
            s.life = 3.0 + rand() * 1.1;
            s.size = 2 + Math.floor(rand() * 2);
            break;
          }
        }
      }
      for (let i = 0; i < MAX_SMOKE; i++) {
        const s = smoke[i];
        if (!s.active) continue;
        s.age += dt;
        s.x += (wx.wind * 15 + wx.gustWave * 5) * dt;
        s.y += s.vy * dt;
        if (s.age >= s.life) s.active = false;
      }
    }

    // 5. Butterflies in village & market during calm daytime
    const showButterflies = (room === 'village' || room === 'market') && wx.rain <= 0.35 && night <= 0.55;
    if (showButterflies) {
      for (let i = 0; i < MAX_BUTTERFLIES; i++) {
        const b = butterflies[i];
        if (!b.active) continue;
        const t = clockMs * 0.001 + b.phase;
        b.x = b.homeX + Math.sin(t * 0.8) * 28 + Math.sin(t * 1.9) * 10;
        b.y = b.homeY + Math.cos(t * 1.1) * 14 + Math.sin(t * 2.7) * 5;
      }
    }

    // 6. Rain streaks & ground/water splashes
    const targetRain = wx.rain > 0.05 ? Math.min(MAX_RAIN, Math.round(wx.rain * MAX_RAIN)) : 0;
    const rainAngleX = -wx.wind * 56;
    let activeRain = 0;
    for (let i = 0; i < MAX_RAIN; i++) {
      const d = rain[i];
      if (!d.active) continue;
      d.x += rainAngleX * dt;
      d.y += d.speed * dt;
      if (d.y >= d.groundY || d.y > h + 8 || d.x < -30) {
        if (wx.rain > 0.05 && d.y >= d.groundY && d.x > 6 && d.x < w - 6 && rand() < 0.35) {
          spawnSplash(d.x, d.groundY);
        }
        d.active = false;
      } else {
        activeRain++;
      }
    }
    for (let i = 0; i < MAX_RAIN && activeRain < targetRain; i++) {
      if (!rain[i].active) {
        spawnRainDrop(rain[i], w, h, activeRain < 12 && targetRain > 20);
        activeRain++;
      }
    }

    for (let i = 0; i < MAX_SPLASHES; i++) {
      const s = splashes[i];
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.life) s.active = false;
    }

    if ((room === 'village' || room === 'market') && wx.rain > 0.05) {
      rippleTimer += dt;
      const interval = Math.max(0.08, 0.2 - wx.rain * 0.11);
      if (rippleTimer >= interval) {
        rippleTimer = 0;
        spawnWaterRipple(room);
      }
    }
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripples[i];
      if (!rp.active) continue;
      rp.age += dt;
      if (rp.age >= rp.life) rp.active = false;
    }
  }

  function drawVillageStream(c, villageImg, clockMs, wx, reduced) {
    const t = reduced ? 0 : flowPhase;
    const rainAmt = wx.rain;
    const mistAmt = wx.mist;
    const sunAmt = wx.sun;
    const waterSrc = ensureWaterCache(villageImg);

    // 1. Traveling 2px scanline displacement over the cached masked water layer
    // (automatically excludes bridge y=160..193, pink lotuses, green pads, rocks & banks).
    if (waterSrc && !reduced) {
      const amp = rainAmt > 0.25 ? 1.5 : 1.0;
      for (let y = 44; y < CREEK_MASK_H; y += 2) {
        if (y >= 160 && y <= 193) continue;
        const shift = Math.round(Math.sin(t * 2.6 + y * 0.16) * amp);
        if (shift === 0) continue;
        c.drawImage(waterSrc, 0, y, CREEK_MASK_W, 2, CREEK_MASK_X0 + shift, y, CREEK_MASK_W, 2);
      }
    }

    // 2. Rain-churned slate-teal tint applied strictly through cached water mask
    if (rainAmt > 0.05 && waterTintCanvas) {
      const prevA = c.globalAlpha;
      c.globalAlpha = prevA * Math.min(0.32, 0.24 * rainAmt);
      c.drawImage(waterTintCanvas, CREEK_MASK_X0, 0);
      c.globalAlpha = prevA;
    }

    // 3. Three smooth curved S-wave streamline ribbons gliding along CREEK_SPLINE
    const ribbonLanes = [-0.46, 0, 0.46];
    for (let laneIdx = 0; laneIdx < ribbonLanes.length; laneIdx++) {
      const lane = ribbonLanes[laneIdx];
      const phaseOff = laneIdx * 11.7;
      for (let y = 48; y < 354; y += 3) {
        if (y >= 159 && y <= 194) continue; // cleanly under wooden bridge
        const wavePos = (y - t * (16 + rainAmt * 10) + phaseOff) % 24;
        const norm = (wavePos + 24) % 24;
        if (norm > 12) continue; // smooth traveling ribbon dashes
        const sp = sampleCreekSpline(y);
        const sway = Math.sin(y * 0.095 - t * 2.8 + laneIdx * 2.1) * (sp.halfW * 0.22);
        const rx = Math.round(sp.x + lane * sp.halfW + sway);
        if (!isWaterPixel(rx, y)) continue;
        const isCrest = norm >= 3 && norm <= 7;
        c.fillStyle = isCrest
          ? rainAmt > 0.3
            ? 'rgba(220, 245, 255, 0.56)'
            : 'rgba(218, 255, 248, 0.52)'
          : 'rgba(130, 232, 230, 0.34)';
        c.fillRect(rx, y, isCrest ? 2 : 1, 2);
      }
    }

    // 4. Authentic cascading waterfalls with white foam crests & splashing mist pools
    for (let i = 0; i < WATERFALLS.length; i++) {
      const wf = WATERFALLS[i];
      const wSpan = wf.x1 - wf.x0;
      const hSpan = wf.y1 - wf.y0;
      // Crest lip foam undulating across the top edge
      for (let x = wf.x0; x < wf.x1; x += 2) {
        const crestBob = reduced ? 0 : Math.round(Math.sin(t * 6.5 + x * 0.55) * 0.9);
        c.fillStyle = (x + i) % 4 === 0 ? 'rgba(242, 255, 254, 0.85)' : 'rgba(196, 252, 248, 0.68)';
        c.fillRect(x, wf.y0 + crestBob, 2, 2);
      }
      // Churning plunging water bands (wide aqua sheets + curling foam tufts, no thin rain streaks)
      const bandCount = Math.max(3, Math.round(wSpan / 6));
      for (let b = 0; b < bandCount; b++) {
        const bx = Math.round(wf.x0 + ((b + 0.35) / bandCount) * (wSpan - 3));
        const bw = b % 2 === 0 ? 4 : 3;
        const cycle = (t * (30 + rainAmt * 14) + b * 6.7 + i * 3.1) % Math.max(4, hSpan - 4);
        const by = Math.round(wf.y0 + 2 + cycle);
        const drawH = Math.min(4 + (b % 3), wf.y1 - by - 2);
        if (drawH > 0) {
          c.fillStyle = b % 2 === 0 ? 'rgba(232, 255, 254, 0.62)' : 'rgba(155, 240, 242, 0.48)';
          c.fillRect(bx, by, bw, drawH);
        }
      }
      // Splashing mist pool at waterfall base
      const frothCount = Math.round(4 + wSpan / 6 + rainAmt * 3);
      for (let f = 0; f < frothCount; f++) {
        const fx = Math.round(wf.x0 + ((f * 5.3 + t * 5) % Math.max(4, wSpan - 4)));
        const fy = wf.y1 - 3 + (reduced ? 0 : Math.round(Math.sin(t * 7 + f * 1.9) * 1.2));
        c.fillStyle = f % 2 === 0 ? 'rgba(238, 255, 254, 0.72)' : 'rgba(176, 242, 244, 0.46)';
        c.fillRect(fx, fy, 4 + (f % 3), 2);
      }
    }

    // 5. Under-bridge wake directly below y = 193
    const wakeCenter = 604;
    for (let k = 0; k < 6; k++) {
      const progress = ((t * 1.15 + k / 6) % 1);
      const wy = Math.round(194 + progress * 20);
      const spread = Math.round(3 + progress * 14);
      const alpha = (1 - progress) * (0.58 + rainAmt * 0.16);
      c.fillStyle = `rgba(224, 255, 252, ${alpha.toFixed(3)})`;
      if (isWaterPixel(wakeCenter - spread, wy)) c.fillRect(wakeCenter - spread, wy, 4, 2);
      if (isWaterPixel(wakeCenter + spread - 3, wy)) c.fillRect(wakeCenter + spread - 3, wy, 4, 2);
      if (k % 2 === 0 && isWaterPixel(wakeCenter - 2, wy)) c.fillRect(wakeCenter - 2, wy, 5, 1);
    }

    // 6. Sunny sparkle glints across calm pool surfaces
    if (sunAmt > 0.35 && rainAmt < 0.35) {
      const glintPhase = reduced ? 0 : clockMs * 0.004;
      for (let i = 0; i < 8; i++) {
        const pool = POOL_RECTS[i % POOL_RECTS.length];
        const pulse = Math.sin(glintPhase + i * 2.13);
        if (pulse < 0.42 && !reduced) continue;
        const gx = Math.round(pool[0] + (((i * 19 + 5) % Math.max(4, pool[2] - pool[0]))));
        const gy = Math.round(pool[1] + (((i * 11 + 3) % Math.max(4, pool[3] - pool[1]))));
        if (!isWaterPixel(gx, gy)) continue;
        c.fillStyle = 'rgba(255, 255, 236, 0.88)';
        c.fillRect(gx, gy, 2, 1);
        c.fillRect(gx, gy - 1, 1, 3);
      }
    }

    // 7. Blossom / floating cherry petals riding smoothly down CREEK_SPLINE
    for (let i = 0; i < MAX_STREAM_PETALS; i++) {
      const sp = streamPetals[i];
      if (!sp.active) continue;
      const py = 48 + sp.t * 308;
      if (py >= 159 && py <= 194) continue;
      const node = sampleCreekSpline(py);
      const px = Math.round(node.x + sp.lane * node.halfW * 0.65);
      if (!isWaterPixel(px, Math.round(py))) continue;
      c.fillStyle = PETAL_COLORS[sp.colorIdx];
      c.fillRect(px, Math.round(py), 2, 1);
    }

    // 8. Soft translucent drifting vapor bands when misty
    if (mistAmt > 0.05) {
      const ma = 0.2 * mistAmt;
      c.fillStyle = `rgba(210, 232, 240, ${ma.toFixed(3)})`;
      for (let i = 0; i < 4; i++) {
        const my = 76 + i * 74 + Math.round(Math.sin(t * 0.7 + i) * 4);
        if (my > 158 && my < 195) continue;
        const mx = 562 + Math.round(Math.sin(t * 0.5 + i * 2.1) * 8);
        c.fillRect(mx, my, 64, 5);
        c.fillRect(mx + 6, my + 2, 52, 4);
      }
    }

    // 9. Rain expanding concentric pixel ripples strictly on water pools
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripples[i];
      if (!rp.active) continue;
      if (!isWaterPixel(Math.round(rp.x), Math.round(rp.y))) continue;
      const k = rp.age / rp.life;
      const rw = Math.round(2 + k * 7);
      const rh = Math.round(1 + k * 3);
      const alpha = (1 - k) * 0.64;
      c.fillStyle = `rgba(220, 248, 255, ${alpha.toFixed(3)})`;
      c.fillRect(Math.round(rp.x - rw), Math.round(rp.y - rh), rw * 2, 1);
      c.fillRect(Math.round(rp.x - rw), Math.round(rp.y + rh), rw * 2, 1);
      c.fillRect(Math.round(rp.x - rw), Math.round(rp.y), 1, 1);
      c.fillRect(Math.round(rp.x + rw), Math.round(rp.y), 1, 1);
    }
  }

  function drawMarketRiver(c, wx, reduced) {
    const t = reduced ? 0 : flowPhase;
    const rainAmt = wx.rain;
    const mistAmt = wx.mist;
    const sunAmt = wx.sun ?? 1;

    if (rainAmt > 0.05) {
      c.fillStyle = `rgba(18, 52, 74, ${(0.24 * rainAmt).toFixed(3)})`;
      c.fillRect(0, 2, 480, 36);
      c.fillRect(0, 258, 480, 40);
    }

    // Smooth curved S-wave streamline ribbons on top band (y: 4..36) and bottom river (y: 262..296)
    const drawWaveBand = (baseYs, amp, speed, dashLen, period) => {
      for (let b = 0; b < baseYs.length; b++) {
        const baseY = baseYs[b];
        const phaseOff = b * 19.3;
        for (let x = 0; x < 480; x += 3) {
          const wave = ((x - t * speed + phaseOff) % period + period) % period;
          if (wave > dashLen) continue;
          const wy = Math.round(baseY + Math.sin(x * 0.045 - t * 2.1 + b * 2.0) * amp);
          const bright = wave >= dashLen * 0.25 && wave <= dashLen * 0.7;
          c.fillStyle = bright
            ? rainAmt > 0.3
              ? 'rgba(220, 246, 255, 0.5)'
              : 'rgba(218, 255, 248, 0.44)'
            : 'rgba(130, 224, 226, 0.3)';
          c.fillRect(x, wy, 3, bright && b % 2 === 0 ? 2 : 1);
        }
      }
    };
    const spd = 22 + rainAmt * 12;
    drawWaveBand([10, 20, 30], 2.2, spd * 0.85, 20, 46);
    drawWaveBand([266, 278, 290], 2.6, spd, 24, 52);

    // Sunny sparkle glints
    if (sunAmt > 0.35 && rainAmt < 0.35) {
      for (let i = 0; i < 8; i++) {
        const pulse = Math.sin(t * 2.6 + i * 2.4);
        if (pulse < 0.45 && !reduced) continue;
        const gx = 28 + i * 56 + (i % 2) * 14;
        const gy = i % 3 === 0 ? 14 + (i % 2) * 12 : 270 + (i % 3) * 8;
        c.fillStyle = 'rgba(255, 255, 236, 0.85)';
        c.fillRect(gx, gy, 2, 1);
        c.fillRect(gx, gy - 1, 1, 3);
      }
    }

    // Bobbing embankment foam along y = 259 (and subtle y = 38)
    for (let x = 34; x < 448; x += 14) {
      const bob = reduced ? 0 : Math.round(Math.sin(t * 2.6 + x * 0.12) * 0.8);
      c.fillStyle = 'rgba(212, 255, 248, 0.5)';
      c.fillRect(x, 259 + bob, 6 + ((x / 14) % 3) * 2, 2);
      c.fillStyle = 'rgba(196, 255, 244, 0.32)';
      c.fillRect(x + 2, 38 + bob, 5, 1);
    }

    // Floating cherry petals/leaves drifting downstream
    for (let i = 0; i < MAX_STREAM_PETALS; i++) {
      const sp = streamPetals[i];
      if (!sp.active) continue;
      const top = i % 3 === 0;
      const px = -6 + sp.t * 492;
      const py = top
        ? 10 + (sp.lane + 0.7) * 16 + Math.sin(px * 0.04) * 1.5
        : 266 + (sp.lane + 0.7) * 18 + Math.sin(px * 0.04) * 1.8;
      c.fillStyle = i % 4 === 0 ? '#86cc42' : PETAL_COLORS[sp.colorIdx];
      c.fillRect(Math.round(px), Math.round(py), 2, 1);
    }

    if (mistAmt > 0.05) {
      c.fillStyle = `rgba(212, 232, 240, ${(0.18 * mistAmt).toFixed(3)})`;
      for (let i = 0; i < 4; i++) {
        const mx = (i * 128 + t * 5) % 520 - 40;
        c.fillRect(Math.round(mx), i % 2 ? 268 : 14, 92, 6);
      }
    }

    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripples[i];
      if (!rp.active) continue;
      const k = rp.age / rp.life;
      const rw = Math.round(2 + k * 6);
      const rh = Math.round(1 + k * 2.5);
      const alpha = (1 - k) * 0.55;
      c.fillStyle = `rgba(220, 248, 255, ${alpha.toFixed(3)})`;
      c.fillRect(Math.round(rp.x - rw), Math.round(rp.y - rh), rw * 2, 1);
      c.fillRect(Math.round(rp.x - rw), Math.round(rp.y + rh), rw * 2, 1);
    }
  }

  function drawVillageSprigs(c, clockMs, wx, reduced) {
    const t = clockMs * 0.0022;
    for (let i = 0; i < VILLAGE_SPRIGS.length; i++) {
      const sp = VILLAGE_SPRIGS[i];
      const sway = reduced ? 0 : quant((wx.wind * 0.8 + wx.gustWave * 0.55) * Math.sin(t + sp.phase) * (sp.reed ? 1.8 : 1.1));
      const baseColor = sp.reed ? '#225943' : '#2d7a36';
      const tipColor = sp.reed ? '#5ba362' : '#78c948';
      c.fillStyle = baseColor;
      c.fillRect(sp.x, sp.y - Math.round(sp.h * 0.5), 1, Math.round(sp.h * 0.5));
      c.fillStyle = tipColor;
      c.fillRect(sp.x + sway, sp.y - sp.h, 1, Math.round(sp.h * 0.55));
      if (!sp.reed) {
        c.fillStyle = tipColor;
        c.fillRect(sp.x + 2 + sway * 0.7, sp.y - sp.h + 2, 1, sp.h - 2);
      } else {
        c.fillStyle = '#6e472b';
        c.fillRect(sp.x + sway, sp.y - sp.h - 1, 2, 3);
      }
      if (sp.flower) {
        c.fillStyle = sp.flower;
        c.fillRect(sp.x + sway, sp.y - sp.h - 1, 2, 2);
      }
    }
  }

  function drawUnder(c, w, h, room, villageImg, clockMs, weather, night, reduced) {
    const wx = weather || DEFAULT_WEATHER;
    c.imageSmoothingEnabled = false;

    if (room === 'village') {
      const crowns = ensureVillageCrowns(villageImg);
      if (crowns) {
        const t = clockMs * 0.0018;
        for (let i = 0; i < crowns.length; i++) {
          const cr = crowns[i];
          const sway = reduced
            ? 0
            : Math.sin(t + cr.phase) * (0.45 + wx.wind * 0.7) + wx.gustWave * wx.wind * 0.65;
          drawThreeStrips(c, cr.canvas, cr.x0, cr.y0, cr.cw, cr.ch, sway);
        }
      }
      drawVillageStream(c, villageImg, clockMs, wx, reduced);
      drawVillageSprigs(c, clockMs, wx, reduced);
    } else if (room === 'market') {
      drawMarketRiver(c, wx, reduced);
    }
  }

  function drawOver(c, w, h, room, region, clockMs, weather, night, reduced, inCombat) {
    const dim = inCombat ? 0.5 : 1;
    c.imageSmoothingEnabled = false;

    // Subterranean Guild Raid Dungeon rising embers
    if (room === 'dungeon') {
      for (let i = 0; i < MAX_EMBERS; i++) {
        const e = embers[i];
        if (!e.active) continue;
        const k = e.age / e.life;
        const alpha = (1 - k) * (0.75 + 0.25 * (reduced ? 0.5 : Math.sin(clockMs * 0.012 + e.phase))) * dim;
        if (alpha <= 0.04) continue;
        c.globalAlpha = alpha;
        c.fillStyle = EMBER_COLORS[e.colorIdx];
        c.fillRect(Math.round(e.x), Math.round(e.y), k < 0.45 ? 2 : 1, k < 0.45 ? 2 : 1);
      }
      c.globalAlpha = 1;
      return;
    }

    // Ancient Root Sanctum drifting turquoise spores
    if (room === 'sanctum') {
      for (let i = 0; i < MAX_SPORES; i++) {
        const sp = spores[i];
        if (!sp.active) continue;
        const k = sp.age / sp.life;
        const fade = Math.sin(Math.min(1, k) * Math.PI);
        const alpha = fade * 0.78 * dim;
        if (alpha <= 0.04) continue;
        c.globalAlpha = alpha;
        c.fillStyle = SPORE_COLORS[sp.colorIdx];
        c.fillRect(Math.round(sp.x), Math.round(sp.y), sp.colorIdx === 0 ? 2 : 1, sp.colorIdx === 0 ? 2 : 1);
      }
      c.globalAlpha = 1;
      return;
    }

    const outdoor = room === 'village' || room === 'market' || room === 'garden' || room === 'field';
    if (!outdoor) return;

    const wx = weather || DEFAULT_WEATHER;
    const animClock = reduced ? 0 : clockMs;

    // 1. Crisp 16-bit pixel chimney smoke from Hana's kitchen in village
    if (room === 'village') {
      for (let i = 0; i < MAX_SMOKE; i++) {
        const s = smoke[i];
        if (!s.active) continue;
        const k = s.age / s.life;
        const sz = Math.round(s.size + k * 4);
        const alpha = (1 - k) * 0.44 * dim;
        if (alpha <= 0.02) continue;
        c.fillStyle = `rgba(232, 224, 214, ${alpha.toFixed(3)})`;
        c.fillRect(Math.round(s.x - sz / 2), Math.round(s.y - sz / 2), sz, Math.max(2, sz - 1));
        c.fillStyle = `rgba(255, 248, 240, ${(alpha * 0.65).toFixed(3)})`;
        c.fillRect(Math.round(s.x - sz / 2), Math.round(s.y - sz / 2), Math.max(1, sz - 2), 1);
      }
    }

    // 2. Falling cherry blossom petals (2x1 / 2x2 / 1x2 pixel tumble)
    for (let i = 0; i < MAX_PETALS; i++) {
      const p = petals[i];
      if (!p.active) continue;
      const frame = Math.floor(animClock * 0.008 + p.phase) % 3;
      const pw = frame === 0 ? 2 : frame === 1 ? 2 : 1;
      const ph = frame === 0 ? 1 : 2;
      c.globalAlpha = 0.9 * dim;
      c.fillStyle = PETAL_COLORS[p.colorIdx];
      c.fillRect(Math.round(p.x), Math.round(p.y), pw, ph);
    }

    // 3. Drifting/falling tree leaves
    for (let i = 0; i < MAX_LEAVES; i++) {
      const l = leaves[i];
      if (!l.active) continue;
      const flip = Math.floor(animClock * 0.006 + l.phase) % 2 === 0;
      c.globalAlpha = 0.85 * dim;
      c.fillStyle = LEAF_COLORS[l.colorIdx];
      c.fillRect(Math.round(l.x), Math.round(l.y), flip ? 3 : 2, flip ? 2 : 3);
    }

    // 4. Flapping pixel butterflies in village & market during sunny/blossom daytime
    if ((room === 'village' || room === 'market') && wx.rain <= 0.35 && night <= 0.55) {
      for (let i = 0; i < MAX_BUTTERFLIES; i++) {
        const b = butterflies[i];
        if (!b.active) continue;
        const up = Math.sin(animClock * 0.018 + b.phase) > 0;
        const pal = BUTTERFLY_COLORS[b.colorIdx];
        const bx = Math.round(b.x);
        const by = Math.round(b.y);
        c.globalAlpha = 0.95 * dim;
        c.fillStyle = pal[0];
        if (up) {
          c.fillRect(bx - 2, by - 2, 2, 2);
          c.fillRect(bx + 1, by - 2, 2, 2);
        } else {
          c.fillRect(bx - 2, by, 2, 1);
          c.fillRect(bx + 1, by, 2, 1);
        }
        c.fillStyle = pal[1];
        c.fillRect(bx, by - 1, 1, 2);
      }
    }

    // 5. Slanted 16-bit pixel rain streaks & popping ground splashes
    if (wx.rain > 0.05) {
      const slant = Math.round(-wx.wind * 2.4);
      for (let i = 0; i < MAX_RAIN; i++) {
        const d = rain[i];
        if (!d.active) continue;
        const rx = Math.round(d.x);
        const ry = Math.round(d.y);
        c.globalAlpha = (0.55 + wx.rain * 0.25) * dim;
        c.fillStyle = i % 3 === 0 ? '#bfe6ff' : '#8cc4eb';
        const seg = Math.max(2, Math.floor(d.len / 2));
        c.fillRect(rx, ry, 1, seg);
        c.fillRect(rx + Math.sign(slant), ry + seg, 1, d.len - seg);
      }
      for (let i = 0; i < MAX_SPLASHES; i++) {
        const s = splashes[i];
        if (!s.active) continue;
        const k = s.age / s.life;
        const sx = Math.round(s.x);
        const sy = Math.round(s.y);
        c.globalAlpha = (1 - k) * 0.72 * dim;
        c.fillStyle = '#d4f0ff';
        if (k < 0.5) {
          c.fillRect(sx - 1, sy, 3, 1);
          c.fillRect(sx, sy - 1, 1, 3);
        } else {
          c.fillRect(sx - 2, sy, 1, 1);
          c.fillRect(sx + 2, sy, 1, 1);
          c.fillRect(sx, sy - 1, 1, 1);
        }
      }
    }

    // 6. Soft translucent horizontal morning mist bands
    if (wx.mist > 0.05) {
      const drift = reduced ? 0 : clockMs * 0.008;
      const ma = 0.14 * wx.mist * dim;
      c.globalAlpha = 1;
      c.fillStyle = `rgba(218, 236, 244, ${ma.toFixed(3)})`;
      for (let i = 0; i < 4; i++) {
        const bw = 180 + (i % 2) * 90;
        const bx = ((i * 190 + drift * (0.6 + (i % 3) * 0.25)) % (w + bw)) - bw;
        const by = Math.round((0.18 + i * 0.21) * h);
        c.fillRect(Math.round(bx), by, bw, 12);
        c.fillRect(Math.round(bx + 20), by - 4, bw - 40, 6);
      }
    }

    c.globalAlpha = 1;
  }

  return { update, drawUnder, drawOver };
}
