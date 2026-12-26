import test from 'node:test';
import assert from 'node:assert/strict';
import { village, points, walkable } from '../src/world/places.js';
import { encounter, sample } from '../src/world/encounter.js';

test('Every entrance, counter, exit and quest item is reachable from spawn', () => {
  const p = { lantern: 2, stage: 50, choices: ['light'], errands: { Hana: 1, Kael: 1, Milo: 1, Lyra: 1, Bram: 1 } };
  const rooms = ['village', ...village.filter((v) => v.type === 'door').map((v) => v.name)];
  assert.equal(rooms.length, 9);
  for (const room of [...rooms, 'market', 'garden']) {
    const queue = [room === 'village' ? [320, 320] : room === 'market' ? [91,184] : [240, 238]],
      seen = new Set();
    const remaining = new Set(points(room, p));
    for (const [x, y] of queue) {
      if (seen.has(x * 1000 + y) || !walkable(room, x, y, p)) continue;
      seen.add(x * 1000 + y);
      for (const target of remaining)
        if (Math.hypot(x - target.x, y - target.y) < (target.type === 'npc' ? 50 : 21))
          remaining.delete(target);
      if (remaining.size === 0) break;
      queue.push([x + 4, y], [x - 4, y], [x, y + 4], [x, y - 4]);
    }
    assert.deepEqual([...remaining], [], room);
  }
});
test('Village walls follow the buildings and every door has a walkable approach', () => {
  const player = { friends: {} };
  for (const [x, y] of [[120, 220], [310, 245], [500, 235], [230, 55]])
    assert.equal(walkable('village', x, y, player), false, `wall at ${x},${y}`);
  for (const [x, y] of [[320, 105], [135, 132], [493, 132], [128, 289], [310, 303], [500, 287], [84, 294], [304, 340]])
    assert.equal(walkable('village', x, y, player), true, `door at ${x},${y}`);
});
test('Home opens on the south path and stays the closest interaction on return', () => {
  const home = village.find((door) => door.name === 'home');
  assert.deepEqual([home.x, home.y], [304, 340]);
  const spawnY = home.y - 16;
  for (let y = spawnY; y <= home.y; y++) assert.ok(walkable('village', home.x, y, {}));
  for (const point of village) {
    if (point !== home) assert.ok(Math.hypot(point.x - home.x, point.y - spawnY) > 16);
  }
});
test('Opening battle uses bounded inputs and ends in victory', () => {
  const battle = { enemy: 63, maximum: 63, stage: 1, hp: 104, stats: { attack: 19, hp: 104, defense: 3 } };
  const player = { battle, lantern: 2 };
  const state = encounter(battle);
  for (let n = 0; n < 60; n++) if (sample(state, player, 0, 0, 1)) break;
  assert.ok(state.enemy <= 0 && state.hp > 0);
  assert.equal(state.inputs, '9'.repeat(state.inputs.length));
});
