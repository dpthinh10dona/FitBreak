// Pure visual effects & ambient motion manager for Vitalia HD-2D canvas.
// Never mutates combat math or replay inputs.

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

    particles = particles.filter((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g || 0) * dt;
      return p.life < p.max;
    });
    floats = floats.filter((f) => {
      f.life += dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 90 * dt;
      return f.life < f.max;
    });
    afterimages = afterimages.filter((a) => {
      a.life += dt;
      return a.life < a.max;
    });
    slashes = slashes.filter((s) => {
      s.life += dt;
      return s.life < s.max;
    });
    rings = rings.filter((r) => {
      r.life += dt;
      return r.life < r.max;
    });
    if (reduced) {
      shakeTime = 0;
      shakeMag = 0;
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

  function drawWorldAmbient(c, w, h, room, region, clock, night, reduced) {
    const t = reduced ? 0 : clock * 0.001;
    // Village animated creek shimmer, waterfall foam, and Hana chimney smoke
    if (room === 'village') {
      c.save();
      for (let i = 0; i < 16; i++) {
        const sx = 568 + ((i * 19 + Math.sin(t * 2 + i) * 6) % 52);
        const sy = 105 + ((i * 29 + t * 24) % 245);
        c.globalAlpha = 0.55;
        c.fillStyle = i % 3 === 0 ? '#e3ffff' : '#8ef2ec';
        c.fillRect(Math.round(sx), Math.round(sy), i % 2 ? 5 : 3, 2);
      }
      // Waterfall foam puffs
      for (let i = 0; i < 5; i++) {
        const phase = (t * 1.4 + i * 0.35) % 1;
        c.globalAlpha = (1 - phase) * 0.45;
        c.fillStyle = '#e8ffff';
        c.fillRect(Math.round(594 + Math.sin(i * 2 + t) * 7), Math.round(126 + phase * 10), 6, 3);
      }
      // Hana chimney smoke rising softly
      for (let i = 0; i < 6; i++) {
        const phase = (t * 0.55 + i / 6) % 1;
        c.globalAlpha = (1 - phase) * 0.42;
        c.fillStyle = '#f5eee6';
        const r = 3 + phase * 5;
        c.beginPath();
        c.arc(525 + Math.sin(t + i) * 4 + phase * 10, 198 - phase * 38, r, 0, Math.PI * 2);
        c.fill();
      }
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
        // Fireflies / gentle floating lantern motes
        if (i % 2 === 0 || night > 0.35) {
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

  return {
    resetCombat,
    observeCombat,
    update,
    stepDust,
    getShake,
    getHitFlash: () => hitFlash,
    getBossKnock: () => bossKnock,
    drawWorldAmbient,
    drawCombatUnder,
    drawCombatOver,
  };
}
