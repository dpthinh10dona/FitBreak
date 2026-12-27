import { Hero, Pet } from './Sprites';
import { useEquippedAvatar } from '../useEquippedAvatar';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../useLanguage';
import { drawAct2Boss } from '../world/paint';
import { audio } from '../world/audio';
import { PixelIcon } from '../world/PixelIcons';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import {
  chronicle,
  motherNotes,
  petStories,
  tripPostcards,
  trialLore,
  guildBossLore,
  epilogueData,
  familyDialog,
  secretCatalog,
  relicMythos,
} from '../vitaliaStory';
import '../style/vitalia.css';

const pets = ['ember', 'moss', 'lumi', 'astra', 'clover'];
const jobs = ['warrior', 'guardian', 'healer', 'mage', 'ranger'];
function calcPower(st, p) {
  if (!st) return 0;
  return (
    (st.hp || 0) +
    (st.attack || 0) * 6 +
    (st.defense || 0) * 8 +
    (st.skill || 0) * 5 +
    ((p?.weapons || []).length) * 40 +
    (p?.prestige || 0) * 60
  );
}
function calcGuildPower(rosterList, g) {
  const rosterPower = rosterList.reduce((s, m) => s + (Number(m?.power) || 0), 0);
  const villageLv = Object.values(g?.village || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  return rosterPower + villageLv * 40 + (g?.victories || 0) * 120;
}
function readStill() {
  try { return localStorage.getItem('vtStill') === '1'; } catch { return false; }
}
function writeStill(val) {
  try { localStorage.setItem('vtStill', val ? '1' : '0'); } catch { /* ignore storage errors */ }
}
function World({ index, epilogue = false }) {
  return <div className={epilogue ? 'vt-world zone-epilogue' : 'vt-world zone' + index} aria-hidden="true" />;
}
function Act2BossCanvas({ region, quiet }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const draw = (clock) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawAct2Boss(ctx, 64, 112, region, 72, clock);
    };
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (quiet || prefersReduced) {
      draw(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const loop = (now) => {
      draw(now - start);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [region, quiet]);
  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      className="vt-enemy vt-enemy-canvas"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    />
  );
}

function BossAuraSprite({ boss, quiet }) {
  return (
    <div className={'vt-guild-boss-stage boss-' + boss}>
      <div className="vt-guild-boss-aura" aria-hidden="true" />
      <div className="vt-guild-boss-ring" aria-hidden="true" />
      {boss >= 5 ? (
        <Act2BossCanvas region={boss} quiet={quiet} />
      ) : (
        <div className={'vt-raid sprite-' + boss} aria-hidden="true" />
      )}
      <div className="vt-guild-pedestal" aria-hidden="true" />
    </div>
  );
}

function ChestIcon({ state }) {
  const lidColor = state === 'claimed' ? '#5c6b58' : state === 'ready' ? '#ffe07d' : '#a87d47';
  const bodyColor = state === 'claimed' ? '#3d473b' : state === 'ready' ? '#d98a2b' : '#5e4028';
  const latchColor = state === 'claimed' ? '#8ce0a3' : state === 'ready' ? '#fff7d1' : '#c99750';
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" className="vt-pixel-svg" aria-hidden="true">
      <rect x="2" y="5" width="12" height="9" fill="#120b07" />
      {state === 'claimed' ? (
        <>
          <rect x="3" y="2" width="10" height="4" fill="#120b07" />
          <rect x="4" y="3" width="8" height="2" fill={lidColor} />
          <rect x="3" y="6" width="10" height="7" fill={bodyColor} />
          <rect x="3" y="6" width="10" height="2" fill="#241812" />
          <rect x="7" y="8" width="2" height="2" fill={latchColor} />
        </>
      ) : (
        <>
          <rect x="2" y="3" width="12" height="4" fill="#120b07" />
          <rect x="3" y="4" width="10" height="3" fill={lidColor} />
          <rect x="3" y="7" width="10" height="6" fill={bodyColor} />
          <rect x="3" y="7" width="10" height="1" fill="#120b07" />
          <rect x="4" y="4" width="1" height="9" fill="#2a1a10" opacity="0.4" />
          <rect x="11" y="4" width="1" height="9" fill="#2a1a10" opacity="0.4" />
          <rect x="7" y="6" width="2" height="3" fill={latchColor} />
        </>
      )}
    </svg>
  );
}

function LanternIcon() {
  return (
    <svg viewBox="0 0 16 16" width="28" height="28" className="vt-pixel-svg" aria-hidden="true">
      <rect x="6" y="1" width="4" height="2" fill="#c99750" />
      <rect x="5" y="3" width="6" height="1" fill="#ffe07d" />
      <rect x="4" y="4" width="8" height="8" fill="#120b07" />
      <rect x="5" y="5" width="6" height="6" fill="#e6922c" />
      <rect x="6" y="6" width="4" height="4" fill="#ffdf7a" />
      <rect x="7" y="7" width="2" height="2" fill="#fff9db" />
      <rect x="4" y="12" width="8" height="2" fill="#8f6331" />
      <rect x="5" y="14" width="6" height="1" fill="#c99750" />
    </svg>
  );
}

function VillageGlyph({ id }) {
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" className="vt-pixel-svg" aria-hidden="true">
      {id === 'hall' && (
        <>
          <rect x="4" y="9" width="16" height="12" fill="#4a3121" />
          <rect x="2" y="7" width="20" height="3" fill="#c99750" />
          <rect x="5" y="4" width="14" height="3" fill="#a87439" />
          <rect x="9" y="2" width="6" height="2" fill="#ffe07d" />
          <rect x="10" y="13" width="4" height="8" fill="#1d110a" />
          <rect x="6" y="12" width="3" height="3" fill="#ffcf6b" />
          <rect x="15" y="12" width="3" height="3" fill="#ffcf6b" />
          <rect x="11" y="6" width="2" height="3" fill="#fff3b8" />
        </>
      )}
      {id === 'forge' && (
        <>
          <rect x="5" y="16" width="14" height="4" fill="#403734" />
          <rect x="7" y="12" width="10" height="4" fill="#5e524e" />
          <rect x="3" y="9" width="18" height="3" fill="#8d827e" />
          <rect x="14" y="8" width="6" height="1" fill="#d4ccc8" />
          <rect x="10" y="4" width="4" height="4" fill="#ff9f43" />
          <rect x="11" y="3" width="2" height="3" fill="#ffe680" />
          <rect x="6" y="6" width="2" height="2" fill="#ff6b35" />
          <rect x="16" y="5" width="2" height="2" fill="#ffbe55" />
        </>
      )}
      {id === 'tree' && (
        <>
          <rect x="10" y="14" width="4" height="7" fill="#6b442a" />
          <rect x="8" y="19" width="8" height="2" fill="#4e301c" />
          <rect x="5" y="8" width="14" height="6" fill="#2d7a53" />
          <rect x="7" y="4" width="10" height="6" fill="#46a871" />
          <rect x="9" y="2" width="6" height="3" fill="#7ce09e" />
          <rect x="7" y="10" width="2" height="2" fill="#ffe680" />
          <rect x="15" y="9" width="2" height="2" fill="#ffe680" />
          <rect x="11" y="6" width="2" height="2" fill="#fff7c4" />
        </>
      )}
      {id === 'market' && (
        <>
          <rect x="4" y="10" width="16" height="11" fill="#4e3322" />
          <rect x="3" y="6" width="18" height="4" fill="#b84a39" />
          <rect x="6" y="6" width="3" height="4" fill="#ffe7bd" />
          <rect x="12" y="6" width="3" height="4" fill="#ffe7bd" />
          <rect x="18" y="6" width="2" height="4" fill="#ffe7bd" />
          <rect x="6" y="13" width="12" height="4" fill="#8f6234" />
          <rect x="9" y="14" width="2" height="2" fill="#ffd966" />
          <rect x="13" y="14" width="2" height="2" fill="#7ce09e" />
          <rect x="5" y="18" width="14" height="3" fill="#2a1a10" />
        </>
      )}
      {id === 'monument' && (
        <>
          <rect x="5" y="19" width="14" height="2" fill="#6b5b4f" />
          <rect x="7" y="16" width="10" height="3" fill="#8d7c6c" />
          <rect x="9" y="7" width="6" height="9" fill="#c9b498" />
          <rect x="10" y="4" width="4" height="3" fill="#e6d3b5" />
          <rect x="11" y="2" width="2" height="2" fill="#ffe47a" />
          <rect x="11" y="9" width="2" height="5" fill="#ffd15c" />
          <rect x="10" y="10" width="4" height="2" fill="#fff6bf" />
        </>
      )}
    </svg>
  );
}

export default function Adventure({
  game,
  run,
  busy,
  error,
  navigate,
  playerName,
  userId,
  avatarVersion,
  area,
  setArea,
}) {
  const items = useEquippedAvatar(userId, avatarVersion);
  const { t } = useLanguage();
  const tab = area;
  const [page, read] = useState(null);
  const [confirmPrestige, setConfirmPrestige] = useState(false);
  const [quiet, mute] = useState(readStill);
  const [rankTab, setRankTab] = useState('guilds');
  const [rankings, setRankings] = useState(null);
  const [rankLoading, setRankLoading] = useState(false);
  const [rankTick, setRankTick] = useState(0);
  const [activeRelicId, setActiveRelicId] = useState('');
  const [mythosOpen, setMythosOpen] = useState(true);
  const prevRevRef = useRef(game?.revision ?? null);
  const pAudio = game?.player;
  const bAudio = pAudio?.battle;
  const act1EndAudio = !!pAudio && pAudio.stage === 50 && !pAudio.act2;
  const act2EndAudio = !!pAudio && pAudio.stage >= 80;
  const maxChapterAudio = pAudio?.act2 || (pAudio?.stage || 0) > 50 ? 7 : 4;
  const currentAudio = Math.min(maxChapterAudio, Math.floor((pAudio?.stage || 0) / 10));
  const moodScene = bAudio
    ? bAudio.region
    : tab === 4
      ? game?.guild?.boss ?? 0
      : (act1EndAudio || act2EndAudio) && page === null
        ? (act2EndAudio ? 7 : 5)
        : (page ?? currentAudio);
  useEffect(() => {
    if (!game) return;
    if (bAudio) {
      const rage = bAudio.enemy * 2 <= (bAudio.maximum || 1) && (bAudio.region === 4 || bAudio.region === 7);
      audio.setMood(rage ? 'battleRage' : 'battle');
    } else if ((act1EndAudio || act2EndAudio) && page === null && tab === 0) {
      audio.setMood('garden');
    } else {
      audio.setMood('field' + Math.min(7, Math.max(0, moodScene)));
    }
  }, [game, bAudio, act1EndAudio, act2EndAudio, page, tab, moodScene]);
  useEffect(() => {
    if (!game) return;
    const rev = game.revision;
    if (prevRevRef.current === null) {
      prevRevRef.current = rev;
      return;
    }
    if (rev === prevRevRef.current) return;
    prevRevRef.current = rev;
    const res = game.result;
    if (res === 'win') audio.playSfx('victory');
    else if (res === 'loss') audio.playSfx('defeat');
    else if (res === 'choice') {
      const lastChoice = game.player.choices?.[Math.min(maxChapterAudio, Math.floor(game.player.stage / 10))];
      audio.playSfx(lastChoice === 'light' ? 'choiceLight' : 'choiceListen');
    } else if (['treasure', 'chest', 'weekly', 'claim'].includes(res)) audio.playSfx('chest');
    else if (['act2', 'prestige', 'season'].includes(res)) audio.playSfx('unlock');
    else if (['build', 'upgrade', 'buy'].includes(res)) audio.playSfx('pickup');
    else if (game.player.battle?.log?.length) {
      const lastMove = game.player.battle.log.at(-1)?.[1];
      audio.playSfx(lastMove === 'shield' ? 'guard' : 'hit');
    }
  }, [game, maxChapterAudio]);
  useEffect(() => {
    if (tab !== 4) return undefined;
    const controller = new AbortController();
    setRankLoading(true);
    const req = userId
      ? apiFetch(API_BASE_URL + '/vitalia/rankings', { signal: controller.signal })
      : fetch('/vitalia/rankings', { signal: controller.signal });
    req
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (controller.signal.aborted) return;
        if (data && (Array.isArray(data.guilds) || Array.isArray(data.players))) {
          setRankings(data);
        } else {
          setRankings(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRankings(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setRankLoading(false);
      });
    return () => controller.abort();
  }, [tab, userId, rankTick]);
  const warning = error && (
    <div role="alert">
      {error === 409
        ? t('Trạng thái đã thay đổi.', 'State changed.')
        : error === 422
          ? t('Hành động chưa khả dụng.', 'Action unavailable.')
          : t('Chưa kết nối được máy chủ Vitalia.', 'Cannot reach Vitalia.')}{' '}
      <button onClick={() => run()}>{t('Đồng bộ lại', 'Sync again')}</button>
    </div>
  );
  if (!game) return <div className="vt">{warning || t('Đang mở hành trình…', 'Opening journey…')}</div>;
  const { player: p, guild: g, level: lv, stats, result, delta } = game;
  const b = p.battle;
  const name = playerName || t('Bạn', 'You');
  const mythos = relicMythos(t, playerName);
  const chapters = chronicle(t, playerName);
  const notes = motherNotes(t, playerName);
  const pLore = petStories(t, playerName);
  const postcards = tripPostcards(t, playerName);
  const tLore = trialLore(t);
  const bossLore = guildBossLore(t);
  const secretsMap = secretCatalog(t);
  const secretList = Object.values(secretsMap);
  const weaponsById = Object.fromEntries(secretList.map((s) => [s.weaponId, s]));
  const equippedWeapon = p.weapon ? weaponsById[p.weapon] : null;
  const myPower = typeof game.power === 'number' ? game.power : calcPower(stats, p);
  const maxChapter = p.act2 || p.stage > 50 ? 7 : 4;
  const current = Math.min(maxChapter, Math.floor(p.stage / 10));
  const i = page ?? current;
  const c = chapters[i];
  const step = p.stage % 10;
  const act1End = p.stage === 50 && !p.act2;
  const act2End = p.stage >= 80;
  const end = act1End || act2End;
  const choice = step === 4 && p.choices.length === current && !end;
  const epilogue = epilogueData(t, playerName, p);
  const fam = familyDialog(t, playerName, p.stage, p.choices || [], p.prestige || 0, !!p.act2, 'home');
  const done = p.quests;
  const act = (action, value = '') => run(action, String(value), game.revision);
  const button = (label, action, value = '', locked = false, selected = false) => (
    <button
      key={action + value}
      disabled={busy || !!locked}
      className={selected ? 'chosen' : ''}
      onClick={() => act(action, value)}
    >
      {label}
    </button>
  );
  const go = (n) => {
    setArea(n);
    read(null);
  };
  const enterDungeon = () => {
    navigate?.('village');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vitalia:enter-dungeon'));
    }
  };
  const areas = [
    t('Hành trình', 'Journey'),
    t('Nhiệm vụ', 'Quests'),
    t('Người giữ đèn', 'Keeper'),
    t('Đồng hành', 'Companions'),
    t('Hội quán', 'Guild'),
    t('Thử thách', 'Trials'),
  ];
  const moves = {
    attack: t('Tấn công', 'Attack'),
    shield: t('Đỡ đòn', 'Guard'),
    skill: t('Kỹ năng', 'Skill'),
  };
  const classes = [
    t('Chiến binh', 'Warrior'),
    t('Hộ vệ', 'Guardian'),
    t('Trị liệu', 'Healer'),
    t('Pháp sư', 'Mage'),
    t('Xạ thủ', 'Ranger'),
  ];
  const jobName = (key) => classes[jobs.indexOf(key)] || '';
  const petBonus = [
    t('+5 công', '+5 attack'),
    t('+4 thủ', '+4 defense'),
    t('Tăng phẩm chất mỗi 5 trận thắng', 'Better loot every 5 wins'),
    '+10% XP',
    t('+4 HP mỗi lượt', '+4 HP per turn'),
  ];
  const title = (key) => chapters[Number(key) - 1]?.[0] || key;
  const log = b?.log || (['win', 'loss'].includes(result) && p.last);
  const isAct1Epilogue = !b && tab !== 4 && act1End && page === null;
  const scene = b ? b.region : tab === 4 ? g.boss : end && page === null ? (act2End ? 7 : 5) : i;
  const message = {
    win: t('Đã hóa giải bóng tối', 'Darkness lifted'),
    loss: t('Đã hoàn năng lượng. Hãy đỡ đòn khi có cảnh báo.', 'Energy returned. Guard when warned.'),
    treasure: t('Đã tìm thấy bảo vật', 'Relic found'),
    raid: t('Đã tiếp sức cho hội', 'Guild supported'),
    choice: t('Đã ghi vào nhật ký', 'Journal updated'),
    build: t('Đã xây dựng', 'Building upgraded'),
    act2: t('Đã mở khóa Phần II · Thánh Địa Tử Đằng', 'Act II unlocked · Wisteria Moonrise'),
    prestige: t('Đã bắt đầu vòng đèn mới', 'New lantern cycle begun'),
    trip: p.trip ? t('Bạn đồng hành đã lên đường', 'Companion sent exploring') : t('Bạn đồng hành đã trở về mang quà', 'Companion returned with gifts'),
    chest: t('Đã mở rương ngày', 'Daily chest opened'),
    weekly: t('Đã mở rương tuần', 'Weekly chest opened'),
    season: t('Đã nhận danh hiệu mùa', 'Season title claimed'),
    claim: t('Đã nhận thưởng mốc hội quán', 'Guild milestone claimed'),
    upgrade: t('Đã rèn nâng cấp trang bị', 'Gear upgraded'),
    buy: t('Đã mua bảo vật mới', 'New relic purchased'),
    secret: t('Đã ghi nhận dấu hiệu bí khí', 'Secret relic recorded'),
    buyWeapon: t('Đã rèn và sở hữu bí khí!', 'Secret weapon forged!'),
    weapon: t('Đã đổi bí khí trang bị', 'Equipped weapon updated'),
  }[result];
  const next =
    step === 3
      ? t('Mở rương', 'Open chest')
      : step === 7
        ? (i >= 5 ? t('Tiếp sức đồng hành', 'Rally companion') : t('Giải cứu', 'Rescue'))
        : step === 9
          ? t('Đối mặt linh thú', 'Face the warden')
          : t('Tiến bước', 'Continue');
  const story = page !== null || (end && !b);
  const rewardReady =
    g.board[p.alias] && [75, 50, 25, 0].some((x) => g.hp * 100 <= g.maximum * x && !p.claimed.includes(x));
  return (
    <section className={'vt ' + (quiet ? 'vt-still' : '')} aria-busy={busy}>
      {!userId && (
        <>
          {' '}
          <header>
            <strong className="vt-inline-stat"><PixelIcon name="lantern" size={18} /> VITALIA</strong>
            <span>
              {name}{p.job && ' · ' + jobName(p.job)} {title(p.title)} · Lv {lv}
            </span>
            <span>
              <progress aria-label="XP" max={100} value={lv === 50 ? 100 : p.xp % 100} /> {p.xp} {t('EXP', 'XP')}
            </span>
            <span className="vt-inline-stat">
              <PixelIcon name="energy" size={14} /> {p.energy}/5 <PixelIcon name="coin" size={14} /> {game.coins}
            </span>
            <button
              onClick={() => {
                writeStill(!quiet);
                mute(!quiet);
              }}
              aria-pressed={quiet}
            >
              {quiet ? t('Bật hiệu ứng', 'Motion on') : t('Tắt hiệu ứng', 'Motion off')}
            </button>
          </header>
          <nav>
            {areas.map((name, n) => (
              <button key={name} className={n === tab ? 'chosen' : ''} onClick={() => go(n)}>
                {name}
              </button>
            ))}
          </nav>
        </>
      )}
      {warning || null}
      <div role="status" className="vt-notice" key={game.revision}>
        {message}
        {delta !== 0 && (delta > 0 ? ' +' : ' ')}
        {delta !== 0 && <>{delta} <PixelIcon name="coin" size={13} /></>}
      </div>
      {userId && tab === 0 && (
        <button
          onClick={() => {
            writeStill(!quiet);
            mute(!quiet);
          }}
          aria-pressed={quiet}
        >
          {quiet ? t('Bật hiệu ứng', 'Enable motion') : t('Tắt hiệu ứng', 'Reduce motion')}
        </button>
      )}
      {tab === 0 && (
        <>
          <div className={'vt-scene ' + (b ? 'duel' : '')} data-zone={isAct1Epilogue ? 'epilogue' : scene}>
            <World index={scene} epilogue={isAct1Epilogue} />
            <div className="vt-motes" />
            <div
              className="vt-lan"
              style={{
                filter:
                  'drop-shadow(0 0 18px ' +
                  ['#ffc46155', '#56ffc7', '#73aeff', '#c091ff', '#ffbd42'][p.skin] +
                  ')',
              }}
            >
              <Hero playerName={name} items={items} />
            </div>
            {p.pet && (
              <div className={'vt-friend age' + (lv >= 30 ? 3 : lv >= 15 ? 2 : 1)}>
                <Pet name={p.pet} />
              </div>
            )}
            {b ? (
              <>
                {scene >= 5 ? <Act2BossCanvas region={scene} quiet={quiet} /> : <div className={'vt-enemy sprite-' + scene} />}
                {b.log.length > 0 && (
                  <strong className="vt-hit" key={b.turn}>
                    −{b.log.at(-1)[2]}
                  </strong>
                )}
                <div className="vt-bars">
                  <div>
                    {name} · {b.hp}/{b.stats.hp}
                    <progress value={b.hp} max={b.stats.hp} />
                  </div>
                  <div>
                    {chapters[scene][1]} · {b.enemy}/{b.maximum}
                    <progress value={b.enemy} max={b.maximum} />
                  </div>
                </div>
                <div className="vt-controls">
                  <div>
                    {
                      t(
                        [
                          'Đỡ đòn mạnh để phản sát thương',
                          'Sóng lớn mỗi hai lượt',
                          'Đòn thường yếu đi ở lượt chẵn',
                          'Đỡ đòn hồi 10% máu',
                          'Dưới nửa máu rồng, cả hai tăng sát thương',
                          'Đỡ đòn giảm thêm 1 lượt hồi kỹ năng',
                          'Kỹ năng gây thêm sát thương xuyên sương',
                          'Dưới nửa máu boss, đỡ đòn vừa hồi vừa phản công',
                        ],
                        [
                          'Guard heavy hits to reflect thorns',
                          'High tide every other turn',
                          'Basic attacks weaken on even turns',
                          'Guard restores 10% HP',
                          'Both strike harder below half dragon HP',
                          'Guard cuts skill cooldown by 1 extra turn',
                          'Skills deal bonus damage through the mist',
                          'Below half boss HP, guard heals and counters',
                        ],
                      )[scene]
                    }
                  </div>
                  <b>
                    {t('Lượt', 'Turn')} {b.turn} ·{' '}
                    {b.turn % (scene === 1 ? 2 : 3) === 0
                      ? t('Đòn mạnh sắp tới!', 'Heavy strike incoming!')
                      : t('Đòn thường', 'Normal strike')}
                  </b>
                  <div>
                    {b.mode === 'practice' ? <p>{t('Trở lại sân đấu để luyện tập hoặc rút lui.','Return to the arena to practice or retreat.')}</p> : <>
                    {button(moves.attack, 'turn', 'attack')}
                    {button(moves.shield, 'turn', 'shield')}
                    {button(
                      moves.skill +
                        (lv < 8
                          ? ' · Lv 8'
                          : !p.job
                            ? ' · ' + t('Chọn nghề', 'Choose class')
                            : b.cooldown
                              ? ' · ' + b.cooldown
                              : ''),
                      'turn',
                      'skill',
                      lv < 8 || !p.job || b.cooldown,
                    )}
                    {button(t('Tự động', 'Auto'), 'turn', 'auto')}
                    </>}
                    {button(t('Rút lui', 'Retreat'), 'retreat')}
                  </div>
                </div>
              </>
            ) : (
              <div className="vt-caption">
                <small className="vt-inline-stat">
                  {end && page === null
                    ? act2End ? t('HỒI KẾT PHẦN II', 'ACT II FINALE') : t('HỒI KẾT', 'EPILOGUE')
                    : <>{t('CHƯƠNG', 'CHAPTER')} 0{i + 1} <PixelIcon name="sparkles" size={12} /> {page !== null ? '10' : step}/10</>}
                </small>
                <h2>{end && page === null ? epilogue.title : c[0]}</h2>
                {story ? (
                  page !== null ? (
                    <>
                      <p>
                        {c[2]} {c[3]}
                      </p>
                      <p>
                        {c[4]} {c[p.choices[i] === 'light' ? 5 : 6]}
                      </p>
                      {p.memories?.includes(i) && notes[i] && <p className="vt-note">{notes[i]}</p>}
                      <p>{c[7]}</p>
                      <button onClick={() => read(null)}>{t('Trở về', 'Back')}</button>
                    </>
                  ) : (
                    <>
                      <p>{chapters[act2End ? 7 : 4][7]}</p>
                      <p>{epilogue.body}</p>
                      <p>{epilogue.closing}</p>
                      {act1End && button(
                        t('Mở Phần II · Thánh Địa Tử Đằng (Lv 26)', 'Start Act II · Wisteria Moonrise (Lv 26)'),
                        'act2',
                        '',
                        lv < 26,
                        true,
                      )}
                      {confirmPrestige ? (
                        <div className="vt-note">
                          <p>{t('Bạn chắc chắn muốn tái sinh? Cấp, nghề và tiến trình truyện sẽ đặt lại; bộ sưu tập được giữ và +1 công.', 'Reset level, class and story for +1 attack? Collections are kept.')}</p>
                          {button(t('Xác nhận tái sinh', 'Confirm prestige'), 'prestige', '', lv < 50, true)}
                          <button onClick={() => setConfirmPrestige(false)}>{t('Hủy', 'Cancel')}</button>
                        </div>
                      ) : (
                        <button disabled={busy || lv < 50} onClick={() => setConfirmPrestige(true)}>
                          {t('Tái sinh · Lv 50', 'Prestige · Lv 50')}
                        </button>
                      )}
                      <p>
                        {t(
                          'Tái sinh đặt lại cấp, nghề và truyện, giữ bộ sưu tập và thêm 1 công.',
                          'Prestige resets level, class and story, keeps collections and adds 1 attack.',
                        )}
                      </p>
                    </>
                  )
                ) : (
                  <>
                    {fam.prestigeNote && step === 0 && i === 0 && <p className="vt-note">Auren · {fam.prestigeNote.Auren}</p>}
                    {fam.prestigeNote && i === 4 && step >= 8 && <p className="vt-note">{fam.prestigeNote.dragon}</p>}
                    <p>
                      {step === 0 && i > 0 && chapters[i - 1][7] + ' '}
                      {step === 0 &&
                        i > 0 &&
                        i <= 7 &&
                        (p.choices[i - 1] === 'light'
                          ? t(
                              [
                                '',
                                `Bọn trẻ mang theo đèn ra bến tiễn ${name}. `,
                                `Người lái đò vẽ cho ${name} đường qua cát. `,
                                `Những người đổi ca gửi ${name} một áo ấm. `,
                                `Đoàn người từ hang đá cùng ${name} xuống núi. `,
                                `Mẹ và cả làng đứng ở cổng bắc vẫy đèn tiễn ${name} ra ngoài thung lũng. `,
                                `Ánh tử đằng hòa cùng ánh trăng tím soi rõ đường ra Bến Sương Mù cho ${name}. `,
                                `Những con thuyền về bến cùng treo đèn hướng lên đỉnh Sao Ngủ dõi theo ${name}. `,
                              ],
                              [
                                '',
                                `The children bring lights to the pier to see ${name} off. `,
                                'The ferryman sketches a route across the dunes. ',
                                `The new watch brings ${name} a warm coat. `,
                                `The people from the cave join ${name} on the descent. `,
                                `Mother and the village raise lamps at the north gate to see ${name} beyond the valley. `,
                                `Violet wisteria light blends with moonbeams, guiding ${name} toward Mist Harbor. `,
                                `Moored boats raise their lanterns toward Starrest Ridge, watching over ${name}. `,
                              ],
                            )[i]
                          : t(
                              [
                                '',
                                `Sói con chạy theo ${name} đến tận mép nước. `,
                                `Tiếng chốt đập vẫn ngân trong chiếc chìa khóa ${name} nhặt được. `,
                                `Dòng nước từ ống cũ dẫn ${name} đến chân đèo. `,
                                `${name} chờ gió lặng như lúc cứu gấu, rồi bước qua khe lửa. `,
                                `Nhịp rễ Cây Mẹ vẫn ấm dưới chân khi ${name} rời khỏi thung lũng yên bình. `,
                                `Gió tử đằng ru nhẹ nhịp thở, dẫn ${name} lắng nghe hướng thủy triều tới bến sương. `,
                                `Nhịp sóng êm từ Bến Sương Mù vẫn vang lên khi ${name} chậm rãi leo lên Đỉnh Sao Ngủ. `,
                              ],
                              [
                                '',
                                `The cub follows ${name} to the water. `,
                                `The latch still rings in a key ${name} found. `,
                                `Water from the old pipe leads ${name} to the pass. `,
                                `${name} wait${playerName ? "s" : ""} for the lull as before, when rescuing the bear, then ${playerName ? "crosses" : "cross"} the fire. `,
                                `The Life Tree’s roots pulse warmly underfoot as ${name} leave${playerName ? 's' : ''} the quiet valley. `,
                                `A wisteria breeze steadies ${playerName ? name + '’s' : 'your'} breath, leading toward the tide of Mist Harbor. `,
                                `The calm harbor tide still echoes softly as ${name} climb${playerName ? 's' : ''} Starrest Ridge. `,
                              ],
                            )[i])}
                      {c[step < 2 ? 2 : step < 4 ? 3 : choice ? 4 : p.choices[i] === 'light' ? 5 : 6]}
                    </p>
                    {step === 7 && (
                      <p className="vt-note">
                        {i >= 5
                          ? t('Một người bạn đồng hành đang chờ tiếp sức phía trước (+3 gỗ · +10 ◉ khi hoàn thành).', 'A companion awaits your rally ahead (+3 wood · +10 ◉ on completion).')
                          : t('Thắng màn này để giải cứu một người bạn đồng hành mới!', 'Win this stage to rescue a new companion!')}
                      </p>
                    )}
                    {step >= 8 && (
                      <p className="vt-note">
                        {i >= 5
                          ? t('Các bạn đồng hành đã tiếp sức cho ngọn đèn của bạn. Phá lời nguyền để khép lại chương này.', 'Your companions have rallied around your lantern. Break the curse to finish this chapter.')
                          : (pLore[pets[(i + 1) % 5]]?.rescue || t(
                              'Bạn đồng hành đã an toàn. Phá lời nguyền để linh thú được tự do.',
                              'Your companion is safe. Break the curse to free the warden.',
                            ))}
                      </p>
                    )}
                    {choice ? (
                      <>
                        {button(t('Giơ đèn · +3 gỗ', 'Raise the lamp · +3 wood'), 'choice', 'light')}
                        {button(t('Lắng nghe · +20 EXP', 'Listen · +20 XP'), 'choice', 'listen')}
                      </>
                    ) : lv < i * 5 + 1 || !p.energy ? (
                      <button onClick={() => go(1)}>
                        {lv < i * 5 + 1
                          ? 'Lv ' + (i * 5 + 1)
                          : t('Hồi 3 năng lượng vào ngày mai', '3 energy tomorrow')}{' '}
                        · {areas[1]}
                      </button>
                    ) : (
                      button(<>{next}{step === 3 ? '' : <> <PixelIcon name="energy" size={13} /> 1</>}</>, 'fight', 'story', false, true)
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {log && log.length > 0 && (
            <div className="vt-row">
              {log.map(([n, move, hit, taken]) => (
                <span key={n} className="vt-inline-stat">
                  #{n} {moves[move]} · <PixelIcon name="sword" size={12} /> {hit} · −{taken} HP
                </span>
              ))}
            </div>
          )}
          <div className="vt-map">
            {chapters.slice(0, maxChapter + 1).map(([name], n) => (
              <button
                key={name}
                disabled={!!b || n > current}
                onClick={() => read(n < current || end ? n : null)}
                className={i === n ? 'chosen' : ''}
              >
                <World index={n} />
                <span className="vt-inline-stat">
                  <PixelIcon name={p.stage >= (n + 1) * 10 ? 'check' : n > current ? 'map' : 'sparkles'} size={12} />
                  {name}
                </span>
                <progress max={10} value={Math.min(10, Math.max(0, p.stage - n * 10))} />
              </button>
            ))}
            {p.stage >= 50 && !p.act2 && (
              <button disabled>
                <span className="vt-inline-stat"><PixelIcon name="sparkles" size={12} /> {t('Phần II · Lv 26', 'Act II · Lv 26')}</span>
              </button>
            )}
          </div>
        </>
      )}
      {tab === 1 && (
        <div className="vt-grid">
          <article>
            <h3>
              {game.day} · {done.length}/6
            </h3>
            {[
              [
                'plan',
                game.rest
                  ? t('Tôi đã dành thời gian nghỉ', 'I took time to rest')
                  : t('Hoàn thành lịch hôm nay', 'Finish today’s schedule'),
                50,
                game.rest ? null : 'tasks',
              ],
              ['break', t('Nghỉ giải lao', 'Mini break'), 10, 'tasks'],
              ['focus', 'Pomodoro', 10, 'tasks'],
              ['meal', t('Bữa ăn với Hana', 'Meals with Hana'), 20, 'food'],
              ['check', t('Điểm danh', 'Check in'), 10],
              ['guild', t('Tiếp sức cho hội', 'Support the guild'), 10, 'guild'],
            ].map(([key, name, xp, link]) => (
              <div className="vt-row" key={key}>
                <span>
                  {name} · +{xp} {t('EXP', 'XP')}{' '}
                  <small className="quest-origin">
                    {link ? t('Tự cập nhật', 'Automatic') : t('Tự xác nhận', 'Self-reported')}
                  </small>
                </span>
                <button
                  disabled={busy || done.includes(key)}
                  onClick={() => (link ? (link === 'guild' ? go(4) : navigate(link)) : act('quest', key))}
                >
                  {done.includes(key) ? <PixelIcon name="check" size={13} /> : link ? t('Đi tới', 'Open') : t('Xác nhận', 'Confirm')}
                </button>
              </div>
            ))}
          </article>
          <article>
            <h3>{t('Nhịp sống', 'Daily rhythm')}</h3>
            <p>
              {t(
                '3 năng lượng mỗi ngày. Hoàn thành lịch tập hoặc ngày nghỉ thêm 2, nghỉ vận động thêm 1. Tối đa 5. Hoàn thành 4 nhiệm vụ bất kỳ để ghi nhận một ngày.',
                'Start with 3 energy. Plans or scheduled rest add 2, movement breaks add 1. Cap 5. Any four quests count as a day.',
              )}
            </p>
            {button(
              t('Rương ngày · 15 xu + 3 gỗ', 'Daily chest · 15 coins + 3 wood'),
              'chest',
              '',
              done.length < 4 || p.chest,
            )}
            <h3>
              {t('Tuần này', 'This week')} · {p.days.length}/4
            </h3>
            <p>
              {t(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])
                .map((d, n) => (p.days.includes(n) ? '✓' : d))
                .join('  ')}
            </p>
            {button(<>{t('Rương tuần', 'Weekly chest')} · 50 <PixelIcon name="coin" size={12} /></>, 'weekly', '', p.days.length < 4 || p.weekly)}
            <p>
              {t('Mùa', 'Season')} {p.season} · {p.seasonDays}/12
            </p>
            {button(
              <>{t('Danh hiệu mùa', 'Season title')} · 100 <PixelIcon name="coin" size={12} /></>,
              'season',
              '',
              p.seasonDays < 12 || p.seasonClaim,
            )}
          </article>
        </div>
      )}
      {tab === 2 && (
        <div className="vt-grid">
          <article>
            <div className="vt-keeper-head">
              <h3 className="vt-inline-stat">
                {name}{p.job && ' · ' + jobName(p.job)} · <PixelIcon name="star" size={15} /> {p.prestige}
              </h3>
              <div className="vt-keeper-badges">
                <span className="vt-cp-badge" title={t('Sức mạnh chiến đấu (CP)', 'Combat Power (CP)')}>
                  <PixelIcon name="sword" size={13} /> CP {myPower}
                </span>
                <span className="vt-streak-badge" title={t('Chuỗi ngày kế hoạch tốt nhất', 'Best daily plan streak')}>
                  <PixelIcon name="flame" size={13} /> {p.bestStreak || 0}
                </span>
                {equippedWeapon && (
                  <span
                    className="vt-equipped-weapon-pill"
                    style={{ '--weapon-accent': equippedWeapon.accent }}
                  >
                    <PixelIcon name="sparkles" size={12} /> {equippedWeapon.weaponName}
                  </span>
                )}
              </div>
            </div>
            <div className="vt-wardrobe">
              <Hero playerName={name} items={items} portrait />
              {userId && (
                <button onClick={() => navigate('shop')}>{t('Đổi trang phục', 'Change outfit')}</button>
              )}
            </div>
            <div className="vt-stat-strip">
              <span><PixelIcon name="heart" size={14} /> {stats.hp} HP</span>
              <span><PixelIcon name="sword" size={14} /> {stats.attack} ATK</span>
              <span><PixelIcon name="shield" size={14} /> {stats.defense} DEF</span>
              <span><PixelIcon name="sparkles" size={14} /> {stats.skill} SKL</span>
            </div>
            <p>
              {t(
                'Chọn nghề ở cấp 5, mở kỹ năng ở cấp 8. Chỉ đổi trang bị và nghề ngoài trận.',
                'Choose a class at 5, unlock skills at 8. Change gear and class outside battles.',
              )}
            </p>
            {jobs.map((j, n) =>
              button(
                classes[n] +
                  ' · ' +
                  t(
                    ['Cường công', 'Tạo khiên', 'Hồi máu', 'Phá giáp', 'Chí mạng lượt lẻ'],
                    ['Power strike', 'Shield', 'Heal', 'Pierce', 'Odd-turn crit'],
                  )[n],
                'job',
                j,
                lv < 5 || b,
                p.job === j,
              ),
            )}
            <h3>{t('Chuyên môn', 'Specialty')} · Lv 20</h3>
            {button(<><span>+6</span> <PixelIcon name="sword" size={13} /></>, 'path', 'power', lv < 20 || b, p.path === 'power')}
            {button('+20 HP', 'path', 'ward', lv < 20 || b, p.path === 'ward')}
            <h3>{t('Thành tựu', 'Achievements')}</h3>
            {Object.entries({
              first: t('Thắng trận đầu', 'First win'),
              steady: t('Rương tuần', 'Weekly chest'),
              collector: t('Đủ năm bạn đồng hành', 'All five companions'),
              hero: t('Phá đảo Phần I', 'Act I complete'),
              dawn: t('Bình minh cả thung lũng (Phần II)', 'Valley dawn (Act II)'),
              chronicler: t('Lưu giữ 5 ký ức mẹ', 'Keeper of 5 memories'),
              legend: t('Huyền thoại', 'Legend'),
              builder: t('Xây làng', 'Builder'),
              explorer: t('Nhà thám hiểm làng', 'Village explorer'),
              secret_keeper: t('Người giữ bí khí', 'Secret weapon keeper'),
            }).map(([k, name]) => (
              <p key={k} className="vt-inline-stat">
                <span className={`vt-mark${p.trophies.includes(k) ? ' is-done' : ''}`} aria-hidden="true">
                  {p.trophies.includes(k) && <PixelIcon name="check" size={11} />}
                </span>
                {name}
              </p>
            ))}
            {p.titles.map((k) => button(title(k), 'title', k, b, p.title === k))}
          </article>
          <article>
            <h3>{t('Bảo vật · Tiệm Milo', 'Relics · Milo’s shop')}</h3>
            <p>
              {t(
                'Mỗi bậc +2 công và kỹ năng. Từ bậc 2 tăng thủ, bậc 3 nhân đôi đòn thứ tư, bậc 4 thêm sức mạnh kỹ năng. Hào quang chỉ đổi ngoại hình.',
                'Each tier adds 2 attack and skill. Tier 2 adds defense, 3 doubles every fourth hit, 4 boosts skills. Aura is cosmetic.',
              )}
            </p>
            {t(
              ['Đồng', 'Ngọc', 'Lam', 'Tử tinh', 'Hoàng kim'],
              ['Bronze', 'Jade', 'Azure', 'Amethyst', 'Gold'],
            ).map((name, n) => (
              <div key={name} className="vt-row">
                <b>{name}</b>
                {p.loot.includes(n) ? (
                  <div>
                    {button(t('Đeo', 'Equip'), 'gear', n, b, p.gear === n)}
                    {button(t('Hào quang', 'Aura'), 'skin', n, b, p.skin === n)}
                  </div>
                ) : (
                  button(
                    <>{(80 - 5 * g.village.market) * n} <PixelIcon name="coin" size={12} /></>,
                    'buy',
                    n,
                    game.coins < (80 - 5 * g.village.market) * n,
                  )
                )}
              </div>
            ))}
            {button(
              <>{t('Rèn', 'Forge')} +{p.rank}/10 · Lv 15 · {50 + p.rank * 10 - g.village.forge * 5} <PixelIcon name="coin" size={12} /></>,
              'upgrade',
              '',
              lv < 15 || p.rank >= 10 || b || game.coins < 50 + p.rank * 10 - g.village.forge * 5,
            )}
          </article>
          <article className="vt-armory-panel">
            <div className="vt-armory-head">
              <div>
                <small>{t('KHO BÍ KHÍ THUNG LŨNG', 'VALLEY SECRET ARMORY')}</small>
                <h3>{t('Kho Bí Khí', 'Secret Weapons')}</h3>
              </div>
              <span className="vt-guild-pill vt-guild-pill-gold">
                <PixelIcon name="sparkles" size={13} /> {(p.weapons || []).length}/{secretList.length} {t('đã sở hữu', 'owned')}
              </span>
            </div>
            {(p.weapons || []).length >= secretList.length && (
              <div className="vt-relic-convergence" role="status">
                <div className="vt-relic-convergence-head">
                  <span className="vt-relic-convergence-seal" aria-hidden="true">
                    <PixelIcon name="trophy" size={20} />
                  </span>
                  <div>
                    <small>{t('ẤN CHỨNG HOÀN TẤT · 4/4 THẦN KHÍ', 'CONVERGENCE COMPLETE · 4/4 RELICS')}</small>
                    <h4>{mythos.convergenceTitle}</h4>
                  </div>
                </div>
                <p>{mythos.convergenceText}</p>
              </div>
            )}
            <div className={'vt-relic-mythos' + (mythosOpen ? ' is-open' : '')}>
              <button
                type="button"
                className="vt-relic-mythos-toggle"
                aria-expanded={mythosOpen}
                onClick={() => setMythosOpen((open) => !open)}
              >
                <div className="vt-relic-mythos-title">
                  <span className="vt-relic-mythos-icon" aria-hidden="true">
                    <PixelIcon name="book" size={18} />
                  </span>
                  <div>
                    <small>{mythos.subtitle}</small>
                    <strong>{mythos.title}</strong>
                  </div>
                </div>
                <span className="vt-relic-mythos-chevron">
                  {mythosOpen ? t('Thu gọn ▲', 'Collapse ▲') : t('Đọc biên niên ▼', 'Read mythos ▼')}
                </span>
              </button>
              {mythosOpen && (
                <div className="vt-relic-mythos-body">
                  <p className="vt-relic-prologue">{mythos.prologue}</p>
                  {mythos.tabletsIntro && (
                    <p className="vt-relic-tablets-intro">{mythos.tabletsIntro}</p>
                  )}
                  <div className="vt-relic-prophecy">
                    <small className="vt-inline-stat">
                      <PixelIcon name="sparkles" size={13} /> {mythos.prophecyTitle}
                    </small>
                    <blockquote>{mythos.prophecy}</blockquote>
                  </div>
                </div>
              )}
            </div>
            <div className="vt-armory-grid">
              {secretList.map((item) => {
                const state = p.secrets?.[item.id] || '';
                const owned = (p.weapons || []).includes(item.weaponId);
                const equipped = owned && p.weapon === item.weaponId;
                const discovered = Boolean(state) || owned;
                const condResults = item.conditions.map((c) => {
                  const cur = c.value(game);
                  return { ...c, cur, met: cur >= c.target };
                });
                const allMet = condResults.every((c) => c.met);
                const rank = owned ? 3 : (state === 'unlocked' || (discovered && allMet)) ? 2 : discovered ? 1 : 0;
                const canAfford = game.coins >= item.costCoins && (p.wood || 0) >= item.costWood;
                const statusKey = equipped
                  ? 'equipped'
                  : owned
                    ? 'owned'
                    : state === 'unlocked' || (discovered && allMet)
                      ? 'unlocked'
                      : discovered
                        ? 'found'
                        : 'hidden';
                const statusLabel = equipped
                  ? t('Đang trang bị', 'Equipped')
                  : owned
                    ? t('Đã sở hữu', 'Owned')
                    : statusKey === 'unlocked'
                      ? t('Sẵn sàng rèn', 'Ready')
                      : statusKey === 'found'
                        ? t('Đã phát hiện', 'Discovered')
                        : t('Bí ẩn', 'Hidden');
                const isChronicleOpen = activeRelicId === item.id;
                return (
                  <div
                    key={item.id}
                    className={'vt-weapon-card is-' + statusKey + (isChronicleOpen ? ' is-chronicle-open' : '')}
                    style={{ '--weapon-accent': item.accent }}
                  >
                    <div className="vt-weapon-top">
                      <div className="vt-relic-card-mark">
                        <div className="vt-weapon-emblem" aria-hidden="true">
                          {discovered ? <PixelIcon name="sword" size={20} /> : '?'}
                        </div>
                        {item.roman && (
                          <span className="vt-relic-roman" aria-label={t('Thần khí số', 'Relic numeral') + ' ' + item.roman}>
                            {item.roman}
                          </span>
                        )}
                      </div>
                      <span className={'vt-weapon-state is-' + statusKey}>{statusLabel}</span>
                    </div>
                    {!discovered ? (
                      <>
                        <h4>???</h4>
                        {item.epithet && <p className="vt-relic-epithet">{item.epithet}</p>}
                        <blockquote className="vt-relic-riddle">
                          {item.sealRiddle}
                        </blockquote>
                      </>
                    ) : (
                      <>
                        <h4>{item.weaponName}</h4>
                        {item.epithet && <p className="vt-relic-epithet">{item.epithet}</p>}
                        <p className="vt-weapon-stats">{item.statsLabel}</p>
                        <ul className="vt-weapon-conds">
                          {condResults.map((c) => (
                            <li key={c.key} className={c.met ? 'is-met' : ''}>
                              <span className="vt-inline-stat">
                                <span className={`vt-mark${c.met ? ' is-done' : ''}`} aria-hidden="true">
                                  {c.met && <PixelIcon name="check" size={10} />}
                                </span>
                                {c.label}
                              </span>
                              <span>
                                {Math.min(c.cur, c.target)}/{c.target}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {!owned && (
                          <div className="vt-weapon-cost vt-inline-stat">
                            {item.costCoins} <PixelIcon name="coin" size={12} /> · {item.costWood} <PixelIcon name="wood" size={12} />
                          </div>
                        )}
                      </>
                    )}
                    <div className="vt-relic-card-actions">
                      {discovered && (
                        owned
                          ? button(
                              equipped ? t('Tháo trang bị', 'Unequip') : t('Trang bị', 'Equip'),
                              'weapon',
                              equipped ? '' : item.weaponId,
                              b,
                              equipped,
                            )
                          : statusKey === 'unlocked'
                            ? button(
                                state === 'unlocked'
                                  ? t('Rèn & mua', 'Acquire')
                                  : t('Mở khóa & mua', 'Unlock & buy'),
                                'buyWeapon',
                                item.weaponId,
                                b || !canAfford,
                                canAfford && !b,
                              )
                            : (
                              <button disabled>
                                {t('Chưa đủ điều kiện', 'Wellness goals pending')}
                              </button>
                            )
                      )}
                      <button
                        type="button"
                        className={'vt-relic-toggle' + (isChronicleOpen ? ' is-open' : '')}
                        aria-expanded={isChronicleOpen}
                        onClick={() => setActiveRelicId((prev) => (prev === item.id ? '' : item.id))}
                      >
                        <PixelIcon name="scroll" size={13} />{' '}
                        {isChronicleOpen
                          ? t('Đóng truyền thuyết', 'Close chronicle')
                          : `${t('Truyền thuyết', 'Chronicle')} (${rank}/3)`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            {(() => {
              const relic = secretList.find((s) => s.id === activeRelicId);
              if (!relic) return null;
              const state = p.secrets?.[relic.id] || '';
              const owned = (p.weapons || []).includes(relic.weaponId);
              const equipped = owned && p.weapon === relic.weaponId;
              const discovered = Boolean(state) || owned;
              const allMet = relic.conditions.every((c) => c.value(game) >= c.target);
              const rank = owned ? 3 : (state === 'unlocked' || (discovered && allMet)) ? 2 : discovered ? 1 : 0;
              const statusKey = equipped
                ? 'equipped'
                : owned
                  ? 'owned'
                  : state === 'unlocked' || (discovered && allMet)
                    ? 'unlocked'
                    : discovered
                      ? 'found'
                      : 'hidden';
              const statusLabel = equipped
                ? t('Đang trang bị', 'Equipped')
                : owned
                  ? t('Đã sở hữu', 'Owned')
                  : statusKey === 'unlocked'
                    ? t('Sẵn sàng rèn', 'Ready')
                    : statusKey === 'found'
                      ? t('Đã phát hiện', 'Discovered')
                      : t('Bí ẩn', 'Hidden');
              const unlockHints = {
                found: t(
                  'Hãy lần theo bia đá và tia sáng quanh thung lũng để phát hiện thần khí này (Mở khi Phát hiện).',
                  'Follow carved stones and faint glints around the valley to find this relic (Unlocks at Discovered).',
                ),
                unlocked: t(
                  'Hoàn thành mọi điều kiện rèn luyện của bí khí để giải ấn chương ký ức này (Mở khi Sẵn sàng rèn).',
                  'Complete every wellness goal for this relic to unseal this chapter (Unlocks at Ready).',
                ),
                owned: t(
                  'Rèn và sở hữu bí khí tại Kho Bí Khí để mở toàn bộ chương kết (Mở khi Sở hữu).',
                  'Forge and claim this relic in the Armory to unveil its final chapter (Unlocks at Owned).',
                ),
              };
              return (
                <div
                  className={'vt-relic-chronicle is-' + statusKey}
                  style={{ '--weapon-accent': relic.accent }}
                  role="region"
                  aria-label={t('Truyền thuyết thần khí', 'Relic chronicle')}
                >
                  <div className="vt-relic-chronicle-head">
                    <div className="vt-relic-chronicle-id">
                      <span className="vt-relic-chronicle-roman" aria-hidden="true">
                        {relic.roman}
                      </span>
                      <div>
                        <small>{relic.epithet}</small>
                        <h4>
                          {discovered ? relic.weaponName : '???'}
                        </h4>
                      </div>
                    </div>
                    <div className="vt-relic-chronicle-controls">
                      <span className={'vt-weapon-state is-' + statusKey}>{statusLabel}</span>
                      <button
                        type="button"
                        className="vt-relic-close"
                        aria-label={t('Đóng bảng truyền thuyết', 'Close chronicle panel')}
                        onClick={() => setActiveRelicId('')}
                      >
                        <PixelIcon name="cross" size={13} /> {t('Đóng', 'Close')}
                      </button>
                    </div>
                  </div>

                  <div className="vt-relic-chronicle-riddle">
                    <small className="vt-inline-stat">
                      <PixelIcon name="sparkles" size={12} /> {t('Bia cổ giải ấn', 'Carved seal riddle')}
                    </small>
                    <p>{relic.sealRiddle}</p>
                  </div>

                  {discovered && (relic.era || relic.maker) && (
                    <div className="vt-relic-meta">
                      {relic.era && (
                        <div className="vt-relic-meta-item">
                          <small>{t('Niên đại', 'Era')}</small>
                          <strong>{relic.era}</strong>
                        </div>
                      )}
                      {relic.maker && (
                        <div className="vt-relic-meta-item">
                          <small>{t('Người rèn', 'Maker')}</small>
                          <strong>{relic.maker}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  {discovered && relic.quote && (
                    <blockquote className="vt-relic-quote">
                      {relic.quote}
                    </blockquote>
                  )}

                  <div className="vt-relic-chapters-wrap">
                    <div className="vt-relic-chapters-head">
                      <small>{t('BIÊN NIÊN BA CHƯƠNG', 'THREE-ACT CHRONICLE')}</small>
                      <span className="vt-relic-rank-pill">
                        {t('Đã giải ấn', 'Unsealed')}: {rank}/{(relic.chapters || []).length || 3}
                      </span>
                    </div>
                    <div className="vt-relic-chapters">
                      {(relic.chapters || []).map((ch) => {
                        const chUnlocked =
                          (ch.unlockAt === 'found' && rank >= 1) ||
                          (ch.unlockAt === 'unlocked' && rank >= 2) ||
                          (ch.unlockAt === 'owned' && rank >= 3);
                        return (
                          <div
                            key={ch.id}
                            className={'vt-relic-chapter' + (chUnlocked ? ' is-unlocked' : ' is-sealed')}
                          >
                            <div className="vt-relic-chapter-top">
                              <span className="vt-relic-chapter-act">{ch.act}</span>
                              <span className={'vt-relic-chapter-badge' + (chUnlocked ? ' is-open' : '')}>
                                {chUnlocked
                                  ? <><PixelIcon name="check" size={11} /> {t('Đã mở', 'Unsealed')}</>
                                  : <><PixelIcon name="key" size={11} /> {t('Niêm phong', 'Sealed')}</>}
                              </span>
                            </div>
                            <h5>{chUnlocked ? ch.title : t('Chương đang bị niêm phong', 'Sealed Chapter')}</h5>
                            <p>
                              {chUnlocked
                                ? ch.text
                                : unlockHints[ch.unlockAt] || unlockHints.found}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {discovered && relic.witness && (
                    <div className="vt-relic-witness">
                      <small className="vt-inline-stat">
                        <PixelIcon name="lantern" size={13} /> {t('Lời thì thầm nhân chứng', 'Witness whisper')} · {relic.witness.npc}
                      </small>
                      <p>{relic.witness.line}</p>
                    </div>
                  )}
                </div>
              );
            })()}
          </article>
        </div>
      )}
      {tab === 3 && (
        <article>
          <h3>
            {lv < 3
              ? t('Trứng nở ở cấp 3', 'Egg hatches at level 3')
              : lv < 15
                ? t('Ấu thú', 'Hatchling')
                : lv < 30
                  ? t('Trưởng thành', 'Adult')
                  : t('Thần thú', 'Guardian')}
          </h3>
          <div className="vt-map">
            {pets.map((name, n) => (
              <button
                key={name}
                disabled={!p.pets.includes(name) || !!p.trip || !!b || busy}
                className={p.pet === name ? 'chosen' : ''}
                onClick={() => act('pet', name)}
              >
                <Pet name={name} />
                <b>{pLore[name]?.name || name.toUpperCase()}</b>
                <p>{petBonus[n]}</p>
                {p.pets.includes(name) && pLore[name]?.note && <small>{pLore[name].note}</small>}
              </button>
            ))}
          </div>
          {result === 'trip' && !p.trip && (
            <p className="vt-note">{postcards[(p.wins || 0) % postcards.length]}</p>
          )}
          <p>
            {t(
              'Giải cứu ở màn 8 mỗi chương Phần I (Phần II tặng +3 gỗ và +10 ◉). Đi thám hiểm sẽ tạm ngừng hiệu ứng đến khi đón về từ ngày mai.',
              'Rescue at stage 8 of each Act I chapter (Act II awards +3 wood and +10 ◉). Expeditions pause bonuses until collection from tomorrow.',
            )}
          </p>
          {button(
            p.trip ? <>{t('Đón về', 'Collect')} · 20 <PixelIcon name="coin" size={12} /> + 4 <PixelIcon name="wood" size={12} /></> : t('Đi thám hiểm', 'Send exploring'),
            'trip',
            '',
            b || (!p.pet && !p.trip) || p.trip === game.day,
          )}
        </article>
      )}
      {tab === 4 && (() => {
        const hpMax = g.maximum || 0;
        const hpNow = hpMax ? g.hp : 0;
        const hpPct = hpMax ? Math.max(0, Math.min(100, (hpNow / hpMax) * 100)) : 100;
        const bossDefeated = hpMax > 0 && hpNow <= 0;
        const activePhase = !hpMax || hpNow * 3 > hpMax * 2 ? 1 : hpNow * 3 > hpMax ? 2 : 3;
        const phases = [
          { id: 1, label: t('Pha 1', 'Phase 1'), range: '100–67%', bonus: [0, 4] },
          { id: 2, label: t('Pha 2', 'Phase 2'), range: '66–34%', bonus: [3] },
          { id: 3, label: t('Pha 3', 'Phase 3'), range: '33–0%', bonus: [1, 2] },
        ];
        const currentBonus = phases[activePhase - 1].bonus;
        const playerJobIdx = jobs.indexOf(p.job);
        const playerMatchesBonus = playerJobIdx >= 0 && currentBonus.includes(playerJobIdx);
        const milestones = [75, 50, 25, 0];
        const spirit = Math.max(0, Math.min(100, g.spirit || 0));
        const spiritAtk = Math.floor(spirit / 10);
        const spiritDef = Math.floor(spirit / 25);
        const hasJoined = Boolean((g.board || {})[p.alias]);
        const boardEntries = Object.entries(g.board || {})
          .map(([alias, row]) => {
            const parts = Object.entries(row || {});
            const total = parts.reduce((sum, [, v]) => sum + (Number(v) || 0), 0);
            return { alias, parts, total };
          })
          .sort((a, b) => b.total - a.total);
        const maxBoardTotal = Math.max(1, boardEntries[0]?.total || 1);
        const villageDefs = [
          {
            key: 'hall',
            name: t('Hội quán', 'Guild Hall'),
            perk: t('+5 điểm mỗi lượt hội', '+5 pts per raid turn'),
          },
          {
            key: 'forge',
            name: t('Lò rèn', 'Forge'),
            perk: t('Giảm 5 xu phí rèn', '−5 coins forge cost'),
          },
          {
            key: 'tree',
            name: t('Cây Mẹ', 'Mother Tree'),
            perk: t('+5 HP tối đa', '+5 max HP'),
          },
          {
            key: 'market',
            name: t('Tiệm Milo', 'Milo’s Shop'),
            perk: t('Giảm 5 xu mỗi bậc', '−5 coins per tier'),
          },
          {
            key: 'monument',
            name: t('Tượng đài', 'Monument'),
            perk: t('+2 xu mỗi mốc hội', '+2 coins per milestone'),
          },
        ];
        const readyMilestones = milestones.filter(
          (m) => hasJoined && hpMax > 0 && hpNow * 100 <= hpMax * m && !p.claimed.includes(m),
        );
        const villageTotalLv = villageDefs.reduce((sum, d) => sum + (g.village[d.key] || 0), 0);
        const myTeamKey = rankings?.myTeam ?? game.team ?? null;
        const myAliasKey = rankings?.myAlias ?? p.alias;
        const rosterMap = g.roster || {};
        const fallbackRoster = Object.entries(rosterMap).map(([alias, m]) => ({
          alias,
          power: Number(m?.power) || 0,
          level: Number(m?.level) || 1,
          job: m?.job || '',
          weapon: m?.weapon || '',
          stage: Number(m?.stage) || 0,
          bestStreak: Number(m?.bestStreak) || 0,
        }));
        if (!fallbackRoster.some((m) => m.alias === p.alias)) {
          fallbackRoster.push({
            alias: p.alias,
            power: myPower,
            level: lv,
            job: p.job || '',
            weapon: p.weapon || '',
            stage: p.stage || 0,
            bestStreak: p.bestStreak || 0,
          });
        }
        const myGuildRoster = fallbackRoster.sort((a, z) => z.power - a.power);
        const boardGuildPower = typeof rankings?.myGuildPower === 'number'
          ? rankings.myGuildPower
          : calcGuildPower(myGuildRoster, g);
        const guildRankRows = Array.isArray(rankings?.guilds) && rankings.guilds.length > 0
          ? rankings.guilds
          : [
              {
                team: myTeamKey ?? 'local',
                power: boardGuildPower,
                members: myGuildRoster.length,
                victories: g.victories || 0,
                villageLevel: villageTotalLv,
              },
            ];
        const topKeeperRows = (
          Array.isArray(rankings?.players) && rankings.players.length > 0
            ? rankings.players
            : myGuildRoster.map((m) => ({ ...m, team: myTeamKey ?? 'local' }))
        ).slice(0, 25);
        const maxGuildPow = Math.max(1, guildRankRows[0]?.power || 1);
        const maxRosterPow = Math.max(1, myGuildRoster[0]?.power || 1);
        const maxKeeperPow = Math.max(1, topKeeperRows[0]?.power || 1);
        const usingLiveRankings = Boolean(rankings && (rankings.guilds?.length || rankings.players?.length));
        return (
          <div className="vt-guild-shell">
            {/* Hero Weekly Raid Boss Banner */}
            <article className={'vt-guild-hero' + (bossDefeated ? ' is-cleared' : '')}>
              <div className="vt-guild-hero-head">
                <span className="vt-guild-pill">
                  <PixelIcon name="sword" size={13} /> {t('Tuần từ', 'Week of')} {g.week}
                </span>
                <span className="vt-guild-pill vt-guild-pill-gold">
                  <PixelIcon name="trophy" size={13} /> {t('Đã thắng', 'Wins')}: {g.victories}
                </span>
                {done.includes('guild') && (
                  <span className="vt-guild-pill vt-guild-pill-ok">
                    <PixelIcon name="check" size={13} /> {t('Đã tiếp sức hôm nay', 'Supported today')}
                  </span>
                )}
              </div>

              <div className="vt-guild-hero-grid">
                <BossAuraSprite boss={g.boss} quiet={quiet} />

                <div className="vt-guild-hero-info">
                  <div className="vt-guild-title-block">
                    <small>{t('BÓNG TỐI TRÌ TRỆ · ĐẠI CHIẾN TUẦN', 'SHADOW OF STILLNESS · WEEKLY RAID')}</small>
                    <h3>{chapters[g.boss][1]}</h3>
                  </div>

                  <p className="vt-note vt-guild-lore">{bossLore[g.boss]}</p>

                  {/* Phase 1 / 2 / 3 Indicator & Bonus Class Badges */}
                  <div className="vt-guild-phases" role="group" aria-label={t('Giai đoạn boss', 'Boss phases')}>
                    {phases.map((ph) => {
                      const isActive = !bossDefeated && activePhase === ph.id;
                      return (
                        <div key={ph.id} className={'vt-phase-chip' + (isActive ? ' is-active' : '')}>
                          <div className="vt-phase-head">
                            <strong>{ph.label}</strong>
                            <span>{ph.range}</span>
                          </div>
                          <div className="vt-phase-classes">
                            {ph.bonus.map((clsIdx) => {
                              const isMine = clsIdx === playerJobIdx;
                              return (
                                <span
                                  key={clsIdx}
                                  className={
                                    'vt-class-badge' +
                                    (isActive ? ' is-bonus' : '') +
                                    (isMine && isActive ? ' is-mine' : '')
                                  }
                                >
                                  {isMine && isActive && <PixelIcon name="star" size={11} />}
                                  {classes[clsIdx]}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {playerMatchesBonus && !bossDefeated && (
                    <p className="vt-guild-match-note vt-inline-stat">
                      <PixelIcon name="star" size={13} /> {t(
                        `Nghề ${jobName(p.job)} đang được cộng thêm điểm trong pha này!`,
                        `Your ${jobName(p.job)} class earns bonus points in this phase!`,
                      )}
                    </p>
                  )}
                </div>
              </div>

              {/* 4-Milestone Segmented HP Track */}
              <div className="vt-raid-hp-panel">
                <div className="vt-raid-hp-meta">
                    <span className="vt-raid-hp-label vt-inline-stat">
                    {bossDefeated
                      ? <><PixelIcon name="check" size={13} /> {t('Đã đẩy lùi Bóng Tối tuần này!', 'Weekly Shadow repelled!')}</>
                      : hpMax
                        ? `${hpNow} / ${hpMax} HP (${Math.ceil(hpPct)}%)`
                        : t(
                            'Độ khó theo số người hoạt động khi mở trận',
                            'Scales to active members at first strike',
                          )}
                  </span>
                  <span className="vt-raid-hp-hint">
                    {t('Kế hoạch/nghỉ: 32 ST · Tập trung/giải lao: 12 ST', 'Plan/rest: 32 DMG · Focus/break: 12 DMG')}
                  </span>
                </div>

                <div className="vt-hp-track-wrap">
                  <div className="vt-hp-track">
                    <div
                      className={'vt-hp-fill' + (activePhase === 3 ? ' is-rage' : '')}
                      style={{ width: `${bossDefeated ? 0 : hpPct}%` }}
                    />
                    <span className="vt-hp-divider" style={{ left: '25%' }} aria-hidden="true" />
                    <span className="vt-hp-divider" style={{ left: '50%' }} aria-hidden="true" />
                    <span className="vt-hp-divider" style={{ left: '75%' }} aria-hidden="true" />
                  </div>
                  {milestones.map((m) => {
                    const reached = hpMax > 0 && hpNow * 100 <= hpMax * m;
                    const claimed = p.claimed.includes(m);
                    const state = claimed ? 'claimed' : hasJoined && reached ? 'ready' : 'locked';
                    return (
                      <div
                        key={m}
                        className={'vt-hp-milestone is-' + state}
                        style={{ left: `${m}%` }}
                        title={`${m}% · ${
                          claimed
                            ? t('Đã nhận', 'Claimed')
                            : state === 'ready'
                              ? t('Sẵn sàng nhận!', 'Ready to claim!')
                              : t('Chưa mở khóa', 'Locked')
                        }`}
                      >
                        <div className="vt-hp-chest">
                          <ChestIcon state={state} />
                        </div>
                        <span className="vt-hp-pct">{m}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="vt-guild-ctas">
                <button
                  className="chosen vt-cta-primary"
                  disabled={busy || done.includes('guild') || bossDefeated}
                  onClick={() => act('raid', '')}
                >
                  <PixelIcon name="sword" size={15} /> {done.includes('guild')
                    ? t('Đã tiếp sức hôm nay', 'Supported today')
                    : t('Tiếp sức cho hội', 'Support the guild')}
                </button>
                <button
                  className={readyMilestones.length > 0 ? 'vt-cta-claim is-glow' : 'vt-cta-claim'}
                  disabled={busy || !rewardReady}
                  onClick={() => act('claim', '')}
                >
                  <PixelIcon name="chest" size={15} /> {readyMilestones.length > 0
                    ? `${t('Nhận rương mốc', 'Claim chests')} (${readyMilestones.length})`
                    : t('Nhận rương mốc', 'Claim chests')}
                </button>
                <button className="vt-cta-invite" onClick={() => navigate('team')}>
                  <PixelIcon name="users" size={15} /> {t('Mời đồng đội', 'Invite teammates')}
                </button>
                <button
                  type="button"
                  className="vt-cta-dungeon"
                  onClick={enterDungeon}
                >
                  <PixelIcon name="flame" size={15} /> {t('Vào Hầm Ngục đánh trực tiếp', 'Enter Guild Dungeon')}
                </button>
              </div>
              <p className="vt-guild-subrule">
                {t(
                  'Mỗi người góp một lượt mỗi ngày. Tấn công, tạo khiên và hồi phục đều làm suy yếu lời nguyền.',
                  'One turn per member each day. Damage, shields and healing all weaken the curse.',
                )}
              </p>
            </article>

            {/* Middle Row: Team Spirit Lantern Gauge + Ranked Leaderboard */}
            <div className="vt-guild-mid-grid">
              <article className="vt-spirit-card">
                <div className="vt-spirit-head">
                  <div className="vt-spirit-icon">
                    <LanternIcon />
                  </div>
                  <div>
                    <small>{t('ĐÈN TINH THẦN ĐỒNG ĐỘI', 'TEAM SPIRIT LANTERN')}</small>
                    <h3>{t('Sức mạnh cộng hưởng', 'Shared Resolve')}</h3>
                  </div>
                  <div className="vt-spirit-score">
                    <strong>{spirit}</strong>
                    <span>/100</span>
                  </div>
                </div>

                <div className="vt-spirit-meter" role="progressbar" aria-valuenow={spirit} aria-valuemin={0} aria-valuemax={100}>
                  <div className="vt-spirit-fill" style={{ width: `${spirit}%` }} />
                  <span className="vt-spirit-tick" style={{ left: '25%' }} aria-hidden="true" />
                  <span className="vt-spirit-tick" style={{ left: '50%' }} aria-hidden="true" />
                  <span className="vt-spirit-tick" style={{ left: '75%' }} aria-hidden="true" />
                </div>

                <div className="vt-spirit-bonuses">
                  <div className="vt-bonus-chip">
                    <span className="vt-bonus-icon"><PixelIcon name="sword" size={18} /></span>
                    <div>
                      <strong>+{spiritAtk} ATK</strong>
                      <small>{t('Mỗi 10 tinh thần', 'Per 10 spirit')}</small>
                    </div>
                  </div>
                  <div className="vt-bonus-chip">
                    <span className="vt-bonus-icon"><PixelIcon name="shield" size={18} /></span>
                    <div>
                      <strong>+{spiritDef} DEF</strong>
                      <small>{t('Mỗi 25 tinh thần', 'Per 25 spirit')}</small>
                    </div>
                  </div>
                </div>

                <p className="vt-spirit-desc">
                  {t(
                    'Chỉ số cộng thêm này áp dụng trực tiếp khi bạn bước vào Sự kiện tuần tại mục Thử thách.',
                    'These live bonuses apply directly inside the Weekly Event in the Trials tab.',
                  )}
                </p>

                <button className="chosen vt-spirit-cta" onClick={() => go(5)}>
                  <PixelIcon name="sparkles" size={14} /> {t('Tham gia sự kiện tuần', 'Join weekly event')}
                </button>
              </article>

              <article className="vt-board-card">
                <div className="vt-board-head">
                  <div>
                    <small>{t('BẢNG XẾP HẠNG ẨN DANH', 'ANONYMOUS LEADERBOARD')}</small>
                    <h3>{t('Chiến công tuần này', 'Weekly Contributions')}</h3>
                  </div>
                  <span className="vt-guild-pill">
                    {boardEntries.length} {t('đồng đội', 'allies')}
                  </span>
                </div>

                {boardEntries.length === 0 ? (
                  <p className="vt-board-empty">
                    {t(
                      'Chưa có lượt đóng góp nào trong tuần. Hãy tiếp sức để thắp sáng ngọn đèn đầu tiên!',
                      'No contributions yet this week. Support the guild to light the first lantern!',
                    )}
                  </p>
                ) : (
                  <ol className="vt-board-list">
                    {boardEntries.map(({ alias, parts, total }, idx) => {
                      const rank = idx + 1;
                      const isSelf = alias === p.alias;
                      const fillPct = Math.max(6, (total / maxBoardTotal) * 100);
                      const rankClass = rank <= 3 ? ' rank-' + rank : '';
                      return (
                        <li key={alias} className={'vt-board-row' + rankClass + (isSelf ? ' is-self' : '')}>
                          <div className="vt-board-fill" style={{ width: `${fillPct}%` }} aria-hidden="true" />
                          <span className={'vt-rank-badge' + rankClass}>
                            {rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `#${rank}`}
                          </span>
                          <div className="vt-board-body">
                            <div className="vt-board-name">
                              <strong>{isSelf ? t('Bạn', 'You') : '#' + alias}</strong>
                              {isSelf && <span className="vt-self-tag">#{alias}</span>}
                            </div>
                            <div className="vt-board-classes">
                              {parts.map(([k, v]) => (
                                <span key={k} className="vt-mini-class-pill">
                                  {jobName(k) || k} +{v}
                                </span>
                              ))}
                            </div>
                          </div>
                          <span className="vt-board-total">+{total}</span>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <p className="vt-board-privacy">
                  {t('Chỉ hiển thị bí danh ẩn danh và điểm trò chơi.', 'Shows anonymous aliases and game points only.')}
                </p>
              </article>
            </div>

            {/* Power Comparison Board (Guilds / My Guild / Top Keepers) */}
            <article className="vt-power-panel">
              <div className="vt-power-head">
                <div>
                  <small>{t('SO SÁNH SỨC MẠNH ẨN DANH', 'ANONYMOUS POWER RANKINGS')}</small>
                  <h3>{t('Bảng So Sánh Sức Mạnh', 'Power Comparison Board')}</h3>
                </div>
                <div className="vt-power-summary">
                  <span className="vt-cp-badge">
                    <PixelIcon name="sword" size={13} /> {t('CP của bạn', 'Your CP')}: {typeof rankings?.myPower === 'number' ? rankings.myPower : myPower}
                  </span>
                  <span className="vt-guild-pill vt-guild-pill-gold">
                    <PixelIcon name="trophy" size={13} /> {t('Sức mạnh Hội', 'Guild CP')}: {boardGuildPower}
                  </span>
                  <button
                    type="button"
                    className="vt-power-refresh"
                    disabled={rankLoading}
                    onClick={() => setRankTick((n) => n + 1)}
                    aria-label={t('Làm mới bảng xếp hạng', 'Refresh rankings')}
                  >
                    <PixelIcon name="refresh" size={15} />
                  </button>
                </div>
              </div>

              <div className="vt-power-tabs" role="tablist" aria-label={t('Chế độ xem bảng sức mạnh', 'Power board views')}>
                {[
                  ['guilds', t('Sức mạnh Hội', 'Guilds')],
                  ['roster', t('Trong Hội', 'My Guild')],
                  ['players', t('Toàn Làng', 'Top Keepers')],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={rankTab === key}
                    className={rankTab === key ? 'is-active' : ''}
                    onClick={() => setRankTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {rankTab === 'guilds' && (
                <ol className="vt-power-list">
                  {guildRankRows.map((row, idx) => {
                    const rank = idx + 1;
                    const rankClass = rank <= 3 ? ' rank-' + rank : '';
                    const isMine = myTeamKey !== null && String(row.team) === String(myTeamKey);
                    const isLocalOnly = row.team === 'local';
                    const fillPct = Math.max(6, ((Number(row.power) || 0) / maxGuildPow) * 100);
                    return (
                      <li
                        key={'g-' + row.team}
                        className={'vt-power-row' + rankClass + (isMine || isLocalOnly ? ' is-self' : '')}
                      >
                        <div className="vt-power-fill" style={{ width: `${fillPct}%` }} aria-hidden="true" />
                        <span className={'vt-rank-badge' + rankClass}>
                          {rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `#${rank}`}
                        </span>
                        <div className="vt-power-body">
                          <div className="vt-power-title">
                            <strong>
                              {isLocalOnly
                                ? t('Hội của bạn', 'Your guild')
                                : `${t('Hội', 'Guild')} #${row.team}`}
                            </strong>
                            {isMine && !isLocalOnly && (
                              <span className="vt-power-mine-tag">{t('Hội của bạn', 'Your guild')}</span>
                            )}
                          </div>
                          <div className="vt-power-meta">
                            <span className="vt-power-meta-chip">
                              <PixelIcon name="users" size={12} /> {row.members || 0} {t('thành viên', 'members')}
                            </span>
                            <span className="vt-power-meta-chip">
                              <PixelIcon name="trophy" size={12} /> {row.victories || 0} {t('thắng', 'wins')}
                            </span>
                            <span className="vt-power-meta-chip">
                              <PixelIcon name="house" size={12} /> Lv {row.villageLevel || 0}
                            </span>
                          </div>
                        </div>
                        <div className="vt-power-score">
                          <strong>{Number(row.power) || 0}</strong>
                          <small>CP</small>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {rankTab === 'roster' && (
                <ol className="vt-power-list">
                  {myGuildRoster.map((row, idx) => {
                    const rank = idx + 1;
                    const rankClass = rank <= 3 ? ' rank-' + rank : '';
                    const isSelf = row.alias === myAliasKey || row.alias === p.alias;
                    const fillPct = Math.max(6, ((Number(row.power) || 0) / maxRosterPow) * 100);
                    const wMeta = row.weapon ? weaponsById[row.weapon] : null;
                    return (
                      <li
                        key={'r-' + row.alias}
                        className={'vt-power-row' + rankClass + (isSelf ? ' is-self' : '')}
                      >
                        <div className="vt-power-fill" style={{ width: `${fillPct}%` }} aria-hidden="true" />
                        <span className={'vt-rank-badge' + rankClass}>
                          {rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `#${rank}`}
                        </span>
                        <div className="vt-power-body">
                          <div className="vt-power-title">
                            <strong>#{row.alias}</strong>
                            {isSelf && <span className="vt-power-mine-tag">{t('Bạn', 'You')}</span>}
                            {wMeta && (
                              <span
                                className="vt-power-weapon-glyph"
                                style={{ '--weapon-accent': wMeta.accent }}
                                title={wMeta.weaponName}
                              >
                                {wMeta.glyph}
                              </span>
                            )}
                          </div>
                          <div className="vt-power-meta">
                            <span className="vt-power-meta-chip">Lv {row.level || 1}</span>
                            {row.job && (
                              <span className="vt-power-meta-chip">{jobName(row.job) || row.job}</span>
                            )}
                            <span className="vt-power-meta-chip"><PixelIcon name="flame" size={11} /> {row.bestStreak || 0}</span>
                          </div>
                        </div>
                        <div className="vt-power-score">
                          <strong>{Number(row.power) || 0}</strong>
                          <small>CP</small>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {rankTab === 'players' && (
                <ol className="vt-power-list">
                  {topKeeperRows.map((row, idx) => {
                    const rank = idx + 1;
                    const rankClass = rank <= 3 ? ' rank-' + rank : '';
                    const isSelf = row.alias === myAliasKey || row.alias === p.alias;
                    const fillPct = Math.max(6, ((Number(row.power) || 0) / maxKeeperPow) * 100);
                    const wMeta = row.weapon ? weaponsById[row.weapon] : null;
                    return (
                      <li
                        key={'p-' + row.team + '-' + row.alias}
                        className={'vt-power-row' + rankClass + (isSelf ? ' is-self' : '')}
                      >
                        <div className="vt-power-fill" style={{ width: `${fillPct}%` }} aria-hidden="true" />
                        <span className={'vt-rank-badge' + rankClass}>
                          {rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `#${rank}`}
                        </span>
                        <div className="vt-power-body">
                          <div className="vt-power-title">
                            <strong>#{row.alias}</strong>
                            {isSelf && <span className="vt-power-mine-tag">{t('Bạn', 'You')}</span>}
                            {row.team !== undefined && row.team !== null && row.team !== 'local' && (
                              <span className="vt-power-team-tag">
                                {t('Hội', 'Guild')} #{row.team}
                              </span>
                            )}
                            {wMeta && (
                              <span
                                className="vt-power-weapon-glyph"
                                style={{ '--weapon-accent': wMeta.accent }}
                                title={wMeta.weaponName}
                              >
                                {wMeta.glyph}
                              </span>
                            )}
                          </div>
                          <div className="vt-power-meta">
                            <span className="vt-power-meta-chip">Lv {row.level || 1}</span>
                            {row.job && (
                              <span className="vt-power-meta-chip">{jobName(row.job) || row.job}</span>
                            )}
                            <span className="vt-power-meta-chip"><PixelIcon name="flame" size={11} /> {row.bestStreak || 0}</span>
                          </div>
                        </div>
                        <div className="vt-power-score">
                          <strong>{Number(row.power) || 0}</strong>
                          <small>CP</small>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <p className="vt-power-status">
                {rankLoading
                  ? t('Đang cập nhật bảng xếp hạng…', 'Refreshing rankings…')
                  : usingLiveRankings
                    ? t(
                        'Chỉ hiển thị bí danh ẩn danh, mã hội và chỉ số trò chơi — không chứa thông tin cá nhân hay y tế.',
                        'Anonymous aliases, guild IDs, and game power only — zero personal or medical data.',
                      )
                    : t(
                        'Đang hiển thị dữ liệu cục bộ của hội bạn (chỉ bí danh ẩn danh và chỉ số trò chơi).',
                        'Showing your guild’s local snapshot (anonymous aliases and game stats only).',
                      )}
              </p>
            </article>

            {/* 5-Card Lantern Village Upgrades Grid */}
            <article className="vt-village-panel">
              <div className="vt-village-head">
                <div>
                  <small>{t('KIẾN THIẾT HỘI QUÁN', 'VILLAGE UPGRADES')}</small>
                  <h3>{t('Làng Ánh Đèn', 'Lantern Village')}</h3>
                </div>
                <div className="vt-village-wallet">
                  <span className="vt-wood-badge"><PixelIcon name="wood" size={15} /> {p.wood} {t('gỗ', 'wood')}</span>
                  <span className={'vt-guild-pill' + (p.donated ? ' vt-guild-pill-ok' : '')}>
                    {p.donated
                      ? <><PixelIcon name="check" size={13} /> {t('Đã góp hôm nay', 'Donated today')}</>
                      : t('Còn 1 lượt góp/ngày', '1 donation ready')}
                  </span>
                </div>
              </div>

              <p className="vt-village-rule">
                {t(
                  'Góp 3 gỗ mỗi ngày một lần. Thắng trận nhận 1 gỗ, tiếp sức hội nhận 2 gỗ.',
                  'Donate 3 wood once daily. Win for 1 wood, support for 2.',
                )}
              </p>

              <div className="vt-village-grid">
                {villageDefs.map(({ key, name, perk }) => {
                  const level = g.village[key] || 0;
                  const isMax = level >= 5;
                  const cantDonate = busy || p.donated || p.wood < 3 || isMax;
                  return (
                    <div key={key} className={'vt-village-card' + (isMax ? ' is-max' : '')}>
                      <div className="vt-village-card-top">
                        <div className="vt-village-emblem">
                          <VillageGlyph id={key} />
                        </div>
                        <span className="vt-village-lvl">
                          {isMax ? 'MAX' : `Lv ${level}/5`}
                        </span>
                      </div>
                      <h4>{name}</h4>
                      <p className="vt-village-perk">{perk}</p>
                      <div className="vt-level-pips" aria-label={`${level}/5`}>
                        {[1, 2, 3, 4, 5].map((pip) => (
                          <span key={pip} className={pip <= level ? 'is-lit' : ''} />
                        ))}
                      </div>
                      <button
                        className={!cantDonate ? 'chosen' : ''}
                        disabled={cantDonate}
                        onClick={() => act('build', key)}
                      >
                        {isMax
                          ? <><PixelIcon name="check" size={13} /> {t('Hoàn thành', 'Maxed')}</>
                          : p.donated
                            ? t('Chờ ngày mai', 'Come back tomorrow')
                            : <>{t('Góp 3', 'Donate 3')} <PixelIcon name="wood" size={13} /></>}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          </div>
        );
      })()}
      {tab === 5 && (
        <article>
          <div className="vt-trial-dungeon-banner">
            <div className="vt-trial-dungeon-copy">
              <small>{t('HẦM NGỤC HỘI QUÁN · TRỰC CHIẾN', 'GUILD RAID DUNGEON · LIVE COMBAT')}</small>
              <strong>{t('Bước thẳng vào Hầm Ngục Đá Khắc', 'Descend into the Carved-Stone Dungeon')}</strong>
              <p>
                {t(
                  'Đối đầu trực tiếp với Boss Tuần, Hang Rễ Cổ và Người Giữ Đèn ngay trong bản đồ thế giới.',
                  'Face the Weekly Boss, Root Cavern, and First Keeper directly inside the world dungeon.',
                )}
              </p>
            </div>
            <button
              type="button"
              className="vt-cta-dungeon"
              onClick={enterDungeon}
            >
              <PixelIcon name="flame" size={15} /> {t('Vào Hầm Ngục đánh trực tiếp', 'Enter Guild Dungeon')}
            </button>
          </div>
          <p>{t('Sức mạnh hội trong sự kiện tuần', 'Weekly event guild bonus')} · +{Math.floor((g.spirit||0)/10)} ATK · +{Math.floor((g.spirit||0)/25)} DEF</p>
          <h3>{t('Ngoại truyện · 1 năng lượng', 'Side stories · 1 energy')}</h3>
          {[
            [tLore.event.title, 'event', p.event, tLore.event.desc],
            [tLore.dungeon.title, 'dungeon', p.dungeon || lv < 10, tLore.dungeon.desc],
            [tLore.legend.title, 'legend', p.legendary || lv < 30, tLore.legend.desc],
          ].map(([label, key, locked, desc]) => (
            <div key={key} className="vt-trial-card">
              <p>{desc}</p>
              <button
                disabled={busy || !!b || !p.energy || locked}
                onClick={() => {
                  act('fight', key);
                  go(0);
                }}
              >
                {label}
              </button>
            </div>
          ))}
          <p>
            {t(
              'Thắng nhận 45 EXP và bảo vật. Thua hoặc rút lui được hoàn năng lượng.',
              'Win 45 XP and a relic. Defeat or retreat refunds energy.',
            )}
          </p>
        </article>
      )}
    </section>
  );
}
