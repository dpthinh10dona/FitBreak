import test from 'node:test';
import assert from 'node:assert/strict';
import { WEATHER_IDS, WEATHER_DEFS, createWeather } from '../src/world/weather.js';
import { createMarketCrowd } from '../src/world/marketCrowd.js';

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
          a.x >= 74 && a.x <= 416 && a.y >= 154 && a.y <= 228,
          `${weatherId} t=${elapsed}: ${a.id} out of bounds (${a.x}, ${a.y})`
        );
        // Never overlap west exit pier (x < 68), Fruit Stall (240, 148), or hidden spot (426, 224)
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
          Math.hypot(a.x - 426, a.y - 224) >= 10,
          `${a.id} overlapped hidden spot at (${a.x}, ${a.y})`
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
