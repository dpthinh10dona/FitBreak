// Offscreen HD-2D dynamic lighting overlay for Vitalia.
// Renders soft ambient dusk/night tint, carves out warm lantern light pools
// around map lamps and the player's carried lantern, and adds subtle god-rays.

const SKIN_GLOW = ['#ffcf6e', '#6fffd2', '#82beff', '#d0a3ff', '#ffc44d'];

const ROOM_LIGHTS = {
  village: [
    [280, 56, 40, '#ffae40', 1],
    [354, 56, 40, '#ffae40', 1],
    [135, 118, 46, '#ffb84d', 1],
    [102, 118, 34, '#ffb84d', 1],
    [168, 118, 34, '#ffb84d', 1],
    [463, 108, 36, '#ffb84d', 1],
    [506, 108, 36, '#ffb84d', 1],
    [68, 250, 42, '#ffab3d', 1],
    [178, 250, 40, '#ffab3d', 1],
    [258, 260, 36, '#ffc25e', 1],
    [358, 260, 36, '#ffc25e', 1],
    [516, 286, 48, '#ff9d38', 1],
  ],
  home: [
    [239, 76, 76, '#ffe9a8', 0.2],
    [28, 114, 48, '#ffe09c', 0.2],
    [216, 118, 40, '#ffbe58', 1.2],
    [266, 113, 36, '#ffc862', 1.6],
    [432, 161, 46, '#ffbd54', 1.2],
    [66, 213, 44, '#ffbd54', 1.2],
  ],
  shop: [
    [240, 44, 72, '#ffe69e', 0.2],
    [32, 62, 42, '#ffdf9a', 0.2],
    [446, 62, 42, '#ffdf9a', 0.2],
    [174, 46, 42, '#ffbd54', 1.1],
    [306, 46, 42, '#ffbd54', 1.1],
    [434, 114, 40, '#ffbe58', 1.2],
    [416, 148, 52, '#b6d8ff', 0.6],
  ],
  care: [
    [239, 80, 78, '#ffebb3', 0.2],
    [208, 137, 46, '#7bf0c8', 0.8],
    [274, 134, 36, '#ffcf6b', 1.6],
    [66, 234, 42, '#ffcf6b', 1.1],
    [447, 233, 42, '#8ef5cb', 0.7],
  ],
  food: [
    [240, 110, 92, '#ff9940', 1.8],
    [85, 64, 52, '#ffe09e', 0.2],
    [395, 63, 52, '#ffe09e', 0.2],
    [183, 98, 40, '#ffb84d', 0.9],
    [289, 94, 38, '#ffc85e', 1.6],
  ],
  guild: [
    [34, 62, 48, '#ffdf9c', 0.2],
    [446, 62, 48, '#ffdf9c', 0.2],
    [150, 36, 46, '#ffaa45', 1.1],
    [332, 36, 46, '#ffaa45', 1.1],
    [184, 78, 42, '#86f0c8', 0.7],
    [432, 108, 38, '#ffbe58', 1.2],
  ],
  forge: [
    [240, 74, 98, '#ff782b', 2.1],
    [154, 40, 46, '#ff9e3d', 1.1],
    [325, 40, 46, '#ff9e3d', 1.1],
    [44, 96, 42, '#ffaa45', 1.2],
    [414, 214, 48, '#62d9ff', 0.6],
  ],
  library: [
    [240, 48, 88, '#9ed4ff', 0.2],
    [153, 60, 36, '#ffcb66', 1.5],
    [328, 60, 36, '#ffcb66', 1.5],
    [100, 152, 48, '#ffcb66', 1.6],
    [383, 152, 48, '#ffcb66', 1.6],
    [314, 92, 42, '#99a8ff', 0.8],
  ],
  market: [
    [53, 105, 36, '#ffcb6b', 1.0],
    [158, 105, 36, '#ffcb6b', 1.0],
    [187, 95, 40, '#ffd478', 1.0],
    [292, 95, 40, '#ffd478', 1.0],
    [319, 105, 36, '#ffcb6b', 1.0],
    [424, 105, 36, '#ffcb6b', 1.0],
  ],
  garden: [
    [240, 88, 86, '#d9b8ff', 0.6],
    [84, 72, 46, '#7ce8ff', 0.6],
    [398, 72, 46, '#e2a3ff', 0.6],
    [44, 184, 44, '#7ce8ff', 0.6],
    [442, 184, 44, '#e2a3ff', 0.6],
  ],
  field: [
    [86, 90, 44, '#ffcf6e', 1],
    [394, 90, 44, '#ffcf6e', 1],
    [79, 217, 44, '#ffcf6e', 1],
    [401, 218, 44, '#ffcf6e', 1],
  ],
};

// Diagonal sunlit dustbeams emitted from arched windows inside each interior room.
const WINDOW_BEAMS = {
  home: [
    { x: 221, y: 60, w: 38, dx: -16, dy: 122, color: '#ffe8a8', alpha: 0.085 },
    { x: 24, y: 92, w: 14, dx: 48, dy: 72, color: '#ffd98a', alpha: 0.075 },
  ],
  shop: [
    { x: 212, y: 24, w: 52, dx: -44, dy: 158, color: '#ffe39c', alpha: 0.08 },
    { x: 18, y: 48, w: 18, dx: 72, dy: 108, color: '#ffd68a', alpha: 0.065 },
  ],
  care: [
    { x: 222, y: 60, w: 36, dx: -12, dy: 124, color: '#fff0bf', alpha: 0.085 },
  ],
  food: [
    { x: 74, y: 50, w: 24, dx: 18, dy: 96, color: '#ffe1a0', alpha: 0.075 },
    { x: 384, y: 50, w: 24, dx: -14, dy: 96, color: '#ffd18a', alpha: 0.055 },
  ],
  guild: [
    { x: 18, y: 42, w: 22, dx: 80, dy: 126, color: '#ffe2a3', alpha: 0.07 },
    { x: 434, y: 42, w: 22, dx: -78, dy: 126, color: '#ffd996', alpha: 0.065 },
  ],
  library: [
    { x: 204, y: 22, w: 72, dx: -26, dy: 176, color: '#a8dcff', alpha: 0.095 },
    { x: 218, y: 22, w: 40, dx: 24, dy: 164, color: '#d8c2ff', alpha: 0.06 },
  ],
};

const FIELD_LANTERNS = [
  [
    [80, 82, 44, '#ffcf6e', 1],
    [405, 84, 44, '#ffcf6e', 1],
    [39, 204, 44, '#ffcf6e', 1],
    [440, 210, 44, '#ffcf6e', 1],
  ],
  [
    [100, 91, 44, '#ffcf6e', 1],
    [380, 91, 44, '#ffcf6e', 1],
    [101, 209, 44, '#ffcf6e', 1],
    [379, 210, 44, '#ffcf6e', 1],
  ],
  [
    [96, 108, 44, '#ffcf6e', 1],
    [383, 104, 44, '#ffcf6e', 1],
    [97, 237, 44, '#ffcf6e', 1],
    [382, 233, 44, '#ffcf6e', 1],
  ],
  [
    [79, 87, 44, '#ffcf6e', 1],
    [400, 87, 44, '#ffcf6e', 1],
    [76, 229, 44, '#ffcf6e', 1],
    [403, 229, 44, '#ffcf6e', 1],
  ],
  [
    [77, 81, 44, '#ffcf6e', 1],
    [400, 83, 44, '#ffcf6e', 1],
    [80, 208, 44, '#ffcf6e', 1],
    [399, 207, 44, '#ffcf6e', 1],
  ],
];

function fieldLights(region) {
  if (region === 6) {
    return [
      [58, 100, 46, '#ffcf6e'],
      [422, 100, 46, '#ffcf6e'],
      [58, 180, 46, '#ffcf6e'],
      [422, 180, 46, '#ffcf6e'],
      [58, 256, 46, '#ffcf6e'],
      [422, 256, 46, '#ffcf6e'],
    ];
  }
  if (region === 7) {
    return [
      [96, 82, 48, '#8ff5e8'],
      [384, 82, 48, '#ffdf88'],
    ];
  }
  return FIELD_LANTERNS[region] || ROOM_LIGHTS.field;
}

function lerpHex(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * k);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * k);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * k);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

export function createLighting() {
  const SPRITE_SIZE = 128;
  const SPRITE_HALF = SPRITE_SIZE / 2;
  const lightCanvas = document.createElement('canvas');
  const lightCtx = lightCanvas.getContext('2d');
  const warmCache = new Map();
  const vignetteCache = new Map();
  const beamCache = new Map();
  let punchSprite = null;

  function ensureSize(w, h) {
    const lw = Math.max(1, Math.ceil(w / 2));
    const lh = Math.max(1, Math.ceil(h / 2));
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
      lightCanvas.width = lw;
      lightCanvas.height = lh;
    }
    return [lw, lh];
  }

  function getPunchSprite() {
    if (!punchSprite) {
      punchSprite = document.createElement('canvas');
      punchSprite.width = SPRITE_SIZE;
      punchSprite.height = SPRITE_SIZE;
      const ctx = punchSprite.getContext('2d');
      const grad = ctx.createRadialGradient(SPRITE_HALF, SPRITE_HALF, 0, SPRITE_HALF, SPRITE_HALF, SPRITE_HALF);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0.55)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    }
    return punchSprite;
  }

  function getWarmSprite(color) {
    let sprite = warmCache.get(color);
    if (!sprite) {
      sprite = document.createElement('canvas');
      sprite.width = SPRITE_SIZE;
      sprite.height = SPRITE_SIZE;
      const ctx = sprite.getContext('2d');
      const grad = ctx.createRadialGradient(SPRITE_HALF, SPRITE_HALF, 0, SPRITE_HALF, SPRITE_HALF, SPRITE_HALF);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      warmCache.set(color, sprite);
    }
    return sprite;
  }

  function getVignette(w, h, arena) {
    const key = `${w}x${h}:${arena ? 1 : 0}`;
    let canvas = vignetteCache.get(key);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.36, w / 2, h / 2, Math.max(w, h) * 0.66);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, arena ? 'rgba(6,4,12,0.34)' : 'rgba(6,4,12,0.24)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      vignetteCache.set(key, canvas);
    }
    return canvas;
  }

  function getBeamCanvas(room, beams, w, h) {
    const key = `${room}:${w}x${h}`;
    let canvas = beamCache.get(key);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.globalCompositeOperation = 'lighter';
      for (const beam of beams) {
        const steps = 18;
        for (let i = 0; i < steps; i++) {
          const k = i / steps;
          const bx = Math.round(beam.x + beam.dx * k);
          const by = Math.round(beam.y + beam.dy * k);
          const bw = Math.round(beam.w * (1 + k * 0.48));
          const bh = Math.ceil(beam.dy / steps) + 1;
          ctx.globalAlpha = beam.alpha * (1 - k * 0.82);
          ctx.fillStyle = beam.color;
          ctx.fillRect(bx, by, bw, bh);
        }
      }
      beamCache.set(key, canvas);
    }
    return canvas;
  }

  function punchPool(ctx, x, y, radius, strength = 1) {
    if (radius <= 0 || strength <= 0) return;
    ctx.globalAlpha = strength;
    ctx.drawImage(getPunchSprite(), x - radius, y - radius, radius * 2, radius * 2);
  }

  function addWarmth(ctx, x, y, radius, color, alpha) {
    if (radius <= 0 || alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(getWarmSprite(color), x - radius, y - radius, radius * 2, radius * 2);
  }

  return function renderLighting(c, w, h, opts) {
    const {
      room,
      region = 0,
      night = 0,
      clock = 0,
      playerX = 0,
      playerY = 0,
      player = {},
      arena = false,
      reduced = false,
    } = opts;

    const outdoor = room === 'village' || room === 'field' || room === 'garden' || room === 'market';
    const flicker = reduced ? 0 : Math.sin(clock * 0.006) * 2.5 + Math.cos(clock * 0.013) * 1.5;

    // 1. Slanted god-rays during dawn/afternoon in outdoor sunny scenes
    if (outdoor && !arena && night < 0.45 && (room === 'village' || (room === 'field' && region === 0))) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const rayAlpha = (1 - night / 0.45) * 0.065;
      c.fillStyle = '#fff0b3';
      c.globalAlpha = rayAlpha;
      const shift = reduced ? 0 : Math.sin(clock * 0.0005) * 14;
      for (const rx of room === 'village' ? [230, 325, 420] : [130, 240, 340]) {
        c.beginPath();
        c.moveTo(rx + shift, 0);
        c.lineTo(rx + 42 + shift, 0);
        c.lineTo(rx - 44 + shift, h);
        c.lineTo(rx - 96 + shift, h);
        c.closePath();
        c.fill();
      }
      c.restore();
    }

    // 1b. Diagonal sunlit dustbeams from arched windows in indoor rooms (cached per room & size)
    const beams = !outdoor && WINDOW_BEAMS[room];
    if (beams) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = reduced ? 1 : 0.88 + Math.sin(clock * 0.0012) * 0.12;
      c.drawImage(getBeamCanvas(room, beams, w, h), 0, 0);
      c.restore();
    }

    // 2. Ambient tint strength per room / biome
    let tint;
    let alpha;
    if (room === 'village') {
      tint = lerpHex('#3a221d', '#0d1338', (night - 0.15) / 0.45);
      alpha = arena ? 0.14 : night * 0.46;
    } else if (room === 'garden') {
      tint = '#160e3a';
      alpha = 0.24 + night * 0.16;
    } else if (room === 'market') {
      alpha = night * 0.28;
      tint = lerpHex('#382012', '#10183a', (night - 0.2) / 0.45);
    } else if (room === 'field') {
      const tones = ['#0e1f1c', '#0d1a38', '#3a2112', '#10243d', '#2e0e12', '#1a0e3a', '#0a1829', '#09102e'];
      tint = tones[region] || '#0e1435';
      const base = [0.1, 0.24, 0.12, 0.16, 0.24, 0.28, 0.32, 0.36][region] || 0.16;
      alpha = arena ? base * 0.65 : base + night * 0.16;
    } else {
      // Cozy warm interior shade
      tint = '#1b110d';
      alpha = 0.2;
    }

    const lamps = room === 'field' ? fieldLights(region) : ROOM_LIGHTS[room] || [];

    if (alpha > 0.02) {
      const [lw, lh] = ensureSize(w, h);
      const sx = lw / w;
      const sy = lh / h;
      lightCtx.globalCompositeOperation = 'source-over';
      lightCtx.clearRect(0, 0, lw, lh);
      lightCtx.fillStyle = tint;
      lightCtx.globalAlpha = alpha;
      lightCtx.fillRect(0, 0, lw, lh);
      lightCtx.globalCompositeOperation = 'destination-out';

      for (let i = 0; i < lamps.length; i++) {
        const [lx, ly, r, , fw = 1] = lamps[i];
        const lFlick = reduced ? 0 : Math.sin(clock * 0.007 + i * 2.1) * 1.8 * fw + Math.cos(clock * 0.015 + i * 1.3) * 1.2 * fw;
        punchPool(lightCtx, lx * sx, ly * sy, (r + lFlick) * sx, 0.92);
      }

      // Player's carried lantern pool
      const lanternBonus = (player.lantern >= 1 ? 14 : 0) + (player.skin || 0) * 6;
      const heroR = (arena ? 66 : 58) + lanternBonus + flicker;
      punchPool(lightCtx, playerX * sx, (playerY - 14) * sy, heroR * sx, 0.96);
      lightCtx.globalAlpha = 1;

      const prevSmooth = c.imageSmoothingEnabled;
      c.imageSmoothingEnabled = true;
      c.drawImage(lightCanvas, 0, 0, w, h);
      c.imageSmoothingEnabled = prevSmooth;
    }

    // 3. Soft additive warm bloom over lamps & player lantern
    c.save();
    c.globalCompositeOperation = 'lighter';
    const bloomStrength = outdoor ? 0.09 + night * 0.16 : 0.135;
    for (let i = 0; i < lamps.length; i++) {
      const [lx, ly, r, color, fw = 1] = lamps[i];
      const lFlick = reduced ? 0 : Math.sin(clock * 0.008 + i * 1.7) * 1.6 * fw;
      addWarmth(c, lx, ly, r * 0.78 + lFlick, color, bloomStrength * (1 + (reduced ? 0 : Math.sin(clock * 0.011 + i) * 0.08 * fw)));
    }
    const heroColor = SKIN_GLOW[player.skin || 0] || SKIN_GLOW[0];
    if (player.lantern >= 1 || !outdoor || night > 0.25) {
      addWarmth(c, playerX, playerY - 14, 34 + (player.skin || 0) * 4 + flicker * 0.4, heroColor, outdoor ? 0.1 + night * 0.14 : 0.11);
    }
    c.restore();

    // 4. Gentle radial vignette framing the scene with depth (cached per size & mode)
    c.drawImage(getVignette(w, h, arena), 0, 0);
  };
}
