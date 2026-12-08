import { useLanguage } from '../useLanguage.js';
import { apiFetch } from '../apiFetch';
import React, { useState } from 'react';
import { API_BASE_URL } from '../config';
import MedicalDisclaimerModal, { AI_HEALTH_CONSENT_KEY } from './MedicalDisclaimerModal';
import DisclaimerBanner from './DisclaimerBanner';
import '../style/clinicalCheckup.css';

/**
 * ClinicalVitalCheckup Component (MedTech Standard)
 * Bảng nhập liệu và đánh giá chỉ số sinh tồn (Vital Signs Form): Huyết áp, Đường huyết, SpO2.
 * Trực quan hóa kết quả phân tích y khoa, ngưỡng rủi ro, và cá nhân hóa cấp độ vận động/dinh dưỡng.
 */
const ClinicalVitalCheckup = ({ user, onCheckupSuccess }) => {
  const { t } = useLanguage();
  const [medicalData, setMedicalData] = useState({
    sys: '',
    dia: '',
    glycemic_index: '',
    time: 0, // 0: Lúc đói, 1: Trước bữa ăn, 2: Ngẫu nhiên
    spo2_index: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [medicalResult, setMedicalResult] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMedicalData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTimeSelect = (val) => {
    setMedicalData((prev) => ({
      ...prev,
      time: val,
    }));
  };

  const handleAnalyze = async () => {
    setError(null);

    const hasBp = medicalData.sys !== '' || medicalData.dia !== '';
    const hasGlucose = medicalData.glycemic_index !== '';
    const hasSpo2 = medicalData.spo2_index !== '';

    if (!hasBp && !hasGlucose && !hasSpo2) {
      setError('Vui lòng nhập ít nhất 1 chỉ số y tế (Huyết áp, Đường huyết, hoặc SpO2) để tiến hành phân tích lâm sàng.');
      return;
    }

    setLoading(true);

    const payload = {};
    if (medicalData.sys !== '') payload.sys = Number(medicalData.sys);
    if (medicalData.dia !== '') payload.dia = Number(medicalData.dia);
    if (medicalData.glycemic_index !== '') payload.glycemic_index = Number(medicalData.glycemic_index);
    if (hasGlucose) payload.time = Number(medicalData.time);
    if (medicalData.spo2_index !== '') payload.spo2_index = Number(medicalData.spo2_index);

    try {
      const headers = { "Content-Type": "application/json" };
      const response = await apiFetch(`${API_BASE_URL}/profiles/medical-checkup`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Phân tích y tế thất bại!');
      }

      const normalizedResult = data.result || data;
      setMedicalResult(normalizedResult);
      if (data.saved === false) {
        setError(data.message || 'Đã phân tích, nhưng chưa thể cập nhật hồ sơ.');
      } else if (onCheckupSuccess) {
        onCheckupSuccess(normalizedResult);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getMetricClass = (level) => {
    if (level === 0 || level === 'normal') return { box: 'level-normal', badge: 'badge-normal' };
    if (level === 1 || level === 'warning') return { box: 'level-warning', badge: 'badge-warning' };
    return { box: 'level-danger', badge: 'badge-danger' };
  };

  const [hasConsent, setHasConsent] = useState(() => {
    try {
      return localStorage.getItem(AI_HEALTH_CONSENT_KEY) === 'true';
    } catch {
      return false;
    }
  });

  return (
    <div className="clinical-checkup-container">
      <MedicalDisclaimerModal
        isOpen={!hasConsent}
        onAccept={() => setHasConsent(true)}
      />
      <DisclaimerBanner sticky={true} />
      {/* 1. INPUT FORM CARD */}
      <div className="clinical-checkup-card">
        <div className="clinical-card-header">
          <h3>
            <span role="img" aria-label="medical checkup">🩺</span>
            {t("Kiểm Tra Sức Khỏe & Đo Lường Chỉ Số Sinh Tồn (Vital Signs)", "Health Check and Vital Signs")}
          </h3>
          <p>
            {t("Nhập các chỉ số đo đạc từ thiết bị cá nhân tại nhà để hệ thống AI phân loại thể trạng tham khảo, đánh giá mức độ lưu ý và gợi ý lộ trình tập luyện & thực đơn.", "Enter readings from your home monitoring devices. The AI uses them to provide general health information and suggest activity and meals.")}
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'var(--med-danger-bg)',
            border: '1px solid var(--med-danger-border)',
            color: 'var(--med-danger)',
            padding: '12px 16px',
            borderRadius: 'var(--med-radius-sm)',
            fontSize: '0.88rem',
            marginBottom: '20px',
            fontWeight: 600
          }}>
            ⚠️ {t(error)}
          </div>
        )}

        <div className="clinical-devices-stack">
          {/* DEVICE 1: BLOOD PRESSURE */}
          <div className="clinical-device-block">
            <div className="device-intro">
              <div className="device-icon-clinical">💓</div>
              <div className="device-text-meta">
                <h4>{t("Máy đo Huyết áp Điện tử", "Digital Blood Pressure Monitor")}</h4>
                <span>{t("Đo huyết áp tâm thu (SYS) và tâm trương (DIA) (Đơn vị: mmHg)", "Measure systolic (SYS) and diastolic (DIA) pressure in mmHg.")}</span>
              </div>
            </div>
            <div className="clinical-grid-inputs">
              <div className="clinical-field-group">
                <label htmlFor="sys-input">{t("Huyết áp tâm thu (SYS - Chỉ số tối đa)", "Systolic Blood Pressure (SYS, upper reading)")}</label>
                <div className="clinical-input-wrapper">
                  <input
                    id="sys-input"
                    type="number"
                    name="sys"
                    value={medicalData.sys}
                    onChange={handleInputChange}
                    placeholder="120"
                    className="clinical-input"
                  />
                  <span className="input-suffix">mmHg</span>
                </div>
              </div>
              <div className="clinical-field-group">
                <label htmlFor="dia-input">{t("Huyết áp tâm trương (DIA - Chỉ số tối thiểu)", "Diastolic Blood Pressure (DIA, lower reading)")}</label>
                <div className="clinical-input-wrapper">
                  <input
                    id="dia-input"
                    type="number"
                    name="dia"
                    value={medicalData.dia}
                    onChange={handleInputChange}
                    placeholder="80"
                    className="clinical-input"
                  />
                  <span className="input-suffix">mmHg</span>
                </div>
              </div>
            </div>
          </div>

          {/* DEVICE 2: GLUCOSE */}
          <div className="clinical-device-block">
            <div className="device-intro">
              <div className="device-icon-clinical">🩸</div>
              <div className="device-text-meta">
                <h4>{t("Máy đo Nồng độ Đường huyết", "Blood Glucose Meter")}</h4>
                <span>{t("Kiểm tra glucose máu mao mạch kèm thời điểm đo đạc (Đơn vị: mg/dL)", "Enter your capillary blood glucose reading in mg/dL and when you took it.")}</span>
              </div>
            </div>
            <div className="clinical-grid-inputs">
              <div className="clinical-field-group">
                <label htmlFor="glucose-input">{t("Nồng độ Glucose trong máu", "Blood Glucose")}</label>
                <div className="clinical-input-wrapper">
                  <input
                    id="glucose-input"
                    type="number"
                    name="glycemic_index"
                    value={medicalData.glycemic_index}
                    onChange={handleInputChange}
                    placeholder="95"
                    className="clinical-input"
                  />
                  <span className="input-suffix">mg/dL</span>
                </div>
              </div>
              <div className="clinical-field-group">
                <label>{t("Thời điểm tiến hành đo", "When was the reading taken?")}</label>
                <div className="timing-chips-grid">
                  {[
                    { val: 0, label: "Lúc đói (≥ 8h)" },
                    { val: 1, label: "Trước bữa ăn" },
                    { val: 2, label: "Ngẫu nhiên" },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      className={`timing-chip ${medicalData.time === item.val ? 'active' : ''}`}
                      onClick={() => handleTimeSelect(item.val)}
                    >
                      {t(item.label)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* DEVICE 3: SpO2 */}
          <div className="clinical-device-block">
            <div className="device-intro">
              <div className="device-icon-clinical">💨</div>
              <div className="device-text-meta">
                <h4>{t("Máy đo Nồng độ Oxy trong máu (SpO2)", "Blood Oxygen Monitor (SpO₂)")}</h4>
                <span>{t("Đo độ bão hòa oxy trong máu qua đầu ngón tay (Đơn vị: %)", "Measure blood oxygen saturation using a fingertip sensor (%).")}</span>
              </div>
            </div>
            <div className="clinical-grid-inputs" style={{ gridTemplateColumns: 'minmax(240px, 360px)' }}>
              <div className="clinical-field-group">
                <label htmlFor="spo2-input">{t("Chỉ số bão hòa SpO2 (%)", "SpO₂ (%)")}</label>
                <div className="clinical-input-wrapper">
                  <input
                    id="spo2-input"
                    type="number"
                    name="spo2_index"
                    value={medicalData.spo2_index}
                    onChange={handleInputChange}
                    placeholder="98"
                    className="clinical-input"
                  />
                  <span className="input-suffix">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="clinical-action-bar">
          <button
            type="button"
            className="btn-clinical-analyze"
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? t('Đang phân tích dữ liệu lâm sàng...', "Analyzing measurements...") : t('⚕️ Phân Tích & Đánh Giá Y Tế Lâm Sàng', "⚕️ Analyze Vital Signs")}
          </button>
        </div>
      </div>

      {/* 2. RESULTS & DIAGNOSTIC CARD */}
      {medicalResult && (
        <div className="clinical-results-panel" aria-live="polite">
          <div className="results-header-clinical">
            <h4>
              <span>📊</span>
              {t("Báo Cáo Phân Tích Rủi Ro Lâm Sàng & Đề Xuất Phục Hồi", "Health Risk Summary and Recovery Recommendations")}
            </h4>
            <p>{t("Hệ thống tự động đồng bộ kết quả này vào hồ sơ cá nhân của bạn trên Supabase.", "These results are automatically synced to your personal profile on Supabase.")}</p>
          </div>

          <div className="clinical-status-grid">
            {/* BMI Card */}
            {medicalResult.details?.bmi && (
              <div className={`metric-status-box ${getMetricClass(medicalResult.details.bmi.level).box}`}>
                <div className="metric-top-row">
                  <span className="metric-name">{t("Thể trạng (BMI)", "Body Mass Index (BMI)")}</span>
                  <span className={`metric-badge-clinical ${getMetricClass(medicalResult.details.bmi.level).badge}`}>
                    {t(medicalResult.details.bmi.status)}
                  </span>
                </div>
                <div className="metric-value-huge">{medicalResult.details.bmi.value} <span style={{ fontSize: '0.9rem', color: '#64748b' }}>kg/m²</span></div>
                <p className="metric-risk-comment">{t(medicalResult.details.bmi.risk)}</p>
              </div>
            )}

            {/* Blood Pressure Card */}
            {medicalResult.details?.blood_pressure && (
              <div className={`metric-status-box ${getMetricClass(medicalResult.details.blood_pressure.level).box}`}>
                <div className="metric-top-row">
                  <span className="metric-name">{t("Huyết áp", "Blood Pressure")}</span>
                  <span className={`metric-badge-clinical ${getMetricClass(medicalResult.details.blood_pressure.level).badge}`}>
                    {t(medicalResult.details.blood_pressure.status)}
                  </span>
                </div>
                <div className="metric-value-huge">
                  {medicalResult.details.blood_pressure.sys} / {medicalResult.details.blood_pressure.dia}
                  <span style={{ fontSize: '0.9rem', color: '#64748b' }}> mmHg</span>
                </div>
                <p className="metric-risk-comment">{t(medicalResult.details.blood_pressure.risk)}</p>
              </div>
            )}

            {/* Diabetes Card */}
            {medicalResult.details?.diabete && (
              <div className={`metric-status-box ${getMetricClass(medicalResult.details.diabete.level).box}`}>
                <div className="metric-top-row">
                  <span className="metric-name">{t("Đường huyết", "Blood Glucose")}</span>
                  <span className={`metric-badge-clinical ${getMetricClass(medicalResult.details.diabete.level).badge}`}>
                    {t(medicalResult.details.diabete.status)}
                  </span>
                </div>
                <div className="metric-value-huge">
                  {medicalResult.details.diabete.value}
                  <span style={{ fontSize: '0.9rem', color: '#64748b' }}> mg/dL</span>
                </div>
                <p className="metric-risk-comment">{t(medicalResult.details.diabete.risk)}</p>
              </div>
            )}

            {/* SpO2 Card */}
            {medicalResult.details?.spo2 && (
              <div className={`metric-status-box ${getMetricClass(medicalResult.details.spo2.level).box}`}>
                <div className="metric-top-row">
                  <span className="metric-name">{t("Nồng độ SpO2", "Blood Oxygen (SpO₂)")}</span>
                  <span className={`metric-badge-clinical ${getMetricClass(medicalResult.details.spo2.level).badge}`}>
                    {t(medicalResult.details.spo2.status)}
                  </span>
                </div>
                <div className="metric-value-huge">
                  {medicalResult.details.spo2.value}
                  <span style={{ fontSize: '0.9rem', color: '#64748b' }}> %</span>
                </div>
                <p className="metric-risk-comment">{t(medicalResult.details.spo2.risk)}</p>
              </div>
            )}
          </div>

          {/* Advice Section */}
          <div className="clinical-advice-columns">
            {medicalResult.recommendations?.workout_advice?.length > 0 && (
              <div className="clinical-advice-card workout">
                <h5>{t("🏋️ Chỉ dẫn Vận động & Phục hồi Thể lực", "🏋️ Exercise and Recovery Guidance")}</h5>
                <ul>
                  {medicalResult.recommendations.workout_advice.map((adv, idx) => (
                    <li key={idx}>{t(adv)}</li>
                  ))}
                </ul>
              </div>
            )}

            {medicalResult.recommendations?.diet_advice?.length > 0 && (
              <div className="clinical-advice-card diet">
                <h5>{t("Gợi ý Thực đơn Tham khảo", "Example Meal Suggestions")}</h5>
                <ul>
                  {medicalResult.recommendations.diet_advice.map((adv, idx) => (
                    <li key={idx}>{t(adv)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicalVitalCheckup;
