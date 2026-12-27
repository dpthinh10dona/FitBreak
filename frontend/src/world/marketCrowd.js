// Pure JS ambient shoppers & bilingual VI/EN micro-conversations for Riverside Market.
// Zero DOM/Phaser dependencies so node --test can exercise it directly.

const BOUNDS = { minX: 74, maxX: 416, minY: 154, maxY: 228 };
const WEATHER_SET = new Set(['sunny', 'blossom', 'rain', 'mist']);

// Static props/NPCs that crowd shoppers must keep a comfortable standoff from.
const OBSTACLES = [
  { x: 240, y: 148, r: 22 }, // Fruit Stall
  { x: 340, y: 158, r: 22 }, // Sori
];

const SORI = { id: 'Sori', nameVi: 'Sori', nameEn: 'Sori', x: 340, y: 158 };

const LINE_MS = 3200;
const TURN_BEAT_MS = 350;
const FADE_IN_MS = 280;
const FADE_OUT_MS = 360;
const SOLO_MS = 2900;

const SHOPPER_DEFS = [
  {
    id: 'Linh',
    role: 'Linh',
    nameVi: 'Linh',
    nameEn: 'Linh',
    color: '#d97288',
    speed: 0.026,
    home: { x: 224, y: 190, dir: 'right' },
  },
  {
    id: 'Tung',
    role: 'Tung',
    nameVi: 'Tùng',
    nameEn: 'Tung',
    color: '#3f8f63',
    speed: 0.023,
    home: { x: 256, y: 190, dir: 'left' },
  },
  {
    id: 'Nam',
    role: 'Nam',
    nameVi: 'Bà Năm',
    nameEn: 'Aunt Nam',
    color: '#8e6ca8',
    speed: 0.020,
    home: { x: 108, y: 170, dir: 'up' },
  },
  {
    id: 'Khoi',
    role: 'Khoi',
    nameVi: 'Khôi',
    nameEn: 'Khoi',
    color: '#cc8a3c',
    speed: 0.029,
    home: { x: 374, y: 174, dir: 'up' },
  },
  {
    id: 'Mai',
    role: 'Mai',
    nameVi: 'Mai',
    nameEn: 'Mai',
    color: '#3a8ea6',
    speed: 0.031,
    home: { x: 294, y: 218, dir: 'down' },
  },
];

// Safe meetup spots inside plaza bounds, strictly clear of stalls, Sori, pier, and hidden spot.
const MEETUPS = [
  {
    id: 'compass',
    a: { x: 222, y: 190, dir: 'right' },
    b: { x: 258, y: 190, dir: 'left' },
  },
  {
    id: 'westStall',
    a: { x: 104, y: 170, dir: 'right' },
    b: { x: 134, y: 170, dir: 'left' },
  },
  {
    id: 'eastStall',
    a: { x: 358, y: 174, dir: 'right' },
    b: { x: 388, y: 174, dir: 'left' },
  },
];

// Browsing waypoints strictly inside x: 74..416, y: 154..228 and clear of obstacles.
const WAYPOINTS = [
  { x: 96, y: 168, dir: 'up', kind: 'stall' },
  { x: 122, y: 170, dir: 'up', kind: 'stall' },
  { x: 146, y: 186, dir: 'right', kind: 'plaza' },
  { x: 184, y: 178, dir: 'up', kind: 'stall' },
  { x: 214, y: 192, dir: 'right', kind: 'compass' },
  { x: 240, y: 196, dir: 'up', kind: 'compass' },
  { x: 266, y: 192, dir: 'left', kind: 'compass' },
  { x: 296, y: 186, dir: 'left', kind: 'plaza' },
  { x: 368, y: 174, dir: 'up', kind: 'stall' },
  { x: 394, y: 176, dir: 'up', kind: 'stall' },
  { x: 408, y: 202, dir: 'down', kind: 'river' },
  { x: 348, y: 220, dir: 'down', kind: 'river' },
  { x: 282, y: 222, dir: 'down', kind: 'river' },
  { x: 210, y: 222, dir: 'down', kind: 'river' },
  { x: 138, y: 218, dir: 'down', kind: 'river' },
  { x: 88, y: 208, dir: 'down', kind: 'river' },
];

// 18 paired bilingual VI/EN micro-conversations (2–3 lines each).
// Includes 2 dedicated pairs per weather id ('sunny', 'blossom', 'rain', 'mist') + 10 village life pairs.
const PAIR_DIALOGUES = [
  // Fruit tasting / bargaining / fresh harvest (3)
  {
    id: 'fruit-mango',
    topic: 'fruit',
    weather: null,
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Xoài hôm nay ngọt quá!', en: 'These mangoes are so sweet!' },
      { who: 1, vi: 'Hái từ sớm đó, thơm lừng.', en: 'Picked at dawn—smell that!' },
      { who: 0, vi: 'Lấy mình thêm hai trái nhé.', en: 'Save me two more, please.' },
    ],
  },
  {
    id: 'fruit-bargain',
    topic: 'fruit',
    weather: null,
    speakers: ['Nam', 'Khoi'],
    lines: [
      { who: 0, vi: 'Bưởi này có bớt chút không con?', en: 'Any discount on this pomelo?' },
      { who: 1, vi: 'Bà lấy cả rổ con bớt liền!', en: 'Take the basket and it’s yours!' },
    ],
  },
  {
    id: 'fruit-plum',
    topic: 'fruit',
    weather: null,
    speakers: ['Mai', 'Linh'],
    lines: [
      { who: 0, vi: 'Thử mận chín mọng đi Linh.', en: 'Try one of these ripe plums.' },
      { who: 1, vi: 'Giòn rụm luôn, hợp làm mứt!', en: 'So crisp—perfect for jam!' },
    ],
  },
  // Sori's river boat & morning catch (2)
  {
    id: 'sori-boat',
    topic: 'river',
    weather: null,
    speakers: ['Tung', 'Khoi'],
    lines: [
      { who: 0, vi: 'Thuyền Sori về sớm ghê.', en: 'Sori’s boat came in early!' },
      { who: 1, vi: 'Nghe nói cá sông đầy khoang.', en: 'Heard the hold is full of fish.' },
    ],
  },
  {
    id: 'sori-oars',
    topic: 'river',
    weather: null,
    speakers: ['Mai', 'Nam'],
    lines: [
      { who: 0, vi: 'Nước sông sáng nay trong vắt.', en: 'The river looks crystal clear today.' },
      { who: 1, vi: 'Sori chèo khẽ nên sen còn nở.', en: 'Sori rows gently past the lotuses.' },
      { who: 0, vi: 'Mình ra mua ít tôm tươi thôi.', en: 'Let’s go pick up fresh shrimp.' },
    ],
  },
  // Hana's simmering soup & ginger tea (2)
  {
    id: 'hana-soup',
    topic: 'hana',
    weather: null,
    speakers: ['Nam', 'Linh'],
    lines: [
      { who: 0, vi: 'Ngửi thấy mùi súp bếp Hana chưa?', en: 'Smell Hana’s soup from here?' },
      { who: 1, vi: 'Thơm tới tận bờ sông luôn!', en: 'All the way down by the river!' },
    ],
  },
  {
    id: 'hana-tea',
    topic: 'hana',
    weather: null,
    speakers: ['Khoi', 'Mai'],
    lines: [
      { who: 0, vi: 'Chiều ghé làm ly trà gừng nhé.', en: 'Ginger tea at Hana’s later?' },
      { who: 1, vi: 'Uống ấm bụng, nghe chuyện làng!', en: 'Warm tea and village stories!' },
      { who: 0, vi: 'Hẹn ở bậc cầu gỗ nha.', en: 'Meet me by the wooden pier.' },
    ],
  },
  // Lantern Village warmth & daily life (3)
  {
    id: 'village-lanterns',
    topic: 'village',
    weather: null,
    speakers: ['Linh', 'Mai'],
    lines: [
      { who: 0, vi: 'Đèn lồng hôm nay sáng ấm quá.', en: 'The lanterns glow extra warm today.' },
      { who: 1, vi: 'Mỗi tối nhìn qua sông thấy bình yên.', en: 'Seeing them over the river feels calm.' },
    ],
  },
  {
    id: 'village-greetings',
    topic: 'village',
    weather: null,
    speakers: ['Nam', 'Tung'],
    lines: [
      { who: 0, vi: 'Sáng nay Tùng dạo chợ sớm thế?', en: 'Up early for the market, Tung?' },
      { who: 1, vi: 'Chào bà Năm, con phụ dọn sạp ạ.', en: 'Morning Aunt Nam, helping set up!' },
    ],
  },
  {
    id: 'village-harvest',
    topic: 'village',
    weather: null,
    speakers: ['Khoi', 'Linh'],
    lines: [
      { who: 0, vi: 'Làng Đèn Lồng mùa này vui ghê.', en: 'Lantern Village is lively this season.' },
      { who: 1, vi: 'Ai cũng ghé chào nhau vài câu.', en: 'Everyone stops for a friendly chat.' },
      { who: 0, vi: 'Mình thích cái nhịp thong thả này.', en: 'I love this gentle pace of life.' },
    ],
  },
  // Weather-reactive: sunny (2)
  {
    id: 'weather-sunny-1',
    topic: 'weather',
    weather: 'sunny',
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Nắng nhẹ gió mát, đi chợ thích ghê!', en: 'Gentle sun and cool breeze today!' },
      { who: 1, vi: 'Trời đẹp thế này trái cây càng tươi.', en: 'Bright weather keeps the fruit fresh.' },
    ],
  },
  {
    id: 'weather-sunny-2',
    topic: 'weather',
    weather: 'sunny',
    speakers: ['Nam', 'Mai'],
    lines: [
      { who: 0, vi: 'Phơi khăn lụa dưới nắng này mau khô.', en: 'Silks dry fast in this sunshine.' },
      { who: 1, vi: 'Mặt sông lấp lánh như rắc vàng.', en: 'The river sparkles like gold.' },
    ],
  },
  // Weather-reactive: blossom (2)
  {
    id: 'weather-blossom-1',
    topic: 'weather',
    weather: 'blossom',
    speakers: ['Mai', 'Linh'],
    lines: [
      { who: 0, vi: 'Gió hoa anh đào bay đầy mái sạp!', en: 'Blossom petals are drifting past!' },
      { who: 1, vi: 'Kìa, một cánh đậu lên giỏ mận.', en: 'Look, one landed on the plum basket.' },
      { who: 0, vi: 'Đẹp như hội xuân làng mình.', en: 'Feels just like our spring festival.' },
    ],
  },
  {
    id: 'weather-blossom-2',
    topic: 'weather',
    weather: 'blossom',
    speakers: ['Tung', 'Khoi'],
    lines: [
      { who: 0, vi: 'Hương hoa theo gió xuống tận bến.', en: 'Blossom scent drifts down to the pier.' },
      { who: 1, vi: 'Ngắm hoa rơi mà quên cả mặc cả!', en: 'So pretty I forgot to bargain!' },
    ],
  },
  // Weather-reactive: rain (2)
  {
    id: 'weather-rain-1',
    topic: 'weather',
    weather: 'rain',
    speakers: ['Nam', 'Khoi'],
    lines: [
      { who: 0, vi: 'Mưa rào rồi, che kỹ giỏ trái nhé!', en: 'Rain shower! Cover the fruit baskets.' },
      { who: 1, vi: 'May có mái hiên, đèn trông ấm hẳn.', en: 'Good thing the lanterns glow cozy!' },
    ],
  },
  {
    id: 'weather-rain-2',
    topic: 'weather',
    weather: 'rain',
    speakers: ['Linh', 'Mai'],
    lines: [
      { who: 0, vi: 'Mưa mát quá, nghe tí tách vui tai.', en: 'Such a soothing patter on the awning.' },
      { who: 1, vi: 'Lát tạnh ra quán Hana húp súp nóng!', en: 'Warm soup at Hana’s after the rain!' },
    ],
  },
  // Weather-reactive: mist (2)
  {
    id: 'weather-mist-1',
    topic: 'weather',
    weather: 'mist',
    speakers: ['Tung', 'Nam'],
    lines: [
      { who: 0, vi: 'Sương mai bảng lảng trên mặt sông.', en: 'Morning mist hugs the water.' },
      { who: 1, vi: 'Đi chậm thôi con, đá hơi ẩm đấy.', en: 'Walk softly—the flagstones are dewy.' },
    ],
  },
  {
    id: 'weather-mist-2',
    topic: 'weather',
    weather: 'mist',
    speakers: ['Khoi', 'Linh'],
    lines: [
      { who: 0, vi: 'Sương nhẹ thế này đèn lồng huyền ảo.', en: 'Lanterns look dreamy in this mist.' },
      { who: 1, vi: 'Hợp một chén trà gừng nóng lắm!', en: 'Perfect weather for hot ginger tea!' },
    ],
  },
];

// Short solo stall/river remarks & occasional Sori callouts anchored at (340, 158).
const SOLO_REMARKS = {
  any: [
    { speakerId: 'Sori', vi: 'Cá tươi vừa cập bến, mời mọi người!', en: 'Fresh river catch just landed!' },
    { speakerId: 'Sori', vi: 'Đò sớm về rồi, sen nở đẹp lắm.', en: 'Morning boat is in—lotuses bloomed!' },
    { speakerId: 'Nam', vi: 'Rổ cam này vỏ mỏng, mọng nước.', en: 'These oranges have such thin skin.' },
    { speakerId: 'Khoi', vi: 'Sắp xếp gọn gàng cho khách dễ chọn.', en: 'Neating up the fruit display.' },
    { speakerId: 'Mai', vi: 'Dòng sông hôm nay chảy êm thật.', en: 'The current drifts so calmly.' },
    { speakerId: 'Linh', vi: 'Mùi thảo mộc quyện với gió sông.', en: 'Herbs and river breeze together.' },
    { speakerId: 'Tung', vi: 'Sợi dây neo buộc chắc rồi nhé.', en: 'Boat rope is nice and snug.' },
  ],
  sunny: [
    { speakerId: 'Sori', vi: 'Nắng vàng rực rỡ, chèo thuyền thật thích!', en: 'Golden sun—great morning to row!' },
  ],
  blossom: [
    { speakerId: 'Sori', vi: 'Hoa anh đào trôi dọc theo mạn thuyền.', en: 'Petals are drifting past my boat!' },
  ],
  rain: [
    { speakerId: 'Sori', vi: 'Mưa rơi lách tách trên mặt nước xanh.', en: 'Raindrops dancing on the river.' },
  ],
  mist: [
    { speakerId: 'Sori', vi: 'Sương sớm phủ kín cả bến đò rồi.', en: 'Mist wraps right around the pier.' },
  ],
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// Keep shoppers strictly inside bounds and comfortably clear of stalls/Sori.
function enforceSafePos(x, y) {
  let sx = clamp(x, BOUNDS.minX, BOUNDS.maxX);
  let sy = clamp(y, BOUNDS.minY, BOUNDS.maxY);
  for (const obs of OBSTACLES) {
    const dx = sx - obs.x;
    const dy = sy - obs.y;
    const d = Math.hypot(dx, dy);
    if (d < obs.r) {
      if (d < 0.001) {
        sy = obs.y + obs.r;
      } else {
        const push = (obs.r - d) / d;
        sx += dx * push;
        sy += dy * push;
      }
      sx = clamp(sx, BOUNDS.minX, BOUNDS.maxX);
      sy = clamp(sy, BOUNDS.minY, BOUNDS.maxY);
    }
  }
  return { x: sx, y: sy };
}

function normalizeWeather(weatherId) {
  return WEATHER_SET.has(weatherId) ? weatherId : 'sunny';
}

function createRng(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function computeAlpha(elapsedMs, durationMs) {
  if (elapsedMs <= 0 || elapsedMs >= durationMs) return 0;
  if (elapsedMs < FADE_IN_MS) return clamp(elapsedMs / FADE_IN_MS, 0, 1);
  const remaining = durationMs - elapsedMs;
  if (remaining < FADE_OUT_MS) return clamp(remaining / FADE_OUT_MS, 0, 1);
  return 1;
}

export function createMarketCrowd() {
  let rng = createRng(4817);
  let actors = [];
  let actorMap = new Map();
  let lastWeather = 'sunny';
  let simMs = 0;

  // Conversation state
  // activeConv: { kind: 'pair'|'solo', lines: [{ speakerId, vi, en, startMs, endMs }], endMs }
  let activeConv = null;
  let pendingMeetup = null; // { dialogue, meetup, speakerA, speakerB, waitMs }
  let nextChatCooldownMs = 950;
  let pairCursor = 0;
  let weatherCursor = { sunny: 0, blossom: 0, rain: 0, mist: 0 };
  let soloCursor = 0;
  let bubbleSeq = 0;
  let lastDialogueId = '';
  let lastWeatherForced = false;
  let soloTurnToggle = false;
  let meetupCursor = 0;

  function makeActors() {
    actors = SHOPPER_DEFS.map((def, idx) => {
      const safe = enforceSafePos(def.home.x, def.home.y);
      return {
        id: def.id,
        role: def.role,
        nameVi: def.nameVi,
        nameEn: def.nameEn,
        color: def.color,
        speed: def.speed,
        x: safe.x,
        y: safe.y,
        dir: def.home.dir,
        step: 0,
        walkPhase: idx * 0.7,
        target: null, // { x, y, dir }
        pauseMs: 900 + idx * 550,
        locked: false,
      };
    });
    actorMap = new Map(actors.map((a) => [a.id, a]));
  }

  function pickNextWaypoint(actor) {
    for (let tries = 0; tries < 8; tries++) {
      const idx = Math.floor(rng() * WAYPOINTS.length);
      const wp = WAYPOINTS[idx];
      if (dist(actor.x, actor.y, wp.x, wp.y) > 24) {
        return { x: wp.x, y: wp.y, dir: wp.dir };
      }
    }
    const fallback = WAYPOINTS[0];
    return { x: fallback.x, y: fallback.y, dir: fallback.dir };
  }

  function pickPairDialogue(weatherId, forceWeather) {
    const weatherPairs = PAIR_DIALOGUES.filter((d) => d.weather === weatherId);
    const generalPairs = PAIR_DIALOGUES.filter((d) => d.weather === null);

    if (forceWeather || (weatherPairs.length > 0 && rng() < 0.6)) {
      const idx = weatherCursor[weatherId] % weatherPairs.length;
      weatherCursor[weatherId] += 1;
      const chosen = weatherPairs[idx];
      lastDialogueId = chosen.id;
      return chosen;
    }

    let chosen = generalPairs[pairCursor % generalPairs.length];
    pairCursor += 1;
    if (chosen.id === lastDialogueId && generalPairs.length > 1) {
      chosen = generalPairs[pairCursor % generalPairs.length];
      pairCursor += 1;
    }
    lastDialogueId = chosen.id;
    return chosen;
  }

  function unlockAll() {
    for (const a of actors) {
      a.locked = false;
    }
  }

  function launchPairDialogue(dialogue, actorA, actorB) {
    unlockAll();
    // Orient pair toward each other cleanly.
    if (actorA.x <= actorB.x) {
      actorA.dir = 'right';
      actorB.dir = 'left';
    } else {
      actorA.dir = 'left';
      actorB.dir = 'right';
    }
    actorA.step = 0;
    actorB.step = 0;
    actorA.target = null;
    actorB.target = null;
    actorA.locked = true;
    actorB.locked = true;

    let cursor = 0;
    const lines = dialogue.lines.map((line) => {
      const speakerId = line.who === 0 ? actorA.id : actorB.id;
      const startMs = cursor;
      const endMs = startMs + LINE_MS;
      cursor = endMs + TURN_BEAT_MS;
      return {
        id: `b-${++bubbleSeq}`,
        speakerId,
        vi: line.vi,
        en: line.en,
        startMs,
        endMs,
      };
    });

    activeConv = {
      kind: 'pair',
      weather: dialogue.weather,
      speakers: [actorA.id, actorB.id],
      elapsedMs: 0,
      endMs: lines[lines.length - 1].endMs,
      lines,
    };
  }

  function launchSoloRemark(weatherId, preferWeather) {
    unlockAll();
    const pool = preferWeather
      ? SOLO_REMARKS[weatherId] || SOLO_REMARKS.any
      : rng() < 0.35
        ? [...(SOLO_REMARKS[weatherId] || []), ...SOLO_REMARKS.any]
        : SOLO_REMARKS.any;
    const pick = pool[soloCursor % pool.length];
    soloCursor += 1;

    const actor = actorMap.get(pick.speakerId);
    if (actor) {
      actor.step = 0;
      actor.pauseMs = Math.max(actor.pauseMs, SOLO_MS + 400);
    }

    activeConv = {
      kind: 'solo',
      weather: preferWeather ? weatherId : null,
      speakers: [pick.speakerId],
      elapsedMs: 0,
      endMs: SOLO_MS,
      lines: [
        {
          id: `b-${++bubbleSeq}`,
          speakerId: pick.speakerId,
          vi: pick.vi,
          en: pick.en,
          startMs: 0,
          endMs: SOLO_MS,
        },
      ],
    };
  }

  function scheduleNextMeeting(weatherId, forceWeather = false, reduced = false) {
    const dialogue = pickPairDialogue(weatherId, forceWeather);
    const actorA = actorMap.get(dialogue.speakers[0]);
    const actorB = actorMap.get(dialogue.speakers[1]);
    if (!actorA || !actorB) return;

    if (reduced) {
      // Do not walk shoppers under reduced motion; let them converse in place.
      launchPairDialogue(dialogue, actorA, actorB);
      return;
    }

    const meetup = MEETUPS[meetupCursor % MEETUPS.length];
    meetupCursor += 1;
    actorA.locked = true;
    actorB.locked = true;
    actorA.target = enforceSafePos(meetup.a.x, meetup.a.y);
    actorA.target.dir = meetup.a.dir;
    actorB.target = enforceSafePos(meetup.b.x, meetup.b.y);
    actorB.target.dir = meetup.b.dir;
    actorA.pauseMs = 0;
    actorB.pauseMs = 0;

    pendingMeetup = {
      dialogue,
      meetup,
      speakerA: actorA,
      speakerB: actorB,
      waitMs: 0,
    };
  }

  function releaseSpeakers(conv) {
    if (!conv) return;
    for (const id of conv.speakers) {
      const a = actorMap.get(id);
      if (a) {
        a.locked = false;
        a.pauseMs = 700 + rng() * 1400;
        a.target = null;
      }
    }
  }

  function moveActorToward(actor, target, dtMs) {
    const dx = target.x - actor.x;
    const dy = target.y - actor.y;
    const d = Math.hypot(dx, dy);
    const stepDist = actor.speed * dtMs;
    if (d <= stepDist + 0.6) {
      const safe = enforceSafePos(target.x, target.y);
      actor.x = safe.x;
      actor.y = safe.y;
      actor.dir = target.dir || actor.dir;
      actor.step = 0;
      return true;
    }

    // Steer gently around obstacles so straight paths never cut through Fruit Stall or Sori.
    let vx = dx / d;
    let vy = dy / d;
    for (const obs of OBSTACLES) {
      const ox = actor.x - obs.x;
      const oy = actor.y - obs.y;
      const od = Math.hypot(ox, oy);
      if (od < obs.r + 12 && od > 0.001) {
        const weight = (obs.r + 12 - od) / 12;
        vx += (ox / od) * weight * 1.4;
        vy += (oy / od) * weight * 1.4;
      }
    }
    const vLen = Math.hypot(vx, vy) || 1;
    vx /= vLen;
    vy /= vLen;

    const next = enforceSafePos(actor.x + vx * stepDist, actor.y + vy * stepDist);
    const mx = next.x - actor.x;
    const my = next.y - actor.y;
    actor.x = next.x;
    actor.y = next.y;

    if (Math.abs(mx) >= Math.abs(my)) {
      actor.dir = mx >= 0 ? 'right' : 'left';
    } else {
      actor.dir = my >= 0 ? 'down' : 'up';
    }

    actor.walkPhase += dtMs * 0.0085;
    const cycle = Math.floor(actor.walkPhase) % 4;
    actor.step = cycle === 1 ? 1 : cycle === 3 ? -1 : 0;
    return false;
  }

  function reset() {
    rng = createRng(4817);
    simMs = 0;
    lastWeather = 'sunny';
    activeConv = null;
    pendingMeetup = null;
    pairCursor = 0;
    weatherCursor = { sunny: 0, blossom: 0, rain: 0, mist: 0 };
    soloCursor = 0;
    bubbleSeq = 0;
    lastDialogueId = '';
    lastWeatherForced = false;
    soloTurnToggle = false;
    meetupCursor = 0;

    makeActors();

    // Start with Linh & Tung already facing each other at the central compass,
    // ready to chat within ~1.0s so the market feels immediately alive on entry.
    const linh = actorMap.get('Linh');
    const tung = actorMap.get('Tung');
    if (linh && tung) {
      linh.locked = true;
      tung.locked = true;
      linh.pauseMs = 0;
      tung.pauseMs = 0;
    }
    nextChatCooldownMs = 950;
  }

  function stepOnce(dtMs, weatherId, reduced) {
    simMs += dtMs;

    // React promptly whenever weather changes (triggers weather-reactive banter).
    if (weatherId !== lastWeather) {
      lastWeather = weatherId;
      lastWeatherForced = true;
      if (pendingMeetup) {
        pendingMeetup.speakerA.locked = false;
        pendingMeetup.speakerB.locked = false;
        pendingMeetup.speakerA.target = null;
        pendingMeetup.speakerB.target = null;
        pendingMeetup = null;
      }
      if (!activeConv) {
        nextChatCooldownMs = Math.min(nextChatCooldownMs, 650);
      } else if (activeConv.weather !== weatherId) {
        // Shorten remaining non-matching remark so the plaza reacts quickly.
        activeConv.endMs = Math.min(activeConv.endMs, activeConv.elapsedMs + 450);
        for (const l of activeConv.lines) {
          if (l.endMs > activeConv.endMs) l.endMs = activeConv.endMs;
        }
      }
    }

    // Advance active conversation timer.
    if (activeConv) {
      activeConv.elapsedMs += dtMs;
      if (activeConv.elapsedMs >= activeConv.endMs) {
        releaseSpeakers(activeConv);
        activeConv = null;
        nextChatCooldownMs = lastWeatherForced ? 450 : 1800 + rng() * 1400;
      }
    } else if (pendingMeetup) {
      if (reduced) {
        const { dialogue, speakerA, speakerB } = pendingMeetup;
        pendingMeetup = null;
        launchPairDialogue(dialogue, speakerA, speakerB);
      } else {
        pendingMeetup.waitMs += dtMs;
        const aDone = moveActorToward(pendingMeetup.speakerA, pendingMeetup.speakerA.target, dtMs);
        const bDone = moveActorToward(pendingMeetup.speakerB, pendingMeetup.speakerB.target, dtMs);
        const closeEnough =
          dist(
            pendingMeetup.speakerA.x,
            pendingMeetup.speakerA.y,
            pendingMeetup.speakerB.x,
            pendingMeetup.speakerB.y
          ) <= 44;
        if ((aDone && bDone) || (closeEnough && pendingMeetup.waitMs > 3000) || pendingMeetup.waitMs > 9500) {
          const { dialogue, speakerA, speakerB } = pendingMeetup;
          pendingMeetup = null;
          launchPairDialogue(dialogue, speakerA, speakerB);
        }
      }
    } else {
      nextChatCooldownMs -= dtMs;
      if (nextChatCooldownMs <= 0) {
        if (lastWeatherForced) {
          lastWeatherForced = false;
          // Immediate weather-reactive pair right at the speakers' spots if close, or via meetup.
          const pair = pickPairDialogue(weatherId, true);
          const a = actorMap.get(pair.speakers[0]);
          const b = actorMap.get(pair.speakers[1]);
          if (a && b && dist(a.x, a.y, b.x, b.y) <= 130) {
            launchPairDialogue(pair, a, b);
          } else {
            launchSoloRemark(weatherId, true);
          }
        } else if (simMs < 6000) {
          // Very first opening chat: Linh & Tung already face each other at the compass!
          const linh = actorMap.get('Linh');
          const tung = actorMap.get('Tung');
          const opening =
            PAIR_DIALOGUES.find(
              (d) => d.weather === weatherId && d.speakers[0] === 'Linh' && d.speakers[1] === 'Tung'
            ) || PAIR_DIALOGUES[0];
          lastDialogueId = opening.id;
          launchPairDialogue(opening, linh, tung);
        } else if (!soloTurnToggle) {
          soloTurnToggle = true;
          scheduleNextMeeting(weatherId, false, reduced);
        } else {
          soloTurnToggle = false;
          launchSoloRemark(weatherId, false);
        }
      }
    }

    // Update free-roaming shoppers (frozen in place when reduced === true).
    for (const actor of actors) {
      if (actor.locked) {
        if (reduced) actor.step = 0;
        continue;
      }
      if (reduced) {
        actor.step = 0;
        continue;
      }
      if (actor.pauseMs > 0) {
        actor.pauseMs -= dtMs;
        actor.step = 0;
        continue;
      }
      if (!actor.target) {
        actor.target = pickNextWaypoint(actor);
      }
      const arrived = moveActorToward(actor, actor.target, dtMs);
      if (arrived) {
        actor.target = null;
        actor.pauseMs = 1600 + rng() * 2400;
      }
    }
  }

  function update(dtMs, _clockMs = 0, weatherId = 'sunny', reduced = false) {
    if (!Number.isFinite(dtMs) || dtMs <= 0) return;
    const w = normalizeWeather(weatherId);
    let remaining = Math.min(dtMs, 10000);
    while (remaining > 0) {
      const slice = Math.min(remaining, 100);
      stepOnce(slice, w, Boolean(reduced));
      remaining -= slice;
    }
  }

  function getActors() {
    return actors.map((a) => ({
      id: a.id,
      role: a.role,
      color: a.color,
      x: Math.round(a.x * 10) / 10,
      y: Math.round(a.y * 10) / 10,
      dir: a.dir,
      step: a.step,
      nameVi: a.nameVi,
      nameEn: a.nameEn,
    }));
  }

  function getBubbles(t = (vi) => vi) {
    if (!activeConv) return [];
    const pick = typeof t === 'function' ? t : (vi) => vi;
    const out = [];
    for (const line of activeConv.lines) {
      if (activeConv.elapsedMs >= line.startMs && activeConv.elapsedMs < line.endMs) {
        const localElapsed = activeConv.elapsedMs - line.startMs;
        const duration = line.endMs - line.startMs;
        const alpha = computeAlpha(localElapsed, duration);
        if (alpha <= 0) continue;

        let speaker;
        let x;
        let y;
        if (line.speakerId === SORI.id) {
          speaker = pick(SORI.nameVi, SORI.nameEn);
          x = SORI.x;
          y = SORI.y;
        } else {
          const actor = actorMap.get(line.speakerId);
          if (!actor) continue;
          speaker = pick(actor.nameVi, actor.nameEn);
          x = Math.round(actor.x * 10) / 10;
          y = Math.round(actor.y * 10) / 10;
        }

        out.push({
          id: line.id,
          speaker,
          x,
          y,
          text: pick(line.vi, line.en),
          alpha: Math.round(alpha * 1000) / 1000,
        });
        if (out.length >= 2) break;
      }
    }
    return out;
  }

  // Initialize cleanly immediately on creation.
  reset();

  return {
    reset,
    update,
    getActors,
    getBubbles,
  };
}
