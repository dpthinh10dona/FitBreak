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
export function interiorAtlas(c, image, room, decor = 0) {
  const rooms = ['home', 'shop', 'care', 'food', 'guild', 'forge', 'library'];
  const index = rooms.indexOf(room);
  const width = image.width / 4;
  const height = image.height / 2;
  c.drawImage(image, (index % 4) * width, Math.floor(index / 4) * height, width, height, 0, 0, 480, 300);
  if (room === 'home' && decor) {
    const flowers = decor === 1 ? ['#cde78b', '#ff9bb2'] : ['#ffd572', '#ffefae'];
    for (const x of [180, 214, 256, 290]) {
      rect(c, x, 52, 3, 16, '#456948');
      rect(c, x - 4, 49, 11, 7, flowers[(x / 2) % 2 ? 0 : 1]);
    }
    if (decor === 2) {
      for (const x of [174, 242, 309]) glow(c, x, 40, 16, '#ffcd78');
    }
  }
}
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const carpets = ['#a33b41', '#176c6f', '#654481', '#385d9a', '#ac5040', '#9e445b', '#476f46'];
export function interior(c, room, decor) {
  const rand = random(124),
    r = (...args) => rect(c, ...args);
  const cloth = carpets[['guild', 'care', 'library', 'shop', 'forge', 'home', 'food'].indexOf(room)];
  function box(x, y, w, h, fill = '#945033', trim = '#d78b48') {
    r(x - 2, y - 2, w + 4, h + 5, ink);
    r(x, y, w, h, fill);
    r(x, y, w, 2, trim);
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
  function shelf(x, y, w) {
    box(x, y, w, 62, '#462132');
    for (let j = 0; j < 3; j++) {
      for (let i = 3; i < w - 6; i += 6) {
        const h = Math.floor(8 + rand() * 8),
          t = y + 18 + j * 19 - h;
        r(x + i, t, 5, h, carpets[Math.floor(rand() * 7)]);
        r(x + i, t + 2, 5, 2, gold);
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
      r(x, y, 50, 13, j < 6 ? '#60313a' : ['#91503c', '#a46045', '#ad6949'][Math.floor(rand() * 3)]);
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
  box(161, 26, 156, 54, '#5392a5');
  for (let i = 0; i < 50; i++) r(164 + rand() * 146, 48 + rand() * 26, 6, 5, i % 2 ? '#6caa6c' : '#9fcb63');
  for (let i = 0; i < 6; i++) r(162 + 26 * i, 26, 4, 55, '#543042');
  r(161, 48, 156, 4, '#593042');
  for (const x of [158, 293]) {
    box(x, 21, 26, 58, cloth);
    r(x - 1, 58, 29, 5, gold);
  }
  box(120, 132, 240, 124, cloth, gold);
  for (const m of [5, 10]) {
    c.strokeStyle = '#eeb968';
    c.strokeRect(120 + m + 0.5, 132 + m + 0.5, 240 - 2 * m, 124 - 2 * m);
  }
  for (let i = 0; i < 14; i++) for (const y of [147, 240]) r(134 + i * 16, y, 4, 4, gold);
  c.save();
  c.translate(240, 194);
  c.rotate(Math.PI / 4);
  c.strokeStyle = '#ffd67c8c';
  for (const n of [19, 26, 32]) c.strokeRect(-n, -n, n * 2, n * 2);
  c.restore();
  shelf(55, 30, 77);
  shelf(342, 30, 78);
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
    if (decor) for (let i = 0; i < 4; i++) plant(176 + i * 44, 112);
    if (decor === 2) for (let i = 0; i < 5; i++) lamp(173 + i * 34, 39);
  } else {
    box(155, 115, 170, 28, '#623037');
    box(151, 111, 178, 15);
    for (let i = 0; i < 5; i++) box(165 + i * 32, 129, 23, 12);
    for (const x of [160, 313]) lamp(x, 105);
  }
  for (const x of [78, 350]) {
    if (room === 'home' && x === 78) continue;
    box(x, 163, 53, 43, '#602c27');
    box(x - 3, 151, 59, 39);
    if (room === 'food' || room === 'care') {
      for (let i = 0; i < 3; i++) {
        r(x + 4 + i * 16, 159, 12, 17, i === 1 ? '#acd245' : '#eb6341');
        r(x + 7 + i * 16, 154, 6, 5, '#f6eba1');
      }
    } else if (room === 'forge' || room === 'guild' || room === 'shop') {
      for (let i = 0; i < 3; i++) {
        const a = x + 9 + i * 16;
        r(a, 143, 5, 28, '#c4eafa');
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
    for (let i = 0; i < 28; i++) {
      let h = rand() * 36;
      r(351 + rand() * 52, 81 - h, 5, h, i % 2 ? gold : '#ff6026');
    }
    glow(c, 380, 70, 62);
  }
  box(4, 282, 201, 15);
  box(275, 282, 200, 15);
  for (let i = 0; i < 4; i++) box(208, 275 + i * 7, 64, 6);
  for (const x of [194, 286]) lamp(x, 270);
}
export function wilderness(c, n) {
  const rand = random(538 + n);
  const [grass, road, shade, leaf, light] = [
    ['#669745', '#cf9d60', '#123e36', '#31733b', '#97bb42'],
    ['#388486', '#96b896', '#173f4e', '#25877d', '#87d2af'],
    ['#dea257', '#f3cf8a', '#703f37', '#ad6541', '#ffdc91'],
    ['#aacadb', '#e0ecdf', '#27456b', '#43719b', '#ecfcfc'],
    ['#6e3844', '#aa6650', '#341f38', '#95302f', '#fc9837'],
  ][n];
  rect(c, 0, 0, 480, 300, grass);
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
export function actor(c, x, y, color, dir, step, hero = false) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (dir === 'left') c.scale(-1, 1);
  const r = (...a) => rect(c, ...a),
    side = dir === 'right' || dir === 'left';
  r(-11, -3, 23, 5, '#26172760');
  for (let i = -1; i <= 1; i += 2) r(i * 5 - 3, -8, 6, 8 - (i * step > 0 ? 3 : 0), ink);
  c.translate(0, step ? -1 : 0);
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
  if (color === '#7760ae' && dir === 'down') {
    r(-7, -20, 14, 5, '#eacbab');
    r(-4, -15, 8, 4, '#fbebbf');
    r(-9, -25, 3, 6, '#ded5c6');
    r(7, -25, 3, 6, '#ded5c6');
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
