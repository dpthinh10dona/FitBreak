import { useLanguage } from '../useLanguage.js';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useState, useEffect, useCallback } from 'react';
import AvatarDisplay from './avatarDisplay';
import { PixelIcon } from '../world/PixelIcons';
import { EquipPixelIcon } from '../world/heroArt';
import '../style/shop.css';

const CATEGORIES = [
  { id: 'all', icon: 'sparkles', vi: 'Tất cả', en: 'All' },
  { id: 'shirt', icon: 'shield', vi: 'Áo', en: 'Shirts' },
  { id: 'hair', icon: 'sparkles', vi: 'Tóc', en: 'Hair' },
  { id: 'skin', icon: 'bag', vi: 'Da', en: 'Skin' },
  { id: 'background', icon: 'map', vi: 'Phông nền', en: 'Backdrops' },
  { id: 'weapon', icon: 'sword', vi: 'Vũ khí', en: 'Weapons' },
];

const Shop = ({ user, onUpdateCoins, onAvatarUpdated, onStatsUpdated }) => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [moreItems, setMoreItems] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  const [equippedUrls, setEquippedUrls] = useState({
    background: null,
    skin: null,
    shirt: null,
    hair: null,
    weapon: null,
  });

  const currentUserId = user?.id || user?.user_id;

  const getItemCategory = (name = '') => {
    const lower = name.toLowerCase();
    if (lower.includes('shirt')) return 'shirt';
    if (lower.includes('hair')) return 'hair';
    if (lower.includes('skin')) return 'skin';
    if (lower.includes('background')) return 'background';
    return 'weapon';
  };

  const fetchShopAndAvatarData = useCallback(async (offset = 0) => {
    try {
      setLoading(true);
      setError('');

      const headers = {
        'Content-Type': 'application/json',
      };

      const options = new URLSearchParams({ offset: String(offset) });
      if (currentUserId) options.set('user_id', currentUserId);
      const url = `${API_BASE_URL}/items?${options}`;
      const resItems = await apiFetch(url, { headers });
      const rawText = await resItems.text();

      if (!resItems.ok) {
        setError('Lỗi tải vật phẩm: ' + rawText);
        if (!offset) setItems([]);
      } else {
        const data = JSON.parse(rawText);
        const page = Array.isArray(data) ? data : [];
        setItems((previous) => (offset ? [...previous, ...page] : page));
        setMoreItems(resItems.headers.get('X-Has-More') === 'true');
      }

      if (currentUserId && !offset) {
        const resAvatar = await apiFetch(`${API_BASE_URL}/user/equipped-avatar/${currentUserId}`, { headers });
        if (resAvatar.ok) {
          const avatarData = await resAvatar.json();
          setEquippedUrls(avatarData);
        }
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu Cửa hàng:', err);
      setError('Lỗi kết nối: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    fetchShopAndAvatarData();
  }, [fetchShopAndAvatarData]);

  const handlePurchase = async (item) => {
    if ((user?.coins || 0) < item.price) {
      setMessage('Bạn không đủ Coins!');
      return;
    }

    try {
      const res = await apiFetch(`${API_BASE_URL}/purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: String(currentUserId),
          item_id: item.item_id,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessage(data.detail || data.message || 'Mua hàng thất bại');
        return;
      }

      setMessage(`Đã mua và trang bị: ${item.name}!`);
      if (onUpdateCoins) onUpdateCoins(data.remaining_coin);

      await fetchShopAndAvatarData();
      if (onAvatarUpdated) onAvatarUpdated();
      if (onStatsUpdated) await onStatsUpdated();
    } catch (err) {
      console.error('Lỗi mua hàng:', err);
      setMessage('Có lỗi xảy ra khi mua hàng!');
    }
  };

  const handleEquip = async (item) => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/equip`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: currentUserId,
          item_id: item.item_id,
        }),
      });

      if (!res.ok) {
        setMessage('Trang bị thất bại!');
        return;
      }

      setMessage(`Đã trang bị thành công: ${item.name}!`);
      await fetchShopAndAvatarData();
      if (onAvatarUpdated) onAvatarUpdated();
      if (onStatsUpdated) await onStatsUpdated();
    } catch (err) {
      console.error('Lỗi trang bị:', err);
      setMessage('Có lỗi xảy ra khi trang bị!');
    }
  };

  const filteredItems =
    activeCategory === 'all'
      ? items
      : items.filter((item) => getItemCategory(item.name) === activeCategory);

  const previewEquipped = equippedUrls?.background
    ? equippedUrls
    : { ...equippedUrls, background: undefined };

  return (
    <div className="shop-container">
      <div className="shop-preview-section">
        <div className="shop-preview-header">
          <span className="shop-preview-badge">{t('KHO VŨ KHÍ', 'ARMORY')}</span>
          <h3>{t('Xem trước Nhân vật', 'Character Preview')}</h3>
        </div>

        <div className="avatar-preview-box">
          <AvatarDisplay equippedItems={previewEquipped} player={user} />
        </div>

        <div className="shop-preview-stats">
          <div className="preview-stat-item">
            <span>{t('Ví vàng:', 'Coin balance:')}</span>
            <span className="preview-stat-gold">
              <PixelIcon name="coin" size={16} /> {(user?.coins || 0).toLocaleString()}
            </span>
          </div>
          <div className="preview-stat-item">
            <span>{t('Sức mạnh:', 'Strength:')}</span>
            <span className="preview-stat-str">
              <PixelIcon name="sword" size={16} /> {user?.damage || user?.str || 1} DMG
            </span>
          </div>
        </div>

        {message && <div className="shop-message">{t(message)}</div>}
      </div>

      <div className="shop-items-section">
        <div className="shop-section-header">
          <div className="shop-title-group">
            <h2>
              <PixelIcon name="shield" size={24} />
              <span>{t('Kho Trang Bị', 'Equipment Armory')}</span>
            </h2>
            <p>
              {t(
                'Trang bị cho anh hùng để gia tăng sức tấn công khi đánh Boss!',
                'Equip your hero to deal more damage to raid bosses.',
              )}
            </p>
          </div>
        </div>

        <div className="category-tabs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <PixelIcon name={cat.icon} size={15} />
              <span>{t(cat.vi, cat.en)}</span>
            </button>
          ))}
        </div>

        {error && <div className="shop-error-box">{t(error)}</div>}

        {loading ? (
          <div className="shop-loading-box">
            <div className="shop-spinner"></div>
            <span>{t('Đang tải kho trang bị...', 'Loading equipment...')}</span>
          </div>
        ) : filteredItems.length === 0 ? (
          !error && (
            <p className="empty-category-msg">
              {moreItems
                ? t(
                    'Trang hiện tại chưa có vật phẩm thuộc danh mục này.',
                    'There are no items in this category on the current page.',
                  )
                : t(
                    'Không có vật phẩm nào trong danh mục này.',
                    'There are no items in this category.',
                  )}
            </p>
          )
        ) : (
          <div className="items-grid">
            {filteredItems.map((item) => {
              const cat = getItemCategory(item.name);
              return (
                <div
                  key={item.item_id}
                  className={`item-card ${item.is_equipped ? 'item-equipped-card' : ''}`}
                >
                  <div className="item-image-wrapper">
                    <div className="item-image">
                      <EquipPixelIcon item={item} category={cat} size={64} />
                    </div>
                    {item.is_equipped && (
                      <span className="item-active-ribbon">
                        <PixelIcon name="check" size={11} /> {t('ĐANG DÙNG', 'EQUIPPED')}
                      </span>
                    )}
                  </div>

                  <div className="item-info">
                    <h4>{t(item.name)}</h4>
                    <div className="item-stats-row">
                      <span className="item-stat">+{item.strength} DMG</span>
                      <span className="item-price">
                        <PixelIcon name="coin" size={14} /> {item.price}
                      </span>
                    </div>
                  </div>

                  <div className="item-actions">
                    {item.is_equipped ? (
                      <button type="button" className="btn-equipped" disabled>
                        <PixelIcon name="check" size={14} />
                        <span>{t('Đang dùng', 'Equipped')}</span>
                      </button>
                    ) : item.is_owned ? (
                      <button type="button" className="btn-equip" onClick={() => handleEquip(item)}>
                        <PixelIcon name="shield" size={14} />
                        <span>{t('Trang bị', 'Equip')}</span>
                      </button>
                    ) : (
                      <button type="button" className="btn-buy" onClick={() => handlePurchase(item)}>
                        <PixelIcon name="coin" size={14} />
                        <span>{t('Mua ngay', 'Buy now')}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {moreItems && !loading && (
          <button
            type="button"
            className="tab-btn shop-more-btn"
            onClick={() => fetchShopAndAvatarData(items.length)}
          >
            <PixelIcon name="bag" size={15} />
            <span>{t('Xem thêm vật phẩm', 'Show more items')}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Shop;
