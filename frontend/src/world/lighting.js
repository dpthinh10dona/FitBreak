// Offscreen HD-2D dynamic lighting overlay for Vitalia.
// Renders soft ambient dusk/night tint, carves out warm lantern light pools
// around map lamps and the player's carried lantern, and adds subtle god-rays.

const SKIN_GLOW = ['#ffcf6e', '#6fffd2', '#82beff', '#d0a3ff', '#ffc44d'];

const ROOM_LIGHTS = {
  village: [
    [280, 56, 40, '#ffae40'],
    [354, 56, 40, '#ffae40'],
    [135, 118, 46, '#ffb84d'],
    [102, 118, 34, '#ffb84d'],
    [168, 118, 34, '#ffb84d'],
    [463, 108, 36, '#ffb84d'],
    [506, 108, 36, '#ffb84d'],
    [68, 250, 42, '#ffab3d'],
    [178, 250, 40, '#ffab3d'],
    [258, 260, 36, '#ffc25e'],
    [358, 260, 36, '#ffc25e'],
    [516, 286, 48, '#ff9d38'],
  ],
  home: [
    [240, 62, 66, '#ffe6a3'],
    [168, 92, 38, '#ffbd54'],
    [310, 92, 38, '#ffbd54'],
    [426, 174, 42, '#ffbd54'],
    [82, 224, 38, '#ffbd54'],
  ],
  shop: [
    [240, 62, 62, '#ffe09c'],
    [132, 92, 42, '#ffbe58'],
    [348, 92, 42, '#ffbe58'],
  ],
  care: [
    [240, 62, 68, '#d4fff0'],
    [140, 110, 44, '#7bf0c8'],
    [340, 185, 44, '#ffcf6b'],
  ],
  food: [
    [240, 82, 76, '#ff9944'],
    [128, 128, 42, '#ffbb55'],
    [348, 146, 40, '#ffbd58'],
  ],
  guild: [
    [240, 74, 62, '#ffda88'],
    [135, 110, 44, '#ffaa45'],
    [345, 110, 44, '#ffaa45'],
  ],
  forge: [
    [240, 86, 86, '#ff7d30'],
    [138, 112, 44, '#ff9e3d'],
    [342, 112, 42, '#ffaa45'],
  ],
  library: [
    [240, 62, 82, '#b6d8ff'],
    [162, 104, 34, '#ffcb66'],
    [322, 104, 34, '#ffcb66'],
    [104, 174, 44, '#ffcb66'],
    [376, 174, 44, '#ffcb66'],
  ],
  market: [
    [106, 88, 42, '#ffcb6b'],
    [240, 78, 52, '#ffd982'],
    [372, 88, 42, '#ffcb6b'],
  ],
  garden: [
    [240, 88, 86, '#d9b8ff'],
    [84, 72, 46, '#7ce8ff'],
    [398, 72, 46, '#e2a3ff'],
    [44, 184, 44, '#7ce8ff'],
    [442, 184, 44, '#e2a3ff'],
  ],
  field: [
    [58, 78, 44, '#ffcf6e'],
    [422, 78, 44, '#ffcf6e'],
    [42, 220, 44, '#ffcf6e'],
    [438, 220, 44, '#ffcf6e'],
  ],
};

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
  return ROOM_LIGHTS.field;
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
  const lightCanvas = document.createElement('canvas');
  const lightCtx = lightCanvas.getContext('2d');

  function ensureSize(w, h) {
    if (lightCanvas.width !== w || lightCanvas.height !== h) {
      lightCanvas.width = w;
      lightCanvas.height = h;
    }
  }

  function punchPool(ctx, x, y, radius, strength = 1) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(0,0,0,${strength})`);
    grad.addColorStop(0.55, `rgba(0,0,0,${strength * 0.55})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function addWarmth(ctx, x, y, radius, color, alpha) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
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
      ensureSize(w, h);
      lightCtx.globalCompositeOperation = 'source-over';
      lightCtx.clearRect(0, 0, w, h);
      lightCtx.fillStyle = tint;
      lightCtx.globalAlpha = alpha;
      lightCtx.fillRect(0, 0, w, h);
      lightCtx.globalAlpha = 1;
      lightCtx.globalCompositeOperation = 'destination-out';

      for (const [lx, ly, r] of lamps) {
        punchPool(lightCtx, lx, ly, r + flicker, 0.92);
      }

      // Player's carried lantern pool
      const lanternBonus = (player.lantern >= 1 ? 14 : 0) + (player.skin || 0) * 6;
      const heroR = (arena ? 66 : 58) + lanternBonus + flicker;
      punchPool(lightCtx, playerX, playerY - 14, heroR, 0.96);

      c.drawImage(lightCanvas, 0, 0);
    }

    // 3. Soft additive warm bloom over lamps & player lantern
    c.save();
    c.globalCompositeOperation = 'lighter';
    const bloomStrength = outdoor ? 0.09 + night * 0.16 : 0.14;
    for (const [lx, ly, r, color] of lamps) {
      addWarmth(c, lx, ly, r * 0.78 + flicker * 0.6, color, bloomStrength);
    }
    const heroColor = SKIN_GLOW[player.skin || 0] || SKIN_GLOW[0];
    if (player.lantern >= 1 || !outdoor || night > 0.25) {
      addWarmth(c, playerX, playerY - 14, 34 + (player.skin || 0) * 4 + flicker * 0.4, heroColor, outdoor ? 0.1 + night * 0.14 : 0.11);
    }
    c.restore();

    // 4. Gentle radial vignette framing the scene with depth
    const vig = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.36, w / 2, h / 2, Math.max(w, h) * 0.66);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, arena ? 'rgba(6,4,12,0.34)' : 'rgba(6,4,12,0.24)');
    c.fillStyle = vig;
    c.fillRect(0, 0, w, h);
  };
}
