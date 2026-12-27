export { default as Village } from '../world/World';
import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../useLanguage';
import { displayName } from '../world/identity';
import { PixelIcon } from '../world/PixelIcons';
import { audio } from '../world/audio';

import LanguageSelect from './LanguageSelect';
import LogOut from './logOut';
import '../style/village.css';

function locations(t) {
  return {
    village: ['house', t('Làng Ánh Đèn', 'Lantern Village')],
    adventure: ['map', t('Hành trình', 'Journey')],
    quests: ['scroll', t('Nhiệm vụ', 'Quests')],
    keeper: ['bag', t('Túi đồ', 'Inventory')],
    pets: ['paw', t('Đồng hành', 'Companions')],
    trials: ['sword', t('Thử thách', 'Trials')],
    guild: ['shield', t('Hội quán', 'Guild')],
    team: ['users', t('Đội của tôi', 'My team')],
    shop: ['chest', t('Tiệm Milo', 'Milo’s shop')],
    care: ['heart', t('Trạm chăm sóc', 'Clinic')],
    food: ['pot', t('Nhà bếp', 'Kitchen')],
    profile: ['heart', t('Hồ sơ sức khỏe', 'Health profile')],
    schedule: ['scroll', t('Lịch tập', 'Schedule')],
    tasks: ['energy', t('Vận động & Pomodoro', 'Workout & Pomodoro')],
    privacy: ['gear', t('Cài đặt', 'Settings')],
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
      <div className="v-guide-head">
        <span className="v-guide-crest" aria-hidden="true">
          <PixelIcon name="book" size={24} />
        </span>
        <h2>{t('Chào mừng đến Làng Ánh Đèn', 'Welcome to Lantern Village')}</h2>
      </div>
      <div className="v-guide-entry">
        <p>
          {t(
            'Dùng ',
            'Walk with ',
          )}
          <kbd className="v-key">WASD</kbd>
          {t(
            ' hoặc cần điều khiển để đi. Nhấn ',
            ' or the joystick. Press ',
          )}
          <kbd className="v-key">E</kbd>
          {t(
            ' khi tới gần cửa hoặc nhân vật. Theo chấm sáng tới Lyra để bắt đầu ngày mới. Nhấn ',
            ' near doors or people. Follow the dots to Lyra to start the day. Press ',
          )}
          <kbd className="v-key">J</kbd>
          {t(' để đổi nhiệm vụ.', ' to switch quests.')}
        </p>
      </div>
      <div className="v-guide-entry">
        <p>
          {t('Chạm ', 'Tap ')}
          <span className="v-inline-icon">
            <PixelIcon name="heart" size={14} />
          </span>
          {t(
            ' để mở sổ sức khỏe. Gặp Kael để tập luyện, Hana để chọn món và ghé Cây Sinh Mệnh để tập trung.',
            ' for your journal. Visit Kael for training, Hana for meals and the Life Tree for focus.',
          )}
        </p>
      </div>
      <div className="v-guide-entry">
        <p>
          {t(
            'Hội quán có Boss tuần và Boss vận động. Nhấn tên làng ở đầu trang để trở về bất cứ lúc nào.',
            'Find weekly and workout bosses in the guild. Tap the village name at the top to return anytime.',
          )}
        </p>
      </div>
      <button onClick={close}>
        <PixelIcon name="compass" size={18} />
        <span>{t('Khám phá làng', 'Explore village')}</span>
      </button>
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
            <PixelIcon name="house" size={24} />
            <span>
              VITALIA<small>{places.village[1]}</small>
            </span>
          </button>
          <div className="v-wallet">
            <b>{displayName(user) || t('Bạn', 'You')}</b>
            {game && (
              <>
                <span className="v-stat">
                  <PixelIcon name="star" size={14} />
                  Lv {game.level}
                </span>
                <span className="v-stat" aria-live="polite">
                  {game.player.xp} {t('EXP', 'XP')} {game.xpGain > 0 && <em key={game.revision}>+{game.xpGain}</em>}
                </span>
                <span className="v-stat">
                  <PixelIcon name="energy" size={15} />
                  {game.player.energy}/5
                </span>
              </>
            )}
            <span className="v-stat">
              <PixelIcon name="coin" size={15} />
              {user.coins ?? game?.coins ?? 0}
            </span>
          </div>
          <div className="v-tools">
            <LanguageSelect />
            <button
              aria-label={t('Bảng nhân vật (C)', 'Character Board (C)')}
              title={t('Bảng nhân vật (C)', 'Character Board (C)')}
              onClick={() => {
                go('village');
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('vitalia:open-dashboard'));
                }, 60);
              }}
            >
              <PixelIcon name="shield" size={20} />
            </button>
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
      <div className="v-care-head">
        <PixelIcon name="heart" size={24} />
        <h2>{places.care[1]}</h2>
      </div>
      {['profile', 'schedule', 'tasks'].map((k) => (
        <button key={k} onClick={() => go(k)}>
          <span className="v-care-label">
            <PixelIcon name={places[k][0]} size={18} />
            <span>{places[k][1]}</span>
          </span>
          <PixelIcon name="arrowRight" size={16} />
        </button>
      ))}
      <button onClick={chat}>
        <span className="v-care-label">
          <PixelIcon name="sparkles" size={18} />
          <span>{t('Trợ lý sức khỏe', 'Health assistant')}</span>
        </span>
        <PixelIcon name="arrowRight" size={16} />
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
    const [iconName, label] = places[k];
    return (
      <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>
        <PixelIcon name={iconName} size={17} />
        <span>{label}</span>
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
