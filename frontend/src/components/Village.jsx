export { default as Village } from '../world/World';
import { useState, useEffect, useRef } from 'react';
import {
  Backpack,
  House,
  Map,
  ScrollText,
  Shield,
  Settings,
  HeartPulse,
  Store,
  PawPrint,
  CookingPot,
  Swords,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../useLanguage';
import { displayName } from '../world/identity';
import { PixelIcon } from '../world/PixelIcons';
import { audio } from '../world/audio';

import LanguageSelect from './LanguageSelect';
import LogOut from './logOut';
import '../style/village.css';

function locations(t) {
  return {
    village: [House, t('Làng Ánh Đèn', 'Lantern Village')],
    adventure: [Map, t('Hành trình', 'Journey')],
    quests: [ScrollText, t('Nhiệm vụ', 'Quests')],
    keeper: [Backpack, t('Túi đồ', 'Inventory')],
    pets: [PawPrint, t('Đồng hành', 'Companions')],
    trials: [Swords, t('Thử thách', 'Trials')],
    guild: [Shield, t('Hội quán', 'Guild')],
    team: [Shield, t('Đội của tôi', 'My team')],
    shop: [Store, t('Tiệm Milo', 'Milo’s shop')],
    care: [HeartPulse, t('Trạm chăm sóc', 'Clinic')],
    food: [CookingPot, t('Nhà bếp', 'Kitchen')],
    profile: [HeartPulse, t('Hồ sơ sức khỏe', 'Health profile')],
    schedule: [ScrollText, t('Lịch tập', 'Schedule')],
    tasks: [ScrollText, t('Vận động & Pomodoro', 'Workout & Pomodoro')],
    privacy: [Settings, t('Cài đặt', 'Settings')],
  };
}
const groups = [
  ['adventure', 'trials'],
  ['quests', 'tasks'],
  ['keeper', 'pets', 'shop'],
  ['guild', 'team'],
  ['care', 'profile', 'schedule', 'tasks'],
];

function Guide({ close }) {
  const { t } = useLanguage();
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog className="v-guide" ref={ref} onCancel={close}>
      <h2>{t('Chào mừng đến Làng Ánh Đèn', 'Welcome to Lantern Village')}</h2>
      <p>
        {t(
          'Dùng WASD hoặc cần điều khiển để đi. Nhấn E khi tới gần cửa hoặc nhân vật. Theo chấm sáng tới Lyra để bắt đầu ngày mới. Nhấn J để đổi nhiệm vụ.',
          'Walk with WASD or the joystick. Press E near doors or people. Follow the dots to Lyra to start the day. Press J to switch quests.',
        )}
      </p>
      <p>
        {t(
          'Chạm ♥ để mở sổ sức khỏe. Gặp Kael để tập luyện, Hana để chọn món và ghé Cây Sinh Mệnh để tập trung.',
          'Tap ♥ for your journal. Visit Kael for training, Hana for meals and the Life Tree for focus.',
        )}
      </p>
      <p>
        {t(
          'Hội quán có Boss tuần và Boss vận động. Nhấn tên làng ở đầu trang để trở về bất cứ lúc nào.',
          'Find weekly and workout bosses in the guild. Tap the village name at the top to return anytime.',
        )}
      </p>
      <button onClick={close}>{t('Khám phá làng', 'Explore village')}</button>
    </dialog>
  );
}

export function GameBar({ go, user, game, guide, setGuide }) {
  const { t } = useLanguage();
  const places = locations(t);
  const [sound, setSound] = useState(() => audio.getState().masterOn);
  useEffect(() => audio.subscribe((s) => setSound(s.masterOn)), []);
  useEffect(() => {
    if (!sound) return;
    const play = (e) => {
      if (e.target.closest('.v-shell button:not(:disabled):not([data-sfx]):not(.lan-combat):not(.lan-action)')) {
        audio.playSfx('uiClick');
      }
    };
    document.addEventListener('click', play);
    return () => document.removeEventListener('click', play);
  }, [sound]);
  return (
    <>
      <header className="v-bar">
        <div className="v-top">
          <button className="v-logo" onClick={() => go('village')}>
            <House size={24} />
            <span>
              VITALIA<small>{places.village[1]}</small>
            </span>
          </button>
          <div className="v-wallet">
            <b>{displayName(user) || t('Bạn', 'You')}</b>
            {game && (
              <>
                <span>Lv {game.level}</span>
                <span aria-live="polite">
                  {game.player.xp} {t('EXP', 'XP')} {game.xpGain > 0 && <em key={game.revision}>+{game.xpGain}</em>}
                </span>
                <span>⚡ {game.player.energy}/5</span>
              </>
            )}
            <span>◉ {user.coins ?? game?.coins ?? 0}</span>
          </div>
          <div className="v-tools">
            <LanguageSelect />
            <button
              data-sfx="toggle"
              aria-pressed={sound}
              aria-label={t('Âm thanh', 'Sound')}
              title={t('Âm thanh', 'Sound')}
              onClick={() => {
                setSound(audio.toggleMaster());
              }}
            >
              <PixelIcon name={sound ? 'sound' : 'mute'} size={22} />
            </button>
            <button aria-label={t('Hướng dẫn', 'Guide')} title={t('Hướng dẫn', 'Guide')} onClick={() => setGuide(true)}>
              <PixelIcon name="help" size={22} />
            </button>
            <button aria-label={places.privacy[1]} title={places.privacy[1]} onClick={() => go('privacy')}>
              <PixelIcon name="gear" size={22} />
            </button>
          </div>
        </div>
      </header>
      {guide && (
        <Guide
          close={() => {
            setGuide(false);
            try { localStorage.setItem('villageIntro', '1'); } catch { /* ignore storage errors */ }
          }}
        />
      )}
    </>
  );
}

export function Care({ go, chat }) {
  const { t } = useLanguage();
  const places = locations(t);
  return (
    <section className="v-care">
      <h2>{places.care[1]}</h2>
      {['profile', 'schedule', 'tasks'].map((k) => (
        <button key={k} onClick={() => go(k)}>
          {places[k][1]}
          <ChevronRight />
        </button>
      ))}
      <button onClick={chat}>
        {t('Trợ lý sức khỏe', 'Health assistant')}
        <ChevronRight />
      </button>
    </section>
  );
}

export function WindowLinks({ tab, go, logout }) {
  const { t } = useLanguage();
  const places = locations(t);
  const links = groups.find((list) => list.includes(tab)) || [];
  if (['food', 'schedule', 'tasks', 'profile'].includes(tab)) return null;
  const link = (k) => {
    const [Icon, label] = places[k];
    return (
      <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>
        <Icon size={17} />
        {label}
      </button>
    );
  };
  return (
    <nav className="v-link">
      {links.map(link)}
      {tab === 'privacy' && <LogOut onLogoutSuccess={logout} />}
    </nav>
  );
}
