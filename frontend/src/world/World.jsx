import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { Hero } from '../components/Sprites';
import { useLanguage } from '../useLanguage';
import { useEquippedAvatar } from '../useEquippedAvatar';
import { chronicle, motherNotes, npcBonds, familyDialog, epilogueData, petStories } from '../vitaliaStory';
import { names, jobs, staff } from './places';
import { activeJobs, guide } from './guide';
import { WellnessBook, RewardNotice } from './Wellness';
import { PixelIcon, Portrait } from './PixelIcons';
import { audio } from './audio';
import FruitMarket from './FruitMarket';
import './world.css';

const hotkeys = { KeyH: 'Lyra', KeyF: 'Hana', KeyB: 'keeper', KeyC: 'keeper', KeyM: 'map', KeyJ: 'journal', Escape: 'menu' };
const actions = { Space: 1, KeyQ: 2, Digit1: 1, Digit2: 3, Digit3: 4, Digit4: 5 };

function TypeText({ text, npc }) {
  const full = text || '';
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [shown, setShown] = useState(reduced ? full.length : 0);
  const timerRef = useRef(null);
  const lastVoiceRef = useRef(0);
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (reduced) {
      setShown(full.length);
      return;
    }
    setShown(0);
    lastVoiceRef.current = 0;
    let i = 0;
    timerRef.current = setInterval(() => {
      i = Math.min(full.length, i + 2);
      setShown(i);
      const ch = full.slice(Math.max(0, i - 2), i);
      const now = Date.now();
      if (npc && /\S/.test(ch) && now - lastVoiceRef.current >= 88) {
        lastVoiceRef.current = now;
        audio.playSfx('voice', { npc });
      }
      if (i >= full.length && timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 18);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [full, npc, reduced]);
  const done = shown >= full.length;
  const skip = () => {
    if (done) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setShown(full.length);
  };
  return (
    <p
      className={done ? 'lan-type done' : 'lan-type'}
      aria-label={full}
      tabIndex={done ? undefined : 0}
      onClick={skip}
      onKeyDown={(e) => {
        if (!done && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          skip();
        }
      }}
      title={done ? undefined : '...'}
    >
      {full.slice(0, shown)}
      {!done && <i className="lan-caret" aria-hidden="true" />}
    </p>
  );
}

function connect(io, el) {
  let disposed = false,
    stop;
  const unlock = () => audio.unlock();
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
      if (!e.repeat && ['journal', 'board'].includes(io.dialog)) {
        if (e.code === 'KeyJ') io.talk('');
        if (e.code === 'KeyE' && io.arrived) {
          io.talk('');
          io.interact?.();
        }
      }
      if (!e.repeat && (e.code === 'Escape' || (['KeyH', 'KeyF', 'KeyM'].includes(e.code) && hotkeys[e.code] === io.dialog))) io.talk('');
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
export default function World({ playerName, game, run, busy, error, go, userId, avatarVersion, paused, preview, focus }) {
  const { t } = useLanguage(),
    items = useEquippedAvatar(userId, avatarVersion);
  const mount = useRef(null),
    hero = useRef(null),
    dialogRef = useRef(null);
  const io = useRef({ keys: new Set(), peers: [] });
  const [room, setRoom] = useState('home'),
    [near, setNear] = useState(''),
    [dialog, talk] = useState(''),
    [bondView, setBondView] = useState(''),
    [online, share] = useState(false);
  const [combat, setCombat] = useState(null);
  const [ready, setReady] = useState(false);
  const [fieldRegion, setRegion] = useState(0);
  const [audioState, setAudioState] = useState(() => audio.getState());
  useEffect(() => audio.subscribe(setAudioState), []);
  useEffect(() => {
    setBondView('');
    if (dialog) dialogRef.current?.querySelector('.lan-x')?.focus();
  }, [dialog]);
  const name = playerName || t('Bạn', 'You');
  const labels = names(t, playerName),
    chapters = chronicle(t, playerName),
    notes = motherNotes(t, playerName),
    bondLore = npcBonds(t, playerName),
    pLore = petStories(t, playerName);
  const p = game?.player,
    stage = p?.stage || 0,
    maxChapter = p?.act2 || stage > 50 ? 7 : 4,
    region = Math.min(maxChapter, Math.floor(stage / 10)),
    chapter = chapters[region];
  const fam = familyDialog(t, playerName, stage, p?.choices || [], p?.prestige || 0, !!p?.act2, room);
  const [tracked, track] = useState('health');
  const [compact, collapse] = useState(false);
  const practice = dialog === 'spar';
  const task = p && guide(game, room, tracked, t, chapter[0], playerName);
  const act = (a, v = '') => {
    if (busy) return;
    if (a === 'errand' && v.endsWith(':accept')) track(v.split(':')[0]);
    if (!game?.unavailable?.includes(a)) {
      if (a === 'choice') audio.playSfx(v === 'light' ? 'choiceLight' : 'choiceListen');
      else if (a === 'chest') audio.playSfx('chest');
      else if (a === 'memory') audio.playSfx('pageTurn');
      else if (a === 'cook' || a === 'craft') audio.playSfx('cook');
      else if (a === 'act2' || a === 'bond') audio.playSfx('unlock');
      else if (a === 'errand' && v.endsWith(':return')) audio.playSfx('questDone');
      else if (a === 'errand' && v.endsWith(':find')) audio.playSfx('pickup');
      else if (a === 'lantern' && (v === 'crystal' || v === 'sword')) audio.playSfx('pickup');
      else if (a === 'lantern' && v === 'return') audio.playSfx('questDone');
    }
    run(a, String(v), game?.revision);
  };
  function open(name) {
    if (['map', 'journal', 'menu', 'Lyra', 'Hana'].includes(name)) talk(name);
    else {
      talk('');
      go(name);
    }
  }
  const bindings = {
    focusing: !!focus?.end && !focus.snooze,
    target: task?.target,
    arrived: !!task?.target && near === task.target,
    game,
    t,
    names: labels,
    chapters,
    external: paused,
    dialog,
    paused: paused || !!dialog || !game,
    talk,
    setCombat,
    setReady,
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
    Object.assign(io.current, bindings, { hero: hero.current });
    if (io.current.paused) {
      io.current.keys.clear();
      io.current.axis = null;
      io.current.action = 0;
    }
  });
  const loaded = !!game;
  useEffect(() => {
    if (!loaded) return;
    const stop = connect(io.current, mount.current);
    const timeout = setTimeout(() => {
      if (!io.current.ready) io.current.talk('failed');
    }, 30000);
    return () => {
      clearTimeout(timeout);
      stop();
    };
  }, [io, loaded]);
  useEffect(() => {
    if (online && userId) return presence(io.current);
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
  const objective = task.text;
  const arrived = bindings.arrived;
  const options = ['story', ...activeJobs(p)];
  if (p.activeDays >= 14) options.push('garden');
  if (['check','plan','meal','focus','break'].some(key => !p.quests.includes(key))) options.unshift('health');
  const count = ['plan','break','meal','check','focus'].filter(key => p.quests.includes(key)).length;
  const route = target => button(t('Dẫn đường · ', 'Guide me · ') + labels[target], () => {
    track(target);
    collapse(false);
    talk('');
  });
  const book = () => talk('wellness');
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
  const button = (text, fn, locked = false, dataSfx = undefined) => (
    <button key={text} disabled={locked} data-sfx={dataSfx} onClick={fn}>
      {text}
    </button>
  );
  const link = (id, label) => button(label || labels[id], () => open(id));
  const customSfxActions = ['choice', 'chest', 'memory', 'cook', 'craft', 'act2', 'bond', 'errand', 'lantern'];
  const cmd = (label, a, v, locked = false) => {
    if (game.unavailable?.includes(a)) {
      return button(label + t(' · Chờ đồng bộ', ' · Awaiting sync'), () => run(), true);
    }
    return button(label, () => act(a, v), busy || locked, customSfxActions.includes(a) ? 'cmd' : undefined);
  };
  const fighting = !!combat && !!p.battle && room === 'field';
  const moves = [
    ['Space', 'Space / 1', t('Đánh', 'Attack')],
    ['KeyQ', 'Q', t('Né', 'Dodge')],
    ['Digit2', '2', t('Đỡ', 'Guard')],
    ['Digit3', '3', t('Tuyệt kỹ', 'Skill')],
    ['Digit4', '4', t('Hồi máu', 'Heal')],
  ];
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
        'Đèn của mẹ cháu còn ấm. Hãy tìm Milo ở tiệm, rồi qua cổng bắc lấy lại tinh thể cho làng.',
        'Your mother’s lamp is warm. See Milo at his shop, then recover the crystal beyond the north gate.',
      ),
      t(
        'Thanh kiếm mẹ cháu để lại đang ở tiệm Milo. Cầm lấy rồi hãy tiến qua cổng phía bắc.',
        'The blade your mother left waits at Milo’s shop. Take it before heading past the north gate.',
      ),
      t(
        'Đi qua cổng phía bắc cẩn thận nhé. Tinh thể nằm sau lưng linh thú giữ rừng.',
        'Tread carefully beyond the north gate. The crystal waits behind the guardian.',
      ),
      t(
        'Ánh tinh thể ngay trước mắt rồi. Nhặt lấy và mang về cho ta nhé.',
        'The crystal’s glow is within reach. Bring it back to me.',
      ),
      t(
        'Ta nghe thấy tiếng nước dưới rễ cây. Cháu mang ánh sáng về rồi!',
        'I hear water beneath the roots. You brought the light home!',
      ),
      t('Mỗi ngọn đèn sáng lên là một con đường về nhà.', 'Each light is a way home.'),
    ][l],
    Milo:
      l === 1
        ? t(
            `Mẹ cháu để thanh kiếm này lại. Giữ chắc nhé, ${name}.`,
            `Your mother left this blade. Hold it tight, ${name}.`,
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
    if (dialog === 'produce' || dialog === 'kitchen')
      return <FruitMarket {...{p, cmd, route, t}} kitchen={dialog === 'kitchen'} />;
    if (dialog === 'wellness') return <WellnessBook {...{game, open, talk, track}} />;
    if (dialog === 'tree' || dialog === 'gardenBook') return <>
      {dialog === 'gardenBook' && <p>{p.activeDays >= 30
        ? t('Ba mươi ngày chăm sóc bản thân, ba mươi ánh đèn. Đêm nay cả làng sẽ thắp đèn cùng con.', 'Thirty days of care, thirty lights. Tonight the village joins you.')
        : t('Con còn nhớ hạt mầm bên giếng? Mỗi ngày con trở về, nó lại bén rễ sâu hơn. Đó là cách khu vườn này ra đời.', 'Remember the seed by the well? Each time you returned, it took deeper root. That is how this garden grew.')}</p>}
      <p>{t('Mỗi ngày tập trung, cây nở thêm một bông hoa. Hãy nghỉ khi bạn muốn.',
        'Each focus day grows a bloom. Take a break whenever you want.')}</p>
      <p>✿ {p.blooms || 0} · {t('Ngày khỏe', 'Wellness days')} {p.activeDays || 0}</p>
      {link(focus?.rest || task.health !== 'break' ? 'focus' : 'tasks', focus?.rest || task.health === 'break' ? t('Đến giờ nghỉ', 'Take a break') : t('Tập trung 25 phút', 'Focus for 25 minutes'))}
      {button(t('Sổ sức khỏe', 'Wellness journal'), book)}
    </>;
    if (dialog === 'practice') return <p>{t('Đã kết thúc đấu tập. Không mất năng lượng, không nhận thưởng.', 'Practice complete. No energy spent or rewards earned.')}</p>;
    if (dialog === 'checkin') return <>
      <p>{t('Hôm nay bạn thấy thế nào? Câu trả lời chỉ dùng để gợi ý bước tiếp theo, không lưu vào hồ sơ.',
        'How do you feel? Your answer guides the next step and is not saved to your profile.')}</p>
      {[[t('Sẵn sàng vận động', 'Ready to move'), 'Kael'],[t('Mình muốn nghỉ', 'I need rest'), 'restNote'],[t('Mình muốn hỏi Lyra','Talk with Lyra'),'assistant']].map(([label,next]) =>
        button(label, () => {
          if (!p.quests.includes('check')) act('quest','check');
          if (next === 'assistant') open(next);
          else if (next === 'Kael') { track('health'); talk(''); }
          else { track('story'); talk(next); }
        }, busy))}
    </>;
    if (dialog === 'restNote') return <>
      <p>{t('Bạn có thể dừng hôm nay. Tiến trình vẫn được giữ nguyên.', 'Take today off if you wish. Your progress stays safe.')}</p>
      {game.rest && !p.quests.includes('plan') && cmd(t('Ghi nhận ngày nghỉ · +50 EXP', 'Log rest day · +50 XP'), 'quest','plan')}
      {button(t('Trở lại làng', 'Back to the village'),()=>talk(''))}
    </>;

    if (dialog === 'map') {
      const mapRooms = ['guild', 'field', 'care', 'forge', 'village', 'shop', 'library', 'home', 'food', 'market'];
      if (p.activeDays >= 14) mapRooms.push('garden');
      return (
        <>
          <p>
            {t(
              'Phía bắc là cổng hành trình. Đi vòng qua hai bên thư viện để về nhà.',
              'Head north for the gate. Walk around the library to get home.',
            )}
          </p>
          <div className="lan-grid">
            {mapRooms.map((id) => (
              <span key={id}>
                {labels[id]} {id === 'market' ? 'Sori' : staff[id]} {id === room ? '◆' : ''}
              </span>
            ))}
          </div>
          <p>{t('Qua cầu phía đông để đến chợ ven sông.', 'Cross the eastern bridge to reach the market.')}</p>
          {route('market')}{route('kitchen')}
          {chapters.slice(0, maxChapter + 1).map(([name], i) => (
            <p key={name}>
              {stage >= i * 10 && game.level >= 1 + i * 5 && (i < 5 || p.act2 || stage > 50) ? '◆' : '◇'} {name} · Lv {i * 5 + 1}
            </p>
          ))}
          {stage >= 50 && !p.act2 && (
            <p>◇ {t('Phần II · Gặp Auren ở thư viện (Lv 26)', 'Act II · Visit Auren at the library (Lv 26)')}</p>
          )}
        </>
      );
    }
    if (dialog === 'journal' || dialog === 'board')
      return (
        <>
          <section className="lan-guide">
            <header>{task.title} <strong>{t('Bước ', 'Step ')}{task.step}/{task.total}</strong></header>
            <div className="lan-progress" aria-hidden="true">
              {Array.from({length: task.total}, (_, i) => <i key={i} data-active={i < task.step} />)}
            </div>
            {task.action && task.action !== task.text && <small>{task.action}</small>}
            <h4>{objective}</h4>
            {fighting ? button(t('Tiếp tục trận đấu', 'Resume battle'), () => talk('')) : task.daily ? button(t('Xem nhiệm vụ ngày', 'View daily quests'), () => talk('daily')) : (
              <>
                <p>{arrived ? t('Đã tới nơi. Nhấn E hoặc chọn nút bên dưới.', 'You’re here. Press E or use the button below.')
                  : t('Đi theo các chấm sáng đến dấu ! rồi nhấn E hoặc chạm nút tương tác.',
                      'Follow the glowing dots to the ! marker. Press E or tap the interaction button.')}</p>
                <button onClick={() => {
                  talk('');
                  if (arrived) io.current.interact?.();
                }}>{arrived ? t('Tương tác', 'Interact') : t('Đi theo chỉ dẫn', 'Follow the trail')}</button>
              </>
            )}
            {options.length > 1 && !p.battle && (
              <button className="lan-switch" onClick={() => track(options[(options.indexOf(task.health ? 'health' : task.garden ? 'garden' : task.npc || 'story') + 1) % options.length])}>
                {t('Đổi nhiệm vụ', 'Switch quest')}
              </button>
            )}
          </section>
        </>
      );
    if (dialog === 'daily')
      return (
        <>
          <p>
            {t('Hôm nay', 'Today')} · {p.quests.length}/6 · {p.chest ? '✓' : t('Rương ở mốc 4', 'Chest at 4')}
          </p>
          {!p.quests.includes('check') && cmd(t('Điểm danh', 'Check in'), 'quest', 'check')}
          {game.rest &&
            !p.quests.includes('plan') &&
            cmd(t('Xác nhận ngày nghỉ', 'Confirm rest day'), 'quest', 'plan')}
          {!p.chest && p.quests.length >= 4 && cmd(t('Mở rương ngày', 'Open daily chest'), 'chest', '')}
          {link('quests', t('Nhiệm vụ ngày', 'Daily quests'))}
          {link('tasks', t('Vận động & Pomodoro', 'Workout & Pomodoro'))}
        </>
      );
    if (dialog === 'menu')
      return (
        <>
          <p>
            {t(
              'WASD di chuyển · Shift chạy · E tương tác · Space đánh · Q né · 1 đánh · 2 đỡ · 3 tuyệt kỹ · 4 hồi máu.',
              'WASD move · Shift run · E interact · Space attack · Q dodge · 1 attack · 2 guard · 3 skill · 4 heal.',
            )}
          </p>
          {button(t('Sổ sức khỏe', 'Wellness journal'), book)}
          {button(t('Nhiệm vụ ngày', 'Daily quests'), () => talk('daily'))}
          {link('adventure', t('Nhật ký cốt truyện', 'Story journal'))}
          {link('keeper', t('Nhân vật & trang bị', 'Character & gear'))}
          {link('pets', labels.cat)}
          {link('Hana', t('Hana · Nhà bếp', 'Hana · Kitchen'))}
          {link('Lyra', t('Lyra · Trạm chăm sóc', 'Lyra · Clinic'))}
          {link('trials', t('Thử thách', 'Trials'))}
          {link('privacy', t('Cài đặt', 'Settings'))}
          {userId &&
            button(
              online
                ? t('Dừng chia sẻ vị trí game', 'Stop sharing game location')
                : t('Chia sẻ vị trí game với đội', 'Show game position to team'),
              () => share(!online),
            )}
          <button data-sfx="toggle" aria-pressed={audioState.masterOn} onClick={() => audio.toggleMaster()}>
            {t('Âm thanh chính: ', 'Master sound: ') + (audioState.masterOn ? t('Bật', 'On') : t('Tắt', 'Off'))}
          </button>
          {button(t('Nhạc nền: ', 'Music: ') + (audioState.bgmOn ? t('Bật', 'On') : t('Tắt', 'Off')), () => audio.setBgm(!audioState.bgmOn))}
          {button(t('Hiệu ứng & môi trường: ', 'SFX & ambient: ') + (audioState.sfxOn ? t('Bật', 'On') : t('Tắt', 'Off')), () => audio.setSfx(!audioState.sfxOn))}
          {button(
            t('Âm lượng: ', 'Volume: ') +
              (audioState.volume < 0.45 ? t('Nhỏ', 'Low') : audioState.volume < 0.85 ? t('Vừa', 'Medium') : t('Lớn', 'High')),
            () => audio.cycleVolume(),
            false,
            'toggle',
          )}
          {p.battle && cmd(t('Rút lui', 'Retreat'), 'retreat', '')}
        </>
      );
    if (dialog === 'routes')
      return (
        <>
          {chapters.slice(0, maxChapter + 1).map(([name], i) =>
            <button key={name} disabled={i === fieldRegion || stage < i * 10 || game.level < i * 5 + 1 || !!p.battle || (i >= 5 && !p.act2 && stage <= 50)} onClick={() => {
              io.current.visit(i);
              talk('');
            }}>
              {(i === fieldRegion ? '◆ ' : i >= 5 ? '★ ' : '') + name + ' · Lv ' + (1 + i * 5)}
            </button>,
          )}
        </>
      );
    if (dialog === 'memory')
      return (
        <>
          <p>{t('Trang ký ức', 'Memory pages')} · {(p.memories || []).length}/{p.act2 || stage > 50 ? 8 : 5}</p>
          <TypeText text={notes[fieldRegion] || chapters[fieldRegion][2]} npc="memory" />
          {p.memories?.includes(fieldRegion)
            ? <p>✓ {t('Đã lưu vào Biên niên sử', 'Saved to Chronicle')}</p>
            : cmd(
                t('Ghi ký ức của mẹ · +2 gỗ · +10 EXP', 'Keep Mother’s note · +2 wood · +10 XP'),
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
          <button disabled={game.level < region * 5 + 1} onClick={() => {
            io.current.visit(region);
            talk('');
          }}>
            {t('Tiếp tục hành trình', 'Continue journey')}
          </button>
        </>
      );
    if (dialog === 'briefing' || dialog === 'spar') {
      return (
        <>
          <p>{t('Quái chỉ tấn công khi bạn bấm sẵn sàng.', 'Enemies wait until you are ready.')}</p>
          <dl className="lan-moves">
            <div><dt><kbd>WASD</kbd></dt><dd>{t('Di chuyển hoặc kéo cần ảo', 'Move or drag the joystick')}</dd></div>
            {moves.map(([code, key, label], i) => (
              <div key={code}>
                <dt><kbd>{key}</kbd></dt>
                <dd>{label} · {[
                  t('Giữ phím hoặc nút để đánh liên tục', 'Hold the key or button to repeat'),
                  t('Lướt theo hướng di chuyển', 'Dash in your movement direction'),
                  t('Giảm sát thương nhận vào', 'Reduce incoming damage'),
                  t('Đánh xa, sát thương cao', 'Powerful ranged strike'),
                  t('Hồi 25% máu tối đa', 'Restore 25% of maximum HP'),
                ][i]}</dd>
              </div>
            ))}
          </dl>
          <p>{t('Thấy vòng đỏ, hãy chạy ra ngoài hoặc né. Tuyệt kỹ và hồi máu dùng chung thời gian hồi. Bấm Esc để tạm dừng.',
            'Leave the red circle or dodge. Skill and heal share a cooldown. Press Esc to pause.')}</p>
          <button disabled={busy} onClick={() => {
            io.current.region = null;
            io.current.replay = true;
            io.current.fight = true;
            if (!p.battle) act('fight', practice ? 'practice' : 'story');
            talk('');
          }}>
            {practice && !p.battle ? t('Đấu tập miễn phí','Free practice') : p.battle ? t('Sẵn sàng', 'Ready') : t('Sẵn sàng · ⚡ 1', 'Ready · ⚡ 1')}
          </button>
        </>
      );
    }
    if (dialog === 'guardian' || dialog === 'retry') {
      const locked = game.level < 1 + region * 5 || !p.energy;
      return (
        <>
          <p>
            {p.battle
              ? chapters[p.battle.region][1]
              : stage >= 80
                ? epilogueData(t, playerName, p).title
                : stage === 50 && !p.act2
                  ? chapters[4][7]
                  : needsChoice
                    ? chapter[4]
                    : stage % 10 >= 5
                      ? chapter[3]
                      : chapter[2]}
          </p>
          {p.battle ? (
            button(t('Xem phím & vào trận', 'Controls & battle'), () => talk('briefing'), busy)
          ) : needsChoice ? (
            <>
              {cmd(t('Giơ đèn', 'Raise the lamp'), 'choice', 'light')}
              {cmd(t('Lắng nghe', 'Listen'), 'choice', 'listen')}
            </>
          ) : stage === 50 && !p.act2 ? (
            <>
              {link('adventure', t('Đọc hồi kết Phần I', 'Read Act I epilogue'))}
              {cmd(t('Mở Phần II · Thánh Địa Tử Đằng (Lv 26)', 'Start Act II · Wisteria Moonrise (Lv 26)'), 'act2', '', game.level < 26)}
            </>
          ) : (
            stage < 80 && (
              <>
                {locked && <p>Lv {region * 5 + 1} · ⚡ 1</p>}
                <button disabled={busy || locked} onClick={() => {
                  if (stage % 10 !== 3) return talk('briefing');
                  io.current.region = null;
                  if (!game.unavailable?.includes('fight')) audio.playSfx('chest');
                  act('fight', 'story');
                  talk('treasure');
                }}>
                  {stage % 10 === 3 ? t('Mở rương', 'Open chest') : t('Chiến đấu · ⚡ 1', 'Fight · ⚡ 1')}
                </button>
              </>
            )
          )}
          {!p.battle && button(t('Đấu tập · 0 năng lượng', 'Practice · 0 energy'), () => talk('spar'))}
          {link('adventure', t('Chơi theo lượt & nhật ký', 'Turn-based mode & journal'))}
        </>
      );
    }
    if (dialog === 'treasure')
      return (
        <>
          {busy && <p role="status">{t('Đang mở rương…', 'Opening chest…')}</p>}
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
    if (dialog === 'win') {
      const petOrder = ['ember', 'moss', 'lumi', 'astra', 'clover'];
      const rescuedPet = stage > 0 && stage <= 50 && stage % 10 === 8
        ? pLore[petOrder[(Math.floor(stage / 10) + 1) % 5]]
        : null;
      const act2Bonus = stage > 50 && stage % 10 === 8;
      return (
        <>
          <p>
            {t('Chiến thắng', 'Victory')} · +{game.delta} ◉ · +1 {t('gỗ', 'wood')}
          </p>
          {rescuedPet && <p className="vt-note">♥ {rescuedPet.name} — {rescuedPet.rescue}</p>}
          {act2Bonus && <p className="vt-note">✦ {t('Đồng hành tiếp sức · +3 gỗ · +10 ◉', 'Companion rallied · +3 wood · +10 ◉')}</p>}
          <p>{stage > 0 && stage % 10 === 0 ? chapters[stage / 10 - 1][7] : objective}</p>
          {(stage === 50 || stage === 80) && link('adventure', t('Đoạn kết', 'Ending'))}
        </>
      );
    }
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
          {[t('Lá thu', 'Autumn'), t('Vườn xanh', 'Garden'), t('Đêm đèn lồng', 'Lantern night')].map((label, i) =>
            cmd(label + (p.decor === i ? ' ✓' : ''), 'decorate', i, p.decor === i),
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
    if (dialog === 'Minh' || dialog === 'Mother' || dialog === 'Visitor' || dialog === 'Sori') {
      const soriBond = p.bonds?.Sori || 0;
      const shownSoriTier = bondView === '2' && soriBond >= 3 ? 2 : soriBond;
      const canBond2 = dialog === 'Sori' && soriBond === 0 && (p.fruitSorted || 0) >= 3 && (stage >= 20 || (p.activeDays || 0) >= 7);
      const canBond3 = dialog === 'Sori' && soriBond === 2 && (stage >= 40 || (p.activeDays || 0) >= 14);
      const text =
        dialog === 'Sori' && shownSoriTier >= 2
          ? bondLore.Sori[shownSoriTier]
          : fam[dialog];
      return (
        <>
          <TypeText text={text} npc={dialog} />
          {dialog === 'Sori' && (
            <>
              <p>
                {t('Trái cây đã phân loại đúng', 'Fresh fruit sorted')}: {p.fruitSorted || 0}
              </p>
              {soriBond >= 3 && button(
                bondView === '2' ? t('Quay lại Hồi 3', 'Back to Act 3') : t('Xem lại Hồi 2', 'Replay Act 2'),
                () => setBondView(bondView === '2' ? '' : '2'),
              )}
              {canBond2 && cmd(t('Tâm sự cùng Sori · Hồi 2 (+20 EXP · +2 gỗ)', 'Hear Sori’s story · Act 2 (+20 XP · +2 wood)'), 'bond', 'Sori:2')}
              {canBond3 && cmd(t('Kết thân sâu sắc · Hồi 3 (+30 EXP · +20 ◉)', 'Deepen bond · Act 3 (+30 XP · +20 ◉)'), 'bond', 'Sori:3')}
              {button(labels.produce, () => talk('produce'))}
              {route('kitchen')}
            </>
          )}
          {dialog === 'Mother' && stage >= 50 && !p.act2 && (
            cmd(t('Bắt đầu Phần II · Thánh Địa Tử Đằng (Lv 26)', 'Begin Act II · Wisteria Moonrise (Lv 26)'), 'act2', '', game.level < 26)
          )}
        </>
      );
    }
    if (who) {
      const relicNames = t(['Đồng', 'Ngọc', 'Lam', 'Tử tinh', 'Hoàng kim'], ['Bronze', 'Jade', 'Azure', 'Amethyst', 'Gold']);
      const bondTier = p.bonds?.[dialog] || 0;
      const shownTier = bondView === '2' && bondTier >= 3 ? 2 : bondTier;
      const isFriend = !!p.friends?.[dialog];
      const canBond2 = isFriend && bondTier === 0 && (stage >= 20 || (p.activeDays || 0) >= 7);
      const canBond3 = bondTier === 2 && (stage >= 40 || (p.activeDays || 0) >= 14);
      const primaryLine =
        dialog === 'Auren' && fam.prestigeNote && l === 5 && bondTier === 0
          ? fam.prestigeNote.Auren
          : shownTier >= 2 && bondLore[dialog]?.[shownTier]
            ? bondLore[dialog][shownTier]
            : isFriend
              ? conversations[dialog] + ' ♥'
              : words[dialog];
      return (
        <>
          <TypeText text={primaryLine} npc={dialog} />
          {bondTier >= 3 && bondLore[dialog]?.[2] && button(
            bondView === '2' ? t('Quay lại Hồi 3', 'Back to Act 3') : t('Xem lại Hồi 2', 'Replay Act 2'),
            () => setBondView(bondView === '2' ? '' : '2'),
          )}
          {dialog === 'Lyra' && !p.quests.includes('check') && button(t('Điểm danh · +10 EXP và bình hồi phục', 'Check in · +10 XP and a tonic'), () => talk('checkin'))}
          {canBond2 && bondLore[dialog] && cmd(t('Tâm sự chuyện xưa · Hồi 2 (+20 EXP · +2 gỗ)', 'Hear past story · Act 2 (+20 XP · +2 wood)'), 'bond', dialog + ':2')}
          {canBond3 && bondLore[dialog] && cmd(t('Lời hứa đồng hành · Hồi 3 (+30 EXP · +20 ◉)', 'Shared promise · Act 3 (+30 XP · +20 ◉)'), 'bond', dialog + ':3')}
          {dialog === 'Auren' && stage >= 50 && !p.act2 && (
            cmd(t('Mở Phần II · Thánh Địa Tử Đằng (Lv 26)', 'Unlock Act II · Wisteria Moonrise (Lv 26)'), 'act2', '', game.level < 26)
          )}
          {dialog === 'Kael' && <>
            <p>{game.rest ? t('Hôm nay không có bài tập bắt buộc. Bạn có thể nghỉ hoặc lập lịch cùng Lyra.', 'No workout due today. Rest or plan with Lyra.')
              : t('Tập theo lịch của bạn. Bạn có thể tạm dừng hoặc bỏ qua bất kỳ bài nào.', 'Follow your plan. Pause or skip any exercise.')}</p>
            {link('training', t('Sân tập · Bài tập hôm nay', 'Training yard · Today’s workout'))}
            {game.rest && !p.quests.includes('plan') && cmd(t('Ghi nhận ngày nghỉ · +50 EXP', 'Log rest day · +50 XP'),'quest','plan')}
            {link('schedule', t('Xem lịch tập','View schedule'))}
            {button(t('Mình muốn nghỉ','I need rest'),()=>talk('restNote'))}
          </>}
          {dialog === 'Auren' && button(t('Xem hành trình sức khỏe','View wellness journey'),book)}
          {dialog === 'Bram' && <p>{t('Hoàn thành kế hoạch 4 ngày trong tuần để nhận 4 gỗ.', 'Follow your plan on 4 days this week for 4 wood.')} · {p.planDays?.length||0}/4</p>}
          {dialog === 'Milo' && <p>{t('Đổi xu từ rương ngày lấy trang bị hoặc ghé tủ đồ.', 'Spend daily chest coins on gear or visit the wardrobe.')}</p>}
          {jobs[dialog] && (staff[room] === dialog || dialog === 'Lyra' || dialog === 'Hana') && mission(dialog)}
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
                    t('Mua ', 'Buy ') + relicNames[i] + ' · ' + cost + ' ◉',
                    'buy',
                    i,
                    game.coins < cost,
                  );
                })}
              {p.loot
                .filter((i) => i > 0)
                .map((i) =>
                  cmd(
                    t('Bán ', 'Sell ') + relicNames[i] + ' · +' + 15 * i + ' ◉',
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
                {p.wood} 🪵 {t('gỗ', 'wood')}
              </p>
              {[1, 2, 3, 4].map((i) => {
                const owned = p.loot.includes(i);
                return cmd(
                  (owned ? t('Phân rã ', 'Salvage ') : t('Rèn ', 'Forge ')) +
                    relicNames[i] +
                    ' · ' +
                    (owned ? '+' + 2 * i : '−' + 4 * i) +
                    ' 🪵',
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
              <p>{t('Bóng Tối Trì Trệ · Tinh thần đồng đội', 'Shadow of Stillness · Team spirit')} {game.guild.spirit || 0}/100</p>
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
              {link('assistant', t('Trợ lý sức khỏe', 'Health assistant'))}
              {link('schedule', t('Lập lịch tập', 'Plan workouts'))}
              {!preview && link('profile', t('Hồ sơ sức khỏe', 'Health profile'))}
              {link('tasks', t('Vận động & Pomodoro', 'Workout & Pomodoro'))}
            </>
          )}
          {dialog === 'Hana' && (
            <>
              {room !== 'food' && <>{route('kitchen')}{route('market')}</>}
              {cmd(
                t('Nấu súp · −1 gỗ +1 ⚡', 'Cook soup · −1 wood +1 ⚡'),
                'cook',
                '',
                p.wood < 1 || p.energy >= 5 || p.soup,
              )}
              {link('food', t('Gợi ý món ăn', 'Food recommendations'))}
              {button(labels.kitchen, () => talk('kitchen'))}
              {button(t('Sổ sức khỏe', 'Wellness journal'),book)}
            </>
          )}

        </>
      );
    }
  }
  const stick = (e) => {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    io.current.axis = [dx, dy].map((v) => (Math.abs(v) > 10 ? Math.sign(v) : 0));
    e.currentTarget.style.setProperty('--x', Math.min(24, Math.max(-24, dx)) + 'px');
    e.currentTarget.style.setProperty('--y', Math.min(24, Math.max(-24, dy)) + 'px');
  };
  const reset = (e) => {
    io.current.axis = null;
    e.currentTarget.style.cssText = '';
  };
  const head =
    labels[dialog] ||
    {
      Lyra: t('Lyra · Trạm chăm sóc', 'Lyra · Clinic'),
      Hana: t('Hana · Nhà bếp', 'Hana · Kitchen'),
      wellness: t('Sổ sức khỏe', 'Wellness journal'),
      checkin: 'Lyra', restNote: 'Lyra', practice: t('Đấu tập','Practice'),
      journal: labels.board,
      daily: t('Nhiệm vụ ngày', 'Daily quests'),
      map: t('Bản đồ', 'Map'),
      menu: 'Vitalia',
      win: place,
      loss: place,
      treasure: place,
      retry: place,
      spar: t('Đấu tập', 'Practice'),
      briefing: t('Trước trận đấu', 'Battle controls'),
    }[dialog] ||
    (find ? t(find[1], find[2]) : dialog);
  return (
    <section className="lan" data-room={room} data-combat={fighting}>
      {fighting && (
        <div className="lan-vitals">
          <div>
            <strong>{name} · {combat.hp}</strong>
            <progress aria-label={t('Máu của bạn', 'Your HP')} value={combat.hp} max={p.battle.stats.hp} />
          </div>
          <b>{Math.floor(combat.seconds / 60)}:{String(combat.seconds % 60).padStart(2, '0')}</b>
          <div>
            <strong>{chapters[p.battle.region][1]} · {combat.enemy}</strong>
            <progress aria-label={t('Máu quái', 'Enemy HP')} value={combat.enemy} max={p.battle.maximum} />
          </div>
          {combat.submitted && <small>{t('Đang lưu…', 'Saving…')}</small>}
        </div>
      )}
      <div className="lan-hud">
        <strong>◆ {place}</strong>
        <button onClick={() => open('journal')}>{arrived && 'E · '}{objective}</button>
        <b>
          ⚡ {p.energy} · ◉ {game.coins}
        </b>
      </div>
      <RewardNotice player={p}/>
      {!fighting && <aside className="well-hud">
        <button onClick={book} aria-label={t('Sổ sức khỏe','Wellness journal')}>♥ {count}/5</button>
        <button aria-expanded={!compact} aria-label={t('Thu gọn hoặc mở rộng','Toggle details')} onClick={()=>collapse(!compact)}>{compact ? '+' : '−'}</button>
        {!compact && <button onClick={()=>open(focus?.rest || focus?.end ? 'focus' : 'training')}>
          {focus?.rest ? t('Lyra · Giờ nghỉ','Lyra · Break time') : focus?.end ? t('Đang tập trung','Focusing') :
            (p.quests.includes('plan')?'✓ ':'◇ ') + (game.rest ? t('Ngày nghỉ','Rest day') : t('Buổi tập','Workout'))}
        </button>}
      </aside>}
      <div className="lan-stage">
        <div ref={mount} />
        <div className="lan-hero" ref={hero} onClick={fighting || !items?.skin ? undefined : book} style={{pointerEvents: fighting || !items?.skin ? 'none' : 'auto', cursor: items?.skin ? 'pointer' : 'default', minHeight: '9%'}}>
          {items?.skin && <Hero playerName={name} items={items} />}
        </div>
      </div>
      {!ready && <div className="lan-loading" role="status">{t('Đang thắp đèn…', 'Lighting up…')}</div>}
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
          {fighting ? (
            moves.map(([code, key, label], i) => (
              <button
                key={code}
                data-sfx="action"
                className="lan-combat"
                aria-label={label + ' · ' + key}
                disabled={combat.submitted || (i >= 3 && combat.cooldown > 0)}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  io.current.action = actions[code];
                  if (i === 0) {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    io.current.keys.add('TouchAttack');
                  }
                }}
                onLostPointerCapture={() => io.current.keys.delete('TouchAttack')}
                onClick={(e) => {
                  if (!e.detail) io.current.action = actions[code];
                }}
              >
                <kbd>{i >= 3 && combat.cooldown ? combat.cooldown + 's' : key}</kbd>
                {label}
              </button>
            ))
          ) : (
            <span>WASD · Shift</span>
          )}
          {!fighting && (
            <button data-sfx="action" className="lan-action" disabled={!near} onClick={() => io.current.interact?.()}>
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
            ['Hana', 'pot', 'F', t('Nhà bếp', 'Kitchen')],
            ['Lyra', 'heart', 'H', t('Trạm chăm sóc', 'Clinic')],
            ['keeper', 'bag', 'B', t('Túi đồ', 'Bag')],
            ['journal', 'scroll', 'J', t('Nhiệm vụ', 'Quests')],
            ['map', 'map', 'M', t('Bản đồ', 'Map')],
            ['menu', 'gear', 'Esc', t('Menu', 'Menu')],
          ].map(([name, icon, k, label]) => (
            <button key={k} data-tool={name} className="lan-menu-btn" aria-label={label} title={label + ' · ' + k} onClick={() => open(name)}>
              <span className="lan-ico" aria-hidden="true">
                <PixelIcon name={icon} size={20} />
              </span>
              <span className="lan-label">{label}</span>
              <kbd>{k}</kbd>
            </button>
          ))}
          {online &&
            <button aria-label={t('Vẫy tay', 'Wave')} onClick={() => {
              io.current.wave = Date.now() + 3000;
            }}>
              <span className="lan-ico" aria-hidden="true">✋</span>
            </button>}
          <button
            data-sfx="toggle"
            aria-label={t('Âm thanh', 'Sound')}
            aria-pressed={audioState.masterOn}
            onClick={() => audio.toggleMaster()}
          >
            <span className="lan-ico" aria-hidden="true">
              <PixelIcon name={audioState.masterOn ? 'sound' : 'mute'} size={20} />
            </span>
          </button>
        </div>
      </div>
      {dialog && (
        <div className="lan-shade" onClick={(e) => { if (e.target === e.currentTarget) talk(''); }}>
          <div ref={dialogRef} role="dialog" aria-label={head} className="lan-dialog">
            <header className="lan-dialog-head">
              <div className="lan-head-id">
                <Portrait
                  id={dialog === 'checkin' || dialog === 'restNote' || dialog === 'tree'
                    ? 'Lyra'
                    : dialog === 'gardenBook'
                      ? 'Auren'
                      : dialog}
                  size={40}
                />
                <h3>{head}</h3>
              </div>
              <button className="lan-x" aria-label={t('Đóng', 'Close')} onClick={() => talk('')}>
                ×
              </button>
            </header>
            {game.unavailable?.some(action => ({
              lantern: ['Auren', 'Milo', 'crystal'], decorate: ['bed'], memory: ['memory'],
              errand: [staff[room], ...Object.keys(jobs).map(n => 'find' + n)],
            })[action]?.includes(dialog)) && (
              <p role="status">
                {t('Máy chủ chưa gửi đủ tiến trình cho mục này.', 'Some progress is still missing from the server.')}
                {button(t('Đồng bộ lại', 'Sync again'), () => run(), busy)}
              </p>
            )}
            {content()}
          </div>
        </div>
      )}
      {!!error && (
        <div role="alert" className="lan-error">
          {error === 422
              ? t('Máy chủ từ chối thao tác. Kiểm tra điều kiện nhiệm vụ.', 'Action declined. Check quest requirements.')
              : error === 409
                ? t('Tiến trình đã thay đổi. Hãy kiểm tra lại trước khi tiếp tục.', 'Progress changed. Review it before continuing.')
                : t('Chưa đồng bộ được', 'Sync failed') + ' (' + error + ').'}{' '}
          {button(t('Thử lại', 'Retry'), () => run(), busy)}
        </div>
      )}
    </section>
  );
}
