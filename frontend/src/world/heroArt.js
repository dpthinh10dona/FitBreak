import { createElement } from 'react';
import { rect, glow } from './paint.js';

const INK = '#18101c';
const INK_WARM = '#120b07';

const SKIN_PALETTES = {
  orange: { key: 'orange', base: '#f69922', shade: '#c46a10', hi: '#ffc66d', blush: '#e05f38' },
  black: { key: 'black', base: '#98461a', shade: '#632a0e', hi: '#c76e38', blush: '#b5493a' },
  yellow: { key: 'yellow', base: '#f5d70f', shade: '#bd9a06', hi: '#fff27a', blush: '#e88b3a' },
  white: { key: 'white', base: '#ebd5a7', shade: '#bfa271', hi: '#fff3d6', blush: '#e88f7e' },
  default: { key: 'default', base: '#f0c496', shade: '#c98e62', hi: '#ffe4c4', blush: '#eb927c' },
};

const HAIR_PALETTES = {
  black: { key: 'black', base: '#242030', dark: '#120f1a', hi: '#52496e', accent: '#7e73a3', style: 'bangs1' },
  red: { key: 'red', base: '#c42e2a', dark: '#7a171c', hi: '#f26a5a', accent: '#ffae8c', style: 'bangs1' },
  peppermint: { key: 'peppermint', base: '#4adcb1', dark: '#218a6d', hi: '#b8ffea', accent: '#ff6f8c', style: 'bangs3' },
  default: { key: 'default', base: '#6e3f28', dark: '#3e2115', hi: '#a66844', accent: '#d99864', style: 'bangs1' },
};

const SHIRT_PALETTES = {
  blue: { key: 'blue', mid: '#2f72bd', dark: '#1e4b82', deep: '#133059', hi: '#66aef5', trim: '#ffd96b' },
  fire: { key: 'fire', mid: '#d44626', dark: '#8f2518', deep: '#591410', hi: '#ff9045', trim: '#ffe678' },
  pink: { key: 'pink', mid: '#de6298', dark: '#a13867', deep: '#692044', hi: '#ffa6cd', trim: '#fff0b8' },
  zombie: { key: 'zombie', mid: '#5f8756', dark: '#3b5c37', deep: '#243a24', hi: '#96bd7a', trim: '#a87c4f' },
  default: { key: 'default', mid: '#2f72bd', dark: '#1e4b82', deep: '#133059', hi: '#66aef5', trim: '#ffd96b' },
};

const CLOAK_PALETTES = [
  { mid: '#244471', dark: '#182f52', deep: '#101f38', hi: '#3e6aa3' },
  { mid: '#229370', dark: '#176950', deep: '#0e4736', hi: '#41bd95' },
  { mid: '#497db3', dark: '#315780', deep: '#203b59', hi: '#73a6db' },
  { mid: '#773cb5', dark: '#542882', deep: '#381959', hi: '#9f66d9' },
  { mid: '#b94530', dark: '#822e1f', deep: '#571c12', hi: '#de6b54' },
];

export const WEAPON_AURAS = {
  heartwood_blade: '#6effb5',
  stillmind_staff: '#cfa3ff',
  dewdrop_bow: '#7af2ff',
  dawnbreaker: '#ffd454',
};

const SECRET_WEAPONS = new Set(Object.keys(WEAPON_AURAS));

function norm(v) {
  return typeof v === 'string' ? v.toLowerCase() : '';
}

function detectBg(value) {
  if (value === null) return null;
  const s = norm(value);
  if (!s) return 'default';
  if (s.includes('autumn')) return 'autumn';
  if (s.includes('aurora')) return 'aurora';
  if (s.includes('animal')) return 'animals';
  return 'default';
}

function detectSkin(value) {
  const s = norm(value);
  if (s.includes('f69922') || s.includes('orange')) return SKIN_PALETTES.orange;
  if (s.includes('98461a') || s.includes('black')) return SKIN_PALETTES.black;
  if (s.includes('f5d70f') || s.includes('yellow')) return SKIN_PALETTES.yellow;
  if (s.includes('ddc994') || s.includes('white')) return SKIN_PALETTES.white;
  return SKIN_PALETTES.default;
}

function detectHair(value) {
  const s = norm(value);
  if (s.includes('peppermint')) return HAIR_PALETTES.peppermint;
  if (s.includes('trured') || s.includes('red')) return HAIR_PALETTES.red;
  if (s.includes('black')) return HAIR_PALETTES.black;
  return HAIR_PALETTES.default;
}

function detectShirt(value) {
  const s = norm(value);
  if (s.includes('fire')) return SHIRT_PALETTES.fire;
  if (s.includes('pink')) return SHIRT_PALETTES.pink;
  if (s.includes('zombie')) return SHIRT_PALETTES.zombie;
  if (s.includes('blue')) return SHIRT_PALETTES.blue;
  return SHIRT_PALETTES.default;
}

function detectWeaponKey(value) {
  const s = norm(value);
  if (!s) return '';
  if (s.includes('heartwood')) return 'heartwood_blade';
  if (s.includes('stillmind')) return 'stillmind_staff';
  if (s.includes('dewdrop')) return 'dewdrop_bow';
  if (s.includes('dawnbreaker')) return 'dawnbreaker';
  if (s.includes('lunarscythe') || s.includes('lunar')) return 'lunar_scythe';
  if (s.includes('special_1') || s.includes('frost')) return 'frost_sword';
  if (s.includes('rogue_1') || s.includes('knight')) return 'knight_sword';
  if (s.includes('healer_6') || s.includes('magic staff') || s.includes('staff')) return 'magic_staff';
  if (s.includes('warrior_5') || s.includes('warrior sword') || s.includes('sword')) return 'warrior_sword';
  return '';
}

export function parseHeroLook(equippedItems = {}, player = {}) {
  const eq = equippedItems && typeof equippedItems === 'object' ? equippedItems : {};
  const pl = player && typeof player === 'object' ? player : {};

  const bg = Object.prototype.hasOwnProperty.call(eq, 'background')
    ? detectBg(eq.background)
    : 'default';
  const skin = detectSkin(eq.skin);
  const hair = detectHair(eq.hair);
  const shirt = detectShirt(eq.shirt);

  const cloakIndex = Number.isFinite(Number(pl.skin))
    ? ((Math.floor(Number(pl.skin)) % CLOAK_PALETTES.length) + CLOAK_PALETTES.length) % CLOAK_PALETTES.length
    : 0;
  const cloak = CLOAK_PALETTES[cloakIndex];

  const secretWeapon = detectWeaponKey(pl.weapon);
  const shopWeapon = detectWeaponKey(eq.weapon);
  const weapon = secretWeapon && SECRET_WEAPONS.has(secretWeapon) ? secretWeapon : shopWeapon || secretWeapon;
  const isSecretWeapon = SECRET_WEAPONS.has(weapon);
  const aura = isSecretWeapon ? WEAPON_AURAS[weapon] : '';

  const job = typeof pl.job === 'string' ? pl.job.toLowerCase() : '';
  const lantern = Number(pl.lantern || 0);

  return {
    bg,
    skin,
    hair,
    shirt,
    cloak,
    job,
    weapon,
    isSecretWeapon,
    aura,
    lantern,
  };
}

function drawWeapon(c, r, px, weapon, aura, up, clock) {
  if (!weapon) return;
  const pulse = clock > 0 ? 0.5 + 0.5 * Math.sin(clock * 0.005) : 0.7;

  if (aura) {
    const prev = c.globalAlpha;
    c.globalAlpha = prev * (0.22 + pulse * 0.16);
    glow(c, px(up ? -24 : 24), px(-36), px(22), aura);
    c.globalAlpha = prev;
  }

  const x = up ? -26 : 22;
  const y = -28;

  if (weapon === 'warrior_sword') {
    r(x - 1, y - 34, 7, 30, INK);
    r(x, y - 32, 5, 27, '#b4c7d9');
    r(x + 1, y - 32, 2, 26, '#f2f9ff');
    r(x + 3, y - 31, 1, 25, '#688099');
    r(x + 2, y - 35, 1, 3, '#fffdf5');
    r(x - 7, y - 6, 19, 6, INK);
    r(x - 6, y - 5, 17, 4, '#d99e36');
    r(x - 5, y - 4, 15, 2, '#ffe07d');
    r(x - 7, y - 7, 3, 2, '#ffd454');
    r(x + 9, y - 7, 3, 2, '#ffd454');
    r(x, y, 5, 10, INK);
    r(x + 1, y, 3, 7, '#a8322c');
    r(x + 1, y + 7, 3, 3, '#ffd966');
  } else if (weapon === 'lunar_scythe') {
    r(x, y - 38, 5, 52, INK);
    r(x + 1, y - 37, 3, 50, '#44355e');
    r(x + 1, y - 37, 1, 50, '#78629e');
    r(x - 16, y - 42, 22, 9, INK);
    r(x - 20, y - 37, 9, 9, INK);
    r(x - 19, y - 31, 5, 6, INK);
    r(x - 15, y - 40, 18, 6, '#9cb4e0');
    r(x - 14, y - 40, 16, 3, '#eef6ff');
    r(x - 18, y - 35, 7, 6, '#b8d0fa');
    r(x - 17, y - 30, 3, 4, '#e6f0ff');
    r(x - 2, y - 39, 5, 5, '#ffd966');
    r(x - 1, y - 38, 2, 2, '#fff9d6');
  } else if (weapon === 'frost_sword') {
    r(x - 1, y - 36, 7, 32, INK);
    r(x, y - 34, 5, 29, '#57c9eb');
    r(x + 1, y - 35, 3, 29, '#b8f4ff');
    r(x + 1, y - 34, 1, 27, '#ffffff');
    r(x + 5, y - 24, 3, 6, '#7de6ff');
    r(x - 3, y - 16, 3, 5, '#7de6ff');
    r(x - 6, y - 6, 17, 6, INK);
    r(x - 5, y - 5, 15, 4, '#2c779e');
    r(x - 4, y - 4, 13, 2, '#99f0ff');
    r(x, y, 5, 10, INK);
    r(x + 1, y, 3, 7, '#244b78');
    r(x + 1, y + 7, 3, 3, '#a8f6ff');
    if (pulse > 0.55) r(x + 5, y - 32, 2, 2, '#ffffff');
  } else if (weapon === 'knight_sword') {
    r(x, y - 38, 5, 34, INK);
    r(x + 1, y - 36, 3, 31, '#dce8f5');
    r(x + 1, y - 37, 1, 30, '#ffffff');
    r(x + 3, y - 33, 1, 28, '#7a95b3');
    r(x - 6, y - 6, 17, 5, INK);
    r(x - 5, y - 5, 15, 3, '#e6b145');
    r(x - 3, y - 5, 11, 1, '#fff3b3');
    r(x + 1, y - 4, 3, 2, '#3c8be0');
    r(x, y - 1, 5, 11, INK);
    r(x + 1, y, 3, 7, '#344c6e');
    r(x, y + 7, 5, 4, '#3c8be0');
    r(x + 1, y + 8, 2, 2, '#a3d8ff');
  } else if (weapon === 'magic_staff') {
    r(x, y - 32, 5, 46, INK);
    r(x + 1, y - 31, 3, 44, '#7d4a26');
    r(x + 1, y - 31, 1, 44, '#bd7c44');
    r(x - 5, y - 44, 15, 14, INK);
    r(x - 4, y - 43, 13, 12, '#d99e36');
    r(x - 2, y - 42, 9, 9, '#1b2640');
    r(x - 3, y - 44, 11, 2, '#ffe894');
    r(x - 1, y - 41, 7, 7, '#3282e0');
    r(x, y - 40, 5, 5, '#6ec8ff');
    r(x, y - 40, 2, 2, '#ffffff');
    if (clock > 0) {
      const prev = c.globalAlpha;
      c.globalAlpha = prev * (0.28 + pulse * 0.2);
      glow(c, px(x + 2), px(y - 37), px(14), '#70ccff');
      c.globalAlpha = prev;
    }
  } else if (weapon === 'heartwood_blade') {
    r(x - 1, y - 36, 7, 32, INK);
    r(x, y - 35, 5, 30, '#229e6b');
    r(x + 1, y - 35, 3, 29, '#6effb5');
    r(x + 2, y - 34, 1, 26, '#e8fff3');
    r(x - 8, y - 7, 21, 7, INK);
    r(x - 7, y - 6, 19, 5, '#d99e36');
    r(x - 5, y - 5, 5, 3, '#52e096');
    r(x + 5, y - 5, 5, 3, '#52e096');
    r(x + 1, y - 5, 3, 3, '#fff6bd');
    r(x, y, 5, 11, INK);
    r(x + 1, y, 3, 8, '#6e4024');
    r(x + 1, y + 8, 3, 3, '#6effb5');
  } else if (weapon === 'stillmind_staff') {
    r(x, y - 34, 5, 48, INK);
    r(x + 1, y - 33, 3, 46, '#624885');
    r(x + 1, y - 33, 1, 46, '#a482cf');
    r(x - 7, y - 38, 19, 7, INK);
    r(x - 6, y - 37, 17, 5, '#ffd870');
    r(x - 4, y - 36, 13, 3, '#c89bff');
    const floatY = clock > 0 ? Math.round(Math.sin(clock * 0.006) * 2) : 0;
    r(x - 2, y - 52 + floatY, 9, 13, INK);
    r(x - 1, y - 51 + floatY, 7, 11, '#a970ff');
    r(x, y - 50 + floatY, 5, 9, '#e0c7ff');
    r(x + 1, y - 49 + floatY, 2, 5, '#ffffff');
  } else if (weapon === 'dewdrop_bow') {
    r(x - 2, y - 36, 5, 4, INK);
    r(x + 1, y - 33, 5, 6, INK);
    r(x + 4, y - 28, 5, 22, INK);
    r(x + 1, y - 7, 5, 6, INK);
    r(x - 2, y - 4, 5, 4, INK);
    r(x - 1, y - 35, 3, 3, '#9cf5ff');
    r(x + 2, y - 32, 3, 5, '#47c4de');
    r(x + 5, y - 27, 3, 20, '#6ce6ff');
    r(x + 5, y - 26, 1, 18, '#e8fcff');
    r(x + 2, y - 6, 3, 4, '#47c4de');
    r(x - 1, y - 3, 3, 2, '#9cf5ff');
    r(x - 1, y - 32, 1, 28, '#e0fbff');
    r(x - 3, y - 19, 16, 2, '#dffbff');
    r(x + 12, y - 21, 4, 6, '#5ee6ff');
    r(x + 13, y - 20, 2, 3, '#ffffff');
  } else if (weapon === 'dawnbreaker') {
    r(x - 2, y - 40, 9, 36, INK);
    r(x - 1, y - 39, 7, 34, '#f5a623');
    r(x, y - 39, 5, 33, '#ffe36e');
    r(x + 1, y - 38, 3, 31, '#fffbe0');
    r(x + 1, y - 41, 3, 3, '#fffdf5');
    r(x - 9, y - 7, 23, 8, INK);
    r(x - 8, y - 6, 21, 6, '#d9871c');
    r(x - 7, y - 5, 19, 4, '#ffd954');
    r(x - 1, y - 6, 7, 6, '#fff8d4');
    r(x + 1, y - 4, 3, 2, '#ff8e38');
    r(x, y + 1, 5, 11, INK);
    r(x + 1, y + 1, 3, 8, '#7a2c22');
    r(x, y + 8, 5, 4, '#ffd954');
  }
}

function drawJobEmblem(r, job, up) {
  if (up || !job) return;
  if (job.includes('heal') || job.includes('cleric')) {
    r(-1, -33, 2, 6, '#8affd4');
    r(-3, -31, 6, 2, '#8affd4');
  } else if (job.includes('mage') || job.includes('wizard') || job.includes('scholar')) {
    r(-2, -32, 4, 4, '#cfa3ff');
    r(-1, -31, 2, 2, '#ffffff');
  } else if (job.includes('rogue') || job.includes('rang')) {
    r(-2, -32, 4, 2, '#ffd966');
    r(-1, -30, 2, 2, '#73d8ff');
  } else if (job.includes('war') || job.includes('knight')) {
    r(-3, -33, 6, 5, '#c8d6e3');
    r(-2, -32, 4, 3, '#ffd966');
  }
}

export function drawHeroSprite(c, x, y, look = {}, dir = 'down', step = 0, scale = 1, clock = 0) {
  const skin = look.skin || SKIN_PALETTES.default;
  const hair = look.hair || HAIR_PALETTES.default;
  const shirt = look.shirt || SHIRT_PALETTES.default;
  const cloak = look.cloak || CLOAK_PALETTES[0];
  const weapon = look.weapon || '';
  const aura = look.aura || '';
  const lantern = Number(look.lantern || 0);
  const rim = '#fff2c966';

  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (dir === 'left') c.scale(-1, 1);
  // Half-scale so integer coords render crisp 1px edges at canvas SCALE=2 (matches paint.js:actor)
  c.scale(0.5, 0.5);

  const px = (v) => Math.round(v * scale);
  const r = (u, v, w, h, tint) =>
    rect(c, px(u), px(v), Math.max(1, px(u + w) - px(u)), Math.max(1, px(v + h) - px(v)), tint);

  const side = dir === 'right' || dir === 'left';
  const up = dir === 'up';
  const down = !side && !up;
  const move = Math.sign(step || 0);
  const stride = move ? (move > 0 ? 5 : -5) : 0;
  const bob = move ? -2 : clock > 0 && Math.sin(clock * 0.004 + x * 0.08) > 0.35 ? -1 : 0;
  const blink =
    !up &&
    clock > 0 &&
    Math.floor((clock + 900) / 3600) !== Math.floor((clock + 900 - 120) / 3600);
  const sway = move ? -move * 3 : clock > 0 ? Math.round(Math.sin(clock * 0.003)) : 0;

  // Grounded dual-layer elliptical shadow
  c.fillStyle = 'rgba(18,10,20,0.46)';
  c.beginPath();
  c.ellipse(0, px(-1), px(23), px(7), 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(12,6,16,0.3)';
  c.beginPath();
  c.ellipse(0, px(-1), px(14), px(4), 0, 0, Math.PI * 2);
  c.fill();

  // Weapon behind hero when facing up
  if (up && weapon) {
    c.save();
    c.translate(0, px(bob));
    drawWeapon(c, r, px, weapon, aura, true, clock);
    c.restore();
  }

  // Legs & cuffed leather adventurer boots
  const leftLift = move > 0 ? 4 : 0;
  const rightLift = move < 0 ? 4 : 0;
  const lx = side ? -8 + stride : -12;
  const rx = side ? 2 - stride : 2;
  const ly = -14 - leftLift;
  const ry = -14 - rightLift;
  const drawBoot = (bx, by, tone) => {
    r(bx - 1, by - 2, 12, 16, INK);
    r(bx + 1, by, 8, 5, shirt.deep);
    r(bx + 1, by + 4, 8, 2, '#9e683d');
    r(bx + 1, by + 6, 8, 6, tone);
    r(bx + 1, by + 6, 4, 2, '#b0784e');
    r(bx + 1, by + 11, 9, 2, '#2a1822');
  };
  drawBoot(lx, ly, '#523026');
  drawBoot(rx, ry, '#61382c');

  c.translate(0, px(bob));

  // Flowing job/skin cloak behind shoulders
  r(-19 + sway, -39, 38, 28, INK);
  r(-17 + sway, -37, 34, 24, cloak.deep);
  r(-15 + sway, -36, 16, 20, cloak.dark);
  r(-14 + sway, -35, 8, 16, cloak.mid);
  r(-15 + sway, -16, 30, 3, '#ffd966');
  r(-15 + sway, -14, 30, 2, cloak.deep);
  if (up) {
    r(-6 + sway, -32, 12, 10, cloak.hi);
    r(-3 + sway, -30, 6, 6, '#ffd966');
    r(-1 + sway, -28, 2, 2, '#fff8d4');
  }

  // Torso tunic matching equipped shirt
  r(-19, -41, 38, 27, INK);
  r(-17, -39, 34, 22, shirt.dark);
  r(-15, -39, 30, 19, shirt.mid);
  r(-15, -39, 13, 14, shirt.hi);
  r(7, -38, 8, 18, shirt.dark);
  r(-15, -39, 30, 2, rim);
  r(-7, -32, 2, 11, shirt.dark);
  r(5, -32, 2, 11, shirt.deep);

  if (shirt.key === 'fire') {
    r(-15, -24, 30, 3, '#ffbe4a');
    r(-12, -26, 4, 2, '#fff299');
    r(-2, -27, 4, 3, '#fff299');
    r(8, -26, 4, 2, '#fff299');
  } else if (shirt.key === 'zombie') {
    r(-13, -34, 7, 6, '#48633e');
    r(-10, -33, 1, 4, '#243a24');
    r(-12, -31, 5, 1, '#243a24');
    r(6, -26, 6, 4, '#7a5a3c');
    r(-14, -18, 4, 3, shirt.mid);
    r(2, -18, 5, 4, shirt.dark);
  } else if (shirt.key === 'pink' && down) {
    r(-9, -39, 18, 4, '#fff2f7');
    r(-2, -36, 4, 4, '#ffd966');
  } else if (down) {
    r(-2, -38, 4, 15, shirt.trim);
    r(-1, -37, 2, 13, '#fff5cc');
  }

  drawJobEmblem(r, look.job, up);

  // Leather belt, brass buckle & side pouch
  r(-17, -23, 34, 5, '#2b1620');
  r(-16, -22, 32, 3, '#6e3b26');
  r(-4, -23, 8, 5, INK);
  r(-2, -22, 4, 3, '#ffda78');
  r(-1, -22, 2, 1, '#fff8d4');
  if (!up) {
    r(-14, -21, 5, 5, '#8c522d');
    r(-13, -20, 3, 2, '#d99658');
  }

  // Adventurer scarf / cloak collar & brass clasp
  if (down) {
    r(-15, -42, 30, 6, INK);
    r(-14, -41, 28, 4, cloak.mid);
    r(-12, -41, 14, 2, cloak.hi);
    r(-3, -39, 6, 5, '#ffd46b');
    r(-2, -38, 2, 2, '#fff9de');
  } else if (up) {
    r(-14, -42, 28, 6, cloak.dark);
    r(-12, -41, 24, 2, cloak.hi);
  } else {
    r(-12, -42, 24, 6, cloak.mid);
    r(4, -39, 5, 4, '#ffd46b');
  }

  // Swinging sleeves & hands
  const lArmY = -36 + (move > 0 ? 3 : move < 0 ? -2 : 0);
  const rArmY = -36 + (move < 0 ? 3 : move > 0 ? -2 : 0);
  const drawArm = (ax, ay, mainTone, shadeTone) => {
    r(ax - 1, ay - 1, 9, 17, INK);
    r(ax, ay, 7, 10, shadeTone);
    r(ax, ay, 5, 8, mainTone);
    r(ax + 1, ay + 1, 2, 4, shirt.hi);
    r(ax, ay + 9, 7, 3, '#f2bd6b');
    r(ax + 1, ay + 12, 5, 4, skin.base);
    r(ax + 1, ay + 12, 2, 2, skin.hi);
  };
  if (side) {
    drawArm(-3 + (move ? -stride : 0), lArmY, shirt.mid, shirt.dark);
  } else {
    drawArm(-22, lArmY, shirt.mid, shirt.dark);
    drawArm(15, rArmY, shirt.mid, shirt.dark);
  }

  // Glowing traveler lantern at off-hand when unlocked
  if (lantern >= 1) {
    const lx2 = side ? -17 : -25;
    const ly2 = -20;
    const lanternGlow = aura || '#ffde78';
    const prev = c.globalAlpha;
    c.globalAlpha = prev * 0.34;
    glow(c, px(lx2 + 3), px(ly2 + 3), px(13), lanternGlow);
    c.globalAlpha = prev;
    r(lx2, ly2 - 2, 7, 9, INK);
    r(lx2 + 1, ly2 - 1, 5, 1, '#d99e3b');
    r(lx2 + 1, ly2, 5, 5, lanternGlow);
    r(lx2 + 2, ly2 + 1, 3, 3, '#fffdf0');
    r(lx2 + 1, ly2 + 5, 5, 1, '#7a4923');
  }

  // Rounded 16-bit head outline
  r(-19, -68, 38, 29, INK);
  r(-16, -71, 32, 34, INK);
  r(-21, -64, 42, 21, INK);

  if (up) {
    r(-17, -68, 34, 29, hair.dark);
    r(-15, -69, 30, 24, hair.base);
    r(-13, -67, 22, 6, hair.hi);
    r(-14, -67, 24, 2, rim);
    if (hair.style === 'bangs3') {
      r(-8, -62, 16, 4, hair.accent);
      r(-3, -55, 6, 12, hair.hi);
    }
    for (const hx of [-12, -4, 4, 10]) r(hx, -50, 4, 8, hair.dark);
    r(-17, -63, 34, 3, '#c98e3b');
    r(-15, -62, 30, 1, '#ffe48a');
  } else {
    const fx = side ? -6 : -15;
    const fw = side ? 24 : 30;
    r(fx, -61, fw, 22, skin.base);
    r(fx, -43, fw, 4, skin.shade);
    if (side) {
      r(fx + 17, -50, 4, 4, skin.hi);
      r(fx + 10, -47, 5, 3, skin.blush);
      if (blink) {
        r(fx + 12, -52, 6, 2, INK);
      } else {
        r(fx + 13, -56, 5, 8, INK);
        r(fx + 14, -55, 2, 3, '#fff9ec');
        r(fx + 15, -50, 2, 2, '#4d7aa8');
      }
      r(fx + 12, -59, 6, 2, hair.dark);
      r(fx + 14, -44, 4, 2, skin.shade);
    } else {
      r(-13, -47, 5, 3, skin.blush);
      r(8, -47, 5, 3, skin.blush);
      r(-2, -44, 5, 2, '#a85a47');
      for (const ex of [-10, 5]) {
        if (blink) {
          r(ex, -51, 5, 2, INK);
        } else {
          r(ex, -56, 5, 8, INK);
          r(ex + 1, -55, 2, 3, '#fff9ec');
          r(ex + 2, -50, 2, 2, '#4270a3');
        }
        r(ex - 1, -59, 6, 2, hair.dark);
      }
    }

    r(-18, -70, 36, 12, hair.dark);
    r(-16, -71, 32, 10, hair.base);
    r(-13, -70, 20, 4, hair.hi);
    r(-13, -71, 22, 2, rim);
    r(-17, -64, 34, 4, '#b87b28');
    r(-15, -63, 30, 2, '#ffdc73');
    r(-4, -64, 8, 4, '#ffe896');
    r(-2, -63, 4, 2, '#fffef0');

    if (side) {
      r(-17, -62, 12, 19, hair.base);
      r(-17, -62, 5, 17, hair.dark);
      r(6, -61, 10, 5, hair.base);
      r(11, -59, 5, 5, hair.dark);
      if (hair.style === 'bangs3') {
        r(-15, -56, 4, 12, hair.accent);
        r(6, -59, 4, 3, hair.accent);
      }
    } else {
      r(-17, -61, 6, 18, hair.base);
      r(11, -61, 6, 18, hair.dark);
      r(-12, -60, 5, 6, hair.base);
      r(-5, -61, 6, 5, hair.hi);
      r(2, -60, 6, 5, hair.base);
      r(7, -60, 4, 6, hair.base);
      if (hair.style === 'bangs3') {
        r(-16, -54, 4, 10, hair.accent);
        r(12, -54, 4, 10, hair.accent);
        r(-3, -61, 3, 4, hair.accent);
      }
    }
  }

  if (!up && weapon) {
    drawWeapon(c, r, px, weapon, aura, false, clock);
  }

  c.restore();
}

export function drawHeroBackdrop(c, bgKey, w, h, clock = 0) {
  const key = bgKey || 'default';
  const vw = 48;
  const vh = 48;
  const sx = w / vw;
  const sy = h / vh;

  c.save();
  c.imageSmoothingEnabled = false;
  c.scale(sx, sy);

  const p = (x, y, rw, rh, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, rw, rh);
  };

  if (key === 'autumn') {
    p(0, 0, vw, 10, '#6e3459');
    p(0, 10, vw, 8, '#b85042');
    p(0, 18, vw, 8, '#e88b43');
    p(0, 26, vw, 6, '#ffd278');
    p(30, 14, 8, 8, '#fff0b3');
    p(28, 16, 12, 4, '#ffe08a');
    p(0, 25, vw, 7, '#7d3a33');
    p(4, 22, 16, 4, '#9e4736');
    p(26, 23, 18, 4, '#8f3f32');
    p(0, 32, vw, 16, '#233b5e');
    p(0, 35, vw, 3, '#315580');
    p(12, 34, 8, 1, '#ffcf78');
    p(28, 38, 10, 1, '#ffaa59');
    p(8, 42, 14, 1, '#4c79a6');
    p(0, 30, vw, 5, '#592d1e');
    p(0, 29, vw, 2, '#9c5633');
    for (let x = 2; x < vw; x += 6) {
      p(x, 26, 2, 4, '#6e3823');
    }
    p(0, 26, vw, 1, '#c97e48');
    p(0, 0, 12, 16, '#b83526');
    p(0, 0, 9, 11, '#eb682f');
    p(1, 2, 5, 5, '#ffc447');
    p(38, 0, 10, 14, '#a62e29');
    p(40, 0, 8, 10, '#e0582f');
    p(42, 2, 4, 4, '#ffba42');
    const drift = clock > 0 ? Math.floor(clock * 0.008) % 6 : 0;
    p(14 + drift, 18, 2, 1, '#ff8e38');
    p(22, 12 + drift, 2, 1, '#ffd24d');
    p(34 - drift, 24, 2, 1, '#e84e35');
  } else if (key === 'aurora') {
    p(0, 0, vw, 14, '#0c122e');
    p(0, 14, vw, 12, '#14244a');
    p(0, 26, vw, 8, '#1b3a5c');
    for (const [sx2, sy2, col] of [
      [6, 4, '#fff8d4'],
      [15, 7, '#bfe8ff'],
      [28, 3, '#ffffff'],
      [39, 6, '#ffe699'],
      [43, 12, '#d8f4ff'],
      [10, 13, '#ffffff'],
    ]) {
      p(sx2, sy2, 1, 1, col);
    }
    p(2, 6, 44, 4, '#24947a');
    p(6, 8, 36, 4, '#4ee0b0');
    p(12, 10, 26, 3, '#9effe2');
    p(0, 12, 22, 4, '#6e64bd');
    p(22, 13, 26, 3, '#52b8c9');
    p(10, 15, 18, 2, '#b09eff');
    p(0, 26, vw, 10, '#2a416b');
    p(4, 22, 14, 5, '#466999');
    p(8, 20, 6, 3, '#d9f2ff');
    p(26, 20, 18, 7, '#3b5b8a');
    p(32, 17, 7, 4, '#ebf8ff');
    p(0, 34, vw, 14, '#cfe6f2');
    p(0, 34, vw, 2, '#f2fbff');
    p(0, 39, vw, 9, '#9ab8d1');
    for (const tx of [4, 12, 36, 42]) {
      p(tx, 27, 4, 8, '#17383d');
      p(tx - 1, 30, 6, 5, '#1d4d4f');
      p(tx, 28, 2, 2, '#d8f5ff');
    }
  } else if (key === 'animals') {
    p(0, 0, vw, 14, '#4f9c99');
    p(0, 14, vw, 14, '#88cc99');
    p(0, 22, vw, 8, '#d2eb9e');
    p(0, 0, vw, 8, '#286140');
    p(0, 4, 14, 10, '#3a854b');
    p(34, 4, 14, 10, '#3a854b');
    p(16, 4, 16, 6, '#56a656');
    p(18, 10, 6, 18, '#fff7c22e');
    p(8, 24, 32, 12, '#4a5248');
    p(11, 22, 26, 14, '#656e5f');
    p(14, 26, 20, 10, '#2a221c');
    p(10, 22, 28, 3, '#61a84a');
    p(0, 34, vw, 14, '#448244');
    p(0, 34, vw, 2, '#79ba52');
    p(0, 40, vw, 8, '#326338');
    for (const [fx, fy, col] of [
      [6, 37, '#ffe073'],
      [14, 41, '#ff9eb5'],
      [35, 38, '#fff6d4'],
      [41, 42, '#ffe073'],
    ]) {
      p(fx, fy, 2, 2, col);
    }
    p(5, 31, 4, 4, '#fff7eb');
    p(5, 29, 1, 2, '#fff7eb');
    p(8, 29, 1, 2, '#fff7eb');
    p(6, 32, 1, 1, INK);
    p(38, 31, 5, 4, '#e07a34');
    p(38, 29, 1, 2, '#e07a34');
    p(42, 29, 1, 2, '#e07a34');
    p(39, 33, 3, 2, '#fff2e0');
    p(40, 32, 1, 1, INK);
  } else {
    p(0, 0, vw, 14, '#162040');
    p(0, 14, vw, 12, '#243559');
    p(0, 26, vw, 8, '#384c6e');
    p(10, 5, 1, 1, '#ffe89e');
    p(36, 4, 1, 1, '#d8ecff');
    p(24, 9, 1, 1, '#fff8d4');
    p(0, 24, 12, 10, '#2a2230');
    p(36, 23, 12, 11, '#2a2230');
    p(2, 27, 3, 3, '#ffcf6b');
    p(41, 27, 3, 3, '#ffcf6b');
    p(6, 12, 4, 24, '#472a1c');
    p(38, 12, 4, 24, '#472a1c');
    p(4, 10, 40, 4, '#5e3824');
    p(4, 9, 40, 1, '#c99750');
    for (const lx of [10, 34]) {
      p(lx, 14, 4, 5, '#120b07');
      p(lx + 1, 15, 2, 3, '#ffdf78');
      p(lx - 1, 14, 6, 4, '#ffb83b33');
    }
    p(0, 34, vw, 14, '#3a2d24');
    p(0, 34, vw, 2, '#695240');
    for (let x = 2; x < vw; x += 8) {
      p(x, 38, 6, 3, '#524034');
      p(x + 3, 43, 5, 3, '#47362b');
    }
  }

  c.restore();
}

function pxSvg(rows, palette) {
  const out = [];
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') {
        x += 1;
        continue;
      }
      const fill = palette[ch];
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w += 1;
      if (fill) {
        out.push(createElement('rect', { key: y * 32 + x, x, y, width: w, height: 1, fill }));
      }
      x += w;
    }
  }
  return out;
}

function rectList(defs) {
  return defs.map(([x, y, width, height, fill], idx) =>
    createElement('rect', { key: idx, x, y, width, height, fill }),
  );
}

function buildShirtIcon(pal) {
  return pxSvg([
    '................',
    '...KKKK..KKKK...',
    '..KHHHHKKHHHHK..',
    '.KHHMMHTTHMMHHK.',
    '.KHMDDHTTHDDMHK.',
    '.KMMKKMTTMKMMMK.',
    '.KK.KMMTTMMK.KK.',
    '....KMMTTMMK....',
    '....KMMTTMMK....',
    '....KMMTTMMK....',
    '....KDDDDDDK....',
    '....KMMTTMMK....',
    '....KDDMMDDK....',
    '....KKKKKKKK....',
    '................',
    '................',
  ], { K: INK, H: pal.hi, M: pal.mid, D: pal.dark, T: pal.trim });
}

function buildHairIcon(pal) {
  return pxSvg([
    '................',
    '.....KKKKKK.....',
    '...KKHHHHHHKK...',
    '..KHHMMMMMMMDK..',
    '.KHMMMMAAAMMMDK.',
    '.KMMMHMMMMMDMDK.',
    '.KMMKMMMMMMKMDK.',
    '.KMMKSSSSSSKMDK.',
    '.KAMKSKSSKSKADK.',
    '.KDMKSSSSSSKMDK.',
    '.KDK.KSSSSK.KDK.',
    '..KK..KKKK..KK..',
    '................',
    '................',
    '................',
    '................',
  ], { K: INK, H: pal.hi, M: pal.base, D: pal.dark, A: pal.accent, S: '#e0c7a8' });
}

function buildSkinIcon(pal) {
  return pxSvg([
    '................',
    '.....KKKKKK.....',
    '...KKHHHHHHKK...',
    '..KHHBBBBBBBSK..',
    '..KHBHBBBBBBSSK.',
    '..KHBBKBBKBBSSK.',
    '..KHBBBBBBBBSSK.',
    '..KBBRBBBBBRSSK.',
    '..KSBBBBBBBKSSK.',
    '...KSSBBBBSSSK..',
    '....KKSSSSKK....',
    '...KKCCCCCCKK...',
    '..KCCGGGGGGCCK..',
    '..KKKKKKKKKKKK..',
    '................',
    '................',
  ], { K: INK, H: pal.hi, B: pal.base, S: pal.shade, R: pal.blush, C: '#4a3528', G: '#c99750' });
}

function buildBgIcon(kind) {
  if (kind === 'autumn') {
    return rectList([
      [0, 0, 16, 16, INK_WARM],
      [1, 1, 14, 14, '#c99750'],
      [2, 2, 12, 4, '#b84a3d'],
      [2, 6, 12, 3, '#f09c48'],
      [2, 9, 12, 2, '#7d3b22'],
      [2, 11, 12, 3, '#29466e'],
      [10, 4, 3, 3, '#ffe68a'],
      [2, 2, 4, 4, '#e8582c'],
      [11, 2, 3, 3, '#f5b83d'],
      [4, 8, 8, 1, '#c97942'],
      [5, 12, 4, 1, '#ffd278'],
    ]);
  }
  if (kind === 'aurora') {
    return rectList([
      [0, 0, 16, 16, INK_WARM],
      [1, 1, 14, 14, '#c99750'],
      [2, 2, 12, 8, '#101c3d'],
      [3, 4, 10, 2, '#46e0b0'],
      [5, 5, 7, 2, '#a8ffe6'],
      [2, 6, 5, 2, '#8270d4'],
      [3, 3, 1, 1, '#fff8d4'],
      [11, 3, 1, 1, '#ffffff'],
      [2, 9, 12, 2, '#3a5a8a'],
      [9, 8, 3, 2, '#ebf8ff'],
      [2, 11, 12, 3, '#cfe6f2'],
    ]);
  }
  if (kind === 'animals') {
    return rectList([
      [0, 0, 16, 16, INK_WARM],
      [1, 1, 14, 14, '#c99750'],
      [2, 2, 12, 3, '#286140'],
      [2, 5, 12, 5, '#7ec495'],
      [4, 8, 8, 4, '#5e6658'],
      [5, 9, 6, 3, '#2a221c'],
      [2, 11, 12, 3, '#448244'],
      [3, 9, 2, 2, '#fff7eb'],
      [11, 9, 2, 2, '#e07a34'],
      [7, 12, 1, 1, '#ffe073'],
    ]);
  }
  return rectList([
    [0, 0, 16, 16, INK_WARM],
    [1, 1, 14, 14, '#c99750'],
    [2, 2, 12, 12, '#243559'],
    [4, 5, 8, 1, '#c99750'],
    [4, 6, 1, 7, '#5e3824'],
    [11, 6, 1, 7, '#5e3824'],
    [5, 7, 2, 2, '#ffdf78'],
    [9, 7, 2, 2, '#ffdf78'],
    [2, 12, 12, 2, '#524034'],
  ]);
}

const WEAPON_ICONS = {
  warrior_sword: pxSvg([
    '............KKK.',
    '...........KWWK.',
    '..........KWWBK.',
    '.........KWWBBK.',
    '........KWWBBK..',
    '.......KWWBBK...',
    '..KK..KWWBBK....',
    '..KYKKWWBBK.....',
    '...KYYWBBK......',
    '....KYYYK.......',
    '...KLKYYK.......',
    '..KLKLK.KK......',
    '.KKLK...........',
    '.KRLK...........',
    '..KK............',
    '................',
  ], { K: INK, W: '#eef8ff', B: '#8ea8c2', Y: '#ffd86b', L: '#7a4524', R: '#b8322c' }),

  lunar_scythe: pxSvg([
    '....KKKKKKK.....',
    '..KKBBBBBBWKK...',
    '.KBBWWWWWWWWKK..',
    '.KBBWWKKKKKKPK..',
    '..KBBK....KPPK..',
    '..KKK....KPPK...',
    '........KPPK....',
    '.......KPPK.....',
    '......KPPK......',
    '.....KPPK.......',
    '....KPPK........',
    '...KPPK.........',
    '..KPPK..........',
    '.KPPK...........',
    '.KKK............',
    '................',
  ], { K: INK, B: '#94b2e6', W: '#f2f7ff', P: '#5d4785' }),

  frost_sword: pxSvg([
    '............KKK.',
    '...........KWWK.',
    '..........KWCWK.',
    '.........KCCCBK.',
    '........KWCBBKK.',
    '.......KCCCBK...',
    '..KK..KWCCBK....',
    '..KCKKWCBBK.....',
    '...KCCWCBK......',
    '....KCCCK.......',
    '...KDKCCK.......',
    '..KDKDK.KK......',
    '.KKDK...........',
    '.KCDK...........',
    '..KK............',
    '................',
  ], { K: INK, W: '#ffffff', C: '#9ef2ff', B: '#3fa8cf', D: '#244b78' }),

  knight_sword: pxSvg([
    '.............KK.',
    '............KWWK',
    '...........KWWBK',
    '..........KWWBK.',
    '.........KWWBK..',
    '........KWWBK...',
    '.......KWWBK....',
    '..KK..KWWBK.....',
    '..KYYKWWBK......',
    '...KYYWBK.......',
    '...KSKYK........',
    '..KDKYK.K.......',
    '.KKDK...........',
    '.KSSK...........',
    '..KK............',
    '................',
  ], { K: INK, W: '#f5faff', B: '#7b99bd', Y: '#ffd86b', S: '#3c8be0', D: '#344c6e' }),

  magic_staff: pxSvg([
    '........KKKKK...',
    '.......KYYYYYK..',
    '......KYKCCCKYK.',
    '......KYKCWWKYK.',
    '......KYKCCCKYK.',
    '.......KYYYYYK..',
    '........KLLLK...',
    '.......KLLLK....',
    '......KLLLK.....',
    '.....KLLLK......',
    '....KLLLK.......',
    '...KLLLK........',
    '..KLLLK.........',
    '.KLLLK..........',
    '.KKKK...........',
    '................',
  ], { K: INK, Y: '#ffd966', C: '#62c4ff', W: '#ffffff', L: '#9c5c2d' }),

  heartwood_blade: pxSvg([
    '............KKK.',
    '...........KWWK.',
    '..........KWGGK.',
    '.........KWGGDK.',
    '........KWGGDK..',
    '.......KWGGDK...',
    '..KK..KWGGDK....',
    '..KGKKYGGDK.....',
    '...KYYGGDK......',
    '....KYYYK.......',
    '...KLKYYK.......',
    '..KLKLK.KK......',
    '.KKLK...........',
    '.KGLK...........',
    '..KK............',
    '................',
  ], { K: INK, W: '#ebfff4', G: '#6effb5', D: '#229e6b', Y: '#ffd966', L: '#7a4a2a' }),

  stillmind_staff: pxSvg([
    '.........KKKK...',
    '........KWWWWK..',
    '.......KWPWWPWK.',
    '.......KPPPPPPK.',
    '......KYYYYYYYYK',
    '.......KKKKKKKK.',
    '.......KLLLK....',
    '......KLLLK.....',
    '.....KLLLK......',
    '....KLLLK.......',
    '...KLLLK........',
    '..KLLLK.........',
    '.KLLLK..........',
    '.KKKK...........',
    '................',
    '................',
  ], { K: INK, W: '#f2e8ff', P: '#a970ff', Y: '#ffd966', L: '#6c5194' }),

  dewdrop_bow: pxSvg([
    '....KKKKK.......',
    '...KCCCCCKK.....',
    '..KCC.KK..CK....',
    '.KCC..W...CCK...',
    '.KC...W....CK...',
    '.KC..KWWWWWWWK..',
    '.KC...W...KWWK..',
    '.KCC..W...CCK...',
    '..KCC.W...CK....',
    '...KCCCCCCKK....',
    '....KKKKK.......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { K: INK, C: '#5ee6ff', W: '#e8fcff' }),

  dawnbreaker: pxSvg([
    '...........KKKK.',
    '..........KWWWK.',
    '.........KWWYWK.',
    '........KWWYYWK.',
    '.......KWWYYGK..',
    '......KWWYYGK...',
    '..KK.KWWYYGK....',
    '.KYYKWYYYYK.....',
    '..KYYWWWWK......',
    '...KYROYYK......',
    '..KLKYYYYK......',
    '.KLKLK.KK.......',
    'KKLK............',
    'KYLK............',
    '.KK.............',
    '................',
  ], { K: INK, W: '#fffbe0', Y: '#ffd954', G: '#e08e1b', O: '#ff8e38', R: '#b8322c', L: '#7a2c22' }),
};

export function EquipPixelIcon({ item, category = '', size = 48 }) {
  const name = typeof item === 'string' ? item : item?.name || '';
  const url = typeof item === 'string' ? item : item?.image_url || item?.equip_url || '';
  const combined = `${name} ${url}`.toLowerCase();
  const cat =
    category ||
    (combined.includes('shirt')
      ? 'shirt'
      : combined.includes('hair')
        ? 'hair'
        : combined.includes('skin')
          ? 'skin'
          : combined.includes('background')
            ? 'background'
            : 'weapon');

  let content;
  if (cat === 'shirt') {
    content = buildShirtIcon(detectShirt(combined));
  } else if (cat === 'hair') {
    content = buildHairIcon(detectHair(combined));
  } else if (cat === 'skin') {
    content = buildSkinIcon(detectSkin(combined));
  } else if (cat === 'background') {
    content = buildBgIcon(detectBg(combined) || 'default');
  } else {
    const wKey = detectWeaponKey(combined);
    content = WEAPON_ICONS[wKey] || WEAPON_ICONS.warrior_sword;
  }

  return createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 16 16',
      shapeRendering: 'crispEdges',
      'aria-hidden': 'true',
      className: 'equip-pixel-icon',
      style: { display: 'block', imageRendering: 'pixelated' },
    },
    content,
  );
}
