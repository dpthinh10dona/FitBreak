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
  drawBossAura,
  drawFieldProp,
  homeDecorOverlay,
  villageEvolution,
  drawInteriorFrame,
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
const WEAPON_AURAS = {
  heartwood_blade: '#6effb5',
  stillmind_staff: '#cfa3ff',
  dewdrop_bow: '#7af2ff',
  dawnbreaker: '#ffd454',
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
    vx = 0,
    vy = 0,
    smoothDt = 16.67,
    camX = x,
    camY = y,
    walkPhase = 0,
    heroBob = 0,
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
    lastPaused = false,
    modalOpen = false,
    lastModalCheck = -Infinity,
    clock = 0,
    submitted = false;
  const keys = io.keys;
  let trailKey, trail;
  const renderLighting = createLighting();
  const vfx = createVfx();

  const MAX_RETRIES = 3;
  const RETRY_DELAYS = [700, 1600, 3200];
  let destroyed = false;
  const assets = new Map();

  const PNG_FALLBACKS = {
    village: 'village-png',
    guardians: 'guardians-png',
    friends: 'friends-png',
  };

  const assetUrl = (key, query = '') => {
    const q = query ? '?' + query : '';
    if (key.startsWith('room:')) return '/vitalia/rooms/' + key.slice(5) + '.webp' + q;
    if (key.startsWith('arena:')) return '/vitalia/arenas/arena-' + key.slice(6) + '.webp' + q;
    if (key === 'village') return '/vitalia/village.webp' + q;
    if (key === 'village-png') return '/vitalia/village.png' + q;
    if (key === 'guardians') return '/vitalia/pixel-guardians.webp' + q;
    if (key === 'guardians-png') return '/vitalia/pixel-guardians.png' + q;
    if (key === 'friends') return '/vitalia/pixel-friends.webp' + q;
    if (key === 'friends-png') return '/vitalia/pixel-friends.png' + q;
    if (key === 'arenas') return '/vitalia/arenas.png' + q;
    if (key === 'interiors') return '/vitalia/interiors-atlas.png' + q;
    return '/vitalia/pixel-' + key + '.png' + q;
  };

  function isReady(key) {
    const entry = assets.get(key);
    return Boolean(entry && entry.status === 'ready' && entry.img?.naturalWidth);
  }

  function hasAsset(key) {
    const fb = PNG_FALLBACKS[key];
    return isReady(key) || (fb ? isReady(fb) : false);
  }

  function getAsset(key) {
    if (isReady(key)) return assets.get(key).img;
    const fb = PNG_FALLBACKS[key];
    return fb && isReady(fb) ? assets.get(fb).img : null;
  }

  function onAssetReady(key) {
    if (destroyed || !scene?.sys?.isActive() || !bg) return;
    const baseKey = key.endsWith('-png') ? key.slice(0, -4) : key;
    if (baseKey === 'guardians') {
      monsters.clear();
      return;
    }
    if (baseKey === 'friends') {
      petSprites.clear();
      return;
    }
    if (baseKey === 'village' && room === 'village') setup();
    else if (baseKey.startsWith('arena:')) {
      const idx = Number(baseKey.slice(6));
      if ((room === 'field' && region === idx) || (room === 'garden' && idx === 5)) setup();
    } else if (baseKey === 'arenas' && (room === 'field' || room === 'garden')) setup();
    else if (baseKey === 'room:' + room) setup();
    else if (baseKey === 'interiors' && INTERIOR_CELLS[room] && !hasAsset('room:' + room)) setup();
  }

  function loadAsset(key, onFailFallback) {
    let entry = assets.get(key);
    if (!entry) {
      entry = { img: null, status: 'idle', attempts: 0, timer: null, onFail: null };
      assets.set(key, entry);
    }
    if (onFailFallback) entry.onFail = onFailFallback;
    if (entry.status === 'ready' || entry.status === 'loading') return;
    entry.status = 'loading';
    if (entry.timer) {
      clearTimeout(entry.timer);
      entry.timer = null;
    }
    const attempt = entry.attempts;
    const img = new Image();
    img.decoding = 'async';
    entry.img = img;

    const handleError = () => {
      if (destroyed || entry.img !== img) return;
      entry.attempts = attempt + 1;
      if (entry.attempts < MAX_RETRIES) {
        entry.status = 'idle';
        const delay = RETRY_DELAYS[Math.min(entry.attempts - 1, RETRY_DELAYS.length - 1)];
        entry.timer = setTimeout(() => {
          entry.timer = null;
          if (!destroyed) loadAsset(key);
        }, delay);
      } else {
        entry.status = 'failed';
        if (entry.onFail) entry.onFail();
      }
    };

    img.onload = async () => {
      if (destroyed || entry.img !== img) return;
      try {
        if (typeof img.decode === 'function') await img.decode();
      } catch {
        // Keep loaded image if naturalWidth is valid even if decode() rejects.
      }
      if (destroyed || entry.img !== img) return;
      if (!img.naturalWidth) {
        handleError();
        return;
      }
      entry.status = 'ready';
      onAssetReady(key);
    };
    img.onerror = handleError;
    img.src = assetUrl(key, attempt > 0 ? `v=8&r=${attempt}&t=${Date.now()}` : 'v=8');
  }

  function requestRoomAssets(roomName, curRegion) {
    if (roomName === 'village') {
      loadAsset('village', () => loadAsset('village-png'));
    } else if (roomName === 'field') {
      if (curRegion <= 5) loadAsset('arena:' + curRegion, () => loadAsset('arenas'));
      else loadAsset('arenas');
      if (curRegion < 5) loadAsset('guardians', () => loadAsset('guardians-png'));
    } else if (roomName === 'garden') {
      loadAsset('arena:5', () => loadAsset('arenas'));
    } else if (INTERIOR_CELLS[roomName]) {
      loadAsset('room:' + roomName, () => loadAsset('interiors'));
    }
    loadAsset('friends', () => loadAsset('friends-png'));
  }

  io.retryAssets = () => {
    if (destroyed) return;
    for (const [key, entry] of assets.entries()) {
      if (entry.status === 'failed' || entry.status === 'idle') {
        entry.attempts = 0;
        if (entry.timer) {
          clearTimeout(entry.timer);
          entry.timer = null;
        }
        entry.status = 'idle';
        loadAsset(key);
      }
    }
    requestRoomAssets(room, region);
  };

  const players = new Map();

  function drawVillageFallback(c) {
    c.save();
    c.scale(SCALE, SCALE);
    // Warm sunlit grass base matching village.png layout
    rect(c, 0, 0, 640, 360, '#447644');
    for (let y = 0; y < 360; y += 24) {
      for (let x = 0; x < 640; x += 24) {
        if ((x + y) % 48 === 0) rect(c, x, y, 24, 24, '#4c824a');
      }
    }
    // East creek ribbon
    rect(c, 566, 0, 74, 360, '#2a6f82');
    rect(c, 574, 0, 58, 360, '#3a8fa3');
    // Warm cobblestone & dirt crossroads
    rect(c, 80, 148, 490, 58, '#b88b5a');
    rect(c, 286, 98, 68, 250, '#b88b5a');
    rect(c, 84, 282, 430, 34, '#b88b5a');
    rect(c, 196, 152, 248, 52, '#c99c68');
    // Soft building silhouettes while village.png streams in
    for (const [bx, by, bw, bh, roof] of [
      [84, 62, 102, 72, '#7d4433'],
      [442, 62, 102, 72, '#3d6e62'],
      [52, 214, 68, 82, '#693a2f'],
      [100, 212, 72, 78, '#465d8a'],
      [268, 216, 86, 86, '#5c4178'],
      [456, 206, 90, 82, '#7d5932'],
    ]) {
      rect(c, bx, by, bw, bh, '#4a3122');
      rect(c, bx + 4, by + 4, bw - 8, Math.round(bh * 0.52), roof);
      rect(c, bx + 8, by + Math.round(bh * 0.56), bw - 16, Math.round(bh * 0.38), '#7a5238');
    }
    // Bridge placeholder
    rect(c, 540, 166, 82, 28, '#8a5a36');
    c.restore();
  }

  function drawArenaAtlas(c, idx, targetW, targetH) {
    if (idx > 5) return false;
    const arenaImg = getAsset('arena:' + idx);
    if (arenaImg) {
      c.save();
      c.imageSmoothingEnabled = false;
      c.drawImage(arenaImg, 0, 0, targetW, targetH);
      c.restore();
      return true;
    }
    const arenas = getAsset('arenas');
    if (!arenas) return false;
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

  function drawInteriorImage(c, roomName) {
    const roomImg = getAsset('room:' + roomName);
    if (roomImg) {
      c.save();
      c.imageSmoothingEnabled = false;
      c.drawImage(roomImg, 0, 0, bg.width, bg.height);
      c.restore();
      return true;
    }
    const cell = INTERIOR_CELLS[roomName];
    const atlas = getAsset('interiors');
    if (!cell || !atlas) return false;
    const cw = atlas.naturalWidth / 4;
    const ch = atlas.naturalHeight / 2;
    const pad = 4;
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(
      atlas,
      cell[0] * cw + pad,
      cell[1] * ch + pad,
      cw - pad * 2,
      ch - pad * 2,
      0,
      0,
      bg.width,
      bg.height,
    );
    c.restore();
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
  let lastLabelsOpacity = '';
  let lastPosX = NaN;
  let lastPosY = NaN;
  let lastPosRoom = '';
  let lastHeroNode = null;
  let lastHeroOpacity = '';
  let lastHeroPointerEvents = null;
  let lastHeroWidth = '';
  let lastHeroLeft = '';
  let lastHeroTop = '';
  let lastHeroTransform = '';
  function marker(index, name, u, v, text, hot, left, top) {
    if (!markers[index]) {
      const el = document.createElement('span');
      el._x = '';
      el._y = '';
      el._hot = false;
      el._hidden = false;
      el._text = '';
      markers.push(el);
      labels.append(el);
    }
    const el = markers[index];
    if (el._text !== text) {
      el._text = text;
      el.textContent = text;
    }
    if (el._hidden) {
      el._hidden = false;
      el.hidden = false;
    }
    const isHot = Boolean(hot);
    if (el._hot !== isHot) {
      el._hot = isHot;
      el.classList.toggle('hot', isHot);
    }
    if (name === 'exit' && y > 239) u -= 44;
    const anchorY = v + (name === 'home' ? -1 : 8);
    const mx = Math.round((((u - left) * 100) / viewW) * 100) / 100 + 'cqw';
    const my = Math.round((((anchorY - top) * 100) / viewH) * 100) / 100 + 'cqh';
    if (el._x !== mx) {
      el._x = mx;
      el.style.setProperty('--marker-x', mx);
    }
    if (el._y !== my) {
      el._y = my;
      el.style.setProperty('--marker-y', my);
    }
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastMove = 0;
  let facing = 1;

  const isIndoorRoom = (name) => Boolean(INTERIOR_CELLS[name]);

  function size() {
    if (!bg || !parent.clientHeight || !parent.clientWidth) return;
    const { clientWidth: w, clientHeight: h } = parent;
    const indoor = isIndoorRoom(room);
    const scale = indoor ? Math.min(w / logicW, h / logicH) : Math.max(w / logicW, h / logicH);
    viewW = w / scale;
    viewH = h / scale;
    scene.scale.resize(Math.round(viewW * SCALE), Math.round(viewH * SCALE));
    const cam = scene.cameras.main;
    cam.setZoom(SCALE);
    cam.setBackgroundColor(indoor ? '#120b07' : '#10182a');
    const bx = Math.min(0, (logicW - viewW) / 2);
    const by = Math.min(0, (logicH - viewH) / 2);
    cam.setBounds(bx, by, Math.max(logicW, viewW), Math.max(logicH, viewH));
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
      const villageImg = getAsset('village');
      if (villageImg) {
        c.save();
        c.imageSmoothingEnabled = false;
        c.drawImage(villageImg, 0, 0, bg.width, bg.height);
        c.restore();
      } else {
        drawVillageFallback(c);
      }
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
    } else if (!drawInteriorImage(c, room)) {
      c.save();
      c.scale(SCALE, SCALE);
      interior(c, room, p.decor);
      c.restore();
    }
    requestRoomAssets(room, region);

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
    smoothDt = 16.67;
    camX = x;
    camY = y;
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
    vx = 0;
    vy = 0;
    camX = x;
    camY = y;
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
    vx = 0;
    vy = 0;
    camX = x;
    camY = y;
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
    if (time - lastModalCheck > 150 || lastPaused !== paused) {
      lastModalCheck = time;
      lastPaused = paused;
      modalOpen = Boolean(document.querySelector('dialog[open],[aria-modal="true"]'));
    }
    const frozen = io.paused || (io.busy && io.fight) || document.hidden || modalOpen;
    if (frozen) {
      keys.clear();
      vx = 0;
      vy = 0;
      io.axis = null;
      io.action = 0;
      if (paused) return;
      paused = true;
      delta = 0;
    }
    if (!frozen && paused) {
      paused = false;
      smoothDt = 16.67;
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
      vx = 0;
      vy = 0;
      camX = x;
      camY = y;
      smoothDt = 16.67;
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
    let moveDt = dt;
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
      smoothDt = smoothDt * 0.65 + Math.min(delta, 33) * 0.35;
      moveDt = delta > 0 ? smoothDt : 0;
      const maxSpeed = running ? 0.118 : 0.072;
      const inputLen = Math.hypot(dx, dy);
      const targetVx = inputLen ? (dx / inputLen) * maxSpeed : 0;
      const targetVy = inputLen ? (dy / inputLen) * maxSpeed : 0;
      const accelRate = inputLen ? 0.024 : 0.032;
      const blend = moveDt > 0 ? 1 - Math.exp(-moveDt * accelRate) : 0;
      vx += (targetVx - vx) * blend;
      vy += (targetVy - vy) * blend;
      if (Math.abs(vx) < 0.002) vx = 0;
      if (Math.abs(vy) < 0.002) vy = 0;

      const stepX = vx * moveDt;
      const stepY = vy * moveDt;
      if (stepX !== 0) {
        const nextX = x + stepX;
        if (room === 'village' && nextX > 556 && nextX <= 622) {
          const bridgeY = 187 - Math.sin((nextX - 540) * 0.032) * 16;
          const ny = y + (bridgeY - y) * Math.min(1, moveDt * 0.045);
          y = walkable(room, nextX, ny, p) ? ny : bridgeY;
        }
        if (walkable(room, nextX, y, p)) {
          x = nextX;
        } else {
          for (const s of [2, -2, 4, -4, 6, -6, 8, -8, 10, -10, 12, -12, 14, -14]) {
            if (walkable(room, nextX, y + s, p)) {
              const ny = Math.sign(s) * Math.abs(stepX) * 0.85;
              if (walkable(room, x, y + ny, p)) y += ny;
              if (walkable(room, nextX, y, p)) x = nextX;
              break;
            }
          }
        }
      }
      if (stepY !== 0) {
        const nextY = y + stepY;
        if (walkable(room, x, nextY, p)) {
          y = nextY;
        } else {
          for (const s of [2, -2, 4, -4, 6, -6, 8, -8, 10, -10, 12, -12, 14, -14]) {
            if (walkable(room, x + s, nextY, p)) {
              const nx = Math.sign(s) * Math.abs(stepY) * 0.85;
              if (walkable(room, x + nx, y, p)) x += nx;
              if (walkable(room, x, nextY, p)) y = nextY;
              break;
            }
          }
        }
      }
    }

    const distMoved = Math.hypot(x - oldX, y - oldY);
    const moving = distMoved > 0.005;
    if (moving && !reduced) {
      walkPhase += distMoved * 0.28;
    }
    const targetBob = moving && !reduced ? Math.abs(Math.sin(walkPhase)) * -2 : 0;
    const bobBlend = arena ? 1 : moveDt > 0 ? 1 - Math.exp(-moveDt * 0.028) : 0;
    heroBob += (targetBob - heroBob) * bobBlend;
    if (!moving && Math.abs(heroBob) < 0.05) heroBob = 0;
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
      homeDecorOverlay(c, p.decor, reduced ? 0 : clock);
    }
    if (room === 'village') {
      villageEvolution(c, p, reduced ? 0 : clock, true);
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

    if (arena) {
      camX = x;
      camY = y;
    } else if (moveDt > 0) {
      const camBlend = 1 - Math.exp(-moveDt * 0.015);
      camX += (x - camX) * camBlend;
      camY += (y - camY) * camBlend;
      if (Math.abs(x - camX) < 0.05) camX = x;
      if (Math.abs(y - camY) < 0.05) camY = y;
    }

    const cam = scene.cameras.main;
    const left =
      viewW >= logicW
        ? (logicW - viewW) / 2
        : Math.min(Math.max(0, logicW - viewW), Math.max(0, camX - viewW / 2));
    const top =
      viewH >= logicH
        ? (logicH - viewH) / 2
        : Math.min(Math.max(0, logicH - viewH), Math.max(0, camY - viewH * 0.58));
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
            actor(c, tu - 16, tv + 12, '#41b49d', 'down', 0, false, 0.7, 'Lyra', reduced ? 0 : clock);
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
        const key = [room, goal.name, goal.x, goal.y].join();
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
        const driftX = npc && !reduced ? o.x + Math.sin(clock / 2800 + o.y) * (room === 'village' ? 14 : 8) : o.x;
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
          const npcStep = reduced ? 0 : Math.sin(clock / 320 + o.y) > 0.45 ? 1 : Math.sin(clock / 320 + o.y) < -0.45 ? -1 : 0;
          drawables.push({
            y: o.y,
            draw: () =>
              actor(
                c,
                driftX,
                o.y,
                colors[o.name] || '#5584d1',
                'down',
                npcStep,
                false,
                actorScale,
                o.name,
                reduced ? 0 : clock,
              ),
          });
        } else if (o.name === 'guardian') {
          drawables.push({
            y: o.y + 10,
            draw: () => {
              const u = o.x + (reduced ? 0 : Math.sin(clock * 0.001) * 29);
              drawBossAura(c, u, o.y + 10, region, 72, clock, reduced);
              monster(c, u, o.y + 10, region, 72, false, clock);
            },
          });
        } else if (o.name.startsWith('sq_')) {
          drawables.push({
            y: o.y,
            draw: () => {
              const bob = reduced ? 0 : Math.sin(clock * 0.0055 + o.x * 0.05) * 2.5;
              const cy = o.y + bob;
              glow(c, o.x, cy, 16, '#4be8ff');
              for (let j = -6; j <= 6; j++) {
                const w = 13 - 2 * Math.abs(j);
                rect(c, o.x - Math.floor(w / 2), cy + j, w, 1, Math.abs(j) >= 5 ? '#1b6f91' : '#6cf0ff');
              }
              for (let j = -3; j <= 3; j++) {
                const w = 7 - 2 * Math.abs(j);
                rect(c, o.x - Math.floor(w / 2), cy + j, w, 1, '#e8fcff');
              }
              if (!reduced) {
                const spark = (Math.floor(clock / 180) + o.x) % 4;
                const sx = [o.x - 8, o.x + 7, o.x - 6, o.x + 8][spark];
                const sy = [cy - 6, cy - 4, cy + 6, cy + 4][spark];
                rect(c, sx, sy, 2, 2, '#ffffff');
              }
            },
          });
        } else if (o.name.startsWith('rm_')) {
          drawables.push({
            y: o.y,
            draw: () => {
              const bob = reduced ? 0 : Math.sin(clock * 0.0045 + o.y * 0.05) * 2;
              const cy = o.y + bob;
              glow(c, o.x, cy, 17, '#ffaa33');
              for (let j = -6; j <= 6; j++) {
                const w = 13 - 2 * Math.abs(j);
                rect(c, o.x - Math.floor(w / 2), cy + j, w, 1, Math.abs(j) >= 5 ? '#9c5218' : '#ffca58');
              }
              rect(c, o.x - 2, cy - 3, 5, 7, '#fff2b0');
              rect(c, o.x - 1, cy - 1, 3, 3, '#ffffff');
              if (!reduced) {
                const rise = (clock * 0.018 + o.x) % 10;
                rect(c, o.x - 5, cy - 3 - rise, 2, 2, '#ffe082');
                rect(c, o.x + 4, cy - 1 - ((rise + 5) % 10), 2, 2, '#ffca58');
              }
            },
          });
        } else if (o.secret) {
          drawables.push({
            y: o.y,
            draw: () => {
              const pulse = reduced ? 0.55 : (Math.sin(clock * 0.0032 + o.x * 0.13) + 1) / 2;
              const isNear = near === o.name;
              const prevAlpha = c.globalAlpha;
              c.globalAlpha = prevAlpha * (isNear ? 0.42 : 0.12 + pulse * 0.16);
              glow(c, o.x, o.y, isNear ? 11 : 6, '#d8f4ff');
              c.globalAlpha = prevAlpha * (isNear ? 0.85 : 0.22 + pulse * 0.42);
              rect(c, o.x - 1, o.y - 1, 2, 2, '#eaf8ff');
              if (pulse > 0.45 || isNear) {
                rect(c, o.x - 2, o.y, 1, 1, '#bfe9ff');
                rect(c, o.x + 1, o.y, 1, 1, '#bfe9ff');
                rect(c, o.x, o.y - 2, 1, 1, '#bfe9ff');
                rect(c, o.x, o.y + 1, 1, 1, '#bfe9ff');
              }
              if (pulse > 0.8 || isNear) rect(c, o.x - 1, o.y - 1, 2, 2, '#ffffff');
              c.globalAlpha = prevAlpha;
            },
          });
        } else if (o.name === 'routes' || o.name === 'memory' || o.name === 'crystal') {
          drawables.push({
            y: o.y,
            draw: () => drawFieldProp(c, o.name, o.x, o.y, clock, reduced),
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

        if (o.secret && near !== o.name) continue;
        const find = jobs[o.name.slice(4)];
        const label =
          names[o.name] ||
          (find
            ? t(find[1], find[2])
            : o.secret
              ? '?'
              : o.name.startsWith('sq_')
                ? t('Dấu vết', 'Clue')
                : o.name.startsWith('rm_')
                  ? t('Tin đồn', 'Rumor')
                  : o.name);
        const above = o.y < 170 || npc;
        if (driftX < left || driftX > left + viewW || o.y < top || o.y > top + viewH) continue;
        const fixed = room === 'village' ? villageLabels[o.name] : undefined;
        const ly =
          fixed ??
          (o.name === 'guardian'
            ? o.y + 16
            : o.secret
              ? o.y - 22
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
          const knock = vfx.getBossKnock();
          const flash = vfx.getHitFlash() > 0;
          const bossW = b.stage % 5 ? 58 : 86;
          drawBossAura(c, enemyX, enemyY - knock, b.region, bossW, clock, reduced);
          monster(c, enemyX, enemyY - knock, b.region, bossW, flash, clock);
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
            distance < 2 ? 0 : reduced ? 0 : Math.sin(clock * 0.022),
            false,
            actorScale,
            '',
            reduced ? 0 : clock,
          );
          tag(c, pos.x, pos.y - 20 - 38 * actorScale, (peer.wave ? '✋ ' : '') + peer.alias, false, logicW);
        },
      });
    }

    // Pet companion
    const friendsImg = getAsset('friends');
    if (friendsImg && (petIdx >= 0 || room === 'home')) {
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
            getPetSprite(friendsImg, i),
            Math.round(petX - 16 * petScale),
            Math.round(petY - (sleeping ? 22 : 30) * petScale + (reduced ? 0 : Math.sin(clock * 0.006) * 2)),
            Math.round(32 * petScale),
            Math.round((sleeping ? 24 : 32) * petScale),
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
            moving && !reduced ? Math.round(Math.sin(walkPhase)) : 0,
            true,
            actorScale,
            '',
            reduced ? 0 : clock,
          );
        }
        const weaponAura = !io.equipped && p.weapon ? WEAPON_AURAS[p.weapon] : '';
        if (weaponAura) {
          const pulse = reduced ? 0.28 : 0.2 + (Math.sin(clock * 0.0045) + 1) * 0.1;
          const prevAlpha = c.globalAlpha;
          c.globalAlpha = prevAlpha * pulse;
          glow(c, x + facing * 12 * actorScale, y - 16 * actorScale, Math.round(16 * actorScale), weaponAura);
          c.globalAlpha = prevAlpha;
        }
        if (p.lantern >= 1 && !io.equipped) {
          const lx = x + facing * 12 * actorScale;
          const ly = y - 16 * actorScale;
          rect(c, lx - 2, ly - 3, 5, 6, '#3b2416');
          rect(c, lx - 1, ly - 2, 3, 4, weaponAura || '#ffe896');
        }
        if ((p.lantern >= 2 || weaponAura) && !io.equipped) {
          const bx = x + facing * 12 * actorScale;
          rect(c, bx - 1, y - 22 * actorScale, 3, Math.round(15 * actorScale), weaponAura || '#d5f8ff');
          rect(c, bx - 3, y - 10 * actorScale, 7, 2, '#ffcb60');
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

    if (isIndoorRoom(room)) {
      drawInteriorFrame(c, logicW, logicH);
    }

    if (fade > 0) {
      c.globalAlpha = fade / 250;
      rect(c, 0, 0, logicW, logicH, '#11132a');
      c.globalAlpha = 1;
      fade -= dt;
    }

    c.restore();

    for (let i = count; i < markers.length; i++) {
      const el = markers[i];
      if (!el._hidden) {
        el._hidden = true;
        el.hidden = true;
      }
    }
    const nextOpacity = String(1 - Math.max(0, fade) / 250);
    if (lastLabelsOpacity !== nextOpacity) {
      lastLabelsOpacity = nextOpacity;
      labels.style.opacity = nextOpacity;
    }

    const rx = Math.round(x);
    const ry = Math.round(y);
    const posRoom = room === 'field' ? 'field' + region : room;
    if (lastPosX !== rx || lastPosY !== ry || lastPosRoom !== posRoom) {
      lastPosX = rx;
      lastPosY = ry;
      lastPosRoom = posRoom;
      io.position = { x: rx, y: ry, room: posRoom };
    }
    if (io.hero) {
      if (lastHeroNode !== io.hero) {
        lastHeroNode = io.hero;
        lastHeroOpacity = '';
        lastHeroPointerEvents = null;
        lastHeroWidth = '';
        lastHeroLeft = '';
        lastHeroTop = '';
        lastHeroTransform = '';
      }
      if (lastHeroOpacity !== nextOpacity) {
        lastHeroOpacity = nextOpacity;
        io.hero.style.opacity = nextOpacity;
      }
      const nextPointerEvents = io.equipped ? '' : 'none';
      if (lastHeroPointerEvents !== nextPointerEvents) {
        lastHeroPointerEvents = nextPointerEvents;
        io.hero.style.pointerEvents = nextPointerEvents;
      }
      if (io.equipped) {
        const hw = Math.round(((46 * actorScale * 100) / viewW) * 100) / 100 + '%';
        const hl = Math.round((((x - left) * 100) / viewW) * 100) / 100 + '%';
        const ht = Math.round((((y - top) * 100) / viewH) * 100) / 100 + '%';
        const htr =
          'translate3d(-50%,-100%,0) scaleX(' +
          -facing +
          ') translate3d(0,' +
          Math.round(heroBob * 20) / 20 +
          'px,0)';
        if (lastHeroWidth !== hw) {
          lastHeroWidth = hw;
          io.hero.style.width = hw;
        }
        if (lastHeroLeft !== hl) {
          lastHeroLeft = hl;
          io.hero.style.left = hl;
        }
        if (lastHeroTop !== ht) {
          lastHeroTop = ht;
          io.hero.style.top = ht;
        }
        if (lastHeroTransform !== htr) {
          lastHeroTransform = htr;
          io.hero.style.transform = htr;
        }
      }
    }

    canvas.refresh();
    if (!io.ready) {
      io.ready = true;
      io.setReady(true);
    }
  }

  const monsters = new Map();
  const petSprites = new Map();
  function applyAlphaThreshold(ctx, w, h, threshold = 120) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let k = 3; k < data.length; k += 4) {
      data[k] = data[k] >= threshold ? 255 : 0;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  function getPetSprite(friendsImg, i) {
    if (!petSprites.has(i)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 64;
      const ctx = sprite.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(friendsImg, [0, 402, 803][i % 3], i < 3 ? 125 : 660, 418, 418, 0, 0, 64, 64);
      applyAlphaThreshold(ctx, 64, 64, 120);
      petSprites.set(i, sprite);
    }
    return petSprites.get(i);
  }
  function monster(c, u, v, i, w, flash = false, tClock = 0) {
    if (i >= 5) {
      c.save();
      if (flash) c.filter = 'brightness(2.4)';
      drawAct2Boss(c, u, v, i, w, tClock);
      c.restore();
      return;
    }
    const guardiansImg = getAsset('guardians');
    if (!guardiansImg) {
      loadAsset('guardians', () => loadAsset('guardians-png'));
      const pulse = reduced ? 0 : Math.sin(tClock * 0.006) * 3;
      const r = Math.max(12, Math.round(w * 0.28 + pulse));
      c.save();
      glow(c, u, v - w * 0.42, r * 1.4, flash ? '#ffffff' : '#ffcf6e');
      rect(c, u - Math.round(r * 0.6), v - Math.round(r * 1.2), Math.round(r * 1.2), Math.round(r * 1.1), '#2a1d3a');
      rect(c, u - Math.round(r * 0.4), v - Math.round(r * 0.9), Math.round(r * 0.25), Math.round(r * 0.2), '#ffe699');
      rect(c, u + Math.round(r * 0.15), v - Math.round(r * 0.9), Math.round(r * 0.25), Math.round(r * 0.2), '#ffe699');
      c.restore();
      return;
    }
    const key = i * 100 + w;
    if (!monsters.has(key)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = w * SCALE;
      const ctx = sprite.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        guardiansImg,
        (i % 3) * 512,
        Math.floor(i / 3) * 512,
        512,
        512,
        0,
        0,
        sprite.width,
        sprite.height,
      );
      applyAlphaThreshold(ctx, sprite.width, sprite.height, 150);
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
      create() {
        scene = this;
        setup();
      },
      update: paint,
    },
  });

  const observer = new ResizeObserver(() => {
    if (scene) size();
  });
  observer.observe(parent);

  return () => {
    destroyed = true;
    for (const entry of assets.values()) {
      if (entry.timer) clearTimeout(entry.timer);
      if (entry.img) {
        entry.img.onload = null;
        entry.img.onerror = null;
      }
    }
    assets.clear();
    observer.disconnect();
    labels.remove();
    scene = null;
    game.destroy(true);
    io.ready = false;
  };
}
