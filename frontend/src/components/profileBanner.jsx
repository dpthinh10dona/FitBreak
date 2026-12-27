import { useEquippedAvatar } from '../useEquippedAvatar';
import { useLanguage } from '../useLanguage.js';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useEffect, useState, useCallback, useRef } from 'react';
import { PixelIcon } from '../world/PixelIcons.jsx';
import AvatarDisplay from './avatarDisplay';
import '../style/profileBanner.css';

const ProfileBanner = ({ user, teamName, avatarVersion, level }) => {
  const { lang, t } = useLanguage();
  const name = user?.nickname || 'Chiến binh';
  const damage = user?.damage ?? user?.str ?? 1;
  const coins = user?.coins ?? 0;

  const activeTeam = user?.team || teamName || 1;
  const userId = user?.id || user?.user_id;

  const equippedUrls = useEquippedAvatar(userId, avatarVersion);
  const [boss, setBoss] = useState({
    boss_id: 1,
    boss_name: 'Raid Boss Hắc Long',
    health: 100,
    max_health: 100,
    reward_coins: 25,
    image_url: ''
  });
  const [isHit, setIsHit] = useState(false);

  const requestIdRef = useRef(0);
  const hitTimerRef = useRef(null);

  const fetchBossData = useCallback(async () => {
    if (!activeTeam) return;
    const myRequestId = ++requestIdRef.current;

    const headers = {
      'Content-Type': 'application/json'
    };
    try {
      const resBoss = await apiFetch(`${API_BASE_URL}/get-raid-boss/${activeTeam}`, {
        headers,
        cache: 'no-store'
      });

      if (myRequestId !== requestIdRef.current) return;

      if (resBoss.ok) {
        const bossData = await resBoss.json();

        if (myRequestId !== requestIdRef.current) return;

        setBoss((prev) => {
          const isSameBoss = prev.boss_id != null && bossData.boss_id === prev.boss_id;
          const isStaleHealth = isSameBoss && bossData.health > prev.health;
          return {
            ...bossData,
            health: isStaleHealth ? prev.health : bossData.health
          };
        });
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu boss:', err);
    }
  }, [activeTeam]);

  useEffect(() => {
    fetchBossData();
  }, [fetchBossData, avatarVersion]);

  useEffect(() => {
    const handleBossUpdated = (event) => {
      const bossResult = event.detail;

      if (bossResult && bossResult.boss_defeated) {
        const next = bossResult.next_boss;
        if (next) {
          setBoss((prev) => ({
            ...prev,
            boss_id: next.id,
            boss_name: next.name,
            health: next.health,
            max_health: next.health,
            reward_coins: next.reward_coins
          }));
        }
        fetchBossData();
      } else if (bossResult && typeof bossResult.current_health === 'number') {
        setBoss((prev) => ({ ...prev, health: bossResult.current_health }));
      } else {
        fetchBossData();
      }

      setIsHit(true);
      if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
      hitTimerRef.current = setTimeout(() => setIsHit(false), 300);
    };

    window.addEventListener('raid:boss-updated', handleBossUpdated);
    return () => {
      window.removeEventListener('raid:boss-updated', handleBossUpdated);
      if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
    };
  }, [fetchBossData]);

  const maxHp = Number(boss.max_health) > 0 ? Number(boss.max_health) : 1;
  const curHp = Math.max(0, Number(boss.health) || 0);
  const healthPercentage = Math.max(0, Math.min(100, (curHp / maxHp) * 100));
  const isLowHp = healthPercentage <= 35;

  return (
    <div className="profile-banner">
      <div className="profile-banner-inner">
        <div className="user-profile-group">
          <div className="avatar-box">
            <AvatarDisplay equippedItems={equippedUrls} />
            {level && <div className="avatar-rank-badge">LVL {level}</div>}
          </div>

          <div className="user-info">
            <div className="user-name-row">
              <h3>{user?.nickname || t(name)}</h3>
              <span className="user-team-badge">
                <PixelIcon name="users" size={13} />
                {t(`Đội #${activeTeam}`, `Team #${activeTeam}`)}
              </span>
            </div>
            <div className="user-stats-text">
              <div className="stat-pill stat-damage">
                <span className="stat-icon">
                  <PixelIcon name="sword" size={15} />
                </span>
                <span className="stat-num">{damage}</span>
                <span className="stat-label">DMG</span>
              </div>
              <div className="stat-pill stat-coins">
                <span className="stat-icon">
                  <PixelIcon name="coin" size={15} />
                </span>
                <span className="stat-num">{coins.toLocaleString(lang)}</span>
                <span className="stat-label">{t('Xu', 'Coins')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`boss-section ${isHit ? 'boss-hit' : ''}`}>
          <div className="boss-tag-banner">
            <span className="boss-tag-dot" aria-hidden="true"></span>
            <PixelIcon name="flame" size={14} />
            <span>{t('BOSS RÈN LUYỆN ĐANG MỞ', 'ACTIVE RAID BOSS')}</span>
          </div>

          <div className="boss-details">
            <div className="boss-header">
              <span className="boss-title">{t(boss.boss_name)}</span>
              <span className="boss-reward">
                <PixelIcon name="coin" size={14} />
                +{boss.reward_coins} {t('Xu', 'Coins')}
              </span>
            </div>

            <div className="boss-hp-container">
              <div
                className="boss-hp-bar"
                role="progressbar"
                aria-label={t('Máu Boss rèn luyện', 'Workout boss HP')}
                aria-valuenow={curHp}
                aria-valuemin={0}
                aria-valuemax={maxHp}
              >
                <div
                  className={`boss-hp-fill ${isLowHp ? 'is-low' : ''}`}
                  style={{ width: `${healthPercentage}%` }}
                ></div>
              </div>
              <div className="boss-hp-meta">
                <span className="boss-hp-percent">
                  <PixelIcon name={isLowHp ? 'flame' : 'shield'} size={13} />
                  {Math.round(healthPercentage)}%
                </span>
                <span className="boss-hp-text">
                  {curHp} / {boss.max_health} HP
                </span>
              </div>
            </div>
          </div>

          <div className="boss-avatar">
            {boss.image_url ? (
              <img src={boss.image_url} alt={t(boss.boss_name)} />
            ) : (
              <div className="boss-placeholder" aria-hidden="true">
                <PixelIcon name="shield" size={44} />
                <span className="boss-placeholder-label">BOSS</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileBanner;
