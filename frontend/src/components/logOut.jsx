import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useState } from 'react';
import { useLanguage } from '../useLanguage.js';
import { PixelIcon } from '../world/PixelIcons';
import "../style/logOut.css";

const LogOut = ({ onLogoutSuccess }) => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);

    let notice = '';
    try {
      const response = await apiFetch(`${API_BASE_URL}/session/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: "include",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(t("Đăng xuất thất bại", "Sign out failed"));
      }
      const data = await response.json();
      if (!data.revoked) notice = t('Chưa xác nhận thu hồi phiên trên máy chủ.', 'Server sign-out could not be confirmed.');
    } catch {
      // Thu hồi phiên phía máy chủ là best-effort. Người dùng vẫn phải có thể
      // đăng xuất khỏi thiết bị khi backend chậm, mất mạng hoặc lỗi CORS.
      notice = t(
        'Chưa xác nhận đăng xuất. Hãy kết nối lại và kiểm tra phiên trên thiết bị này.',
        'Sign-out unconfirmed. Reconnect and check the session on this device.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (onLogoutSuccess) {
        onLogoutSuccess(notice);
      }
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      className="log-out-btn"
      onClick={handleLogout}
      disabled={loading}
      title={t("Đăng xuất khỏi phiên làm việc", "Log out of your session")}
    >
      <span className="log-out-icon"><PixelIcon name="arrowLeft" size={16} /></span>
      <span>{loading ? '...' : t('Đăng xuất', 'Log Out')}</span>
    </button>
  );
};

export default LogOut;
