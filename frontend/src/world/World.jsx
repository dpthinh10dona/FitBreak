import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Backpack, Map, ScrollText, Settings, Volume2, VolumeX } from 'lucide-react';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { Hero } from '../components/Sprites';
import { useLanguage } from '../useLanguage';
import { useEquippedAvatar } from '../useEquippedAvatar';
import { chronicle } from '../vitaliaStory';
import { names, jobs, staff } from './places';
import './world.css';

const hotkeys = { KeyB: 'keeper', KeyC: 'keeper', KeyM: 'map', KeyJ: 'journal', Escape: 'menu' };
const actions = { Space: 1, KeyQ: 2, Digit1: 1, Digit2: 3, Digit3: 4, Digit4: 5 };
function connect(io, el) {
  let disposed = false,
    stop,
    ctx;
  const sound = (freq, length = 0.35, vol = 0.032) => {
    if (!ctx || localStorage.villageSound !== '1') return;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.value = vol;
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + length);
  };
  io.sound = sound;
  let beat = 0;
  const music = setInterval(() => {
    if (!io.ready || io.paused || document.hidden) return;
    const base = io.room === 'field' ? 147 : io.room === 'home' ? 220 : 196;
    const tune = [1, 1.5, 2, 1.25, 1.5, 2.5, 2, 1.5];
    sound(base * tune[beat++ % 8], 1.2, 0.014);
  }, 680);
  const unlock = () => {
    if (window.AudioContext && localStorage.villageSound === '1') {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    }
  };
  const clear = () => {
    io.keys.clear();
    io.axis = null;
    io.action = 0;
  };
  const down = (e) => {
    if (
      e.code === 'Escape' &&
      io.external &&
      document.querySelector('.lan-panel') &&
      !document.querySelector('dialog[open],[aria-modal="true"]')
    ) {
      document.querySelector('.lan-panel .lan-close,.lan-panel>.tools button')?.click();
      return;
    }
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      io.external ||
      document.querySelector('dialog[open],[aria-modal="true"]') ||
      e.target.closest?.('input,select,textarea,[contenteditable=true]')
    )
      return;
    unlock();
    if (io.dialog) {
      if (e.code === 'Escape' && !e.repeat) io.talk('');
      return;
    }
    if (
      !/^(Key[WASDE]|ShiftLeft|ShiftRight|Arrow(Up|Down|Left|Right))$/.test(e.code) &&
      !hotkeys[e.code] &&
      !actions[e.code]
    )
      return;
    e.preventDefault();
    if (e.repeat) return;
    if (hotkeys[e.code]) io.open(hotkeys[e.code]);
    else if (e.code === 'KeyE') io.interact?.();
    else {
      io.keys.add(e.code);
      if (actions[e.code] && io.fight) io.action = actions[e.code];
    }
  };
  const up = (e) => io.keys.delete(e.code);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('click', unlock);
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', clear);
  import('./engine')
    .then(({ default: start }) => {
      if (!disposed) stop = start(el, io);
    })
    .catch(() => {
      if (!disposed) io.talk('failed');
    });
  return () => {
    disposed = true;
    stop?.();
    clearInterval(music);
    ctx?.close();
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
    window.removeEventListener('click', unlock);
    window.removeEventListener('blur', clear);
    document.removeEventListener('visibilitychange', clear);
  };
}
function presence(io) {
  const controller = new AbortController();
  let timer;
  async function tick() {
    if (!document.hidden && io.position) {
      const position = io.position;
      try {
        const res = await apiFetch(API_BASE_URL + '/vitalia/nearby', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...position, wave: Date.now() < io.wave }),
        });
        if (!res.ok) throw Error();
        const peers = await res.json();
        if (!controller.signal.aborted && io.position.room === position.room) io.peers = peers;
      } catch {
        io.peers = [];
      }
    }
    if (!controller.signal.aborted) timer = setTimeout(tick, 1100);
  }
  tick();
  return () => {
    controller.abort();
    clearTimeout(timer);
    io.peers = [];
  };
}
export default function World({ game, run, busy, error, go, userId, avatarVersion, paused, preview }) {
  const { t } = useLanguage(),
    items = useEquippedAvatar(userId, avatarVersion);
  const mount = useRef(null),
    hero = useRef(null);
  const [io] = useState(() => ({ keys: new Set(), peers: [], sound: () => {} }));
  const [room, setRoom] = useState('home'),
    [near, setNear] = useState(''),
    [dialog, talk] = useState(''),
    [online, share] = useState(false);
  const [fieldRegion, setRegion] = useState(0);
  const [music, setMusic] = useState(() => localStorage.villageSound === '1');
  const labels = names(t),
    chapters = chronicle(t);
  const p = game?.player,
    stage = p?.stage || 0,
    region = Math.min(4, Math.floor(stage / 10)),
    chapter = chapters[region];
  const act = (a, v = '') => {
    if (!busy) run(a, String(v), game?.revision);
  };
  function open(name) {
    if (['map', 'journal', 'menu'].includes(name)) talk(name);
    else {
      talk('');
      go(name);
    }
  }
  const bindings = {
    game,
    t,
    names: labels,
    chapters,
    external: paused,
    dialog,
    paused: paused || !!dialog || !game,
    talk,
    setNear,
    setRoom,
    setRegion,
    act,
    open,
    equipped: !!items?.skin,
    busy,
    error,
  };
  useLayoutEffect(() => {
    Object.assign(io, bindings, { hero: hero.current });
    if (io.paused) {
      io.keys.clear();
      io.axis = null;
      io.action = 0;
    }
  });
  const loaded = !!game;
  useEffect(() => {
    if (loaded) return connect(io, mount.current);
  }, [io, loaded]);
  useEffect(() => {
    if (online && userId) return presence(io);
  }, [online, userId, io]);
  if (!game)
    return (
      <section className="lan">
        {error ? (
          <>
            <p>{t('Không đồng bộ được hành trình.', 'Unable to sync journey.')}</p>
            <button onClick={() => run()}>{t('Thử lại', 'Retry')}</button>
            <button onClick={() => go('care')}>{labels.care}</button>
          </>
        ) : (
          t('Đang thắp đèn…', 'Lighting up…')
        )}
      </section>
    );
  const l = p.lantern ?? 0;
  const objective = [
    t('Gặp Auren ở quảng trường', 'Meet Auren in the square'),
    t('Nhận kiếm từ Milo ở chợ', 'Get a sword from Milo at the market'),
    t('Qua cổng phía bắc, thắng trận đầu', 'Win a battle beyond the north gate'),
    t('Nhặt tinh thể sau cổng phía bắc', 'Collect the crystal past the north gate'),
    t('Mang tinh thể về cho Auren', 'Return the crystal to Auren'),
    stage === 50
      ? t('Đọc đoạn kết tại thư viện', 'Read the ending at the library')
      : chapter[0] + ' · ' + ((stage % 10) + 1) + '/10',
  ][l];
  const conversations = {
    Auren: t(
      'Chiếc đèn mẹ cháu để lại đã đánh thức cả làng. Tối nay ta sẽ giữ đèn cùng cháu.',
      'Your mother’s lantern woke the village. Tonight I’ll take the watch with you.',
    ),
    Hana: t(
      'Mèo con đã về rồi. Nó ngủ ngay cạnh bếp, chỗ ấm nhất nhà!',
      'The kitten is back, curled up by the stove!',
    ),
    Lyra: t(
      'Bạc hà đã bén rễ ngoài cửa sổ. Cảm ơn cháu đã mang nó về.',
      'The mint has taken root by my window. Thank you.',
    ),
    Milo: t(
      'Ta khâu túi tiền vào áo rồi. Không để rơi lần nữa đâu!',
      'I’ve sewn the purse to my coat. Never losing it again!',
    ),
    Bram: t(
      'Cháu thấy những chấm sáng trên lưỡi kiếm chứ? Là quặng cháu tìm đấy.',
      'See those flecks on the blade? That’s your star ore.',
    ),
    Kael: t('Nhờ bản đồ của cháu, đội tuần tra đã tìm được đường về.', 'Your chart led the patrol home.'),
  };
  const button = (text, fn, locked = false) => (
    <button key={text} disabled={locked} onClick={fn}>
      {text}
    </button>
  );
  const link = (id, label) => button(label || labels[id], () => open(id));
  const cmd = (label, a, v, locked = false) => button(label, () => act(a, v), busy || locked);
  const place = room === 'field' ? chapters[fieldRegion][0] : labels[room];
  const who = dialog === 'Auren' || jobs[dialog];
  const find = jobs[dialog.slice(4)];
  const errands = p.errands || {};
  const needsChoice = stage % 10 === 4 && p.choices.length === region;
  function mission(npc) {
    const [place, vi, en] = jobs[npc],
      n = errands[npc] || 0;
    return (
      <div key={npc}>
        <b>
          {npc} · {t(vi, en)}
        </b>{' '}
        {n === 1 ? '→ ' + labels[place] : n === 2 ? '→ ' + npc : n === 3 ? '♥' : null}
        {dialog === npc &&
          n !== 1 &&
          n !== 3 &&
          cmd(
            n === 0 ? t('Nhận việc', 'Accept errand') : t('Trả nhiệm vụ · +15 EXP', 'Turn in · +15 XP'),
            'errand',
            npc + (n === 0 ? ':accept' : ':return'),
          )}
      </div>
    );
  }
  const words = {
    Auren: [
      t(
        'Đèn của mẹ cháu còn ấm. Hãy tìm Milo ở chợ, rồi qua cổng bắc lấy lại tinh thể cho làng.',
        'Your mother’s lamp is warm. See Milo, then recover the crystal beyond the north gate.',
      ),
      objective,
      objective,
      objective,
      t(
        'Ta nghe thấy tiếng nước dưới rễ cây. Cháu mang ánh sáng về rồi!',
        'I hear water beneath the roots. You brought the light home!',
      ),
      t('Mỗi ngọn đèn sáng lên là một con đường về nhà.', 'Each light is a way home.'),
    ][l],
    Milo:
      l === 1
        ? t(
            'Mẹ cháu để thanh kiếm này lại. Giữ chắc nhé, Lan.',
            'Your mother left this blade. Hold it tight, Lan.',
          )
        : t(
            'Rơi mất túi tiền ở Hội quán rồi. May mà ta vẫn còn cả kho đồ!',
            'Lost my purse at the guild. At least my shelves are full!',
          ),
    Hana: t(
      'Con mèo nhỏ cứ chạy theo mùi bánh về nhà cháu.',
      'My kitten followed the scent of bread to your house.',
    ),
    Lyra: t(
      'Hôm nay cháu thấy thế nào? Ta đang tìm ít bạc hà bên bếp.',
      'How are you today? I need a little mint from the kitchen.',
    ),
    Bram: t(
      'Kiếm tốt cần quặng sao. Tìm bên trái cổng trong rừng nhé.',
      'A fine blade needs star ore. Look on the left beyond the gate.',
    ),
    Kael: t(
      'Cần một tấm bản đồ cũ trong thư viện để mở lại đường tuần tra.',
      'An old chart in the library could reopen our patrol route.',
    ),
  };
  function content() {
    if (dialog === 'map')
      return (
        <>
          <p>
            {t(
              'Phía bắc là cổng hành trình. Đi vòng qua hai bên thư viện để về nhà.',
              'Head north for the gate. Walk around the library to get home.',
            )}
          </p>
          <div className="lan-grid">
            {['guild', 'field', 'care', 'forge', 'village', 'shop', 'library', 'home', 'food'].map((id) => (
              <span key={id}>
                {labels[id]} {staff[id]} {id === room ? '◆' : ''}
              </span>
            ))}
          </div>
          {chapters.map(([name], i) => (
            <p key={name}>
              {stage >= i * 10 && game.level >= 1 + i * 5 ? '◆' : '◇'} {name} · Lv {i * 5 + 1}
            </p>
          ))}
        </>
      );
    if (dialog === 'journal' || dialog === 'board')
      return (
        <>
          <p>{objective}</p>
          {Object.keys(jobs)
            .filter((n) => errands[n])
            .map(mission)}
          <p>
            {t('Hôm nay', 'Today')} · {p.quests.length}/6 · {p.chest ? '✓' : t('Rương ở mốc 4', 'Chest at 4')}
          </p>
          {!p.quests.includes('check') && cmd(t('Điểm danh', 'Check in'), 'quest', 'check')}
          {game.rest &&
            !p.quests.includes('plan') &&
            cmd(t('Xác nhận ngày nghỉ', 'Confirm rest day'), 'quest', 'plan')}
          {!p.chest && p.quests.length >= 4 && cmd(t('Mở rương ngày', 'Open daily chest'), 'chest', '')}
          {link('quests', t('Nhiệm vụ ngày', 'Daily quests'))}
          {link('adventure', t('Nhật ký cốt truyện', 'Story journal'))}
          {link('tasks', t('Vận động & Pomodoro', 'Workout & Pomodoro'))}
        </>
      );
    if (dialog === 'menu')
      return (
        <>
          <p>
            {t(
              'WASD di chuyển · Shift chạy · E tương tác · Space đánh · Q né · 1 đánh · 2 đỡ · 3 tuyệt kỹ · 4 hồi máu.',
              'WASD move · Shift run · E interact · Space attack · Q dodge · 1 attack · 2 block · 3 skill · 4 heal.',
            )}
          </p>
          {link('keeper', t('Nhân vật & trang bị', 'Character & gear'))}
          {link('pets', labels.cat)}
          {link('care')}
          {link('trials', t('Thử thách', 'Trials'))}
          {link('privacy', t('Cài đặt', 'Settings'))}
          {userId &&
            button(
              online
                ? t('Dừng chia sẻ vị trí game', 'Stop sharing game location')
                : t('Chia sẻ vị trí game với đội', 'Show game position to team'),
              () => share(!online),
            )}
          {preview &&
            button(music ? '♫ Off' : '♫ On', () => {
              localStorage.villageSound = music ? '0' : '1';
              setMusic(!music);
            })}
          {p.battle && cmd(t('Rút lui', 'Retreat'), 'retreat', '')}
        </>
      );
    if (dialog === 'routes')
      return (
        <>
          {chapters.map(([name], i) =>
            button(
              name + ' · Lv ' + (1 + i * 5),
              () => {
                io.visit(i);
                talk('');
              },
              i === fieldRegion || stage < i * 10 || game.level < i * 5 + 1 || !!p.battle,
            ),
          )}
        </>
      );
    if (dialog === 'memory')
      return (
        <>
          <p>{chapters[fieldRegion][2]}</p>
          {p.memories?.includes(fieldRegion)
            ? '✓'
            : cmd(
                t('Ghi ký ức · +2 gỗ', 'Keep memory · +2 wood'),
                'memory',
                fieldRegion,
                game.level < fieldRegion * 5 + 1,
              )}
        </>
      );
    if (dialog === 'guardian' && fieldRegion !== region && !p.battle)
      return (
        <>
          <p>{chapters[fieldRegion][7]}</p>
          {button(
            t('Tiếp tục hành trình', 'Continue journey'),
            () => {
              io.visit(region);
              talk('');
            },
            game.level < region * 5 + 1,
          )}
        </>
      );
    if (dialog === 'guardian' || dialog === 'retry') {
      const locked = game.level < 1 + region * 5 || !p.energy;
      return (
        <>
          <p>
            {p.battle
              ? chapters[p.battle.region][1]
              : stage === 50
                ? chapters[4][7]
                : needsChoice
                  ? chapter[4]
                  : stage % 10 >= 5
                    ? chapter[3]
                    : chapter[2]}
          </p>
          {p.battle ? (
            button(
              t('Vào trận', 'Enter battle'),
              () => {
                io.region = null;
                io.fight = true;
                io.replay = true;
                talk('');
              },
              busy,
            )
          ) : needsChoice ? (
            <>
              {cmd(t('Giơ đèn', 'Raise the lamp'), 'choice', 'light')}
              {cmd(t('Lắng nghe', 'Listen'), 'choice', 'listen')}
            </>
          ) : (
            stage < 50 && (
              <>
                {locked && <p>Lv {region * 5 + 1} · ⚡ 1</p>}
                {button(
                  stage % 10 === 3 ? t('Mở rương', 'Open chest') : t('Chiến đấu · ⚡ 1', 'Fight · ⚡ 1'),
                  () => {
                    io.fight = stage % 10 !== 3;
                    io.region = null;
                    act('fight', 'story');
                    talk(stage % 10 === 3 ? 'treasure' : '');
                  },
                  busy || locked,
                )}
              </>
            )
          )}
          {link('adventure', t('Chơi theo lượt & nhật ký', 'Turn-based mode & journal'))}
        </>
      );
    }
    if (dialog === 'treasure')
      return (
        <>
          <p>{chapter[4]}</p>
          {needsChoice && (
            <>
              {cmd(t('Giơ đèn', 'Raise the lamp'), 'choice', 'light')}
              {cmd(t('Lắng nghe', 'Listen'), 'choice', 'listen')}
            </>
          )}
          {p.choices[region] && <p>{chapter[p.choices[region] === 'listen' ? 6 : 5]}</p>}
        </>
      );
    if (dialog === 'win')
      return (
        <>
          <p>
            {t('Chiến thắng', 'Victory')} · +{game.delta} ◉ · +1 {t('gỗ', 'wood')}
          </p>
          <p>{stage > 0 && stage % 10 === 0 ? chapters[stage / 10 - 1][7] : objective}</p>
          {stage === 50 && link('adventure', t('Đoạn kết', 'Ending'))}
        </>
      );
    if (dialog === 'loss')
      return (
        <p>
          {t(
            'Đã trở về làng và hoàn năng lượng. Né vòng đỏ bằng Q.',
            'Back in the village. Energy refunded. Dodge the red circle with Q.',
          )}
        </p>
      );
    if (dialog === 'crystal')
      return l === 3 ? cmd(t('Nhặt tinh thể', 'Collect crystal'), 'lantern', 'crystal') : <p>{objective}</p>;
    if (find)
      return errands[dialog.slice(4)] === 1 ? (
        cmd(t('Nhặt ', 'Take ') + t(find[1], find[2]), 'errand', dialog.slice(4) + ':find')
      ) : (
        <p>✓ {dialog.slice(4)}</p>
      );
    if (dialog === 'bed')
      return (
        <>
          <p>
            {game.rest
              ? t('Hôm nay là ngày nghỉ.', 'Today is a rest day.')
              : t('Hãy nghỉ khi cần.', 'Rest when needed.')}
          </p>
          {game.rest &&
            cmd(t('Xác nhận ngày nghỉ', 'Confirm rest day'), 'quest', 'plan', p.quests.includes('plan'))}
          {[0, 1, 2].map((i) =>
            cmd(['🍂', '🌿', '🏮'][i] + ' ' + t('Trang trí', 'Decor'), 'decorate', i, p.decor === i),
          )}
        </>
      );
    if (dialog === 'cat') return link('pets', labels.cat);
    if (dialog === 'closet')
      return (
        <>
          {link('keeper', labels.closet)}
          {link('shop')}
        </>
      );
    if (dialog === 'books') return link('adventure', labels.books);
    if (dialog === 'failed')
      return <>
        <p>{t('Không tải được ảnh bản đồ. Kiểm tra kết nối rồi thử lại.', 'The map image could not load. Check the connection and retry.')}</p>
        {button(t('Tải lại ảnh', 'Reload images'), () => window.location.reload())}
      </>;
    if (who)
      return (
        <>
          <p>{p.friends?.[dialog] ? conversations[dialog] + ' ♥' : words[dialog]}</p>
          {dialog === 'Auren' && (
            <>
              {l === 0 && cmd(t('Nhận nhiệm vụ', 'Accept quest'), 'lantern', 'accept')}
              {l === 4 &&
                cmd(
                  t('Thắp đèn · +40 EXP · 25 xu', 'Light the lamps · +40 XP · 25 coins'),
                  'lantern',
                  'return',
                )}
              {link('journal', labels.board)}
              {link('adventure', labels.books)}
            </>
          )}
          {dialog === 'Milo' && (
            <>
              {l === 1 && cmd(t('Nhận kiếm · +4 công', 'Take sword · +4 ATK'), 'lantern', 'sword')}
              {link('shop')}
              {link('keeper', labels.closet)}
              {[1, 2, 3, 4]
                .filter((i) => !p.loot.includes(i))
                .map((i) => {
                  const cost = i * (80 - 5 * game.guild.village.market);
                  return cmd(
                    t('Mua bảo vật ', 'Buy relic ') + i + ' · ' + cost + ' ◉',
                    'buy',
                    i,
                    game.coins < cost,
                  );
                })}
              {p.loot
                .filter((i) => i > 0)
                .map((i) =>
                  cmd(
                    t('Bán bảo vật ', 'Sell relic ') + i + ' · +' + 15 * i + ' ◉',
                    'sell',
                    i,
                    p.gear === i || p.skin === i || !!p.battle,
                  ),
                )}
            </>
          )}
          {dialog === 'Bram' && (
            <>
              <p>
                {p.wood} {t('gỗ', 'wood')}
              </p>
              {[1, 2, 3, 4].map((i) => {
                const owned = p.loot.includes(i);
                return cmd(
                  (owned ? t('Phân rã', 'Salvage') : t('Rèn', 'Forge')) +
                    ' ' +
                    i +
                    ' · ' +
                    (owned ? '+' + 2 * i : '−' + 4 * i),
                  'forge',
                  i,
                  !!p.battle || (owned ? p.gear === i || p.skin === i : p.wood < 4 * i),
                );
              })}
              {link('keeper', t('Nâng cấp', 'Upgrade'))}
            </>
          )}
          {dialog === 'Kael' && (
            <>
              {!p.quests.includes('guild') &&
                cmd(
                  t('Tiếp sức cho hội', 'Support the guild'),
                  'raid',
                  '',
                  game.guild.maximum > 0 && game.guild.hp === 0,
                )}
              {link('guild')}
              {link('team', t('Đội', 'Team'))}
              {link('trials', t('Thử thách', 'Trials'))}
            </>
          )}
          {dialog === 'Lyra' && (
            <>
              {link('care')}
              {link('schedule', t('Lịch tập', 'Schedule'))}
              {link('tasks', t('Vận động', 'Workout'))}
            </>
          )}
          {dialog === 'Hana' && (
            <>
              {cmd(
                t('Nấu súp · −1 gỗ +1 ⚡', 'Cook soup · −1 wood +1 ⚡'),
                'cook',
                '',
                p.wood < 1 || p.energy >= 5 || p.soup,
              )}
              {link('food', t('Thực đơn', 'Meal plan'))}
              {cmd(t('Đã dùng bữa', 'Had a meal'), 'quest', 'meal', p.quests.includes('meal'))}
            </>
          )}
          {jobs[dialog] && mission(dialog)}
        </>
      );
  }
  const stick = (e) => {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    io.axis = [dx, dy].map((v) => (Math.abs(v) > 10 ? Math.sign(v) : 0));
    e.currentTarget.style.setProperty('--x', Math.min(24, Math.max(-24, dx)) + 'px');
    e.currentTarget.style.setProperty('--y', Math.min(24, Math.max(-24, dy)) + 'px');
  };
  const reset = (e) => {
    io.axis = null;
    e.currentTarget.style.cssText = '';
  };
  const head =
    labels[dialog] ||
    {
      journal: labels.books,
      map: t('Bản đồ', 'Map'),
      menu: 'Vitalia',
      win: place,
      loss: place,
      treasure: place,
      retry: place,
    }[dialog] ||
    (find ? t(find[1], find[2]) : dialog);
  return (
    <section className="lan" data-room={room}>
      <div className="lan-hud">
        <strong>◆ {place}</strong>
        <span>{objective}</span>
        <b>
          ⚡ {p.energy} · ◉ {game.coins}
        </b>
      </div>
      <div className="lan-stage">
        <div ref={mount} />
        <div className="lan-hero" ref={hero}>
          {items?.skin && <Hero items={items} />}
        </div>
      </div>
      <div className="lan-dock">
        <div
          className="lan-stick"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            stick(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) stick(e);
          }}
          onLostPointerCapture={reset}
          onPointerCancel={reset}
        >
          <i />
        </div>
        <div className="lan-keys">
          {p.battle && room === 'field' ? (
            [
              ['Space', '⚔'],
              ['KeyQ', 'Q'],
              ['Digit2', '🛡'],
              ['Digit3', '✦'],
              ['Digit4', '♥'],
            ].map(([code, label]) => (
              <button
                key={code}
                className="lan-combat"
                aria-label={code}
                onClick={() => {
                  io.action = actions[code];
                }}
              >
                {label}
              </button>
            ))
          ) : (
            <span>WASD · Shift</span>
          )}
          {(!p.battle || room !== 'field' || near) && (
            <button className="lan-action" disabled={!near} onClick={() => io.interact?.()}>
              <kbd>E</kbd>
              <span>
                {labels[near] ||
                  (near.startsWith('find') ? t('Nhặt', 'Take') : near) ||
                  t('Tương tác', 'Interact')}
              </span>
            </button>
          )}
        </div>
        <div className="lan-short">
          {[
            ['keeper', Backpack, 'B', t('Túi đồ', 'Bag')],
            ['journal', ScrollText, 'J', t('Nhiệm vụ', 'Quests')],
            ['map', Map, 'M', t('Bản đồ', 'Map')],
            ['menu', Settings, 'Esc', t('Menu', 'Menu')],
          ].map(([name, Icon, k, label]) => (
            <button key={k} className="lan-menu-btn" aria-label={label} title={label + ' · ' + k} onClick={() => open(name)}>
              <Icon size={18} />
              <span>{label}</span>
              <kbd>{k}</kbd>
            </button>
          ))}
          {online &&
            button('✋', () => {
              io.wave = Date.now() + 3000;
            })}
          {preview && (
            <button
              aria-label="Sound"
              onClick={() => {
                localStorage.villageSound = music ? '0' : '1';
                setMusic(!music);
              }}
            >
              {music ? <Volume2 /> : <VolumeX />}
            </button>
          )}
        </div>
      </div>
      {dialog && (
        <div className="lan-shade">
          <div role="dialog" aria-label={head} className="lan-dialog">
            <button className="lan-x" onClick={() => talk('')}>
              ×
            </button>
            <h3>{head}</h3>
            {content()}
          </div>
        </div>
      )}
      {!!error && (
        <div role="alert" className="lan-error">
          {t('Chưa đồng bộ được', 'Sync failed')} ({error}).{' '}
          {button(t('Thử lại', 'Retry'), () => run(), busy)}
        </div>
      )}
    </section>
  );
}
