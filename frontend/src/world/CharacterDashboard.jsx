import { useEffect, useRef, useState } from 'react';
import AvatarDisplay from '../components/avatarDisplay';
import { Pet } from '../components/Sprites';
import { useLanguage } from '../useLanguage';
import { petStories, relicMythos } from '../vitaliaStory';
import { PixelIcon } from './PixelIcons';
import { parseHeroLook, EquipPixelIcon } from './heroArt';

const DISH_BUFFS = {
  rice: ['Cơm gà · +20 HP', 'Chicken rice · +20 HP'],
  soup: ['Phở · +5 DEF', 'Pho · +5 DEF'],
  bread: ['Bánh mì · 0 năng lượng', 'Banh mi · 0 energy cost'],
  greens: ['Salad · +4 ATK', 'Salad · +4 ATK'],
  fruit: ['Trái cây · +10 EXP thắng', 'Fruit · +10 XP on win'],
};

const RELIC_NAMES_VI = ['Đồng', 'Ngọc', 'Lam', 'Tử tinh', 'Hoàng kim'];
const RELIC_NAMES_EN = ['Bronze', 'Jade', 'Azure', 'Amethyst', 'Gold'];

const LOOK_LABELS = {
  skin: {
    orange: ['Da cam', 'Orange'],
    black: ['Da nâu đậm', 'Deep bronze'],
    yellow: ['Da vàng', 'Golden'],
    white: ['Da sáng', 'Fair'],
    default: ['Mặc định', 'Default'],
  },
  hair: {
    black: ['Tóc đen', 'Black'],
    red: ['Tóc đỏ', 'Red'],
    peppermint: ['Bạc hà', 'Peppermint'],
    default: ['Nâu ấm', 'Chestnut'],
  },
  shirt: {
    blue: ['Áo xanh', 'Blue tunic'],
    fire: ['Áo lửa', 'Fire tunic'],
    pink: ['Áo hồng', 'Pink tunic'],
    zombie: ['Áo rêu', 'Moss tunic'],
    default: ['Áo lữ hành', 'Traveler'],
  },
  weapon: {
    warrior_sword: ['Kiếm chiến binh', 'Warrior Sword'],
    lunar_scythe: ['Lưỡi hái trăng', 'Lunar Scythe'],
    frost_sword: ['Kiếm băng giá', 'Frost Sword'],
    knight_sword: ['Kiếm hiệp sĩ', 'Knight Sword'],
    magic_staff: ['Trượng phép', 'Magic Staff'],
    heartwood_blade: ['Kiếm Mạch Nguồn', 'Heartwood Edge'],
    stillmind_staff: ['Trượng Tĩnh Tâm', 'Stillmind Staff'],
    dewdrop_bow: ['Cung Sương Mai', 'Dewdrop Bow'],
    dawnbreaker: ['Kiếm Bình Minh', 'Dawnbreaker'],
    '': ['Trống', 'None'],
  },
  bg: {
    autumn: ['Cầu mùa thu', 'Autumn Bridge'],
    aurora: ['Cực quang', 'Aurora'],
    animals: ['Hang thú nhỏ', 'Animals Den'],
    default: ['Làng Ánh Đèn', 'Lantern Village'],
  },
};

const PET_IDS = ['ember', 'moss', 'lumi', 'astra', 'clover'];

const TROPHY_LIST = [
  ['first', 'Thắng trận đầu', 'First win'],
  ['steady', 'Rương tuần', 'Weekly chest'],
  ['collector', 'Đủ năm bạn đồng hành', 'All five companions'],
  ['hero', 'Phá đảo Phần I', 'Act I complete'],
  ['dawn', 'Bình minh cả thung lũng', 'Valley dawn (Act II)'],
  ['chronicler', 'Lưu giữ 5 ký ức mẹ', 'Keeper of 5 memories'],
  ['legend', 'Huyền thoại', 'Legend'],
  ['builder', 'Xây làng', 'Builder'],
  ['explorer', 'Nhà thám hiểm làng', 'Village explorer'],
  ['secret_keeper', 'Người giữ bí khí', 'Secret weapon keeper'],
];

const JOB_LABELS = {
  warrior: ['Chiến binh', 'Warrior'],
  guardian: ['Hộ vệ', 'Guardian'],
  healer: ['Trị liệu', 'Healer'],
  mage: ['Pháp sư', 'Mage'],
  ranger: ['Xạ thủ', 'Ranger'],
};

const PET_BONUSES = [
  ['+2 ATK · Hồi nhẹ', '+2 ATK · Gentle heal'],
  ['+3 DEF · Lá chắn', '+3 DEF · Ward'],
  ['+2 SKL · Hồi phục', '+2 SKL · Recovery'],
  ['+3 ATK · Sao băng', '+3 ATK · Starstrike'],
  ['+10 HP · May mắn', '+10 HP · Lucky charm'],
];

export default function CharacterDashboard({
  game,
  playerName,
  items,
  run,
  busy,
  open,
  talk,
  count,
  focus,
  fighting,
  combatHp,
  place,
  chapters,
  secretList,
  sideIds,
  doneSideCount,
  onClose,
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState('stats');
  const [loreRelicId, setLoreRelicId] = useState('');
  const closeBtnRef = useRef(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKey = (e) => {
      if (e.repeat) return;
      if (e.key === 'Escape' || (e.code === 'KeyC' && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  if (!game?.player) return null;
  const p = game.player;
  const name = playerName || t('Bạn', 'You');
  const lv = game.level ?? 1;
  const hpMax = game.stats?.hp || 100;
  const hpCur = fighting && typeof combatHp === 'number' ? combatHp : hpMax;
  const hpPct = Math.max(0, Math.min(100, Math.round((hpCur / hpMax) * 100)));
  const expVal = lv === 50 ? 100 : (p.xp || 0) % 100;
  const energy = Math.max(0, Math.min(5, p.energy ?? 0));
  const stage = p.stage || 0;
  const maxStage = p.act2 || stage > 50 ? 80 : 50;
  const lantern = Math.max(0, Math.min(5, p.lantern ?? 0));
  const jobLabel = JOB_LABELS[p.job] ? t(...JOB_LABELS[p.job]) : t('Tân binh', 'Novice');
  const activeTitle = p.title
    ? chapters?.[Number(p.title) - 1]?.[0] || p.title
    : t('Người giữ đèn', 'Lantern Keeper');
  const power =
    game.power ??
    ((game.stats?.hp ?? 0) +
      (game.stats?.attack ?? 0) * 6 +
      (game.stats?.defense ?? 0) * 8 +
      (game.stats?.skill ?? 0) * 5 +
      (p.weapons?.length || 0) * 40 +
      (p.prestige || 0) * 60);
  const streak = p.streak || 0;
  const bestStreak = p.bestStreak || 0;

  const look = parseHeroLook(items || {}, p);
  const relicNames = t(RELIC_NAMES_VI, RELIC_NAMES_EN);
  const pLore = petStories(t, playerName);
  const mythos = relicMythos(t, playerName);
  const petIndex = PET_IDS.indexOf(p.pet);
  const activePetLore = p.pet ? pLore[p.pet] : null;
  const trophies = Array.isArray(p.trophies) ? p.trophies : [];
  const memories = Array.isArray(p.memories) ? p.memories : [];
  const ownedPets = Array.isArray(p.pets) ? p.pets : [];
  const ownedWeapons = Array.isArray(p.weapons) ? p.weapons : [];
  const secretsFoundCount = secretList.filter(
    (s) => Boolean(p.secrets?.[s.id]) || ownedWeapons.includes(s.weaponId),
  ).length;
  const totalSide = sideIds.length || 7;

  const goPanel = (dest) => {
    onClose();
    open(dest);
  };
  const goDialog = (dlg) => {
    onClose();
    talk(dlg);
  };

  const lookSlots = [
    {
      key: 'skin',
      label: t('Làn da', 'Skin'),
      value: t(...(LOOK_LABELS.skin[look.skin?.key] || LOOK_LABELS.skin.default)),
      iconItem: items?.skin || `skin_${look.skin?.key || 'default'}`,
      category: 'skin',
    },
    {
      key: 'hair',
      label: t('Mái tóc', 'Hair'),
      value: t(...(LOOK_LABELS.hair[look.hair?.key] || LOOK_LABELS.hair.default)),
      iconItem: items?.hair || `hair_${look.hair?.key || 'default'}`,
      category: 'hair',
    },
    {
      key: 'shirt',
      label: t('Trang phục', 'Outfit'),
      value: t(...(LOOK_LABELS.shirt[look.shirt?.key] || LOOK_LABELS.shirt.default)),
      iconItem: items?.shirt || `shirt_${look.shirt?.key || 'default'}`,
      category: 'shirt',
    },
    {
      key: 'weapon',
      label: t('Vũ khí', 'Weapon'),
      value: t(...(LOOK_LABELS.weapon[look.weapon] || LOOK_LABELS.weapon[''])),
      iconItem: p.weapon || items?.weapon || look.weapon || '',
      category: 'weapon',
    },
    {
      key: 'bg',
      label: t('Khung nền', 'Backdrop'),
      value: t(...(LOOK_LABELS.bg[look.bg || 'default'] || LOOK_LABELS.bg.default)),
      iconItem: items?.background || `background_${look.bg || 'default'}`,
      category: 'background',
    },
  ];

  const buffs = [];
  if (p.packed && DISH_BUFFS[p.packed]) buffs.push(t(...DISH_BUFFS[p.packed]));
  if (p.compote) buffs.push(t('Táo nấu cam · Quà bếp Hana', 'Apple-orange compote · Kitchen buff'));
  if (p.tonic) buffs.push(t('Bình Lyra · +10 HP trận tới', 'Lyra’s tonic · +10 HP next battle'));

  const wellnessStatus = focus?.rest
    ? t('Lyra · Đang giờ nghỉ', 'Lyra · On break')
    : focus?.end
      ? t('Đang tập trung Pomodoro', 'Focusing (Pomodoro)')
      : game.rest
        ? p.quests?.includes('plan')
          ? t('Đã ghi nhận ngày nghỉ', 'Rest day logged')
          : t('Hôm nay là ngày nghỉ', 'Scheduled rest day')
        : p.quests?.includes('plan')
          ? t('Đã hoàn thành buổi tập', 'Workout completed')
          : t('Sẵn sàng buổi tập hôm nay', 'Workout ready today');

  return (
    <div
      className="cdb-shade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="cdb-board"
        role="dialog"
        aria-modal="true"
        aria-label={t('Bảng nhân vật', 'Character Dashboard')}
      >
        <header className="cdb-head">
          <div className="cdb-head-id">
            <span className="cdb-crest" aria-hidden="true">
              <PixelIcon name="shield" size={22} />
            </span>
            <div>
              <h2>{t('Bảng nhân vật', 'Character Board')}</h2>
              <small>
                {name} · Lv.{lv} · {place}
              </small>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            className="cdb-close"
            type="button"
            aria-label={t('Đóng (Esc)', 'Close (Esc)')}
            onClick={onClose}
          >
            <PixelIcon name="cross" size={16} />
          </button>
        </header>

        <div className="cdb-body">
          {/* Left Hero Showcase Column */}
          <aside className="cdb-hero-col">
            <div className="cdb-hero-stage">
              <span className="cdb-stage-lv">Lv.{lv}</span>
              <AvatarDisplay
                equippedItems={items?.background ? items : { ...(items || {}), background: undefined }}
                player={p}
              />
            </div>

            <div className="cdb-id-block">
              <h3 className="cdb-hero-name">{name}</h3>
              <div className="cdb-badges">
                <span className="cdb-title-chip">{activeTitle}</span>
                <span className="cdb-job-chip">{jobLabel}</span>
              </div>
            </div>

            <div className="cdb-bars">
              <div className="cdb-bar-row">
                <span className="cdb-bar-lbl">HP</span>
                <div
                  className="cdb-bar is-hp"
                  role="progressbar"
                  aria-label={t('Máu', 'HP')}
                  aria-valuenow={hpCur}
                  aria-valuemin={0}
                  aria-valuemax={hpMax}
                >
                  <i style={{ width: `${hpPct}%` }} />
                </div>
                <span className="cdb-bar-val">
                  {hpCur}/{hpMax}
                </span>
              </div>
              <div className="cdb-bar-row">
                <span className="cdb-bar-lbl">XP</span>
                <div
                  className="cdb-bar is-xp"
                  role="progressbar"
                  aria-label={t('Kinh nghiệm', 'XP')}
                  aria-valuenow={expVal}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <i style={{ width: `${expVal}%` }} />
                </div>
                <span className="cdb-bar-val">{lv === 50 ? 'MAX' : `${expVal}%`}</span>
              </div>
              <div className="cdb-bar-row" aria-label={t(`Năng lượng ${energy}/5`, `Energy ${energy}/5`)}>
                <span className="cdb-bar-lbl">
                  <PixelIcon name="energy" size={16} />
                </span>
                <div className="cdb-pips">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <i key={i} data-on={i < energy} />
                  ))}
                </div>
                <span className="cdb-bar-val">{energy}/5</span>
              </div>
            </div>

            <div className="cdb-medallions">
              <div className="cdb-medallion is-cp">
                <small>
                  <PixelIcon name="sword" size={14} /> {t('Lực chiến', 'CP')}
                </small>
                <b>{power}</b>
                <span>{look.isSecretWeapon ? t('Đang cầm Bí Khí', 'Relic equipped') : t('Tổng hợp', 'Combat Power')}</span>
              </div>
              <div className="cdb-medallion is-streak">
                <small>
                  <PixelIcon name="flame" size={14} /> {t('Chuỗi ngày', 'Streak')}
                </small>
                <b>{streak}</b>
                <span>
                  {t('Cao nhất:', 'Best:')} {bestStreak}
                </span>
              </div>
            </div>

            <div className="cdb-pet-card">
              <div className="cdb-pet-slot">
                {p.pet && petIndex >= 0 ? (
                  <Pet name={p.pet} />
                ) : (
                  <PixelIcon name="paw" size={24} />
                )}
              </div>
              <div className="cdb-pet-meta">
                <b>
                  {activePetLore?.name || (lv < 3 ? t('Trứng đồng hành', 'Companion egg') : t('Chưa chọn thú cưng', 'No active pet'))}
                </b>
                <small>
                  {p.trip
                    ? t('Đang đi thám hiểm', 'Out exploring')
                    : petIndex >= 0
                      ? t(...PET_BONUSES[petIndex])
                      : lv < 3
                        ? t('Nở ở cấp 3', 'Hatches at Lv.3')
                        : t('Chọn bạn đồng hành', 'Pick a companion')}
                </small>
              </div>
              <button type="button" className="cdb-mini-btn" onClick={() => goPanel('pets')}>
                {t('Thú cưng', 'Pets')}
              </button>
            </div>
          </aside>

          {/* Right 3-Tab Column */}
          <div className="cdb-tabs-col">
            <div className="cdb-tablist" role="tablist" aria-label={t('Mục bảng nhân vật', 'Dashboard tabs')}>
              <button
                type="button"
                role="tab"
                className="cdb-tab"
                aria-selected={tab === 'stats'}
                onClick={() => setTab('stats')}
              >
                {t('Chỉ số & Sức khỏe', 'Stats & Vitals')}
              </button>
              <button
                type="button"
                role="tab"
                className="cdb-tab"
                aria-selected={tab === 'gear'}
                onClick={() => setTab('gear')}
              >
                {t('Trang bị & Bí Khí', 'Equipment & Armory')}
              </button>
              <button
                type="button"
                role="tab"
                className="cdb-tab"
                aria-selected={tab === 'progress'}
                onClick={() => setTab('progress')}
              >
                {t('Thành tựu & Hành trình', 'Progress & Trophies')}
              </button>
            </div>

            {tab === 'stats' && (
              <div className="cdb-panel" role="tabpanel">
                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="sword" size={15} /> {t('Chỉ số chiến đấu & Tài nguyên', 'Combat Stats & Resources')}
                    </span>
                  </div>
                  <div className="cdb-stat-grid">
                    <div className="cdb-stat-tile">
                      <PixelIcon name="sword" size={20} />
                      <div>
                        <small>{t('Tấn công', 'ATK')}</small>
                        <b>{game.stats?.attack ?? 0}</b>
                      </div>
                    </div>
                    <div className="cdb-stat-tile">
                      <PixelIcon name="shield" size={20} />
                      <div>
                        <small>{t('Phòng thủ', 'DEF')}</small>
                        <b>{game.stats?.defense ?? 0}</b>
                      </div>
                    </div>
                    <div className="cdb-stat-tile">
                      <PixelIcon name="sparkles" size={20} />
                      <div>
                        <small>{t('Kỹ năng', 'SKILL')}</small>
                        <b>{game.stats?.skill ?? 0}</b>
                      </div>
                    </div>
                    <div className="cdb-stat-tile">
                      <PixelIcon name="heart" size={20} />
                      <div>
                        <small>{t('Máu tối đa', 'MAX HP')}</small>
                        <b>{hpMax}</b>
                      </div>
                    </div>
                    <div className="cdb-stat-tile is-coin">
                      <PixelIcon name="coin" size={20} />
                      <div>
                        <small>{t('Xu', 'Coins')}</small>
                        <b>{game.coins ?? 0}</b>
                      </div>
                    </div>
                    <div className="cdb-stat-tile">
                      <PixelIcon name="wood" size={20} />
                      <div>
                        <small>{t('Gỗ', 'Wood')}</small>
                        <b>{p.wood ?? 0}</b>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="compass" size={15} /> {t('Tóm tắt hành trình', 'Journey Summary')}
                    </span>
                  </div>
                  <div className="cdb-summary-row">
                    <div className="cdb-kv">
                      <small>{t('Màn chơi', 'Stage')}</small>
                      <b>
                        {stage}/{maxStage}
                      </b>
                    </div>
                    <div className="cdb-kv">
                      <small>{t('Phần', 'Act')}</small>
                      <b>{p.act2 || stage > 50 ? t('Phần II', 'Act II') : t('Phần I', 'Act I')}</b>
                    </div>
                    <div className="cdb-kv">
                      <small>{t('Tái sinh', 'Prestige')}</small>
                      <b>{p.prestige || 0}</b>
                    </div>
                    <div className="cdb-kv">
                      <small>{t('Ngày khỏe', 'Active Days')}</small>
                      <b>{p.activeDays || 0}</b>
                    </div>
                  </div>
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="pot" size={15} /> {t('Hiệu ứng trận kế tiếp', 'Active Battle Buffs')}
                    </span>
                    <span className="cdb-sec-pill">{buffs.length}</span>
                  </div>
                  <div className="cdb-buff-list">
                    {buffs.length > 0 ? (
                      buffs.map((label) => (
                        <span key={label} className="cdb-buff-chip">
                          <PixelIcon name="sparkles" size={14} /> {label}
                        </span>
                      ))
                    ) : (
                      <span className="cdb-buff-chip is-empty">
                        {t('Chưa có hiệu ứng nào — ghé Hana hoặc Lyra nhé', 'No active buffs — visit Hana or Lyra')}
                      </span>
                    )}
                  </div>
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="heart" size={15} /> {t('Sức khỏe hôm nay', 'Daily Wellness')}
                    </span>
                    <span className="cdb-sec-pill">{count}/5</span>
                  </div>
                  <div className="cdb-well-row">
                    <div className="cdb-pips" style={{ flex: 1, minWidth: 120 }} aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <i key={i} data-on={i < count} />
                      ))}
                    </div>
                    <span style={{ fontSize: 13.5, color: '#82f0be', fontWeight: 700 }}>{wellnessStatus}</span>
                  </div>
                  <div className="cdb-actions">
                    <button type="button" className="cdb-mini-btn is-gold" onClick={() => goDialog('wellness')}>
                      <PixelIcon name="book" size={15} /> {t('Sổ sức khỏe', 'Wellness Journal')}
                    </button>
                    <button
                      type="button"
                      className="cdb-mini-btn"
                      onClick={() => goPanel(focus?.rest || focus?.end ? 'focus' : 'training')}
                    >
                      <PixelIcon name="energy" size={15} />{' '}
                      {focus?.rest || focus?.end ? t('Phiên tập trung', 'Focus Session') : t('Sân tập', 'Training')}
                    </button>
                    <button type="button" className="cdb-mini-btn" onClick={() => goPanel('schedule')}>
                      <PixelIcon name="scroll" size={15} /> {t('Lịch tập', 'Schedule')}
                    </button>
                  </div>
                </section>
              </div>
            )}

            {tab === 'gear' && (
              <div className="cdb-panel" role="tabpanel">
                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="bag" size={15} /> {t('Ngoại hình đang mặc', 'Equipped Look Slots')}
                    </span>
                    <button type="button" className="cdb-mini-btn is-gold" onClick={() => goPanel('shop')}>
                      <PixelIcon name="chest" size={14} /> {t('Tiệm Milo', 'Shop')}
                    </button>
                  </div>
                  <div className="cdb-look-grid">
                    {lookSlots.map((slot) => (
                      <div key={slot.key} className="cdb-look-slot">
                        <div className="cdb-look-icon">
                          <EquipPixelIcon item={slot.iconItem} category={slot.category} size={36} />
                        </div>
                        <small>{slot.label}</small>
                        <b>{slot.value}</b>
                      </div>
                    ))}
                  </div>
                  <div className="cdb-actions">
                    <button type="button" className="cdb-mini-btn" onClick={() => goPanel('keeper')}>
                      <PixelIcon name="bag" size={15} /> {t('Mở tủ đồ & trang bị', 'Open Wardrobe & Gear')}
                    </button>
                  </div>
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="sparkles" size={15} /> {t('Kho Bí Khí', 'Secret Armory')}
                    </span>
                    <div className="cdb-relic-head-actions">
                      <span className="cdb-sec-pill">
                        {ownedWeapons.length}/{secretList.length}
                      </span>
                      <button
                        type="button"
                        className="cdb-mini-btn is-gold"
                        onClick={() => goDialog('relicCodex')}
                      >
                        <PixelIcon name="scroll" size={14} /> {t('Biên Niên Thần Khí', 'Relic Codex')}
                      </button>
                    </div>
                  </div>
                  <p className="cdb-relic-subtitle">{mythos.subtitle}</p>
                  {ownedWeapons.length >= secretList.length && (
                    <div className="cdb-relic-convergence" role="status">
                      <div className="cdb-relic-convergence-head">
                        <PixelIcon name="trophy" size={16} />
                        <b>{mythos.convergenceTitle}</b>
                      </div>
                      <p>{mythos.convergenceText}</p>
                    </div>
                  )}
                  <div className="cdb-armory-grid">
                    {secretList.map((sec) => {
                      const owned = ownedWeapons.includes(sec.weaponId);
                      const equipped = owned && p.weapon === sec.weaponId;
                      const state = p.secrets?.[sec.id] || '';
                      const isLoreOpen = loreRelicId === sec.id;
                      return (
                        <div
                          key={sec.id}
                          className={`cdb-weapon-card${owned ? ' is-owned' : ''}${equipped ? ' is-equipped' : ''}${isLoreOpen ? ' is-lore-open' : ''}`}
                          style={{ '--sec-accent': sec.accent }}
                        >
                          <div className="cdb-weapon-head">
                            <span className="cdb-weapon-glyph" aria-hidden="true">
                              {owned ? <EquipPixelIcon item={sec.weaponId} category="weapon" size={26} /> : <PixelIcon name="key" size={16} />}
                            </span>
                            <div>
                              <span className="cdb-relic-epithet">{sec.epithet}</span>
                              <b>{owned || state ? sec.weaponName : t('??? · Bí khí ẩn', '??? · Hidden Relic')}</b>
                              <small>{owned || state ? sec.statsLabel : t('Chưa đánh thức', 'Locked')}</small>
                            </div>
                          </div>
                          {owned ? (
                            <button
                              type="button"
                              className={`cdb-mini-btn${equipped ? '' : ' is-gold'}`}
                              disabled={busy || !!p.battle}
                              onClick={() => run('weapon', equipped ? '' : sec.weaponId, game.revision)}
                            >
                              {equipped ? (
                                <>
                                  <PixelIcon name="check" size={14} /> {t('Đang dùng (Tháo)', 'Equipped (Unequip)')}
                                </>
                              ) : (
                                t('Trang bị', 'Equip')
                              )}
                            </button>
                          ) : state === 'unlocked' ? (
                            <p className="cdb-weapon-hint">
                              {t(`Đã mở khóa · Có thể rèn tại ${sec.spot}`, `Unlocked · Forge at ${sec.spot}`)}
                            </p>
                          ) : state === 'found' ? (
                            <p className="cdb-weapon-hint">
                              {t(`Đã phát hiện tại ${sec.spot}`, `Found at ${sec.spot}`)}
                            </p>
                          ) : (
                            <p className="cdb-relic-riddle-mini">{sec.sealRiddle}</p>
                          )}
                          <button
                            type="button"
                            className={`cdb-mini-btn cdb-relic-lore-btn${isLoreOpen ? ' is-active' : ''}`}
                            aria-pressed={isLoreOpen}
                            onClick={() => setLoreRelicId(isLoreOpen ? '' : sec.id)}
                          >
                            <PixelIcon name="book" size={13} /> {t('Truyền thuyết', 'Lore')}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {(() => {
                    const activeSec = secretList.find((s) => s.id === loreRelicId);
                    if (!activeSec) return null;
                    const owned = ownedWeapons.includes(activeSec.weaponId);
                    const secState = p.secrets?.[activeSec.id] || '';
                    const discovered = Boolean(secState) || owned;
                    const condRows = (activeSec.conditions || []).map((c) => {
                      const cur = c.value(game);
                      return { ...c, cur, ok: cur >= c.target };
                    });
                    const allMet = condRows.every((c) => c.ok);
                    const rank = owned ? 3 : (secState === 'unlocked' || (discovered && allMet)) ? 2 : discovered ? 1 : 0;
                    const chList = Array.isArray(activeSec.chapters) ? activeSec.chapters : [];
                    const chUnlocked = (ch) =>
                      (ch.unlockAt === 'found' && rank >= 1) ||
                      (ch.unlockAt === 'unlocked' && rank >= 2) ||
                      (ch.unlockAt === 'owned' && rank >= 3);
                    const chSealText = (ch) => {
                      if (ch.unlockAt === 'found') {
                        return t('Tìm thấy thần khí để giải mã Hồi I.', 'Discover this relic to decode Act I.');
                      }
                      if (ch.unlockAt === 'unlocked') {
                        return t('Đạt đủ điều kiện đánh thức để giải mã Hồi II.', 'Fulfill awakening conditions to decode Act II.');
                      }
                      return t('Rèn & sở hữu thần khí để giải mã Hồi III.', 'Forge & own this relic to decode Act III.');
                    };
                    return (
                      <div className="cdb-relic-reader" style={{ '--sec-accent': activeSec.accent }}>
                        <div className="cdb-relic-reader-head">
                          <div className="cdb-relic-reader-id">
                            <span className="cdb-relic-roman">{activeSec.roman}</span>
                            <div>
                              <span className="cdb-relic-epithet">{activeSec.epithet}</span>
                              <b>{discovered ? activeSec.weaponName : t('??? · Bí khí phong ấn', '??? · Sealed Relic')}</b>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="cdb-mini-btn"
                            aria-label={t('Đóng truyền thuyết', 'Close lore reader')}
                            onClick={() => setLoreRelicId('')}
                          >
                            <PixelIcon name="cross" size={13} />
                          </button>
                        </div>
                        <div className="cdb-relic-riddle">
                          <small><PixelIcon name="scroll" size={13} /> {t('Minh văn bia đá', 'Carved Tablet Riddle')}</small>
                          <p>{activeSec.sealRiddle}</p>
                        </div>
                        {discovered && (activeSec.era || activeSec.maker) && (
                          <div className="cdb-relic-meta">
                            {activeSec.era && <span><small>{t('Niên đại', 'Era')}</small><b>{activeSec.era}</b></span>}
                            {activeSec.maker && <span><small>{t('Người rèn', 'Keeper / Maker')}</small><b>{activeSec.maker}</b></span>}
                          </div>
                        )}
                        {discovered && activeSec.quote && (
                          <blockquote className="cdb-relic-quote">{activeSec.quote}</blockquote>
                        )}
                        {chList.length > 0 && (
                          <div className="cdb-relic-chapters">
                            {chList.map((ch) => {
                              const openCh = chUnlocked(ch);
                              return (
                                <article key={ch.id} className={`cdb-relic-ch${openCh ? ' is-unlocked' : ' is-sealed'}`}>
                                  <header className="cdb-relic-ch-head">
                                    <span>{ch.act}</span>
                                    <b>{openCh ? ch.title : t('Ký tự bị phong ấn', 'Sealed Inscription')}</b>
                                    <PixelIcon name={openCh ? 'check' : 'key'} size={13} />
                                  </header>
                                  {openCh ? (
                                    <p className="cdb-relic-ch-text">{ch.text}</p>
                                  ) : (
                                    <p className="cdb-relic-ch-lock">{chSealText(ch)}</p>
                                  )}
                                </article>
                              );
                            })}
                          </div>
                        )}
                        {discovered && activeSec.witness?.npc && activeSec.witness?.line && (
                          <div className="cdb-relic-witness">
                            <PixelIcon name="scroll" size={15} />
                            <div>
                              <small>{t('Lời kể của ', 'Whisper from ')}{activeSec.witness.npc}</small>
                              <p>{activeSec.witness.line}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="lantern" size={15} /> {t('Đèn lồng & Rèn nâng cấp', 'Lantern & Relic Forge')}
                    </span>
                  </div>
                  <div className="cdb-tier-grid">
                    <div className="cdb-tier-box">
                      <small>{t('Tiến độ thắp đèn', 'Lantern Tier')}</small>
                      <b>
                        {lantern}/5 {lantern >= 5 ? t('· Đã thắp sáng', '· Lit') : ''}
                      </b>
                      <div className="cdb-pips" style={{ marginTop: 6 }} aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <i key={i} data-on={i < lantern} />
                        ))}
                      </div>
                    </div>
                    <div className="cdb-tier-box">
                      <small>{t('Bảo vật & Lò rèn', 'Relic & Forge Rank')}</small>
                      <b>
                        {relicNames[p.gear || 0] || relicNames[0]} · +{p.rank || 0}/10
                      </b>
                      <small style={{ marginTop: 4, marginBottom: 0 }}>
                        {t('Đã sở hữu:', 'Owned:')} {(p.loot || []).length}/5 ·{' '}
                        {t('Hào quang:', 'Aura:')} {relicNames[p.skin || 0] || t('Không', 'None')}
                      </small>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {tab === 'progress' && (
              <div className="cdb-panel" role="tabpanel">
                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="star" size={15} /> {t('Tiến độ khám phá', 'Exploration Progress')}
                    </span>
                  </div>
                  <div className="cdb-kpi-grid">
                    <div className="cdb-kpi">
                      <b>
                        {doneSideCount}/{totalSide}
                      </b>
                      <small>{t('Nhiệm vụ phụ', 'Side Quests')}</small>
                    </div>
                    <div className="cdb-kpi">
                      <b>
                        {secretsFoundCount}/{secretList.length}
                      </b>
                      <small>{t('Điểm bí mật', 'Hidden Spots')}</small>
                    </div>
                    <div className="cdb-kpi">
                      <b>{memories.length}/8</b>
                      <small>{t('Ký ức của mẹ', 'Mother’s Notes')}</small>
                    </div>
                    <div className="cdb-kpi">
                      <b>{ownedPets.length}/5</b>
                      <small>{t('Thú cưng', 'Pets Rescued')}</small>
                    </div>
                  </div>
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="trophy" size={15} /> {t('Thành tựu đã đạt', 'Trophies Earned')}
                    </span>
                    <span className="cdb-sec-pill">
                      {trophies.length}/{TROPHY_LIST.length}
                    </span>
                  </div>
                  <div className="cdb-trophy-grid">
                    {TROPHY_LIST.map(([key, vi, en]) => {
                      const earned = trophies.includes(key);
                      return (
                        <div key={key} className={`cdb-trophy${earned ? ' is-earned' : ''}`}>
                          <PixelIcon name={earned ? 'trophy' : 'star'} size={15} />
                          <span>{t(vi, en)}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="cdb-card">
                  <div className="cdb-sec-title">
                    <span>
                      <PixelIcon name="map" size={15} /> {t('Lối tắt nhanh', 'Quick Links')}
                    </span>
                  </div>
                  <div className="cdb-actions" style={{ marginTop: 0 }}>
                    <button type="button" className="cdb-mini-btn is-gold" onClick={() => goDialog('journal')}>
                      <PixelIcon name="scroll" size={15} /> {t('Nhiệm vụ', 'Quests')}
                    </button>
                    <button type="button" className="cdb-mini-btn" onClick={() => goDialog('map')}>
                      <PixelIcon name="map" size={15} /> {t('Bản đồ làng', 'Village Map')}
                    </button>
                    <button type="button" className="cdb-mini-btn" onClick={() => goPanel('guild')}>
                      <PixelIcon name="users" size={15} /> {t('Hội quán', 'Guild')}
                    </button>
                    <button type="button" className="cdb-mini-btn" onClick={() => goPanel('adventure')}>
                      <PixelIcon name="book" size={15} /> {t('Nhật ký cốt truyện', 'Story Journal')}
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
