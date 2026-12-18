import React from 'react';
import LogOut from './logOut';
import CoinIcon from './CoinIcon';
import LanguageSelect from './LanguageSelect';
import { HelpCircle } from 'lucide-react';
import { useLanguage } from '../useLanguage.js';
import '../style/patientHeader.css';

/**
 * PatientHeader Component
 * Giao diện Header & Vitals Summary y khoa chuẩn mực (Clinical & MedTech Web Platform).
 * Đáp ứng chuẩn WCAG 2.1 AA, Mobile-First, hạn chế tải nhận thức (low cognitive load).
 */
const PatientHeader = ({
  user,
  activeTab,
  onSelectTab,
  onLogout,
  summaryOnly, hideGame, onOpenTour
}) => {
  const { lang, t } = useLanguage();
  const name = user?.nickname || t("Chiến binh", "User");
  const height = user?.height || 0;
  const weight = user?.weight || 0;
  const bmi = height > 0 ? (weight / ((height / 100) ** 2)).toFixed(1) : user?.bmi || "--";
  const levelOfActivity = user?.level_of_physical_activity || "medium";
  const foodRecommendation = user?.food_recommendation;
  const coins = user?.coins || 0;

  // Đánh giá thể trạng BMI theo chuẩn WHO / Y tế Châu Á
  const getBmiStatus = (bmiVal) => {
    const val = parseFloat(bmiVal);
    if (isNaN(val)) return { text: t("Chưa đo đạc", "Not measured"), badge: "badge-primary" };
    if (val < 18.5) return { text: t("Nhẹ cân (CED)", "Underweight"), badge: "badge-warning" };
    if (val < 23.0) return { text: t("Thể trạng chuẩn", "Normal"), badge: "badge-success" };
    if (val < 25.0) return { text: t("Tiền béo phì", "Overweight"), badge: "badge-warning" };
    return { text: t("Béo phì / Cần điều chỉnh", "Obese / Needs care"), badge: "badge-danger" };
  };

  // Cường độ vận động y tế
  const getActivityLevelLabel = (lvl) => {
    switch (lvl) {
      case 'heavy':
        return { text: t('Cường độ cao (Heavy)', 'High Intensity (Heavy)'), badge: 'badge-primary' };
      case 'medium':
        return { text: t('Cường độ vừa (Medium)', 'Moderate (Medium)'), badge: 'badge-success' };
      case 'light':
      default:
        return { text: t('Vận động nhẹ / Phục hồi (Light)', 'Light / Recovery (Light)'), badge: 'badge-warning' };
    }
  };

  const bmiMeta = getBmiStatus(bmi);
  const activityMeta = getActivityLevelLabel(levelOfActivity);

  const navItems = [
    { id: 'tasks', label: t('Vận Động', 'Workout') },
    { id: 'profile', label: t('Chỉ Số Cá Nhân', 'Health Vitals') },
    { id: 'food', label: t('Thực Đơn', 'Meal Plan') },
    { id: 'schedule', label: t('Lịch Tập', 'Schedule') },
    ...hideGame ? [] : [
      { id: 'adventure', label: t('Phiêu Lưu', 'Adventure') },
      { id: 'team', label: t('Nhóm', 'Team') },
      { id: 'shop', label: t('Vật Phẩm', 'Shop') },
    ],
    { id: 'privacy', label: t('Quyền Riêng Tư', 'Privacy') },
  ];

  return (
    <div className="patient-header-container" role={summaryOnly ? "region" : "banner"}>
      {/* 1. TOPBAR NAVIGATION */}
      {!summaryOnly && <div className="patient-header-topbar">
        <div 
          className="patient-brand" 
          onClick={() => onSelectTab('tasks')}
          role="button"
          tabIndex={0}
          aria-label={t("Về trang chủ VitaLab", "Go to VitaLab home")}
        >
          <div className="patient-brand-logo" aria-hidden="true">
            VL
          </div>
          <div className="patient-brand-text">
            <h1>VitaLab</h1>
            <span>Clinical Platform</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="patient-nav" aria-label={t("Điều hướng hệ thống", "Main navigation")}>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`patient-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectTab(item.id);
              }}
              aria-current={activeTab === item.id ? 'page' : undefined}
            >
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* User Status & Log Out */}
        <div className="patient-actions">
          <LanguageSelect variant="inline" />

          {onOpenTour && (
            <button
              type="button"
              className="patient-tour-pill-btn"
              onClick={onOpenTour}
              title={t("Xem lại hướng dẫn lộ trình", "Replay onboarding guide")}
            >
              <HelpCircle size={15} />
              <span>{t('Hướng dẫn', 'Guide')}</span>
            </button>
          )}

          <div hidden={hideGame} style={hideGame ? {display:'none'} : undefined} className="patient-profile-pill">
            <CoinIcon size={16} />
            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#b45309' }}>
              {coins.toLocaleString(lang)}
            </span>
          </div>

          <div className="patient-profile-pill">
            <div className="patient-avatar-circle" aria-hidden="true">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="patient-profile-info">
              <p className="patient-name">{name}</p>
              <p className="patient-status-indicator">{t('Đã đồng bộ', 'Synced')}</p>
            </div>
          </div>

          <LogOut onLogoutSuccess={onLogout} />
        </div>
      </div>}

      {/* 2. PATIENT SUMMARY & CLINICAL VITALS BANNER (Chỉ hiển thị tại tab Ghi Chú Chỉ Số Cá Nhân) */}
      {activeTab === 'profile' && (
      <div className="patient-vitals-banner">
        <div className="patient-banner-card">
          {/* Header Row of Banner */}
          <div className="patient-banner-header">
            <div className="patient-meta-group">
              <div className="patient-big-avatar" aria-hidden="true">
                {name.charAt(0).toUpperCase()}
              </div>
              <div className="patient-meta-text">
                <h2>{t("Hồ Sơ Sức Khỏe: ", "Health Profile: ")}{name}</h2>
                <p>{t("Phân loại thể trạng: ", "Health classification: ")}<strong>{bmiMeta.text}</strong></p>
              </div>
            </div>

            <div className="patient-badge-row">
              <span className={`clinical-badge ${bmiMeta.badge}`}>
                BMI {bmi} kg/m²
              </span>
              <span className={`clinical-badge ${activityMeta.badge}`}>
                {activityMeta.text}
              </span>
            </div>
          </div>

          {/* Vitals Quick Cards Grid */}
          <div className="patient-vitals-grid">
            {/* Card 1: BMI */}
            <div className="vital-card">
              <div className="vital-card-top">
                <span className="vital-title">{t("Thể trạng (BMI)", "Body mass index (BMI)")}</span>
              </div>
              <div className="vital-value-row">
                <span className="vital-value">{bmi}</span>
                <span className="vital-unit">kg/m²</span>
              </div>
              <div className="vital-evaluation" style={{ color: bmiMeta.badge === 'badge-success' ? '#15803d' : '#b45309' }}>
                ● {bmiMeta.text}
              </div>
            </div>

            {/* Card 2: Cân nặng & Chiều cao */}
            <div className="vital-card">
              <div className="vital-card-top">
                <span className="vital-title">{t("Chỉ số hình thể", "Body measurements")}</span>
              </div>
              <div className="vital-value-row">
                <span className="vital-value">{weight || '--'}</span>
                <span className="vital-unit">kg / {height || '--'} cm</span>
              </div>
              <div className="vital-evaluation" style={{ color: '#71717a' }}>
                {t("Đo đạc kiểm tra định kỳ", "Routine measurements")}
              </div>
            </div>

            {/* Card 3: Nhu cầu Năng Lượng / TDEE */}
            <div className="vital-card">
              <div className="vital-card-top">
                <span className="vital-title">{t("Năng lượng mục tiêu (TDEE)", "Target energy intake (TDEE)")}</span>
              </div>
              <div className="vital-value-row">
                <span className="vital-value">{user?.calories_need || user?.tdee || '2,000'}</span>
                <span className="vital-unit">{t("kcal/ngày", "kcal/day")}</span>
              </div>
              <div className="vital-evaluation" style={{ color: '#0f766e' }}>
                {t("Đạm mục tiêu: ", "Protein target: ")}<strong>{user?.protein_need || user?.protein || '75'}g</strong>
              </div>
            </div>

            {/* Card 4: Chế độ Vận động */}
            <div className="vital-card">
              <div className="vital-card-top">
                <span className="vital-title">{t("Cường độ khuyến nghị", "Recommended intensity")}</span>
              </div>
              <div className="vital-value-row">
                <span className="vital-value" style={{ textTransform: 'capitalize' }}>
                  {levelOfActivity}
                </span>
              </div>
              <div className="vital-evaluation" style={{ color: '#71717a' }}>
                {t("Đồng bộ theo lộ trình vận động", "Synced with your workout plan")}
              </div>
            </div>
          </div>

          {/* Card 5: Lời khuyên y khoa cá nhân hóa */}
          {foodRecommendation && (
            <div className="patient-diet-notice">
              <div className="diet-notice-content">
                <h4>{t("Thông tin sức khỏe & Gợi ý thực đơn tham khảo", "Health information and example meal plans")}</h4>
                <p>{foodRecommendation}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};

export default PatientHeader;
