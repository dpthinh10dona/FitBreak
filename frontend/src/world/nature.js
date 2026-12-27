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
  // Riverside reeds along creek banks (skipping bridge planks y=162..192)
  { x: 522, y: 34, h: 9, flower: null, phase: 0.4, reed: true },
  { x: 576, y: 88, h: 8, flower: null, phase: 1.5, reed: true },
  { x: 572, y: 152, h: 9, flower: null, phase: 2.6, reed: true },
  { x: 566, y: 232, h: 10, flower: null, phase: 3.2, reed: true },
  { x: 588, y: 278, h: 9, flower: null, phase: 4.1, reed: true },
  { x: 518, y: 334, h: 10, flower: null, phase: 5.0, reed: true },
];

// Exact mapped creek bounds in village.webp (bridge planks y=162..192 intentionally skipped).
const VILLAGE_CREEK_SEGMENTS = [
  { key: 'upper', x0: 524, x1: 582, y0: 4, y1: 50, kind: 'flow' },
  { key: 'ufall', x0: 600, x1: 616, y0: 50, y1: 62, kind: 'fall' },
  { key: 'mid', x0: 572, x1: 618, y0: 62, y1: 122, kind: 'flow' },
  { key: 'mfall', x0: 590, x1: 628, y0: 122, y1: 146, kind: 'fall' },
  { key: 'pre', x0: 578, x1: 614, y0: 146, y1: 162, kind: 'pool' },
  { key: 'post', x0: 586, x1: 618, y0: 192, y1: 218, kind: 'fall' },
  { key: 'lily', x0: 568, x1: 632, y0: 218, y1: 252, kind: 'lily' },
  { key: 'rapids', x0: 594, x1: 636, y0: 252, y1: 312, kind: 'rapids' },
  { key: 'lagoon', x0: 520, x1: 616, y0: 312, y1: 358, kind: 'lagoon' },
];

const VILLAGE_LILY_PADS = [
  { x: 582, y: 229, phase: 0.2, flower: true },
  { x: 614, y: 237, phase: 1.9, flower: false },
  { x: 596, y: 245, phase: 3.4, flower: true },
  { x: 548, y: 336, phase: 2.1, flower: false },
  { x: 590, y: 344, phase: 4.5, flower: true },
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

  const MAX_PETALS = 40;
  const MAX_LEAVES = 28;
  const MAX_SMOKE = 16;
  const MAX_BUTTERFLIES = 3;
  const MAX_RAIN = 90;
  const MAX_SPLASHES = 28;
  const MAX_RIPPLES = 24;
  const MAX_STREAM_PETALS = 14;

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

  let smokeTimer = 0;
  let rippleTimer = 0;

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
    for (let i = 0; i < MAX_STREAM_PETALS; i++) {
      const sp = streamPetals[i];
      sp.active = room === 'village' || room === 'market';
      sp.t = rand();
      sp.lane = rand();
      sp.colorIdx = i % PETAL_COLORS.length;
    }

    // Seed gentle butterflies for sunlit village & market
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

    // Pre-populate a few petals & leaves so arrival feels immediately alive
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
        const pick = Math.floor(rand() * 5);
        if (pick === 0) {
          rp.x = 532 + rand() * 42;
          rp.y = 10 + rand() * 34;
        } else if (pick === 1) {
          rp.x = 578 + rand() * 32;
          rp.y = 70 + rand() * 46;
        } else if (pick === 2) {
          rp.x = 576 + rand() * 46;
          rp.y = 224 + rand() * 24;
        } else if (pick === 3) {
          rp.x = 598 + rand() * 30;
          rp.y = 258 + rand() * 48;
        } else {
          rp.x = 530 + rand() * 76;
          rp.y = 318 + rand() * 34;
        }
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

    const outdoor = room === 'village' || room === 'market' || room === 'garden' || room === 'field';
    if (!outdoor || reduced || dt <= 0) return;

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
          sp.t += dt * 0.085 * wx.flowSpeed * (0.75 + (i % 3) * 0.2);
          if (sp.t > 1) {
            sp.t -= 1;
            sp.lane = rand();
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
      const interval = Math.max(0.09, 0.22 - wx.rain * 0.12);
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

  function drawVillageStream(c, clockMs, wx, reduced) {
    const t = reduced ? 0 : flowPhase;
    const rainAmt = wx.rain;
    const mistAmt = wx.mist;

    // Slight churning slate-teal water tint in rain
    if (rainAmt > 0.05) {
      c.fillStyle = `rgba(18, 52, 74, ${(0.22 * rainAmt).toFixed(3)})`;
      for (let i = 0; i < VILLAGE_CREEK_SEGMENTS.length; i++) {
        const s = VILLAGE_CREEK_SEGMENTS[i];
        c.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
      }
    }

    // Animated water streaks & waterfall cascades per exact segment (skipping bridge y=162..192)
    for (let i = 0; i < VILLAGE_CREEK_SEGMENTS.length; i++) {
      const s = VILLAGE_CREEK_SEGMENTS[i];
      const sw = s.x1 - s.x0;
      const sh = s.y1 - s.y0;

      if (s.kind === 'fall') {
        const cols = s.key === 'mfall' ? 8 : s.key === 'post' ? 7 : 4;
        const speed = s.key === 'mfall' ? 42 : 36;
        for (let k = 0; k < cols; k++) {
          const fx = Math.round(s.x0 + 2 + ((k + 0.5) / cols) * (sw - 4));
          const len = 5 + (k % 3) * 2;
          const fy = s.y0 + ((t * speed + k * 7.3) % Math.max(1, sh - 3));
          const drawLen = Math.min(len, s.y1 - fy);
          c.fillStyle = rainAmt > 0.3 ? 'rgba(220, 245, 255, 0.72)' : 'rgba(214, 255, 248, 0.58)';
          c.fillRect(fx, Math.round(fy), k % 2 ? 2 : 1, Math.max(1, Math.round(drawLen)));
        }
        // Churning splash froth at base of each cascade
        const frothY = s.y1 - 4;
        const frothCount = Math.round((s.key === 'mfall' ? 7 : 5) + rainAmt * 4);
        for (let k = 0; k < frothCount; k++) {
          const fx = Math.round(s.x0 + 1 + ((k * 7.1 + t * 8) % Math.max(4, sw - 5)));
          const bob = Math.round(Math.sin(t * 6 + k * 1.9) * 1.2);
          c.fillStyle = k % 2 ? 'rgba(232, 255, 252, 0.65)' : 'rgba(155, 235, 240, 0.48)';
          c.fillRect(fx, frothY + bob, 3 + (k % 3), 2);
        }
      } else {
        const streakCount =
          s.kind === 'rapids'
            ? Math.round(9 + rainAmt * 6)
            : s.kind === 'lagoon'
              ? Math.round(7 + rainAmt * 4)
              : s.kind === 'flow'
                ? Math.round(6 + rainAmt * 4)
                : 4;
        const speed = s.kind === 'rapids' ? 28 : s.kind === 'lagoon' ? 12 : 20;
        for (let k = 0; k < streakCount; k++) {
          const sx = s.x0 + 3 + ((k * 13.7 + (s.kind === 'lagoon' ? t * 4 : Math.sin(t * 1.8 + k) * 3)) % Math.max(4, sw - 10));
          const sy = s.y0 + ((t * speed + k * (sh / streakCount)) % Math.max(2, sh - 2));
          const len = s.kind === 'lagoon' ? 5 + (k % 4) : 3 + (k % 3);
          c.fillStyle = k % 3 === 0
            ? 'rgba(218, 255, 248, 0.45)'
            : rainAmt > 0.35
              ? 'rgba(145, 212, 232, 0.38)'
              : 'rgba(128, 230, 224, 0.34)';
          c.fillRect(Math.round(sx), Math.round(sy), Math.round(len), 1);
        }
      }
    }

    // Riffle foam around y = 268 in lower rapids
    const riffleCount = Math.round(5 + rainAmt * 3);
    for (let k = 0; k < riffleCount; k++) {
      const rx = 597 + ((k * 7 + Math.round(Math.sin(t * 3 + k) * 2)) % 34);
      const ry = 267 + (k % 2) * 2;
      c.fillStyle = k % 2 ? 'rgba(232, 255, 252, 0.62)' : 'rgba(180, 242, 244, 0.45)';
      c.fillRect(rx, ry, 4, 2);
    }

    // Bobbing pixel lily pads
    for (let i = 0; i < VILLAGE_LILY_PADS.length; i++) {
      const pad = VILLAGE_LILY_PADS[i];
      const by = pad.y + (reduced ? 0 : Math.round(Math.sin(clockMs * 0.0022 + pad.phase) * 0.9));
      c.fillStyle = '#144a3a';
      c.fillRect(pad.x - 4, by - 2, 9, 5);
      c.fillStyle = '#3b8c4c';
      c.fillRect(pad.x - 3, by - 2, 7, 4);
      c.fillStyle = '#78c456';
      c.fillRect(pad.x - 2, by - 2, 4, 2);
      if (pad.flower) {
        c.fillStyle = '#ff9ec4';
        c.fillRect(pad.x - 1, by - 3, 3, 2);
        c.fillStyle = '#ffe87c';
        c.fillRect(pad.x, by - 2, 1, 1);
      }
    }

    // Floating cherry petals drifting downstream (avoiding bridge y=162..192)
    for (let i = 0; i < MAX_STREAM_PETALS; i++) {
      const sp = streamPetals[i];
      if (!sp.active) continue;
      let py = 6 + sp.t * 348;
      if (py >= 161 && py <= 193) continue; // cleanly underneath bridge
      let px;
      if (py < 50) px = 532 + sp.lane * 40;
      else if (py < 122) px = 578 + sp.lane * 30;
      else if (py < 162) px = 584 + sp.lane * 22;
      else if (py < 218) px = 592 + sp.lane * 20;
      else if (py < 252) px = 576 + sp.lane * 44;
      else if (py < 312) px = 600 + sp.lane * 26;
      else px = 532 + sp.lane * 70;
      c.fillStyle = PETAL_COLORS[sp.colorIdx];
      c.fillRect(Math.round(px), Math.round(py), 2, 1);
    }

    // Soft translucent creek mist bands when misty
    if (mistAmt > 0.05) {
      const ma = 0.2 * mistAmt;
      c.fillStyle = `rgba(210, 232, 240, ${ma.toFixed(3)})`;
      for (let i = 0; i < 4; i++) {
        const my = 76 + i * 74 + Math.round(Math.sin(t * 0.7 + i) * 4);
        if (my > 160 && my < 194) continue;
        const mx = 562 + Math.round(Math.sin(t * 0.5 + i * 2.1) * 8);
        c.fillRect(mx, my, 64, 5);
        c.fillRect(mx + 6, my + 2, 52, 4);
      }
    }

    // Raindrop ripples expanding on creek water
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripples[i];
      if (!rp.active) continue;
      const k = rp.age / rp.life;
      const rw = Math.round(2 + k * 7);
      const rh = Math.round(1 + k * 3);
      const alpha = (1 - k) * 0.6;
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

    if (rainAmt > 0.05) {
      c.fillStyle = `rgba(18, 52, 74, ${(0.24 * rainAmt).toFixed(3)})`;
      c.fillRect(0, 2, 480, 36);
      c.fillRect(0, 258, 480, 40);
    }

    // Horizontal current streaks on top band (y: 2..38) and bottom river (y: 258..298)
    const speed = 26 * (reduced ? 0 : 1);
    const topCount = Math.round(12 + rainAmt * 6);
    for (let i = 0; i < topCount; i++) {
      const rx = (i * 41 + t * speed * (0.7 + (i % 3) * 0.18)) % 496 - 16;
      const ry = 5 + (i * 9) % 30;
      const rw = 8 + (i % 4) * 3;
      c.fillStyle = i % 3 === 0 ? 'rgba(218, 255, 248, 0.36)' : 'rgba(130, 224, 226, 0.28)';
      c.fillRect(Math.round(rx), ry, rw, 1);
    }
    const botCount = Math.round(18 + rainAmt * 9);
    for (let i = 0; i < botCount; i++) {
      const rx = (i * 29 + t * speed * (0.85 + (i % 3) * 0.2)) % 500 - 20;
      const ry = 262 + (i * 7) % 34;
      const rw = 10 + (i % 5) * 3;
      c.fillStyle = i % 3 === 0 ? 'rgba(218, 255, 248, 0.42)' : 'rgba(130, 224, 226, 0.3)';
      c.fillRect(Math.round(rx), ry, rw, i % 4 === 0 ? 2 : 1);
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
      const py = top ? 8 + sp.lane * 26 : 264 + sp.lane * 30;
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
        // Reed cattail tip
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
      // 1. Cached tree canopy sway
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
      // 2. Weather-reactive flowing village stream & waterfalls
      drawVillageStream(c, clockMs, wx, reduced);
      // 3. Swaying grass tufts, wildflowers & riverside reeds
      drawVillageSprigs(c, clockMs, wx, reduced);
    } else if (room === 'market') {
      drawMarketRiver(c, wx, reduced);
    }
  }

  function drawOver(c, w, h, room, region, clockMs, weather, night, reduced, inCombat) {
    const outdoor = room === 'village' || room === 'market' || room === 'garden' || room === 'field';
    if (!outdoor) return;

    const wx = weather || DEFAULT_WEATHER;
    const dim = inCombat ? 0.5 : 1;
    const animClock = reduced ? 0 : clockMs;
    c.imageSmoothingEnabled = false;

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
