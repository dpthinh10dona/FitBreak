import test from 'node:test';
import assert from 'node:assert/strict';
import { WEATHER_IDS, WEATHER_DEFS, createWeather } from '../src/world/weather.js';
import { points, walkable } from '../src/world/places.js';
import { relicMythos, sanctumLore, secretCatalog } from '../src/vitaliaStory.js';
import {
  BOUNDS,
  LINE_MS,
  MEETUPS,
  OBSTACLES,
  PAIR_DIALOGUES,
  PAIR_HISTORY_SIZE,
  SOLO_HISTORY_SIZE,
  SOLO_MS,
  SOLO_REMARKS,
  WAYPOINTS,
  createMarketCrowd,
} from '../src/world/marketCrowd.js';

const EXPECTED_IDS = ['sunny', 'blossom', 'rain', 'mist'];
const EXPECTED_SHOPS = ['Linh', 'Tung', 'Nam', 'Khoi', 'Mai'];

// ---- Weather system tests (Contract A) ----

test('weather exports expected ids and complete definitions', () => {
  assert.deepEqual(WEATHER_IDS, EXPECTED_IDS);
  for (const id of EXPECTED_IDS) {
    const def = WEATHER_DEFS[id];
    assert.ok(def, `missing WEATHER_DEFS.${id}`);
    assert.equal(def.id, id);
    for (const key of ['wind', 'gust', 'flowSpeed', 'rain', 'mist', 'petals', 'leaves', 'sun']) {
      assert.equal(typeof def[key], 'number', `${id}.${key} should be number`);
      assert.ok(Number.isFinite(def[key]), `${id}.${key} should be finite`);
    }
    assert.ok(def.labelVi && def.labelVi.trim().length > 0);
    assert.ok(def.labelEn && def.labelEn.trim().length > 0);
  }
});

test('weather auto-cycles in order sunny -> blossom -> rain -> mist -> sunny', () => {
  const w = createWeather({ cycleMs: 1000, transitionMs: 200, initial: 'sunny' });
  assert.deepEqual(w.getState(), { id: 'sunny', mode: 'auto' });

  const observed = [w.getState().id];
  for (let i = 0; i < 4; i++) {
    w.update(1000);
    observed.push(w.getState().id);
  }
  assert.deepEqual(observed, ['sunny', 'blossom', 'rain', 'mist', 'sunny']);
});

test('weather smoothly interpolates during transitions', () => {
  const w = createWeather({ cycleMs: 10000, transitionMs: 1000, initial: 'sunny' });
  const before = w.sample(0);
  assert.equal(before.rain, 0);
  assert.equal(before.sun, 1);

  w.setMode('rain');
  assert.deepEqual(w.getState(), { id: 'rain', mode: 'rain' });

  // Halfway through transitionMs = 1000 -> smoothstep(0.5) = 0.5
  w.update(500);
  const mid = w.sample(500);
  assert.ok(mid.rain > 0.2 && mid.rain < 0.8, `expected mid rain blend, got ${mid.rain}`);
  assert.ok(mid.sun > 0.2 && mid.sun < 0.8, `expected mid sun blend, got ${mid.sun}`);
  assert.ok(mid.wind > WEATHER_DEFS.sunny.wind && mid.wind < WEATHER_DEFS.rain.wind);
  assert.equal(typeof mid.gustWave, 'number');
  assert.ok(mid.gustWave >= -1.01 && mid.gustWave <= 1.01);

  // Finish transition
  w.update(600);
  const done = w.sample(1100);
  assert.equal(done.rain, WEATHER_DEFS.rain.rain);
  assert.equal(done.sun, WEATHER_DEFS.rain.sun);
  assert.equal(done.flowSpeed, WEATHER_DEFS.rain.flowSpeed);
});

test('weather cycle(), setMode(), and dtMs <= 0 safety', () => {
  const w = createWeather({ cycleMs: 5000, transitionMs: 500, initial: 'sunny' });

  // dtMs <= 0 should never advance or corrupt state
  w.update(0);
  w.update(-500);
  assert.deepEqual(w.getState(), { id: 'sunny', mode: 'auto' });

  // cycle() advances and keeps mode = 'auto'
  const c1 = w.cycle();
  assert.deepEqual(c1, { id: 'blossom', mode: 'auto' });
  const c2 = w.cycle();
  assert.deepEqual(c2, { id: 'rain', mode: 'auto' });

  // setMode('rain') locks weather so cycling timer does not change it
  assert.deepEqual(w.setMode('rain'), { id: 'rain', mode: 'rain' });
  w.update(20000);
  assert.deepEqual(w.getState(), { id: 'rain', mode: 'rain' });

  // setMode('auto') unlocks cycling again
  assert.deepEqual(w.setMode('auto'), { id: 'rain', mode: 'auto' });
  w.update(5000);
  assert.deepEqual(w.getState(), { id: 'mist', mode: 'auto' });
});

// ---- Market crowd NPC tests (Contract F) ----

test('marketCrowd spawns 5 shoppers and stays strictly inside safe bounds over 120s per weather', () => {
  const crowd = createMarketCrowd();
  const initial = crowd.getActors();
  assert.equal(initial.length, 5);
  assert.deepEqual(
    initial.map((a) => a.id),
    EXPECTED_SHOPS
  );
  for (const actor of initial) {
    assert.equal(actor.role, actor.id);
    assert.match(actor.color, /^#[0-9a-f]{6}$/i);
    assert.ok(actor.nameVi.length > 0 && actor.nameEn.length > 0);
  }

  const dt = 250;
  let clock = 0;
  for (const weatherId of EXPECTED_IDS) {
    crowd.reset();
    for (let elapsed = 0; elapsed < 120_000; elapsed += dt) {
      clock += dt;
      crowd.update(dt, clock, weatherId, false);
      const actors = crowd.getActors();
      assert.equal(actors.length, 5);
      for (const a of actors) {
        assert.ok(
          a.x >= 74 && a.x <= 416 && a.y >= 158 && a.y <= 228,
          `${weatherId} t=${elapsed}: ${a.id} out of bounds (${a.x}, ${a.y})`
        );
        // Never overlap west exit pier (x < 68), Fruit Stall (240, 148), Sori (340, 158), or sec_river (434, 154)
        assert.ok(a.x >= 68, `${a.id} overlapped west exit pier at x=${a.x}`);
        assert.ok(
          Math.hypot(a.x - 240, a.y - 148) >= 18,
          `${a.id} overlapped Fruit Stall at (${a.x}, ${a.y})`
        );
        assert.ok(
          Math.hypot(a.x - 340, a.y - 158) >= 18,
          `${a.id} overlapped Sori at (${a.x}, ${a.y})`
        );
        assert.ok(
          Math.hypot(a.x - 434, a.y - 154) >= 16,
          `${a.id} overlapped relocated hidden spot sec_river at (${a.x}, ${a.y})`
        );
        assert.ok(['left', 'right', 'up', 'down'].includes(a.dir));
        assert.ok([-1, 0, 1].includes(a.step));
      }

      const bubbles = crowd.getBubbles((vi) => vi);
      assert.ok(bubbles.length <= 2, `too many bubbles: ${bubbles.length}`);
      for (const b of bubbles) {
        assert.ok(b.alpha >= 0 && b.alpha <= 1);
      }
    }
  }
});

test('marketCrowd moves & animates normally, and freezes position under reduced motion', () => {
  const crowd = createMarketCrowd();
  const start = crowd.getActors();
  let moved = false;
  let stepped = false;
  let clock = 0;

  for (let i = 0; i < 60; i++) {
    clock += 150;
    crowd.update(150, clock, 'sunny', false);
    const now = crowd.getActors();
    for (let j = 0; j < now.length; j++) {
      if (Math.hypot(now[j].x - start[j].x, now[j].y - start[j].y) > 2) moved = true;
      if (now[j].step !== 0) stepped = true;
    }
  }
  assert.ok(moved, 'expected shoppers to walk when reduced=false');
  assert.ok(stepped, 'expected walking animation step != 0 when reduced=false');

  // Frozen check under reduced=true
  crowd.reset();
  const frozenStart = crowd.getActors();
  clock = 0;
  for (let i = 0; i < 40; i++) {
    clock += 200;
    crowd.update(200, clock, 'blossom', true);
    const now = crowd.getActors();
    for (let j = 0; j < now.length; j++) {
      assert.equal(now[j].x, frozenStart[j].x, `${now[j].id} moved x under reduced=true`);
      assert.equal(now[j].y, frozenStart[j].y, `${now[j].id} moved y under reduced=true`);
      assert.equal(now[j].step, 0, `${now[j].id} stepped under reduced=true`);
    }
  }
});

test('marketCrowd shows localized VI/EN bubbles quickly, fades cleanly, and reacts to weather', () => {
  const crowd = createMarketCrowd();
  let sawOpeningBubble = false;
  let sawFadeIn = false;
  let sawFull = false;
  let clock = 0;

  // Opening bubble should appear within 2 seconds of reset().
  for (let i = 0; i < 20; i++) {
    clock += 100;
    crowd.update(100, clock, 'sunny', false);
    const vi = crowd.getBubbles((v) => v);
    const en = crowd.getBubbles((_, e) => e);
    assert.ok(vi.length <= 2);
    assert.equal(vi.length, en.length);
    if (vi.length > 0) {
      sawOpeningBubble = true;
      assert.ok(vi[0].text.trim().length > 0);
      assert.ok(en[0].text.trim().length > 0);
      assert.ok(vi[0].speaker.trim().length > 0);
      assert.ok(en[0].speaker.trim().length > 0);
      assert.notEqual(vi[0].text, en[0].text);
      if (vi[0].alpha > 0 && vi[0].alpha < 0.99) sawFadeIn = true;
      if (vi[0].alpha >= 0.99) sawFull = true;
    }
  }
  assert.ok(sawOpeningBubble, 'expected an opening bubble within 2s after reset()');
  assert.ok(sawFadeIn, 'expected smooth fade-in alpha between 0 and 1');
  assert.ok(sawFull, 'expected bubble to reach full opacity');

  // Weather-reactive banter check across all 4 weather ids.
  const weatherKeywords = {
    sunny: /sun|breeze|sparkle|golden|warm|dry/i,
    blossom: /blossom|petal|spring|scent/i,
    rain: /rain|shower|awning|patter|lantern/i,
    mist: /mist|dew|fog|dreamy/i,
  };

  for (const wId of ['rain', 'blossom', 'mist', 'sunny']) {
    let matched = false;
    for (let i = 0; i < 60; i++) {
      clock += 150;
      crowd.update(150, clock, wId, false);
      const en = crowd.getBubbles((_, e) => e);
      for (const b of en) {
        if (weatherKeywords[wId].test(b.text)) {
          matched = true;
          break;
        }
      }
      if (matched) break;
    }
    assert.ok(matched, `expected weather-reactive banter when switching to '${wId}'`);
  }
});

test('marketCrowd has enriched bilingual VI/EN dialogue counts, lore hints, and zero coordinate spoilers', () => {
  assert.ok(
    PAIR_DIALOGUES.length >= 36,
    `expected >= 36 pair dialogues, got ${PAIR_DIALOGUES.length}`
  );

  const pairIds = new Set();
  const speakerSet = new Set(EXPECTED_SHOPS);
  for (const pair of PAIR_DIALOGUES) {
    assert.ok(!pairIds.has(pair.id), `duplicate pair id: ${pair.id}`);
    pairIds.add(pair.id);
    assert.equal(pair.speakers.length, 2, `${pair.id} must have 2 speakers`);
    assert.notEqual(pair.speakers[0], pair.speakers[1], `${pair.id} speakers must differ`);
    for (const sp of pair.speakers) {
      assert.ok(speakerSet.has(sp), `${pair.id} unknown speaker: ${sp}`);
    }
    assert.ok(
      pair.lines.length >= 2 && pair.lines.length <= 4,
      `${pair.id} expected 2..4 lines, got ${pair.lines.length}`
    );
    for (const line of pair.lines) {
      assert.ok(line.who === 0 || line.who === 1, `${pair.id} invalid who: ${line.who}`);
      assert.ok(line.vi.trim().length > 0 && line.en.trim().length > 0);
      assert.notEqual(line.vi, line.en, `${pair.id} VI and EN should differ`);
      assert.doesNotMatch(
        line.en,
        /\(\s*\d+\s*,\s*\d+\s*\)/,
        `${pair.id} should not spoil coordinates`
      );
      assert.doesNotMatch(
        line.vi,
        /\(\s*\d+\s*,\s*\d+\s*\)/,
        `${pair.id} should not spoil coordinates`
      );
    }
  }

  for (const wId of EXPECTED_IDS) {
    const count = PAIR_DIALOGUES.filter((d) => d.weather === wId).length;
    assert.ok(count >= 4, `expected >= 4 pairs for weather '${wId}', got ${count}`);
  }

  const allSolo = Object.values(SOLO_REMARKS).flat();
  assert.ok(allSolo.length >= 18, `expected >= 18 solo remarks, got ${allSolo.length}`);
  const soloIds = new Set();
  let soriCount = 0;
  for (const r of allSolo) {
    assert.ok(r.id && !soloIds.has(r.id), `duplicate/missing solo id: ${r.id}`);
    soloIds.add(r.id);
    assert.ok(r.vi.trim().length > 0 && r.en.trim().length > 0);
    assert.notEqual(r.vi, r.en);
    if (r.speakerId === 'Sori') soriCount += 1;
  }
  assert.ok(soriCount >= 8, `expected >= 8 Sori callouts, got ${soriCount}`);

  const allEn = [
    ...PAIR_DIALOGUES.flatMap((d) => d.lines.map((l) => l.en)),
    ...allSolo.map((r) => r.en),
  ].join(' ');
  assert.match(allEn, /raid dungeon gate/i, 'expected outdoor Raid Dungeon gate lore hint');
  assert.doesNotMatch(allEn, /stairwell/i, 'lore should no longer reference Guild Hall stairwell');
  assert.match(allEn, /war table/i, 'expected War Table lore hint');
  assert.match(allEn, /weekly boss/i, 'expected Weekly Boss lore hint');
  assert.match(allEn, /ancient root sanctum/i, 'expected Ancient Root Sanctum lore hint');
  assert.match(allEn, /western cherry/i, 'expected western cherry tree hint');
  assert.match(allEn, /relic/i, 'expected hidden relic rumor');
});

test('marketCrowd meetup, waypoint, and obstacle geometry keeps stalls and Sori clear', () => {
  assert.deepEqual(BOUNDS, { minX: 74, maxX: 416, minY: 158, maxY: 228 });
  assert.ok(OBSTACLES.some((o) => o.x === 240 && o.y === 148));
  assert.ok(OBSTACLES.some((o) => o.x === 340 && o.y === 158));
  assert.ok(OBSTACLES.some((o) => o.x === 434 && o.y === 154));

  const meetupById = new Map(MEETUPS.map((m) => [m.id, m]));
  assert.equal(meetupById.get('compass')?.a.y, 206);
  assert.equal(meetupById.get('compass')?.b.y, 206);
  assert.equal(meetupById.get('westStall')?.a.y, 186);
  assert.equal(meetupById.get('westStall')?.b.y, 186);
  assert.equal(meetupById.get('eastStall')?.a.y, 188);
  assert.equal(meetupById.get('eastStall')?.b.y, 188);

  const checkSafe = (pt, label) => {
    assert.ok(
      pt.x >= 74 && pt.x <= 416 && pt.y >= 158 && pt.y <= 228,
      `${label} out of bounds (${pt.x}, ${pt.y})`
    );
    assert.ok(pt.x >= 68, `${label} inside west pier at x=${pt.x}`);
    assert.ok(Math.hypot(pt.x - 240, pt.y - 148) >= 24, `${label} too close to Fruit Stall`);
    assert.ok(Math.hypot(pt.x - 340, pt.y - 158) >= 24, `${label} too close to Sori`);
    assert.ok(Math.hypot(pt.x - 434, pt.y - 154) >= 22, `${label} too close to sec_river`);
  };

  for (const m of MEETUPS) {
    checkSafe(m.a, `meetup.${m.id}.a`);
    checkSafe(m.b, `meetup.${m.id}.b`);
  }
  WAYPOINTS.forEach((wp, i) => checkSafe(wp, `waypoint[${i}]`));
});

test('marketCrowd enforces reading durations and anti-repeat ring history', () => {
  assert.equal(LINE_MS, 3800);
  assert.equal(SOLO_MS, 3400);
  assert.equal(PAIR_HISTORY_SIZE, 12);
  assert.equal(SOLO_HISTORY_SIZE, 8);

  // Build exact first-line lookups so we can verify runtime conversations without peeking internals.
  const pairFirstLines = new Map(PAIR_DIALOGUES.map((d) => [d.lines[0].en, d.id]));
  const soloLines = new Map(
    Object.values(SOLO_REMARKS)
      .flat()
      .map((r) => [r.en, r.id])
  );

  // Verify opening bubble duration matches LINE_MS (3800ms).
  const timingCrowd = createMarketCrowd();
  let clock = 0;
  let firstVisibleMs = null;
  let lastVisibleMs = null;
  let firstId = null;
  for (let i = 0; i < 65; i++) {
    clock += 100;
    timingCrowd.update(100, clock, 'sunny', false);
    const b = timingCrowd.getBubbles((_, en) => en)[0];
    if (b && firstId === null) {
      firstId = b.id;
      firstVisibleMs = clock;
      lastVisibleMs = clock;
    } else if (b && b.id === firstId) {
      lastVisibleMs = clock;
    }
  }
  assert.ok(firstVisibleMs !== null, 'expected opening bubble to appear');
  const observedSpan = lastVisibleMs - firstVisibleMs + 100;
  assert.ok(
    observedSpan >= 3600 && observedSpan <= 3900,
    `expected opening line duration near ${LINE_MS}ms, got ${observedSpan}ms`
  );

  // Run steady sunny weather for 22 minutes and verify zero repeats within ring history windows.
  const crowd = createMarketCrowd();
  clock = 0;
  const seenPairs = [];
  const seenSolos = [];
  let prevBubbleId = null;
  let inConv = false;
  let gapMs = 9999;

  for (let t = 0; t < 1_320_000; t += 100) {
    clock += 100;
    crowd.update(100, clock, 'sunny', false);
    const bubbles = crowd.getBubbles((_, en) => en);
    if (bubbles.length === 0) {
      gapMs += 100;
      if (gapMs >= 600) inConv = false;
      continue;
    }
    const b = bubbles[0];
    if (!inConv && b.id !== prevBubbleId) {
      if (pairFirstLines.has(b.text)) {
        const pid = pairFirstLines.get(b.text);
        const recent = seenPairs.slice(-PAIR_HISTORY_SIZE);
        assert.ok(
          !recent.includes(pid),
          `pair '${pid}' repeated inside last ${PAIR_HISTORY_SIZE} pairs: [${recent.join(', ')}]`
        );
        seenPairs.push(pid);
      } else if (soloLines.has(b.text)) {
        const sid = soloLines.get(b.text);
        const recent = seenSolos.slice(-SOLO_HISTORY_SIZE);
        assert.ok(
          !recent.includes(sid),
          `solo '${sid}' repeated inside last ${SOLO_HISTORY_SIZE} solos: [${recent.join(', ')}]`
        );
        seenSolos.push(sid);
      }
    }
    inConv = true;
    gapMs = 0;
    prevBubbleId = b.id;
  }

  assert.ok(
    seenPairs.length >= 24,
    `expected >= 24 pair conversations over 22m, observed ${seenPairs.length}`
  );
  assert.ok(
    seenSolos.length >= 16,
    `expected >= 16 solo remarks over 22m, observed ${seenSolos.length}`
  );
});

// ---- Outdoor Dungeon Gate & interior reachability tests ----

test('dungeon door lives in village at (238, 132), not guild, with BFS-reachable approach and interiors', () => {
  const p = { lantern: 2, stage: 50, choices: ['light'], errands: { Hana: 1, Kael: 1, Milo: 1, Lyra: 1, Bram: 1 } };

  const villagePts = points('village', p);
  const guildPts = points('guild', p);
  const dungeonDoor = villagePts.find((o) => o.name === 'dungeon');
  assert.ok(dungeonDoor, 'expected dungeon door in village');
  assert.equal(dungeonDoor.type, 'door');
  assert.equal(dungeonDoor.x, 238);
  assert.equal(dungeonDoor.y, 132);
  assert.equal(
    guildPts.find((o) => o.name === 'dungeon'),
    undefined,
    'dungeon door must not remain in guild'
  );
  assert.ok(
    guildPts.some((o) => o.name === 'warTable' && o.x === 344 && o.y === 216),
    'expected warTable to remain in guild at (344, 216)'
  );

  // Confirm (238, 132) and return spawn (238, 154) are walkable and BFS-reachable from village spawn (320, 320)
  assert.equal(walkable('village', 238, 132, p), true);
  assert.equal(walkable('village', 238, 154, p), true);

  const bfsReach = (room, start, targets) => {
    const queue = [start];
    const seen = new Set();
    const remaining = new Set(targets);
    for (const [x, y] of queue) {
      const key = `${x},${y}`;
      if (seen.has(key) || !walkable(room, x, y, p)) continue;
      seen.add(key);
      for (const t of remaining) {
        if (Math.hypot(x - t.x, y - t.y) < (t.type === 'npc' ? 50 : 21)) {
          remaining.delete(t);
        }
      }
      if (remaining.size === 0) break;
      queue.push([x + 2, y], [x - 2, y], [x, y + 2], [x, y - 2]);
    }
    return [...remaining];
  };

  assert.deepEqual(
    bfsReach('village', [320, 320], [
      { name: 'dungeonDoor', x: 238, y: 132 },
      { name: 'dungeonReturn', x: 238, y: 154 },
    ]),
    [],
    'dungeon door and return spawn should be BFS-reachable from (320, 320)'
  );

  // Confirm dungeon and sanctum interiors have all points reachable from entry spawn (240, 242)
  for (const room of ['dungeon', 'sanctum']) {
    assert.deepEqual(
      bfsReach(room, [240, 242], points(room, p)),
      [],
      `all points in ${room} should be reachable from (240, 242)`
    );
  }
});

// ---- Four Ancient Relics lore & mythos tests ----

test('marketCrowd keeps exact counts and weaves Four Ancient Relics legend without spoilers', () => {
  assert.equal(PAIR_DIALOGUES.length, 42, `expected exact 42 pair dialogues, got ${PAIR_DIALOGUES.length}`);
  for (const wId of EXPECTED_IDS) {
    assert.equal(
      PAIR_DIALOGUES.filter((d) => d.weather === wId).length,
      4,
      `expected exact 4 pairs for weather '${wId}'`
    );
  }
  const allSolo = Object.values(SOLO_REMARKS).flat();
  assert.equal(allSolo.length, 22, `expected exact 22 solo remarks, got ${allSolo.length}`);
  assert.equal(
    allSolo.filter((r) => r.speakerId === 'Sori').length,
    10,
    'expected exact 10 Sori callouts'
  );

  const coordDigits = /\b(396|120|434|154|408|244|148)\b/;
  const allPairVi = PAIR_DIALOGUES.flatMap((d) => d.lines.map((l) => l.vi)).join(' ');
  const allPairEn = PAIR_DIALOGUES.flatMap((d) => d.lines.map((l) => l.en)).join(' ');
  const allText = `${allPairVi} ${allPairEn} ${allSolo.map((r) => `${r.vi} ${r.en}`).join(' ')}`;

  assert.doesNotMatch(allText, coordDigits, 'market chatter must not spoil numeric coordinates');
  assert.doesNotMatch(allText, /🪵/, 'market chatter must not contain wood emoji tofu glyph');
  for (const term of ['Tứ Đại Thần Khí', 'Kỷ Nguyên Không Ngủ', 'Kiếm Mạch Nguồn', 'Trượng Tĩnh Tâm', 'Cung Bến Sương', 'Đại Đao Bình Minh']) {
    assert.ok(allPairVi.includes(term), `expected VI market rumor to mention ${term}`);
  }
  for (const term of ['Four Ancient Relics', 'Sleepless Era', 'Heartwood Edge', 'Stillmind Staff', 'Dewdrop Bow', 'Dawnbreaker']) {
    assert.ok(allPairEn.includes(term), `expected EN market rumor to mention ${term}`);
  }
});

test('secretCatalog exposes rich bilingual relic lore contract with zero coordinate spoilers', () => {
  const tVi = (vi) => vi;
  const tEn = (_, en) => en;
  const viCat = secretCatalog(tVi);
  const enCat = secretCatalog(tEn);

  const expected = [
    { id: 'sec_root', weaponId: 'heartwood_blade', roman: 'I', npc: 'Bram' },
    { id: 'sec_glass', weaponId: 'stillmind_staff', roman: 'II', npc: 'Auren' },
    { id: 'sec_river', weaponId: 'dewdrop_bow', roman: 'III', npc: 'Sori' },
    { id: 'sec_ember', weaponId: 'dawnbreaker', roman: 'IV', npc: 'Kael' },
  ];
  const coordDigits = /\b(396|120|434|154|408|244|148)\b/;
  const coordPair = /\(\s*\d+\s*,\s*\d+\s*\)/;

  assert.deepEqual(Object.keys(viCat), expected.map((e) => e.id));

  for (const spec of expected) {
    const vi = viCat[spec.id];
    const en = enCat[spec.id];

    // Preserved legacy fields
    for (const key of ['id', 'weaponId', 'title', 'spot', 'lore', 'weaponName', 'weaponLore', 'accent', 'glyph', 'stats', 'statsLabel', 'costCoins', 'costWood', 'conditions']) {
      assert.ok(vi[key] !== undefined && en[key] !== undefined, `${spec.id} missing preserved field ${key}`);
    }
    assert.equal(vi.weaponId, spec.weaponId);
    assert.equal(vi.roman, spec.roman);
    assert.equal(en.roman, spec.roman);

    // Bilingual ancient fields
    for (const field of ['epithet', 'era', 'maker', 'sealRiddle', 'quote']) {
      assert.ok(typeof vi[field] === 'string' && vi[field].trim().length > 0, `${spec.id}.${field} VI empty`);
      assert.ok(typeof en[field] === 'string' && en[field].trim().length > 0, `${spec.id}.${field} EN empty`);
      assert.notEqual(vi[field], en[field], `${spec.id}.${field} should differ between VI and EN`);
      assert.doesNotMatch(vi[field], /🪵/, `${spec.id}.${field} VI contains tofu glyph`);
      assert.doesNotMatch(en[field], /🪵/, `${spec.id}.${field} EN contains tofu glyph`);
    }

    assert.doesNotMatch(vi.sealRiddle, coordDigits, `${spec.id}.sealRiddle VI leaks coordinates`);
    assert.doesNotMatch(en.sealRiddle, coordDigits, `${spec.id}.sealRiddle EN leaks coordinates`);
    assert.doesNotMatch(vi.sealRiddle, coordPair, `${spec.id}.sealRiddle VI leaks (x,y)`);
    assert.doesNotMatch(en.sealRiddle, coordPair, `${spec.id}.sealRiddle EN leaks (x,y)`);

    // Witness
    assert.equal(vi.witness?.npc, spec.npc);
    assert.equal(en.witness?.npc, spec.npc);
    assert.ok(vi.witness.line.trim().length > 0 && en.witness.line.trim().length > 0);
    assert.notEqual(vi.witness.line, en.witness.line);
    assert.doesNotMatch(vi.witness.line + en.witness.line, /🪵/);

    // Exactly 3 distinct chapters with ordered unlockAt
    assert.equal(vi.chapters.length, 3, `${spec.id} expected 3 chapters`);
    assert.equal(en.chapters.length, 3, `${spec.id} expected 3 chapters`);
    assert.deepEqual(vi.chapters.map((c) => c.id), ['origin', 'seal', 'oath']);
    assert.deepEqual(en.chapters.map((c) => c.id), ['origin', 'seal', 'oath']);
    assert.deepEqual(vi.chapters.map((c) => c.unlockAt), ['found', 'unlocked', 'owned']);
    assert.deepEqual(en.chapters.map((c) => c.unlockAt), ['found', 'unlocked', 'owned']);

    for (let i = 0; i < 3; i++) {
      for (const cf of ['act', 'title', 'text']) {
        assert.ok(vi.chapters[i][cf].trim().length > 0, `${spec.id}.chapters[${i}].${cf} VI empty`);
        assert.ok(en.chapters[i][cf].trim().length > 0, `${spec.id}.chapters[${i}].${cf} EN empty`);
        assert.notEqual(vi.chapters[i][cf], en.chapters[i][cf], `${spec.id}.chapters[${i}].${cf} should differ VI/EN`);
        assert.doesNotMatch(vi.chapters[i][cf] + en.chapters[i][cf], /🪵/);
      }
    }
  }
});

test('relicMythos and sanctumLore provide complete bilingual Four Ancient Relics lore', () => {
  const tVi = (vi) => vi;
  const tEn = (_, en) => en;
  const viMyth = relicMythos(tVi, 'Lan');
  const enMyth = relicMythos(tEn, 'Lan');
  const fields = [
    'title',
    'subtitle',
    'prologue',
    'tabletsIntro',
    'prophecyTitle',
    'prophecy',
    'convergenceTitle',
    'convergenceText',
  ];

  for (const key of fields) {
    assert.ok(typeof viMyth[key] === 'string' && viMyth[key].trim().length > 0, `relicMythos.${key} VI empty`);
    assert.ok(typeof enMyth[key] === 'string' && enMyth[key].trim().length > 0, `relicMythos.${key} EN empty`);
    assert.notEqual(viMyth[key], enMyth[key], `relicMythos.${key} should differ VI/EN`);
    assert.doesNotMatch(viMyth[key] + enMyth[key], /🪵/);
  }
  assert.ok(viMyth.prologue.includes('Lan') && enMyth.prologue.includes('Lan'));
  assert.ok(viMyth.convergenceText.includes('Lan') && enMyth.convergenceText.includes('Lan'));

  const viSanctum = sanctumLore(tVi);
  const enSanctum = sanctumLore(tEn);
  for (const slab of ['sanctumWell', 'tabletRoot', 'tabletRiver']) {
    const viCombined = `${viSanctum[slab].title} ${viSanctum[slab].subtitle} ${viSanctum[slab].body} ${viSanctum[slab].hint}`;
    const enCombined = `${enSanctum[slab].title} ${enSanctum[slab].subtitle} ${enSanctum[slab].body} ${enSanctum[slab].hint}`;
    assert.ok(viCombined.includes('Tứ Đại Thần Khí'), `sanctumLore.${slab} VI should mention Tứ Đại Thần Khí`);
    assert.ok(viCombined.includes('Kỷ Nguyên Không Ngủ'), `sanctumLore.${slab} VI should mention Kỷ Nguyên Không Ngủ`);
    assert.ok(enCombined.includes('Four Ancient Relics'), `sanctumLore.${slab} EN should mention Four Ancient Relics`);
    assert.ok(enCombined.includes('Sleepless Era'), `sanctumLore.${slab} EN should mention Sleepless Era`);
    assert.doesNotMatch(viCombined + enCombined, /🪵/);
  }
});
