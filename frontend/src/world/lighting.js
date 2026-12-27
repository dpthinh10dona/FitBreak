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
    [218, 118, 34, '#ff983d', 1.2],
    [258, 118, 34, '#ff983d', 1.2],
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
    [240, 82, 72, '#ffe69e', 0.2],
    [123, 95, 44, '#ffbd54', 1.1],
    [356, 95, 44, '#ffbd54', 1.1],
    [160, 92, 30, '#8ff5d4', 0.5],
    [320, 92, 30, '#b5d6ff', 0.5],
    [366, 166, 30, '#90d8ff', 0.55],
    [365, 184, 52, '#b6d8ff', 0.65],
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
    [30, 70, 50, '#ffdf9c', 0.2],
    [450, 70, 50, '#ffdf9c', 0.2],
    [166, 52, 46, '#ffaa45', 1.1],
    [314, 52, 46, '#ffaa45', 1.1],
    [186, 95, 42, '#86f0c8', 0.8],
    [363, 200, 34, '#ffc85e', 1.2],
  ],
  forge: [
    [240, 84, 102, '#ff782b', 2.0],
    [166, 52, 44, '#ff9e3d', 1.1],
    [314, 52, 44, '#ff9e3d', 1.1],
    [52, 113, 44, '#ffaa45', 1.2],
    [61, 225, 34, '#6de8ff', 0.5],
    [96, 225, 34, '#ff7b3b', 0.7],
    [292, 104, 30, '#ffbb66', 0.9],
    [411, 222, 48, '#62d9ff', 0.65],
  ],
  library: [
    [240, 58, 90, '#9ed4ff', 0.2],
    [196, 61, 38, '#ffcb66', 1.5],
    [284, 61, 38, '#ffcb66', 1.5],
    [101, 171, 48, '#ffcb66', 1.6],
    [379, 171, 48, '#ffcb66', 1.6],
    [294, 92, 42, '#99a8ff', 0.8],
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
  dungeon: [
    [98, 52, 54, '#ff9640', 1.4],
    [186, 52, 54, '#ff9640', 1.4],
    [294, 52, 54, '#ff9640', 1.4],
    [382, 52, 54, '#ff9640', 1.4],
    [54, 192, 50, '#ff8836', 1.3],
    [426, 192, 50, '#ff8836', 1.3],
    [108, 194, 52, '#ff9442', 1.5],
    [240, 136, 74, '#ffcf70', 0.65],
    [92, 162, 42, '#5ce6aa', 0.45],
    [388, 146, 40, '#ffcf6e', 0.5],
  ],
  sanctum: [
    [240, 148, 96, '#5cf0e0', 0.35],
    [240, 148, 54, '#a8fff6', 0.25],
    [132, 152, 46, '#7df0b8', 0.3],
    [348, 152, 46, '#7be3ff', 0.3],
    [396, 114, 34, '#8ef5e4', 0.25],
    [240, 278, 48, '#b8ffdf', 0.15],
  ],
};

// Diagonal sunlit dustbeams emitted from arched windows inside each interior room.
const WINDOW_BEAMS = {
  home: [
    { x: 221, y: 60, w: 38, dx: -16, dy: 122, color: '#ffe8a8', alpha: 0.085 },
    { x: 24, y: 92, w: 14, dx: 48, dy: 72, color: '#ffd98a', alpha: 0.075 },
  ],
  shop: [
    { x: 222, y: 60, w: 36, dx: -14, dy: 120, color: '#ffe39c', alpha: 0.085 },
  ],
  care: [
    { x: 222, y: 60, w: 36, dx: -12, dy: 124, color: '#fff0bf', alpha: 0.085 },
  ],
  food: [
    { x: 74, y: 50, w: 24, dx: 18, dy: 96, color: '#ffe1a0', alpha: 0.075 },
    { x: 384, y: 50, w: 24, dx: -14, dy: 96, color: '#ffd18a', alpha: 0.055 },
  ],
  guild: [
    { x: 26, y: 48, w: 12, dx: 76, dy: 124, color: '#ffe2a3', alpha: 0.075 },
    { x: 444, y: 48, w: 12, dx: -76, dy: 124, color: '#ffd996', alpha: 0.07 },
  ],
  library: [
    { x: 214, y: 32, w: 52, dx: -18, dy: 152, color: '#a8dcff', alpha: 0.085 },
    { x: 224, y: 32, w: 32, dx: 18, dy: 144, color: '#d8c2ff', alpha: 0.055 },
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
  const godRayCache = new Map();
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

  function getGodRayCanvas(room, w, h) {
    const key = `${room}:${w}x${h}`;
    let canvas = godRayCache.get(key);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const clearingX = room === 'village' ? w * 0.52 : w * 0.5;
      const clearingY = h * 0.04;
      const washR = Math.max(w, h) * 0.62;
      const wash = ctx.createRadialGradient(clearingX, clearingY, 0, clearingX, clearingY, washR);
      wash.addColorStop(0, 'rgba(255, 244, 198, 0.92)');
      wash.addColorStop(0.38, 'rgba(255, 236, 174, 0.42)');
      wash.addColorStop(0.75, 'rgba(255, 224, 150, 0.08)');
      wash.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      // Gentle feathered diagonal sunlight veil fading softly toward edges and bottom
      const shafts = room === 'village' ? [0.34, 0.51, 0.67] : [0.32, 0.5, 0.68];
      for (const frac of shafts) {
        const cx = w * frac;
        const halfW = w * 0.14;
        const shiftX = -h * 0.16;
        const grad = ctx.createLinearGradient(cx, 0, cx + shiftX, h * 0.78);
        grad.addColorStop(0, 'rgba(255, 246, 206, 0.55)');
        grad.addColorStop(0.42, 'rgba(255, 238, 180, 0.2)');
        grad.addColorStop(1, 'rgba(255, 232, 162, 0)');
        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx - halfW * 0.65, 0);
        ctx.lineTo(cx + halfW * 0.65, 0);
        ctx.lineTo(cx + shiftX + halfW * 1.15, h * 0.82);
        ctx.lineTo(cx + shiftX - halfW * 1.15, h * 0.82);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Soft horizontal edge mask so rays fade cleanly to alpha = 0 at left and right
      ctx.globalCompositeOperation = 'destination-in';
      const hMask = ctx.createLinearGradient(0, 0, w, 0);
      hMask.addColorStop(0, 'rgba(0,0,0,0)');
      hMask.addColorStop(0.18, 'rgba(0,0,0,1)');
      hMask.addColorStop(0.82, 'rgba(0,0,0,1)');
      hMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hMask;
      ctx.fillRect(0, 0, w, h);

      // Soft vertical bottom mask so wash dissolves before the lower edge
      const vMask = ctx.createLinearGradient(0, 0, 0, h);
      vMask.addColorStop(0, 'rgba(0,0,0,1)');
      vMask.addColorStop(0.5, 'rgba(0,0,0,0.65)');
      vMask.addColorStop(0.84, 'rgba(0,0,0,0)');
      vMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = vMask;
      ctx.fillRect(0, 0, w, h);

      godRayCache.set(key, canvas);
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
      const scratch = document.createElement('canvas');
      scratch.width = w;
      scratch.height = h;
      const sctx = scratch.getContext('2d');
      ctx.globalCompositeOperation = 'lighter';
      for (const beam of beams) {
        sctx.globalCompositeOperation = 'source-over';
        sctx.clearRect(0, 0, w, h);

        const topLeft = beam.x;
        const topRight = beam.x + beam.w;
        const spread = beam.w * 0.48;
        const botLeft = beam.x + beam.dx;
        const botRight = beam.x + beam.dx + beam.w + spread;
        const y0 = beam.y;
        const y1 = beam.y + beam.dy;

        const topMidX = (topLeft + topRight) / 2;
        const botMidX = (botLeft + botRight) / 2;
        const lenGrad = sctx.createLinearGradient(topMidX, y0, botMidX, y1);
        lenGrad.addColorStop(0, beam.color);
        lenGrad.addColorStop(0.18, beam.color);
        lenGrad.addColorStop(0.7, beam.color);
        lenGrad.addColorStop(1, 'rgba(0,0,0,0)');

        // Soften outer glow pass + core pass (velvety edges cached offscreen)
        sctx.save();
        if ('filter' in sctx) sctx.filter = 'blur(6px)';
        sctx.fillStyle = lenGrad;
        sctx.globalAlpha = beam.alpha * 0.42;
        sctx.beginPath();
        sctx.moveTo(topLeft - 8, y0);
        sctx.lineTo(topRight + 8, y0);
        sctx.lineTo(botRight + 16, y1);
        sctx.lineTo(botLeft - 16, y1);
        sctx.closePath();
        sctx.fill();

        sctx.globalAlpha = beam.alpha * 0.68;
        sctx.beginPath();
        sctx.moveTo(topLeft, y0);
        sctx.lineTo(topRight, y0);
        sctx.lineTo(botRight, y1);
        sctx.lineTo(botLeft, y1);
        sctx.closePath();
        sctx.fill();
        sctx.restore();

        // Fade softly along the vertical travel from sill down to the floor
        sctx.globalCompositeOperation = 'destination-in';
        sctx.globalAlpha = 1;
        const vFade = sctx.createLinearGradient(topMidX, y0, botMidX, y1);
        vFade.addColorStop(0, 'rgba(0,0,0,0.08)');
        vFade.addColorStop(0.12, 'rgba(0,0,0,1)');
        vFade.addColorStop(0.55, 'rgba(0,0,0,0.5)');
        vFade.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = vFade;
        sctx.fillRect(0, 0, w, h);

        ctx.drawImage(scratch, 0, 0);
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
      weather = { id: 'sunny', sun: 1, rain: 0, mist: 0 },
    } = opts;

    const wxSun = weather && typeof weather.sun === 'number' ? weather.sun : 1;
    const wxRain = weather && typeof weather.rain === 'number' ? weather.rain : 0;
    const wxMist = weather && typeof weather.mist === 'number' ? weather.mist : 0;

    const outdoor = room === 'village' || room === 'field' || room === 'garden' || room === 'market';
    const flicker = reduced ? 0 : Math.sin(clock * 0.006) * 2.5 + Math.cos(clock * 0.013) * 1.5;

    // 1. Soft feathered cached sunlight wash during dawn/afternoon in outdoor sunny scenes
    if (outdoor && !arena && night < 0.45 && wxSun > 0.05 && (room === 'village' || (room === 'field' && region === 0))) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const pulse = reduced ? 1 : 0.92 + Math.sin(clock * 0.0007) * 0.08;
      c.globalAlpha = (1 - night / 0.45) * 0.075 * pulse * wxSun;
      const shift = reduced ? 0 : Math.sin(clock * 0.0005) * 8;
      c.drawImage(getGodRayCanvas(room, w, h), Math.round(shift), 0);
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
    } else if (room === 'dungeon') {
      tint = '#0f111c';
      alpha = arena ? 0.26 : 0.36;
    } else if (room === 'sanctum') {
      tint = '#0b1c22';
      alpha = 0.3;
    } else {
      // Cozy warm interior shade
      tint = '#1b110d';
      alpha = 0.2;
    }

    // Blend outdoor ambient tint/alpha with rain & mist weather states
    if (outdoor) {
      if (wxRain > 0.01) {
        tint = lerpHex(tint, '#132238', Math.min(1, wxRain * 0.85));
        alpha += 0.16 * wxRain;
      }
      if (wxMist > 0.01) {
        tint = lerpHex(tint, '#1f3344', Math.min(1, wxMist * 0.6));
        alpha += 0.08 * wxMist;
      }
      alpha = Math.min(0.68, alpha);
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
