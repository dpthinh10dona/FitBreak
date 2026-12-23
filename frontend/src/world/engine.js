import Phaser from 'phaser';
import { drawMarket } from './marketScene';
import { wellnessScene, actor, glow, interior, wilderness, rect } from './paint';
import { sample, encounter } from './encounter';
import { makeTrail } from './guide';
import { walkable, points, jobs } from './places';

function tag(c, x, y, text, hot = false) {
  c.font = 'bold 11px system-ui';
  c.textAlign = 'center';
  const w = Math.ceil(c.measureText(text).width) + 14;
  x = Math.round(Math.min(c.canvas.width - w / 2, Math.max(w / 2, x)));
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
};
export default function start(parent, io) {
  let room = io.game.player.lantern ? 'village' : 'home',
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
  const imageUrl = (name, query) =>
    '/vitalia/' +
    (name === 'village' ? 'village' : 'pixel-' + name) +
    '.png?' + query;
  const players = new Map();
  const arenas = new Image();
  arenas.onload = () => {
    if (bg && room === 'field') drawField(bg.getContext('2d'));
  };
  arenas.src = '/vitalia/arenas.png';
  function drawField(c) {
    if (!arenas.naturalWidth) return wilderness(c, region);
    const w = arenas.naturalWidth / 2, h = arenas.naturalHeight / 3;
    // Inset the six atlas cells to avoid sampling neighbouring tiles.
    c.drawImage(arenas, (region % 2) * w + 2, Math.floor(region / 2) * h + 2,
      w - 4, h - 4, 0, 0, bg.width, bg.height);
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
  function marker(index, name, u, v, text, hot, cam, left, top) {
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
    el.style.setProperty('--marker-x', ((u - left) * 100) / cam.width + 'cqw');
    el.style.setProperty('--marker-y', ((anchorY - top) * 100) / cam.height + 'cqh');
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastMove = 0;
  const asset = (k) => scene.textures.get(k).getSourceImage();
  let facing = 1;
  function size() {
    if (!bg || !parent.clientHeight || !parent.clientWidth) return;
    const { clientWidth: w, clientHeight: h } = parent;
    const scale = Math.max(w / bg.width, h / bg.height);
    scene.scale.resize(Math.round(w / scale), Math.round(h / scale));
    scene.cameras.main.setBounds(0, 0, bg.width, bg.height);
  }
  function setup() {
    const p = io.game.player;
    region = io.region ?? p.battle?.region ?? Math.min(4, Math.floor(p.stage / 10));
    bg = document.createElement('canvas');
    bg.width = room === 'village' ? 640 : 480;
    bg.height = room === 'village' ? 360 : 300;
    const c = bg.getContext('2d');
    c.imageSmoothingEnabled = false;
    if (room === 'village') c.drawImage(asset('village'), 0, 0, 640, 360);
    else if (room === 'field') drawField(c);
    else if (room === 'market') drawMarket(c);
    else if (room === 'garden') wellnessScene(c,room,p);
    else interior(c, room, p.decor);
    if (room === 'village') wellnessScene(c,room,p);
    display?.destroy();
    if (canvas) scene.textures.remove('frame');
    canvas = scene.textures.createCanvas('frame', bg.width, bg.height);
    display = scene.add.image(0, 0, 'frame').setOrigin(0);
    size();
    previous = [room, region, p.decor,p.activeDays,p.blooms,p.gardenLight].join();
    io.setRegion(region);
    io.room = room;
    io.setRoom(room);
    io.peers = [];
    players.clear();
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
      y = door.name === 'garden' ? 175 : door.y < 170 ? 174 : door.name === 'home' ? door.y - 16 : Math.min(door.y + 14, 314);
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
    io.sound(495, 0.24);
    setup();
  }
  function interact(name) {
    const point = points(room, io.game.player).find((o) => o.name === name);
    if (!point) return;
    if (point.type === 'door') travel(name);
    else io.talk(name);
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
    if (previous !== [room, io.region ?? b?.region ?? Math.min(4, Math.floor(p.stage / 10)), p.decor,p.activeDays,p.blooms,p.gardenLight].join())
      setup();
    if (io.fight && !arena && !b && !io.busy && io.error) io.fight = false;
    if (io.replay) {
      arena = null;
      io.replay = false;
    }
    if (room === 'field' && b && io.fight && !arena) {
      arena = encounter(b);
      submitted = false;
      acc = 100;
      lastHud = '';
      keys.clear();
      io.action = 0;
      near = '';
      io.setNear('');
      petX = 224;
      petY = 228;
    }
    if (arena && (!b || !io.fight)) {
      arena = null;
      io.setCombat(null);
      io.fight = false;
      io.action = 0;
      if (game.result === 'loss') {
        travel('exit');
        io.talk('loss');
      } else if (game.result === 'practice') {
        x = 240;
        y = 222;
        io.talk('practice');
      } else if (game.result === 'win') {
        x = 240;
        y = 222;
        io.talk('win');
      }
    }
    const k = (a, b) => Number(keys.has(a) || keys.has(b));
    const dx = Math.sign(k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (io.axis?.[0] || 0));
    const dy = Math.sign(k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + (io.axis?.[1] || 0));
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
        // Keep a tapped action queued during recovery, without changing replay rules.
        const action = arena.inputs.length < arena.ready ? 0
          : io.action || (keys.has('Space') || keys.has('Digit1') || keys.has('TouchAttack') ? 1 : 0);
        if (action) io.action = 0;
        if (sample(arena, p, dx, dy, action)) {
          submitted = true;
          io.act('field', arena.inputs);
        }
        if (arena.swing === arena.inputs.length + 1) io.sound(208, 0.1);
      }
      // Interpolate only the visuals. The server replays the original 100 ms ticks.
      const f = reduced || submitted ? 1 : acc / 100;
      x = fromX + (arena.x - fromX) * f;
      y = fromY + (arena.y - fromY) * f;
      enemyX = fromEx + (arena.ex - fromEx) * f;
      enemyY = fromEy + (arena.ey - fromEy) * f;
      updateHud(arena);
      if (submitted && io.error && !io.busy) {
        io.fight = false;
        io.talk('retry');
      }
    } else {
      const speed = (dt * (k('ShiftLeft', 'ShiftRight') ? 0.165 : 0.101)) / (Math.hypot(dx, dy) || 1);
      const nextX = x + dx * speed;
      if (room === 'village' && dx && nextX > 556 && nextX <= 622) {
        y = 187 - Math.round(Math.sin((nextX - 540) * 0.032) * 16);
      }
      if (walkable(room, nextX, y, p)) x = nextX;
      if (walkable(room, x, y + dy * speed, p)) y += dy * speed;
    }
    const moving = x !== oldX || y !== oldY;
    if (moving && Math.floor(clock / 270) !== Math.floor((clock - dt) / 270))
      io.sound(room === 'field' ? 86 : 130, 0.045, 0.015);
    const c = canvas.context;
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, 0, 0);
    const night = (1 - Math.cos((clock / 180000) * Math.PI * 2)) / 2;
    const actorScale = room === 'field' ? 0.7 : room === 'village' ? 0.75 : 1;
    const outdoor = room === 'village' || room === 'field' || room === 'garden' || room === 'market';
    if (outdoor) {
      c.globalAlpha = night * (arena ? 0.14 : 0.53);
      rect(c, 0, 0, bg.width, bg.height, '#10113d');
      c.globalAlpha = 1;
      if (room === 'village') {
        for (let u = 540; u < 640; u += 9) {
          const py = 175 - Math.round(Math.sin((u - 540) * 0.032) * 16);
          rect(c, u, py, 8, 25, '#874c2c');
          rect(c, u + 1, py, 6, 22, '#e9a354');
          rect(c, u + 1, py + 3, 6, 2, '#ffce73');
        }
      }
      if (room === 'village' && (p.stage === 50 || p.activeDays >= 30)) {
        const festival = p.choices.filter((choice) => choice === 'light').length >= 3;
        for (let i = 0; i < 24; i++) {
          const u = 20 + 25 * i,
            v = festival
              ? Math.round(300 - ((i * 43 + clock * 0.014) % 280))
              : 258 + Math.round(Math.cos(i) * 28);
          glow(c, u, v, 13, festival ? '#ffb741' : '#94f59d');
          rect(c, u - 3, v - 4, 6, 8, festival ? '#ffbc61' : '#76f8bc');
        }
      }
      if ((room === 'village' || room === 'garden') && (p.blooms || io.focusing)) {
        const u = room === 'garden' ? 240 : 396, v = room === 'garden' ? 109 : 169;
        for (let i=0;i<Math.min(12,3+(p.blooms||0));i++) {
          const phase=i*2.4+(reduced ? 0 : clock/1100);
          const a=u+Math.cos(phase)*37, b=v-22+Math.sin(phase*1.4)*17;
          glow(c,a,b,8,'#aaff93');
          rect(c,a,b,2,2,'#ffffae');
        }
        if (io.focusing) {
          actor(c,u-16,v+12,'#41b49d','down',0,false,.7);
          rect(c,u-23,v+1,15,6,'#855333');
          rect(c,u-22,v,6,5,'#ffedc5');
          rect(c,u-15,v,6,5,'#ffedc5');
        }
      }
      if (room === 'village' && p.lantern === 5) {
        for (const u of [173, 305, 448, 119, 502].slice(0, 1 + Math.floor(p.stage / 10))) {
          rect(c, u - 1, 145, 3, 23, '#54292a');
          rect(c, u - 5, 142, 11, 11, '#c05423');
          rect(c, u - 3, 143, 7, 9, '#fff5b7');
          rect(c, u - 6, 140, 13, 3, '#462137');
          glow(c, u, 146, 28);
        }
      }
      for (let i = 0; i < (arena ? 12 : 50); i++) {
        const u = (i * 139 + clock * 0.008) % bg.width,
          v = (i * 71 + Math.sin(i + clock * 0.002) * 8) % bg.height;
        if (room === 'field' && region === 3) rect(c, u, (v + clock * 0.03) % bg.height, 2, 2, '#ffffff');
        else if (clock % 90000 > 62000) rect(c, u, (v + clock * 0.18) % bg.height, 1, 7, '#c5eaff9b');
        else if (i % 3 === 0 || night > 0.45) {
          rect(c, u, v, 2, 2, '#fff8ae');
          glow(c, u, v, 6);
        }
      }
    }
    if (!outdoor && !reduced) {
      for (const u of [145, 335, 194, 286]) {
        const v = u === 145 || u === 335 ? 58 : 266;
        glow(c, u, v, 13 + Math.round(2 * Math.sin(clock / 170 + u)));
        rect(c, u - 2, v - 3, 4, 6, '#fffbd3');
      }
      if (room === 'forge' || room === 'food') {
        for (let i = 0; i < 12; i++) {
          const phase = (clock / 38 + i * 7) % 35;
          rect(c, 355 + (i * 13) % 50 + Math.sin(i + phase / 6), 78 - phase, 2, 3, '#fff4a2');
        }
      }
    }
    const cam = scene.cameras.main;
    const left = Math.min(bg.width - cam.width, Math.max(0, x - cam.width / 2));
    const top = Math.min(bg.height - cam.height, Math.max(0, y - cam.height * 0.58));
    cam.setScroll(left, top);
    let count = 0;
    if (!arena) {
      let closest = '',
        best = Infinity;
      const targets = points(room, p);
      const goal = targets.find(o => o.name === io.target);
      if (goal && near !== goal.name) {
        const key = [room, goal.name].join();
        if (key !== trailKey) {
          trailKey = key;
          trail = makeTrail(room, goal, p);
        }
        const path = trail(x, y);
        // Anchor the dots to the destination so they stay still while walking.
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
        if (o.type === 'npc') {
          o.x += Math.sin(clock / 2800) * (room === 'village' ? 17 : 27);
          actor(c, o.x, o.y, colors[o.name], 'down', Math.sin(clock / 280) > 0 ? 1 : 0, false, actorScale);
          if (!outdoor) c.drawImage(bg, 190, 110, 100, 14, 190, 110, 100, 14);
        }
        const d = Math.hypot(x - o.x, y - o.y);
        if (d < best && d < (o.type === 'npc' ? 59 : 33)) {
          closest = o.name;
          best = d;
        }
        if (
          o.type === 'door' &&
          Math.abs(x - o.x) < 17 &&
          Math.abs(y - o.y) < 9 &&
          moving &&
          (o.name === 'market' ? dx > 0 : room === 'market' || o.name === 'forge' ? dx < 0 : o.name === 'home' || o.name === 'exit' ? dy > 0 : dy < 0)
        ) {
          travel(o.name);
          return;
        }
        const find = jobs[o.name.slice(4)];
        const label = names[o.name] || (find ? t(find[1], find[2]) : o.name);
        const npc = o.type === 'npc',
          above = o.y < 170 || npc;
        if (o.name === 'guardian') {
          const u = o.x + Math.sin(time * 0.001) * 29;
          monster(c, u, o.y + 10, region, 70);
        } else if (!npc) {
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
        }
        // Clamp only visible landmarks. Off-camera labels would pile up along the edges.
        if (o.x < left || o.x > left + cam.width || o.y < top || o.y > top + cam.height) continue;
        const fixed = room === 'village' ? villageLabels[o.name] : undefined;
        const ly = fixed ?? (o.name === 'guardian' ? 52 : npc ? o.y - 21 - 38 * actorScale
          : above ? o.y - 33 : o.name === 'exit' ? o.y - 25 : o.y + 12);
        const quest = o === goal;
        marker(count++, o.name, o.x, ly, (quest ? '! ' : '') + label, near === o.name, cam, left, top);
      }
      if (near !== closest) {
        near = closest;
        io.setNear(near);
      }
    } else {
      const s = arena,
        n = s.inputs.length,
        rage = s.enemy <= b.maximum / 2;
      if (s.strike - n <= 6) {
        const radius = rage ? 82 : 61;
        const charge = Math.min(1, (7 - (s.strike - n) + acc / 100) / 7);
        c.fillStyle = '#dc143c54';
        c.lineWidth = 2;
        c.strokeStyle = '#fe4055';
        c.beginPath();
        c.arc(enemyX, enemyY, radius, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        if (!reduced) {
          c.strokeStyle = '#ffefc7';
          c.beginPath();
          c.arc(enemyX, enemyY, radius - 2, -Math.PI / 2, Math.PI * (2 * charge - 0.5));
          c.stroke();
        }
      }
      c.lineWidth = 1;
      c.fillStyle = '#25162960';
      c.beginPath();
      c.ellipse(enemyX, enemyY, 19, 5, 0, 0, Math.PI * 2);
      c.fill();
      monster(c, enemyX, enemyY, b.region, b.stage % 5 ? 55 : 83);
      if (s.swing >= n) {
        c.strokeStyle = '#fff5a4';
        c.lineWidth = 3;
        c.beginPath();
        if (s.fx.some((f) => f[0] === s.ex && n - f[3] <= 3)) {
          c.moveTo(x, y - 16);
          c.lineTo(enemyX, enemyY - 29);
        } else c.arc(x, y - 14, 23, -2.5, 1.5);
        c.stroke();
        c.lineWidth = 1;
      }
      if (s.guard >= n || s.dodge >= n) glow(c, x, y - 15, 35, '#58faff');
      s.fx = s.fx.filter((f) => n - f[3] < 7);
      for (const [u, v, h, a] of s.fx) tag(c, u, v - (n - a + acc / 100) * 3, '−' + h, true);
    }
    for (let i = count; i < markers.length; i++) markers[i].hidden = true;
    labels.style.opacity = 1 - fade / 250;
    for (const id of players.keys()) if (!io.peers.some((peer) => peer.alias === id)) players.delete(id);
    for (const peer of io.peers) {
      const pos = players.get(peer.alias) || { x: peer.x, y: peer.y };
      const distance = Math.hypot(peer.x - pos.x, peer.y - pos.y);
      const ratio = Math.min(1, (dt * 0.14) / (distance || 1));
      const facing = peer.x < pos.x ? 'left' : 'right';
      pos.x += ratio * (peer.x - pos.x);
      pos.y += ratio * (peer.y - pos.y);
      players.set(peer.alias, pos);
      actor(
        c,
        pos.x,
        pos.y,
        '#45aeaf',
        distance < 2 ? 'down' : facing,
        distance < 2 ? 0 : Math.sin(clock * 0.022),
        false,
        actorScale,
      );
      tag(c, pos.x, pos.y - 20 - 38 * actorScale, (peer.wave ? '✋ ' : '') + peer.alias);
    }
    const dist = Math.hypot(petX - x, petY - y);
    if (dist > 29) {
      petX += (x - petX) * (1 - 29 / dist);
      petY += (y - petY) * (1 - 29 / dist);
    }
    const pet = ['ember', 'moss', 'lumi', 'astra', 'clover'].indexOf(p.pet);
    if (pet >= 0 || room === 'home') {
      const i = Math.max(pet, 0);
      if (moving) lastMove = clock;
      const sleeping = !arena && clock - lastMove > 8000;
      const petScale = room === 'field' ? 0.75 : 1;
      if (sleeping) tag(c, petX, petY - 41 * petScale, 'zZ');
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
    }
    if (!io.equipped)
      actor(
        c,
        x,
        y,
        ['#244471', '#229370', '#497db3', '#773cb5', '#b94530'][p.skin],
        dir,
        moving ? Math.round(Math.sin(clock * 0.024)) : 0,
        true,
        actorScale,
      );
    if (arena?.fx.some((f) => arena.inputs.length - f[3] < 3 && f[0] === arena.x))
      glow(c, x, y - 18, 26, '#ff4736');
    if (p.lantern >= 2 && !io.equipped) {
      rect(c, x + facing * 12 * actorScale - 1, y - 22 * actorScale, 3, Math.round(15 * actorScale), '#d5f8ff');
      rect(c, x + facing * 12 * actorScale - 3, y - 10 * actorScale, 7, 2, '#ffcb60');
    }
    io.position = { x: Math.round(x), y: Math.round(y), room: room === 'field' ? 'field' + region : room };
    if (io.hero) {
      io.hero.style.width = (46 * actorScale * 100) / cam.width + '%';
      io.hero.style.left = ((x - left) * 100) / cam.width + '%';
      io.hero.style.top = ((y - top) * 100) / cam.height + '%';
      io.hero.style.transform =
        'translate(-50%,-100%) scaleX(' +
        (-facing) +
        ') translateY(' +
        (moving ? Math.sin(clock * 0.025) * 3 : 0) +
        'px)';
    }
    if (fade > 0) {
      c.globalAlpha = fade / 250;
      rect(c, 0, 0, bg.width, bg.height, '#11132a');
      c.globalAlpha = 1;
      fade -= dt;
    }
    canvas.refresh();
    if (!io.ready) {
      io.ready = true;
      io.setReady(true);
    }
  }
  const monsters = new Map();
  function monster(c, u, v, i, w) {
    const key = i * 100 + w;
    if (!monsters.has(key)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = w;
      const ctx = sprite.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(asset('guardians'), (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, 0, 0, w, w);
      monsters.set(key, sprite);
    }
    c.drawImage(monsters.get(key), Math.round(u - w / 2), Math.round(v - w));
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 480,
    height: 300,
    pixelArt: true,
    loader: { imageLoadType: 'HTMLImageElement' },
    backgroundColor: '#10182a',
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    fps: { target: 60 },
    scene: {
      preload() {
        for (const name of ['village', 'friends', 'guardians'])
          this.load.image(name, imageUrl(name, 'v=2'));
      },
      create() {
        scene = this;
        const files = ['village', 'friends', 'guardians'];
        const missing = files.filter((name) => !this.textures.exists(name));
        if (!missing.length) {
          setup();
          return;
        }
        Promise.all(missing.map((name) => new Promise((resolve, reject) => {
          const picture = new Image();
          picture.onload = async () => {
            try {
              await picture.decode();
              this.textures.addImage(name, picture);
              resolve();
            } catch (error) { reject(error); }
          };
          picture.onerror = () => reject(new Error('Missing image: ' + name));
          picture.src = imageUrl(name, 'retry=' + Date.now());
        }))).then(() => {
          if (!scene?.sys?.isActive()) return;
          setup();
        }).catch(() => scene && io.talk('failed'));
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
