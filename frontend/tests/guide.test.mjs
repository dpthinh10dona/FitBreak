import test from 'node:test';
import assert from 'node:assert/strict';
import { guide, makeTrail } from '../src/world/guide.js';
import { walkable, points, village, staff, jobs } from '../src/world/places.js';

const vi = text => text;
const game = { level: 1, player: { stage: 0, energy: 3, choices: [] } };
function current(room, player, tracked) {
  return guide({...game, player: {...game.player, ...player}}, room, tracked, vi, 'Rừng');
}
test('One instruction at a time across the lantern story', () => {
  for (const [lantern, room, goal] of [
    [0,'home','exit'], [0,'village','Auren'], [1,'village','shop'], [1,'shop','Milo'],
    [2,'shop','exit'], [2,'village','field'], [2,'field','guardian'],
    [3,'field','crystal'], [4,'field','exit'], [4,'village','Auren']
  ]) assert.equal(current(room, {lantern}).target, goal);
  assert.equal(current('village', {lantern:5, stage:10}).daily, true);
  assert.equal(current('village', {lantern:5, energy:0, wood:1}).target, 'food');
  assert.equal(current('field', {lantern:5, energy:0, battle:{}}).target, 'guardian');
  assert.equal(current('library', {lantern:5, stage:50}).target, 'books');
  assert.equal(current('village', {lantern:5, stage:50, act2:true}).daily, true);
  assert.equal(guide({...game, level:26, player:{...game.player, lantern:5, stage:50, act2:true}}, 'village', undefined, vi, 'Tử Đằng').target, 'field');
  assert.equal(current('library', {lantern:5, stage:80, act2:true}).target, 'books');
});
test('Errands give one pickup, then one hand-in and skip finished jobs', () => {
  for (const [room,npc] of Object.entries(staff)) {
    if (!jobs[npc]) continue;
    const place = jobs[npc][0], p = {lantern:5, errands:{Hana:1, Milo:2, [npc]:1}};
    assert.equal(current('village',p,npc).target,place);
    assert.equal(current(place,p,npc).target,'find'+npc);
    p.errands[npc]=2;
    assert.equal(current('village',p,npc).target,room);
    assert.equal(current(room,p,npc).target,npc);
    p.errands[npc]=3;
    assert.equal(current('village',p,npc).target,'field');
  }
});
test('Trail from each entrance avoids walls and unrelated doors', () => {
  const p = {lantern: 2, errands: Object.fromEntries(Object.keys(jobs).map(n=>[n,1]))};
  const doors = village.filter(o=>o.type==='door');
  for (const room of ['village', ...doors.map(o=>o.name)]) {
    const starts = room === 'village' ? [[320,177], ...doors.map(d=>[d.x,d.y<170?174:d.name==='home'?324:d.y+14])] : [[240,238],[240,207]];
    const targets = points(room,p);
    if(room==='field') targets.push(points(room,{...p,lantern:3}).find(o=>o.name==='crystal'));
    for(const target of targets) {
      const trail = makeTrail(room,target,p);
      for(const [x,y] of starts) {
        const path = trail(x,y);
        const id = room+' '+x+','+y+' to '+target.name;
        assert.ok(path.length,id);
        for(const [u,v] of path) {
          assert.ok(walkable(room,u,v,p),id);
          if(room==='village') assert.ok(!doors.some(d=>d.name!==target.name && Math.abs(u-d.x)<17 && Math.abs(v-d.y)<9),id);
        }
        const [u,v]=path.at(-1);
        if (target.type === 'npc') {
          const drift = room === 'village' ? 17 : 27;
          assert.ok(Math.hypot(Math.abs(target.x-u)+drift,target.y-v)<59,id);
        } else assert.ok(Math.hypot(target.x-u,target.y-v)<33,id);
      }
    }
  }
});

test('Health guidance follows daily progress, allows a story detour and unlocks the garden', () => {
  const p = {quests:[], activeDays:14};
  for (const [key,room,person] of [['check','care','Lyra'],['plan','guild','Kael'],['meal','food','Hana'],
    ['focus','village','tree'],['break','village','tree']]) {
    assert.equal(current('home',p,'health').target,'exit');
    assert.equal(current(room,p,'health').target,person);
    assert.equal(current('village',p,'story').target,'Auren');
    p.quests.push(key);
  }
  assert.equal(current('village',p,'health').target,'Auren');
  assert.equal(current('village',p,'garden').target,'garden');
  assert.equal(current('garden',p,'garden').target,'gardenBook');
  for (const room of ['village','garden']) {
    const target = points(room,p).find(o=>o.name===current(room,p,'garden').target);
    assert.ok(makeTrail(room,target,p)(...(room==='garden'?[240,238]:[304,324])).length);
  }
});
