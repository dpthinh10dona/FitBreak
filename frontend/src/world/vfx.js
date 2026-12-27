// Pure visual effects & ambient motion manager for Vitalia HD-2D canvas.
// Never mutates combat math or replay inputs.

const FIELD_LANTERNS = [
  [
    [80, 82],
    [405, 84],
    [39, 204],
    [440, 210],
  ],
  [
    [100, 91],
    [380, 91],
    [101, 209],
    [379, 210],
  ],
  [
    [96, 108],
    [383, 104],
    [97, 237],
    [382, 233],
  ],
  [
    [79, 87],
    [400, 87],
    [76, 229],
    [403, 229],
  ],
  [
    [77, 81],
    [400, 83],
    [80, 208],
    [399, 207],
  ],
];

const FIELD_MOTE_COLORS = ['#d8ff9e', '#9ef5ff', '#ffe4a3', '#cceeff', '#ffaa55', '#e4b8ff', '#ccf5ff', '#ffe994'];

let activeVfx = null;

export function triggerRaidHit(x = 240, y = 134, dmgText = '', reduced = false) {
  activeVfx?.triggerRaidHit(x, y, dmgText, reduced);
}

export function createVfx() {
  let particles = [];
  let floats = [];
  let afterimages = [];
  let slashes = [];
  let rings = [];
  let shakeTime = 0;
  let shakeMag = 0;
  let shakeDuration = 160;
  let hitFlash = 0;
  let bossKnock = 0;
  let lastEnemy = null;
  let lastHp = null;
  let lastStrike = null;
  let lastDodge = -1;
  let lastGuard = -1;
  let lastSkill = 0;
  let warnedStrike = -1;

  function spawn(p) {
    if (particles.length > 180) particles.shift();
    particles.push(p);
  }

  function resetCombat() {
    lastEnemy = null;
    lastHp = null;
    lastStrike = null;
    lastDodge = -1;
    lastGuard = -1;
    lastSkill = 0;
    warnedStrike = -1;
    hitFlash = 0;
    bossKnock = 0;
    shakeTime = 0;
    shakeMag = 0;
    shakeDuration = 160;
    afterimages = [];
    slashes = [];
    rings = [];
  }

  function addShake(mag, ms = 160) {
    if (shakeTime <= 0 || mag >= shakeMag) {
      shakeMag = mag;
      shakeDuration = ms;
    }
    shakeTime = Math.max(shakeTime, ms);
  }

  function addFloat(x, y, text, color, scale = 1) {
    floats.push({ x, y, vx: (Math.random() - 0.5) * 18, vy: -42 * scale, text, color, scale, life: 0, max: 0.9 });
  }

  function burst(x, y, color, count = 10, speed = 46, gravity = 60, size = 2) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.45 + Math.random() * 0.75);
      spawn({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 12,
        g: gravity,
        color,
        size: size + (Math.random() > 0.7 ? 1 : 0),
        life: 0,
        max: 0.35 + Math.random() * 0.3,
      });
    }
  }

  function observeCombat(arena, player, x, y, enemyX, enemyY, reduced, sfx) {
    const n = arena.inputs.length;
    if (lastEnemy === null) {
      lastEnemy = arena.enemy;
      lastHp = arena.hp;
      lastStrike = arena.strike;
      lastDodge = arena.dodge;
      lastGuard = arena.guard;
      lastSkill = arena.skill;
    }

    // Telegraph warning sound once per attack cycle
    if (arena.strike - n <= 6 && arena.strike !== warnedStrike) {
      warnedStrike = arena.strike;
      sfx?.('bossCharge');
    }

    // Player swung
    if (arena.swing === n + 1) {
      const isSkill = arena.skill > lastSkill;
      const job = player.job || 'warrior';
      const angle = Math.atan2(enemyY - 22 - (y - 16), enemyX - x);
      slashes.push({
        x,
        y: y - 16,
        tx: enemyX,
        ty: enemyY - 24,
        angle,
        job,
        skill: isSkill,
        life: 0,
        max: isSkill ? 0.32 : 0.2,
      });
      sfx?.('swing', { job });
      if (isSkill) {
        lastSkill = arena.skill;
        rings.push({ x, y: y - 10, r: 10, maxR: 84, color: job === 'healer' ? '#7dffc0' : '#ffdb73', life: 0, max: 0.36 });
        if (job === 'healer') {
          sfx?.('heal');
          burst(x, y - 16, '#84ffd0', 14, 42, -30, 3);
        }
      }
    }

    // Boss took damage
    if (arena.enemy < lastEnemy) {
      const dmg = lastEnemy - arena.enemy;
      const big = dmg >= Math.max(25, (player.battle?.stats?.attack || 20) * 1.45);
      hitFlash = 130;
      bossKnock = big ? 7 : 4;
      if (!reduced) addShake(big ? 4.5 : 2.2, big ? 200 : 120);
      addFloat(enemyX, enemyY - 50, `−${dmg}`, big ? '#ffe066' : '#fff5de', big ? 1.35 : 1.0);
      burst(enemyX, enemyY - 28, big ? '#ffcf5c' : '#fff0b3', big ? 16 : 9, big ? 78 : 54, 90, big ? 3 : 2);
      sfx?.(big ? 'crit' : 'hit');
    }

    // Player healed (clover / heal / healer skill)
    if (arena.hp > lastHp) {
      const gain = arena.hp - lastHp;
      addFloat(x, y - 34, `+${gain}`, '#7dffb3', 1.15);
      burst(x, y - 14, '#7dffb3', 10, 32, -38, 2);
      if (gain >= 10) sfx?.('heal');
    }

    // Player hurt
    if (arena.hp < lastHp) {
      const loss = lastHp - arena.hp;
      if (!reduced) addShake(4, 180);
      addFloat(x, y - 36, `−${loss}`, '#ff7066', 1.2);
      burst(x, y - 16, '#ff594d', 10, 52, 85, 2);
      sfx?.('playerHurt');
    }

    // Boss slam shockwave
    if (arena.strike > lastStrike) {
      const rage = arena.enemy * 2 <= (player.battle?.maximum || 1);
      rings.push({ x: enemyX, y: enemyY - 6, r: 12, maxR: rage ? 86 : 64, color: rage ? '#ff5138' : '#ff8855', life: 0, max: 0.32 });
      if (!reduced) addShake(rage ? 4 : 2.5, 160);
      sfx?.('bossSlam');
    }

    // Dodge triggered -> spawn afterimages
    if (arena.dodge > lastDodge) {
      sfx?.('dodge');
      for (let i = 0; i < 3; i++) {
        afterimages.push({ x, y, life: i * 0.04, max: 0.28 });
      }
      burst(x, y - 2, '#99e9ff', 6, 26, -15, 2);
    }

    // Guard triggered
    if (arena.guard > lastGuard) {
      sfx?.('guard');
      rings.push({ x, y: y - 14, r: 14, maxR: 34, color: '#6df5ff', life: 0, max: 0.24 });
    }

    lastEnemy = arena.enemy;
    lastHp = arena.hp;
    lastStrike = arena.strike;
    lastDodge = arena.dodge;
    lastGuard = arena.guard;
  }

  function update(dtMs, reduced) {
    const dt = dtMs / 1000;
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dtMs);
      if (shakeTime === 0) shakeMag = 0;
    }
    if (hitFlash > 0) hitFlash = Math.max(0, hitFlash - dtMs);
    bossKnock *= Math.pow(0.05, dt * 3.5);
    if (bossKnock < 0.1) bossKnock = 0;

    if (particles.length) {
      particles = particles.filter((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.g || 0) * dt;
        return p.life < p.max;
      });
    }
    if (floats.length) {
      floats = floats.filter((f) => {
        f.life += dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 90 * dt;
        return f.life < f.max;
      });
    }
    if (afterimages.length) {
      afterimages = afterimages.filter((a) => {
        a.life += dt;
        return a.life < a.max;
      });
    }
    if (slashes.length) {
      slashes = slashes.filter((s) => {
        s.life += dt;
        return s.life < s.max;
      });
    }
    if (rings.length) {
      rings = rings.filter((r) => {
        r.life += dt;
        return r.life < r.max;
      });
    }
    if (reduced) {
      shakeTime = 0;
      shakeMag = 0;
    }
  }

  function triggerRaidHit(x = 240, y = 134, dmgText = '', reduced = false) {
    hitFlash = 150;
    bossKnock = 6;
    if (!reduced) addShake(4.2, 190);
    rings.push({ x, y: y - 16, r: 8, maxR: 62, color: '#ffcf5c', life: 0, max: 0.34 });
    rings.push({ x, y: y - 16, r: 4, maxR: 42, color: '#ff6b3d', life: 0, max: 0.26 });
    burst(x, y - 24, '#ffd25c', 16, 76, 95, 3);
    burst(x, y - 24, '#ff6b3d', 8, 52, 60, 2);
    if (dmgText !== '' && dmgText !== null && dmgText !== undefined) {
      addFloat(x, y - 48, String(dmgText), '#ffe066', 1.35);
    }
  }

  function stepDust(x, y, running) {
    if (Math.random() > (running ? 0.45 : 0.18)) return;
    spawn({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 2,
      vx: (Math.random() - 0.5) * 14,
      vy: -8 - Math.random() * 10,
      g: -8,
      color: running ? '#f3dfc0' : '#d8c4a0',
      size: running ? 3 : 2,
      life: 0,
      max: 0.34,
    });
  }

  function getShake() {
    if (shakeTime <= 0) return [0, 0];
    const amp = shakeMag * (shakeTime / Math.max(1, shakeDuration));
    return [(Math.random() * 2 - 1) * amp, (Math.random() * 2 - 1) * amp];
  }

  function drawFlame(c, x, y, w, h, t, reduced, seed = 0, hot = false) {
    const f = reduced ? 0 : Math.sin(t * 14 + seed) * 2 + Math.cos(t * 23 + seed * 1.7) * 1.5;
    const cols = Math.max(3, Math.floor(w / 3));
    for (let i = 0; i < cols; i++) {
      const k = 1 - Math.abs((i - (cols - 1) / 2) / ((cols + 1) / 2));
      const ch = Math.max(2, Math.round(h * (0.45 + 0.55 * k) + (reduced ? 0 : Math.sin(t * 17 + i * 1.9 + seed) * (hot ? 3 : 2))));
      const fx = Math.round(x - w / 2 + i * 3);
      c.globalAlpha = 0.72;
      c.fillStyle = hot ? '#ff591a' : '#e85a1c';
      c.fillRect(fx, Math.round(y - ch), 3, ch);
      c.globalAlpha = 0.85;
      c.fillStyle = '#ffbf3b';
      c.fillRect(fx, Math.round(y - Math.max(2, ch * 0.62)), 3, Math.max(2, Math.round(ch * 0.62)));
      if (k > 0.35) {
        c.globalAlpha = 0.92;
        c.fillStyle = '#fff9c4';
        c.fillRect(fx, Math.round(y - Math.max(2, ch * 0.32)), 2, Math.max(1, Math.round(ch * 0.32)));
      }
    }
    if (!reduced) {
      c.globalAlpha = 0.55;
      c.fillStyle = '#fff5b3';
      c.fillRect(Math.round(x - 1 + f * 0.4), Math.round(y - h - 2), 2, 2);
    }
  }

  function drawCandle(c, x, y, t, reduced, seed = 0) {
    const sway = reduced ? 0 : Math.round(Math.sin(t * 11 + seed) * 1);
    const h = reduced ? 4 : 4 + (Math.sin(t * 18 + seed * 2) > 0.25 ? 1 : 0);
    c.globalAlpha = 0.25;
    c.fillStyle = '#ffd26b';
    c.fillRect(Math.round(x - 4), Math.round(y - h - 2), 8, h + 5);
    c.globalAlpha = 0.92;
    c.fillStyle = '#ff9d2e';
    c.fillRect(Math.round(x - 1 + sway * 0.5), Math.round(y - h), 3, h);
    c.fillStyle = '#fffbe0';
    c.fillRect(Math.round(x + sway * 0.5), Math.round(y - h + 1), 1, Math.max(2, h - 1));
  }

  function drawSteam(c, x, y, t, reduced, count = 5, tint = '#f7f3eb') {
    for (let i = 0; i < count; i++) {
      const phase = reduced ? i / count : (t * 0.48 + i / count) % 1;
      const sx = Math.round(x + Math.sin(phase * 6 + i * 1.4 + t * 1.6) * (3 + phase * 4));
      const sy = Math.round(y - phase * 24);
      const sz = phase > 0.55 ? 4 : phase > 0.25 ? 3 : 2;
      c.globalAlpha = (1 - phase) * 0.48;
      c.fillStyle = tint;
      c.fillRect(sx - Math.floor(sz / 2), sy, sz, Math.max(2, sz - 1));
    }
  }

  function drawGlint(c, x, y, t, reduced, seed = 0, color = '#e8fcff', size = 2) {
    const pulse = reduced ? 0.65 : (Math.sin(t * 3.8 + seed) + 1) / 2;
    if (pulse < 0.28) return;
    c.globalAlpha = 0.35 + pulse * 0.62;
    c.fillStyle = color;
    const gx = Math.round(x);
    const gy = Math.round(y);
    c.fillRect(gx, gy, size, size);
    if (pulse > 0.65) {
      c.fillRect(gx - 2, gy, 1, 1);
      c.fillRect(gx + size + 1, gy, 1, 1);
      c.fillRect(gx, gy - 2, 1, 1);
      c.fillRect(gx, gy + size + 1, 1, 1);
    }
    if (pulse > 0.85) {
      c.fillStyle = '#ffffff';
      c.fillRect(gx, gy, 1, 1);
    }
  }

  function drawDustMotes(c, x, y, rw, rh, t, reduced, color = '#fff2be', count = 9) {
    for (let i = 0; i < count; i++) {
      const mx = Math.round(x + ((i * 31 + Math.sin(t * 0.9 + i * 1.7) * 14) % rw));
      const my = Math.round(y + ((i * 23 + t * (4 + (i % 3) * 2)) % rh));
      c.globalAlpha = (reduced ? 0.32 : 0.2 + 0.34 * ((Math.sin(t * 2.2 + i) + 1) / 2));
      c.fillStyle = color;
      c.fillRect(mx, my, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }
  }

  function drawWorldAmbient(c, w, h, room, region, clock, night, reduced, weather) {
    const t = reduced ? 0 : clock * 0.001;
    // Village creek shimmer, waterfall foam, and chimney smoke are rendered by nature.js.
    if (room === 'market') {
      // River shimmer & shoreline foam are rendered by nature.js; keep canopy lantern glints & dust motes.
      c.save();
      // Warm pulsing paper lantern cores under the 3 canopies
      for (const [lx, ly] of [
        [53, 105],
        [158, 105],
        [187, 95],
        [292, 95],
        [319, 105],
        [424, 105],
      ]) {
        drawGlint(c, lx, ly, t, reduced, lx * 0.1, '#fff5b8', 2);
      }
      drawDustMotes(c, 42, 60, 396, 170, t, reduced, '#fff4b3', 10);
      c.restore();
    } else if (room === 'food') {
      // Hearth fire, rising embers, simmering soup steam, table candle & window dustbeams
      c.save();
      drawFlame(c, 240, 117, 24, 13, t, reduced, 1.1, false);
      for (let i = 0; i < 6; i++) {
        const phase = reduced ? i / 6 : (t * 0.9 + i / 6) % 1;
        const ex = Math.round(229 + (i * 9) % 22 + Math.sin(t * 3.5 + i) * 3);
        const ey = Math.round(112 - phase * 20);
        c.globalAlpha = (1 - phase) * 0.82;
        c.fillStyle = i % 2 ? '#ffe16e' : '#ff7b33';
        c.fillRect(ex, ey, 2, 2);
      }
      drawSteam(c, 183, 93, t, reduced, 6, '#fff6e8');
      drawCandle(c, 289, 96, t, reduced, 2.3);
      drawDustMotes(c, 60, 56, 76, 94, t, reduced, '#ffe9a8', 7);
      drawDustMotes(c, 368, 56, 62, 92, t, reduced, '#ffe3a3', 5);
      c.restore();
    } else if (room === 'forge') {
      // Roaring forge hearth, lively ember sparks, lantern pulses, ore glints, quench tub steam & blade gleam
      c.save();
      drawFlame(c, 240, 96, 56, 22, t, reduced, 0.4, true);
      for (let i = 0; i < 12; i++) {
        const phase = reduced ? i / 12 : (t * 1.15 + i / 12) % 1;
        const ex = Math.round(212 + ((i * 13) % 56) + Math.sin(t * 4 + i * 1.5) * 5);
        const ey = Math.round(84 - phase * 30);
        c.globalAlpha = (1 - phase) * 0.9;
        c.fillStyle = i % 3 === 0 ? '#fff5a3' : i % 2 ? '#ffae33' : '#ff5522';
        c.fillRect(ex, ey, 2, 2);
      }
      drawCandle(c, 166, 52, t, reduced, 1.2);
      drawCandle(c, 314, 52, t, reduced, 3.8);
      drawCandle(c, 52, 113, t, reduced, 5.1);
      drawSteam(c, 411, 218, t, reduced, 5, '#c4f2ff');
      drawGlint(c, 411, 222, t, reduced, 4.2, '#b0f4ff', 2);
      drawGlint(c, 61, 225, t, reduced, 1.6, '#8ff5ff', 2);
      drawGlint(c, 96, 225, t, reduced, 2.9, '#ff9848', 2);
      drawGlint(c, 408, 118, t, reduced, 2.7, '#fff2b0', 2);
      drawGlint(c, 292, 104, t, reduced, 6.1, '#ffcf70', 2);
      drawDustMotes(c, 200, 54, 80, 70, t, reduced, '#ffbb70', 6);
      c.restore();
    } else if (room === 'shop') {
      // Magic crystal glints, potion shelf sparkles & sunlit window motes
      c.save();
      drawGlint(c, 366, 166, t, reduced, 0.5, '#99e2ff', 2);
      drawGlint(c, 365, 187, t, reduced, 1.9, '#ffd278', 2);
      drawGlint(c, 365, 202, t, reduced, 3.3, '#e8b3ff', 2);
      drawDustMotes(c, 344, 152, 46, 62, t, reduced, '#c8f0ff', 6);
      drawGlint(c, 160, 92, t, reduced, 2.2, '#99ffd6', 1);
      drawGlint(c, 320, 92, t, reduced, 5.4, '#88d4ff', 1);
      drawCandle(c, 123, 95, t, reduced, 0.7);
      drawCandle(c, 356, 95, t, reduced, 2.9);
      drawDustMotes(c, 208, 62, 68, 110, t, reduced, '#ffe9a8', 8);
      c.restore();
    } else if (room === 'library') {
      // Candle flickers, crystal orb arcane glints, astrolabe shimmer & stained-glass dust motes
      c.save();
      drawCandle(c, 196, 59, t, reduced, 0.3);
      drawCandle(c, 284, 59, t, reduced, 2.1);
      drawCandle(c, 101, 169, t, reduced, 4.4);
      drawCandle(c, 379, 169, t, reduced, 5.8);
      drawGlint(c, 294, 90, t, reduced, 1.1, '#a8e2ff', 2);
      drawGlint(c, 298, 86, t, reduced, 3.5, '#e0b8ff', 1);
      drawGlint(c, 188, 90, t, reduced, 2.4, '#ffeb9c', 2);
      drawDustMotes(c, 274, 72, 42, 44, t, reduced, '#c4d8ff', 6);
      drawDustMotes(c, 200, 38, 84, 136, t, reduced, '#ccecff', 9);
      c.restore();
    } else if (room === 'home') {
      // Cozy candle flicker, lantern pulses & warm window dust motes
      c.save();
      drawCandle(c, 266, 115, t, reduced, 1.5);
      drawGlint(c, 216, 118, t, reduced, 2.8, '#ffea9c', 2);
      drawGlint(c, 66, 213, t, reduced, 3.9, '#ffea9c', 2);
      drawGlint(c, 432, 161, t, reduced, 5.1, '#ffea9c', 2);
      drawDustMotes(c, 200, 66, 80, 114, t, reduced, '#ffefba', 9);
      c.restore();
    } else if (room === 'care') {
      // Desk candle flicker, teacup steam, herbal healing mint sparks & warm sunlit dust motes
      c.save();
      drawCandle(c, 274, 136, t, reduced, 0.9);
      drawSteam(c, 260, 132, t, reduced, 4, '#f7faf6');
      drawGlint(c, 260, 135, t, reduced, 3.1, '#f2fff9', 1);
      drawGlint(c, 208, 137, t, reduced, 1.7, '#99ffd6', 2);
      drawGlint(c, 447, 233, t, reduced, 3.4, '#99ffd6', 2);
      drawDustMotes(c, 196, 118, 24, 32, t, reduced, '#9cffd8', 4);
      drawDustMotes(c, 436, 210, 24, 32, t, reduced, '#a8ffe0', 4);
      drawGlint(c, 66, 234, t, reduced, 4.8, '#ffe89c', 2);
      drawDustMotes(c, 198, 66, 86, 120, t, reduced, '#fff3bf', 8);
      c.restore();
    } else if (room === 'guild') {
      // Subtle steel armor glints, warm lantern flickers & side window dust motes
      c.save();
      drawCandle(c, 166, 52, t, reduced, 0.8);
      drawCandle(c, 314, 52, t, reduced, 2.4);
      drawGlint(c, 186, 95, t, reduced, 1.5, '#a8ffdf', 2);
      drawGlint(c, 118, 72, t, reduced, 0.6, '#e8f4ff', 2);
      drawGlint(c, 362, 72, t, reduced, 4.3, '#e8f4ff', 2);
      drawDustMotes(c, 32, 50, 84, 116, t, reduced, '#ffe9b3', 5);
      drawDustMotes(c, 364, 50, 84, 116, t, reduced, '#ffe9b3', 5);
      c.restore();
    } else if (room === 'dungeon') {
      // Flickering sconce flames aligned to dungeonScene.js & lighting.js, plus shrine brazier & embers
      c.save();
      for (const [bx, by, sd] of [
        [98, 52, 0.5],
        [186, 52, 1.7],
        [294, 52, 2.9],
        [382, 52, 4.1],
        [54, 192, 3.4],
        [426, 192, 5.2],
      ]) {
        drawFlame(c, bx, by, 7, 7, t, reduced, sd, true);
      }
      // Workout shrine brazier bowl flame at (108, 193)
      drawFlame(c, 108, 193, 9, 8, t, reduced, 2.2, true);
      // Shrine embers rising from brazier bowl at (108, 192)
      for (let i = 0; i < 8; i++) {
        const phase = reduced ? i / 8 : (t * 0.9 + i / 8) % 1;
        const ex = Math.round(98 + ((i * 7) % 20) + (reduced ? 0 : Math.sin(t * 2.6 + i) * 3));
        const ey = Math.round(192 - phase * 26);
        c.globalAlpha = (1 - phase) * 0.85;
        c.fillStyle = i % 2 ? '#ffd26b' : '#ff6b35';
        c.fillRect(ex, ey, 2, 2);
      }
      // Pulsing dais runes around raidBoss (240, 134)
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + (reduced ? 0 : t * 0.35);
        const rx = 240 + Math.cos(a) * 44;
        const ry = 134 + Math.sin(a) * 16;
        drawGlint(c, rx, ry, t, reduced, i * 1.3, '#ff9d4a', 2);
      }
      drawDustMotes(c, 56, 86, 368, 190, t, reduced, '#ffaa66', reduced ? 5 : 10);
      c.restore();
    } else if (room === 'sanctum') {
      // Glowing turquoise spring ripples & lore tablet motes
      c.save();
      for (let i = 0; i < 3; i++) {
        const phase = reduced ? i / 3 : (t * 0.42 + i / 3) % 1;
        const rx = Math.round(12 + phase * 30);
        const ry = Math.round(5 + phase * 11);
        c.globalAlpha = (1 - phase) * 0.58;
        c.strokeStyle = i % 2 ? '#98fff4' : '#5ae0d2';
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(240, 148, rx, ry, 0, 0, Math.PI * 2);
        c.stroke();
      }
      drawGlint(c, 240, 148, t, reduced, 0.7, '#d8ffff', 2);
      drawGlint(c, 224, 144, t, reduced, 2.2, '#7ef5e8', 1);
      drawGlint(c, 256, 152, t, reduced, 3.6, '#7ef5e8', 1);
      // Tablet motes around tabletRoot (132, 166) & tabletRiver (348, 166)
      drawDustMotes(c, 118, 134, 28, 34, t, reduced, '#88fff0', 4);
      drawDustMotes(c, 334, 134, 28, 34, t, reduced, '#88fff0', 4);
      drawGlint(c, 132, 150, t, reduced, 1.1, '#aefcf4', 2);
      drawGlint(c, 348, 150, t, reduced, 4.3, '#aefcf4', 2);
      drawDustMotes(c, 64, 86, 352, 180, t, reduced, '#a4f8ff', reduced ? 5 : 9);
      c.restore();
    } else if (room === 'field') {
      // Warm flickering pixel flames on the 4 corner stone lanterns + subtle floating motes
      c.save();
      const lanterns = FIELD_LANTERNS[region];
      if (lanterns) {
        for (let i = 0; i < lanterns.length; i++) {
          const [lx, ly] = lanterns[i];
          drawCandle(c, lx, ly + 1, t, reduced, region * 3.1 + i * 1.7);
          drawGlint(c, lx - 1, ly - 2, t, reduced, region * 1.9 + i * 2.3, '#fff2b8', 2);
        }
      }
      const moteColor = FIELD_MOTE_COLORS[region] || '#fff2be';
      drawDustMotes(c, 64, 72, w - 128, h - 120, t, reduced, moteColor, reduced ? 4 : 8);
      c.restore();
    }

    // Biome atmospheric particles (2-layer depth)
    c.save();
    const count = reduced ? 10 : 28;
    for (let i = 0; i < count; i++) {
      const layer = i % 2;
      const spd = layer ? 1.2 : 0.7;
      let px = (i * 137 + t * (8 + layer * 6)) % w;
      let py = (i * 73 + Math.sin(i + t * spd) * 10) % h;
      if (room === 'garden' || (room === 'field' && region === 5)) {
        // Falling wisteria petals
        py = (i * 61 + t * (16 + layer * 10)) % h;
        px = (i * 97 + Math.sin(t + i) * 18 + t * 9) % w;
        c.globalAlpha = layer ? 0.78 : 0.45;
        c.fillStyle = i % 3 === 0 ? '#ffc4f2' : '#d28eff';
        c.fillRect(Math.round(px), Math.round(py), layer ? 3 : 2, layer ? 2 : 2);
      } else if (room === 'field' && (region === 3 || region === 7)) {
        // Snowfall or falling starlight
        py = (i * 53 + t * (26 + layer * 18)) % h;
        px = (i * 113 + Math.sin(t * 0.8 + i) * 14) % w;
        c.globalAlpha = layer ? 0.85 : 0.5;
        c.fillStyle = region === 7 ? (i % 3 === 0 ? '#ffe994' : '#a8f4ff') : '#f4fbff';
        c.fillRect(Math.round(px), Math.round(py), layer ? 2 : 1, layer ? 2 : 1);
      } else if (room === 'field' && region === 2) {
        // Drifting golden sand streaks
        px = (i * 97 + t * (54 + layer * 28)) % w;
        py = (i * 47 + Math.sin(t + i) * 4) % h;
        c.globalAlpha = 0.28 + layer * 0.14;
        c.fillStyle = '#ffdf9e';
        c.fillRect(Math.round(px), Math.round(py), 8 + layer * 6, 1);
      } else if (room === 'field' && region === 4) {
        // Rising volcanic embers
        py = h - ((i * 57 + t * (28 + layer * 16)) % h);
        px = (i * 101 + Math.sin(t * 2 + i) * 12) % w;
        c.globalAlpha = 0.65;
        c.fillStyle = i % 2 ? '#ffaa33' : '#ff5522';
        c.fillRect(Math.round(px), Math.round(py), 2, 2);
      } else if (room === 'field' && region === 6) {
        // Drifting sea mist wisps
        px = (i * 131 + t * (14 + layer * 8)) % w;
        c.globalAlpha = 0.12 + layer * 0.06;
        c.fillStyle = '#cceef5';
        c.fillRect(Math.round(px), Math.round(py), 26 + layer * 16, 4);
      } else if (room === 'village' || (room === 'field' && (region === 0 || region === 1))) {
        // Fireflies / gentle floating lantern motes (suppressed during heavy rain)
        if ((weather?.rain || 0) < 0.5 && (i % 2 === 0 || night > 0.35)) {
          c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2.5 + i);
          c.fillStyle = region === 1 ? '#9ef5ff' : '#fff5a3';
          c.fillRect(Math.round(px), Math.round(py), 2, 2);
        }
      }
    }
    c.restore();
  }

  function drawCombatUnder(c, arena, enemyX, enemyY, reduced, maximum) {
    const n = arena.inputs.length;
    const rage = arena.enemy * 2 <= (maximum || arena.maximum || 1);

    // Boss Rage aura beneath feet
    if (rage && !reduced) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const pulse = 1 + Math.sin(n * 0.6) * 0.12;
      const g = c.createRadialGradient(enemyX, enemyY - 4, 4, enemyX, enemyY - 4, 48 * pulse);
      g.addColorStop(0, 'rgba(255,60,40,0.45)');
      g.addColorStop(1, 'rgba(255,60,40,0)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(enemyX, enemyY - 4, 48 * pulse, 18 * pulse, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Runic boss telegraph circle
    if (arena.strike - n <= 6) {
      const radius = rage ? 82 : 61;
      const charge = Math.min(1, (7 - (arena.strike - n)) / 7);
      c.save();
      c.fillStyle = rage ? 'rgba(235,28,55,0.28)' : 'rgba(220,38,60,0.22)';
      c.beginPath();
      c.arc(enemyX, enemyY, radius, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = rage ? '#ff5566' : '#fe4055';
      c.stroke();

      // Contracting inner ring showing exact strike moment
      c.strokeStyle = '#ffefba';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(enemyX, enemyY, Math.max(4, radius * (1 - charge * 0.88)), 0, Math.PI * 2);
      c.stroke();

      // Rotating rune arc
      c.strokeStyle = '#ffe299';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(enemyX, enemyY, radius - 3, -Math.PI / 2, Math.PI * (2 * charge - 0.5));
      c.stroke();
      c.restore();
    }

    // Shockwave rings
    for (const r of rings) {
      const p = r.life / r.max;
      c.save();
      c.globalAlpha = (1 - p) * 0.85;
      c.strokeStyle = r.color;
      c.lineWidth = Math.max(1, 4 * (1 - p));
      c.beginPath();
      c.arc(r.x, r.y, r.r + (r.maxR - r.r) * p, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // Dodge afterimages
    for (const a of afterimages) {
      const p = a.life / a.max;
      c.save();
      c.globalAlpha = (1 - p) * 0.45;
      c.fillStyle = '#6cf2ff';
      c.beginPath();
      c.ellipse(a.x, a.y - 16, 9, 15, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  function drawCombatOver(c, arena, x, y) {
    const n = arena.inputs.length;
    // Class-flavored attack trails
    for (const s of slashes) {
      const p = s.life / s.max;
      c.save();
      c.globalAlpha = 1 - p;
      c.globalCompositeOperation = 'lighter';
      if (s.job === 'mage' || s.skill) {
        const px = s.x + (s.tx - s.x) * p;
        const py = s.y + (s.ty - s.y) * p;
        c.strokeStyle = s.job === 'mage' ? '#b88aff' : s.job === 'healer' ? '#7dffcc' : '#ffdb70';
        c.lineWidth = s.skill ? 4 : 2.5;
        c.beginPath();
        c.moveTo(s.x, s.y);
        c.lineTo(px, py);
        c.stroke();
        c.fillStyle = '#fffce0';
        c.beginPath();
        c.arc(px, py, s.skill ? 7 : 4, 0, Math.PI * 2);
        c.fill();
      } else if (s.job === 'ranger') {
        const px = s.x + (s.tx - s.x) * Math.min(1, p * 1.4);
        const py = s.y + (s.ty - s.y) * Math.min(1, p * 1.4);
        c.strokeStyle = '#a8ffdf';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(px - Math.cos(s.angle) * 18, py - Math.sin(s.angle) * 18);
        c.lineTo(px, py);
        c.stroke();
      } else {
        // Multi-layer crescent blade slash
        c.translate(s.x, s.y);
        c.rotate(s.angle);
        c.strokeStyle = '#ffcb6b';
        c.lineWidth = 5 * (1 - p);
        c.beginPath();
        c.arc(6, 0, 26 + p * 8, -1.1, 1.1);
        c.stroke();
        c.strokeStyle = '#fffbe6';
        c.lineWidth = 2 * (1 - p);
        c.beginPath();
        c.arc(8, 0, 28 + p * 8, -0.9, 0.9);
        c.stroke();
      }
      c.restore();
    }

    // Hexagonal rune guard shield
    if (arena.guard >= n) {
      c.save();
      c.strokeStyle = '#6cf8ff';
      c.fillStyle = 'rgba(88,245,255,0.18)';
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = x + Math.cos(a) * 20;
        const py = y - 15 + Math.sin(a) * 22;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }

    // Dynamic particles
    for (const p of particles) {
      c.globalAlpha = 1 - p.life / p.max;
      c.fillStyle = p.color;
      c.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    c.globalAlpha = 1;

    // Parabolic floating combat numbers
    for (const f of floats) {
      const a = 1 - Math.pow(f.life / f.max, 2);
      c.save();
      c.globalAlpha = Math.max(0, a);
      c.font = `900 ${Math.round(13 * f.scale)}px ui-monospace, Consolas, monospace`;
      c.textAlign = 'center';
      c.lineWidth = 3;
      c.strokeStyle = '#120a07';
      c.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      c.fillStyle = f.color;
      c.fillText(f.text, Math.round(f.x), Math.round(f.y));
      c.restore();
    }
  }

  function drawTransientFx(c) {
    // Shockwave rings
    for (const r of rings) {
      const p = r.life / r.max;
      c.save();
      c.globalAlpha = (1 - p) * 0.85;
      c.strokeStyle = r.color;
      c.lineWidth = Math.max(1, 4 * (1 - p));
      c.beginPath();
      c.arc(r.x, r.y, r.r + (r.maxR - r.r) * p, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // Dynamic particles
    for (const p of particles) {
      c.globalAlpha = 1 - p.life / p.max;
      c.fillStyle = p.color;
      c.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    c.globalAlpha = 1;

    // Parabolic floating combat numbers
    for (const f of floats) {
      const a = 1 - Math.pow(f.life / f.max, 2);
      c.save();
      c.globalAlpha = Math.max(0, a);
      c.font = `900 ${Math.round(13 * f.scale)}px ui-monospace, Consolas, monospace`;
      c.textAlign = 'center';
      c.lineWidth = 3;
      c.strokeStyle = '#120a07';
      c.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      c.fillStyle = f.color;
      c.fillText(f.text, Math.round(f.x), Math.round(f.y));
      c.restore();
    }
  }

  const instance = {
    resetCombat,
    observeCombat,
    triggerRaidHit,
    update,
    stepDust,
    getShake,
    getHitFlash: () => hitFlash,
    getBossKnock: () => bossKnock,
    drawWorldAmbient,
    drawCombatUnder,
    drawCombatOver,
    drawTransientFx,
  };
  activeVfx = instance;
  return instance;
}
