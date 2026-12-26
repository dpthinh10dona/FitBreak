import Phaser from 'phaser';
import { drawMarket } from './marketScene';
import {
  wellnessScene,
  lifeTree,
  actor,
  glow,
  interior,
  wilderness,
  rect,
  drawAct2Boss,
  drawWolfCub,
  homeDecorOverlay,
  villageEvolution,
} from './paint';
import { sample, encounter } from './encounter';
import { makeTrail } from './guide';
import { walkable, points, jobs } from './places';
import { createLighting } from './lighting';
import { createVfx } from './vfx';
import { audio } from './audio';

const SCALE = 2;

const INTERIOR_CELLS = {
  home: [0, 0],
  shop: [1, 0],
  care: [2, 0],
  food: [3, 0],
  guild: [0, 1],
  forge: [1, 1],
  library: [2, 1],
};

function tag(c, x, y, text, hot = false, maxW = 480) {
  c.font = 'bold 11px system-ui';
  c.textAlign = 'center';
  const w = Math.ceil(c.measureText(text).width) + 14;
  x = Math.round(Math.min(maxW - w / 2, Math.max(w / 2, x)));
  y = Math.round(y);
  rect(c, x - w / 2 - 1, y - 1, w + 2, 18, hot ? '#ffda75' : '#c0944a');
  rect(c, x - w / 2, y, w, 16, hot ? '#ffdb85' : '#0a192cef');
  c.fillStyle = hot ? '#13243b' : '#fff2c3';
  c.fillText(text, x, y + 12);
}

const villageLabels = { tree: 98, garden: 214, shop: 256, forge: 304, library: 248, food: 254 };
const colors = {
  Auren: '#7760ae',
  Lyra: '#41b49d',
  Bram: '#a94732',
  Hana: '#eb796a',
  Milo: '#5584d1',
  Kael: '#4e726a',
  Minh: '#e6a84a',
  Mother: '#d46b7d',
  Sori: '#3e9c8c',
  Visitor: '#7b8fa6',
};

function surfaceFor(room, region) {
  if (room === 'field') {
    if (region === 2) return 'sand';
    if (region === 3 || region === 7) return 'snow';
    if (region === 4 || region === 6) return 'stone';
    return 'grass';
  }
  if (room === 'village' || room === 'garden' || room === 'market') return 'grass';
  return 'wood';
}

export default function start(parent, io) {
  let room = io.game.player.lantern ? 'village' : 'home',
    logicW = room === 'village' ? 640 : 480,
    logicH = room === 'village' ? 360 : 300,
    viewW = logicW,
    viewH = logicH,
    x = room === 'home' ? 240 : 320,
    y = room === 'home' ? 207 : 177,
    petX = x - 30,
    petY = y,
    dir = 'down',
    near = '',
    previous = '',
    fade = 0;
  let bg,
    canvas,
    display,
    scene,
    arena,
    acc = 0,
    region = 0,
    paused = false,
    clock = 0,
    submitted = false;
  const keys = io.keys;
  let trailKey, trail;
  const renderLighting = createLighting();
  const vfx = createVfx();

  const imageUrl = (name, query) =>
    '/vitalia/' +
    (name === 'village' ? 'village' : name === 'interiors' ? 'interiors-atlas' : 'pixel-' + name) +
    '.png?' + query;

  const players = new Map();
  const arenas = new Image();
  arenas.onload = () => {
    if (bg && (room === 'field' || room === 'garden')) setup();
  };
  arenas.src = '/vitalia/arenas.png';

  function drawArenaAtlas(c, idx, targetW, targetH) {
    if (!arenas.naturalWidth || idx > 5) return false;
    const w = arenas.naturalWidth / 2;
    const h = arenas.naturalHeight / 3;
    c.drawImage(
      arenas,
      (idx % 2) * w + 2,
      Math.floor(idx / 2) * h + 2,
      w - 4,
      h - 4,
      0,
      0,
      targetW,
      targetH,
    );
    return true;
  }

  function drawField(c) {
    if (drawArenaAtlas(c, region, bg.width, bg.height)) return;
    c.save();
    c.scale(SCALE, SCALE);
    wilderness(c, region);
    c.restore();
  }

  function drawInteriorAtlas(c, roomName) {
    if (!scene?.textures?.exists('interiors')) return false;
    const cell = INTERIOR_CELLS[roomName];
    if (!cell) return false;
    const img = scene.textures.get('interiors').getSourceImage();
    if (!img?.naturalWidth) return false;
    const cw = img.naturalWidth / 4;
    const ch = img.naturalHeight / 2;
    const pad = 4;
    c.drawImage(
      img,
      cell[0] * cw + pad,
      cell[1] * ch + pad,
      cw - pad * 2,
      ch - pad * 2,
      0,
      0,
      bg.width,
      bg.height,
    );
    return true;
  }

  let fromX, fromY, fromEx, fromEy, enemyX, enemyY;
  let lastHud = '';
  function updateHud(s) {
    const seconds = Math.ceil((1200 - s.inputs.length) / 10);
    const cooldown = Math.max(0, Math.ceil((s.skill - s.inputs.length) / 10));
    const key = [seconds, cooldown, s.hp, s.enemy, submitted].join();
    if (lastHud === key) return;
    lastHud = key;
    io.setCombat({ seconds, cooldown, hp: Math.max(0, s.hp), enemy: Math.max(0, s.enemy), submitted });
  }

  // Keep type at screen resolution, independent of the pixel-art canvas.
  const labels = document.createElement('div');
  labels.className = 'lan-labels';
  parent.append(labels);
  const markers = [];
  function marker(index, name, u, v, text, hot, left, top) {
    if (!markers[index]) {
      const el = document.createElement('span');
      markers.push(el);
      labels.append(el);
    }
    const el = markers[index];
    if (el.textContent !== text) el.textContent = text;
    el.hidden = false;
    el.classList.toggle('hot', hot);
    if (name === 'exit' && y > 239) u -= 44;
    const anchorY = v + (name === 'home' ? -1 : 8);
    el.style.setProperty('--marker-x', ((u - left) * 100) / viewW + 'cqw');
    el.style.setProperty('--marker-y', ((anchorY - top) * 100) / viewH + 'cqh');
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastMove = 0;
  const asset = (k) => scene.textures.get(k).getSourceImage();
  let facing = 1;

  function size() {
    if (!bg || !parent.clientHeight || !parent.clientWidth) return;
    const { clientWidth: w, clientHeight: h } = parent;
    const scale = Math.max(w / logicW, h / logicH);
    viewW = w / scale;
    viewH = h / scale;
    scene.scale.resize(Math.round(viewW * SCALE), Math.round(viewH * SCALE));
    scene.cameras.main.setZoom(SCALE);
    scene.cameras.main.setBounds(0, 0, logicW, logicH);
  }

  function syncMood(night = 0) {
    if (arena) {
      const rage = arena.enemy * 2 <= (io.game.player.battle?.maximum || 1);
      audio.setMood(rage ? 'battleRage' : 'battle');
    } else if (room === 'village') {
      audio.setMood(night > 0.5 ? 'villageNight' : 'villageDay');
    } else if (room === 'field') {
      audio.setMood('field' + Math.min(7, region));
    } else {
      audio.setMood(room);
    }
  }

  const maxChapter = (p) => (p.act2 || (p.stage || 0) > 50 ? 7 : 4);

  function setup() {
    const p = io.game.player;
    logicW = room === 'village' ? 640 : 480;
    logicH = room === 'village' ? 360 : 300;
    region = Math.min(maxChapter(p), io.region ?? p.battle?.region ?? Math.floor((p.stage || 0) / 10));
    bg = document.createElement('canvas');
    bg.width = logicW * SCALE;
    bg.height = logicH * SCALE;
    const c = bg.getContext('2d');
    c.imageSmoothingEnabled = false;
    if (room === 'village') {
      c.drawImage(asset('village'), 0, 0, bg.width, bg.height);
      c.save();
      c.scale(SCALE, SCALE);
      wellnessScene(c, room, p, true);
      c.restore();
    } else if (room === 'field') {
      drawField(c);
    } else if (room === 'market') {
      c.save();
      c.scale(SCALE, SCALE);
      drawMarket(c);
      c.restore();
    } else if (room === 'garden') {
      if (!drawArenaAtlas(c, 5, bg.width, bg.height)) {
        c.save();
        c.scale(SCALE, SCALE);
        wellnessScene(c, room, p, true);
        c.restore();
      } else {
        c.save();
        c.scale(SCALE, SCALE);
        wellnessScene(c, 'gardenOverlay', p, true);
        c.restore();
      }
    } else if (!drawInteriorAtlas(c, room)) {
      c.save();
      c.scale(SCALE, SCALE);
      interior(c, room, p.decor);
      c.restore();
    }

    display?.destroy();
    if (canvas) scene.textures.remove('frame');
    canvas = scene.textures.createCanvas('frame', bg.width, bg.height);
    display = scene.add.image(0, 0, 'frame').setOrigin(0).setScale(1 / SCALE);
    size();
    previous = [
      room,
      region,
      p.decor,
      p.activeDays,
      p.blooms,
      p.gardenLight,
      (p.choices || []).length,
      p.stage,
    ].join();
    io.setRegion(region);
    io.room = room;
    io.setRoom(room);
    io.peers = [];
    players.clear();
    syncMood(0);
  }

  function travel(next) {
    const out = next === 'exit',
      door = points('village', io.game.player).find((d) => d.name === room);
    room = out ? 'village' : next;
    if (out && door.name === 'market') {
      x = 567;
      y = 173;
    } else if (room === 'market') {
      x = 91;
      y = 184;
    } else if (out) {
      x = door.x;
      y =
        door.name === 'garden'
          ? 175
          : door.y < 170
            ? 174
            : door.name === 'home'
              ? door.y - 16
              : Math.min(door.y + 14, 314);
    } else {
      x = 240;
      y = 238;
    }
    petX = x + 25;
    petY = y;
    dir = out ? 'down' : 'up';
    keys.clear();
    near = '';
    io.setNear('');
    io.region = null;
    io.action = 0;
    fade = reduced ? 0 : 250;
    audio.playSfx('door');
    setup();
  }

  function interact(name) {
    const point = points(room, io.game.player).find((o) => o.name === name);
    if (!point) return;
    if (point.type === 'door') travel(name);
    else {
      io.talk(name);
    }
  }

  io.visit = (i) => {
    if (room !== 'field' || arena) return;
    io.region = i;
    x = 130;
    y = 168;
    petX = x - 28;
    petY = y;
    near = '';
    io.setNear('');
    fade = 230;
    audio.playSfx('door');
    setup();
  };
  io.interact = () => near && interact(near);

  function paint(time, delta) {
    if (!bg) return;
    const { game, names, t } = io,
      p = game.player,
      b = p.battle;
    const frozen =
      io.paused ||
      (io.busy && io.fight) ||
      document.hidden ||
      document.querySelector('dialog[open],[aria-modal="true"]');
    if (frozen) {
      keys.clear();
      io.axis = null;
      io.action = 0;
      if (paused) return;
      paused = true;
      delta = 0;
    }
    if (!frozen && paused) {
      paused = false;
      delta = 0;
    }
    const dt = Math.min(delta, 40);
    clock += dt;

    const currentKey = [
      room,
      Math.min(maxChapter(p), io.region ?? b?.region ?? Math.floor((p.stage || 0) / 10)),
      p.decor,
      p.activeDays,
      p.blooms,
      p.gardenLight,
      (p.choices || []).length,
      p.stage,
    ].join();
    if (previous !== currentKey) setup();

    if (io.fight && !arena && !b && !io.busy && io.error) io.fight = false;
    if (io.replay) {
      arena = null;
      io.replay = false;
    }
    if (room === 'field' && b && io.fight && !arena) {
      arena = encounter(b);
      vfx.resetCombat();
      submitted = false;
      acc = 100;
      lastHud = '';
      keys.clear();
      io.action = 0;
      near = '';
      io.setNear('');
      petX = 224;
      petY = 228;
      syncMood(0);
    }
    if (arena && (!b || !io.fight)) {
      arena = null;
      vfx.resetCombat();
      io.setCombat(null);
      io.fight = false;
      io.action = 0;
      if (game.result === 'loss') {
        audio.playSfx('defeat');
        travel('exit');
        io.talk('loss');
      } else if (game.result === 'practice') {
        x = 240;
        y = 222;
        io.talk('practice');
        syncMood(0);
      } else if (game.result === 'win') {
        audio.playSfx('victory');
        x = 240;
        y = 222;
        io.talk('win');
        syncMood(0);
      }
    }

    const k = (a, b) => Number(keys.has(a) || keys.has(b));
    const dx = Math.sign(k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (io.axis?.[0] || 0));
    const dy = Math.sign(k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + (io.axis?.[1] || 0));
    const running = Boolean(k('ShiftLeft', 'ShiftRight'));
    if (dx) facing = dx;
    if (dx || dy) dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    const oldX = x,
      oldY = y;
    if (arena) {
      acc += dt;
      while (acc >= 100 && !submitted) {
        acc -= 100;
        fromX = arena.x;
        fromY = arena.y;
        fromEx = arena.ex;
        fromEy = arena.ey;
        const action =
          arena.inputs.length < arena.ready
            ? 0
            : io.action || (keys.has('Space') || keys.has('Digit1') || keys.has('TouchAttack') ? 1 : 0);
        if (action) io.action = 0;
        const finished = sample(arena, p, dx, dy, action);
        vfx.observeCombat(arena, p, arena.x, arena.y, arena.ex, arena.ey, reduced, (name, opts) =>
          audio.playSfx(name, opts),
        );
        if (finished) {
          submitted = true;
          io.act('field', arena.inputs);
        }
      }
      const f = reduced || submitted ? 1 : acc / 100;
      x = fromX + (arena.x - fromX) * f;
      y = fromY + (arena.y - fromY) * f;
      enemyX = fromEx + (arena.ex - fromEx) * f;
      enemyY = fromEy + (arena.ey - fromEy) * f;
      updateHud(arena);
      syncMood(0);
      if (submitted && io.error && !io.busy) {
        io.fight = false;
        io.talk('retry');
      }
    } else {
      const speed = (dt * (running ? 0.165 : 0.101)) / (Math.hypot(dx, dy) || 1);
      const nextX = x + dx * speed;
      if (room === 'village' && dx && nextX > 556 && nextX <= 622) {
        y = 187 - Math.round(Math.sin((nextX - 540) * 0.032) * 16);
      }
      if (walkable(room, nextX, y, p)) x = nextX;
      if (walkable(room, x, y + dy * speed, p)) y += dy * speed;
    }

    const moving = x !== oldX || y !== oldY;
    if (moving) {
      if (!arena && (running || Math.random() < 0.08)) vfx.stepDust(x, y, running);
      if (Math.floor(clock / (running ? 210 : 280)) !== Math.floor((clock - dt) / (running ? 210 : 280))) {
        audio.playSfx('step', { surface: surfaceFor(room, region) });
      }
    }

    vfx.update(dt, reduced);
    const night = (1 - Math.cos((clock / 180000) * Math.PI * 2)) / 2;
    if (!arena && room === 'village' && Math.floor(clock / 4000) !== Math.floor((clock - dt) / 4000)) {
      syncMood(night);
    }

    const c = canvas.context;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, 0, 0);

    const [shakeX, shakeY] = vfx.getShake();
    c.save();
    c.setTransform(SCALE, 0, 0, SCALE, shakeX * SCALE, shakeY * SCALE);

    const actorScale = room === 'field' ? 0.72 : room === 'village' ? 0.76 : 0.96;
    const outdoor = room === 'village' || room === 'field' || room === 'garden' || room === 'market';

    if (room === 'home' && p.decor) {
      homeDecorOverlay(c, p.decor, clock);
    }
    if (room === 'village') {
      villageEvolution(c, p, clock, true);
      if (p.stage >= 50 || p.activeDays >= 30) {
        const festival = (p.choices || []).slice(0, 5).filter((ch) => ch === 'light').length >= 3;
        for (let i = 0; i < 20; i++) {
          const u = 24 + 30 * i,
            v = festival
              ? Math.round(300 - ((i * 43 + clock * 0.014) % 280))
              : 258 + Math.round(Math.cos(i) * 24);
          glow(c, u, v, 11, festival ? '#ffb741' : '#94f59d');
          rect(c, u - 2, v - 3, 5, 6, festival ? '#ffbc61' : '#76f8bc');
        }
      }
    }

    if ((room === 'village' || room === 'garden') && (p.blooms || io.focusing)) {
      const u = room === 'garden' ? 240 : 396,
        v = room === 'garden' ? 109 : 169;
      for (let i = 0; i < Math.min(12, 3 + (p.blooms || 0)); i++) {
        const phase = i * 2.4 + (reduced ? 0 : clock / 1100);
        const a = u + Math.cos(phase) * 37,
          bv = v - 22 + Math.sin(phase * 1.4) * 17;
        glow(c, a, bv, 8, '#aaff93');
        rect(c, a, bv, 2, 2, '#ffffae');
      }
    }

    vfx.drawWorldAmbient(c, logicW, logicH, room, region, clock, night, reduced);

    const cam = scene.cameras.main;
    const left = Math.min(Math.max(0, logicW - viewW), Math.max(0, x - viewW / 2));
    const top = Math.min(Math.max(0, logicH - viewH), Math.max(0, y - viewH * 0.58));
    cam.centerOn(left + viewW / 2, top + viewH / 2);

    const drawables = [];
    let count = 0;

    if (room === 'village' || room === 'garden') {
      const isGarden = room === 'garden';
      const tu = isGarden ? 240 : 396;
      const tv = isGarden ? 109 : 169;
      drawables.push({
        y: tv,
        draw: () => lifeTree(c, tu, tv, p.blooms || 0, isGarden || p.gardenLight),
      });
      if (io.focusing) {
        drawables.push({
          y: tv + 12,
          draw: () => {
            actor(c, tu - 16, tv + 12, '#41b49d', 'down', 0, false, 0.7, 'Lyra', clock);
            rect(c, tu - 23, tv + 1, 15, 6, '#855333');
            rect(c, tu - 22, tv, 6, 5, '#ffedc5');
            rect(c, tu - 15, tv, 6, 5, '#ffedc5');
          },
        });
      }
    }
    if (room === 'village') {
      const listenCount = (p.choices || []).filter((v) => v === 'listen').length;
      if (listenCount >= 1) {
        drawables.push({
          y: 186,
          draw: () => drawWolfCub(c, 368, 186),
        });
      }
      if (p.lantern === 5) {
        const posts = [
          [182, 168],
          [266, 152],
          [374, 152],
          [448, 168],
          [224, 240],
        ].slice(0, 1 + Math.floor(Math.min(50, p.stage) / 10));
        for (const [u, py] of posts) {
          drawables.push({
            y: py,
            draw: () => {
              rect(c, u - 1, py - 23, 3, 23, '#54292a');
              rect(c, u - 5, py - 26, 11, 11, '#c05423');
              rect(c, u - 3, py - 25, 7, 9, '#fff5b7');
              rect(c, u - 6, py - 28, 13, 3, '#462137');
              glow(c, u, py - 22, 24);
            },
          });
        }
      }
    }

    // Companion pet tracking
    const dist = Math.hypot(petX - x, petY - y);
    if (dist > 29) {
      petX += (x - petX) * (1 - 29 / dist);
      petY += (y - petY) * (1 - 29 / dist);
    }
    const petIdx = ['ember', 'moss', 'lumi', 'astra', 'clover'].indexOf(p.pet);

    if (!arena) {
      let closest = '',
        best = Infinity;
      const targets = points(room, p);
      const goal = targets.find((o) => o.name === io.target);
      if (goal && near !== goal.name) {
        const key = [room, goal.name].join();
        if (key !== trailKey) {
          trailKey = key;
          trail = makeTrail(room, goal, p);
        }
        const path = trail(x, y);
        for (let i = path.length - 1; i > 1; i -= 3) {
          const [u, v] = path[i];
          const lit = !reduced && (path.length - 1 - i + Math.floor(clock / 70)) % 21 < 5;
          rect(c, u - 3, v - 1, 7, 3, '#12313e');
          rect(c, u - 1, v - 3, 3, 7, '#12313e');
          rect(c, u - 2, v - 2, 5, 5, '#12313e');
          rect(c, u - 1, v - 1, 3, 3, lit ? '#ffffff' : '#79ffda');
          if (lit) glow(c, u, v, 7, '#79ffda');
        }
      }

      for (const o of targets) {
        const npc = o.type === 'npc';
        const driftX = npc ? o.x + Math.sin(clock / 2800 + o.y) * (room === 'village' ? 14 : 8) : o.x;
        const d = Math.hypot(x - driftX, y - o.y);
        if (d < best && d < (npc ? 59 : 33)) {
          closest = o.name;
          best = d;
        }
        if (
          o.type === 'door' &&
          Math.abs(x - o.x) < 17 &&
          Math.abs(y - o.y) < 9 &&
          moving &&
          (o.name === 'market'
            ? dx > 0
            : room === 'market' || o.name === 'forge'
              ? dx < 0
              : o.name === 'home' || o.name === 'exit'
                ? dy > 0
                : dy < 0)
        ) {
          travel(o.name);
          c.restore();
          return;
        }

        if (npc) {
          drawables.push({
            y: o.y,
            draw: () =>
              actor(
                c,
                driftX,
                o.y,
                colors[o.name] || '#5584d1',
                'down',
                Math.sin(clock / 280) > 0 ? 1 : 0,
                false,
                actorScale,
                o.name,
                clock,
              ),
          });
        } else if (o.name === 'guardian') {
          drawables.push({
            y: o.y + 10,
            draw: () => {
              const u = o.x + (reduced ? 0 : Math.sin(clock * 0.001) * 29);
              monster(c, u, o.y + 10, region, 72, false, clock);
            },
          });
        } else {
          drawables.push({
            y: o.y,
            draw: () => {
              glow(c, o.x, o.y, 13);
              for (let j = -5; j <= 5; j++)
                rect(
                  c,
                  o.x - 5 + Math.abs(j),
                  o.y + j + Math.sin(clock * 0.005) * 2,
                  11 - 2 * Math.abs(j),
                  1,
                  '#ffe687',
                );
            },
          });
        }

        const find = jobs[o.name.slice(4)];
        const label = names[o.name] || (find ? t(find[1], find[2]) : o.name);
        const above = o.y < 170 || npc;
        if (driftX < left || driftX > left + viewW || o.y < top || o.y > top + viewH) continue;
        const fixed = room === 'village' ? villageLabels[o.name] : undefined;
        const ly =
          fixed ??
          (o.name === 'guardian'
            ? 52
            : npc
              ? o.y - 21 - 38 * actorScale
              : above
                ? o.y - 33
                : o.name === 'exit'
                  ? o.y - 25
                  : o.y + 12);
        const quest = o === goal;
        marker(count++, o.name, driftX, ly, (quest ? '! ' : '') + label, near === o.name, left, top);
      }
      if (near !== closest) {
        near = closest;
        io.setNear(near);
      }
    } else {
      vfx.drawCombatUnder(c, arena, enemyX, enemyY, reduced, b.maximum);
      drawables.push({
        y: enemyY,
        draw: () => {
          c.fillStyle = '#25162966';
          c.beginPath();
          c.ellipse(enemyX, enemyY, 21, 6, 0, 0, Math.PI * 2);
          c.fill();
          const knock = vfx.getBossKnock();
          const flash = vfx.getHitFlash() > 0;
          monster(c, enemyX, enemyY - knock, b.region, b.stage % 5 ? 58 : 86, flash, clock);
        },
      });
    }

    // Nearby team peers
    for (const id of players.keys()) if (!io.peers.some((peer) => peer.alias === id)) players.delete(id);
    for (const peer of io.peers) {
      const pos = players.get(peer.alias) || { x: peer.x, y: peer.y };
      const distance = Math.hypot(peer.x - pos.x, peer.y - pos.y);
      const ratio = Math.min(1, (dt * 0.14) / (distance || 1));
      const pFacing = peer.x < pos.x ? 'left' : 'right';
      pos.x += ratio * (peer.x - pos.x);
      pos.y += ratio * (peer.y - pos.y);
      players.set(peer.alias, pos);
      drawables.push({
        y: pos.y,
        draw: () => {
          actor(
            c,
            pos.x,
            pos.y,
            '#45aeaf',
            distance < 2 ? 'down' : pFacing,
            distance < 2 ? 0 : Math.sin(clock * 0.022),
            false,
            actorScale,
            '',
            clock,
          );
          tag(c, pos.x, pos.y - 20 - 38 * actorScale, (peer.wave ? '✋ ' : '') + peer.alias, false, logicW);
        },
      });
    }

    // Pet companion
    if (petIdx >= 0 || room === 'home') {
      const i = Math.max(petIdx, 0);
      if (moving) lastMove = clock;
      const sleeping = !arena && clock - lastMove > 8000;
      const petScale = room === 'field' ? 0.75 : 1;
      drawables.push({
        y: petY,
        draw: () => {
          if (sleeping) tag(c, petX, petY - 41 * petScale, 'zZ', false, logicW);
          c.fillStyle = 'rgba(18,10,20,0.35)';
          c.beginPath();
          c.ellipse(petX, petY - 1, 10 * petScale, 3.5 * petScale, 0, 0, Math.PI * 2);
          c.fill();
          c.drawImage(
            asset('friends'),
            [0, 402, 803][i % 3],
            i < 3 ? 125 : 660,
            418,
            418,
            petX - 16 * petScale,
            petY - (sleeping ? 22 : 30) * petScale + (reduced ? 0 : Math.sin(clock * 0.006) * 2),
            32 * petScale,
            (sleeping ? 24 : 32) * petScale,
          );
        },
      });
    }

    // Hero
    drawables.push({
      y,
      draw: () => {
        if (!io.equipped) {
          actor(
            c,
            x,
            y,
            ['#244471', '#229370', '#497db3', '#773cb5', '#b94530'][p.skin || 0],
            dir,
            moving ? Math.round(Math.sin(clock * 0.024)) : 0,
            true,
            actorScale,
            '',
            clock,
          );
        }
        if (p.lantern >= 1 && !io.equipped) {
          const lx = x + facing * 12 * actorScale;
          const ly = y - 16 * actorScale;
          rect(c, lx - 2, ly - 3, 5, 6, '#3b2416');
          rect(c, lx - 1, ly - 2, 3, 4, '#ffe896');
        }
        if (p.lantern >= 2 && !io.equipped) {
          rect(c, x + facing * 12 * actorScale - 1, y - 22 * actorScale, 3, Math.round(15 * actorScale), '#d5f8ff');
          rect(c, x + facing * 12 * actorScale - 3, y - 10 * actorScale, 7, 2, '#ffcb60');
        }
      },
    });

    // 2.5D Y-sort draw order
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    if (arena) vfx.drawCombatOver(c, arena, x, y);

    c.restore();

    // Offscreen HD-2D Dynamic Lighting & Vignette (un-shaken space)
    c.save();
    c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    renderLighting(c, logicW, logicH, {
      room,
      region,
      night: outdoor ? night : 0,
      clock,
      playerX: x,
      playerY: y,
      player: p,
      arena: !!arena,
      reduced,
    });

    if (fade > 0) {
      c.globalAlpha = fade / 250;
      rect(c, 0, 0, logicW, logicH, '#11132a');
      c.globalAlpha = 1;
      fade -= dt;
    }

    c.restore();

    for (let i = count; i < markers.length; i++) markers[i].hidden = true;
    labels.style.opacity = 1 - Math.max(0, fade) / 250;

    io.position = { x: Math.round(x), y: Math.round(y), room: room === 'field' ? 'field' + region : room };
    if (io.hero) {
      io.hero.style.opacity = String(1 - Math.max(0, fade) / 250);
      io.hero.style.pointerEvents = io.equipped ? '' : 'none';
      io.hero.style.width = (46 * actorScale * 100) / viewW + '%';
      io.hero.style.left = ((x - left) * 100) / viewW + '%';
      io.hero.style.top = ((y - top) * 100) / viewH + '%';
      io.hero.style.transform =
        'translate(-50%,-100%) scaleX(' +
        -facing +
        ') translateY(' +
        (moving ? Math.sin(clock * 0.025) * 3 : 0) +
        'px)';
    }

    canvas.refresh();
    if (!io.ready) {
      io.ready = true;
      io.setReady(true);
    }
  }

  const monsters = new Map();
  function monster(c, u, v, i, w, flash = false, tClock = 0) {
    if (i >= 5) {
      c.save();
      if (flash) c.filter = 'brightness(2.4)';
      drawAct2Boss(c, u, v, i, w, tClock);
      c.restore();
      return;
    }
    const key = i * 100 + w;
    if (!monsters.has(key)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = w * SCALE;
      const ctx = sprite.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        asset('guardians'),
        (i % 3) * 512,
        Math.floor(i / 3) * 512,
        512,
        512,
        0,
        0,
        sprite.width,
        sprite.height,
      );
      monsters.set(key, sprite);
    }
    const breathe = reduced ? 1 : 1 + Math.sin(tClock * 0.005) * 0.025;
    const dw = w;
    const dh = w * breathe;
    c.save();
    if (flash) c.filter = 'brightness(2.3) saturate(0.4)';
    c.drawImage(monsters.get(key), Math.round(u - dw / 2), Math.round(v - dh), dw, dh);
    c.restore();
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 960,
    height: 600,
    pixelArt: true,
    loader: { imageLoadType: 'HTMLImageElement' },
    backgroundColor: '#10182a',
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    fps: { target: 60 },
    scene: {
      preload() {
        for (const name of ['village', 'friends', 'guardians', 'interiors'])
          this.load.image(name, imageUrl(name, 'v=3'));
      },
      create() {
        scene = this;
        const files = ['village', 'friends', 'guardians'];
        const missing = files.filter((name) => !this.textures.exists(name));
        if (!missing.length) {
          setup();
          return;
        }
        Promise.all(
          missing.map(
            (name) =>
              new Promise((resolve, reject) => {
                const picture = new Image();
                picture.onload = async () => {
                  try {
                    await picture.decode();
                    this.textures.addImage(name, picture);
                    resolve();
                  } catch (error) {
                    reject(error);
                  }
                };
                picture.onerror = () => reject(new Error('Missing image: ' + name));
                picture.src = imageUrl(name, 'retry=' + Date.now());
              }),
          ),
        )
          .then(() => {
            if (!scene?.sys?.isActive()) return;
            setup();
          })
          .catch(() => scene && io.talk('failed'));
      },
      update: paint,
    },
  });

  const observer = new ResizeObserver(() => {
    if (scene) size();
  });
  observer.observe(parent);

  return () => {
    observer.disconnect();
    labels.remove();
    arenas.onload = null;
    scene = null;
    game.destroy(true);
    io.ready = false;
  };
}
