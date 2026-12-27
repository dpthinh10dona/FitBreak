// Cached offscreen procedural 16-bit pixel art for Guild Raid Dungeon,
// Ancient Root Sanctum, Guild Hall extras, and Lantern Village entrances.
// 480x300 logical coords, integer alignment, imageSmoothingEnabled = false,
// zero per-frame gradients or allocations.

const W = 480;
const H = 300;
const INK = '#120d16';

const REGION_THEMES = [
  // 0: Sylvan / Root
  { banner: '#1f5e47', bannerHi: '#42a376', rune: '#5cf0b2', runeDim: '#1e5c4a', trim: '#c9a14a' },
  // 1: Tide / Mist
  { banner: '#1d4d6e', bannerHi: '#3d8cb8', rune: '#7be3ff', runeDim: '#1b4963', trim: '#d2b46a' },
  // 2: Dune / Sun
  { banner: '#7a491e', bannerHi: '#c48332', rune: '#ffda78', runeDim: '#5c3c18', trim: '#f0cc75' },
  // 3: Frost / Ridge
  { banner: '#2d4b73', bannerHi: '#5e8cc4', rune: '#b4e6ff', runeDim: '#243c5e', trim: '#c7d8e8' },
  // 4: Ember / Ash
  { banner: '#6e231c', bannerHi: '#bf462a', rune: '#ff8a47', runeDim: '#591e17', trim: '#e0a94c' },
  // 5: Umbra / Astral
  { banner: '#3b2459', bannerHi: '#7448ad', rune: '#d4a2ff', runeDim: '#2d1c45', trim: '#d8b468' },
];

const dungeonCache = new Map();
let sanctumCache = null;

function makeRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function px(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawOctagon(c, cx, cy, r, flat, color) {
  c.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const inset = Math.max(0, Math.abs(dy) - flat);
    const half = r - inset;
    c.fillRect(Math.floor(cx - half), Math.floor(cy + dy), half * 2 + 1, 1);
  }
}

function drawOctagonRing(c, cx, cy, r, flat, thick, color) {
  c.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const inset = Math.max(0, Math.abs(dy) - flat);
    const half = r - inset;
    if (Math.abs(dy) >= r - thick + 1) {
      c.fillRect(Math.floor(cx - half), Math.floor(cy + dy), half * 2 + 1, 1);
    } else {
      c.fillRect(Math.floor(cx - half), Math.floor(cy + dy), thick, 1);
      c.fillRect(Math.floor(cx + half - thick + 1), Math.floor(cy + dy), thick, 1);
    }
  }
}

function drawSteppedDisc(c, cx, cy, rx, ry, color) {
  c.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = dy / ry;
    const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
    if (hw > 0) c.fillRect(Math.floor(cx - hw), Math.floor(cy + dy), hw * 2, 1);
  }
}

function drawSconceBase(c, x, y) {
  // Wall iron bracket + cup (flame drawn statically on base or animated in overlays)
  px(c, x - 3, y - 2, 6, 12, INK);
  px(c, x - 2, y - 1, 4, 10, '#3a343d');
  px(c, x - 1, y, 2, 7, '#69606d');
  px(c, x - 5, y - 4, 10, 4, INK);
  px(c, x - 4, y - 3, 8, 2, '#5c525e');
  px(c, x - 3, y - 3, 6, 1, '#928794');
}

function drawPixelFlame(c, x, y, phase, bright = true) {
  // Stepped 16-bit flame (zero gradients)
  const sway = phase % 4 === 1 ? -1 : phase % 4 === 3 ? 1 : 0;
  const tall = phase % 2 === 0 ? 1 : 0;
  // Outer ember halo (dithered pixel glow)
  c.globalAlpha = bright ? 0.16 : 0.09;
  drawSteppedDisc(c, x + sway * 0.5, y - 4, 11, 9, '#ff8833');
  c.globalAlpha = bright ? 0.24 : 0.14;
  drawSteppedDisc(c, x + sway * 0.5, y - 4, 6, 5, '#ffc454');
  c.globalAlpha = 1;
  // Crisp stepped flame body
  px(c, x - 3, y - 4, 6, 4, '#c93a1e');
  px(c, x - 2, y - 6 - tall, 4, 5 + tall, '#f06d24');
  px(c, x - 1 + sway, y - 8 - tall, 2, 3, '#ff9c38');
  px(c, x - 1, y - 5, 2, 4, '#ffda66');
  px(c, x, y - 4, 1, 2, '#fff8d4');
}

function drawBanner(c, x, y, theme) {
  // Hanging carved guild raid banner
  px(c, x - 15, y - 3, 30, 4, INK);
  px(c, x - 14, y - 2, 28, 2, theme.trim);
  px(c, x - 16, y - 3, 2, 4, '#ffe89e');
  px(c, x + 14, y - 3, 2, 4, '#ffe89e');
  px(c, x - 12, y + 1, 24, 34, INK);
  px(c, x - 11, y + 1, 22, 30, theme.banner);
  // Swallowtail notch
  px(c, x - 11, y + 31, 9, 4, theme.banner);
  px(c, x + 2, y + 31, 9, 4, theme.banner);
  px(c, x - 2, y + 31, 4, 3, '#1f1d28');
  // Inner trim & vertical fold
  px(c, x - 9, y + 3, 2, 28, theme.trim);
  px(c, x + 7, y + 3, 2, 28, theme.trim);
  px(c, x - 5, y + 3, 4, 26, theme.bannerHi);
  // Embroidered raid sigil diamond
  px(c, x - 4, y + 13, 8, 2, theme.rune);
  px(c, x - 2, y + 9, 4, 10, theme.rune);
  px(c, x - 1, y + 11, 2, 6, '#fff7d6');
}

function buildDungeonCanvas(bossRegion) {
  const theme = REGION_THEMES[bossRegion] || REGION_THEMES[0];
  const rand = makeRng(4109 + bossRegion * 131);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;

  // 1. Abyssal outer stone surround
  px(c, 0, 0, W, H, '#0f0c14');
  // Carved thick perimeter masonry blocks
  for (let row = 0; row < 20; row++) {
    const by = row * 15;
    const off = (row % 2) * 14;
    for (let bx = -14; bx < W + 14; bx += 28) {
      if (bx + off > 38 && bx + off < 414 && by > 102 && by < 268) continue;
      const shade = ['#1c1924', '#221f2b', '#191620'][Math.floor(rand() * 3)];
      px(c, bx + off, by, 27, 14, shade);
      px(c, bx + off, by, 26, 1, '#2f2b3b');
      px(c, bx + off, by + 13, 27, 1, '#0d0b12');
    }
  }

  // 2. North carved-stone dungeon wall (y = 14..106)
  px(c, 36, 14, 408, 94, INK);
  px(c, 38, 16, 404, 90, '#2a2633');
  const wallTones = ['#322d3d', '#3a3446', '#2e2938', '#363140'];
  for (let row = 0; row < 7; row++) {
    const wy = 18 + row * 12;
    const off = (row % 2) * 16;
    for (let x = 38 - off; x < 442; x += 32) {
      const sx = Math.max(38, x);
      const ex = Math.min(442, x + 31);
      if (ex <= sx) continue;
      const tone = wallTones[Math.floor(rand() * wallTones.length)];
      px(c, sx, wy, ex - sx, 11, tone);
      px(c, sx, wy, ex - sx, 1, '#4c4559');
      px(c, sx, wy + 10, ex - sx, 1, '#1d1a24');
      if (rand() < 0.22) {
        // Hanging moss tuft on stone seam
        px(c, sx + 2 + Math.floor(rand() * 14), wy, 5, 3, '#2d593f');
        px(c, sx + 3 + Math.floor(rand() * 12), wy, 3, 2, '#4a8556');
      }
    }
  }
  // Wall top cornice trim & base plinth
  px(c, 36, 12, 408, 7, '#1a1721');
  px(c, 38, 13, 404, 3, '#4f4659');
  px(c, 38, 102, 404, 5, '#1d1924');
  px(c, 38, 101, 404, 2, '#4d4454');

  // Heavy side wall ledges (left & right framing playable 40..440)
  for (const sx of [30, 442]) {
    px(c, sx, 14, 10, 260, INK);
    px(c, sx + 1, 16, 8, 256, '#2b2633');
    for (let y = 24; y < 268; y += 16) {
      px(c, sx + 2, y, 6, 12, '#3d3748');
      px(c, sx + 2, y, 5, 2, '#5a5266');
    }
  }

  // Carved stone wall pilasters flanking the arena
  for (const pxPos of [82, 182, 298, 398]) {
    px(c, pxPos - 8, 14, 16, 92, INK);
    px(c, pxPos - 7, 16, 14, 88, '#3b3545');
    px(c, pxPos - 5, 18, 4, 84, '#544b61');
    px(c, pxPos + 3, 18, 3, 84, '#24202b');
    px(c, pxPos - 9, 14, 18, 6, '#574f63');
    px(c, pxPos - 9, 98, 18, 8, '#4a4354');
  }

  // 3. Flagstone floor (x = 40..440, y = 106..270)
  px(c, 40, 106, 400, 164, '#201c26'); // dark mortar bed
  const floorTones = ['#393342', '#3e3848', '#342e3c', '#423c4c'];
  for (let row = 0; row < 11; row++) {
    const fy = 107 + row * 15;
    const off = (row % 2) * 18;
    for (let x = 40 - off; x < 440; x += 36) {
      const span = 30 + Math.floor(rand() * 7);
      const sx = Math.max(40, x);
      const ex = Math.min(439, x + span - 1);
      const sw = ex - sx;
      if (sw < 3) continue;
      let tone = floorTones[Math.floor(rand() * floorTones.length)];
      // Slight shadow band under north wall
      if (row === 0) tone = '#2b2633';
      px(c, sx, fy, sw, 14, tone);
      px(c, sx, fy, sw, 1, row === 0 ? '#3a3442' : '#524b5e');
      px(c, sx, fy + 13, sw, 1, '#1c1821');
      // Occasional crack or chip
      if (rand() < 0.25) {
        const cx = sx + 4 + Math.floor(rand() * Math.max(1, sw - 8));
        px(c, cx, fy + 4, 4, 1, '#1d1924');
        px(c, cx + 3, fy + 5, 3, 1, '#1d1924');
      }
      // Subtle damp moss along edges & outer corners
      if ((row <= 1 || sx < 105 || ex > 380) && rand() < 0.34) {
        px(c, sx + 2, fy + 2, 5 + Math.floor(rand() * 5), 3, '#294d39');
        px(c, sx + 3, fy + 2, 3, 2, '#427850');
      }
    }
  }
  // North wall contact shadow on floor
  c.globalAlpha = 0.28;
  px(c, 40, 106, 400, 8, '#08050c');
  c.globalAlpha = 0.14;
  px(c, 40, 114, 400, 7, '#08050c');
  c.globalAlpha = 1;

  // 4. Subterranean ember cracks across dungeon floor
  const cracks = [
    [[182, 168], [164, 180], [150, 198], [138, 212]],
    [[296, 164], [318, 178], [336, 196], [352, 224]],
    [[228, 194], [220, 214], [204, 232]],
    [[262, 196], [274, 218], [292, 240]],
    // Subtle ember crack near hidden spot (408, 244)
    [[384, 236], [398, 242], [412, 246]],
  ];
  for (const pts of cracks) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= steps; s++) {
        const cx = Math.round(x0 + ((x1 - x0) * s) / Math.max(1, steps));
        const cy = Math.round(y0 + ((y1 - y0) * s) / Math.max(1, steps));
        px(c, cx - 1, cy - 1, 3, 3, '#17121b');
        px(c, cx, cy, 2, 1, s % 3 === 0 ? '#ff9442' : '#9c321d');
        if (s % 6 === 0) px(c, cx, cy, 1, 1, '#ffe082');
      }
    }
  }

  // 5. Region-tinted banners flanking north iron gate
  drawBanner(c, 142, 30, theme);
  drawBanner(c, 338, 30, theme);

  // 6. Top iron gate archway (sealed raid portal at 240, 62)
  px(c, 200, 24, 80, 84, INK);
  px(c, 204, 28, 72, 78, '#463f52');
  px(c, 206, 30, 68, 3, '#6e647d');
  // Recessed dark gate opening
  px(c, 212, 38, 56, 68, '#100c15');
  px(c, 216, 34, 48, 8, '#100c15');
  px(c, 222, 30, 36, 6, '#100c15');
  // Faint inner glow tinted to bossRegion
  c.globalAlpha = 0.22;
  px(c, 216, 40, 48, 66, theme.runeDim);
  c.globalAlpha = 0.14;
  px(c, 224, 46, 32, 56, theme.rune);
  c.globalAlpha = 1;
  // Iron portcullis bars & spikes
  for (let gx = 216; gx <= 264; gx += 8) {
    px(c, gx, 36, 3, 70, '#2a2a33');
    px(c, gx, 36, 1, 70, '#5a5c6b');
    px(c, gx, 100, 3, 6, '#808496');
  }
  for (const gy of [48, 64, 80, 94]) {
    px(c, 212, gy, 56, 3, '#25252e');
    px(c, 212, gy, 56, 1, '#585a6a');
  }
  // Glowing keystone crest above top gate
  px(c, 232, 20, 16, 12, INK);
  px(c, 234, 22, 12, 8, '#5a5266');
  px(c, 238, 23, 4, 6, theme.rune);
  px(c, 239, 24, 2, 3, '#fff9d9');

  // 7. Central Raid Boss Dais & Rune Circle at (240, 134)
  const dx = 240;
  const dy = 138;
  // Grounded shadow beneath raised dais
  drawOctagon(c, dx, dy + 4, 58, 24, '#110d17');
  drawOctagon(c, dx, dy + 2, 56, 23, '#26212e');
  // Stepped carved stone platform
  drawOctagon(c, dx, dy, 54, 22, '#4a4354');
  drawOctagon(c, dx, dy - 1, 50, 20, '#363040');
  drawOctagonRing(c, dx, dy - 1, 48, 19, 2, theme.runeDim);
  // Glowing concentric rune circle
  drawOctagonRing(c, dx, dy - 1, 42, 17, 2, theme.rune);
  drawOctagonRing(c, dx, dy - 1, 34, 14, 1, theme.trim);
  drawOctagon(c, dx, dy - 1, 28, 11, '#2d2836');
  // Cardinal & diagonal rune ticks
  px(c, dx - 1, dy - 42, 2, 12, theme.rune);
  px(c, dx - 1, dy + 28, 2, 12, theme.rune);
  px(c, dx - 42, dy - 2, 12, 2, theme.rune);
  px(c, dx + 30, dy - 2, 12, 2, theme.rune);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      px(c, dx + sx * 22 - 1, dy + sy * 18 - 1, 3, 3, theme.rune);
      px(c, dx + sx * 22, dy + sy * 18, 1, 1, '#fff6d4');
    }
  }
  // Inner boss sigil diamond
  px(c, dx - 6, dy - 2, 12, 3, theme.runeDim);
  px(c, dx - 2, dy - 6, 4, 11, theme.runeDim);
  px(c, dx - 1, dy - 3, 2, 5, theme.rune);

  // 8. Root Cavern Alcove at (92, 164)
  px(c, 42, 122, 62, 66, INK);
  px(c, 44, 124, 58, 62, '#101c1a'); // dark deep tunnel
  px(c, 48, 130, 50, 50, '#0a1413');
  // Soft emerald root aura inside cave mouth
  c.globalAlpha = 0.22;
  drawSteppedDisc(c, 74, 158, 22, 18, '#38c996');
  c.globalAlpha = 1;
  // Carved mossy stone arch framing alcove
  px(c, 40, 118, 66, 9, '#3e3845');
  px(c, 40, 118, 66, 2, '#625a6b');
  px(c, 96, 127, 10, 61, '#3e3845');
  px(c, 97, 127, 3, 59, '#5e5666');
  // Gnarled roots wrapping the alcove entrance
  const rootSegs = [
    [46, 120, 6, 42],
    [52, 124, 5, 22],
    [82, 120, 6, 36],
    [88, 146, 6, 32],
    [54, 178, 36, 5],
  ];
  for (const [rx, ry, rw, rh] of rootSegs) {
    px(c, rx, ry, rw, rh, '#2e1d18');
    px(c, rx + 1, ry, Math.max(1, rw - 3), Math.max(1, rh - 1), '#54352a');
    px(c, rx + 1, ry, 1, Math.max(1, rh - 2), '#7d523d');
  }
  // Bioluminescent moss & tiny cyan mushrooms at alcove lip
  px(c, 60, 172, 10, 5, '#2b6e52');
  px(c, 62, 172, 6, 2, '#5ce6aa');
  px(c, 74, 176, 4, 3, '#6ef5d8');
  px(c, 75, 179, 2, 3, '#c8e8df');
  px(c, 82, 174, 3, 2, '#ff9ec4');
  px(c, 83, 176, 1, 3, '#f2e4e8');

  // 9. Ancient Keeper Pillar at (388, 164)
  px(c, 370, 170, 36, 14, '#110d17'); // shadow
  px(c, 372, 162, 32, 14, INK);
  px(c, 374, 164, 28, 10, '#4d4654');
  px(c, 374, 164, 28, 2, '#736a7d');
  // Tall carved monolith shaft
  px(c, 376, 108, 24, 58, INK);
  px(c, 378, 110, 20, 54, '#544e5e');
  px(c, 379, 110, 6, 52, '#766e82');
  px(c, 393, 110, 4, 52, '#36313d');
  // Brass bands & glowing ancient keeper runes
  px(c, 376, 122, 24, 3, '#c99c47');
  px(c, 376, 122, 24, 1, '#ffea9e');
  px(c, 376, 150, 24, 3, '#c99c47');
  px(c, 376, 150, 24, 1, '#ffea9e');
  for (const ry of [129, 136, 143]) {
    px(c, 385, ry, 6, 2, '#ffcf6e');
    px(c, 387, ry - 1, 2, 4, '#fff2b0');
  }
  // Broken stepped crown & moss
  px(c, 374, 104, 28, 7, INK);
  px(c, 376, 105, 24, 5, '#686073');
  px(c, 376, 105, 16, 2, '#91879e');
  px(c, 377, 159, 9, 4, '#326342');
  px(c, 379, 159, 5, 2, '#5ba665');

  // 10. Workout Shrine at (108, 226)
  px(c, 82, 214, 52, 26, '#14101a');
  px(c, 84, 212, 48, 24, '#3c3645');
  px(c, 86, 214, 44, 20, '#4a4354');
  // Oak-and-brass shrine altar block
  px(c, 92, 198, 32, 24, INK);
  px(c, 94, 200, 28, 20, '#593524');
  px(c, 94, 200, 28, 4, '#8a5634');
  px(c, 94, 200, 28, 1, '#c99a45');
  px(c, 94, 218, 28, 2, '#c99c45');
  // Crossed iron training emblem on front panel
  px(c, 103, 208, 10, 2, '#c99c45');
  px(c, 107, 205, 2, 8, '#ffda78');
  px(c, 102, 207, 2, 4, '#8fa0b3');
  px(c, 112, 207, 2, 4, '#8fa0b3');
  // Glowing warm ember brazier bowl atop shrine
  px(c, 100, 192, 16, 8, INK);
  px(c, 102, 194, 12, 4, '#46414d');
  px(c, 103, 193, 10, 2, '#d9532f');
  drawPixelFlame(c, 108, 193, 0, true);

  // 11. Hidden relic ember hollow clue at (408, 244) — subtle cracked vent
  px(c, 401, 240, 14, 8, '#17111a');
  px(c, 403, 242, 10, 4, '#24171c');
  px(c, 405, 243, 6, 2, '#7d281a');
  px(c, 407, 243, 2, 1, '#ff8f45');

  // 12. Wall torch sconces (aligned to lighting.js ROOM_LIGHTS.dungeon)
  const torches = [
    [98, 56],
    [186, 56],
    [294, 56],
    [382, 56],
    [54, 196],
    [426, 196],
  ];
  for (let i = 0; i < torches.length; i++) {
    const [tx, ty] = torches[i];
    drawSconceBase(c, tx, ty);
    drawPixelFlame(c, tx, ty - 4, i, false);
  }

  // 13. Bottom center iron gate & stone exit stairs (240, 274)
  px(c, 200, 258, 80, 42, INK);
  px(c, 204, 260, 72, 40, '#443e4f');
  // Open stairwell threshold ascending to Lantern Village
  for (let i = 0; i < 4; i++) {
    const sy = 262 + i * 8;
    px(c, 212, sy, 56, 7, ['#4e4859', '#635c69', '#82776f', '#a6967c'][i]);
    px(c, 212, sy, 56, 2, ['#716880', '#8f848c', '#b5a289', '#dbc69e'][i]);
  }
  // Stone archway posts flanking bottom exit
  px(c, 202, 256, 10, 42, '#3a3444');
  px(c, 203, 256, 3, 40, '#625a70');
  px(c, 268, 256, 10, 42, '#3a3444');
  px(c, 269, 256, 3, 40, '#625a70');
  // Warm golden daylight / village-path hint spilling onto exit stairs (y = 286..300)
  c.globalAlpha = 0.22;
  px(c, 214, 286, 52, 6, '#ffd67a');
  c.globalAlpha = 0.34;
  px(c, 212, 292, 56, 8, '#ffe7a3');
  c.globalAlpha = 0.16;
  px(c, 216, 295, 48, 5, '#fff6d4');
  c.globalAlpha = 1;
  // Subtle brass arrow marker chevron on bottom step
  px(c, 236, 286, 8, 2, '#c99c45');
  px(c, 238, 288, 4, 2, '#ffda78');

  return canvas;
}

function buildSanctumCanvas() {
  const rand = makeRng(8821);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;

  // 1. Deep subterranean mossy cavern background
  px(c, 0, 0, W, H, '#0c151a');
  for (let row = 0; row < 20; row++) {
    const by = row * 15;
    const off = (row % 2) * 16;
    for (let bx = -16; bx < W + 16; bx += 32) {
      if (bx + off > 40 && bx + off < 410 && by > 100 && by < 268) continue;
      px(c, bx + off, by, 31, 14, ['#122026', '#16272e', '#101c21'][Math.floor(rand() * 3)]);
      px(c, bx + off, by, 30, 1, '#203840');
    }
  }

  // 2. North cavern rock wall & bioluminescent moss (y = 12..106)
  px(c, 36, 12, 408, 96, INK);
  px(c, 38, 14, 404, 92, '#1a2b30');
  for (let row = 0; row < 7; row++) {
    const wy = 16 + row * 12;
    const off = (row % 2) * 18;
    for (let x = 38 - off; x < 442; x += 36) {
      const sx = Math.max(38, x);
      const ex = Math.min(442, x + 35);
      if (ex <= sx) continue;
      const tone = ['#22383e', '#284047', '#1e3238', '#2a4242'][Math.floor(rand() * 4)];
      px(c, sx, wy, ex - sx, 11, tone);
      px(c, sx, wy, ex - sx, 1, '#3b5c63');
      if (rand() < 0.36) {
        const mx = sx + 2 + Math.floor(rand() * Math.max(1, ex - sx - 10));
        px(c, mx, wy, 7, 4, '#246657');
        px(c, mx + 1, wy, 5, 2, '#5ce6c8');
      }
    }
  }

  // 3. Damp mossy stone sanctum floor (x = 40..440, y = 104..270)
  px(c, 40, 104, 400, 166, '#1a2e2c');
  for (let i = 0; i < 420; i++) {
    const gx = 42 + Math.floor(rand() * 394);
    const gy = 106 + Math.floor(rand() * 160);
    px(c, gx, gy, 3 + Math.floor(rand() * 6), 2 + Math.floor(rand() * 3), ['#213b36', '#28473f', '#1c3330', '#315948'][i % 4]);
  }
  // Curved mossy stepping stones leading from exit stairs around the spring
  const stones = [
    [240, 250, 14, 7],
    [240, 232, 16, 8],
    [240, 212, 15, 7],
    [206, 200, 13, 6],
    [172, 192, 13, 6],
    [138, 186, 15, 7],
    [274, 200, 13, 6],
    [308, 192, 13, 6],
    [344, 186, 15, 7],
    [372, 156, 11, 6],
    [388, 138, 12, 6],
  ];
  for (const [sx, sy, rx, ry] of stones) {
    drawSteppedDisc(c, sx, sy + 1, rx + 1, ry + 1, '#142422');
    drawSteppedDisc(c, sx, sy, rx, ry, '#455956');
    drawSteppedDisc(c, sx - 1, sy - 1, Math.max(2, rx - 3), Math.max(1, ry - 2), '#66807c');
  }

  // 4. Glowing turquoise Ancient Root Spring at (240, 148)
  const wx = 240;
  const wy = 148;
  // Natural rocky basin rim
  drawSteppedDisc(c, wx, wy + 2, 64, 38, '#132424');
  drawSteppedDisc(c, wx, wy, 61, 35, '#3b5254');
  drawSteppedDisc(c, wx, wy - 1, 58, 32, '#5c7878');
  // Layered luminous turquoise spring water (zero gradients)
  drawSteppedDisc(c, wx, wy, 53, 28, '#0f5c6e');
  drawSteppedDisc(c, wx, wy, 44, 22, '#1a8fa1');
  drawSteppedDisc(c, wx, wy - 1, 32, 16, '#39c8cf');
  drawSteppedDisc(c, wx, wy - 1, 20, 10, '#8ef5ec');
  drawSteppedDisc(c, wx, wy - 2, 10, 5, '#d9fffb');
  // Subtle shoreline aqua foam rings
  c.globalAlpha = 0.45;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const fx = Math.round(wx + Math.cos(a) * 48);
    const fy = Math.round(wy + Math.sin(a) * 24);
    px(c, fx - 2, fy, 5, 1, '#c8fff8');
  }
  c.globalAlpha = 1;
  // Tiny floating cherry petals on spring surface
  for (const [ptx, pty] of [
    [214, 140],
    [262, 144],
    [228, 159],
    [256, 156],
    [244, 134],
  ]) {
    px(c, ptx, pty, 3, 2, '#ff9ec4');
    px(c, ptx, pty, 2, 1, '#ffe4f0');
  }

  // 5. Massive arching ancient cherry roots framing the ceiling & dipping near spring
  const drawRootArch = (points, thickness) => {
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= steps; s++) {
        const rx = Math.round(x0 + ((x1 - x0) * s) / Math.max(1, steps));
        const ry = Math.round(y0 + ((y1 - y0) * s) / Math.max(1, steps));
        const t = Math.max(2, Math.round(thickness - (i / points.length) * (thickness * 0.45)));
        px(c, rx - 1, ry - 1, t + 2, t + 2, '#1a1114');
        px(c, rx, ry, t, t, '#4a2c24');
        px(c, rx, ry, Math.max(1, t - 2), Math.max(1, t - 2), '#6e4234');
        px(c, rx, ry, Math.max(1, Math.floor(t / 2)), 1, '#99624b');
      }
    }
  };
  drawRootArch([[44, 24], [86, 48], [134, 62], [176, 98], [192, 126]], 11);
  drawRootArch([[430, 26], [386, 50], [340, 62], [304, 96], [286, 128]], 11);
  drawRootArch([[184, 14], [212, 46], [228, 86], [234, 118]], 8);
  drawRootArch([[296, 14], [268, 46], [254, 86], [248, 118]], 8);
  drawRootArch([[36, 90], [64, 134], [62, 198], [88, 244]], 9);
  drawRootArch([[444, 92], [418, 146], [420, 206], [392, 246]], 9);

  // Hanging bioluminescent root vines & glowing cyan blossoms
  for (const [vx, vy, len] of [
    [102, 56, 26],
    [152, 72, 22],
    [206, 52, 18],
    [276, 54, 20],
    [328, 70, 24],
    [378, 56, 26],
  ]) {
    for (let k = 0; k < len; k += 4) {
      px(c, vx + ((k / 4) % 2), vy + k, 2, 4, '#246657');
      if (k % 8 === 0) px(c, vx - 1, vy + k + 2, 4, 2, '#5ce6c8');
    }
    px(c, vx - 1, vy + len, 3, 3, '#a8fff0');
  }

  // 6. Carved Stone Lore Tablets at (132, 166) and (348, 166)
  const drawTablet = (tx, ty, accent, isWave) => {
    // Shadow & plinth
    px(c, tx - 17, ty + 2, 34, 12, '#111f1d');
    px(c, tx - 15, ty - 2, 30, 12, INK);
    px(c, tx - 13, ty, 26, 8, '#3f5250');
    px(c, tx - 13, ty, 26, 2, '#698580');
    // Upright carved tablet slab
    px(c, tx - 12, ty - 34, 24, 34, INK);
    px(c, tx - 10, ty - 32, 20, 30, '#4f6361');
    px(c, tx - 9, ty - 31, 6, 28, '#6f8783');
    px(c, tx - 8, ty - 34, 16, 4, '#6f8783');
    // Inner glowing engraved sigil
    if (isWave) {
      px(c, tx - 5, ty - 24, 10, 2, accent);
      px(c, tx - 3, ty - 22, 6, 2, accent);
      px(c, tx - 5, ty - 18, 10, 2, accent);
      px(c, tx - 4, ty - 12, 8, 1, '#9ef7f2');
      px(c, tx - 3, ty - 8, 6, 1, '#9ef7f2');
    } else {
      px(c, tx - 1, ty - 26, 2, 14, accent);
      px(c, tx - 5, ty - 22, 10, 2, accent);
      px(c, tx - 4, ty - 16, 8, 2, accent);
      px(c, tx - 4, ty - 10, 8, 1, '#b8ffd6');
      px(c, tx - 2, ty - 7, 4, 1, '#b8ffd6');
    }
    // Resting moss & pink petal on plinth
    px(c, tx - 11, ty - 2, 5, 3, '#2f7052');
    px(c, tx + 6, ty - 1, 3, 2, '#ff9ec4');
  };
  drawTablet(132, 166, '#7df0b8', false); // tabletRoot
  drawTablet(348, 166, '#7be3ff', true);  // tabletRiver

  // 7. Recessed Pedestal / Hollow for hidden relic at (396, 120)
  px(c, 378, 96, 36, 32, INK);
  px(c, 380, 98, 32, 28, '#101f24'); // dark hollow alcove
  px(c, 384, 102, 24, 20, '#091418');
  c.globalAlpha = 0.25;
  drawSteppedDisc(c, 396, 114, 10, 8, '#66ffe0');
  c.globalAlpha = 1;
  // Low mossy stone pedestal
  px(c, 386, 114, 20, 12, INK);
  px(c, 388, 116, 16, 8, '#4e6664');
  px(c, 388, 116, 16, 2, '#86a6a1');
  px(c, 393, 115, 6, 1, '#a8fff0');

  // 8. Scattered fallen pink cherry petals on mossy floor
  for (let i = 0; i < 42; i++) {
    const pxPos = 54 + Math.floor(rand() * 372);
    const pyPos = 122 + Math.floor(rand() * 136);
    if (Math.hypot(pxPos - 240, (pyPos - 148) * 1.6) < 62) continue;
    px(c, pxPos, pyPos, i % 3 === 0 ? 3 : 2, i % 4 === 0 ? 2 : 1, ['#ff9ec4', '#ffc8de', '#fff0f7'][i % 3]);
  }

  // 9. Glowing bioluminescent moss pockets on walls & floor corners
  for (const [mx, my] of [
    [68, 224],
    [82, 242],
    [402, 228],
    [388, 248],
    [164, 118],
    [318, 118],
  ]) {
    px(c, mx - 5, my - 2, 10, 5, '#1d5c4c');
    px(c, mx - 3, my - 1, 6, 3, '#3ec9a7');
    px(c, mx - 1, my - 1, 2, 1, '#b8fff0');
  }

  // 10. Bottom center exit stone stairs (240, 266..298)
  px(c, 202, 260, 76, 40, INK);
  px(c, 206, 262, 68, 38, '#283d3b');
  for (let i = 0; i < 4; i++) {
    const sy = 264 + i * 8;
    px(c, 214, sy, 52, 7, ['#3a524f', '#4a6662', '#5f807a', '#7c9e96'][i]);
    px(c, 214, sy, 52, 2, ['#5c7d78', '#70968f', '#8eb5ad', '#b8dbd1'][i]);
  }
  // Soft moss daylight hint at bottom edge
  c.globalAlpha = 0.25;
  px(c, 218, 292, 44, 8, '#d4ffea');
  c.globalAlpha = 1;
  px(c, 236, 286, 8, 2, '#5ce6c8');
  px(c, 238, 288, 4, 2, '#c8fff5');

  return canvas;
}

export function drawDungeon(c, bossRegion = 0) {
  const key = Math.max(0, Math.min(5, Math.floor(Number(bossRegion) || 0)));
  let sprite = dungeonCache.get(key);
  if (!sprite) {
    sprite = buildDungeonCanvas(key);
    dungeonCache.set(key, sprite);
  }
  c.imageSmoothingEnabled = false;
  c.drawImage(sprite, 0, 0, W, H);
}

export function drawSanctum(c) {
  if (!sanctumCache) {
    sanctumCache = buildSanctumCanvas();
  }
  c.imageSmoothingEnabled = false;
  c.drawImage(sanctumCache, 0, 0, W, H);
}

export function drawGuildExtras(c, clockMs = 0, reduced = false) {
  c.imageSmoothingEnabled = false;
  const candleFlick = reduced ? 0 : Math.floor(clockMs / 160) % 3;

  // Candlelit wooden War Table with pinned parchment maps at (344, 216)
  const tx = 344;
  const ty = 216;
  // Grounded elliptical floor shadow
  c.globalAlpha = 0.35;
  px(c, tx - 30, ty + 8, 60, 8, '#0c080d');
  c.globalAlpha = 1;
  // Sturdy oak table legs
  px(c, tx - 26, ty + 2, 6, 12, INK);
  px(c, tx - 25, ty + 3, 4, 10, '#3e2315');
  px(c, tx + 20, ty + 2, 6, 12, INK);
  px(c, tx + 21, ty + 3, 4, 10, '#3e2315');
  px(c, tx - 22, ty + 7, 44, 3, '#331c11');
  // Oak tabletop frame & brass corner brackets
  px(c, tx - 30, ty - 14, 60, 20, INK);
  px(c, tx - 28, ty - 12, 56, 16, '#5c3620');
  px(c, tx - 27, ty - 11, 54, 12, '#78482c');
  px(c, tx - 27, ty - 11, 54, 2, '#9e623d');
  // Brass corner rivets
  for (const bx of [tx - 28, tx + 25]) {
    for (const by of [ty - 12, ty + 1]) {
      px(c, bx, by, 3, 3, '#c99c45');
      px(c, bx, by, 1, 1, '#fff0b3');
    }
  }
  // Pinned unrolled parchment campaign maps
  px(c, tx - 20, ty - 10, 28, 13, '#543520');
  px(c, tx - 19, ty - 9, 26, 11, '#e8cfa0');
  px(c, tx - 19, ty - 9, 26, 2, '#fff0cc');
  // Hand-drawn map lines & river ink
  px(c, tx - 15, ty - 5, 16, 1, '#8c5e3a');
  px(c, tx - 12, ty - 2, 10, 1, '#3b7b8f');
  px(c, tx - 4, ty - 6, 2, 5, '#3b7b8f');
  // Red & brass strategy pins / tokens
  px(c, tx - 17, ty - 8, 2, 2, '#d9412f');
  px(c, tx + 3, ty - 8, 2, 2, '#d9412f');
  px(c, tx - 10, ty - 4, 2, 2, '#c93a2b');
  px(c, tx - 1, ty - 3, 2, 2, '#3a6db8');
  // Second tilted scroll note on right
  px(c, tx + 10, ty - 8, 12, 9, '#d8bc89');
  px(c, tx + 11, ty - 7, 10, 1, '#fff0cc');
  px(c, tx + 12, ty - 4, 7, 1, '#7a5233');
  // Brass candlestick & warm flickering candle flame
  px(c, tx + 17, ty - 12, 5, 4, '#c99c45');
  px(c, tx + 18, ty - 16, 3, 5, '#fff4dc');
  const cy = ty - 18;
  c.globalAlpha = 0.18;
  drawSteppedDisc(c, tx + 19, cy + 1, 9, 7, '#ffcb5e');
  c.globalAlpha = 1;
  px(c, tx + 18, cy - (candleFlick === 1 ? 1 : 0), 3, 3, '#ff9c38');
  px(c, tx + 19, cy, 1, 2, '#fff9d6');
}

export function drawSanctumEntrance(c, clockMs = 0, reduced = false, discovered = false) {
  c.imageSmoothingEnabled = false;
  const x = 80;
  const y = 162;
  const pulse = reduced ? 0.5 : (Math.sin(clockMs * 0.0026) + 1) * 0.5;

  if (!discovered) {
    // Very subtle, mysterious root hollow nestled beneath the western cherry tree
    px(c, x - 7, y - 5, 14, 9, '#16211c');
    px(c, x - 5, y - 3, 10, 6, '#0b1414');
    // Small root lip framing top of hollow
    px(c, x - 8, y - 6, 16, 2, '#4a2e25');
    px(c, x - 6, y - 6, 12, 1, '#6e4536');
    // Faint mossy shimmer
    px(c, x - 7, y + 2, 4, 2, '#2d6e54');
    px(c, x + 4, y + 1, 4, 2, '#2d6e54');
    // Tiny intermittent glint (very subtle so players earn the discovery!)
    const glintA = reduced ? 0.35 : 0.18 + pulse * 0.52;
    c.globalAlpha = glintA;
    px(c, x - 1, y - 1, 2, 2, '#7ef5e2');
    if (pulse > 0.65 && !reduced) {
      px(c, x - 2, y, 1, 1, '#d9fffb');
      px(c, x + 1, y, 1, 1, '#d9fffb');
      px(c, x, y - 2, 1, 1, '#ffd4e6');
    }
    c.globalAlpha = 1;
    return;
  }

  // Discovered: softly illuminated stone-and-root archway opening into the Sanctum
  c.globalAlpha = reduced ? 0.18 : 0.16 + pulse * 0.1;
  drawSteppedDisc(c, x, y - 1, 16, 11, '#5ce6d0');
  c.globalAlpha = 1;
  // Carved mossy mini-arch
  px(c, x - 10, y - 8, 20, 14, INK);
  px(c, x - 9, y - 7, 18, 12, '#435957');
  px(c, x - 8, y - 8, 16, 3, '#698580');
  // Recessed glowing turquoise doorway
  px(c, x - 6, y - 4, 12, 10, '#0c2429');
  px(c, x - 5, y - 3, 10, 8, '#145a66');
  px(c, x - 4, y - 1, 8, 6, '#33b5bd');
  c.globalAlpha = reduced ? 0.65 : 0.5 + pulse * 0.4;
  px(c, x - 2, y + 1, 4, 4, '#a8fff2');
  c.globalAlpha = 1;
  // Wrapping cherry root & delicate fallen petals
  px(c, x - 10, y - 6, 3, 11, '#4f3026');
  px(c, x + 7, y - 6, 3, 11, '#4f3026');
  px(c, x - 9, y + 4, 18, 3, '#526b67');
  px(c, x - 7, y + 5, 2, 1, '#ff9ec4');
  px(c, x + 5, y + 5, 2, 1, '#ffc8de');
}

export function drawDungeonEntrance(c, clockMs = 0, reduced = false) {
  c.imageSmoothingEnabled = false;
  const cx = 238;
  const flickerA = reduced ? 0 : Math.floor(clockMs / 130) % 4;
  const flickerB = reduced ? 1 : Math.floor((clockMs + 290) / 145) % 4;
  const emberPulse = reduced ? 0.16 : 0.14 + Math.sin(clockMs * 0.004) * 0.06;

  // 1. Paved flagstone approach path from y = 132..152 blending onto the plaza
  c.globalAlpha = 0.28;
  px(c, 222, 132, 32, 20, '#121018');
  c.globalAlpha = 1;
  // Flagstone courses (tapering slightly at bottom edge to blend into village ground)
  px(c, 223, 132, 14, 5, '#4c4654');
  px(c, 224, 132, 12, 1, '#756d80');
  px(c, 239, 132, 14, 5, '#45404d');
  px(c, 240, 132, 12, 1, '#6b6375');
  px(c, 220, 138, 12, 5, '#4a4552');
  px(c, 221, 138, 10, 1, '#736b7d');
  px(c, 233, 138, 11, 5, '#544e5c');
  px(c, 234, 138, 9, 1, '#7d7587');
  px(c, 245, 138, 11, 5, '#46414f');
  px(c, 246, 138, 9, 1, '#6c6476');
  px(c, 224, 144, 13, 4, '#4e4957');
  px(c, 225, 144, 11, 1, '#756d7f');
  px(c, 239, 144, 12, 4, '#4a4552');
  px(c, 240, 144, 10, 1, '#70687a');
  // Scattered lower stepping stones at y = 149..152
  px(c, 227, 149, 8, 3, '#524d59');
  px(c, 228, 149, 6, 1, '#7a7382');
  px(c, 238, 149, 10, 3, '#4c4754');
  px(c, 239, 149, 8, 1, '#706978');
  // Subtle moss edges along the stone path
  px(c, 219, 134, 4, 3, '#2d593f');
  px(c, 220, 134, 2, 1, '#4a8556');
  px(c, 253, 135, 4, 3, '#2d593f');
  px(c, 254, 135, 2, 1, '#4a8556');
  px(c, 222, 145, 3, 3, '#2d593f');
  px(c, 251, 143, 3, 2, '#3a6b48');

  // 2. Grounded arch contact shadow
  c.globalAlpha = 0.34;
  px(c, 216, 128, 44, 6, '#0d0a12');
  c.globalAlpha = 1;

  // 3. Carved dark stone archway (x = 220..256, y = 94..132)
  px(c, 220, 96, 36, 36, INK);
  px(c, 222, 94, 32, 4, INK);
  // Left & right carved stone pillars
  px(c, 221, 98, 8, 34, '#3a3444');
  px(c, 222, 99, 3, 32, '#5e566b');
  px(c, 227, 99, 1, 32, '#24202b');
  px(c, 247, 98, 8, 34, '#3a3444');
  px(c, 248, 99, 3, 32, '#5e566b');
  px(c, 253, 99, 1, 32, '#24202b');
  // Carved horizontal stone block seams on pillars
  for (const py of [106, 114, 122]) {
    px(c, 221, py, 8, 1, '#1d1924');
    px(c, 247, py, 8, 1, '#1d1924');
  }
  // Pillar plinth feet
  px(c, 219, 128, 10, 5, INK);
  px(c, 220, 129, 8, 3, '#4a4354');
  px(c, 220, 129, 8, 1, '#6e657a');
  px(c, 247, 128, 10, 5, INK);
  px(c, 248, 129, 8, 3, '#4a4354');
  px(c, 248, 129, 8, 1, '#6e657a');
  // Upper stone arch lintel
  px(c, 220, 96, 36, 10, '#463f52');
  px(c, 222, 95, 32, 3, '#686075');
  px(c, 222, 104, 32, 2, '#231f2b');
  // Brass trim strip under top cornice
  px(c, 222, 102, 32, 1, '#c99c45');

  // 4. Recessed dark doorway & descending stone steps
  px(c, 229, 106, 18, 26, '#0b0810');
  px(c, 231, 104, 14, 3, '#0b0810');
  px(c, 230, 112, 16, 4, '#332d3d');
  px(c, 230, 112, 16, 1, '#4f4659');
  px(c, 230, 117, 16, 4, '#272230');
  px(c, 230, 117, 16, 1, '#3d3647');
  px(c, 230, 122, 16, 4, '#1b1721');
  px(c, 230, 127, 16, 5, '#120f17');
  // Subtle flickering ember glow rising from deep below
  c.globalAlpha = emberPulse;
  px(c, 231, 119, 14, 11, '#ff7733');
  c.globalAlpha = emberPulse * 0.65;
  px(c, 233, 123, 10, 7, '#ffbe55');
  c.globalAlpha = 1;

  // 5. Iron gate teeth (raised portcullis spikes across top of arch opening)
  for (let gx = 230; gx <= 246; gx += 4) {
    px(c, gx, 106, 2, 6, '#2a2a33');
    px(c, gx, 106, 1, 5, '#686b7d');
    px(c, gx, 111, 2, 2, '#9196a8');
  }
  px(c, 229, 108, 18, 1, '#585a6a');

  // 6. Mossy top edge draping along the stone lintel
  px(c, 221, 94, 9, 3, '#2d593f');
  px(c, 222, 94, 6, 2, '#4a8556');
  px(c, 224, 97, 3, 2, '#2d593f');
  px(c, 246, 94, 9, 3, '#2d593f');
  px(c, 248, 94, 5, 2, '#5ba665');
  px(c, 249, 97, 3, 3, '#326342');
  px(c, 227, 95, 3, 1, '#5ba665');

  // 7. Crimson-and-brass Guild keystone emblem centered at top
  px(c, cx - 5, 95, 10, 10, INK);
  px(c, cx - 4, 96, 8, 8, '#c99c45');
  px(c, cx - 3, 97, 6, 6, '#8f292b');
  px(c, cx - 1, 98, 2, 4, '#ffda78');
  px(c, cx - 2, 99, 4, 2, '#ffda78');
  px(c, cx - 1, 99, 2, 1, '#fff8d4');

  // 8. Twin iron braziers at (218, 120) and (258, 120)
  for (const [bx, by, phase] of [
    [218, 120, flickerA],
    [258, 120, flickerB],
  ]) {
    // Grounded base shadow
    c.globalAlpha = 0.35;
    px(c, bx - 4, by + 10, 8, 3, '#0d0a12');
    c.globalAlpha = 1;
    // Iron tripod stand
    px(c, bx - 2, by + 2, 4, 9, INK);
    px(c, bx - 1, by + 3, 2, 7, '#4d4854');
    px(c, bx - 4, by + 9, 8, 3, INK);
    px(c, bx - 3, by + 10, 6, 1, '#66606e');
    // Iron fire bowl
    px(c, bx - 5, by - 3, 10, 6, INK);
    px(c, bx - 4, by - 2, 8, 4, '#3e3945');
    px(c, bx - 3, by - 2, 6, 1, '#787082');
    px(c, bx - 3, by - 1, 6, 1, '#c93a1e');
    // Flame (static when reduced === true)
    drawPixelFlame(c, bx, by, phase, true);
  }
}
