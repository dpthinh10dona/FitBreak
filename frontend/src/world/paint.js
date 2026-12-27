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
    // Mist Harbor: wide dark lantern pier stretching over misty sea
    for (let y = 0; y < 300; y += 6) {
      rect(c, 0, y, 480, 6, y < 120 ? '#12263a' : '#18374d');
      for (let i = 0; i < 6; i++) {
        rect(c, Math.floor(rand() * 440), y + 1, 24 + Math.floor(rand() * 34), 2, '#5fb5c933');
      }
    }
    // Pier pilings & edge framing
    rect(c, 42, 82, 396, 208, '#231614');
    rect(c, 46, 84, 388, 202, '#32211d');
    for (let y = 86; y < 284; y += 10) {
      rect(c, 48, y, 384, 8, y % 20 ? '#6e4735' : '#5e3c2d');
      rect(c, 48, y, 384, 2, '#9c6e50');
    }
    // Subtle wooden rail posts flanking playable edge
    for (const x of [44, 428]) {
      rect(c, x, 82, 8, 206, '#3a2520');
      rect(c, x + 2, 82, 3, 206, '#7a523c');
    }
    for (const x of [52, 416]) {
      for (const y of [104, 184, 260]) {
        rect(c, x, y - 14, 12, 22, '#2a1a18');
        rect(c, x + 2, y - 10, 8, 8, '#ffd470');
        glow(c, x + 6, y - 6, 34, '#ffbd54');
      }
    }
    return;
  }
  if (n === 7) {
    // Starrest Ridge: starlit peak with soft green aurora bands
    rect(c, 0, 0, 480, 86, '#0a0f26');
    for (let i = 0; i < 90; i++) {
      rect(c, rand() * 480, rand() * 78, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? '#d8e8ff' : '#ffe89e');
    }
    for (let i = 0; i < 8; i++) {
      const x = 30 + i * 56;
      glow(c, x, 46 + Math.sin(i) * 12, 48, i % 2 ? '#59ffc6' : '#85a8ff');
    }
    rect(c, 0, 82, 480, 218, '#1b2645');
    rect(c, 0, 82, 480, 3, '#4c669e');
    for (let i = 0; i < 340; i++) {
      const x = rand() * 480;
      const y = 85 + rand() * 213;
      const center = Math.hypot(x - 240, y - 178) < 110;
      rect(c, x, y, 9, 5, center ? '#3a4c78' : '#26345c');
      if (i % 11 === 0) rect(c, x, y, 3, 2, '#9cecff');
    }
    for (const x of [96, 384]) {
      rect(c, x - 3, 82, 7, 26, '#23283d');
      rect(c, x - 4, 76, 9, 9, '#ffdf88');
      glow(c, x, 80, 34, '#8ff5e8');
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
const shiftHexCache = new Map();
function shiftHex(hex, amt) {
  if (!hex || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) return hex || '#888888';
  const key = `${hex}:${amt}`;
  const cached = shiftHexCache.get(key);
  if (cached !== undefined) return cached;
  const full =
    hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex;
  const n = parseInt(full.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) + amt);
  const g = clamp(((n >> 8) & 255) + amt);
  const b = clamp((n & 255) + amt);
  const out = `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  shiftHexCache.set(key, out);
  return out;
}

// Crisp 2x sub-pixel 16-bit JRPG sprite renderer.
// Internal coordinates map at 0.5x logical (1 device px per unit at SCALE=2).
export function actor(c, x, y, color, dir, step, hero = false, scale = 1, role = '', clock = 0) {
  const oInk = '#18101c';
  const mid = color || '#4c74a8';
  const dark = shiftHex(mid, -34);
  const deep = shiftHex(mid, -56);
  const hi = shiftHex(mid, 38);
  const rim = '#fff0c46b';
  const skin = role === 'Auren' ? '#f5c79e' : '#ffcf98';
  const skinShade = '#dc976c';
  const blush = '#eb927c88';
  const hairBase =
    role === 'Auren'
      ? '#dcd5cc'
      : role === 'Lyra'
        ? '#2d6e5e'
        : role === 'Bram'
          ? '#643225'
          : role === 'Hana'
            ? '#703e2f'
            : role === 'Milo'
              ? '#5c3c29'
              : role === 'Kael'
                ? '#2f3342'
                : role === 'Minh'
                  ? '#3f2826'
                  : role === 'Mother'
                    ? '#8a4c38'
                    : role === 'Sori'
                      ? '#2e2438'
                      : role === 'Visitor'
                        ? '#4c4657'
                        : role === 'Linh'
                          ? '#6b3c28'
                          : role === 'Tung'
                            ? '#2a2630'
                            : role === 'Nam'
                              ? '#c8ccd6'
                              : role === 'Khoi'
                                ? '#7d4a2a'
                                : role === 'Mai'
                                  ? '#2c355c'
                                  : '#4b2a32';
  const hairDark = shiftHex(hairBase, -28);
  const hairHi = shiftHex(hairBase, 34);
  const mini = role === 'Minh';
  const s = scale * (mini ? 0.88 : 1);

  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (dir === 'left') c.scale(-1, 1);
  // Half-scale so integer coords render crisp 1px edges at canvas SCALE=2
  c.scale(0.5, 0.5);

  const px = (v) => Math.round(v * s);
  const r = (u, v, w, h, tint) =>
    rect(c, px(u), px(v), Math.max(1, px(u + w) - px(u)), Math.max(1, px(v + h) - px(v)), tint);

  const side = dir === 'right' || dir === 'left';
  const up = dir === 'up';
  const down = !side && !up;
  const move = Math.sign(step || 0);
  const stride = move ? (move > 0 ? 4 : -4) : 0;
  const bob = move ? -2 : Math.sin(clock * 0.004 + x * 0.1) > 0.35 ? -1 : 0;
  const blink = !up && clock > 0 && Math.floor((clock + x * 73) / 3800) !== Math.floor((clock + x * 73 - 120) / 3800);
  const sway = move ? -move * 2 : 0;

  // Grounded elliptical shadow
  c.fillStyle = 'rgba(18,10,20,0.44)';
  c.beginPath();
  c.ellipse(0, px(-1), px(22), px(7), 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(12,6,16,0.28)';
  c.beginPath();
  c.ellipse(0, px(-1), px(14), px(4), 0, 0, Math.PI * 2);
  c.fill();

  // Legs & leather boots with distinct walk swing
  const leftLift = move > 0 ? 4 : 0;
  const rightLift = move < 0 ? 4 : 0;
  const lx = side ? -8 + stride : -12;
  const rx = side ? 2 - stride : 2;
  const ly = -14 - leftLift;
  const ry = -14 - rightLift;
  // Back leg first in side view
  const drawBoot = (bx, by, tone) => {
    r(bx - 1, by - 2, 12, 16, oInk);
    r(bx + 1, by, 8, 6, deep);
    r(bx + 1, by + 5, 8, 7, tone);
    r(bx + 1, by + 5, 4, 2, '#9e6947');
    r(bx + 1, by + 11, 9, 2, '#2d1c24');
  };
  drawBoot(lx, ly, '#523026');
  drawBoot(rx, ry, '#5e382b');

  c.translate(0, px(bob));

  // Rear flowing cloak / cape tail
  r(-18 + sway, -38, 36, 26, oInk);
  r(-16 + sway, -36, 32, 22, deep);
  r(-14 + sway, -34, 12, 18, dark);
  r(-14 + sway, -18, 28, 3, shiftHex(deep, -10));

  // Torso tunic & layered cloak shoulders
  r(-19, -41, 38, 27, oInk);
  r(-17, -39, 34, 22, dark);
  r(-15, -39, 30, 19, mid);
  // Lit upper-left chest shading & right shadow fold
  r(-15, -39, 13, 14, hi);
  r(7, -38, 8, 18, dark);
  r(-15, -39, 30, 2, rim);
  // Vertical fabric folds
  r(-7, -32, 2, 12, dark);
  r(5, -32, 2, 12, deep);
  // Gold belt, buckle & side pouch
  r(-17, -23, 34, 5, '#2f1a24');
  r(-16, -22, 32, 3, '#6b3b28');
  r(-4, -23, 8, 5, oInk);
  r(-2, -22, 4, 3, '#ffda78');
  r(-1, -22, 2, 1, '#fff8d4');
  if (!up) {
    r(-13, -21, 5, 5, '#8c5330');
    r(-12, -20, 3, 2, '#d18e54');
  }

  // Collar / brass cloak clasp
  if (down) {
    r(-10, -40, 20, 5, shiftHex(mid, 24));
    r(-3, -38, 6, 4, '#ffd46b');
    r(-2, -37, 2, 2, '#fff8d4');
  } else if (up) {
    r(-12, -40, 24, 6, dark);
    r(-10, -39, 20, 2, hi);
  }

  // Swinging sleeves & hands
  const lArmY = -36 + (move > 0 ? 3 : move < 0 ? -2 : 0);
  const rArmY = -36 + (move < 0 ? 3 : move > 0 ? -2 : 0);
  const drawArm = (ax, ay, mainTone, shadeTone) => {
    r(ax - 1, ay - 1, 9, 17, oInk);
    r(ax, ay, 7, 10, shadeTone);
    r(ax, ay, 5, 8, mainTone);
    r(ax + 1, ay + 1, 2, 4, hi);
    r(ax, ay + 9, 7, 3, '#f0b868');
    r(ax + 1, ay + 12, 5, 4, skin);
    r(ax + 1, ay + 12, 2, 2, '#ffe8c2');
  };
  if (side) {
    drawArm(-3 + (move ? -stride : 0), lArmY, mid, dark);
  } else {
    drawArm(-22, lArmY, mid, dark);
    drawArm(15, rArmY, dark, deep);
  }

  // Head silhouette (crisp rounded 16-bit ink outline)
  r(-19, -68, 38, 29, oInk);
  r(-16, -71, 32, 34, oInk);
  r(-21, -64, 42, 21, oInk);

  if (up) {
    // Back of head & layered hair strands
    r(-17, -68, 34, 29, hairDark);
    r(-15, -69, 30, 24, hairBase);
    r(-13, -67, 22, 6, hairHi);
    r(-14, -67, 24, 2, rim);
    for (const hx of [-11, -3, 5, 11]) r(hx, -51, 4, 8, hairDark);
  } else {
    // Face plate
    const fx = side ? -6 : -15;
    const fw = side ? 24 : 30;
    r(fx, -61, fw, 22, skin);
    r(fx, -43, fw, 4, skinShade);
    if (side) {
      // Soft cheek & nose highlight
      r(fx + 17, -50, 4, 4, skin);
      r(fx + 10, -47, 5, 3, blush);
      // Single eye with crisp white eye-shine
      if (blink) {
        r(fx + 12, -52, 6, 2, oInk);
      } else {
        r(fx + 13, -55, 5, 8, oInk);
        r(fx + 14, -54, 2, 3, '#fff9ec');
        r(fx + 15, -49, 2, 2, '#5e456e');
      }
      r(fx + 12, -58, 6, 2, hairDark);
      r(fx + 14, -44, 4, 2, '#c87158');
    } else {
      // Cheek blush & subtle smile
      r(-13, -47, 5, 3, blush);
      r(8, -47, 5, 3, blush);
      r(-2, -44, 5, 2, '#be6b56');
      // Crisp 16-bit eyes with twin white eye-shine
      for (const ex of [-10, 5]) {
        if (blink) {
          r(ex, -51, 5, 2, oInk);
        } else {
          r(ex, -56, 5, 8, oInk);
          r(ex + 1, -55, 2, 3, '#fff9ec');
          r(ex + 2, -50, 2, 2, '#4a3d66');
        }
        r(ex - 1, -59, 6, 2, hairDark);
      }
    }

    // Hair bangs, side locks & multi-tone crown sheen
    r(-17, -69, 34, 12, hairDark);
    r(-15, -70, 30, 10, hairBase);
    r(-13, -69, 20, 4, hairHi);
    r(-13, -70, 22, 2, rim);
    if (side) {
      r(-17, -62, 12, 18, hairBase);
      r(-17, -62, 5, 16, hairDark);
      r(6, -61, 10, 5, hairBase);
      r(11, -59, 5, 5, hairDark);
    } else {
      // Layered bangs framing the forehead
      r(-17, -62, 6, 17, hairBase);
      r(11, -62, 6, 17, hairDark);
      r(-11, -61, 5, 5, hairBase);
      r(-2, -62, 6, 4, hairHi);
      r(5, -61, 6, 5, hairBase);
    }
  }

  // Bespoke silhouette accents, outfits & props for hero + all 10 NPCs
  if (role === 'Auren' || (color === '#7760ae' && !hero && !role)) {
    // Tall scholar cap with gold star sigil
    r(-18, -74, 36, 10, oInk);
    r(-16, -72, 32, 7, '#5c4694');
    r(-12, -80, 24, 9, oInk);
    r(-10, -78, 20, 6, '#7a5eb5');
    r(-8, -77, 10, 2, '#b9a2eb');
    r(-16, -67, 32, 3, gold);
    r(-2, -75, 4, 4, '#fff2b0');
    if (down) {
      // Flowing cream-silver sage beard & mustache
      r(-14, -47, 28, 8, '#cfc7bc');
      r(-12, -45, 24, 8, '#f0e7d8');
      r(-8, -38, 16, 7, '#fbf2e1');
      r(-4, -32, 8, 4, '#fff9eb');
      r(-11, -46, 22, 2, '#b8ae9e');
    }
    // Bound grimoire tome at side with brass corners
    r(16, -34, 13, 18, oInk);
    r(17, -33, 11, 16, '#4a233d');
    r(19, -31, 8, 12, '#f5e1b5');
    r(19, -29, 8, 1, '#9e6c45');
    r(19, -25, 8, 1, '#9e6c45');
    r(17, -33, 3, 3, gold);
    r(17, -20, 3, 3, gold);
  } else if (role === 'Lyra') {
    // Healer headband with emerald emblem
    r(-17, -66, 34, 5, '#edf8ef');
    r(-4, -67, 8, 7, oInk);
    r(-3, -66, 6, 5, '#34a883');
    r(-1, -65, 2, 3, '#fffde6');
    r(-2, -64, 4, 1, '#fffde6');
    if (down) {
      // Cream healer apron & sash
      r(-10, -34, 20, 14, '#eff7ee');
      r(-10, -34, 20, 3, '#72e3bf');
      r(-2, -29, 4, 6, '#39a381');
      r(-4, -27, 8, 2, '#39a381');
    }
    // Glowing mint medicine vial held at side
    r(17, -28, 10, 12, oInk);
    r(19, -31, 6, 4, '#d18d4e');
    r(18, -27, 8, 10, '#8af5df');
    r(18, -24, 8, 7, '#3cd1a3');
    r(19, -26, 2, 5, '#ffffff');
    glow(c, px(22), px(-22), px(14), '#6ef5cd');
  } else if (role === 'Bram') {
    // Banded leather headband
    r(-18, -66, 36, 5, '#9c3a2c');
    r(-16, -65, 32, 2, '#de684c');
    r(-17, -64, 4, 3, '#ffda78');
    if (down) {
      // Thick chestnut beard & riveted forge apron
      r(-14, -46, 28, 10, '#542a1e');
      r(-11, -43, 22, 6, '#783f2e');
      r(-13, -36, 26, 17, '#4d2b22');
      r(-11, -35, 22, 14, '#6e3d2d');
      r(-10, -34, 3, 3, '#c8d6e3');
      r(7, -34, 3, 3, '#c8d6e3');
    }
    // Heavy steel blacksmith hammer
    r(17, -50, 5, 32, '#593322');
    r(18, -48, 2, 28, '#9e623d');
    r(11, -56, 17, 11, oInk);
    r(12, -55, 15, 9, '#7a8a9e');
    r(13, -54, 13, 3, '#cdd9e6');
    r(12, -48, 15, 2, '#485263');
  } else if (role === 'Hana') {
    // Puffy crisp cream chef toque
    r(-19, -78, 38, 15, oInk);
    r(-17, -76, 34, 10, '#f0e2c8');
    r(-15, -80, 30, 8, '#fff7e6');
    r(-11, -79, 8, 4, '#ffffff');
    r(-16, -66, 32, 4, '#d96f62');
    if (down) {
      // Clean ruffled kitchen apron
      r(-11, -34, 22, 15, '#fff4df');
      r(-11, -34, 22, 3, '#e87d6b');
      r(-6, -27, 12, 5, '#edd9b8');
    }
    // Wooden soup ladle
    r(17, -46, 4, 28, '#8a522f');
    r(18, -44, 2, 24, '#cc8952');
    r(14, -49, 10, 7, oInk);
    r(15, -48, 8, 5, '#c9884a');
    r(16, -47, 4, 2, '#f5c782');
  } else if (role === 'Milo') {
    // Wide golden merchant beret with cobalt feather
    r(-22, -73, 44, 11, oInk);
    r(-20, -72, 40, 8, '#cf943a');
    r(-17, -75, 32, 7, '#f7c55c');
    r(-12, -74, 16, 3, '#ffea9c');
    r(12, -80, 6, 10, '#3a6db8');
    r(14, -81, 4, 7, '#7cb5ff');
    if (down) {
      // Trimmed brass-button vest
      r(-3, -36, 6, 15, '#f2ca5c');
      r(-2, -33, 2, 2, '#5c3c1b');
      r(-2, -28, 2, 2, '#5c3c1b');
    }
    // Overflowing gold coin pouch
    r(16, -30, 12, 12, oInk);
    r(17, -29, 10, 10, '#a86728');
    r(18, -28, 8, 4, '#ffd75e');
    r(20, -27, 3, 2, '#fff9d1');
  } else if (role === 'Kael') {
    // Disciplined captain brow strap & pauldrons
    r(-18, -66, 36, 4, '#9c3232');
    r(-16, -65, 16, 2, '#e35d52');
    r(-22, -41, 10, 10, oInk);
    r(-21, -40, 8, 8, '#7c92a6');
    r(-20, -39, 5, 3, '#dce8f2');
    r(12, -41, 10, 10, oInk);
    r(13, -40, 8, 8, '#6a7f94');
    r(14, -39, 5, 3, '#c9d9e6');
    if (down) {
      r(-16, -39, 32, 4, '#a63838');
    }
    // Tall guild halberd/spear held straight
    r(19, -62, 4, 54, '#593322');
    r(20, -60, 1, 50, '#a66b43');
    r(16, -72, 10, 14, oInk);
    r(17, -71, 8, 12, '#9eb3c4');
    r(18, -70, 3, 9, '#edf6ff');
    r(17, -59, 8, 3, gold);
  } else if (role === 'Minh') {
    // Cozy knitted amber cap with fluffy pom-pom
    r(-18, -75, 36, 12, oInk);
    r(-16, -73, 32, 9, '#d99138');
    r(-14, -76, 28, 6, '#f7c55c');
    r(-16, -66, 32, 3, '#fff0c4');
    r(-4, -82, 9, 8, '#fff7dc');
    r(-2, -80, 5, 4, '#ffffff');
    // Striped scarf
    r(-15, -40, 30, 5, '#e85d4a');
    r(-11, -39, 4, 3, '#fff2c4');
    r(-1, -39, 4, 3, '#fff2c4');
    r(9, -39, 4, 3, '#fff2c4');
    // Little paper star lantern held out
    r(16, -29, 10, 12, oInk);
    r(17, -28, 8, 10, '#ffcf5c');
    r(19, -26, 4, 6, '#fffce0');
    glow(c, px(21), px(-23), px(16), '#ffcf5c');
  } else if (role === 'Mother') {
    // Warm bun with peach blossom pin
    r(-9, -78, 18, 10, oInk);
    r(-7, -77, 14, 8, '#96543e');
    r(-5, -76, 8, 3, '#cc8460');
    r(5, -73, 7, 7, '#ff98b4');
    r(7, -71, 3, 3, '#fff4b8');
    if (down) {
      // Woven shawl & rose apron
      r(-16, -39, 32, 8, '#f0d8b6');
      r(-10, -32, 20, 13, '#f2a8a2');
      r(-10, -32, 20, 2, '#fff0d6');
    }
    // Glowing golden basket lantern
    r(16, -33, 12, 15, oInk);
    r(17, -32, 10, 13, '#c77a32');
    r(18, -30, 8, 9, '#ffe282');
    r(20, -28, 4, 5, '#fffde6');
    glow(c, px(22), px(-26), px(18), '#ffcb5e');
  } else if (role === 'Sori') {
    // Iconic woven conical bamboo hat (non la)
    r(-28, -68, 56, 7, oInk);
    r(-26, -67, 52, 5, '#caa054');
    r(-20, -73, 40, 7, oInk);
    r(-18, -72, 36, 5, '#e0ba6c');
    r(-12, -78, 24, 6, oInk);
    r(-10, -77, 20, 5, '#eed18a');
    r(-6, -81, 12, 5, '#fae4a6');
    r(-3, -81, 5, 2, '#fff9db');
    r(-26, -64, 52, 2, '#996d34');
    if (down) {
      // Crimson chin tie ribbon
      r(-10, -56, 2, 14, '#d94c4c');
      r(8, -56, 2, 14, '#d94c4c');
    }
    // Woven river fruit basket
    r(15, -29, 13, 12, oInk);
    r(16, -24, 11, 6, '#c48642');
    r(17, -28, 4, 4, '#f04f3e');
    r(21, -28, 4, 4, '#ffcf38');
    r(19, -27, 3, 2, '#fff4b8');
  } else if (role === 'Visitor') {
    // Fur collar & weathered traveler scarf
    r(-18, -42, 36, 8, oInk);
    r(-16, -40, 32, 5, '#d1d5de');
    r(-14, -40, 20, 2, '#f5f7fa');
    if (up) {
      // Traveler rucksack backpack
      r(-14, -40, 28, 22, oInk);
      r(-12, -38, 24, 18, '#6e4c32');
      r(-10, -36, 20, 5, '#9e704a');
      r(-3, -31, 6, 4, gold);
    }
    // Tall carved walking staff with cyan compass crystal tip
    r(19, -58, 4, 52, '#4d3224');
    r(20, -56, 1, 48, '#8c6244');
    r(16, -66, 10, 10, oInk);
    r(17, -65, 8, 8, '#3d9ec4');
    r(18, -64, 5, 5, '#8ef2ff');
    r(19, -63, 2, 2, '#ffffff');
    glow(c, px(21), px(-61), px(14), '#74ebff');
  } else if (role === 'Linh') {
    // Pink blossom hair clip in chestnut hair
    r(7, -69, 8, 8, oInk);
    r(8, -68, 6, 6, '#ff98b8');
    r(9, -67, 4, 4, '#ffd4e6');
    r(10, -66, 2, 2, '#ffe87c');
    if (down) {
      // Rose-aproned villager tunic
      r(-11, -34, 22, 15, '#e89ca8');
      r(-11, -34, 22, 3, '#fff0f2');
      r(-7, -28, 14, 5, '#d17b89');
      r(-6, -27, 12, 3, '#f7c6cf');
    }
    // Small wicker market basket held at side
    r(16, -31, 13, 13, oInk);
    r(17, -26, 11, 7, '#a86e37');
    r(18, -25, 9, 2, '#d99e57');
    r(18, -29, 4, 3, '#ff98b8');
    r(22, -29, 4, 3, '#ffe066');
    r(19, -33, 7, 3, '#7a4a24');
  } else if (role === 'Tung') {
    // Woven wide straw brim hat over dark hair
    r(-28, -67, 56, 7, oInk);
    r(-26, -66, 52, 5, '#cca154');
    r(-19, -74, 38, 8, oInk);
    r(-17, -73, 34, 6, '#e5c173');
    r(-12, -72, 18, 2, '#fff0ba');
    r(-18, -67, 36, 3, '#2d7a5e');
    if (down) {
      // Emerald fisherman vest & coiled rope sash
      r(-14, -38, 28, 16, '#286e54');
      r(-12, -37, 10, 14, '#3d9973');
      r(2, -37, 10, 14, '#1f5742');
      r(-3, -38, 6, 16, '#e8dcc0');
      r(-16, -23, 32, 4, '#c99b56');
      r(-14, -22, 28, 2, '#edd093');
    }
    // Bamboo fishing float charm at hip
    r(17, -29, 6, 10, oInk);
    r(18, -28, 4, 4, '#de5444');
    r(18, -24, 4, 4, '#fff2d6');
  } else if (role === 'Nam') {
    // Silver-grey elder hair bun with wooden hairpin
    r(-9, -78, 18, 10, oInk);
    r(-7, -77, 14, 8, '#b4b9c4');
    r(-5, -76, 8, 3, '#eef0f7');
    r(-13, -74, 26, 2, '#7d4d2f');
    r(11, -75, 4, 4, '#ffd46b');
    if (down) {
      // Cozy lavender-plum elder shawl
      r(-17, -40, 34, 10, oInk);
      r(-15, -39, 30, 8, '#7c5c8f');
      r(-13, -38, 20, 3, '#b596c9');
      r(-15, -32, 30, 2, '#e6d2f2');
    }
    // Woven market pouch at side
    r(16, -30, 11, 13, oInk);
    r(17, -29, 9, 11, '#9c6a3e');
    r(18, -28, 7, 4, '#d9ab72');
    r(20, -24, 3, 3, gold);
  } else if (role === 'Khoi') {
    // Ochre merchant headband with tousled warm brown hair tufts
    r(-19, -66, 38, 5, oInk);
    r(-17, -65, 34, 3, '#d99838');
    r(-15, -65, 18, 1, '#ffe08a');
    r(-18, -72, 6, 5, hairHi);
    r(10, -72, 6, 5, hairBase);
    if (up) {
      // Rolled canvas satchel across back
      r(-15, -38, 30, 12, oInk);
      r(-13, -36, 26, 8, '#c9b48a');
      r(-12, -35, 18, 3, '#ede0c0');
      r(-6, -36, 3, 8, '#6e4526');
      r(5, -36, 3, 8, '#6e4526');
    } else {
      // Rolled canvas satchel strap & side pack
      for (let i = 0; i < 5; i++) r(-11 + i * 4, -36 + i * 3, 4, 3, '#c9b48a');
      r(16, -30, 12, 12, oInk);
      r(17, -29, 10, 10, '#bfa87e');
      r(18, -28, 8, 3, '#ede0c0');
      r(20, -24, 4, 3, '#6e4526');
    }
  } else if (role === 'Mai') {
    // Deep indigo braided hair trailing down one side
    r(-18, -62, 6, 22, oInk);
    r(-17, -61, 4, 20, '#2c355c');
    r(-16, -57, 2, 4, '#5a6ca3');
    r(-16, -49, 2, 4, '#5a6ca3');
    r(-17, -42, 4, 3, '#7ce0f5');
    // Sky-teal weaver scarf trailing gently in the breeze
    const scarfSway = Math.round(Math.sin(clock * 0.005) * 2) + sway;
    r(-16, -41, 32, 6, oInk);
    r(-15, -40, 30, 4, '#3fa3b8');
    r(-13, -39, 14, 2, '#9ceeff');
    r(-23 + scarfSway, -37, 8, 16, oInk);
    r(-21 + scarfSway, -36, 5, 14, '#358da3');
    r(-20 + scarfSway, -35, 2, 10, '#85e3f5');
    // Tiny glowing lantern charm at side
    r(17, -29, 8, 11, oInk);
    r(18, -28, 6, 9, '#d97834');
    r(19, -27, 4, 7, '#fff2b0');
    glow(c, px(21), px(-23), px(12), '#ffcf6e');
  }

  if (hero) {
    // Iconic adventurer broad-brimmed hat with gold band & crimson feather
    r(-28, -67, 56, 8, oInk);
    r(-26, -66, 52, 6, '#e0a943');
    r(-24, -65, 48, 3, '#ffd46e');
    r(-20, -76, 40, 11, oInk);
    r(-18, -74, 36, 8, '#a65c2e');
    r(-16, -77, 32, 6, '#c77a3c');
    r(-12, -79, 24, 5, '#e8a84a');
    r(-8, -78, 12, 2, '#fff5bf');
    r(-18, -67, 36, 3, '#f7cd60');
    // Crimson feather tucked into right band
    r(12, -75, 6, 10, oInk);
    r(13, -74, 4, 8, '#de4735');
    r(14, -73, 2, 4, '#ff9878');
    // Flowing amber-red scarf & fluttering tail
    r(-17, -41, 34, 6, oInk);
    r(-16, -40, 32, 4, '#fd973f');
    r(-14, -39, 14, 2, '#ffda8a');
    r(-22 + sway, -37, 8, 15, oInk);
    r(-20 + sway, -36, 5, 13, '#d44c37');
    r(-19 + sway, -35, 2, 9, '#ff8e52');
    // Diagonal leather adventurer strap
    if (down) {
      for (let i = 0; i < 6; i++) r(-11 + i * 3, -36 + i * 3, 4, 3, '#693924');
    }
  } else if (!role) {
    // Generic peer adventurer rim highlight & brass pin
    r(-14, -71, 28, 3, '#ffefbf77');
    r(8, -66, 5, 5, gold);
  }
  c.restore();
}

// Crisp pixel oak-and-brass diorama border around contain-fitted 480x300 rooms.
export function drawInteriorFrame(c, w = 480, h = 300) {
  const r = (x, y, bw, bh, tint) => rect(c, x, y, bw, bh, tint);
  // Outer ink edge
  r(0, 0, w, 2, '#120b07');
  r(0, h - 2, w, 2, '#120b07');
  r(0, 0, 2, h, '#120b07');
  r(w - 2, 0, 2, h, '#120b07');
  // Oak bevel body
  r(2, 2, w - 4, 4, '#5a3520');
  r(2, h - 6, w - 4, 4, '#3d2214');
  r(2, 2, 4, h - 4, '#4d2d1b');
  r(w - 6, 2, 4, h - 4, '#381e12');
  // Subtle wood highlight edge
  r(3, 2, w - 6, 1, '#8c5a37');
  r(2, 3, 1, h - 6, '#7a4b2c');
  // Inner brass trim frame
  r(6, 6, w - 12, 1, '#c99750');
  r(6, 7, w - 12, 1, '#ffe08a99');
  r(6, h - 8, w - 12, 1, '#9c6e32');
  r(6, h - 7, w - 12, 1, '#c99750');
  r(6, 6, 1, h - 12, '#c99750');
  r(w - 7, 6, 1, h - 12, '#a37636');
  // Inner ink lip separating border from room artwork
  r(8, 8, w - 16, 1, '#120b07cc');
  r(8, h - 9, w - 16, 1, '#120b07cc');
  r(8, 8, 1, h - 16, '#120b07cc');
  r(w - 9, 8, 1, h - 16, '#120b07cc');

  // Corner brass plates with stepped pixel rivets
  const corners = [
    [1, 1],
    [w - 13, 1],
    [1, h - 13],
    [w - 13, h - 13],
  ];
  for (const [cx, cy] of corners) {
    r(cx, cy, 12, 12, '#120b07');
    r(cx + 1, cy + 1, 10, 10, '#8f6229');
    r(cx + 1, cy + 1, 10, 2, '#ffe08a');
    r(cx + 1, cy + 1, 2, 10, '#e8bc68');
    r(cx + 3, cy + 3, 6, 6, '#b8833c');
    r(cx + 4, cy + 4, 4, 4, '#6e471a');
    r(cx + 5, cy + 5, 2, 2, '#ffe89c');
  }
  // Midpoint brass clasps along top & sides
  for (const [mx, my, mw, mh] of [
    [Math.round(w / 2) - 8, 1, 16, 7],
    [Math.round(w / 2) - 8, h - 8, 16, 7],
    [1, Math.round(h / 2) - 8, 7, 16],
    [w - 8, Math.round(h / 2) - 8, 7, 16],
  ]) {
    r(mx, my, mw, mh, '#120b07');
    r(mx + 1, my + 1, mw - 2, mh - 2, '#c99750');
    r(mx + 1, my + 1, mw - 2, 2, '#ffe08a');
    r(mx + Math.floor(mw / 2) - 1, my + Math.floor(mh / 2) - 1, 2, 2, '#5c3a14');
  }
}

export function drawAct2Boss(c, u, v, region, size, clock = 0) {
  const s = (size || 72) / 72;
  const bob = Math.sin(clock * 0.004) * 2.5;
  c.save();
  c.translate(Math.round(u), Math.round(v));
  c.scale(s, s);
  const r = (x, y, w, h, color) => rect(c, x, y, w, h, color);

  if (region === 5) {
    // Moonlit Stag — anchored with hooves at y=0
    glow(c, 0, -34, 44, '#c99cff');
    c.translate(0, Math.round(bob * 0.6));
    // Tail tuft
    r(18, -36, 7, 6, ink);
    r(19, -35, 5, 4, '#ebd9ff');
    // Hind & front legs
    for (const [lx, shade] of [[-13, '#4e3678'], [-6, '#654996'], [7, '#4e3678'], [14, '#654996']]) {
      r(lx - 1, -20, 7, 20, ink);
      r(lx, -19, 5, 16, shade);
      r(lx, -19, 2, 14, '#9b7ed4');
      r(lx, -4, 5, 4, '#241a33');
    }
    // Body silhouette & multi-tone violet coat
    r(-20, -40, 42, 23, ink);
    r(-18, -38, 38, 19, '#6c4ca6');
    r(-17, -37, 36, 8, '#9575cf');
    r(-15, -36, 18, 4, '#cbb2ff');
    r(-16, -24, 34, 4, '#4c3478');
    // Glowing moon-rune saddle mark
    r(-5, -34, 10, 8, '#ffe699');
    r(-3, -32, 6, 4, '#4c3478');
    // Fluffy chest ruff
    r(-22, -39, 10, 14, ink);
    r(-21, -38, 8, 12, '#e6d4ff');
    r(-19, -35, 5, 8, '#fff5ff');
    // Neck & head
    r(-24, -52, 13, 18, ink);
    r(-22, -50, 9, 14, '#8763c2');
    r(-29, -56, 18, 12, ink);
    r(-27, -54, 14, 8, '#bfa6f5');
    r(-28, -50, 5, 4, '#e6d4ff');
    // Eye & nose
    r(-24, -51, 3, 3, '#fff9d6');
    r(-28, -48, 2, 2, '#1c122b');
    // Ear
    r(-16, -59, 5, 6, ink);
    r(-15, -58, 3, 4, '#cbb2ff');
    // Branching golden antlers
    for (const ax of [-22, -14]) {
      r(ax - 1, -72, 5, 17, ink);
      r(ax, -71, 3, 15, '#ffcf6e');
      r(ax, -71, 1, 12, '#fff5b8');
      r(ax - 5, -67, 5, 4, ink);
      r(ax - 4, -66, 3, 2, '#ffe9a3');
      r(ax + 3, -63, 6, 4, ink);
      r(ax + 4, -62, 4, 2, '#ffe9a3');
      r(ax - 4, -75, 4, 4, '#fff8c8');
    }
    // Crisp upper-left rim specular highlights & glowing eye/rune pops
    r(-17, -37, 22, 2, '#f2e6ff');
    r(-27, -54, 10, 2, '#f7f0ff');
    r(-24, -51, 2, 2, '#ffffff');
    r(-4, -33, 8, 2, '#fff7c4');
    r(-20, -38, 3, 2, '#ffffff');
    glow(c, -17, -68, 18, '#ffe9a6');
  } else if (region === 6) {
    // Lantern Whale — majestic hovering whale above y=-6
    glow(c, 0, -28, 48, '#62d9f0');
    c.translate(0, Math.round(-6 + bob));
    // Tail fluke
    r(22, -32, 13, 14, ink);
    r(24, -30, 9, 10, '#1f5a78');
    r(26, -34, 10, 7, ink);
    r(27, -33, 8, 5, '#3b8db0');
    r(27, -33, 5, 2, '#9ceeff');
    r(26, -21, 10, 7, ink);
    r(27, -20, 8, 5, '#194a63');
    // Dorsal fin
    r(-4, -44, 14, 9, ink);
    r(-2, -42, 10, 7, '#276d8f');
    r(0, -41, 6, 3, '#7ce0f5');
    r(0, -41, 3, 1, '#e6ffff');
    // Main whale body
    r(-30, -38, 56, 30, ink);
    r(-28, -36, 52, 26, '#1f5d7d');
    r(-26, -35, 48, 12, '#3483a6');
    r(-22, -34, 34, 5, '#78d4e8');
    // Crisp upper-left rim highlights
    r(-26, -35, 28, 2, '#d8fbff');
    r(-22, -34, 10, 1, '#ffffff');
    // Pale ribbed belly
    r(-26, -18, 46, 8, '#8edbe8');
    r(-24, -15, 42, 4, '#cef4fa');
    for (let rx = -20; rx <= 14; rx += 7) r(rx, -18, 1, 7, '#4fa0b8');
    // Side flipper
    r(-10, -14, 18, 10, ink);
    r(-8, -12, 14, 6, '#1e5775');
    r(-6, -11, 10, 3, '#63c5de');
    r(-6, -11, 4, 1, '#d8fbff');
    // Glowing eye & gentle smile
    r(-22, -26, 5, 5, ink);
    r(-21, -25, 3, 3, '#fff6cc');
    r(-21, -25, 1, 1, '#ffffff');
    r(-28, -21, 8, 2, '#102e40');
    // Three glowing dorsal lanterns hanging from small brass posts
    for (const [lx, ly] of [[-18, -46], [-2, -49], [14, -45]]) {
      r(lx + 1, ly + 8, 2, 5, ink);
      r(lx - 2, ly - 1, 8, 10, ink);
      r(lx - 1, ly, 6, 8, '#c95c26');
      r(lx, ly + 1, 4, 6, '#ffe99c');
      r(lx + 1, ly + 2, 2, 3, '#ffffff');
      glow(c, lx + 2, ly + 4, 15, '#ffd466');
    }
  } else {
    // Echo of Stillness — floating hooded spirit guardian
    glow(c, 0, -34, 46, '#7af5d8');
    c.translate(0, Math.round(-4 + bob));
    // Orbiting starlight halo
    for (let i = 0; i < 6; i++) {
      const a = clock * 0.002 + (i * Math.PI * 2) / 6;
      const hx = Math.round(Math.cos(a) * 26);
      const hy = Math.round(-48 + Math.sin(a) * 7);
      r(hx - 2, hy - 2, 4, 4, i % 2 ? '#ffe99c' : '#8efce4');
      r(hx - 1, hy - 1, 2, 2, '#ffffff');
    }
    // Floating tattered cloak tails
    for (const [cx, h] of [[-16, 12], [-8, 15], [2, 15], [10, 11]]) {
      r(cx - 1, -10, 8, h, ink);
      r(cx, -10, 6, h - 2, '#1d274d');
      r(cx + 1, -10, 2, h - 4, '#5072bd');
    }
    // Main layered cloak body
    r(-22, -56, 44, 48, ink);
    r(-20, -54, 40, 44, '#1b2447');
    r(-18, -52, 36, 40, '#2b396b');
    // Cyan mantle shoulders, crisp rim highlights & gold trim
    r(-20, -48, 40, 8, '#3f5a96');
    r(-20, -48, 22, 2, '#8cb2f0');
    r(-18, -40, 36, 3, '#72f0d5');
    r(-18, -40, 16, 1, '#e0fff9');
    r(-2, -38, 4, 28, '#4a6ba6');
    // Hood opening & twin glowing eyes
    r(-14, -56, 28, 22, ink);
    r(-12, -54, 24, 18, '#0b0e1f');
    r(-12, -54, 16, 2, '#8eb5ff');
    r(-8, -46, 6, 5, '#9effea');
    r(-7, -45, 4, 3, '#ffffff');
    r(2, -46, 6, 5, '#9effea');
    r(3, -45, 4, 3, '#ffffff');
    // Held golden core lantern
    r(-7, -26, 14, 17, ink);
    r(-5, -24, 10, 13, '#bd5926');
    r(-4, -22, 8, 9, '#ffeb9e');
    r(-2, -20, 4, 5, '#ffffff');
    glow(c, 0, -17, 22, '#ffd166');
  }
  c.restore();
}

// Grounded dual-layer contact shadow, pulsing biome rune ring, and orbiting pixel motes for bosses.
export function drawBossAura(c, x, y, region, w, clock = 0, reduced = false) {
  const size = w || 72;
  const rx = Math.round(size * 0.34);
  const ry = Math.round(size * 0.1);
  const t = reduced ? 0 : clock * 0.001;
  const pulse = reduced ? 0 : Math.sin(t * 2.6);

  const themes = [
    { ring: '#6be35b', accent: '#ffe066', glow: '#4fd65c', kind: 'leaf' },   // 0 Mossfang Wolf
    { ring: '#42dcfa', accent: '#b8faff', glow: '#29b6f6', kind: 'drop' },   // 1 Azure River Dragon
    { ring: '#ffcb3d', accent: '#fff4a8', glow: '#ffaa22', kind: 'glyph' },  // 2 Sunstone Jackal
    { ring: '#78e8ff', accent: '#f0fcff', glow: '#45c7ff', kind: 'shard' },  // 3 Frostcrystal Bear
    { ring: '#ff7024', accent: '#ffe052', glow: '#ff4818', kind: 'ember' },  // 4 Magma Dragon
    { ring: '#c89bff', accent: '#8efce4', glow: '#b078ff', kind: 'wisp' },   // 5 Moonlit Stag
    { ring: '#68e2f5', accent: '#ffe694', glow: '#4bc6e8', kind: 'wisp' },   // 6 Lantern Whale
    { ring: '#86f7dc', accent: '#c9a6ff', glow: '#6de8cc', kind: 'wisp' },   // 7 Echo of Stillness
  ];
  const theme = themes[region] || themes[0];

  c.save();
  // Grounded dual-layer dark elliptical contact shadow
  c.fillStyle = 'rgba(14, 8, 22, 0.36)';
  c.beginPath();
  c.ellipse(x, y, rx + 4, ry + 2, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(10, 5, 16, 0.48)';
  c.beginPath();
  c.ellipse(x, y, Math.max(8, Math.round(rx * 0.66)), Math.max(3, Math.round(ry * 0.65)), 0, 0, Math.PI * 2);
  c.fill();

  // Subtle pulsing elemental ground rune ring
  const ringAlpha = 0.32 + pulse * 0.1;
  const rRx = rx + 6 + pulse * 2;
  const rRy = ry + 2 + pulse * 0.7;
  c.strokeStyle = theme.ring;
  c.globalAlpha = ringAlpha;
  c.lineWidth = 1.5;
  c.beginPath();
  c.ellipse(x, y, rRx, rRy, 0, 0, Math.PI * 2);
  c.stroke();

  // Stepped pixel rune ticks around the ring perimeter
  c.globalAlpha = 0.5 + pulse * 0.15;
  const runeCount = 8;
  for (let i = 0; i < runeCount; i++) {
    const ang = t * 0.55 + (i * Math.PI * 2) / runeCount;
    const gx = Math.round(x + Math.cos(ang) * rRx);
    const gy = Math.round(y + Math.sin(ang) * rRy);
    rect(c, gx - 1, gy - 1, i % 2 ? 2 : 3, 2, i % 2 ? theme.accent : theme.ring);
  }
  c.globalAlpha = 1;

  // 5 gently orbiting pixel elemental motes (freeze cleanly when reduced === true)
  const moteCount = 5;
  for (let i = 0; i < moteCount; i++) {
    const phase = (i * Math.PI * 2) / moteCount;
    const ang = t * (theme.kind === 'ember' ? 0.9 : 0.7) + phase;
    const mx = Math.round(x + Math.cos(ang) * (rx + 8));
    const baseLift =
      theme.kind === 'ember'
        ? ((t * 18 + i * 11) % Math.max(24, Math.round(size * 0.56))) + 6
        : 10 + (i % 3) * Math.round(size * 0.14) + Math.sin(t * 2.2 + phase * 2) * 3;
    const my = Math.round(y - baseLift + Math.sin(ang) * 4);
    if (theme.kind === 'leaf') {
      rect(c, mx - 2, my - 1, 4, 2, theme.ring);
      rect(c, mx - 1, my - 2, 2, 2, i % 2 ? theme.accent : '#b4f24b');
    } else if (theme.kind === 'drop') {
      rect(c, mx - 1, my - 2, 2, 4, theme.ring);
      rect(c, mx, my - 1, 1, 2, theme.accent);
    } else if (theme.kind === 'glyph') {
      rect(c, mx - 2, my, 5, 1, theme.ring);
      rect(c, mx, my - 2, 1, 5, theme.accent);
      rect(c, mx, my, 1, 1, '#ffffff');
    } else if (theme.kind === 'shard') {
      rect(c, mx - 1, my - 2, 3, 5, theme.ring);
      rect(c, mx, my - 3, 1, 7, theme.accent);
      rect(c, mx, my - 1, 1, 2, '#ffffff');
    } else if (theme.kind === 'ember') {
      rect(c, mx - 1, my - 1, 3, 3, theme.ring);
      rect(c, mx, my - 2, 2, 2, theme.accent);
      if (i % 2 === 0) rect(c, mx, my - 1, 1, 1, '#fff9c4');
    } else {
      rect(c, mx - 2, my - 1, 4, 3, theme.ring);
      rect(c, mx - 1, my - 2, 2, 5, theme.accent);
      rect(c, mx, my - 1, 1, 1, '#ffffff');
    }
  }
  c.restore();
}

// Crisp 16-bit pixel field props for Challenge arenas ('routes', 'memory', 'crystal').
// Internal coordinates map at 0.5x logical (1 device px per unit at SCALE=2), foot anchored at (x, y).
export function drawFieldProp(c, kind, x, y, clock = 0, reduced = false) {
  const oInk = '#18101c';
  const t = reduced ? 0 : clock * 0.001;
  const bob = reduced ? 0 : Math.round(Math.sin(t * 2.4) * 2.2);
  const pulse = reduced ? 0 : Math.sin(t * 3.1) * 0.5 + 0.5;

  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(0.5, 0.5);
  const r = (u, v, w, h, tint) => rect(c, u, v, w, h, tint);

  // Grounded elliptical shadow
  c.fillStyle = 'rgba(18,10,24,0.44)';
  c.beginPath();
  c.ellipse(0, -1, 24, 7, 0, 0, Math.PI * 2);
  c.fill();

  if (kind === 'routes') {
    // Weathered carved oak trail signpost with twin arrow planks, brass rivets, mossy base & glowing lantern
    // Mossy stone base
    r(-20, -10, 40, 11, oInk);
    r(-18, -8, 16, 7, '#58616e');
    r(-16, -8, 12, 3, '#8894a3');
    r(2, -7, 16, 6, '#4d5561');
    r(4, -7, 10, 2, '#788494');
    // Moss tufts
    r(-14, -10, 8, 4, '#2d6b28');
    r(-12, -10, 5, 2, '#78c938');
    r(6, -9, 7, 3, '#2d6b28');
    r(8, -9, 4, 2, '#62b32f');

    // Vertical oak post
    r(-6, -54, 12, 48, oInk);
    r(-4, -52, 8, 44, '#6e4229');
    r(-4, -52, 3, 44, '#9c6642');
    r(2, -52, 2, 44, '#4a2918');
    // Post cap with brass finial
    r(-8, -58, 16, 6, oInk);
    r(-6, -56, 12, 3, '#8c5736');
    r(-4, -56, 8, 1, '#c98e5e');
    r(-3, -61, 6, 4, oInk);
    r(-2, -60, 4, 2, '#ffd468');

    // Upper arrow plank pointing right
    r(-12, -49, 34, 12, oInk);
    r(20, -47, 5, 8, oInk);
    r(24, -45, 3, 4, oInk);
    r(-10, -47, 30, 8, '#8f5834');
    r(-10, -47, 29, 2, '#d49a62');
    r(20, -45, 4, 4, '#b37544');
    r(-8, -41, 26, 2, '#59331d');
    // Brass rivets
    r(-7, -45, 2, 2, '#ffdc75');
    r(-7, -42, 2, 2, '#c98f32');
    r(15, -44, 2, 2, '#ffdc75');

    // Lower arrow plank pointing left
    r(-22, -33, 34, 12, oInk);
    r(-25, -31, 5, 8, oInk);
    r(-27, -29, 3, 4, oInk);
    r(-20, -31, 30, 8, '#7c4c2d');
    r(-20, -31, 29, 2, '#c48954');
    r(-24, -29, 4, 4, '#9c663b');
    r(-18, -25, 26, 2, '#4f2c19');
    // Brass rivets
    r(6, -29, 2, 2, '#ffdc75');
    r(6, -26, 2, 2, '#c98f32');
    r(-15, -28, 2, 2, '#ffdc75');

    // Hanging brass & glass trail lantern on iron bracket
    const sway = reduced ? 0 : Math.round(Math.sin(t * 2.1) * 1.2);
    r(6, -34, 12, 3, oInk);
    r(14 + sway, -32, 2, 5, oInk);
    r(10 + sway, -28, 10, 12, oInk);
    r(11 + sway, -27, 8, 2, '#9e6b28');
    r(11 + sway, -18, 8, 2, '#7d501d');
    r(12 + sway, -25, 6, 7, '#ffcf54');
    r(13 + sway, -24, 4, 5, pulse > 0.5 ? '#fffce0' : '#ffef9c');
    glow(c, 15 + sway, -22, 18 + Math.round(pulse * 4), '#ffbe4d');
  } else if (kind === 'memory') {
    // Ancient mossy carved stone rune monolith with hovering luminous golden-cyan memory crystal
    // Base plinth
    r(-20, -10, 40, 11, oInk);
    r(-18, -8, 36, 7, '#4c5669');
    r(-18, -8, 36, 2, '#8695ab');
    // Carved stone monolith body
    r(-14, -46, 28, 39, oInk);
    r(-12, -44, 24, 35, '#59647a');
    r(-12, -44, 10, 35, '#7a88a1');
    r(6, -44, 6, 35, '#3e4657');
    r(-10, -49, 20, 6, oInk);
    r(-8, -47, 16, 4, '#8695ab');
    r(-8, -47, 10, 2, '#b9c8db');
    // Moss accents draped over shoulder & base
    r(-13, -46, 9, 6, '#275c2b');
    r(-11, -46, 6, 3, '#68bd38');
    r(5, -13, 10, 6, '#275c2b');
    r(7, -12, 6, 3, '#58ab30');
    // Glowing carved rune glyph
    r(-2, -37, 4, 20, '#1f4e5c');
    r(-1, -36, 2, 18, pulse > 0.45 ? '#8efffa' : '#4ce0e6');
    r(-6, -31, 12, 3, '#1f4e5c');
    r(-5, -30, 10, 1, '#9efffb');
    r(-4, -22, 8, 2, '#ffe68c');

    // Hovering luminous golden-cyan memory crystal
    const cy = -64 + bob;
    glow(c, 0, cy + 5, 22 + Math.round(pulse * 5), '#6bf2ea');
    r(-3, cy - 8, 6, 20, oInk);
    r(-6, cy - 4, 12, 12, oInk);
    r(-8, cy - 1, 16, 6, oInk);
    r(-6, cy - 1, 12, 6, '#28b8c9');
    r(-4, cy - 5, 8, 14, '#5ce6ed');
    r(-2, cy - 6, 4, 16, '#c4fffc');
    // Golden crown halo & white core glint
    r(-2, cy - 2, 4, 5, '#ffe885');
    r(-1, cy - 3, 2, 3, '#ffffff');

    // Orbiting pixel sparkles
    for (let i = 0; i < 4; i++) {
      const ang = t * 1.9 + (i * Math.PI) / 2;
      const sx = Math.round(Math.cos(ang) * 18);
      const sy = Math.round(cy + 2 + Math.sin(ang) * 6);
      r(sx - 1, sy - 1, 3, 3, i % 2 ? '#ffe985' : '#a8fffc');
      r(sx, sy, 1, 1, '#ffffff');
    }
  } else {
    // 'crystal': carved stone shrine pedestal cradling a faceted radiant cyan-gold Light Crystal
    // Stepped shrine pedestal
    r(-22, -9, 44, 10, oInk);
    r(-20, -7, 40, 6, '#4d5468');
    r(-20, -7, 40, 2, '#8892ab');
    r(-16, -24, 32, 17, oInk);
    r(-14, -22, 28, 13, '#636c82');
    r(-14, -22, 11, 13, '#8894ab');
    // Gold shrine trim
    r(-18, -28, 36, 6, oInk);
    r(-16, -26, 32, 3, '#cf9838');
    r(-14, -26, 20, 1, '#ffea9c');
    r(-3, -19, 6, 8, '#cf9838');
    r(-1, -17, 2, 4, '#fff2b0');

    // Radiant faceted Light Crystal hovering slightly over cradle
    const cy = -44 + bob;
    glow(c, 0, cy + 4, 28 + Math.round(pulse * 7), '#66ebff');
    glow(c, 0, cy + 2, 16 + Math.round(pulse * 4), '#ffea8a');
    // Side mini crystal shards
    r(-14, cy + 6, 6, 12, oInk);
    r(-12, cy + 8, 3, 8, '#38b8e6');
    r(-11, cy + 8, 1, 4, '#c4ffff');
    r(8, cy + 5, 6, 13, oInk);
    r(10, cy + 7, 3, 9, '#f0b838');
    r(11, cy + 7, 1, 5, '#fff5b8');

    // Main faceted prism
    r(-3, cy - 14, 6, 32, oInk);
    r(-8, cy - 9, 16, 22, oInk);
    r(-11, cy - 4, 22, 12, oInk);
    // Lower facet shadow
    r(-9, cy + 2, 18, 6, '#1480b8');
    r(-6, cy + 8, 12, 5, '#0e5b8c');
    // Main luminous body facets
    r(-9, cy - 4, 18, 8, '#36c7f0');
    r(-6, cy - 9, 12, 16, '#6ceaff');
    // Left warm gold prism reflection & pure white core
    r(-7, cy - 6, 5, 10, '#ffe88a');
    r(-2, cy - 11, 4, 20, '#d8ffff');
    r(-1, cy - 8, 3, 9, '#ffffff');
    // Sparkles around crystal tip
    if (pulse > 0.35 || reduced) {
      r(-14, cy - 10, 4, 2, '#fff5b8');
      r(-13, cy - 11, 2, 4, '#ffffff');
      r(11, cy - 12, 4, 2, '#b8ffff');
      r(12, cy - 13, 2, 4, '#ffffff');
    }
  }
  c.restore();
}

export function homeDecorOverlay(c, decor = 0, clock = 0) {
  if (decor === 1) {
    // Garden vines & warm blossoms anchored to window/wall trim & bottom planter edges
    const pts = [[168, 44], [202, 34], [278, 34], [312, 44], [150, 254], [330, 254]];
    for (const [x, y] of pts) {
      rect(c, x - 5, y - 3, 10, 6, '#2e6f40');
      rect(c, x - 3, y - 5, 6, 10, '#4ea946');
      rect(c, x - 2, y - 2, 4, 4, '#ff98b6');
      rect(c, x - 1, y - 1, 2, 2, '#fff1b8');
    }
  } else if (decor === 2) {
    // Festival lantern garlands kept within x = 128..352
    for (let i = 0; i < 6; i++) {
      const x = 128 + i * 44;
      const y = 44 + Math.round(Math.sin(i * 0.9) * 8) + Math.round(Math.sin(clock * 0.003 + i) * 1.5);
      rect(c, x - 4, y - 5, 8, 10, '#bd4824');
      rect(c, x - 2, y - 3, 4, 6, '#ffeb9e');
      glow(c, x, y, 22, '#ffbc54');
    }
  }
}

export function drawWolfCub(c, wx = 368, wy = 186) {
  rect(c, wx - 7, wy - 1, 14, 3, 'rgba(18,10,20,0.35)');
  rect(c, wx - 7, wy - 4, 14, 7, '#2d3a45');
  rect(c, wx - 6, wy - 3, 12, 5, '#7c8f99');
  rect(c, wx - 8, wy - 6, 6, 5, '#9ab0ba');
  rect(c, wx - 7, wy - 5, 1, 2, '#1c242b');
}

export function villageEvolution(c, p, clock = 0, skipCub = false) {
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
    if (!skipCub) drawWolfCub(c, 368, 186);
    for (let i = 0; i < Math.min(8, listenCount * 2); i++) {
      const fx = 344 + i * 16;
      const fy = 192 + (i % 2) * 8;
      rect(c, fx - 1, fy - 1, 3, 3, i % 2 ? '#8effc8' : '#ffe59c');
      glow(c, fx, fy, 7, '#75f5bc');
    }
  }
}


// Cache procedural Life Tree trunk & canopy separately for smooth wind sway.
const lifeTreeCache = new Map();
export function lifeTree(c, x, y, blooms, mature, clock = 0, wind = 0.5, reduced = false) {
  const key = `${blooms}:${mature ? 1 : 0}`;
  let entry = lifeTreeCache.get(key);
  if (!entry) {
    const r = mature ? 32 : 20 + Math.min(9, blooms);
    // Generous bounds so shadow, roots, trunk, 5 leaf clusters, and flowers never clip.
    const ax = Math.ceil(r * 1.25) + 8;
    const ay = Math.ceil(48 + r * 0.5) + 4;
    const cw = ax * 2;
    const ch = ay + 8;

    const trunkSprite = document.createElement('canvas');
    trunkSprite.width = cw;
    trunkSprite.height = ch;
    const tctx = trunkSprite.getContext('2d');
    rect(tctx, ax - 16, ay - 2, 32, 4, '#152a3680');
    rect(tctx, ax - 6, ay - 31, 12, 31, '#41263a');
    rect(tctx, ax - 4, ay - 29, 6, 28, '#ac6037');
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        rect(tctx, ax - 2 + side * i * 2, ay - 12 - i * 2, 5, 5, '#663447');
        rect(tctx, ax - 2 + side * i * 2, ay - 6 + i, 5, 3, '#855333');
      }
    }

    const canopySprite = document.createElement('canvas');
    canopySprite.width = cw;
    canopySprite.height = ch;
    const cctx = canopySprite.getContext('2d');
    const rand = random(711);
    // Layer small leaf clusters from shadow to sunlit tips on the village pixel grid.
    const palette = ['#102f39', '#154843', '#1b6754', '#2c8651', '#4ea946', '#89cb44', '#c8df59'];
    for (const [dx, dy, scale] of [[-0.58, -24, 0.64], [0.58, -25, 0.63], [0, -30, 0.84], [-0.22, -39, 0.68], [0.18, -44, 0.52]]) {
      const u = ax + r * dx, v = ay + dy, size = r * scale;
      for (let layer = 0; layer < 3; layer++) {
        for (let j = 0; j < 65; j++) {
          const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * size;
          const cx = Math.round(u + Math.cos(a) * d), cy = Math.round(v + Math.sin(a) * d * 0.68 - layer * 2);
          const light = Math.min(5, Math.max(0, Math.floor(layer + 1.35 - (cy - v) / size * 2.7 - (cx - u) / size + rand())));
          rect(cctx, cx - 3, cy - 1, 7, 4, palette[Math.max(0, light - 1)]);
          rect(cctx, cx - 2, cy - 2, 5, 4, palette[light]);
          rect(cctx, cx - 2, cy - 2, 2, 1, palette[light + 1]);
        }
      }
    }
    for (let i = 0; i < Math.min(20, blooms); i++) {
      const u = ax + (rand() - 0.5) * r * 1.8, v = ay - 23 - rand() * 22;
      rect(cctx, u - 3, v - 1, 7, 3, '#ff8f99');
      rect(cctx, u - 1, v - 3, 3, 7, '#ffccd0');
      rect(cctx, u - 1, v - 1, 3, 3, gold);
    }

    entry = { trunkSprite, canopySprite, ax, ay, cw, ch };
    lifeTreeCache.set(key, entry);
  }

  const dx = Math.round(x - entry.ax);
  const dy = Math.round(y - entry.ay);
  const sway = reduced ? 0 : Math.sin(clock * 0.0017 + x * 0.03) * (0.55 + wind * 0.9);
  const q = (v) => Math.round(v * 2) / 2;

  // 1. Static trunk & roots
  c.drawImage(entry.trunkSprite, dx, dy);

  // 2. Canopy in 3 horizontal strips with smooth wind sway
  const h1 = Math.max(1, Math.round(entry.ch * 0.38));
  const h2 = Math.max(1, Math.round(entry.ch * 0.36));
  const h3 = Math.max(0, entry.ch - h1 - h2);
  c.drawImage(entry.canopySprite, 0, 0, entry.cw, h1, dx + q(sway), dy, entry.cw, h1);
  c.drawImage(entry.canopySprite, 0, h1, entry.cw, h2, dx + q(sway * 0.55), dy + h1, entry.cw, h2);
  if (h3 > 0) {
    c.drawImage(entry.canopySprite, 0, h1 + h2, entry.cw, h3, dx + q(sway * 0.2), dy + h1 + h2, entry.cw, h3);
  }

  // 3. Dynamic hanging golden lanterns swinging cleanly beneath the boughs
  for (let i = 0; i < 2; i++) {
    const sign = i === 0 ? -1 : 1;
    const anchorX = Math.round(x + sign * 15);
    const anchorY = Math.round(y - 20);
    const swing = reduced ? 0 : q(Math.sin(clock * 0.0024 + i * 1.4) * (0.6 + wind * 0.95));
    const lx = anchorX + swing;
    rect(c, anchorX, anchorY, 1, 5, '#59343a');
    rect(c, lx, anchorY + 4, 1, 6, '#59343a');
    rect(c, lx - 2, anchorY + 6, 5, 6, '#bc5b32');
    rect(c, lx - 1, anchorY + 7, 3, 4, '#fff2a2');
    glow(c, lx, anchorY + 9, 10);
  }
}
export function wellnessScene(c, room, p, skipTree = false) {
  const isGarden = room === 'garden' || room === 'gardenOverlay';
  if (room === 'garden') wilderness(c, 1);
  if (!skipTree) lifeTree(c, isGarden ? 240 : 396, isGarden ? 109 : 169, p.blooms || 0, isGarden || p.gardenLight);
  if (p.activeDays && !isGarden) {
    for (const x of [112, 157]) {
      rect(c, x - 3, 119, 7, 9, gold);
      glow(c, x, 122, 19);
    }
  }
  if (room === 'garden' || (!isGarden && p.activeDays >= 3)) {
    const rand = random(573);
    for (let i = 0; i < (isGarden ? 190 : 24); i++) {
      const u = (isGarden ? 240 : 304) + (i % 2 ? 1 : -1) * (isGarden ? 76 + rand() * 107 : 33 + rand() * 34);
      const v = isGarden ? 104 + rand() * 173 : 321 + rand() * 25;
      rect(c, u, v, 2, 6, '#306c49');
      rect(c, u - 2, v, 6, 2, i % 3 ? '#ff94b2' : '#fcc860');
      rect(c, u, v - 2, 2, 6, '#fff2be');
    }
  }
}
