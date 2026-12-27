import { rect, glow } from './paint';

// Riverside Market — lush 16-bit scene harmonizing with village.png.
// Walkable area stays aligned to places.js: x 42..440, y 146..236; west exit pier x 0..64, y 162..206.
export function drawMarket(c) {
  const b = (x, y, w, h, color) => rect(c, x, y, w, h, color);
  const ink = '#18101c';
  const brass = '#d9a44c';
  const brassHi = '#ffea9c';
  let seed = 71;
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n;

  // 1. Layered turquoise river matching village.png creek
  b(0, 0, 480, 300, '#1c6375');
  for (let y = 0; y < 300; y += 6) {
    b(0, y, 480, 3, y % 12 === 0 ? '#237a8c' : '#1f6e80');
  }
  // Soft diagonal river current bands
  for (let i = 0; i < 420; i++) {
    const rx = rand(480);
    const ry = rand(300);
    const rw = 5 + rand(18);
    b(rx, ry, rw, 2, ['#3196a3', '#52b8bd', '#1a5266', '#8be0d4'][i % 4]);
    if (i % 9 === 0) b(rx + 1, ry, Math.min(4, rw), 1, '#c8fff2');
  }
  // Lily pads & tiny pink lotus blossoms in calm river corners
  const lotuses = [
    [20, 26],
    [130, 18],
    [352, 22],
    [460, 36],
    [18, 258],
    [122, 274],
    [248, 280],
    [362, 274],
    [458, 256],
  ];
  for (const [lx, ly] of lotuses) {
    b(lx - 6, ly - 3, 12, 7, '#144a3a');
    b(lx - 5, ly - 2, 10, 5, '#3b8c4c');
    b(lx - 3, ly - 2, 5, 2, '#78c456');
    b(lx + 2, ly, 3, 2, '#1c6375'); // pad notch
    if (rand(2) === 0) {
      b(lx - 2, ly - 4, 5, 3, '#ff98b8');
      b(lx - 1, ly - 5, 3, 4, '#ffd4e0');
      b(lx, ly - 3, 2, 2, '#ffe87c');
    }
  }

  // Water contact shadow & shoreline foam around the island embankment
  b(29, 245, 424, 24, '#0f364499');
  b(31, 41, 420, 218, '#66d6d244');
  for (let x = 32; x < 448; x += 10) {
    b(x + rand(3), 259 + rand(3), 6 + rand(4), 2, '#c8fff2aa');
    b(x + rand(3), 38 + rand(2), 5 + rand(3), 1, '#b8fff077');
  }

  // 2. Terraced stone-and-earth embankment wall
  b(32, 42, 420, 218, ink);
  b(34, 44, 416, 214, '#593624');
  // Retaining stone blocks along south face
  for (let x = 35; x < 446; x += 16) {
    b(x, 245, 14, 12, '#3d2824');
    b(x + 1, 246, 12, 9, ['#786d64', '#8c8075', '#695f58'][rand(3)]);
    b(x + 1, 246, 11, 2, '#b8aa98');
    if (rand(4) === 0) b(x + 2, 246, 5, 4, '#4e9141'); // moss tuft
  }

  // 3. Vibrant meadow grass matching village.png palette
  b(34, 42, 416, 204, '#2d7a36');
  for (let i = 0; i < 650; i++) {
    const gx = 36 + rand(410);
    const gy = 44 + rand(198);
    if (gy > 142 && gy < 238) continue;
    b(gx, gy, 3 + rand(6), 2 + rand(2), ['#418f3d', '#5eb040', '#256633', '#8fd149'][rand(4)]);
  }
  // Tiny scattered meadow daisies & pink wildflowers
  for (let i = 0; i < 36; i++) {
    const fx = 42 + rand(396);
    const fy = rand(2) === 0 ? 50 + rand(88) : 239 + rand(6);
    b(fx, fy, 3, 2, '#215931');
    b(fx, fy - 1, 2, 2, i % 3 === 0 ? '#ff9eb8' : i % 3 === 1 ? '#fff7d4' : '#ffe066');
  }

  // 4. Calm 16-bit JRPG sandstone plaza (y = 141..241)
  // Isolated RNG keeps downstream tree generation deterministic.
  let fseed = 97;
  const frand = (n) => (fseed = (fseed * 16807) % 2147483647) % n;

  // Soft outer frame & warm sandstone/mortar bed
  b(34, 141, 416, 100, '#966b43');
  b(34, 142, 416, 98, '#c79a66');
  b(34, 146, 416, 90, '#ad8050'); // subtle low-contrast mortar

  // Clean trimmed curbstone borders along north (y = 142..145) and south (y = 236..240)
  b(34, 142, 416, 4, '#ba8c5a');
  b(34, 142, 416, 1, '#d4aa75');
  b(34, 145, 416, 1, '#a07246');
  b(34, 236, 416, 5, '#b08252');
  b(34, 236, 416, 1, '#cfa26c');
  b(34, 239, 416, 2, '#91663d');
  for (let x = 66; x < 444; x += 32) {
    b(x, 142, 1, 4, '#a07246');
    b(x, 236, 1, 5, '#91663d');
  }

  // Large, clean staggered flagstones (~28..34 x 17) with low-contrast mortar
  const stoneTones = ['#c79a66', '#cca06c', '#c29460'];
  const northTones = ['#b58756', '#ba8c5a', '#b18352'];
  for (let row = 0; row < 5; row++) {
    const y = 146 + row * 18;
    const offset = (row % 2) * 16;
    let x = 35 - offset;
    while (x < 449) {
      const span = 28 + frand(7); // 28..34 px stone width
      const sx = Math.max(35, x);
      const ex = Math.min(449, x + span - 1);
      const sw = ex - sx;
      if (sw > 2) {
        const cx = sx + sw / 2;
        const sunlit = row >= 1 && row <= 3 && cx > 110 && cx < 370;
        let tone;
        if (row === 0) {
          tone = northTones[frand(northTones.length)];
        } else if (sunlit && frand(2) === 0) {
          tone = '#cfa26c';
        } else {
          tone = stoneTones[frand(stoneTones.length)];
        }
        b(sx, y, sw, 17, tone);
      }
      x += span;
    }
  }
  // Subtle north stall shadow band fading onto the upper flagstones
  b(34, 146, 416, 4, '#80552f24');
  b(34, 150, 416, 6, '#80552f14');

  // Calm sunlit promenade runner (y = 172..208) from west exit pier (x = 64, y = 184)
  const rx1 = 62;
  const rx2 = 436;
  const rw = rx2 - rx1;
  b(rx1, 172, rw, 36, '#ad8050'); // subtle framing seam
  b(rx1, 173, rw, 2, '#d6ad78'); // north trim strip
  b(rx1, 205, rw, 2, '#d6ad78'); // south trim strip
  b(rx1, 175, rw, 30, '#cfa26c'); // calm sunlit runner base
  b(rx1, 175, rw, 1, '#bf9260'); // soft inner bevel
  b(rx1, 204, rw, 1, '#c29460');
  // Subtle wide runner slabs for gentle horizontal rhythm
  let slabIdx = 0;
  for (let x = rx1 + 30; x < rx2 - 8; x += 32) {
    b(x, 175, 1, 30, '#bd905d');
    if (slabIdx % 2 === 0) {
      b(x + 1, 176, Math.min(31, rx2 - x - 4), 28, '#d2a671');
    }
    slabIdx += 1;
  }
  b(rx2 - 3, 173, 2, 34, '#d6ad78'); // east end cap trim

  // Warm muted-terracotta & sandstone octagonal compass/sun inlay at (240, 190)
  const fillOctagon = (cx, cy, r, flat, color) => {
    for (let dy = -r; dy <= r; dy++) {
      const inset = Math.max(0, Math.abs(dy) - flat);
      const half = r - inset;
      b(cx - half, cy + dy, half * 2 + 1, 1, color);
    }
  };
  const mx = 240;
  const my = 190;
  fillOctagon(mx, my, 25, 10, '#ad8050'); // outer low-contrast seam
  fillOctagon(mx, my, 23, 9, '#d2a671'); // sandstone outer apron
  fillOctagon(mx, my, 19, 8, '#b5714c'); // muted terracotta ring
  fillOctagon(mx, my, 16, 7, '#cfa26c'); // sunlit inner field
  // 8-point sun/compass motif (cardinals + short diagonals)
  b(mx - 1, my - 13, 3, 27, '#b5714c');
  b(mx - 13, my - 1, 27, 3, '#b5714c');
  b(mx, my - 14, 1, 29, '#c2835e');
  b(mx - 14, my, 29, 1, '#c2835e');
  for (let d = 5; d <= 9; d++) {
    b(mx - d, my - d, 2, 2, '#c2835e');
    b(mx + d - 1, my - d, 2, 2, '#c2835e');
    b(mx - d, my + d - 1, 2, 2, '#c2835e');
    b(mx + d - 1, my + d - 1, 2, 2, '#c2835e');
  }
  fillOctagon(mx, my, 5, 2, '#b5714c');
  fillOctagon(mx, my, 3, 1, '#d6ad78');
  b(mx, my, 1, 1, '#a86a46');

  // Soft warm translucent lantern pools cast gently in front of the 3 stalls
  for (const [px, py, pw] of [
    [106, 158, 42],
    [240, 154, 46],
    [372, 158, 42],
  ]) {
    b(px - pw + 4, py - 9, (pw - 4) * 2, 18, '#ffe0990e');
    b(px - pw, py - 6, pw * 2, 12, '#ffe0990e');
    b(px - Math.round(pw * 0.72) + 3, py - 7, Math.round(pw * 1.44) - 6, 14, '#ffda8514');
    b(px - Math.round(pw * 0.72), py - 5, Math.round(pw * 1.44), 10, '#ffda8514');
    b(px - Math.round(pw * 0.42), py - 3, Math.round(pw * 0.84), 6, '#ffe8a812');
  }

  // Sparse, tasteful corner pebbles & outer grass sprigs
  const pebbles = [
    [50, 229],
    [76, 232],
    [408, 231],
    [434, 228],
    [418, 154],
  ];
  for (const [px, py] of pebbles) {
    b(px, py, 3, 2, '#a67a4b');
    b(px, py, 2, 1, '#d4aa75');
  }
  const sprigs = [
    [38, 233],
    [54, 235],
    [441, 233],
    [445, 148],
    [38, 150],
  ];
  for (const [gx, gy] of sprigs) {
    b(gx, gy, 3, 2, '#3b823b');
    b(gx - 1, gy - 1, 2, 2, '#5ca844');
    b(gx + 2, gy - 1, 1, 2, '#5ca844');
  }

  // 5. West timber exit pier & plank bridge (x = 0..64, y = 160..210)
  b(0, 206, 66, 8, '#103b4a99');
  b(0, 159, 66, 51, ink);
  for (let x = 0; x < 64; x += 8) {
    b(x, 161, 7, 47, '#4f2c1e');
    b(x + 1, 162, 6, 44, x % 16 === 0 ? '#a86738' : '#b87542');
    b(x + 1, 163, 2, 42, '#e8b36d');
    b(x + 2, 166, 2, 2, '#5c3520');
    b(x + 2, 202, 2, 2, '#5c3520');
  }
  // Pier rope handrails flanking exit bridge
  for (const ry of [158, 206]) {
    b(0, ry, 66, 5, ink);
    b(0, ry + 1, 66, 3, '#c78c4e');
    b(0, ry + 1, 66, 1, '#ffe09c');
    for (let x = 6; x <= 60; x += 18) {
      b(x - 1, ry - 5, 8, 12, ink);
      b(x, ry - 4, 6, 10, '#7a4528');
      b(x, ry - 4, 6, 2, brassHi);
      b(x + 1, ry - 2, 2, 7, '#a86c42');
    }
  }

  // 6. North & south timber pier railings along the waterfront
  for (const ry of [43, 240]) {
    for (let x = 44; x < 444; x += 30) {
      // Cross-rails with wood highlight
      b(x - 4, ry + 1, 30, 5, ink);
      b(x - 4, ry + 2, 30, 3, '#8c5130');
      b(x - 4, ry + 2, 30, 1, '#e8ad66');
      // Subtle sagging hemp rope accent
      b(x + 4, ry + 6, 14, 1, '#d9b578');
      // Timber post with brass cap
      b(x - 2, ry - 5, 8, 15, ink);
      b(x - 1, ry - 4, 6, 13, '#6e3e26');
      b(x, ry - 3, 2, 11, '#b57445');
      b(x - 1, ry - 5, 6, 2, brass);
      b(x, ry - 5, 3, 1, brassHi);
    }
  }

  // 7. Layered trees matching village.png (static shadows & trunks; canopies drawn dynamically via drawMarketTreeCanopies)
  const drawTreeTrunk = (tx, ty) => {
    // Soft ground shadow
    b(tx - 18, ty + 2, 36, 7, '#1b472877');
    // Trunk
    b(tx - 6, ty - 34, 13, 40, ink);
    b(tx - 4, ty - 32, 9, 36, '#593326');
    b(tx - 3, ty - 31, 4, 34, '#9c633b');
    b(tx - 1, ty - 1, 10, 4, '#47281e');
  };
  drawTreeTrunk(48, 126); // Cherry blossom accent echoing village.png
  drawTreeTrunk(166, 124);
  drawTreeTrunk(314, 124);
  drawTreeTrunk(432, 126);

  // Decorative wooden barrels & coiled rope near the pier
  const drawBarrel = (bx, by) => {
    b(bx - 1, by - 1, 16, 19, ink);
    b(bx, by, 14, 17, '#7d4425');
    b(bx + 2, by, 4, 16, '#b87240');
    b(bx, by + 3, 14, 2, '#404859');
    b(bx, by + 12, 14, 2, '#404859');
    b(bx + 1, by - 2, 12, 4, '#b87846');
    b(bx + 2, by - 1, 10, 2, '#5e331c');
  };
  drawBarrel(42, 134);
  drawBarrel(428, 148);
  // Coiled rope beside dock
  b(72, 144, 11, 7, '#633c1e');
  b(73, 145, 9, 5, '#c9985a');
  b(75, 146, 5, 3, '#edd093');

  // 8. Three Detailed Market Stalls with scalloped canopies, signboards, woven baskets & lanterns
  const drawBasket = (ux, uy, fruitPal) => {
    // Ground contact shadow
    b(ux, uy + 18, 30, 3, '#3b211499');
    // Wicker body
    b(ux - 1, uy + 4, 30, 15, ink);
    b(ux, uy + 5, 28, 13, '#804c27');
    for (let wy = 0; wy < 3; wy++) {
      for (let wx = 0; wx < 5; wx++) {
        b(ux + 2 + wx * 5, uy + 7 + wy * 3, 4, 2, (wx + wy) % 2 ? '#c48341' : '#a86b32');
      }
    }
    // Rolled woven rim
    b(ux - 1, uy + 3, 30, 4, ink);
    b(ux, uy + 4, 28, 2, '#e8b36b');
    // Mound of shaded pixel fruit
    for (let j = 0; j < 8; j++) {
      const fx = ux + 2 + (j % 4) * 6 + (j >= 4 ? 2 : 0);
      const fy = uy + (j >= 4 ? -3 : 0);
      const col = fruitPal[j % fruitPal.length];
      b(fx, fy, 7, 6, ink);
      b(fx + 1, fy + 1, 5, 4, col);
      b(fx + 1, fy + 1, 2, 2, '#fff5b8');
      b(fx + 3, fy - 1, 2, 2, '#4ea33e');
    }
  };

  const drawSignboard = (sx, sy, tint) => {
    // Hanging chains
    b(sx - 10, sy - 4, 2, 5, '#404859');
    b(sx + 8, sy - 4, 2, 5, '#404859');
    // Framed wooden plaque with brass rivets
    b(sx - 17, sy, 34, 13, ink);
    b(sx - 16, sy + 1, 32, 11, '#5e3520');
    b(sx - 15, sy + 2, 30, 9, '#a86d3c');
    b(sx - 14, sy + 2, 28, 2, '#e0ac67');
    // Corner brass pins
    for (const [rx, ry] of [
      [sx - 14, sy + 3],
      [sx + 12, sy + 3],
      [sx - 14, sy + 9],
      [sx + 12, sy + 9],
    ]) {
      b(rx, ry, 2, 2, brassHi);
    }
    // Crisp emblem icon on plaque
    b(sx - 4, sy + 4, 8, 5, ink);
    b(sx - 3, sy + 5, 6, 3, tint);
    b(sx - 2, sy + 5, 2, 1, '#fff9d6');
  };

  const drawLantern = (lx, ly) => {
    b(lx, ly - 5, 2, 5, '#3b2416');
    b(lx - 4, ly, 10, 12, ink);
    b(lx - 3, ly - 1, 8, 2, '#5c311b');
    b(lx - 3, ly + 11, 8, 2, '#5c311b');
    b(lx - 3, ly + 1, 8, 10, '#cf5224');
    b(lx - 2, ly + 2, 6, 8, '#ff9c38');
    b(lx - 1, ly + 3, 4, 6, '#ffe896');
    b(lx, ly + 4, 2, 4, '#ffffff');
    // Rib lines
    b(lx - 3, ly + 4, 8, 1, '#993a1b88');
    b(lx - 3, ly + 7, 8, 1, '#993a1b88');
    // Tassel
    b(lx, ly + 13, 2, 4, '#d9382c');
    glow(c, lx + 1, ly + 6, 18, '#ffbc54');
  };

  const stalls = [
    {
      x: 106,
      y: 72,
      stripe: '#237d7a',
      stripeDark: '#165254',
      emblem: '#79f5d0',
      baskets: [
        ['#e84538', '#f5842c', '#ffd138'],
        ['#7ed148', '#4fa342', '#b8eb52'],
        ['#f58a2c', '#ffc938', '#e64d36'],
      ],
    },
    {
      x: 240,
      y: 62,
      stripe: '#bd3f30',
      stripeDark: '#7d2420',
      emblem: '#ffd454',
      baskets: [
        ['#f2463a', '#ff8066', '#ffd13b'],
        ['#ffd438', '#ffaa28', '#8ad645'],
        ['#a45ed9', '#7541ab', '#e688f0'],
      ],
    },
    {
      x: 372,
      y: 72,
      stripe: '#6f4e94',
      stripeDark: '#482e66',
      emblem: '#dfa8ff',
      baskets: [
        ['#ff9c38', '#ffd142', '#f24c3a'],
        ['#a45ed9', '#5cc4e8', '#e87cc0'],
        ['#62c954', '#a8e858', '#ffd942'],
      ],
    },
  ];

  for (const s of stalls) {
    const { x, y, stripe, stripeDark, emblem, baskets } = s;
    // Contact shadow behind & under stall
    b(x - 58, y + 66, 116, 16, '#2e1a1288');
    // Timber support frame & recessed shelf interior
    b(x - 55, y + 6, 110, 72, ink);
    b(x - 53, y + 8, 106, 68, '#5c3322');
    b(x - 47, y + 12, 94, 34, '#2d1a1f');
    // Back shelf with tiny ceramic jars
    b(x - 45, y + 32, 90, 3, '#7a482b');
    for (let j = 0; j < 5; j++) {
      const jx = x - 38 + j * 18;
      b(jx, y + 25, 7, 7, ['#c97b42', '#529c8a', '#d9a44c', '#a64d52', '#7082b5'][j]);
      b(jx + 1, y + 26, 2, 4, '#fff2c4');
    }
    // Sturdy vertical oak posts
    for (const px of [x - 53, x + 46]) {
      b(px, y + 8, 7, 68, '#7a4326');
      b(px + 1, y + 8, 2, 66, '#b87645');
    }
    // Wooden counter front
    b(x - 52, y + 46, 104, 29, '#6e3d24');
    b(x - 51, y + 47, 102, 4, '#e0a25c');
    b(x - 51, y + 51, 102, 2, '#995c34');
    for (let i = -46; i <= 40; i += 14) {
      b(x + i, y + 54, 1, 19, '#3d2015');
    }
    // Brass corner rivets on counter
    b(x - 49, y + 49, 2, 2, brassHi);
    b(x + 47, y + 49, 2, 2, brassHi);

    // Woven fruit baskets perched on counter
    for (let i = 0; i < 3; i++) {
      drawBasket(x - 46 + i * 32, y + 48, baskets[i]);
    }

    // Scalloped striped fabric canopy
    b(x - 62, y - 3, 124, 34, ink);
    for (let i = 0; i < 10; i++) {
      const u = x - 60 + i * 12;
      const col = i % 2 ? stripe : '#ffe5ad';
      const shd = i % 2 ? stripeDark : '#d9aa6a';
      b(u, y - 1, 12, 24, col);
      b(u, y + 2, 12, 3, '#ffffff55');
      b(u, y + 19, 12, 4, shd);
      // Rounded scalloped bottom tab
      b(u + 1, y + 23, 10, 4, col);
      b(u + 3, y + 27, 6, 3, col);
      b(u + 4, y + 29, 4, 1, brassHi); // gold trim pip
    }
    // Roof ridge beam & brass finials
    b(x - 63, y - 5, 126, 4, ink);
    b(x - 62, y - 4, 124, 2, '#b87640');
    b(x - 65, y - 6, 5, 6, brass);
    b(x + 60, y - 6, 5, 6, brass);

    // Hanging stall signboard centered above awning
    drawSignboard(x, y - 11, emblem);

    // Twin warm hanging paper lanterns under canopy eaves
    drawLantern(x - 53, y + 27);
    drawLantern(x + 52, y + 27);
  }
}

// Lazily cached deterministic market tree canopies rendered in 3 horizontal swaying strips.
const MARKET_TREES = [
  { x: 48, y: 126, blossom: true, seed: 4101, phase: 0.2 },
  { x: 166, y: 124, blossom: false, seed: 4202, phase: 1.7 },
  { x: 314, y: 124, blossom: false, seed: 4303, phase: 3.1 },
  { x: 432, y: 126, blossom: false, seed: 4404, phase: 4.6 },
];

let marketCanopyCache = null;

function buildMarketCanopyCache() {
  const puffs = [
    [-16, -34, 16],
    [15, -33, 15],
    [0, -40, 20],
    [-8, -50, 15],
    [9, -49, 14],
    [0, -56, 12],
  ];
  const cw = 84;
  const ch = 64;
  const ax = 42;
  const ay = 76;

  return MARKET_TREES.map((tree) => {
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    const pal = tree.blossom
      ? ['#5c2842', '#9e4469', '#e37ca0', '#ffb8d1', '#ffe8f2']
      : ['#113630', '#18543f', '#34873e', '#76bd42', '#c8e858'];
    let seed = tree.seed;
    const rand = (n) => (seed = (seed * 16807) % 2147483647) % n;

    for (const [dx, dy, rad] of puffs) {
      for (let k = 0; k < 24; k++) {
        const px = ax + dx + rand(rad * 2) - rad;
        const py = ay + dy + rand(Math.round(rad * 1.2)) - Math.round(rad * 0.6);
        const shade = Math.min(
          4,
          Math.max(0, Math.floor(2 - (py - (ay + dy)) / 6 + (dx < 0 ? 0.4 : -0.3) + (rand(3) === 0 ? 1 : 0)))
        );
        rect(ctx, px - 4, py - 2, 9, 5, pal[Math.max(0, shade - 1)]);
        rect(ctx, px - 3, py - 3, 7, 4, pal[shade]);
        rect(ctx, px - 2, py - 3, 3, 1, pal[Math.min(4, shade + 1)]);
      }
    }
    return { canvas, x: tree.x, y: tree.y, ax, ay, cw, ch, phase: tree.phase };
  });
}

export function drawMarketTreeCanopies(c, clockMs = 0, wind = 0.5, reduced = false) {
  if (!marketCanopyCache) marketCanopyCache = buildMarketCanopyCache();
  const q = (v) => Math.round(v * 2) / 2;
  const h1 = Math.max(1, Math.round(64 * 0.38));
  const h2 = Math.max(1, Math.round(64 * 0.36));
  const h3 = 64 - h1 - h2;

  for (let i = 0; i < marketCanopyCache.length; i++) {
    const entry = marketCanopyCache[i];
    const dx = Math.round(entry.x - entry.ax);
    const dy = Math.round(entry.y - entry.ay);
    const sway = reduced ? 0 : Math.sin(clockMs * 0.0017 + entry.phase) * (0.5 + wind * 0.85);
    c.drawImage(entry.canvas, 0, 0, entry.cw, h1, dx + q(sway), dy, entry.cw, h1);
    c.drawImage(entry.canvas, 0, h1, entry.cw, h2, dx + q(sway * 0.55), dy + h1, entry.cw, h2);
    c.drawImage(entry.canvas, 0, h1 + h2, entry.cw, h3, dx + q(sway * 0.2), dy + h1 + h2, entry.cw, h3);
  }
}
