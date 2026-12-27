import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import AvatarDisplay from '../components/avatarDisplay';
import { useLanguage } from '../useLanguage';
import { useEquippedAvatar } from '../useEquippedAvatar';
import {
  chronicle,
  motherNotes,
  npcBonds,
  familyDialog,
  epilogueData,
  petStories,
  sideQuestCatalog,
  dailyRumorCatalog,
  secretCatalog,
  relicMythos,
  sanctumLore,
  trialLore,
  guildBossLore,
} from '../vitaliaStory';
import { names, jobs, staff } from './places';
import { activeJobs, guide } from './guide';
import { WellnessBook, RewardNotice } from './Wellness';
import { PixelIcon, Portrait } from './PixelIcons';
import { audio } from './audio';
import FruitMarket from './FruitMarket';
import CharacterDashboard from './CharacterDashboard';
import './world.css';

const hotkeys = { KeyJ: 'journal', KeyC: 'dashboard', Escape: 'menu' };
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
      if (!e.repeat && e.code === 'Escape') io.talk('');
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
    dialogRef = useRef(null);
  const io = useRef({ keys: new Set(), peers: [] });
  const [room, setRoom] = useState('home'),
    [near, setNear] = useState(''),
    [dialog, talk] = useState(''),
    [dashOpen, setDashOpen] = useState(false),
    [codexId, setCodexId] = useState('sec_root'),
    [bondView, setBondView] = useState(''),
    [online, share] = useState(false);
  const [combat, setCombat] = useState(null);
  const [ready, setReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState({ loaded: 0, total: 16, pct: 0 });
  const [fieldRegion, setRegion] = useState(0);
  const [audioState, setAudioState] = useState(() => audio.getState());
  const [weather, setWeather] = useState({ id: 'sunny', mode: 'auto' });
  const [spotStep, setSpotStep] = useState(0);
  const questSnapRef = useRef({ sideState: {}, rumorId: '', rumorStep: 0 });
  const pendingDungeonRef = useRef(false);
  const prevGuildHpRef = useRef(null);
  useEffect(() => audio.subscribe(setAudioState), []);
  useEffect(() => {
    setBondView('');
    if (dialog.startsWith('sq_')) {
      setSpotStep(questSnapRef.current.sideState[dialog.slice(3)] || 0);
    } else if (dialog.startsWith('rm_')) {
      const id = dialog.slice(3);
      setSpotStep(questSnapRef.current.rumorId === id ? questSnapRef.current.rumorStep : 0);
    } else {
      setSpotStep(0);
    }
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
  const sideCatalog = sideQuestCatalog(t, playerName, stage);
  const rumorCatalog = dailyRumorCatalog(t);
  const secretsCatalog = secretCatalog(t);
  const sanctumEntries = sanctumLore(t);
  const trialsMeta = trialLore(t);
  const bossLoreList = guildBossLore(t);
  const secretList = Object.values(secretsCatalog);
  const mythos = relicMythos(t, playerName);
  const sideState = p?.sideQuests || {};
  const sideIds = Object.keys(sideCatalog);
  const activeSideIds = sideIds.filter((id) => sideState[id] >= 1 && sideState[id] <= 4);
  const doneSideCount = sideIds.filter((id) => (sideState[id] || 0) >= 5).length;
  const rumorState = p?.rumor || null;
  const rumorMeta = rumorState?.id ? rumorCatalog[rumorState.id] : null;
  const rumorStep = rumorState?.step || 0;
  const fam = familyDialog(t, playerName, stage, p?.choices || [], p?.prestige || 0, !!p?.act2, room);
  const [tracked, track] = useState('health');
  const practice = dialog === 'spar';
  const task = p && guide(game, room, tracked, t, chapter[0], playerName);
  const act = (a, v = '') => {
    if (busy) return;
    if (a === 'errand' && v.endsWith(':accept')) track(v.split(':')[0]);
    if (a === 'side') {
      const [qid, st] = String(v).split(':');
      if (st === 'return') track('health');
      else if (qid) track('sq:' + qid);
    }
    if (a === 'rumor') {
      if (v === 'return') track('health');
      else track('rumor');
    }
    if (!game?.unavailable?.includes(a)) {
      if (a === 'choice') audio.playSfx(v === 'light' ? 'choiceLight' : 'choiceListen');
      else if (a === 'chest' || a === 'weekly' || a === 'season' || a === 'claim') audio.playSfx('chest');
      else if (a === 'memory') audio.playSfx('pageTurn');
      else if (a === 'cook' || a === 'craft' || a === 'build' || a === 'upgrade') audio.playSfx('cook');
      else if (a === 'act2' || a === 'bond' || a === 'secret') audio.playSfx('unlock');
      else if ((a === 'errand' || a === 'side') && v.endsWith(':return')) audio.playSfx('questDone');
      else if (a === 'rumor' && v === 'return') audio.playSfx('questDone');
      else if (a === 'buyWeapon') audio.playSfx('questDone');
      else if (a === 'errand' && v.endsWith(':find')) audio.playSfx('pickup');
      else if (a === 'side' || a === 'rumor' || a === 'weapon' || a === 'job' || a === 'path' || a === 'gear' || a === 'skin' || a === 'pet') audio.playSfx('pickup');
      else if (a === 'lantern' && (v === 'crystal' || v === 'sword')) audio.playSfx('pickup');
      else if (a === 'lantern' && v === 'return') audio.playSfx('questDone');
    }
    run(a, String(v), game?.revision);
  };
  function open(name) {
    if (name === 'dashboard') {
      talk('');
      setDashOpen(true);
    } else if (['map', 'journal', 'menu', 'Lyra', 'Hana'].includes(name)) {
      setDashOpen(false);
      talk(name);
    } else {
      setDashOpen(false);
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
    paused: paused || !!dialog || dashOpen || !game,
    talk,
    setCombat,
    setReady,
    setLoadProgress,
    setNear,
    setRoom,
    setRegion,
    setWeather,
    act,
    open,
    go,
    equipped: !!items?.skin,
    equippedItems: items,
    busy,
    error,
  };
  useLayoutEffect(() => {
    questSnapRef.current = { sideState, rumorId: rumorState?.id || '', rumorStep };
    Object.assign(io.current, bindings, { hero: null });
    if (io.current.paused) {
      io.current.keys.clear();
      io.current.axis = null;
      io.current.action = 0;
    }
  });
  useEffect(() => {
    const onOpenDash = () => {
      talk('');
      setDashOpen(true);
    };
    const onEnterDungeon = () => {
      setDashOpen(false);
      talk('');
      io.current.go?.('village');
      if (io.current.travelTo) {
        pendingDungeonRef.current = false;
        io.current.travelTo('dungeon');
      } else {
        pendingDungeonRef.current = true;
      }
    };
    window.addEventListener('vitalia:open-dashboard', onOpenDash);
    window.addEventListener('vitalia:enter-dungeon', onEnterDungeon);
    return () => {
      window.removeEventListener('vitalia:open-dashboard', onOpenDash);
      window.removeEventListener('vitalia:enter-dungeon', onEnterDungeon);
    };
  }, []);
  useEffect(() => {
    if (ready && pendingDungeonRef.current && io.current.travelTo) {
      pendingDungeonRef.current = false;
      io.current.travelTo('dungeon');
    }
  }, [ready]);
  useEffect(() => {
    const curHp = game?.guild?.hp;
    const curMax = game?.guild?.maximum;
    if (typeof curHp !== 'number' || typeof curMax !== 'number') return;
    const prev = prevGuildHpRef.current;
    prevGuildHpRef.current = { hp: curHp, max: curMax };
    if (!prev || room !== 'dungeon') return;
    const delta =
      prev.max === 0 && curMax > 0 && curHp < curMax
        ? curMax - curHp
        : prev.max > 0 && curHp < prev.hp
          ? prev.hp - curHp
          : 0;
    if (delta > 0) io.current.raidStrikeFx?.(240, 134, `-${delta}`);
  }, [game?.guild?.hp, game?.guild?.maximum, room]);
  const loaded = !!game;
  useEffect(() => {
    if (!loaded) return;
    const stop = connect(io.current, mount.current);
    const timeout = setTimeout(() => {
      if (!io.current.ready) io.current.talk('failed');
    }, 60000);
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
  const ownedWeaponCount = secretList.filter((s) => (p.weapons || []).includes(s.weaponId)).length;
  const getRelicState = (sec) => {
    const secState = p.secrets?.[sec.id] || '';
    const owned = (p.weapons || []).includes(sec.weaponId);
    const equipped = p.weapon === sec.weaponId;
    const discovered = Boolean(secState) || owned;
    const condRows = (sec.conditions || []).map((c) => {
      const cur = c.value(game);
      return { ...c, cur, ok: cur >= c.target, pct: Math.min(100, Math.round((cur / Math.max(1, c.target)) * 100)) };
    });
    const allMet = condRows.every((c) => c.ok);
    const rank = owned ? 3 : (secState === 'unlocked' || (discovered && allMet)) ? 2 : discovered ? 1 : 0;
    return { secState, owned, equipped, discovered, condRows, allMet, rank };
  };
  const isChapterUnlocked = (ch, rank) =>
    (ch.unlockAt === 'found' && rank >= 1) ||
    (ch.unlockAt === 'unlocked' && rank >= 2) ||
    (ch.unlockAt === 'owned' && rank >= 3);
  const chapterSealNotice = (ch) => {
    if (ch.unlockAt === 'found') {
      return t(
        'Bia đá còn phong ấn — Tìm thấy thần khí để giải mã Hồi I.',
        'Tablet sealed — Discover this relic to decode Act I.',
      );
    }
    if (ch.unlockAt === 'unlocked') {
      return t(
        'Bia đá còn phong ấn — Hoàn thành đủ điều kiện đánh thức để giải mã Hồi II.',
        'Tablet sealed — Fulfill all awakening conditions to decode Act II.',
      );
    }
    return t(
      'Bia đá còn phong ấn — Rèn & sở hữu thần khí để giải mã Hồi III.',
      'Tablet sealed — Forge & own this relic to decode Act III.',
    );
  };
  const renderRelicChronicle = (sec, rank) => {
    const list = Array.isArray(sec.chapters) ? sec.chapters : [];
    if (!list.length) return null;
    const unlockedCount = list.filter((ch) => isChapterUnlocked(ch, rank)).length;
    return (
      <div className="lan-relic-chapters">
        <div className="lan-qsec-title">
          <span className="lan-inline-stat">
            <PixelIcon name="book" size={14} /> {t('Biên niên thần khí', 'Relic Chronicle')}
          </span>
          <span className="lan-qbadge is-secret">{unlockedCount}/{list.length}</span>
        </div>
        {list.map((ch) => {
          const openCh = isChapterUnlocked(ch, rank);
          return (
            <article key={ch.id} className={`lan-relic-ch${openCh ? ' is-unlocked' : ' is-sealed'}`}>
              <header className="lan-relic-ch-head">
                <span className="lan-relic-ch-act">{ch.act}</span>
                <b>{openCh ? ch.title : t('Ký tự bị phong ấn', 'Sealed Inscription')}</b>
                <span className="lan-relic-ch-state" aria-label={openCh ? t('Đã giải mã', 'Decoded') : t('Chưa giải mã', 'Sealed')}>
                  <PixelIcon name={openCh ? 'check' : 'key'} size={13} />
                </span>
              </header>
              {openCh ? (
                <p className="lan-relic-ch-text">{ch.text}</p>
              ) : (
                <p className="lan-relic-ch-lock">{chapterSealNotice(ch)}</p>
              )}
            </article>
          );
        })}
      </div>
    );
  };
  const renderRelicWitness = (sec) => {
    if (!sec?.witness?.npc || !sec?.witness?.line) return null;
    return (
      <div className="lan-relic-witness">
        <Portrait id={sec.witness.npc} size={30} />
        <div>
          <small>{t('Lời kể của ', 'Whisper from ')}{sec.witness.npc}</small>
          <p>{sec.witness.line}</p>
        </div>
      </div>
    );
  };
  const objective = task.text;
  const arrived = bindings.arrived;
  const options = ['story', ...activeJobs(p), ...activeSideIds.map((id) => 'sq:' + id)];
  if (rumorMeta && rumorStep >= 1 && rumorStep <= 3) options.push('rumor');
  if (p.activeDays >= 14) options.push('garden');
  if (['check','plan','meal','focus','break'].some(key => !p.quests.includes(key))) options.unshift('health');
  const count = ['plan','break','meal','check','focus'].filter(key => p.quests.includes(key)).length;
  const route = target => button(t('Dẫn đường · ', 'Guide me · ') + labels[target], () => {
    track(target);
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
  const button = (text, fn, locked = false, dataSfx = undefined, keyId = undefined) => (
    <button key={keyId ?? (typeof text === 'string' ? text : undefined)} disabled={locked} data-sfx={dataSfx} onClick={fn}>
      {text}
    </button>
  );
  const link = (id, label) => button(label || labels[id], () => open(id), false, undefined, 'link:' + id);
  const customSfxActions = ['choice', 'chest', 'weekly', 'season', 'claim', 'memory', 'cook', 'craft', 'build', 'upgrade', 'act2', 'bond', 'errand', 'lantern', 'side', 'rumor', 'secret', 'buyWeapon', 'weapon', 'job', 'path', 'gear', 'skin', 'pet'];
  const cmd = (label, a, v, locked = false, keyId = undefined) => {
    const resolvedKey = keyId ?? ('cmd:' + a + ':' + v);
    if (game.unavailable?.includes(a)) {
      return button(
        typeof label === 'string'
          ? label + t(' · Chờ đồng bộ', ' · Awaiting sync')
          : <>{label}{t(' · Chờ đồng bộ', ' · Awaiting sync')}</>,
        () => run(),
        true,
        undefined,
        resolvedKey,
      );
    }
    return button(label, () => act(a, v), busy || locked, customSfxActions.includes(a) ? 'cmd' : undefined, resolvedKey);
  };
  const fighting = !!combat && !!p.battle && (room === 'field' || room === 'dungeon');
  const isOutdoor = room === 'village' || room === 'market' || room === 'garden' || room === 'field';
  const weatherLabels = {
    sunny: t('Nắng nhẹ', 'Sunny'),
    blossom: t('Gió hoa', 'Blossom'),
    rain: t('Mưa rào', 'Rain'),
    mist: t('Sương mai', 'Mist'),
  };
  const weatherLabel = weatherLabels[weather.id] || weatherLabels.sunny;
  const moves = [
    ['Space', 'Space / 1', t('Đánh', 'Attack')],
    ['KeyQ', 'Q', t('Né', 'Dodge')],
    ['Digit2', '2', t('Đỡ', 'Guard')],
    ['Digit3', '3', t('Tuyệt kỹ', 'Skill')],
    ['Digit4', '4', t('Hồi máu', 'Heal')],
  ];
  const place =
    room === 'field'
      ? chapters[fieldRegion][0]
      : labels[room] ||
        (room === 'dungeon'
          ? t('Hầm Ngục Hội quán', 'Guild Raid Dungeon')
          : room === 'sanctum'
            ? t('Thánh Địa Rễ Cổ', 'Ancient Root Sanctum')
            : room);
  const who = dialog === 'Auren' || jobs[dialog];
  const find = jobs[dialog.slice(4)];
  const errands = p.errands || {};
  const needsChoice = stage % 10 === 4 && p.choices.length === region;
  function npcSideSection(npcName) {
    const mine = sideIds.map((id) => sideCatalog[id]).filter((sq) => sq.giver === npcName && (sideState[sq.id] || 0) < 5);
    const hasRumor = rumorMeta && rumorMeta.giver === npcName && rumorStep < 4;
    if (!mine.length && !hasRumor) return null;
    return (
      <div className="lan-npc-quests">
        {hasRumor && (
          <div className="lan-qcard is-rumor">
            <div className="lan-qhead">
              <b>{t('Tin đồn', 'Rumor')} · {rumorMeta.title}</b>
              <span className="lan-qbadge is-rumor">{rumorStep}/3</span>
            </div>
            <p className="lan-qmeta">
              {rumorStep === 0 ? rumorMeta.intro : rumorStep === 3 ? rumorMeta.turnIn : rumorMeta.reward}
            </p>
            {rumorStep === 0 && cmd(t('Nhận tin đồn · ', 'Accept rumor · ') + rumorMeta.reward, 'rumor', 'accept')}
            {(rumorStep === 1 || rumorStep === 2) && button(t('Dẫn đường tin đồn', 'Track rumor'), () => { track('rumor'); talk(''); })}
            {rumorStep === 3 && cmd(t('Báo cáo & nhận thưởng · ', 'Report & claim · ') + rumorMeta.reward, 'rumor', 'return')}
          </div>
        )}
        {mine.map((sq) => {
          const st = sideState[sq.id] || 0;
          return (
            <div key={sq.id} className="lan-qcard is-side">
              <div className="lan-qhead">
                <b>{sq.title}</b>
                <span className="lan-qbadge is-side">{st}/4</span>
              </div>
              <p className="lan-qmeta">
                {st === 0 ? sq.intro : st === 4 ? sq.turnIn : sq.reward}
              </p>
              {st === 0 && cmd(t('Nhận nhiệm vụ phụ · ', 'Accept side quest · ') + sq.reward, 'side', sq.id + ':accept')}
              {st >= 1 && st <= 3 && button(t('Theo dõi nhiệm vụ', 'Track quest'), () => { track('sq:' + sq.id); talk(''); })}
              {st === 4 && cmd(t('Trả nhiệm vụ · ', 'Turn in · ') + sq.reward, 'side', sq.id + ':return')}
            </div>
          );
        })}
      </div>
    );
  }
  function mission(npc) {
    const [place, vi, en] = jobs[npc],
      n = errands[npc] || 0;
    return (
      <div key={npc}>
        <b>
          {npc} · {t(vi, en)}
        </b>{' '}
        {n === 1 ? '→ ' + labels[place] : n === 2 ? '→ ' + npc : n === 3 ? <PixelIcon name="check" size={13} /> : null}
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
  const enterDungeon = () => {
    talk('');
    io.current.travelTo?.('dungeon');
  };
  const armAndFight = (mode) => {
    io.current.region = null;
    io.current.replay = true;
    io.current.fight = true;
    act('fight', mode);
    talk('');
  };
  const strikeRaidBoss = () => {
    talk('');
    audio.playSfx('hit');
    act('raid', '');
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
      <p className="lan-inline-stat"><PixelIcon name="sparkles" size={14} /> {p.blooms || 0} · {t('Ngày khỏe', 'Wellness days')} {p.activeDays || 0}</p>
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
      const mapRooms = ['guild', 'dungeon', 'field', 'care', 'forge', 'village', 'shop', 'library', 'home', 'food', 'market'];
      if (p.activeDays >= 14) mapRooms.push('garden');
      if (Object.keys(p.secrets || {}).length > 0 || room === 'sanctum') mapRooms.push('sanctum');
      const roomLabel = (id) =>
        labels[id] ||
        (id === 'dungeon'
          ? t('Hầm Ngục', 'Dungeon')
          : id === 'sanctum'
            ? t('Thánh địa Rễ Cổ', 'Root Sanctum')
            : id);
      return (
        <>
          <p>
            {t(
              'Phía bắc là cổng hành trình. Đi qua cổng đá Hầm Ngục bên ngoài giữa Hội quán và Cổng Bắc để đánh boss.',
              'Head north for the gate. Enter the outdoor carved stone Raid Dungeon gate between Guild Hall and the North Gate to fight bosses.',
            )}
          </p>
          <div className="lan-grid">
            {mapRooms.map((id) => (
              <span key={id} className={id === room ? 'is-here' : undefined}>
                {id === room && <PixelIcon name="compass" size={15} />} {roomLabel(id)}{' '}
                {id === 'market' ? 'Sori' : id === 'dungeon' ? t('Boss', 'Boss') : id === 'sanctum' ? t('Ẩn', 'Hidden') : staff[id]}
              </span>
            ))}
          </div>
          <p>{t('Qua cầu phía đông để đến chợ ven sông. Dưới gốc anh đào phía tây ẩn giấu một lối đi cổ.', 'Cross the eastern bridge for the market. A quiet hollow rests beneath the western cherry tree.')}</p>
          <button key="enter-dungeon-map" type="button" disabled={!!p.battle} onClick={enterDungeon}>
            <PixelIcon name="flame" size={14} /> {t('Vào Hầm Ngục Hội quán', 'Enter Guild Dungeon')}
          </button>
          {route('market')}{route('kitchen')}
          {chapters.slice(0, maxChapter + 1).map(([name], i) => (
            <p key={name} className="lan-inline-stat">
              <PixelIcon name={stage >= i * 10 && game.level >= 1 + i * 5 && (i < 5 || p.act2 || stage > 50) ? 'star' : 'map'} size={15} /> {name} · Lv {i * 5 + 1}
            </p>
          ))}
          {stage >= 50 && !p.act2 && (
            <p className="lan-inline-stat"><PixelIcon name="sparkles" size={15} /> {t('Phần II · Gặp Auren ở thư viện (Lv 26)', 'Act II · Visit Auren at the library (Lv 26)')}</p>
          )}
        </>
      );
    }
    if (dialog.startsWith('sq_')) {
      const sqId = dialog.slice(3);
      const sq = sideCatalog[sqId];
      const st = sideState[sqId] || 0;
      if (!sq) return null;
      if (spotStep >= 1 && spotStep <= 3 && st > spotStep && st < 4) {
        return (
          <>
            <div className="lan-qhead">
              <b>{sq.steps[spotStep - 1].label}</b>
              <span className="lan-qbadge is-side"><PixelIcon name="check" size={11} /> {spotStep}/3</span>
            </div>
            <p>{t('Đã ghi nhận manh mối! Hãy đi theo chỉ dẫn ánh sáng tới điểm tiếp theo.', 'Clue recorded! Follow the glowing trail to the next spot.')}</p>
            <button onClick={() => { track('sq:' + sqId); talk(''); }}>
              {t('Đi tiếp tới manh mối ', 'Head to clue ')}{st}/3
            </button>
          </>
        );
      }
      if (st >= 1 && st <= 3) {
        const cur = sq.steps[st - 1];
        return (
          <>
            <div className="lan-qhead">
              <b>{cur.label}</b>
              <span className="lan-qbadge is-side">{t('Manh mối ', 'Clue ')}{st}/3</span>
            </div>
            <div className="lan-qpips" aria-hidden="true">
              {[0, 1, 2].map((i) => <i key={i} data-state={i < st - 1 ? 'done' : i === st - 1 ? 'cur' : 'todo'} />)}
            </div>
            <TypeText text={cur.text} npc={sq.giver} />
            {cmd(
              st === 3 ? t('Thu thập manh mối cuối · Về gặp ', 'Gather final clue · Return to ') + sq.giver : t('Ghi nhận manh mối ', 'Record clue ') + st + '/3',
              'side',
              sqId + ':' + st,
            )}
          </>
        );
      }
      if (st === 4) {
        return (
          <>
            <p>{t('Đã thu thập đủ 3 manh mối! Quay gặp ', 'All 3 clues collected! Return to ') + sq.giver + '.'}</p>
            <p className="lan-qmeta">{sq.reward}</p>
            {button(t('Dẫn đường về gặp ', 'Guide back to ') + sq.giver, () => { track('sq:' + sqId); talk(''); })}
          </>
        );
      }
      return <p>{sq.done}</p>;
    }
    if (dialog.startsWith('rm_')) {
      const rmId = dialog.slice(3);
      const rm = rumorCatalog[rmId];
      const st = rumorState?.id === rmId ? rumorStep : 0;
      if (!rm) return null;
      if (spotStep >= 1 && spotStep <= 2 && st > spotStep && st < 3) {
        return (
          <>
            <div className="lan-qhead">
              <b>{rm.steps[spotStep - 1].label}</b>
              <span className="lan-qbadge is-rumor"><PixelIcon name="check" size={11} /> {spotStep}/2</span>
            </div>
            <p>{t('Đã ghi nhận dấu vết! Hãy đi theo chỉ dẫn ánh sáng tới điểm tiếp theo.', 'Spot checked! Follow the glowing trail to the next spot.')}</p>
            <button onClick={() => { track('rumor'); talk(''); }}>
              {t('Đi tiếp tới điểm ', 'Head to spot ')}{st}/2
            </button>
          </>
        );
      }
      if (st >= 1 && st <= 2) {
        const cur = rm.steps[st - 1];
        return (
          <>
            <div className="lan-qhead">
              <b>{cur.label}</b>
              <span className="lan-qbadge is-rumor">{t('Tin đồn ', 'Rumor ')}{st}/2</span>
            </div>
            <div className="lan-qpips" aria-hidden="true">
              {[0, 1].map((i) => <i key={i} data-state={i < st - 1 ? 'done' : i === st - 1 ? 'cur' : 'todo'} />)}
            </div>
            <TypeText text={cur.text} npc={rm.giver} />
            {cmd(
              st === 2 ? t('Hoàn tất kiểm tra · Báo lại ', 'Finish check · Report to ') + rm.giver : t('Ghi nhận dấu vết ', 'Mark spot ') + st + '/2',
              'rumor',
              String(st),
            )}
          </>
        );
      }
      if (st === 3) {
        return (
          <>
            <p>{t('Đã kiểm tra xong! Báo lại cho ', 'All checked! Report back to ') + rm.giver + '.'}</p>
            <p className="lan-qmeta">{rm.reward}</p>
            {button(t('Dẫn đường về gặp ', 'Guide back to ') + rm.giver, () => { track('rumor'); talk(''); })}
          </>
        );
      }
      return <p>{rm.done}</p>;
    }
    if (dialog.startsWith('sec_')) {
      const sec = secretsCatalog[dialog];
      if (!sec) return null;
      const { secState, owned, equipped, condRows, allMet, rank } = getRelicState(sec);
      const canBuy = (game.coins || 0) >= sec.costCoins && (p.wood || 0) >= sec.costWood && !p.battle;
      return (
        <div className="lan-secret-wrap" style={{ '--sec-accent': sec.accent }}>
          <div className="lan-relic-epithet-bar">
            <span className="lan-relic-roman">{sec.roman}</span>
            <span className="lan-relic-epithet">{sec.epithet}</span>
            <span className="lan-qbadge is-secret">
              {owned
                ? t('Đã sở hữu', 'Owned')
                : secState === 'unlocked'
                  ? t('Đã mở khóa', 'Unlocked')
                  : secState === 'found'
                    ? t('Đã phát hiện', 'Discovered')
                    : '???'}
            </span>
          </div>
          <div className="lan-qhead">
            <small>{sec.spot}</small>
          </div>
          {(sec.era || sec.maker) && (
            <div className="lan-relic-meta">
              {sec.era && <span><small>{t('Niên đại', 'Era')}</small><b>{sec.era}</b></span>}
              {sec.maker && <span><small>{t('Người rèn', 'Keeper / Maker')}</small><b>{sec.maker}</b></span>}
            </div>
          )}
          <TypeText text={sec.lore} npc="memory" />
          {sec.quote && (
            <blockquote className="lan-relic-quote">{sec.quote}</blockquote>
          )}
          <div className="lan-secret-card">
            <div className="lan-secret-head">
              <span className="lan-secret-glyph" aria-hidden="true">{sec.glyph}</span>
              <div>
                <b>{sec.weaponName}</b>
                <small className="lan-secret-stats">{sec.statsLabel}</small>
              </div>
            </div>
            <p className="lan-qmeta">{sec.weaponLore}</p>
            <div className="lan-secret-cost">
              <span>{t('Chi phí rèn & mua:', 'Forge & acquire cost:')}</span>
              <b className="lan-inline-stat">
                {sec.costCoins} <PixelIcon name="coin" size={13} /> · {sec.costWood} <PixelIcon name="wood" size={13} />
              </b>
            </div>
          </div>
          {renderRelicChronicle(sec, rank)}
          {renderRelicWitness(sec)}
          <div className="lan-cond-list">
            <div className="lan-qsec-title">
              <span>{t('Điều kiện đánh thức bí khí', 'Awakening conditions')}</span>
              <span className="lan-qbadge is-secret">{condRows.filter((c) => c.ok).length}/{condRows.length}</span>
            </div>
            {condRows.map((c) => (
              <div key={c.key} className={`lan-cond-row${c.ok ? ' is-ok' : ''}`}>
                <div className="lan-cond-top">
                  <span className="lan-inline-stat">
                    <span className={`well-mark${c.ok ? ' is-done' : ''}`} aria-hidden="true">
                      {c.ok && <PixelIcon name="check" size={11} />}
                    </span>
                    {c.label}
                  </span>
                  <b>{Math.min(c.cur, c.target)}/{c.target}</b>
                </div>
                <div className="lan-cond-bar" aria-hidden="true">
                  <i style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          {!secState && !allMet && (
            <>
              {cmd(t('Ghi nhận bí mật (+20 EXP)', 'Record discovery (+20 XP)'), 'secret', dialog)}
              <p className="lan-qmeta">
                {t('Hãy giữ nhịp chăm sóc mỗi ngày để hoàn thành đủ điều kiện rồi quay lại mở khóa.', 'Keep up your gentle daily rhythm to fulfill every condition, then return to awaken it.')}
              </p>
            </>
          )}
          {!secState && allMet && cmd(t('Mở khóa bí khí (+45 EXP)', 'Unlock secret weapon (+45 XP)'), 'secret', dialog)}
          {secState === 'found' && !allMet && (
            <p className="lan-qmeta">
              {t('Bí mật đã được ghi nhận. Tiếp tục thói quen lành mạnh để đánh thức bí khí này nhé!', 'Discovery recorded! Keep up your healthy habits to awaken this relic.')}
            </p>
          )}
          {secState === 'found' && allMet && cmd(t('Mở khóa bí khí (+25 EXP)', 'Unlock secret weapon (+25 XP)'), 'secret', dialog)}
          {secState === 'unlocked' && !owned && (
            <>
              {cmd(
                <>{t(`Rèn & mua bí khí · ${sec.costCoins} ◉ + ${sec.costWood} `, `Acquire weapon · ${sec.costCoins} ◉ + ${sec.costWood} `)}<PixelIcon name="wood" size={14} /></>,
                'buyWeapon',
                sec.weaponId,
                !canBuy,
                'cmd:buyWeapon:' + sec.weaponId,
              )}
              {!canBuy && !p.battle && (
                <p className="lan-qmeta lan-inline-stat">
                  {t('Cần thêm tài nguyên (hiện có ', 'More resources needed (you have ')}
                  {game.coins || 0} <PixelIcon name="coin" size={14} /> · {p.wood || 0} <PixelIcon name="wood" size={14} />).
                </p>
              )}
              <p className="lan-qmeta">
                {t('Bạn cũng có thể mua bí khí đã mở khóa tại Tiệm Milo hoặc Lò rèn Bram.', 'You can also buy unlocked relics at Milo’s shop or Bram’s forge.')}
              </p>
            </>
          )}
          {owned && (
            cmd(
              equipped
                ? t('Tháo bí khí · ', 'Unequip · ') + sec.weaponName
                : t('Trang bị bí khí · ', 'Equip · ') + sec.weaponName,
              'weapon',
              equipped ? '' : sec.weaponId,
              !!p.battle,
            )
          )}
          <button
            key="open-codex-from-sec"
            type="button"
            className="lan-relic-codex-btn"
            onClick={() => {
              setCodexId(dialog);
              talk('relicCodex');
            }}
          >
            <PixelIcon name="scroll" size={15} /> {t('Mở Biên Niên Thần Khí', 'Open Relic Codex')}
          </button>
        </div>
      );
    }
    if (dialog === 'relicCodex') {
      const activeSec = secretsCatalog[codexId] || secretList[0];
      const info = activeSec ? getRelicState(activeSec) : null;
      const converged = ownedWeaponCount >= secretList.length;
      return (
        <div className="lan-relic-codex">
          <div className="lan-relic-mythos">
            <div className="lan-relic-mythos-head">
              <small>{mythos.subtitle}</small>
              <span className={`lan-relic-progress${converged ? ' is-done' : ''}`}>
                <PixelIcon name={converged ? 'trophy' : 'sparkles'} size={14} /> {ownedWeaponCount}/{secretList.length}
              </span>
            </div>
            <p className="lan-relic-prologue">{mythos.prologue}</p>
            <p className="lan-relic-tablets-intro">{mythos.tabletsIntro}</p>
            <div className="lan-relic-prophecy">
              <b>{mythos.prophecyTitle}</b>
              <p>{mythos.prophecy}</p>
            </div>
          </div>

          {converged && (
            <div className="lan-relic-convergence" role="status">
              <div className="lan-relic-convergence-head">
                <PixelIcon name="trophy" size={18} />
                <b>{mythos.convergenceTitle}</b>
              </div>
              <p>{mythos.convergenceText}</p>
            </div>
          )}

          <div className="lan-relic-tabs" role="tablist" aria-label={t('Chọn Thần Khí', 'Select Ancient Relic')}>
            {secretList.map((s) => {
              const st = getRelicState(s);
              const selected = activeSec?.id === s.id;
              const statusCls = st.owned
                ? 'is-owned'
                : st.secState === 'unlocked' || (st.discovered && st.allMet)
                  ? 'is-unlocked'
                  : st.discovered
                    ? 'is-found'
                    : 'is-sealed';
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`lan-relic-tab ${statusCls}${selected ? ' is-active' : ''}`}
                  style={{ '--sec-accent': s.accent }}
                  onClick={() => setCodexId(s.id)}
                >
                  <span className="lan-relic-tab-roman">{s.roman}</span>
                  <span className="lan-relic-tab-name">
                    {st.discovered ? s.weaponName : t('???', '???')}
                  </span>
                  <small className="lan-relic-tab-status">
                    {st.owned
                      ? t('Sở hữu', 'Owned')
                      : st.secState === 'unlocked' || (st.discovered && st.allMet)
                        ? t('Mở khóa', 'Unlocked')
                        : st.discovered
                          ? t('Đã thấy', 'Found')
                          : t('Phong ấn', 'Sealed')}
                  </small>
                </button>
              );
            })}
          </div>

          {activeSec && info && (
            <div className="lan-relic-detail" style={{ '--sec-accent': activeSec.accent }}>
              <div className="lan-relic-epithet-bar">
                <span className="lan-relic-roman">{activeSec.roman}</span>
                <span className="lan-relic-epithet">{activeSec.epithet}</span>
                <span className="lan-qbadge is-secret">
                  {info.owned
                    ? t('Đã sở hữu', 'Owned')
                    : info.rank >= 2
                      ? t('Đã mở khóa', 'Unlocked')
                      : info.discovered
                        ? t('Đã phát hiện', 'Discovered')
                        : t('Phong ấn', 'Sealed')}
                </span>
              </div>

              <div className="lan-relic-riddle">
                <small><PixelIcon name="scroll" size={13} /> {t('Minh văn bia đá', 'Carved Tablet Riddle')}</small>
                <p>{activeSec.sealRiddle}</p>
              </div>

              {info.discovered ? (
                <>
                  <div className="lan-relic-meta">
                    {activeSec.era && <span><small>{t('Niên đại', 'Era')}</small><b>{activeSec.era}</b></span>}
                    {activeSec.maker && <span><small>{t('Người rèn', 'Keeper / Maker')}</small><b>{activeSec.maker}</b></span>}
                  </div>
                  {activeSec.quote && (
                    <blockquote className="lan-relic-quote">{activeSec.quote}</blockquote>
                  )}
                  <div className="lan-secret-card">
                    <div className="lan-secret-head">
                      <span className="lan-secret-glyph" aria-hidden="true">{activeSec.glyph}</span>
                      <div>
                        <b>{activeSec.weaponName}</b>
                        <small className="lan-secret-stats">{activeSec.statsLabel}</small>
                      </div>
                    </div>
                    <p className="lan-qmeta">{activeSec.weaponLore}</p>
                    <div className="lan-secret-cost">
                      <span>
                        {info.owned
                          ? info.equipped
                            ? t('Đang trang bị', 'Currently equipped')
                            : t('Đã cất trong Kho Bí Khí', 'Stored in Secret Armory')
                          : info.rank >= 2
                            ? t('Đã mở khóa · Chi phí rèn:', 'Unlocked · Forge cost:')
                            : t('Chờ đánh thức · Chi phí dự kiến:', 'Awaiting awakening · Cost:')}
                      </span>
                      <b className="lan-inline-stat">
                        {activeSec.costCoins} <PixelIcon name="coin" size={13} /> · {activeSec.costWood} <PixelIcon name="wood" size={13} />
                      </b>
                    </div>
                  </div>
                  {renderRelicChronicle(activeSec, info.rank)}
                  {renderRelicWitness(activeSec)}
                </>
              ) : (
                <>
                  <div className="lan-relic-sealed-note">
                    <PixelIcon name="key" size={16} />
                    <p>
                      {t(
                        'Thần khí này chưa được tìm thấy. Hãy lần theo minh văn bia đá ở trên để khám phá vị trí bí mật và giải mã ba hồi biên niên sử.',
                        'This relic remains undiscovered. Follow the carved riddle above to uncover its hiding place and decode all three chronicle acts.',
                      )}
                    </p>
                  </div>
                  {renderRelicChronicle(activeSec, 0)}
                </>
              )}
            </div>
          )}
        </div>
      );
    }
    if (dialog === 'journal' || dialog === 'board') {
      const currentKey = task.side
        ? 'sq:' + task.side
        : task.rumor
          ? 'rumor'
          : task.health
            ? 'health'
            : task.garden
              ? 'garden'
              : task.npc || 'story';
      return (
        <>
          <section className="lan-guide lan-qsec">
            <div className="lan-qsec-title">{t('Chỉ dẫn chính', 'Main Guide')}</div>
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
              <button className="lan-switch" onClick={() => track(options[(options.indexOf(currentKey) + 1) % options.length])}>
                {t('Đổi nhiệm vụ', 'Switch quest')}
              </button>
            )}
          </section>

          {rumorMeta && (
            <section className="lan-qsec">
              <div className="lan-qsec-title">
                <span>{t('Tin đồn hôm nay', 'Daily Rumor')}</span>
                <span className="lan-qbadge is-rumor">{rumorStep >= 4 ? <><PixelIcon name="check" size={11} /> {t('Xong', 'Done')}</> : `${Math.min(3, rumorStep)}/3`}</span>
              </div>
              <div className={`lan-qcard is-rumor${rumorStep >= 4 ? ' is-done' : ''}`}>
                <div className="lan-qhead">
                  <b>{rumorMeta.title}</b>
                  <small>{rumorMeta.giver}</small>
                </div>
                <div className="lan-qpips" aria-hidden="true">
                  {[0, 1, 2].map((i) => <i key={i} data-state={rumorStep >= 4 || i < rumorStep ? 'done' : i === rumorStep && rumorStep > 0 ? 'cur' : 'todo'} />)}
                </div>
                <p className="lan-qmeta">{rumorStep >= 4 ? rumorMeta.done : rumorMeta.intro}</p>
                <div className="lan-qfoot">
                  <small>{rumorMeta.reward}</small>
                  {rumorStep === 0 && cmd(t('Nhận tin đồn', 'Accept'), 'rumor', 'accept')}
                  {rumorStep >= 1 && rumorStep <= 3 && button(
                    tracked === 'rumor' ? t('Đang theo dõi', 'Tracking') : t('Theo dõi', 'Track'),
                    () => { track('rumor'); talk(''); },
                  )}
                  {rumorStep >= 4 && <span className="lan-qdone"><PixelIcon name="check" size={12} /> {t('Hoàn tất', 'Completed')}</span>}
                </div>
              </div>
            </section>
          )}

          <section className="lan-qsec">
            <div className="lan-qsec-title">
              <span>{t('Rương ngày, tuần & mùa', 'Daily, Weekly & Season Chests')}</span>
              <span className="lan-qbadge">{(p.days || []).length}/4 · {p.seasonDays || 0}/12</span>
            </div>
            <div className="lan-iw-chests-box">
              {cmd(
                p.chest
                  ? t('Rương ngày · Đã mở', 'Daily chest · Claimed')
                  : <>{t('Mở rương ngày · 15 ◉ + 3 ', 'Daily chest · 15 ◉ + 3 ')}<PixelIcon name="wood" size={14} /></>,
                'chest',
                '',
                p.quests.length < 4 || !!p.chest,
                'cmd:chest:journal',
              )}
              {cmd(
                p.weekly ? t('Rương tuần · Đã mở', 'Weekly chest · Claimed') : t('Mở rương tuần · 50 ◉', 'Weekly chest · 50 ◉'),
                'weekly',
                '',
                (p.days || []).length < 4 || !!p.weekly,
              )}
              {cmd(
                p.seasonClaim ? t('Danh hiệu mùa · Đã nhận', 'Season title · Claimed') : t('Rương mùa · 100 ◉', 'Season chest · 100 ◉'),
                'season',
                '',
                (p.seasonDays || 0) < 12 || !!p.seasonClaim,
              )}
            </div>
          </section>

          <section className="lan-qsec">
            <div className="lan-qsec-title">
              <span>{t('Nhiệm vụ phụ quanh làng', 'Village Side Quests')}</span>
              <span className="lan-qbadge is-side">{doneSideCount}/{sideIds.length}</span>
            </div>
            <p className="lan-qmeta lan-inline-stat">
              {doneSideCount >= 3
                ? <><PixelIcon name="trophy" size={13} /> {t('Đã mở khóa danh hiệu Nhà thám hiểm làng!', 'Village Explorer trophy unlocked!')}</>
                : t(`Hoàn thành 3 nhiệm vụ để nhận cúp Nhà thám hiểm làng (${doneSideCount}/3).`, `Finish 3 quests to earn the Village Explorer trophy (${doneSideCount}/3).`)}
            </p>
            <div className="lan-qlist">
              {sideIds.map((id) => {
                const sq = sideCatalog[id];
                const st = sideState[id] || 0;
                const done = st >= 5;
                return (
                  <div key={id} className={`lan-qcard is-side${done ? ' is-done' : ''}`}>
                    <div className="lan-qhead">
                      <b>{sq.title}</b>
                      <small className="lan-inline-stat">{sq.giver} · {done ? <PixelIcon name="check" size={11} /> : `${Math.min(4, st)}/4`}</small>
                    </div>
                    <div className="lan-qpips" aria-hidden="true">
                      {[0, 1, 2, 3].map((i) => <i key={i} data-state={done || i < st ? 'done' : i === st && st > 0 ? 'cur' : 'todo'} />)}
                    </div>
                    <div className="lan-qfoot">
                      <small>{sq.reward}</small>
                      {st === 0 && cmd(t('Nhận', 'Accept'), 'side', id + ':accept')}
                      {st >= 1 && st <= 4 && button(
                        tracked === 'sq:' + id ? t('Đang theo dõi', 'Tracking') : t('Theo dõi', 'Track'),
                        () => { track('sq:' + id); talk(''); },
                      )}
                      {done && <span className="lan-qdone"><PixelIcon name="check" size={12} /> {t('Đã xong', 'Done')}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      );
    }
    if (dialog === 'raidBoss') {
      const g = game.guild || {};
      const bossIdx = g.boss ?? 0;
      const hpMax = g.maximum || 0;
      const hpNow = hpMax ? g.hp : 0;
      const hpPct = hpMax ? Math.max(0, Math.min(100, Math.round((hpNow / hpMax) * 100))) : 100;
      const defeated = hpMax > 0 && hpNow <= 0;
      const phase = !hpMax || hpNow * 3 > hpMax * 2 ? 1 : hpNow * 3 > hpMax ? 2 : 3;
      const spirit = Math.max(0, Math.min(100, g.spirit || 0));
      const hasJoined = Boolean((g.board || {})[p.alias]);
      const rewardReady = hasJoined && [75, 50, 25, 0].some((m) => hpMax > 0 && hpNow * 100 <= hpMax * m && !(p.claimed || []).includes(m));
      const estDmg = game.rest || p.quests.includes('plan') ? 32 : 12;
      return (
        <div className="lan-iw-card is-dungeon">
          <div className="lan-iw-head">
            <span className="lan-iw-tag is-ember">
              <PixelIcon name="flame" size={14} /> {t('Boss Tuần · Pha ', 'Weekly Boss · Phase ')}{phase}
            </span>
            <span className="lan-iw-tag">
              <PixelIcon name="trophy" size={14} /> {g.victories || 0} {t('thắng', 'wins')}
            </span>
          </div>
          <p className="lan-iw-lore">{bossLoreList[bossIdx] || ''}</p>
          <div className="lan-iw-hp">
            <div className="lan-iw-hp-meta">
              <b>{defeated ? t('Đã đẩy lùi tuần này!', 'Repelled this week!') : hpMax ? `${hpNow} / ${hpMax} HP (${hpPct}%)` : t('Độ khó theo số thành viên khi mở trận', 'Scales to active members at first hit')}</b>
              <small>{t('Tinh thần hội', 'Guild spirit')}: {spirit}/100 (+{Math.floor(spirit / 10)} ATK · +{Math.floor(spirit / 25)} DEF)</small>
            </div>
            <div className="lan-iw-bar" aria-label={t('Máu Boss Tuần', 'Weekly Boss HP')}>
              <i style={{ width: `${defeated ? 0 : hpPct}%` }} data-rage={phase === 3 ? '1' : '0'} />
            </div>
            <div className="lan-iw-pips">
              {[75, 50, 25, 0].map((m) => {
                const claimed = (p.claimed || []).includes(m);
                const readyM = hasJoined && hpMax > 0 && hpNow * 100 <= hpMax * m && !claimed;
                return (
                  <span key={m} className={claimed ? 'is-claimed' : readyM ? 'is-ready' : ''}>
                    <PixelIcon name={claimed ? 'check' : 'chest'} size={14} /> {m}%
                  </span>
                );
              })}
            </div>
          </div>
          <div className="lan-iw-actions">
            {p.battle ? (
              button(<><PixelIcon name="sword" size={14} /> {t('Tiếp tục trận chiến', 'Resume battle')}</>, () => talk('briefing'))
            ) : (
              <>
                <button
                  type="button"
                  disabled={busy || p.quests.includes('guild') || defeated}
                  onClick={strikeRaidBoss}
                >
                  <PixelIcon name="sword" size={14} />{' '}
                  {p.quests.includes('guild')
                    ? t('Đã tiếp sức hôm nay', 'Supported today')
                    : t(`Đánh trực tiếp · −${estDmg} ST`, `Strike Raid Boss · −${estDmg} DMG`)}
                </button>
                <button
                  type="button"
                  disabled={busy || !p.energy || !!p.event}
                  onClick={() => armAndFight('event')}
                >
                  <PixelIcon name="sparkles" size={14} />{' '}
                  {p.event
                    ? t('Sự kiện tuần · Đã hoàn thành', 'Weekly event · Cleared')
                    : t('Sự kiện tuần · Đánh tại Hầm Ngục (1 ⚡)', 'Weekly event · Fight in Dungeon (1 ⚡)')}
                </button>
              </>
            )}
            {rewardReady && cmd(t('Nhận rương mốc Hội', 'Claim milestone chests'), 'claim', '')}
            {link('guild', t('Mở bảng Hội quán đầy đủ', 'Open full Guild panel'))}
          </div>
        </div>
      );
    }
    if (dialog === 'rootCavern' || dialog === 'firstKeeper') {
      const isLegend = dialog === 'firstKeeper';
      const meta = isLegend ? trialsMeta.legend : trialsMeta.dungeon;
      const reqLv = isLegend ? 30 : 10;
      const cleared = isLegend ? !!p.legendary : !!p.dungeon;
      const canFight = !busy && !p.battle && !!p.energy && !cleared && game.level >= reqLv;
      return (
        <div className="lan-iw-card is-dungeon">
          <div className="lan-iw-head">
            <span className="lan-iw-tag is-ember">
              <PixelIcon name={isLegend ? 'star' : 'key'} size={14} /> {isLegend ? t('Huyền thoại', 'Legendary') : t('Hằng ngày', 'Daily Trial')}
            </span>
            <span className="lan-iw-tag">Lv {reqLv}+</span>
          </div>
          <p className="lan-iw-lore">{meta.desc}</p>
          <p className="lan-qmeta lan-inline-stat">
            <PixelIcon name="trophy" size={15} /> {t('Thắng nhận 45 EXP & bảo vật · Thua được hoàn năng lượng.', 'Win for 45 XP & a relic · Defeat refunds energy.')}
          </p>
          <div className="lan-iw-actions">
            {p.battle ? (
              button(<><PixelIcon name="sword" size={14} /> {t('Vào trận đang mở', 'Resume active battle')}</>, () => talk('briefing'))
            ) : (
              <button
                type="button"
                disabled={!canFight}
                onClick={() => armAndFight(isLegend ? 'legend' : 'dungeon')}
              >
                <PixelIcon name="sword" size={14} />{' '}
                {cleared
                  ? t('Đã hoàn thành hôm nay', 'Already cleared')
                  : game.level < reqLv
                    ? t(`Cần đạt cấp ${reqLv}`, `Requires Lv ${reqLv}`)
                    : !p.energy
                      ? t('Cần 1 năng lượng', 'Needs 1 energy')
                      : t('Khiêu chiến ngay · 1 ⚡', 'Enter trial · 1 ⚡')}
              </button>
            )}
            {link('trials', t('Mở bảng Thử thách', 'Open Trials panel'))}
          </div>
        </div>
      );
    }
    if (dialog === 'workoutShrine') {
      return (
        <div className="lan-iw-card is-shrine">
          <div className="lan-iw-head">
            <span className="lan-iw-tag is-gold">
              <PixelIcon name="energy" size={14} /> {t('Bàn Thờ Thể Lực', 'Workout Shrine')}
            </span>
            <span className="lan-iw-tag">{p.energy}/5 ⚡</span>
          </div>
          <p className="lan-iw-lore">
            {t(
              'Mỗi buổi vận động, nghỉ giải lao hay ngày nghỉ đúng lịch đều tiếp thêm sức mạnh để phá vỡ lời nguyền Boss Hầm Ngục.',
              'Every workout, mini break, or scheduled rest day fuels your stamina and weakens the Raid Boss inside this dungeon.',
            )}
          </p>
          <div className="lan-iw-stats">
            <span><PixelIcon name="flame" size={15} /> {t('Chuỗi ngày', 'Streak')}: {p.streak || 0}</span>
            <span><PixelIcon name="star" size={15} /> {t('Nhiệm vụ', 'Quests')}: {p.quests.length}/6</span>
          </div>
          <div className="lan-iw-actions">
            {link('training', t('Sân tập · Đánh Boss Vận Động', 'Training yard · Workout Boss'))}
            {link('tasks', t('Vận động & Pomodoro', 'Workout & Pomodoro'))}
            {link('schedule', t('Xem lịch tập', 'View schedule'))}
            {game.rest && !p.quests.includes('plan') && cmd(t('Ghi nhận ngày nghỉ · +50 EXP', 'Log rest day · +50 XP'), 'quest', 'plan')}
          </div>
        </div>
      );
    }
    if (dialog === 'warTable') {
      const g = game.guild || {};
      const village = g.village || {};
      const hpMax = g.maximum || 0;
      const hpNow = hpMax ? g.hp : 0;
      const spirit = Math.max(0, Math.min(100, g.spirit || 0));
      const hasJoined = Boolean((g.board || {})[p.alias]);
      const readyMilestones = [75, 50, 25, 0].filter(
        (m) => hasJoined && hpMax > 0 && hpNow * 100 <= hpMax * m && !(p.claimed || []).includes(m),
      );
      const buildings = [
        ['hall', t('Hội quán', 'Guild Hall'), t('+5 điểm/lượt', '+5 pts/turn')],
        ['forge', t('Lò rèn', 'Forge'), t('−5 xu rèn', '−5c forge')],
        ['tree', t('Cây Mẹ', 'Mother Tree'), t('+5 HP tối đa', '+5 max HP')],
        ['market', t('Tiệm Milo', 'Milo’s Shop'), t('−5 xu/bậc', '−5c/tier')],
        ['monument', t('Tượng đài', 'Monument'), t('+2 xu/mốc', '+2c/chest')],
      ];
      return (
        <div className="lan-iw-card is-war">
          <div className="lan-iw-head">
            <span className="lan-iw-tag is-gold">
              <PixelIcon name="map" size={14} /> {t('Bàn Tác Chiến', 'War Table')}
            </span>
            <span className="lan-iw-tag">
              <PixelIcon name="wood" size={14} /> {p.wood || 0} {t('gỗ', 'wood')}
            </span>
          </div>
          <div className="lan-iw-spirit">
            <div>
              <b>{t('Tinh thần đồng đội', 'Team Spirit')}: {spirit}/100</b>
              <small>+{Math.floor(spirit / 10)} ATK · +{Math.floor(spirit / 25)} DEF</small>
            </div>
            <div className="lan-iw-bar is-spirit"><i style={{ width: `${spirit}%` }} /></div>
          </div>
          <div className="lan-iw-chests">
            {[75, 50, 25, 0].map((m) => {
              const claimed = (p.claimed || []).includes(m);
              const readyM = hasJoined && hpMax > 0 && hpNow * 100 <= hpMax * m && !claimed;
              return (
                <span key={m} className={claimed ? 'is-claimed' : readyM ? 'is-ready' : ''}>
                  <PixelIcon name={claimed ? 'check' : 'chest'} size={12} /> {m}%
                </span>
              );
            })}
          </div>
          {readyMilestones.length > 0 && cmd(t(`Nhận rương mốc (${readyMilestones.length})`, `Claim milestone chests (${readyMilestones.length})`), 'claim', '')}
          <div className="lan-iw-villages">
            {buildings.map(([key, bName, perk]) => {
              const lvB = village[key] || 0;
              const isMax = lvB >= 5;
              return (
                <div key={key} className="lan-iw-vrow">
                  <div>
                    <b>{bName} <small>Lv {lvB}/5</small></b>
                    <small>{perk}</small>
                    <div className="lan-qpips" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => <i key={i} data-state={i < lvB ? 'done' : 'todo'} />)}
                    </div>
                  </div>
                  {cmd(
                    isMax ? 'MAX' : <>{t('Góp 3 ', '+3 ')}<PixelIcon name="wood" size={14} /></>,
                    'build',
                    key,
                    isMax || p.donated || (p.wood || 0) < 3,
                    'cmd:build:' + key,
                  )}
                </div>
              );
            })}
          </div>
          <div className="lan-iw-actions">
            <button key="enter-dungeon-war" type="button" disabled={!!p.battle} onClick={enterDungeon}>
              <PixelIcon name="flame" size={14} /> {t('Vào Hầm Ngục đánh Boss', 'Enter Guild Dungeon')}
            </button>
            {link('guild', t('Bảng Sức Mạnh & Xếp hạng', 'Power Board & Rankings'))}
            {link('team', t('Đội nhóm & Mời bạn', 'Join Team & Roster'))}
            {button(
              <><PixelIcon name="scroll" size={15} /> {t('Biên Niên Thần Khí', 'Relic Codex')}</>,
              () => talk('relicCodex'),
              false,
              undefined,
              'open-relic-codex-war',
            )}
          </div>
        </div>
      );
    }
    if (dialog === 'sanctumWell' || dialog === 'tabletRoot' || dialog === 'tabletRiver') {
      const entry = sanctumEntries[dialog];
      if (!entry) return null;
      return (
        <div className="lan-iw-card is-sanctum" style={{ '--sanctum-accent': entry.accent }}>
          <div className="lan-iw-head">
            <span className="lan-iw-glyph" aria-hidden="true">{entry.glyph}</span>
            <div>
              <b>{entry.title}</b>
              <small>{entry.subtitle}</small>
            </div>
          </div>
          <TypeText text={entry.body} npc="memory" />
          <p className="lan-iw-hint">{entry.hint}</p>
        </div>
      );
    }
    if (dialog === 'daily') {
      const dayLabels = t(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
      const wDays = p.days || [];
      return (
        <div className="lan-iw-card is-chest">
          <p className="lan-inline-stat">
            {t('Hôm nay', 'Today')} · {p.quests.length}/6 · {p.chest ? <PixelIcon name="check" size={13} /> : t('Rương ở mốc 4', 'Chest at 4')}
          </p>
          {!p.quests.includes('check') && cmd(t('Điểm danh · +10 EXP', 'Check in · +10 XP'), 'quest', 'check')}
          {game.rest &&
            !p.quests.includes('plan') &&
            cmd(t('Xác nhận ngày nghỉ · +50 EXP', 'Confirm rest day · +50 XP'), 'quest', 'plan')}
          {!p.chest && p.quests.length >= 4 && cmd(<>{t('Mở rương ngày · 15 ◉ + 3 ', 'Open daily chest · 15 ◉ + 3 ')}<PixelIcon name="wood" size={14} /></>, 'chest', '', false, 'cmd:chest:daily')}
          <div className="lan-iw-chests-box">
            <div className="lan-qhead">
              <b><PixelIcon name="chest" size={13} /> {t('Rương tuần', 'Weekly chest')}</b>
              <span className="lan-qbadge">{wDays.length}/4</span>
            </div>
            <p className="lan-qmeta">{dayLabels.map((d, n) => (wDays.includes(n) ? '✓' : d)).join('  ')}</p>
            {cmd(
              p.weekly ? t('Đã mở rương tuần', 'Weekly chest claimed') : t('Mở rương tuần · 50 ◉', 'Open weekly chest · 50 ◉'),
              'weekly',
              '',
              wDays.length < 4 || !!p.weekly,
            )}
            <div className="lan-qhead">
              <b><PixelIcon name="trophy" size={13} /> {t('Rương mùa ', 'Season chest ')}{p.season || 1}</b>
              <span className="lan-qbadge">{p.seasonDays || 0}/12</span>
            </div>
            {cmd(
              p.seasonClaim ? t('Đã nhận danh hiệu mùa', 'Season reward claimed') : t('Nhận rương & danh hiệu mùa · 100 ◉', 'Claim season title · 100 ◉'),
              'season',
              '',
              (p.seasonDays || 0) < 12 || !!p.seasonClaim,
            )}
          </div>
          {link('quests', t('Nhiệm vụ ngày', 'Daily quests'))}
          {link('tasks', t('Vận động & Pomodoro', 'Workout & Pomodoro'))}
        </div>
      );
    }
    if (dialog === 'menu') {
      const villageGuide = [
        [t('Nhà riêng · Giữa nam', 'Your home · South center'), t('Nghỉ ngơi, tủ đồ, thú cưng, trò chuyện với Bé Minh & Mẹ.', 'Rest, wardrobe, pets, and talk with Minh & Mother.')],
        [t('Thư viện · Auren (Trung tâm)', 'Library · Auren (Center)'), t('Nhật ký cốt truyện, nhiệm vụ chính và mở Phần II.', 'Story journal, main quests, and unlock Act II.')],
        [t('Lò rèn · Bram (Tây nam)', 'Forge · Bram (Southwest)'), t('Rèn/phân rã cổ vật bằng gỗ và mua bí khí đã mở khóa.', 'Forge or salvage relics with wood and buy unlocked relics.')],
        [t('Tiệm Milo · Milo (Tây bắc quảng trường)', 'Milo’s shop · Milo (West square)'), t('Mua/bán cổ vật bằng xu, tủ đồ và mua bí khí.', 'Buy/sell relics with coins, wardrobe, and secret weapons.')],
        [t('Nhà bếp · Hana (Đông nam)', 'Kitchen · Hana (Southeast)'), t('Nấu súp hồi năng lượng, chế biến trái cây, gợi ý món ăn.', 'Cook energy soup, craft fruit recipes, meal ideas.')],
        [t('Chợ ven sông · Sori (Qua cầu đông)', 'Riverside market · Sori (East bridge)'), t('Phân loại trái cây tươi mang về bếp Hana.', 'Sort sunrise fruit to bring back to Hana’s kitchen.')],
        [t('Trạm chăm sóc · Lyra (Đông bắc)', 'Clinic · Lyra (Northeast)'), t('Điểm danh, trợ lý sức khỏe, lập lịch tập & nghỉ ngơi.', 'Check in, health assistant, workout & rest plan.')],
        [t('Hội quán · Kael (Tây bắc)', 'Guild · Kael (Northwest)'), t('Bàn tác chiến nâng cấp làng và lên lịch tập.', 'War table village upgrades and workout schedule.')],
        [t('Hầm Ngục Hội quán · Cổng đá ngoài trời', 'Guild Raid Dungeon · Outdoor stone gate'), t('Cổng đá giữa Hội quán & Cổng Bắc. Đánh Boss Tuần, Hang Rễ Cổ (ngày), Thử thách Huyền thoại & Bàn thờ thể lực.', 'Carved stone gate between Guild Hall & North Gate. Fight Weekly Boss, Daily Root Cavern, Legendary Quest & Workout Shrine.')],
        [t('Cổng bắc · Hành trình', 'North gate · Journey'), t('Chiến đấu theo chương, mở rương, lưu trang ký ức của mẹ.', 'Stage battles, treasure chests, and Mother’s memories.')],
        [t('Cây Sinh Mệnh & Vườn ánh sáng', 'Life Tree & Light garden'), t('Tập trung Pomodoro tại quảng trường giữa; vườn đông mở sau 14 ngày khỏe.', 'Pomodoro focus at the center tree; east garden opens at 14 active days.')],
        [t('Thánh địa ẩn dưới rễ anh đào', 'Hidden hollow beneath cherry roots'), t('Lắng nghe gốc anh đào phía tây làng để tìm bia đá cổ.', 'Listen beneath the village’s western cherry tree for ancient lore.')],
      ];
      return (
        <>
          <div className="lan-menu-keys" aria-label={t('Phím điều khiển', 'Controls')}>
            <span><kbd>WASD</kbd> {t('Di chuyển', 'Move')}</span>
            <span><kbd>Shift</kbd> {t('Chạy', 'Run')}</span>
            <span><kbd>E</kbd> {t('Tương tác', 'Interact')}</span>
            <span><kbd>J</kbd> {t('Nhiệm vụ', 'Quests')}</span>
            <span><kbd>C</kbd> {t('Nhân vật', 'Hero')}</span>
            <span><kbd>Esc</kbd> {t('Cài đặt', 'Menu')}</span>
            <span><kbd>Space</kbd> {t('Đánh', 'Attack')}</span>
            <span><kbd>Q</kbd> {t('Né', 'Dodge')}</span>
            <span><kbd>1–4</kbd> {t('Kỹ năng', 'Skills')}</span>
          </div>
          {button(t('Sổ sức khỏe', 'Wellness journal'), book)}
          {button(t('Nhiệm vụ ngày', 'Daily quests'), () => talk('daily'))}
          {link('adventure', t('Nhật ký cốt truyện', 'Story journal'))}
          {button(
            <><PixelIcon name="scroll" size={15} /> {t('Biên Niên Thần Khí', 'Relic Codex')}</>,
            () => talk('relicCodex'),
            false,
            undefined,
            'open-relic-codex-menu',
          )}
          {link('keeper', t('Nhân vật & trang bị', 'Character & gear'))}
          {link('pets', labels.cat)}
          {link('trials', t('Thử thách', 'Trials'))}
          {link('privacy', t('Cài đặt', 'Settings'))}
          <section className="lan-places-guide">
            <div className="lan-qsec-title">{t('Hướng dẫn quanh làng', 'Where to go')}</div>
            <div className="lan-place-list">
              {villageGuide.map(([loc, desc]) => (
                <div key={loc} className="lan-place-item">
                  <b>{loc}</b>
                  <span>{desc}</span>
                </div>
              ))}
            </div>
            <p className="lan-secret-hint lan-inline-stat">
              <PixelIcon name="sparkles" size={15} />
              <span>{t(
                'Mẹo khám phá: Hãy tự dạo bước đến mọi ngóc ngách! Một vài tia sáng li ti kín đáo trong thánh địa rễ cây, thư viện, chợ ven sông và hầm ngục sâu đang cất giữ bí khí cổ xưa.',
                'Tip: Explore every corner on your own! Faint sparkles tucked inside the root sanctum, library, riverside market, and raid dungeon hide ancient secret relics.',
              )}</span>
            </p>
          </section>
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
          <div className="lan-weather-row">
            <div className="lan-qsec-title">{t('Thời tiết', 'Weather')}</div>
            <div className="lan-weather-btns" role="group" aria-label={t('Chế độ thời tiết', 'Weather mode')}>
              {[
                ['auto', t('Tự động', 'Auto'), 'refresh'],
                ['sunny', t('Nắng nhẹ', 'Sunny'), 'sun'],
                ['blossom', t('Gió hoa', 'Blossom'), 'blossom'],
                ['rain', t('Mưa rào', 'Rain'), 'rain'],
                ['mist', t('Sương mai', 'Mist'), 'mist'],
              ].map(([opt, label, icon]) => (
                <button
                  key={opt}
                  type="button"
                  data-sfx="toggle"
                  className={weather.mode === opt ? 'is-active' : undefined}
                  aria-pressed={weather.mode === opt}
                  onClick={() => io.current.setWeatherMode?.(opt)}
                >
                  <PixelIcon name={icon} size={13} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
          {p.battle && cmd(t('Rút lui', 'Retreat'), 'retreat', '')}
        </>
      );
    }
    if (dialog === 'routes')
      return (
        <>
          {chapters.slice(0, maxChapter + 1).map(([name], i) =>
            <button key={name} disabled={i === fieldRegion || stage < i * 10 || game.level < i * 5 + 1 || !!p.battle || (i >= 5 && !p.act2 && stage <= 50)} onClick={() => {
              io.current.visit(i);
              talk('');
            }}>
              {i === fieldRegion ? <PixelIcon name="compass" size={13} /> : i >= 5 ? <PixelIcon name="star" size={13} /> : null}
              {name + ' · Lv ' + (1 + i * 5)}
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
            ? <p className="lan-inline-stat"><PixelIcon name="check" size={14} /> {t('Đã lưu vào Biên niên sử', 'Saved to Chronicle')}</p>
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
            {practice && !p.battle ? t('Đấu tập miễn phí','Free practice') : p.battle ? t('Sẵn sàng', 'Ready') : <>{t('Sẵn sàng', 'Ready')} · <PixelIcon name="energy" size={13} /> 1</>}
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
                {locked && <p className="lan-inline-stat">Lv {region * 5 + 1} · <PixelIcon name="energy" size={13} /> 1</p>}
                <button disabled={busy || locked} onClick={() => {
                  if (stage % 10 !== 3) return talk('briefing');
                  io.current.region = null;
                  if (!game.unavailable?.includes('fight')) audio.playSfx('chest');
                  act('fight', 'story');
                  talk('treasure');
                }}>
                  {stage % 10 === 3 ? t('Mở rương', 'Open chest') : <>{t('Chiến đấu', 'Fight')} · <PixelIcon name="energy" size={13} /> 1</>}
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
          <p className="lan-inline-stat">
            <PixelIcon name="trophy" size={15} /> {t('Chiến thắng', 'Victory')} · +{game.delta} <PixelIcon name="coin" size={13} /> · +1 <PixelIcon name="wood" size={13} />
          </p>
          {rescuedPet && <p className="vt-note lan-inline-stat"><PixelIcon name="heart" size={13} /> {rescuedPet.name} — {rescuedPet.rescue}</p>}
          {act2Bonus && <p className="vt-note lan-inline-stat"><PixelIcon name="sparkles" size={13} /> {t('Đồng hành tiếp sức · +3 gỗ · +10 xu', 'Companion rallied · +3 wood · +10 coins')}</p>}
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
        <p className="lan-inline-stat"><PixelIcon name="check" size={14} /> {dialog.slice(4)}</p>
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
    if (dialog === 'cat') {
      const petIds = ['ember', 'moss', 'lumi', 'astra', 'clover'];
      const petBonus = [
        t('+5 công', '+5 ATK'),
        t('+4 thủ', '+4 DEF'),
        t('Tăng đồ mỗi 5 trận', 'Better loot / 5 wins'),
        '+10% XP',
        t('+4 HP mỗi lượt', '+4 HP / turn'),
      ];
      const canTrip = !p.battle && (p.pet || p.trip) && p.trip !== game.day;
      return (
        <div className="lan-iw-card is-pets">
          <div className="lan-iw-head">
            <span className="lan-iw-tag is-gold">
              <PixelIcon name="paw" size={14} /> {(p.pets || []).length}/5 {t('đồng hành', 'companions')}
            </span>
            {p.trip && <span className="lan-iw-tag">{t('Đang thám hiểm', 'Exploring')}</span>}
          </div>
          <div className="lan-iw-pet-list">
            {petIds.map((pid, idx) => {
              const owned = (p.pets || []).includes(pid);
              const active = p.pet === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  className={active ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                  disabled={!owned || !!p.trip || !!p.battle || busy}
                  onClick={() => act('pet', pid)}
                >
                  <b>{active ? '★ ' : ''}{pLore[pid]?.name?.split(' · ')[0] || pid.toUpperCase()}</b>
                  <small>{owned ? petBonus[idx] : t('Chưa giải cứu', 'Locked')}</small>
                </button>
              );
            })}
          </div>
          {cmd(
            p.trip
              ? <>{t('Đón thú về · +20 ◉ + 4 ', 'Collect companion · +20 ◉ + 4 ')}<PixelIcon name="wood" size={14} /></>
              : t('Cử đi thám hiểm (1 ngày)', 'Send exploring (1 day)'),
            'trip',
            '',
            !canTrip,
            'cmd:trip:',
          )}
          {link('pets', t('Mở sổ thú cưng đầy đủ', 'Open full Pets panel'))}
        </div>
      );
    }
    if (dialog === 'closet') {
      const jobIds = ['warrior', 'guardian', 'healer', 'mage', 'ranger'];
      const jobLabels = [
        t('Chiến binh', 'Warrior'),
        t('Hộ vệ', 'Guardian'),
        t('Trị liệu', 'Healer'),
        t('Pháp sư', 'Mage'),
        t('Xạ thủ', 'Ranger'),
      ];
      const relicNames = t(['Đồng', 'Ngọc', 'Lam', 'Tử tinh', 'Hoàng kim'], ['Bronze', 'Jade', 'Azure', 'Amethyst', 'Gold']);
      const ownedWeapons = (p.weapons || [])
        .map((wid) => secretList.find((s) => s.weaponId === wid))
        .filter(Boolean);
      return (
        <div className="lan-iw-card is-wardrobe">
          <div className="lan-iw-section">
            <div className="lan-qsec-title"><span>{t('Nghề nghiệp (Lv 5+)', 'Class (Lv 5+)')}</span><span>{p.job ? jobLabels[jobIds.indexOf(p.job)] : t('Tân binh', 'Novice')}</span></div>
            <div className="lan-iw-chips">
              {jobIds.map((jid, idx) => (
                <button
                  key={jid}
                  type="button"
                  className={p.job === jid ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                  disabled={busy || !!p.battle || game.level < 5}
                  onClick={() => act('job', jid)}
                >
                  {jobLabels[idx]}
                </button>
              ))}
            </div>
          </div>
          <div className="lan-iw-section">
            <div className="lan-qsec-title"><span>{t('Chuyên môn (Lv 20+)', 'Specialty (Lv 20+)')}</span></div>
            <div className="lan-iw-chips">
              <button
                type="button"
                className={p.path === 'power' ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                disabled={busy || !!p.battle || game.level < 20}
                onClick={() => act('path', 'power')}
              >
                +6 ATK
              </button>
              <button
                type="button"
                className={p.path === 'ward' ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                disabled={busy || !!p.battle || game.level < 20}
                onClick={() => act('path', 'ward')}
              >
                +20 HP
              </button>
            </div>
          </div>
          <div className="lan-iw-section">
            <div className="lan-qsec-title"><span>{t('Bảo vật & Hào quang', 'Relics & Aura')}</span></div>
            <div className="lan-iw-chips">
              {(p.loot || []).map((tier) => (
                <div key={tier} className="lan-iw-pair">
                  <button
                    type="button"
                    className={p.gear === tier ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                    disabled={busy || !!p.battle}
                    onClick={() => act('gear', tier)}
                  >
                    {relicNames[tier] || tier} · {t('Đeo', 'Gear')}
                  </button>
                  <button
                    type="button"
                    className={p.skin === tier ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                    disabled={busy || !!p.battle}
                    onClick={() => act('skin', tier)}
                  >
                    {t('Hào quang', 'Aura')}
                  </button>
                </div>
              ))}
            </div>
          </div>
          {ownedWeapons.length > 0 && (
            <div className="lan-iw-section">
              <div className="lan-qsec-title"><span>{t('Bí khí sở hữu', 'Secret Weapons')}</span></div>
              <div className="lan-iw-chips">
                {ownedWeapons.map((sw) => {
                  const eq = p.weapon === sw.weaponId;
                  return (
                    <button
                      key={sw.weaponId}
                      type="button"
                      className={eq ? 'lan-iw-chip is-active' : 'lan-iw-chip'}
                      disabled={busy || !!p.battle}
                      onClick={() => act('weapon', eq ? '' : sw.weaponId)}
                    >
                      {sw.glyph} {sw.weaponName}{eq ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="lan-iw-actions">
            {link('keeper', t('Mở bảng Nhân vật đầy đủ', 'Open Keeper panel'))}
            {link('shop', t('Đổi ngoại trang', 'Avatar shop'))}
          </div>
        </div>
      );
    }
    if (dialog === 'books') return (
      <>
        {link('adventure', labels.books)}
        {button(
          <><PixelIcon name="scroll" size={15} /> {t('Biên Niên Thần Khí', 'Relic Codex')}</>,
          () => talk('relicCodex'),
          false,
          undefined,
          'open-relic-codex-books',
        )}
      </>
    );
    if (dialog === 'failed')
      return (
        <div className="lan-failed">
          <p>{t('Không tải được ảnh bản đồ. Kiểm tra kết nối rồi thử tải lại tại chỗ — không mất tiến trình.', 'Map images could not finish loading. Retry in-place without losing progress.')}</p>
          <button onClick={() => {
            io.current.retryAssets?.();
            talk('');
          }}>{t('Thử lại tại chỗ', 'Retry loading')}</button>
          <button onClick={() => window.location.reload()}>{t('Tải lại trang', 'Reload page')}</button>
        </div>
      );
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
          {dialog === 'Minh' && npcSideSection('Minh')}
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
          {npcSideSection(dialog)}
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
              {button(
                <><PixelIcon name="scroll" size={15} /> {t('Biên Niên Thần Khí', 'Relic Codex')}</>,
                () => talk('relicCodex'),
                false,
                undefined,
                'open-relic-codex-auren',
              )}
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
              {secretList.filter((s) => p.secrets?.[s.id] === 'unlocked' && !(p.weapons || []).includes(s.weaponId)).length > 0 && (
                <div className="lan-npc-weapons">
                  <div className="lan-qsec-title">{t('Bí khí đã mở khóa', 'Unlocked secret weapons')}</div>
                  {secretList
                    .filter((s) => p.secrets?.[s.id] === 'unlocked' && !(p.weapons || []).includes(s.weaponId))
                    .map((s) => cmd(
                      <>{`${s.glyph} ${s.weaponName} (${s.statsLabel}) · ${s.costCoins} ◉ + ${s.costWood} `}<PixelIcon name="wood" size={14} /></>,
                      'buyWeapon',
                      s.weaponId,
                      !!p.battle || (game.coins || 0) < s.costCoins || (p.wood || 0) < s.costWood,
                      'cmd:buyWeapon:milo:' + s.weaponId,
                    ))}
                </div>
              )}
            </>
          )}
          {dialog === 'Bram' && (
            <>
              <p className="lan-inline-stat">
                <PixelIcon name="wood" size={14} /> {p.wood} {t('gỗ', 'wood')} · {t('Bậc rèn', 'Forge rank')} +{p.rank || 0}/10
              </p>
              {cmd(
                <>
                  <PixelIcon name="sword" size={15} />{' '}
                  {t('Nâng cấp trang bị ', 'Upgrade rank ')}
                  +{p.rank || 0}/10 · Lv 15 · {50 + (p.rank || 0) * 10 - (game.guild?.village?.forge || 0) * 5}{' '}
                  <PixelIcon name="coin" size={14} />
                </>,
                'upgrade',
                '',
                game.level < 15 ||
                  (p.rank || 0) >= 10 ||
                  !!p.battle ||
                  game.coins < 50 + (p.rank || 0) * 10 - (game.guild?.village?.forge || 0) * 5,
              )}
              {[1, 2, 3, 4].map((i) => {
                const owned = p.loot.includes(i);
                return cmd(
                  <>
                    {(owned ? t('Phân rã ', 'Salvage ') : t('Rèn ', 'Forge ')) +
                      relicNames[i] +
                      ' · ' +
                      (owned ? '+' + 2 * i : '−' + 4 * i) +
                      ' '}
                    <PixelIcon name="wood" size={14} />
                  </>,
                  'forge',
                  i,
                  !!p.battle || (owned ? p.gear === i || p.skin === i : p.wood < 4 * i),
                  'cmd:forge:' + i,
                );
              })}
              {secretList.filter((s) => p.secrets?.[s.id] === 'unlocked' && !(p.weapons || []).includes(s.weaponId)).length > 0 && (
                <div className="lan-npc-weapons">
                  <div className="lan-qsec-title">{t('Bí khí đã mở khóa', 'Unlocked secret weapons')}</div>
                  {secretList
                    .filter((s) => p.secrets?.[s.id] === 'unlocked' && !(p.weapons || []).includes(s.weaponId))
                    .map((s) => cmd(
                      <>{`${s.glyph} ${s.weaponName} (${s.statsLabel}) · ${s.costCoins} ◉ + ${s.costWood} `}<PixelIcon name="wood" size={14} /></>,
                      'buyWeapon',
                      s.weaponId,
                      !!p.battle || (game.coins || 0) < s.costCoins || (p.wood || 0) < s.costWood,
                      'cmd:buyWeapon:bram:' + s.weaponId,
                    ))}
                </div>
              )}
              {link('keeper', t('Nâng cấp', 'Upgrade'))}
            </>
          )}
          {dialog === 'Kael' && (
            <>
              <p>{t('Bóng Tối Trì Trệ · Tinh thần đồng đội', 'Shadow of Stillness · Team spirit')} {game.guild.spirit || 0}/100</p>
              <button key="enter-dungeon-kael" type="button" disabled={!!p.battle} onClick={enterDungeon}>
                <PixelIcon name="flame" size={14} /> {t('Vào Hầm Ngục', 'Enter Guild Dungeon')}
              </button>
              {!p.quests.includes('guild') &&
                cmd(
                  t('Tiếp sức cho hội', 'Support the guild'),
                  'raid',
                  '',
                  game.guild.maximum > 0 && game.guild.hp === 0,
                )}
              {button(t('Mở Bàn Tác Chiến', 'Open War Table'), () => talk('warTable'))}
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
    (dialog.startsWith('sq_') && sideCatalog[dialog.slice(3)]?.title) ||
    (dialog.startsWith('rm_') && rumorCatalog[dialog.slice(3)]?.title) ||
    (dialog.startsWith('sec_') && (p.secrets?.[dialog] ? secretsCatalog[dialog]?.title : t('??? · Dấu hiệu bí ẩn', '??? · Faint glint'))) ||
    {
      Lyra: t('Lyra · Trạm chăm sóc', 'Lyra · Clinic'),
      Hana: t('Hana · Nhà bếp', 'Hana · Kitchen'),
      wellness: t('Sổ sức khỏe', 'Wellness journal'),
      checkin: 'Lyra', restNote: 'Lyra', practice: t('Đấu tập','Practice'),
      journal: labels.board,
      daily: t('Nhiệm vụ ngày', 'Daily quests'),
      map: t('Bản đồ', 'Map'),
      menu: 'Vitalia',
      failed: t('Không tải được bản đồ', 'Map loading failed'),
      win: place,
      loss: place,
      treasure: place,
      retry: place,
      spar: t('Đấu tập', 'Practice'),
      briefing: t('Trước trận đấu', 'Battle controls'),
      raidBoss: t('Boss Tuần · Hầm Ngục', 'Weekly Raid Boss'),
      rootCavern: trialsMeta.dungeon.title,
      firstKeeper: trialsMeta.legend.title,
      workoutShrine: t('Bàn Thờ Thể Lực', 'Workout Shrine'),
      warTable: t('Bàn Tác Chiến Hội quán', 'Guild War Table'),
      sanctumWell: sanctumEntries.sanctumWell.title,
      tabletRoot: sanctumEntries.tabletRoot.title,
      tabletRiver: sanctumEntries.tabletRiver.title,
      relicCodex: t('Biên Niên Tứ Đại Thần Khí', 'Ancient Relic Codex'),
      dungeon: t('Hầm Ngục Hội quán', 'Guild Raid Dungeon'),
      sanctum: t('Thánh Địa Rễ Cổ', 'Ancient Root Sanctum'),
    }[dialog] ||
    (find ? t(find[1], find[2]) : dialog);
  const lv = game.level ?? 1;
  const hpMax = game.stats?.hp || 100;
  const hpCur = fighting ? combat.hp : hpMax;
  const hpPct = Math.max(0, Math.min(100, Math.round((hpCur / hpMax) * 100)));
  const expVal = lv === 50 ? 100 : (p.xp || 0) % 100;
  const energy = Math.max(0, Math.min(5, p.energy ?? 0));
  const computedPower =
    game.power ??
    ((game.stats?.hp ?? 0) +
      (game.stats?.attack ?? 0) * 6 +
      (game.stats?.defense ?? 0) * 8 +
      (game.stats?.skill ?? 0) * 5 +
      (p.weapons?.length || 0) * 40 +
      (p.prestige || 0) * 60);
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
        <strong><PixelIcon name="compass" size={16} /> {place}</strong>
        <button onClick={() => open('journal')}>{arrived && <kbd className="lan-mini-kbd">E</kbd>}{objective}</button>
        <b>
          <PixelIcon name="energy" size={16} /> {p.energy} <PixelIcon name="coin" size={16} /> {game.coins}
        </b>
      </div>
      <RewardNotice player={p}/>
      {!fighting && (
        <div className="rpg-pill-wrap" aria-label={t('Thẻ nhân vật', 'Hero HUD')}>
          <button
            type="button"
            className="rpg-pill"
            onClick={() => open('dashboard')}
            aria-label={t('Mở bảng nhân vật (C)', 'Open Character Board (C)')}
          >
            <span className="rpg-pill-portrait">
              {items?.skin ? (
                <AvatarDisplay equippedItems={{ ...items, background: null }} player={p} />
              ) : (
                <Portrait id="hero" size={40} />
              )}
              <span className="rpg-pill-lv">Lv.{lv}</span>
            </span>
            <span className="rpg-pill-info">
              <span className="rpg-pill-top">
                <strong className="rpg-pill-name">{name}</strong>
                <span className="rpg-pill-cp">
                  <PixelIcon name="sword" size={14} /> {computedPower}
                </span>
              </span>
              <span className="rpg-pill-bars" aria-hidden="true">
                <span className="rpg-mini-bar is-hp">
                  <i style={{ width: `${hpPct}%` }} />
                </span>
                <span className="rpg-mini-bar is-xp">
                  <i style={{ width: `${expVal}%` }} />
                </span>
              </span>
              <span className="rpg-pill-energy" aria-label={t(`Năng lượng ${energy}/5`, `Energy ${energy}/5`)}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <i key={i} data-on={i < energy} />
                ))}
              </span>
            </span>
            <span className="rpg-pill-badge">
              <span>{t('Hồ sơ', 'Hero')}</span>
              <kbd>C</kbd>
            </span>
          </button>
          <button
            type="button"
            className="rpg-pill-well"
            onClick={book}
            aria-label={t('Sổ sức khỏe', 'Wellness journal')}
            title={t('Sổ sức khỏe', 'Wellness journal')}
          >
            <PixelIcon name="heart" size={16} /> {count}/5
          </button>
          {isOutdoor && (
            <button
              type="button"
              className="rpg-pill-weather"
              data-sfx="toggle"
              onClick={() => io.current.cycleWeather?.()}
              aria-label={t('Đổi thời tiết: ', 'Cycle weather: ') + weatherLabel}
              title={t('Bấm để đổi thời tiết', 'Click to cycle weather')}
            >
              <PixelIcon name={weather.id === 'sunny' ? 'sun' : weather.id} size={16} />
              <span className="rpg-pill-weather-label">{weatherLabel}</span>
            </button>
          )}
        </div>
      )}
      <div className="lan-stage">
        <div ref={mount} />
      </div>
      {!ready && (
        <div className="lan-loading" role="status">
          <div className="lan-loading-card">
            <span className="lan-loading-crest" aria-hidden="true">
              <PixelIcon name="lantern" size={28} />
            </span>
            <h2 className="lan-loading-title">
              {t('Đang chuẩn bị Làng Ánh Đèn…', 'Preparing Lantern Village…')}
            </h2>
            <div
              className="lan-loading-bar"
              role="progressbar"
              aria-label={t('Tiến độ tải tài nguyên', 'Asset loading progress')}
              aria-valuenow={loadProgress.pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ width: `${loadProgress.pct}%` }} />
            </div>
            <p className="lan-loading-count">
              {loadProgress.loaded}/{loadProgress.total} · {loadProgress.pct}%
            </p>
            <p className="lan-loading-caption">
              {t('Đang tải bản đồ, phòng và nhân vật…', 'Loading maps, rooms and characters…')}
            </p>
          </div>
        </div>
      )}
      <div className="lan-dock">
        <div
          className="lan-stick"
          aria-label={t('Cần di chuyển', 'Move pad')}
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
          <span className="lan-stick-n" aria-hidden="true" />
          <span className="lan-stick-s" aria-hidden="true" />
          <span className="lan-stick-w" aria-hidden="true" />
          <span className="lan-stick-e" aria-hidden="true" />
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
            <span className="lan-keycaps"><kbd>WASD</kbd> <kbd>Shift</kbd></span>
          )}
          {!fighting && (
            <button data-sfx="action" className="lan-action" disabled={!near} onClick={() => io.current.interact?.()}>
              <kbd>E</kbd>
              <span>
                {labels[near] ||
                  ({
                    raidBoss: t('Boss Tuần', 'Raid Boss'),
                    rootCavern: t('Hang Rễ Cổ', 'Root Cavern'),
                    firstKeeper: t('Người giữ đèn đầu tiên', 'First Keeper'),
                    workoutShrine: t('Bàn Thờ Thể Lực', 'Workout Shrine'),
                    warTable: t('Bàn Tác Chiến', 'War Table'),
                    sanctumWell: t('Giếng Rễ Ngọc', 'Jade Root Spring'),
                    tabletRoot: t('Bia Đá Rễ Cổ', 'Rootwood Tablet'),
                    tabletRiver: t('Bia Đá Dòng Sông', 'Riverstone Tablet'),
                    dungeon: t('Hầm Ngục', 'Guild Dungeon'),
                    sanctum: t('Hốc rễ cổ', 'Root Hollow'),
                  })[near] ||
                  (near.startsWith('sec_') ? t('??? · Dấu hiệu bí ẩn', '??? · Faint glint') : '') ||
                  (near.startsWith('sq_') ? sideCatalog[near.slice(3)]?.title || t('Manh mối', 'Clue') : '') ||
                  (near.startsWith('rm_') ? rumorCatalog[near.slice(3)]?.title || t('Tin đồn', 'Rumor') : '') ||
                  (near.startsWith('find') ? t('Nhặt', 'Take') : near) ||
                  t('Tương tác', 'Interact')}
              </span>
            </button>
          )}
        </div>
        <div className="lan-short">
          <button
            data-tool="menu"
            className="lan-menu-btn"
            aria-label={t('Cài đặt', 'Settings')}
            title={t('Cài đặt · Esc', 'Settings · Esc')}
            onClick={() => open('menu')}
          >
            <span className="lan-ico" aria-hidden="true">
              <PixelIcon name="gear" size={20} />
            </span>
            <span className="lan-label">{t('Cài đặt', 'Settings')}</span>
            <kbd>Esc</kbd>
          </button>
          {online && (
            <button
              aria-label={t('Vẫy tay', 'Wave')}
              title={t('Vẫy tay', 'Wave')}
              onClick={() => {
                io.current.wave = Date.now() + 3000;
              }}
            >
              <span className="lan-ico" aria-hidden="true">
                <PixelIcon name="sparkles" size={18} />
              </span>
            </button>
          )}
          <button
            data-tool="sound"
            data-sfx="toggle"
            aria-label={t('Âm thanh', 'Sound')}
            title={t('Âm thanh', 'Sound')}
            aria-pressed={audioState.masterOn}
            onClick={() => audio.toggleMaster()}
          >
            <span className="lan-ico" aria-hidden="true">
              <PixelIcon name={audioState.masterOn ? 'sound' : 'mute'} size={20} />
            </span>
          </button>
        </div>
      </div>
      {dashOpen && (
        <CharacterDashboard
          game={game}
          playerName={playerName}
          items={items}
          run={act}
          busy={busy}
          open={open}
          talk={talk}
          count={count}
          focus={focus}
          fighting={fighting}
          combatHp={combat?.hp}
          place={place}
          chapters={chapters}
          secretList={secretList}
          sideIds={sideIds}
          doneSideCount={doneSideCount}
          onClose={() => setDashOpen(false)}
        />
      )}
      {dialog && (
        <div className="lan-shade" onClick={(e) => { if (e.target === e.currentTarget) talk(''); }}>
          <div ref={dialogRef} role="dialog" aria-label={head} className={`lan-dialog${dialog === 'relicCodex' ? ' is-wide' : ''}`}>
            <header className="lan-dialog-head">
              <div className="lan-head-id">
                <Portrait
                  id={dialog === 'checkin' || dialog === 'restNote' || dialog === 'tree'
                    ? 'Lyra'
                    : dialog === 'gardenBook'
                      ? 'Auren'
                      : dialog === 'raidBoss' || dialog === 'warTable' || dialog === 'dungeon'
                        ? 'Kael'
                        : dialog === 'workoutShrine'
                          ? 'Bram'
                          : dialog === 'rootCavern' || dialog === 'tabletRoot' || dialog === 'tabletRiver' || dialog === 'sanctum' || dialog === 'relicCodex'
                            ? 'secret'
                            : dialog === 'firstKeeper' || dialog === 'sanctumWell'
                              ? 'memory'
                              : dialog.startsWith('sec_')
                                ? 'secret'
                                : dialog.startsWith('sq_')
                                  ? sideCatalog[dialog.slice(3)]?.giver || 'side'
                                  : dialog.startsWith('rm_')
                                    ? rumorCatalog[dialog.slice(3)]?.giver || 'rumor'
                                    : dialog === 'failed'
                                      ? 'memory'
                                      : dialog}
                  size={40}
                />
                <h3>{head}</h3>
              </div>
              <button className="lan-x" aria-label={t('Đóng', 'Close')} onClick={() => talk('')}>
                <PixelIcon name="cross" size={16} />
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
