import test from 'node:test';
import assert from 'node:assert/strict';
import { readSnapshot } from '../src/world/snapshot.js';

const saved = { player: { xp: 30, lantern: 4, decor: 2, errands: {}, memories: [] } };

test('Partial sync keeps known progress and limits only missing actions', () => {
  const first = readSnapshot(saved, null, 'one');
  const response = { player: { ...saved.player, decor: null, xp: 40 } };
  const partial = readSnapshot(response, first, 'one');
  assert.equal(response.player.decor, null);
  assert.deepEqual(partial.unavailable, ['decorate']);
  assert.equal(partial.player.decor, 2);
  assert.equal(partial.xpGain, 10);
  const restored = readSnapshot({ player: { ...saved.player, decor: 0, lantern: 0 } }, partial, 'one');
  assert.deepEqual(restored.unavailable, []);
  assert.equal(restored.player.decor, 0);
  assert.equal(restored.player.lantern, 0);
});

test('Legacy response does not inherit another account’s game state', () => {
  const first = readSnapshot(saved, null, 'one');
  const legacy = readSnapshot({ player: { xp: 80 } }, first, 'two');
  assert.equal(legacy.player.lantern, 0);
  assert.equal(legacy.player.decor, 0);
  assert.equal(legacy.xpGain, 0);
  assert.deepEqual(legacy.unavailable, ['lantern', 'decorate', 'errand', 'memory']);
});
