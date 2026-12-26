// Integer-grid art. Cache the background once on arrival.
const ink = '#21182a',
  gold = '#ffcc68';
const glowCache = new Map();
export function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.floor(x), Math.floor(y), w, h);
}
export function glow(c, x, y, r, color = '#ffb437') {
  const key = color + r;
  let sprite = glowCache.get(key);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = r * 2;
    const context = sprite.getContext('2d');
    const gradient = context.createRadialGradient(r, r, 0, r, r, r);
    gradient.addColorStop(0, color + 'a0');
    gradient.addColorStop(1, color + '00');
    context.fillStyle = gradient;
    context.fillRect(0, 0, sprite.width, sprite.height);
    glowCache.set(key, sprite);
  }
  c.drawImage(sprite, Math.round(x - r), Math.round(y - r));
}
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const carpets = ['#a33b41', '#176c6f', '#654481', '#385d9a', '#ac5040', '#9e445b', '#476f46'];
export function interior(c, room, decor = 0) {
  const rand = random(124),
    r = (...args) => rect(c, ...args);
  const cloth = carpets[['guild', 'care', 'library', 'shop', 'forge', 'home', 'food'].indexOf(room)];
  function box(x, y, w, h, fill = '#945033', trim = '#d78b48') {
    r(x - 2, y - 2, w + 4, h + 5, ink);
    r(x, y, w, h, fill);
    r(x, y, w, 2, trim);
    r(x, y + 2, 2, h - 2, '#ffcd743d');
    r(x + w - 3, y + 2, 3, h - 2, '#130d263f');
    if (fill === '#945033') {
      for (let i = 0; i < w * h / 30; i++) {
        r(x + 2 + rand() * (w - 9), y + 2 + rand() * Math.max(0, h - 5), 5, 1, '#5b253781');
      }
      for (const a of [x + 2, x + w - 5]) r(a, y + 2, 2, 2, gold);
    }
    r(x, y + h - 3, w, 3, '#0004');
  }
  function plant(x, y) {
    box(x - 9, y - 13, 18, 12, '#995036');
    box(x - 11, y - 17, 22, 5);
    for (let i = 0; i < 20; i++) {
      const a = x - 13 + rand() * 22,
        b = y - 35 + rand() * 16;
      r(a, b, 7, 7, '#164038');
      r(a, b, 6, 4, i % 3 ? '#48814b' : '#aaca54');
    }
  }
  function flask(x, y, tint) {
    r(x - 3, y - 16, 6, 7, ink);
    r(x - 2, y - 15, 4, 3, gold);
    r(x - 1, y - 12, 2, 4, '#b1edef');
    r(x - 5, y - 10, 10, 10, ink);
    r(x - 4, y - 9, 8, 8, '#b1edef');
    r(x - 4, y - 7, 8, 6, tint);
    r(x - 3, y - 8, 2, 4, '#faffea');
    r(x - 3, y - 2, 6, 1, '#20153066');
  }
  function crest(x, y, pattern, scale, tint) {
    pattern.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const a = x + (i - Math.floor(row.length / 2)) * scale;
        const b = y + j * scale;
        r(a, b + 1, scale, scale, '#54273c');
        r(a, b, scale, scale, row[i] === '+' ? '#ffefac' : tint);
      }
    });
  }
  function shelf(x, y, w) {
    box(x, y, w, 62, '#462132');
    for (let j = 0; j < 3; j++) {
      for (let i = 3; i < w - 6; i += 6) {
        const h = Math.floor(8 + rand() * 8),
          t = y + 18 + j * 19 - h;
        r(x + i, t, 5, h, carpets[Math.floor(rand() * 7)]);
        r(x + i, t + 2, 5, 2, gold);
      }
      if (room === 'care' || room === 'shop' || room === 'food') {
        r(x + 1, y + 2 + j * 19, w - 2, 16, '#341f32');
        for (let k = 0; k < 5; k++) flask(x + 9 + k * 15, y + 17 + j * 19, ['#e75f62', '#66b881', '#749adc'][(k + j) % 3]);
      }
      box(x, y + 18 + j * 19, w, 3);
    }
  }
  function lamp(x, y) {
    r(x - 2, y - 34, 4, 32, ink);
    box(x - 6, y - 12, 12, 17, '#eb6625');
    r(x - 4, y - 10, 8, 12, '#fff9a5');
    glow(c, x, y, 34);
  }
  r(0, 0, 480, 300, '#110f20');
  for (let j = 0; j < 20; j++) {
    for (let i = -1; i < 10; i++) {
      const x = i * 51 + (j % 2) * 25,
        y = j * 14 + 10;
      r(x, y, 50, 13, j < 6 ? ['#67383e', '#55303a', '#63343c'][Math.floor(rand() * 3)] : ['#91503c', '#a46045', '#ad6949'][Math.floor(rand() * 3)]);
      r(x, y, 50, 1, '#ffcd703d');
      for (let k = 0; k < 7; k++)
        r(x + rand() * 42, y + rand() * 11, 2 + Math.floor(rand() * 8), 1, '#3d1d252b');
    }
  }
  box(2, 2, 476, 12);
  box(3, 14, 23, 277);
  box(454, 14, 23, 277);
  for (const x of [33, 137, 319, 425]) box(x, 14, 17, 82);
  box(26, 91, 425, 8);
  for (const a of [26, 432]) {
    for (let i = 0; i < 15; i++) {
      const y = 103 + i * 12;
      r(a, y, 22, 11, '#55323a');
      r(a + 1, y, 20, 8, i % 2 ? '#965b4b' : '#78473e');
      r(a + 1, y, 20, 1, '#f5ac6d');
    }
  }
  box(161, 26, 156, 54, '#5392a5');
  for (let i = 0; i < 6; i++) r(162, 28 + i * 6, 154, 6, ['#629abe','#76bbd1','#9bdad7','#c6ebcb','#ffdf94','#ddae66'][i]);
  for (let i = 0; i < 10; i++) r(170 + rand() * 120, 33 + rand() * 14, 22, 2, '#fff7ce');
  glow(c, 269, 41, 31, '#ffe782');
  for (let i = 0; i < 50; i++) r(164 + rand() * 146, 48 + rand() * 26, 6, 5, i % 2 ? '#6caa6c' : '#9fcb63');
  for (let i = 0; i < 6; i++) r(162 + 26 * i, 26, 4, 55, '#543042');
  r(161, 48, 156, 4, '#593042');
  for (const x of [158, 293]) {
    box(x, 21, 26, 58, cloth);
    for (const a of [3, 11, 19]) {
      r(x + a, 25, 4, 51, '#1c0e2c44');
      r(x + a + 4, 25, 2, 51, '#ffcc893b');
    }
    r(x - 1, 58, 29, 5, gold);
  }
  box(120, 132, 240, 124, cloth, gold);
  for (const m of [5, 10]) {
    c.strokeStyle = '#eeb968';
    c.strokeRect(120 + m + 0.5, 132 + m + 0.5, 240 - 2 * m, 124 - 2 * m);
  }
  for (let i = 0; i < 14; i++) for (const y of [147, 240]) r(134 + i * 16, y, 4, 4, gold);
  const patterns = {
    guild: ['#.......#','+#.....#+','.+#...#+.','..+#.#+..','...+#....','..##+#...','.#.#.#+#.','..#...#..','.#.#.#.#.'],
    home: ['....+....','...###...','..+...+..','.#######.','..#.+.#..','..#.+.#..','..#+++#..','.#######.','....#....'],
    forge: ['...+.....','..+##....','.####....','..##.#...','..#...#..','.......#.','#########','.######..','..####...'],
    library: ['.........','###...###','+..#.#..+','+..#.#..+','+..#.#..+','+..#.#..+','###...###','...###...'],
    care: ['.........','.##...##.','#++#.#++#','#...#...#','#.......#','.#..+..#.','..#...#..','...#.#...','....#....'],
    shop: ['..#####..','...#+#...','..#####..','.#..+..#.','#..+++..#','#...+...#','#..+++..#','.#.....#.','..#####..'],
    food: ['..+.+.+..','.+.+.+...','..+.+.+..','.........','#########','#.......#','.#.....#.','..#####..','...###...'],
  };
  for (let i = 0; i < 1800; i++) r(123 + rand() * 232, 136 + rand() * 115, 2, 1, '#32132820');
  for (let i = 0; i < 42; i++) {
    const h = 42 - i;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      r(240 + a * i, 194 + b * h, 3, 2, '#ffcf7799');
      r(240 + a * (i + 6), 194 + b * h, 2, 1, gold);
    }
  }
  crest(240, 181, patterns[room], 3, gold);
  for (const x of [169, 310]) {
    for (const y of [161, 193, 225]) crest(x, y - 7, ['..+..','.#.#.','+...+','.#.#.','..+..'], 3, gold);
  }
  if (room === 'guild') {
    // Banners and plate armour in recessed alcoves.
    for (const x of [93, 380]) {
      box(x - 38, 22, 76, 72, '#382032');
      box(x - 26, 20, 52, 62, cloth, gold);
      for (const side of [-1, 1]) {
        r(x + side * 22, 23, 2, 54, gold);
        r(x + side * 19, 23, 1, 54, '#f59453');
      }
      box(x - 21, 88, 42, 7, '#777385', '#cfb89a');
      for (const side of [-1, 1]) {
        box(x + side * 7 - 4, 73, 8, 14, '#697087', '#ccdee1');
        box(x + side * 14 - 4, 55, 8, 16, '#697087', '#ccdee1');
        box(x + side * 14 - 6, 52, 12, 8, '#8fa0b3', '#e5f5ff');
      }
      box(x - 10, 51, 20, 23, '#677c99', '#f2f8f2');
      r(x - 9, 54, 7, 13, '#92acc1');
      r(x - 1, 54, 2, 13, '#d9eaf0');
      r(x - 10, 68, 20, 3, gold);
      box(x - 9, 33, 18, 16, '#889bb3', '#e9edea');
      r(x - 8, 39, 16, 4, ink);
      r(x - 1, 34, 2, 14, gold);
      crest(x, 25, ['..###', '.#..+', '.#...', '.#...'], 2, '#ff8461');
    }
  } else {
    shelf(55, 30, 77);
    shelf(342, 30, 78);
  }
  for (const x of [64, 416]) {
    plant(x, 121);
    plant(x, 263);
    lamp(x + (x === 64 ? 81 : -81), 62);
  }
  if (room === 'home') {
    box(85, 129, 69, 82, '#f7c99b');
    box(90, 133, 59, 22, '#fff0cc');
    box(89, 162, 61, 48, carpets[decor]);
    r(90, 166, 58, 5, gold);
    for (let i = 0; i < 7; i++) r(92 + 8 * i, 173, 3, 32, '#ffdf9752');
    crest(118, 175, patterns.home, 3, gold);
    box(81, 201, 77, 8);
    box(348, 128, 58, 78);
    for (const a of [353, 378]) {
      box(a, 134, 22, 66, '#703537');
      r(a + 9, 167, 5, 6, gold);
    }
    if (decor) for (let i = 0; i < 4; i++) plant(176 + i * 44, 112);
    if (decor === 2) for (let i = 0; i < 5; i++) lamp(173 + i * 34, 39);
  } else {
    box(155, 115, 170, 28, '#623037');
    box(151, 111, 178, 15);
    for (let i = 0; i < 5; i++) box(165 + i * 32, 129, 23, 12);
    for (const x of [160, 313]) lamp(x, 105);
  }
  for (const x of [78, 350]) {
    if (room === 'home') continue;
    r(x - 5, 201, 64, 12, '#240e2266');
    box(x, 163, 53, 43, '#602c27');
    box(x - 3, 151, 59, 39);
    if (room === 'care') {
      for (let i = 0; i < 3; i++) flask(x + 10 + i * 16, 178, ['#459e71', '#ef5a77', '#5395dc'][i]);
      r(x + 22, 181, 10, 3, '#fff9d1');
      r(x + 25, 178, 4, 9, '#fff9d1');
    } else if (room === 'food' || (room === 'shop' && x === 78)) {
      box(x + 3, 165, 47, 17, '#99422b');
      for (let i = 0; i < 8; i++) {
        const a = x + 6 + (i % 4) * 11, b = i < 4 ? 153 : 162;
        r(a + 2, b, 7, 11, ink);
        r(a, b + 2, 11, 7, ink);
        r(a + 1, b + 2, 9, 6, ['#de453f', '#a7cd4a', '#f69330'][i % 3]);
        r(a + 3, b + 3, 2, 2, '#fff1ae');
        r(a + 5, b - 2, 4, 3, '#508945');
      }
      for (let a = 6; a < 49; a += 6) r(x + a, 174, 3, 7, '#d88d4e');
    } else if (room === 'forge' && x === 350) {
      box(x + 10, 176, 32, 7, '#586075', '#a3b2c4');
      box(x + 16, 163, 20, 12, '#303142', '#697288');
      box(x + 3, 153, 46, 11, '#5a6077', '#dde4ec');
      for (let i = 0; i < 6; i++) r(x + 7 + i * 5, 155, 5, 2, '#ff923a');
      glow(c, x + 19, 156, 18, '#ff8d32');
    } else if (room !== 'library') {
      for (let i = 0; i < 3; i++) {
        const a = x + 9 + i * 16;
        r(a - 1, 143, 7, 28, ink);
        r(a + 1, 140, 3, 5, '#efffff');
        r(a, 144, 5, 25, '#c4eafa');
        r(a + 3, 145, 2, 23, '#5881aa');
        r(a + 1, 145, 1, 22, '#fff');
        r(a - 4, 168, 13, 4, gold);
        r(a, 172, 5, 9, ink);
      }
    } else {
      box(x + 5, 153, 43, 25, '#ffe1af');
      r(x + 25, 153, 2, 25, '#985843');
      for (let i = 0; i < 4; i++) r(x + 9, 158 + i * 4, 12, 1, '#653548');
    }
  }
  if (room === 'forge' || room === 'food') {
    box(340, 19, 80, 70, '#4d3840');
    box(346, 36, 68, 50, ink);
    for (let i = 0; i < 5; i++) box(342 + 16 * i, 21, 13, 12, '#805449', '#ad7d5d');
    for (let i = 0; i < 19; i++) {
      const h = Math.round(12 + rand() * 17 + 7 * Math.sin(i * 2));
      r(352 + i * 3, 81 - h, 3, h, '#df4822');
      r(352 + i * 3, 81 - (h >> 1), 3, h >> 1, gold);
      r(352 + i * 3, 76, 3, 5, '#fff5b3');
    }
    for (let i = 0; i < 6; i++) r(350 + i * 11, 67, 3, 19, ink);
    r(347, 72, 66, 3, ink);
    glow(c, 380, 70, 62);
  }
  if (room !== 'home') {
    for (const x of [179, 293]) {
      flask(x, 122, room === 'care' ? '#4ed998' : '#dc4251');
      for (let i = 0; i < 3; i++) r(x + 8, 121 - i * 3, 9, 2, gold);
    }
    crest(240, 126, patterns[room], 2, gold);
  }
  for (const x of [8, 460]) {
    for (let i = 0; i < 24; i++) {
      const a = x + Math.sin(i) * 5, b = 18 + i * 11;
      r(a, b, 10, 13, '#183932');
      r(a + 1, b, 7, 8, '#438246');
      r(a + 3, b, 5, 3, '#acc755');
      if (i % 4 === 0) r(a, b + 2, 4, 5, '#fff4ab');
    }
  }
  if (room === 'shop') {
    for (let i = 0; i < 12; i++) {
      const tint = i % 2 ? '#f8d49b' : '#b0413f';
      const x = 156 + i * 14;
      r(x, 14, 14, 18, tint);
      r(x + 2, 32, 10, 3, tint);
      r(x, 27, 14, 2, '#61203544');
    }
  }
  for (const x of [103, 378]) {
    if (room === 'library') {
      box(x - 37, 264, 74, 16);
      for (let i = 0; i < 3; i++) {
        const a = x - 32 + i * 22;
        for (let j = 0; j < 2 + (i % 2); j++) {
          box(a + j, 269 - j * 7, 18, 5, carpets[i + j]);
          r(a + j + 2, 270 - j * 7, 14, 2, '#ffecb6');
        }
      }
      continue;
    }
    box(x - 36, 265, 72, 15);
    for (let i = -1; i <= 1; i++) plant(x + i * 23, 276);
  }
  box(4, 282, 201, 15);
  box(275, 282, 200, 15);
  for (let i = 0; i < 4; i++) box(208, 275 + i * 7, 64, 6);
  for (const x of [194, 286]) lamp(x, 270);
}
export function wilderness(c, n) {
  const rand = random(538 + n);
  const palettes = [
    ['#669745', '#cf9d60', '#123e36', '#31733b', '#97bb42'],
    ['#388486', '#96b896', '#173f4e', '#25877d', '#87d2af'],
    ['#dea257', '#f3cf8a', '#703f37', '#ad6541', '#ffdc91'],
    ['#aacadb', '#e0ecdf', '#27456b', '#43719b', '#ecfcfc'],
    ['#6e3844', '#aa6650', '#341f38', '#95302f', '#fc9837'],
    ['#392954', '#7a638f', '#1c1230', '#63418c', '#d49cff'],
    ['#1d3b52', '#526878', '#0d1e2e', '#2c5875', '#8ad6e6'],
    ['#182040', '#485278', '#0c1026', '#2e4170', '#8ef5d8'],
  ];
  const [grass, road, shade, leaf, light] = palettes[n] || palettes[0];
  rect(c, 0, 0, 480, 300, grass);
  if (n === 6) {
    // Mist Harbor: dark lantern pier stretching over misty sea
    for (let y = 0; y < 300; y += 6) {
      rect(c, 0, y, 480, 6, y < 120 ? '#12263a' : '#18374d');
      for (let i = 0; i < 6; i++) {
        rect(c, Math.floor(rand() * 440), y + 1, 24 + Math.floor(rand() * 34), 2, '#5fb5c933');
      }
    }
    rect(c, 84, 96, 312, 180, '#2e1f1c');
    for (let y = 98; y < 274; y += 10) {
      rect(c, 88, y, 304, 8, y % 20 ? '#6e4735' : '#5e3c2d');
      rect(c, 88, y, 304, 2, '#9c6e50');
    }
    for (const x of [92, 376]) {
      for (const y of [100, 178, 252]) {
        rect(c, x, y - 14, 12, 22, '#2a1a18');
        rect(c, x + 2, y - 10, 8, 8, '#ffd470');
        glow(c, x + 6, y - 6, 34, '#ffbd54');
      }
    }
    return;
  }
  if (n === 7) {
    // Starrest Ridge: starlit peak with soft green aurora bands
    rect(c, 0, 0, 480, 100, '#0a0f26');
    for (let i = 0; i < 90; i++) {
      rect(c, rand() * 480, rand() * 92, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? '#d8e8ff' : '#ffe89e');
    }
    for (let i = 0; i < 8; i++) {
      const x = 30 + i * 56;
      glow(c, x, 58 + Math.sin(i) * 14, 48, i % 2 ? '#59ffc6' : '#85a8ff');
    }
    rect(c, 0, 92, 480, 208, '#1b2645');
    for (let i = 0; i < 320; i++) {
      const x = rand() * 480;
      const y = 94 + rand() * 204;
      const center = Math.hypot(x - 240, y - 178) < 110;
      rect(c, x, y, 9, 5, center ? '#3a4c78' : '#26345c');
      if (i % 11 === 0) rect(c, x, y, 3, 2, '#9cecff');
    }
    for (const x of [96, 384]) {
      rect(c, x - 3, 86, 7, 26, '#23283d');
      rect(c, x - 4, 80, 9, 9, '#ffdf88');
      glow(c, x, 84, 34, '#8ff5e8');
    }
    return;
  }
  for (let i = 0; i < 6000; i++) {
    const x = Math.floor(rand() * 480),
      y = Math.floor(rand() * 300);
    const path =
      Math.abs(x - 240 + 24 * Math.sin(y / 32)) < 34 + rand() * 16 ||
      Math.hypot(x - 240, y - 165) < 72 + rand() * 20;
    rect(c, x, y, 7, 4, path ? road : i % 2 ? '#0001' : '#fff1');
    if (i % 9 === 0) rect(c, x, y, 3, 2, light);
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 17; i++) {
      const x = i * 31 - 10 + rand() * 14,
        y = rand() * 18 + j * 30;
      tree(x, y);
    }
  for (let i = 0; i < 14; i++) for (const x of [4 + rand() * 24, 450 + rand() * 24]) tree(x, 91 + i * 17);
  function tree(x, y) {
    rect(c, x - 7, y - 22, 15, 26, '#3d2933');
    rect(c, x - 5, y - 20, 5, 23, '#85573b');
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 15; k++) {
        const u = x + (rand() - 0.5) * (44 - j * 11) - 6,
          v = y - 24 - j * 13 + rand() * 10;
        rect(c, u, v, 13, 11, shade);
        rect(c, u, v - 2, 13, 8, leaf);
        rect(c, u + 1, v - 3, 6, 3, light);
      }
  }
  // Each border frames the same walkable arena, keeping replay geometry consistent.
  if (n === 1 || n === 4) {
    for (let i = 0; i < 2; i++) {
      const u = i * 445;
      rect(c, u, 0, 35, 300, n === 1 ? '#205681' : '#d54b26');
      for (let j = 0; j < 75; j++)
        rect(c, u + rand() * 26, rand() * 300, 8, 2, n === 1 ? '#70cfc8' : '#ffc542');
    }
  }
  if (n === 2 || n === 4)
    for (const u of [52, 110, 338, 395]) {
      for (let i = 0; i < 4; i++) {
        rect(c, u + i * 3, 75 - i * 16, 36 - i * 6, 16, shade);
        rect(c, u + i * 3, 75 - i * 16, 24 - i * 4, 14, leaf);
        rect(c, u + i * 3, 75 - i * 16, 20 - i * 4, 3, light);
      }
      rect(c, u + 12, 67, 10, 23, ink);
    }
  for (const x of [176, 291]) {
    rect(c, x, 61, 17, 42, shade);
    rect(c, x + 2, 61, 6, 42, road);
    rect(c, x - 3, 59, 23, 7, ink);
    rect(c, x + 4, 43, 9, 15, gold);
    glow(c, x + 8, 50, 24);
  }
}
export function actor(c, x, y, color, dir, step, hero = false, scale = 1, role = '', clock = 0) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (dir === 'left') c.scale(-1, 1);
  // Snap both edges to the pixel grid so reduced sprites keep crisp outlines.
  const px = (v) => Math.round(v * scale);
  const r = (u, v, w, h, tint) =>
    rect(c, px(u), px(v), Math.max(1, px(u + w) - px(u)), Math.max(1, px(v + h) - px(v)), tint);
  const side = dir === 'right' || dir === 'left';
  // Soft grounded contact shadow
  c.fillStyle = 'rgba(18,10,20,0.42)';
  c.beginPath();
  c.ellipse(0, px(-1), px(12), px(4), 0, 0, Math.PI * 2);
  c.fill();
  const breathe = !step && Math.sin(clock * 0.004 + x * 0.1) > 0.35 ? -1 : 0;
  for (let i = -1; i <= 1; i += 2) r(i * 5 - 3, -8, 6, 8 - (i * step > 0 ? 3 : 0), ink);
  c.translate(0, step ? -1 : breathe);
  r(-10, -20, 21, 14, ink);
  r(-8, -18, 17, 10, color);
  r(-8, -11, 17, 2, gold);
  r(-12, -33, 24, 16, ink);
  r(-9, -35, 18, 21, ink);
  if (dir !== 'up') {
    r(side ? -3 : -8, -28, side ? 14 : 17, 11, '#ffca90');
    for (const i of side ? [6] : [-5, 4]) r(i, -25, 2, 4, ink);
    r(0, -18, 3, 1, '#bd664d');
  }
  r(-12, -34, 24, 5, color);
  r(-8, -37, 15, 6, color);
  // Sleeves, highlights, hair and a travelling cloak.
  r(-10, -18, 3, 7, '#904827');
  r(-10, -11, 4, 3, '#e7a263');
  r(8, -17, 3, 7, '#593749');
  r(8, -11, 3, 3, '#f1b475');
  r(-6, -15, 2, 4, '#ffffff46');
  r(1, -15, 2, 2, gold);
  r(-9, -30, 13, 4, '#482538');
  r(-9, -27, 4, 4, '#482538');
  r(-11, -20, 3, 5, '#46253a');
  r(-11, -32, 4, 3, '#775043');
  if (dir === 'up') {
    r(-8, -26, 16, 6, '#392335');
    r(-5, -21, 10, 5, '#482539');
    r(-4, -17, 8, 4, '#2e2135');
  }
  if (!hero) {
    r(-8, -36, 16, 2, '#ffefbf77');
    r(5, -32, 3, 3, gold);
  }
  // Bespoke per-NPC silhouette accents & props
  if ((role === 'Auren' || color === '#7760ae') && dir === 'down') {
    r(-7, -20, 14, 5, '#eacbab');
    r(-4, -15, 8, 4, '#fbebbf');
    r(-9, -25, 3, 6, '#ded5c6');
    r(7, -25, 3, 6, '#ded5c6');
    // Book held at side
    r(9, -16, 6, 8, '#3b2436');
    r(10, -15, 4, 6, '#f4dfb0');
  } else if (role === 'Lyra') {
    r(-9, -19, 18, 3, '#79f0cb');
    r(8, -14, 5, 5, '#3b826d');
    r(10, -13, 1, 3, '#fff9de');
    r(9, -12, 3, 1, '#fff9de');
  } else if (role === 'Bram') {
    r(-7, -18, 14, 9, '#5e3528');
    r(9, -24, 3, 13, '#6e402a');
    r(7, -27, 7, 5, '#99a8bd');
  } else if (role === 'Hana') {
    r(-10, -37, 20, 4, '#fff4dc');
    r(-6, -16, 12, 7, '#fff2d6');
    r(9, -22, 3, 12, '#c9884a');
  } else if (role === 'Milo') {
    r(-13, -32, 26, 3, '#f2b84b');
    r(9, -15, 6, 5, '#ffcf5c');
  } else if (role === 'Kael') {
    r(-10, -21, 20, 4, '#a63838');
    r(-11, -18, 4, 5, '#9ab2c4');
    r(8, -18, 4, 5, '#9ab2c4');
  } else if (role === 'Minh') {
    r(-8, -33, 16, 4, '#ffca6b');
    r(9, -12, 4, 3, '#ffe49e');
  } else if (role === 'Mother') {
    r(-10, -35, 20, 4, '#e6b27c');
    r(-6, -18, 12, 8, '#f0a69e');
    r(9, -18, 5, 7, '#ffcf6b');
    glow(c, px(11), px(-15), px(12), '#ffcb5e');
  } else if (role === 'Sori') {
    r(-13, -34, 26, 3, '#d9b56a');
    r(-8, -37, 16, 3, '#eed18a');
    r(9, -16, 5, 5, '#f46d3d');
  }
  if (hero) {
    r(-16, -32, 32, 4, ink);
    r(-14, -33, 28, 3, gold);
    r(-10, -36, 20, 4, '#bc703b');
    r(-6, -39, 12, 4, gold);
    r(-12, -18, 23, 4, '#fd973f');
    r(-11, -14, 3, 7, '#cd4936');
    r(-4, -36, 4, 2, '#fff8c4');
    r(7, -32, 3, 3, '#de4735');
  }
  c.restore();
}

export function drawAct2Boss(c, u, v, region, size, clock = 0) {
  c.save();
  c.translate(Math.round(u), Math.round(v - size * 0.52));
  const bob = Math.sin(clock * 0.004) * 3;
  c.translate(0, Math.round(bob));
  if (region === 5) {
    // Moonlit Stag
    glow(c, 0, -4, size * 0.55, '#c99cff');
    rect(c, -16, -10, 32, 20, '#2a1d42');
    rect(c, -14, -8, 28, 16, '#8763c2');
    rect(c, -22, -20, 14, 14, '#cbb2ff');
    rect(c, -26, -32, 4, 14, '#ffe9a3');
    rect(c, -14, -34, 4, 16, '#ffe9a3');
    rect(c, -18, -16, 3, 3, '#ffffff');
    for (const lx of [-12, -4, 6, 12]) rect(c, lx, 8, 4, 14, '#4e3678');
  } else if (region === 6) {
    // Lantern Whale
    glow(c, 0, 0, size * 0.62, '#62d9f0');
    rect(c, -26, -12, 52, 24, '#123047');
    rect(c, -24, -10, 48, 20, '#276d8f');
    rect(c, -18, 2, 36, 6, '#96dce8');
    rect(c, 22, -16, 10, 14, '#276d8f');
    rect(c, -18, -18, 6, 8, '#ffcf5c');
    rect(c, -2, -20, 6, 9, '#ffe28a');
    rect(c, 12, -18, 6, 8, '#ffcf5c');
    rect(c, -20, -2, 3, 3, '#fff7cc');
  } else {
    // Echo of Stillness
    glow(c, 0, -4, size * 0.6, '#7af5d8');
    rect(c, -18, -26, 36, 48, '#10162c');
    rect(c, -14, -22, 28, 38, '#28335e');
    rect(c, -10, -14, 20, 14, '#0c1021');
    rect(c, -6, -10, 4, 4, '#9effea');
    rect(c, 2, -10, 4, 4, '#9effea');
    rect(c, -4, 6, 8, 12, '#ffe082');
    glow(c, 0, 12, 16, '#ffcb5c');
  }
  c.restore();
}

export function homeDecorOverlay(c, decor = 0, clock = 0) {
  if (decor === 1) {
    // Garden vines & warm blossoms along the walls
    const pts = [[110, 68], [160, 56], [320, 56], [372, 68], [120, 232], [360, 232]];
    for (const [x, y] of pts) {
      rect(c, x - 5, y - 3, 10, 6, '#2e6f40');
      rect(c, x - 3, y - 5, 6, 10, '#4ea946');
      rect(c, x - 2, y - 2, 4, 4, '#ff98b6');
      rect(c, x - 1, y - 1, 2, 2, '#fff1b8');
    }
  } else if (decor === 2) {
    // Festival lantern garlands
    for (let i = 0; i < 6; i++) {
      const x = 112 + i * 51;
      const y = 44 + Math.round(Math.sin(i * 0.9) * 8) + Math.round(Math.sin(clock * 0.003 + i) * 1.5);
      rect(c, x - 4, y - 5, 8, 10, '#bd4824');
      rect(c, x - 2, y - 3, 4, 6, '#ffeb9e');
      glow(c, x, y, 22, '#ffbc54');
    }
  }
}

export function villageEvolution(c, p, clock = 0) {
  const choices = p.choices || [];
  const lightCount = choices.filter((v) => v === 'light').length;
  const listenCount = choices.filter((v) => v === 'listen').length;

  // 'light' choices hang warm lantern festoons around the plaza
  const festoons = [
    [205, 148], [248, 142], [295, 140], [345, 142], [435, 148], [468, 152],
  ];
  for (let i = 0; i < Math.min(festoons.length, lightCount * 2); i++) {
    const [u, v] = festoons[i];
    const sway = Math.round(Math.sin(clock * 0.002 + i) * 1.2);
    rect(c, u + sway - 3, v - 4, 7, 8, '#a64222');
    rect(c, u + sway - 2, v - 3, 5, 6, '#ffea9c');
    glow(c, u + sway, v, 20, '#ffbd4d');
  }

  // 'listen' choices bring night flowers & a peaceful wolf cub by the Life Tree
  if (listenCount >= 1) {
    const wx = 368, wy = 186;
    rect(c, wx - 7, wy - 4, 14, 7, '#2d3a45');
    rect(c, wx - 6, wy - 3, 12, 5, '#7c8f99');
    rect(c, wx - 8, wy - 6, 6, 5, '#9ab0ba');
    rect(c, wx - 7, wy - 5, 1, 2, '#1c242b');
    for (let i = 0; i < Math.min(8, listenCount * 2); i++) {
      const fx = 344 + i * 16;
      const fy = 192 + (i % 2) * 8;
      rect(c, fx - 1, fy - 1, 3, 3, i % 2 ? '#8effc8' : '#ffe59c');
      glow(c, fx, fy, 7, '#75f5bc');
    }
  }
}


// Draw the tree and garden once per change in the player's milestones.
function lifeTree(c, x, y, blooms, mature) {
  const rand = random(711);
  const r = mature ? 32 : 20 + Math.min(9, blooms);
  rect(c,x-16,y-2,32,4,'#152a3680');
  rect(c,x-6,y-31,12,31,'#41263a');
  rect(c,x-4,y-29,6,28,'#ac6037');
  for (const side of [-1,1]) {
    for(let i=0;i<7;i++) {
      rect(c,x-2+side*i*2,y-12-i*2,5,5,'#663447');
      rect(c,x-2+side*i*2,y-6+i,5,3,'#855333');
    }
  }
  // Layer small leaf clusters from shadow to sunlit tips on the village pixel grid.
  const palette = ['#102f39','#154843','#1b6754','#2c8651','#4ea946','#89cb44','#c8df59'];
  for (const [dx,dy,scale] of [[-.58,-24,.64],[.58,-25,.63],[0,-30,.84],[-.22,-39,.68],[.18,-44,.52]]) {
    const u=x+r*dx, v=y+dy, size=r*scale;
    for(let layer=0;layer<3;layer++) {
      for(let j=0;j<65;j++){
        const a=rand()*Math.PI*2, d=Math.sqrt(rand())*size;
        const cx=Math.round(u+Math.cos(a)*d), cy=Math.round(v+Math.sin(a)*d*.68-layer*2);
        const light=Math.min(5,Math.max(0,Math.floor(layer+1.35-(cy-v)/size*2.7-(cx-u)/size+rand())));
        rect(c,cx-3,cy-1,7,4,palette[Math.max(0,light-1)]);
        rect(c,cx-2,cy-2,5,4,palette[light]);
        rect(c,cx-2,cy-2,2,1,palette[light+1]);
      }
    }
  }
  for(const sign of [-1,1]) {
    const u=x+sign*15;
    rect(c,u,y-20,1,10,'#59343a');
    rect(c,u-2,y-14,5,6,'#bc5b32');
    rect(c,u-1,y-13,3,4,'#fff2a2');
    glow(c,u,y-11,10);
  }
  for(let i=0;i<Math.min(20,blooms);i++){
    const u=x+(rand()-.5)*r*1.8, v=y-23-rand()*22;
    rect(c,u-3,v-1,7,3,'#ff8f99');
    rect(c,u-1,v-3,3,7,'#ffccd0');
    rect(c,u-1,v-1,3,3,gold);
  }
}
export function wellnessScene(c, room, p) {
  const garden = room === 'garden';
  if (garden) wilderness(c,1);
  lifeTree(c,garden?240:396,garden?109:169,p.blooms||0,garden||p.gardenLight);
  if (p.activeDays && !garden) {
    for(const x of [112,157]){
      rect(c,x-3,119,7,9,gold);
      glow(c,x,122,19);
    }
  }
  if (garden || p.activeDays>=3) {
    const rand=random(573);
    for(let i=0;i<(garden?190:24);i++){
      const u=(garden?240:304)+(i%2?1:-1)*(garden?76+rand()*107:33+rand()*34);
      const v=garden?104+rand()*173:321+rand()*25;
      rect(c,u,v,2,6,'#306c49');
      rect(c,u-2,v,6,2,i%3?'#ff94b2':'#fcc860');
      rect(c,u,v-2,2,6,'#fff2be');
    }
  }
}
