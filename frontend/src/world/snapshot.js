const villageFields = { lantern: 'lantern', decorate: 'decor', errand: 'errands', memory: 'memories' };

// Fallbacks are display-only. Never submit progress on behalf of an older server.
export function readSnapshot(data, previous, owner) {
  const player = { ...data.player };
  const samePlayer = previous?.owner === owner ? previous.player : null;
  const unavailable = Object.keys(villageFields).filter(action => player[villageFields[action]] == null);
  for (const [key, fallback] of Object.entries({ lantern: 0, decor: 0, errands: {}, memories: [], friends: {}, bonds: {}, act2: false, fruitSorted: 0, choices: [], sideQuests: {}, rumor: null, streak: 0, bestStreak: 0, lastPlanDay: '', secrets: {}, weapons: [], weapon: '' })) {
    player[key] ??= samePlayer?.[key] ?? fallback;
  }
  const xpGain = samePlayer ? Math.max(0, player.xp - samePlayer.xp) : 0;
  return { ...data, owner, player, unavailable, xpGain };
}
