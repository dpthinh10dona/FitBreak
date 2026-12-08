import { useLanguage } from '../useLanguage.js';
import { apiFetch, getToken } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useState } from 'react';
import '../style/createProfile.css';

const CreateProfile = ({ user, onCreateProfileSuccess }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    nickname: '',
    birth_year: '',
    gender: '',
    height: '',
    weight: '',
    goal: '',
    activity_frequency: '',
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      ...formData,
      gender: formData.gender === 'true',
      birth_year: Number(formData.birth_year),
      height: Number(formData.height),
      weight: Number(formData.weight),
      activity_frequency: Number(formData.activity_frequency)
    };

    try {
      const response = await apiFetch(`${API_BASE_URL}/profiles/create-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409 && onCreateProfileSuccess) {
          const found = await onCreateProfileSuccess({ existing: true });
          if (!found) throw new Error('Không thể tải hồ sơ đã có. Vui lòng thử lại sau.');
          return;
        }
        if (Array.isArray(data.detail)) {
          throw new Error(data.detail[0].msg || 'Dữ liệu nhập vào không hợp lệ!');
        }
        throw new Error(data.detail || data.message || 'Đăng ký thông tin thất bại!');
      }

      if (onCreateProfileSuccess) {
        const found = await onCreateProfileSuccess(data);
        if (!found) throw new Error('Đã lưu nhưng chưa thể tải lại hồ sơ. Vui lòng thử lại sau.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-profile-modal-overlay">
      <div className="create-profile-profile-modal">
        <div className="create-profile-profile-modal-header">
          <div className="create-profile-avatar-frame">
            <span className="create-profile-avatar-emoji">🐉</span>
          </div>
          <div className="create-profile-user-stats-summary">
            <h3 className="create-profile-user-display-name">{t("Chiến binh VitaLab", "VitaLab Warrior")}</h3>

            <div className="create-profile-stat-row">
              <span className="create-profile-stat-icon">❤️</span>
              <div className="create-profile-stat-bar-bg">
                <div className="create-profile-stat-bar-fill hp-bar" style={{ width: '88%' }}></div>
              </div>
              <span className="create-profile-stat-value">44 / 50</span>
            </div>

            <div className="create-profile-stat-row">
              <span className="create-profile-stat-icon">⭐</span>
              <div className="create-profile-stat-bar-bg">
                <div className="create-profile-stat-bar-fill xp-bar" style={{ width: '10%' }}></div>
              </div>
              <span className="create-profile-stat-value">0 / 25</span>
            </div>
          </div>
        </div>

        <div className="create-profile-modal-tabs">
          <button className="create-profile-tab-item active">{t("Thiết lập Hồ sơ", "Profile Setup")}</button>
          <button className="create-profile-tab-item" type="button" disabled>{t("Chỉ số Stats", "Stats")}</button>
          <button className="create-profile-tab-item" type="button" disabled>{t("Thành tựu", "Achievements")}</button>
        </div>

        <div className="create-profile-modal-body">
          <h2 className="create-profile-form-title">{t("Khởi Tạo Nhân Vật & Hồ Sơ", "Set Up Your Character and Profile")}</h2>

          <div className="create-profile-notice-banner">
            {t("Chào mừng bạn! Vui lòng nhập chính xác các thông tin chỉ số bên dưới để hệ thống thiết lập lộ trình nhiệm vụ cá nhân hóa cho bạn.", "Welcome! Confirm your measurements below so VitaLab can personalize your activity plan.")}
          </div>

          {error && <div className="create-profile-error-banner">⚠️ {t(error)}</div>}

          <form onSubmit={handleSubmit} className="create-profile-profile-inputs-form">
            <div className="create-profile-form-group">
              <label>{t("Biệt danh (Nickname)", "Nickname")}</label>
              <input
                type="text"
                name="nickname"
                value={formData.nickname}
                onChange={handleInputChange}
                placeholder={t("Nhập biệt danh, không dùng tên thật", "Enter a nickname instead of your real name")}
                maxLength={32}
                required
              />
            </div>

            <div className="create-profile-form-row-2">
              <div className="create-profile-form-group">
                  <label>{t("Năm sinh", "Birth Year")}</label>
                <input
                  type="number"
                  name="birth_year"
                  value={formData.birth_year}
                  onChange={handleInputChange}
                  placeholder={t("Ví dụ: 2000", "Example: 2000")}
                  required
                />
              </div>

              <div className="create-profile-form-group">
                <label>{t("Giới tính (Gender)", "Gender")}</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">{t("-- Chọn giới tính --", "-- Select a gender --")}</option>
                  <option value="true">Nam</option>
                  <option value="false">{t("Nữ", "Female")}</option>
                </select>
              </div>
            </div>

            <div className="create-profile-form-row-2">
              <div className="create-profile-form-group">
                <label>{t("Chiều cao (cm)", "Height (cm)")}</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder={t("Chiều cao", "Height")}
                  required
                />
              </div>

              <div className="create-profile-form-group">
                <label>{t("Cân nặng (kg)", "Weight (kg)")}</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder={t("Cân nặng", "Weight")}
                  required
                />
              </div>
            </div>

            <div className="create-profile-form-group">
              <label>{t("Mục tiêu rèn luyện (Goal)", "Fitness Goal")}</label>
              <select
                name="goal"
                value={formData.goal}
                onChange={handleInputChange}
                required
              >
                <option value="">{t("-- Chọn mục tiêu --", "-- Select a goal --")}</option>
                <option value="giảm cân">{t("Giảm cân", "Lose weight")}</option>
                <option value="cân bằng">{t("Cân bằng", "Maintain fitness")}</option>
                <option value="tăng cơ">{t("Tăng cơ", "Build muscle")}</option>
              </select>
            </div>

            <div className="create-profile-form-group">
              <label>{t("Tần suất vận động (Activity Frequency)", "Activity Frequency")}</label>
              <select
                name="activity_frequency"
                value={formData.activity_frequency}
                onChange={handleInputChange}
                required
              >
                <option value="">{t("-- Chọn tần suất vận động --", "-- Select an activity frequency --")}</option>
                <option value="1">{t("Ít vận động / Lâu lâu mới vận động", "Sedentary / Occasional activity")}</option>
                <option value="2">{t("Vận động từ 1-4 buổi / tuần", "Active 1–4 days a week")}</option>
                <option value="3">{t("Vận động từ 5-7 buổi / tuần", "Active 5–7 days a week")}</option>
              </select>
            </div>

            <div className="create-profile-form-footer">
              <button type="submit" className="create-profile-save-btn" disabled={loading}>
                {loading ? t('Đang lưu...', "Saving...") : t('Lưu Hồ Sơ & Bắt Đầu', "Save Profile and Start")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProfile;
