import Phaser from 'phaser';
import { actor, glow, interior, wilderness, rect } from './paint';
import { sample, encounter } from './encounter';
import { walkable, points, village, jobs } from './places';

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
  const players = new Map();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastMove = 0;
  const asset = (k) => scene.textures.get(k).getSourceImage();
  const small = () => parent.clientWidth < 650;
  function size() {
    const w = small()
      ? Math.min(bg.width, Math.max(264, Math.round((bg.height * parent.clientWidth) / 390)))
      : bg.width;
    scene.scale.resize(w, bg.height);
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
    else if (room === 'field') wilderness(c, region);
    else interior(c, room, p.decor);
    display?.destroy();
    if (canvas) scene.textures.remove('frame');
    canvas = scene.textures.createCanvas('frame', bg.width, bg.height);
    display = scene.add.image(0, 0, 'frame').setOrigin(0);
    size();
    previous = [room, region, p.decor].join();
    io.setRegion(region);
    io.room = room;
    io.setRoom(room);
    io.peers = [];
    players.clear();
  }
  function travel(next) {
    const out = next === 'exit',
      door = village.find((d) => d.name === room);
    room = out ? 'village' : next;
    if (out) {
      x = door.x;
      y =
        door.y < 170
          ? 179
          : door.name === 'home'
            ? 294
            : door.name === 'forge'
              ? 179
              : door.name === 'library'
                ? 209
                : 178;
      if (door.name === 'forge') x = 119;
      if (door.name === 'home') x = 222;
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
      paused = true;
      return;
    }
    if (paused) {
      paused = false;
      delta = 0;
    }
    const dt = Math.min(delta, 60);
    clock += dt;
    if (previous !== [room, io.region ?? b?.region ?? Math.min(4, Math.floor(p.stage / 10)), p.decor].join())
      setup();
    if (io.replay) {
      arena = null;
      io.replay = false;
    }
    if (room === 'field' && b && io.fight && !arena) {
      arena = encounter(b);
      submitted = false;
      acc = 0;
      keys.clear();
      io.action = 0;
      near = '';
      io.setNear('');
      petX = 224;
      petY = 228;
    }
    if (arena && (!b || !io.fight)) {
      arena = null;
      io.fight = false;
      io.action = 0;
      if (game.result === 'loss') {
        travel('exit');
        io.talk('loss');
      } else if (game.result === 'win') {
        x = 240;
        y = 222;
        io.talk('win');
      }
    }
    const k = (a, b) => Number(keys.has(a) || keys.has(b));
    const dx = Math.sign(k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (io.axis?.[0] || 0));
    const dy = Math.sign(k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + (io.axis?.[1] || 0));
    if (dx || dy) dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    const oldX = x,
      oldY = y;
    if (arena) {
      acc += dt;
      while (acc >= 100 && !submitted) {
        acc -= 100;
        const action = io.action || (keys.has('Space') ? 1 : 0);
        io.action = 0;
        if (sample(arena, p, dx, dy, action)) {
          submitted = true;
          io.act('field', arena.inputs);
        }
        if (arena.swing === arena.inputs.length + 1) io.sound(208, 0.1);
      }
      x = arena.x;
      y = arena.y;
      if (submitted && io.error && !io.busy) {
        io.fight = false;
        io.talk('retry');
      }
    } else {
      const speed = (dt * (k('ShiftLeft', 'ShiftRight') ? 0.165 : 0.101)) / (Math.hypot(dx, dy) || 1);
      if (walkable(room, x + dx * speed, y, p)) x += dx * speed;
      if (walkable(room, x, y + dy * speed, p)) y += dy * speed;
    }
    const moving = x !== oldX || y !== oldY;
    if (moving && Math.floor(clock / 270) !== Math.floor((clock - dt) / 270))
      io.sound(room === 'field' ? 86 : 130, 0.045, 0.015);
    const c = canvas.context;
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, 0, 0);
    const night = (1 - Math.cos((clock / 180000) * Math.PI * 2)) / 2;
    const outdoor = room === 'village' || room === 'field';
    if (outdoor) {
      c.globalAlpha = night * 0.53;
      rect(c, 0, 0, bg.width, bg.height, '#10113d');
      c.globalAlpha = 1;
      if (room === 'village' && p.friends?.Kael) {
        for (let u = 540; u < 640; u += 9) {
          const py = 175 - Math.round(Math.sin((u - 540) * 0.032) * 16);
          rect(c, u, py, 8, 25, '#874c2c');
          rect(c, u + 1, py, 6, 22, '#e9a354');
          rect(c, u + 1, py + 3, 6, 2, '#ffce73');
        }
      }
      if (room === 'village' && p.stage === 50) {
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
      if (room === 'village' && p.lantern === 5) {
        for (const u of [173, 305, 448, 119, 502].slice(0, 1 + Math.floor(p.stage / 10))) {
          rect(c, u - 1, 145, 3, 23, '#54292a');
          rect(c, u - 5, 142, 11, 11, '#c05423');
          rect(c, u - 3, 143, 7, 9, '#fff5b7');
          rect(c, u - 6, 140, 13, 3, '#462137');
          glow(c, u, 146, 28);
        }
      }
      for (let i = 0; i < 50; i++) {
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
    if (!arena) {
      let closest = '',
        best = Infinity;
      const targets = points(room, p);
      for (const o of targets) {
        if (o.type === 'npc') {
          o.x += Math.sin(clock / 2800) * (room === 'village' ? 17 : 27);
          actor(c, o.x, o.y, colors[o.name], 'down', Math.sin(clock / 280) > 0 ? 1 : 0);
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
          (o.name === 'forge' ? dx < 0 : o.y < 165 ? dy < 0 : dy > 0)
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
        const ly =
          o.name === 'guardian'
            ? 52
            : npc
              ? o.y - 59
              : above
                ? o.y - 33
                : o.name === 'exit' || o.name === 'home'
                  ? o.y - 25
                  : o.y + 12;
        tag(
          c,
          o.x,
          ly,
          (o.name === 'Auren' && [0, 4].includes(p.lantern) ? '! ' : '') + label,
          near === o.name,
        );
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
        c.fillStyle = '#ff353947';
        c.strokeStyle = '#ffaaa0';
        c.beginPath();
        c.arc(s.ex, s.ey, rage ? 82 : 61, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      monster(c, s.ex, s.ey, b.region, b.stage % 5 ? 55 : 83);
      if (s.swing >= n) {
        c.strokeStyle = '#fff5a4';
        c.lineWidth = 3;
        c.beginPath();
        if (s.fx.some((f) => f[0] === s.ex && n - f[3] <= 3)) {
          c.moveTo(x, y - 16);
          c.lineTo(s.ex, s.ey - 29);
        } else c.arc(x, y - 14, 23, -2.5, 1.5);
        c.stroke();
        c.lineWidth = 1;
      }
      if (s.guard >= n || s.dodge >= n) glow(c, x, y - 15, 35, '#58faff');
      s.fx = s.fx.filter((f) => n - f[3] < 7);
      for (const [u, v, h, a] of s.fx) tag(c, u, v - (n - a) * 3, '−' + h, true);
    }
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
      );
      tag(c, pos.x, pos.y - 58, (peer.wave ? '✋ ' : '') + peer.alias);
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
      if (sleeping) tag(c, petX, petY - 41, 'zZ');
      c.drawImage(
        asset('friends'),
        [0, 402, 803][i % 3],
        i < 3 ? 125 : 660,
        418,
        418,
        petX - 16,
        petY - (sleeping ? 22 : 30) + (reduced ? 0 : Math.sin(clock * 0.006) * 2),
        32,
        sleeping ? 24 : 32,
      );
    }
    const cam = scene.cameras.main;
    cam.centerOn(Math.round(x), Math.round(y));
    const left = Math.round(Math.min(bg.width - cam.width, Math.max(0, x - cam.width / 2)));
    cam.setScroll(left, 0);
    if (!io.equipped)
      actor(
        c,
        x,
        y,
        ['#244471', '#229370', '#497db3', '#773cb5', '#b94530'][p.skin],
        dir,
        moving ? Math.round(Math.sin(clock * 0.024)) : 0,
        true,
      );
    if (arena?.fx.some((f) => arena.inputs.length - f[3] < 3 && f[0] === x))
      glow(c, x, y - 18, 26, '#ff4736');
    if (p.lantern >= 2) {
      rect(c, x + 11, y - 22, 3, 15, '#d5f8ff');
      rect(c, x + 9, y - 10, 7, 2, '#ffcb60');
    }
    io.position = { x: Math.round(x), y: Math.round(y), room: room === 'field' ? 'field' + region : room };
    if (io.hero) {
      io.hero.style.left = ((x - left) * 100) / cam.width + '%';
      io.hero.style.top = (y * 100) / bg.height + '%';
      io.hero.style.transform =
        'translate(-50%,-100%) scaleX(' +
        (dir === 'left' ? -1 : 1) +
        ') translateY(' +
        (moving ? Math.sin(clock * 0.025) * 3 : 0) +
        'px)';
    }
    if (arena) {
      const s = arena;
      tag(
        c,
        left + cam.width / 2,
        8,
        '♥ ' +
          Math.max(0, s.hp) +
          '   ·   ' +
          io.chapters[b.region][1] +
          ' ' +
          Math.max(0, s.enemy) +
          '   ·   ' +
          Math.ceil((1200 - s.inputs.length) / 10) +
          's',
      );
      tag(
        c,
        left + cam.width / 2,
        28,
        submitted
          ? t('Đang lưu…', 'Saving…')
          : s.skill > s.inputs.length
            ? t('Hồi chiêu ', 'Cooldown ') + Math.ceil((s.skill - s.inputs.length) / 10) + 's'
            : t('Kỹ năng sẵn sàng', 'Skill ready'),
      );
    }
    if (fade > 0) {
      c.globalAlpha = fade / 250;
      rect(c, 0, 0, bg.width, bg.height, '#11132a');
      c.globalAlpha = 1;
      fade -= dt;
    }
    canvas.refresh();
  }
  function monster(c, u, v, i, w) {
    c.drawImage(asset('guardians'), (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, u - w / 2, v - w, w, w);
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 480,
    height: 300,
    pixelArt: true,
    backgroundColor: '#10182a',
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    fps: { target: 40, forceSetTimeOut: true },
    scene: {
      preload() {
        for (const name of ['village', 'friends', 'guardians'])
          this.load.image(name, '/vitalia/' + (name === 'village' ? '' : 'pixel-') + name + '.png?v=7b48943');
      },
      create() {
        scene = this;
        const files = ['village', 'friends', 'guardians'];
        const missing = files.filter((name) => !this.textures.exists(name));
        if (!missing.length) {
          setup();
          io.ready = true;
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
          picture.src = '/vitalia/' + (name === 'village' ? '' : 'pixel-') + name + '.png?retry=' + Date.now();
        }))).then(() => {
          if (!scene?.sys?.isActive()) return;
          setup();
          io.ready = true;
        }).catch(() => io.talk('failed'));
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
    game.destroy(true);
    io.ready = false;
  };
}
