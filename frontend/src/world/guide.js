import { jobs, staff, names, village, walkable, SIDE_QUESTS, DAILY_RUMORS } from './places.js';

const SIDE_QUEST_TITLES = {
  spring_stones: ['Ba viên đá mạch nguồn', 'Three Spring Stones'],
  firefly_jar: ['Lọ đom đóm đêm hè', 'Jar of Summer Fireflies'],
  drought_soup: ['Nồi súp ngày hạn', 'Dry-Season Soup'],
  star_shards: ['Mảnh sao rơi ngoài cổng', 'Fallen Star Shards'],
  village_patrol: ['Vòng tuần tra an lành', 'Peaceful Village Patrol'],
  calming_herbs: ['Ba lá thảo mộc dịu lòng', 'Three Calming Herbs'],
  milo_riddles: ['Ba câu đố của Milo', 'Milo’s Three Riddles'],
};

const RUMOR_TITLES = {
  relight_lamps: ['Thắp lại đèn ngã tư', 'Relight the Crossroads'],
  stray_kitten: ['Dấu chân mèo con', 'Kitten Pawprints'],
  river_basket: ['Giỏ quả trôi bến', 'Drifting Fruit Basket'],
  gate_check: ['Kiểm tra chốt cổng bắc', 'North Gate Check'],
  clinic_flowers: ['Hoa sớm trước trạm', 'Morning Clinic Flowers'],
  dry_firewood: ['Gom củi khô lò rèn', 'Forge Firewood'],
};

export function npcHomeRoom(npc) {
  if (npc === 'Minh' || npc === 'Mother') return 'home';
  if (npc === 'Sori') return 'market';
  return Object.keys(staff).find(key => staff[key] === npc) || 'village';
}

export function activeJobs(player) {
  return Object.keys(jobs).filter(n => [1, 2].includes(player.errands?.[n]));
}

// Resolve the current interaction first, then the next doorway from the actual room.
export function guide(game, room, tracked, t, chapter, playerName) {
  const p = game.player, l = p.lantern ?? 0, stage = p.stage || 0;
  const labels = names(t, playerName);
  const pending = activeJobs(p);
  const npc = pending.includes(tracked) ? tracked
    : !tracked && l === 5 && !p.battle ? pending[0] : null;
  let title = t('Thắp đèn cho làng', 'Light the village'), step = l + 1, total = 5;
  function destination(place, name, action) {
    const target = room === place ? name : room === 'village' ? place : 'exit';
    const text = room === place ? action : target === 'exit'
      ? t('Ra ngoài', 'Go outside')
      : place === 'field' ? t('Qua cổng phía bắc', 'Enter the north gate')
      : t('Vào ', 'Enter ') + labels[place];
    return { title, step, total, target, text, npc, action };
  }
  if (typeof tracked === 'string' && tracked.startsWith('sq:')) {
    const id = tracked.slice(3);
    const meta = SIDE_QUESTS[id];
    const sqTitle = SIDE_QUEST_TITLES[id];
    const sqStep = p.sideQuests?.[id] || 0;
    if (meta && sqTitle && sqStep >= 1 && sqStep <= 4) {
      title = t(sqTitle[0], sqTitle[1]);
      step = sqStep;
      total = 4;
      if (sqStep <= 3) {
        const [stepRoom] = meta.steps[sqStep - 1];
        return { ...destination(stepRoom, 'sq_' + id, t('Tìm manh mối ', 'Inspect clue ') + sqStep + '/3'), side: id };
      }
      const giver = meta.altGiver && stage >= 10 ? meta.altGiver : meta.giver;
      return { ...destination(npcHomeRoom(giver), giver, t('Trả nhiệm vụ cho ', 'Turn in to ') + giver), side: id, npc: giver };
    }
  }
  if (tracked === 'rumor' && p.rumor?.id && p.rumor.step >= 1 && p.rumor.step <= 3) {
    const meta = DAILY_RUMORS[p.rumor.id];
    const rmTitle = RUMOR_TITLES[p.rumor.id];
    if (meta && rmTitle) {
      title = t('Tin đồn · ', 'Rumor · ') + t(rmTitle[0], rmTitle[1]);
      step = p.rumor.step;
      total = 3;
      if (step <= 2) {
        const [stepRoom] = meta.steps[step - 1];
        return { ...destination(stepRoom, 'rm_' + p.rumor.id, t('Kiểm tra dấu vết ', 'Check spot ') + step + '/2'), rumor: p.rumor.id };
      }
      return { ...destination(npcHomeRoom(meta.giver), meta.giver, t('Báo lại cho ', 'Report to ') + meta.giver), rumor: p.rumor.id, npc: meta.giver };
    }
  }
  if (tracked === 'market' || tracked === 'kitchen') {
    title = labels[tracked];
    step = total = 1;
    return tracked === 'market'
      ? destination('market', 'produce', t('Chọn trái cây', 'Sort fruit'))
      : destination('food', 'Hana', t('Chế biến cùng Hana', 'Cook with Hana'));
  }
  if (tracked === 'garden' && p.activeDays >= 14 && !p.battle) {
    title = labels.garden;
    step = total = 1;
    return { ...destination('garden','gardenBook',t('Đọc lời nhắn của Auren','Read Auren’s note')), garden:true };
  }
  if (tracked === 'health' && !p.battle) {
    const actions = [
      ['check', 'care', 'Lyra', t('Điểm danh cùng Lyra', 'Check in with Lyra')],
      ['plan', 'guild', 'Kael', game.rest ? t('Trao đổi ngày nghỉ với Kael', 'Check rest day with Kael') : t('Luyện tập cùng Kael', 'Train with Kael')],
      ['meal', 'food', 'Hana', t('Chọn bữa ăn với Hana', 'Plan a meal with Hana')],
      ['focus', 'village', 'tree', t('Tập trung dưới Cây Sinh Mệnh', 'Focus at the Life Tree')],
      ['break', 'village', 'tree', t('Nghỉ vận động cùng Lyra', 'Take a break with Lyra')],
    ];
    const next = actions.find(([key]) => !p.quests.includes(key));
    if (next) {
      title = t('Nhịp sống hôm nay', 'Today’s rhythm');
      step = actions.filter(([key]) => p.quests.includes(key)).length + 1;
      total = actions.length;
      return { ...destination(...next.slice(1)), health: next[0] };
    }
  }
  if (npc) {
    const [place, vi, en] = jobs[npc];
    title = npc + ' · ' + t(vi, en);
    step = p.errands[npc];
    total = 2;
    if (step === 1) return destination(place, 'find' + npc, t('Nhặt ', 'Collect ') + t(vi, en));
    const home = Object.keys(staff).find(key => staff[key] === npc);
    return destination(home, npc, t('Trả nhiệm vụ cho ', 'Turn in to ') + npc);
  }
  if (l === 0) return destination('village', 'Auren', t('Nhận nhiệm vụ từ Auren', 'Accept the quest from Auren'));
  if (l === 1) return destination('shop', 'Milo', t('Nhận kiếm từ Milo', 'Take the sword from Milo'));
  if (l === 3) return destination('field', 'crystal', t('Nhặt tinh thể', 'Collect the crystal'));
  if (l === 4) return destination('village', 'Auren', t('Đưa tinh thể cho Auren', 'Give Auren the crystal'));
  const maxChapter = p.act2 || stage > 50 ? 7 : 4;
  const region = Math.min(maxChapter, Math.floor(stage / 10));
  if (l === 5) {
    title = chapter;
    step = stage % 10 + 1;
    total = 10;
    if ((stage === 50 && !p.act2) || stage >= 80) {
      if (!p.battle) {
        step = 10;
        if (stage === 50 && !p.act2 && game.level >= 26) {
          return destination('library', 'Auren', t('Gặp Auren mở Phần II', 'Speak with Auren to start Act II'));
        }
        return destination('library', 'books', stage === 50 && !p.act2
          ? t('Đọc đoạn kết · Đạt cấp 26 để mở Phần II', 'Read the ending · Reach Lv 26 for Act II')
          : t('Đọc đoạn kết', 'Read the ending'));
      }
    }
  }
  if (p.battle) return destination('field', 'guardian', t('Tiếp tục trận đấu', 'Resume battle'));
  if (stage % 10 === 4 && p.choices.length === region)
    return destination('field', 'guardian', t('Chọn cách đáp lại', 'Choose a response'));
  const level = 1 + region * 5;
  if (game.level < level || !p.energy) {
    if (game.level >= level && p.wood && !p.soup)
      return destination('food', 'Hana', t('Nấu súp cùng Hana', 'Cook soup with Hana'));
    return { title, step, total, daily: true, text: game.level < level
      ? t('Làm nhiệm vụ để đạt cấp ', 'Complete quests to reach Lv ') + level
      : t('Kiếm thêm năng lượng', 'Recover energy') };
  }
  return destination('field', 'guardian', stage % 10 === 3 ? t('Mở rương', 'Open the chest')
    : t('Thắng trận đấu', 'Win the battle'));
}

// Cache a reverse breadth-first search. Following the arrows costs only the length
// of the trail, even when the player walks away from the destination.
export function makeTrail(room, target, player) {
  const stride = 4, cols = 161, size = cols * 91;
  const next = new Int32Array(size).fill(-1);
  const queue = new Int32Array(size);
  const doors = room === 'village' ? village.filter(o => o.type === 'door' && o.name !== target.name) : [];
  const inside = (x, y) => walkable(room, x, y, player) &&
    !doors.some(d => Math.abs(x - d.x) < 18 && Math.abs(y - d.y) < 10);
  const index = (x, y) => Math.round(y / stride) * cols + Math.round(x / stride);
  const px = i => i % cols * stride, py = i => Math.floor(i / cols) * stride;
  // An NPC paces horizontally. End within interaction range even at either extreme.
  const drift = target.type === 'npc' ? (room === 'village' ? 17 : 27) : 0;
  let end = 0;
  for (let y = 0; y <= 360; y += stride) {
    for (let x = 0; x <= 640; x += stride) {
      if (!inside(x, y)) continue;
      const i = index(x, y);
      next[i] = 0;
      if (Math.hypot(Math.abs(x - target.x) + drift, y - target.y) <= (drift ? 55 : 10)) {
        next[i] = i;
        queue[end++] = i;
      }
    }
  }
  const offsets = [1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1];
  for (let head = 0; head < end; head++) {
    const from = queue[head];
    for (const offset of offsets) {
      const to = from + offset;
      if (next[to] !== 0) continue;
      if (Math.abs(offset) !== 1 && Math.abs(offset) !== cols) {
        const v = Math.sign(offset) * cols;
        if (next[from + v] < 0 || next[to - v] < 0) continue;
      }
      next[to] = from;
      queue[end++] = to;
    }
  }
  return (x, y) => {
    let i = index(x, y);
    if (!(next[i] > 0)) {
      // The player may be on a wall edge or standing in an unrelated doorway.
      let best = Infinity;
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const j = index(x, y) + dy * cols + dx;
        const dist = Math.hypot(px(j) - x, py(j) - y);
        if (next[j] > 0 && dist < best && walkable(room, (x + px(j)) / 2, (y + py(j)) / 2, player)) {
          best = dist;
          i = j;
        }
      }
    }
    const path = [];
    while (next[i] > 0) {
      path.push([px(i), py(i)]);
      if (next[i] === i) break;
      i = next[i];
    }
    return path;
  };
}
