// Keep in lockstep with api/app/services/vitalia_field.py. One sample per 100 ms.
const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQR';
export const directions = [
  [0, 0],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];
export function encounter(b) {
  return {
    x: 240,
    y: 228,
    ex: 240,
    ey: 103,
    hp: b.hp,
    enemy: b.enemy,
    ready: 0,
    strike: 20,
    guard: -1,
    dodge: -1,
    skill: 0,
    inputs: '',
    fx: [],
  };
}
export function sample(s, p, dx, dy, action) {
  const b = p.battle,
    a = b.stats,
    t = s.inputs.length,
    job = p.job;
  s.inputs += alphabet[action * 9 + directions.findIndex(([x, y]) => x === dx && y === dy)];
  if (action === 2 && t >= s.ready) {
    s.dodge = t + 3;
    s.ready = t + 8;
  }
  const speed = t <= s.dodge ? (dx * dy ? 13 : 18) : dx * dy ? 6 : 9;
  s.x = Math.min(430, Math.max(50, s.x + dx * speed));
  s.y = Math.min(260, Math.max(85, s.y + dy * speed));
  const d = (s.x - s.ex) ** 2 + (s.y - s.ey) ** 2,
    rage = s.enemy * 2 <= b.maximum;
  if (t < s.strike - 6 && d > 32 ** 2) {
    const v = rage ? 6 : 4;
    s.ex += Math.max(-v, Math.min(v, s.x - s.ex));
    s.ey += Math.max(-v, Math.min(v, s.y - s.ey));
  }
  if (t >= s.ready && [1, 3, 4, 5].includes(action)) {
    let reach = ['ranger', 'mage'].includes(job) ? 153 : 65,
      hit = a.attack + (p.lantern >= 2 ? 4 : 0);
    s.ready = t + 5;
    if (action === 3) {
      s.guard = t + 9;
      hit = Math.floor(hit / 3);
    }
    if (action >= 4) {
      if (t < s.skill) hit = 0;
      else {
        s.skill = t + 32;
        reach = 180;
        hit += a.skill;
        if (action === 5 || job === 'healer') s.hp = Math.min(a.hp, s.hp + Math.floor(a.hp / 4));
        if (job === 'guardian') s.guard = t + 12;
        if (['warrior', 'mage', 'ranger'].includes(job)) hit += a.attack;
      }
    }
    s.swing = t + 2;
    if (d <= reach ** 2 && hit) {
      s.enemy -= hit;
      s.fx.push([s.ex, s.ey - 52, hit, t]);
      if (p.pet === 'clover') s.hp = Math.min(a.hp, s.hp + 4);
    }
  }
  if (s.enemy <= 0) return true;
  if (t === s.strike) {
    if (d <= (rage ? 82 : 61) ** 2 && t > s.dodge) {
      let damage = Math.max(2, 16 + b.stage - a.defense) * (rage ? 2 : 1);
      if (t <= s.guard) damage = Math.floor(damage / 5);
      s.hp -= damage;
      s.fx.push([s.x, s.y - 38, damage, t]);
    }
    s.strike += rage ? 14 : 20;
  }
  return s.hp <= 0 || s.inputs.length >= 1200;
}
