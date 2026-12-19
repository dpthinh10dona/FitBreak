import { MealReward } from '../world/Wellness';
import { useLanguage } from '../useLanguage.js';
import { formatIngredients, formatMealName } from '../englishFoodNames.js';
import { apiFetch, getToken } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useState, useEffect } from 'react';
import SafetyGuardrailAlert from './safetyGuardrailAlert';
import AiTransparencyBadge, { DeterministicBadge } from './AiTransparencyBadge';
import '../style/clinicalDiet.css';

/**
 * ClinicalNutritionModule Component (MedTech Standards)
 * Thiết kế giao diện tư vấn dinh dưỡng y khoa chuyên sâu:
 * - Đồng bộ với hồ sơ sinh tồn (TDEE, Protein, Lời khuyên bệnh lý).
 * - Kiểm soát ngân sách, lọc kiêng cữ dị ứng y khoa nghiêm ngặt.
 * - Trực quan hóa 3 bữa ăn (Sáng, Trưa, Tối) với thanh Macro vi chất, hệ số khẩu phần và phân tích lâm sàng từ AI.
 */
const ClinicalNutritionModule = ({ rewards, user, syncVersion = 0, onHealthModeCleared, gameMode = false }) => {
  const { lang, t } = useLanguage();
  const formatHealthNote = (note) => lang === 'en'
    ? note.split(/;\s*/).map((advice) => t(advice.trim())).join('; ')
    : note;
  const [formData, setFormData] = useState({
    calories_need: '',
    protein_need: '',
    daily_budget: '120000',
    aim: 'Duy trì',
    diet_type: 'Không kiêng',
    allergen: ''
  });

  const [profile, setProfile] = useState(user || null);
  const [error, setError] = useState(null);
  const [healthModeError, setHealthModeError] = useState(null);
  const [clearingHealthMode, setClearingHealthMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [guardrailData, setGuardrailData] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = getToken();
        let data = null;
        if (token) {
          const res = await apiFetch(`${API_BASE_URL}/profiles/me`, {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (res.ok) {
            data = await res.json();
          }
        }

        if (data) {
          setProfile((current) => ({ ...current, ...data }));
          let mappedGoal = 'Duy trì';
          if (data.goal) {
            const goalLower = data.goal.toLowerCase();
            if (goalLower.includes('tăng cơ')) mappedGoal = 'Tăng cơ';
            else if (goalLower.includes('giảm cân')) mappedGoal = 'Giảm cân';
            else if (goalLower.includes('duy trì') || goalLower.includes('cân bằng')) mappedGoal = 'Duy trì';
          }

          setFormData((prev) => ({
            ...prev,
            calories_need: String(data.tdee || data.calories_need || 2000),
            protein_need: String(data.protein || data.protein_need || 75),
            aim: mappedGoal
          }));
        }
      } catch (err) {
        console.error("Lỗi khi tải profile:", err);
      }
    };

    fetchUserProfile();
  }, [user, syncVersion]);

  const isAdaptiveHealthMode =
    Boolean(resultData?.applied_health_mode?.active) ||
    profile?.status_flag === 'restrict_heavy_exercise';

  const handleClearHealthMode = async () => {
    if (clearingHealthMode) return;
    setClearingHealthMode(true);
    setHealthModeError(null);
    try {
      const token = getToken();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const res = await apiFetch(`${API_BASE_URL}/chatbot/health-flags`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setProfile((prev) => (prev ? { ...prev, status_flag: 'maintain_activity' } : prev));
        setResultData((prev) =>
          prev
            ? { ...prev, applied_health_mode: { active: false, label: null, trigger_flag: null } }
            : prev
        );
        if (onHealthModeCleared) onHealthModeCleared();
      } else {
        const failure = await res.json().catch(() => ({}));
        setHealthModeError(failure.detail || 'Chưa thể gỡ cảnh báo sức khỏe. Vui lòng thử lại.');
      }
    } catch (err) {
      setHealthModeError(err.message || 'Chưa thể gỡ cảnh báo sức khỏe.');
    } finally {
      setClearingHealthMode(false);
    }
  };

  const allergenOptions = [
    { id: 'đậu', label: 'Đậu phộng / Đậu nành' },
    { id: 'hải sản', label: 'Hải sản có vỏ' },
    { id: 'lactose', label: 'Sữa bò & Sản phẩm từ lactose' },
  ];

  const handleAllergenToggle = (id) => {
    const current = formData.allergen ? formData.allergen.split(';') : [];
    let updated;
    if (current.includes(id)) {
      updated = current.filter(item => item !== id);
    } else {
      updated = [...current, id];
    }
    setFormData(prev => ({ ...prev, allergen: updated.join(';') }));
  };

  const handleBudgetPreset = (amount) => {
    setFormData(prev => ({ ...prev, daily_budget: amount }));
  };

  const handleSubmit = async (e, isRefresh = false) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setGuardrailData(null);

    const budgetNum = Number(formData.daily_budget);
    if (!budgetNum || budgetNum <= 0) {
      setError('Vui lòng cung cấp ngân sách dinh dưỡng hợp lệ mỗi ngày.');
      setLoading(false);
      return;
    }

    try {
      const token = getToken();
      if (!token) {
        setError(t('Vui lòng đăng nhập để tạo thực đơn cá nhân.', 'Sign in to generate a personal meal plan.'));
        return;
      }
      const activityMinutesByFrequency = { 1: 60, 2: 120, 3: 180 };
      const profileFreeMinutes = Number(profile?.free_minutes_per_week);
      const derivedFreeMinutes = activityMinutesByFrequency[Number(profile?.activity_frequency)];
      const payload = {
        calories_need: Number(formData.calories_need || profile?.tdee || 2000),
        protein_need: Number(formData.protein_need || profile?.protein || 75),
        daily_budget: budgetNum,
        aim: formData.aim || 'Duy trì',
        diet_type: formData.diet_type || 'Không kiêng',
        allergen: formData.allergen || null,
        food_recommendation: profile?.food_recommendation || null,
        height_cm: Number(profile?.height) || null,
        weight_kg: Number(profile?.weight) || null,
        age: profile?.birth_year ? new Date().getFullYear() - Number(profile.birth_year) : null,
        free_minutes_per_week: Number.isFinite(profileFreeMinutes) && profileFreeMinutes >= 0
          ? profileFreeMinutes
          : (derivedFreeMinutes ?? null),
        medical_conditions: Array.isArray(profile?.medical_conditions)
          ? profile.medical_conditions
          : (profile?.medical_conditions ? [String(profile.medical_conditions)] : []),
        user_notes: profile?.user_notes || '',
      };

      if (isRefresh && resultData?.meals) {
        payload.exclude_dishes = resultData.meals.map(m => {
          let name = m.name || m.dish_name || '';
          return name.replace(/\s*\(x[\d.]+\s*phần\)/i, '').trim();
        });
      }

      const response = await apiFetch(`${API_BASE_URL}/food-suggest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Lỗi phân tích thực đơn y khoa!');
      }

      if (data.success === false && data.result?.guardrail) {
        setGuardrailData(data.result.guardrail);
        return;
      }

      setResultData(data.result || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResultData(null);
    setError(null);
    setGuardrailData(null);
  };

  return (
    <div className="clinical-diet-container">
      {/* 1. MODULE BANNER */}
      {!gameMode && <header className="clinical-diet-header">
        <div className="clinical-diet-icon">🥗</div>
        <div className="clinical-diet-title-group">
          <h2>{t("Gợi Ý Thực Đơn Tham Khảo & Thực Đơn AI", "Example Meal Plans and AI Meal Planning")}</h2>
          <p>{t("Thiết lập thực đơn tham khảo, đo lường năng lượng TDEE và vi chất cá nhân hóa theo chỉ số sức khỏe.", "Build an example meal plan based on your estimated energy and nutrient needs.")}</p>
        </div>
      </header>}

      {profile?.birth_year && new Date().getFullYear() - Number(profile.birth_year) < 18 && (
        <div
          className="med-disclaimer-banner"
          style={{ marginBottom: '16px', backgroundColor: '#f0f9ff', borderColor: '#bae6fd', color: '#0369a1' }}
        >
          <p className="med-disclaimer-banner-text" style={{ color: '#0c4a6e' }}>
            <strong>{t("Gợi ý:", "Tip:")}</strong>{t(" Ở độ tuổi phát triển thể chất (12–17 tuổi), cơ thể cần đầy đủ dưỡng chất để tăng trưởng chiều cao và trí lực. Hãy chia sẻ thực đơn tham khảo này với bố mẹ hoặc người giám hộ để cùng chuẩn bị bữa ăn phù hợp nhất nhé!", " At ages 12–17, adequate nutrition supports physical and cognitive development. Share this example meal plan with a parent or guardian to plan meals together.")}
          </p>
        </div>
      )}

      {isAdaptiveHealthMode && (
        <div
          className="med-disclaimer-banner"
          style={{
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong>{t("Đang bật chế độ ưu tiên món thanh đạm / ít natri", "Light, low-sodium meal preferences are on")}</strong>
            <div style={{ fontSize: '0.78rem', marginTop: '2px' }}>
              {t("Chế độ này được kích hoạt tự động từ xác nhận cảnh báo sức khỏe của bạn.", "This mode was enabled when you acknowledged a health alert.")}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearHealthMode}
            disabled={clearingHealthMode}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid var(--med-warning-border, #fde68a)',
              background: '#ffffff',
              color: 'var(--med-warning, #b45309)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {clearingHealthMode ? t('Đang gỡ cảnh báo…', "Clearing alert…") : t('Tắt chế độ cảnh báo', "Turn off health alert mode")}
          </button>
          {healthModeError && <p role="alert">{t(healthModeError)}</p>}
        </div>
      )}

      {/* 2. PATIENT VITALS SYNC BAR */}
      {profile && (
        <div className="clinical-patient-sync">
          <div className="clinical-sync-metrics">
            <span>{t("⚕️ Chỉ số sinh tồn đồng bộ:", "⚕️ Synced health metrics:")}</span>
            <span>TDEE: <strong>{profile.tdee || 2000}{t(" kcal/ngày", " kcal/day")}</strong></span>
            <span>•</span>
            <span>{t("Protein mục tiêu: ", "Protein target: ")}<strong>{profile.protein || 75}{t("g/ngày", "g/day")}</strong></span>
          </div>
          {profile.food_recommendation && (
            <div className="clinical-medical-alert-pill">
              <span>{t("🩺 Lưu ý y tế:", "🩺 Health note:")}</span>
              <strong>{formatHealthNote(profile.food_recommendation)}</strong>
            </div>
          )}
        </div>
      )}

      {guardrailData && (
        <SafetyGuardrailAlert data={guardrailData} onReset={handleReset} />
      )}

      {/* 3. QUESTIONNAIRE FORM (Khi chưa có kết quả) */}
      {!loading && !resultData && (
        <form className="clinical-form-card" onSubmit={handleSubmit}>
          {error && (
            <div style={{
              backgroundColor: 'var(--med-danger-bg)',
              border: '1px solid var(--med-danger-border)',
              color: 'var(--med-danger)',
              padding: '12px 16px',
              borderRadius: 'var(--med-radius-sm)',
              fontSize: '0.88rem',
              fontWeight: 600
            }}>
              ⚠️ {t(error)}
            </div>
          )}

          {/* Ngân sách */}
          <div>
            <div className="clinical-form-section-title">
              {gameMode ? t("Ngân sách mỗi ngày", "Daily budget") : t("1. Ngân sách phân bổ khẩu phần (VNĐ / ngày)", "1. Daily meal budget (VND/day)")}
            </div>
            <div className="clinical-budget-row">
              <div className="clinical-budget-input-box">
                <input
                  type="number"
                  aria-label={t('Ngân sách mỗi ngày', 'Daily budget')}
                  value={formData.daily_budget}
                  onChange={(e) => setFormData({ ...formData, daily_budget: e.target.value })}
                  placeholder="80000"
                  step="5000"
                  required
                />
                <span className="clinical-currency-tag">{t("VNĐ / ngày", "VND/day")}</span>
              </div>
              <div className="clinical-budget-pills">
                {['50000', '80000', '120000', '180000', '250000'].map((amt) => (
                  <button
                    key={amt}
                    aria-pressed={formData.daily_budget === amt}
                    type="button"
                    className={`clinical-budget-btn ${formData.daily_budget === amt ? 'active' : ''}`}
                    onClick={() => handleBudgetPreset(amt)}
                  >
                    {Number(amt) / 1000}k
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mục tiêu thể trạng */}
          <div>
            <div className="clinical-form-section-title">
              {gameMode ? t("Mục tiêu", "Goal") : t("2. Mục tiêu thể hình & Phục hồi", "2. Fitness and recovery goal")}
            </div>
            <div className="clinical-cards-selector">
              {[
                {
                  id: 'Giảm cân',
                  title:
                    profile?.birth_year && new Date().getFullYear() - Number(profile.birth_year) < 18
                      ? t('Cân bằng năng lượng & hỗ trợ phát triển thể chất', "Balance energy intake and support development")
                      : t('Giảm mỡ', "Lose fat"),
                  subtitle:
                    profile?.birth_year && new Date().getFullYear() - Number(profile.birth_year) < 18
                      ? t('An toàn cho tuổi 12–17', "Suitable for ages 12–17")
                      : t('Kiểm soát tinh bột', "Manage carbohydrate intake"),
                },
                { id: 'Tăng cơ', title: 'Tăng cơ', subtitle: 'Ưu tiên đạm chuẩn' },
                { id: 'Duy trì', title: 'Duy trì', subtitle: 'Cân bằng vi chất' },
              ].map((aimItem) => (
                <button
                  type="button"
                  aria-pressed={formData.aim === aimItem.id}
                  key={aimItem.id}
                  className={`clinical-radio-card ${formData.aim === aimItem.id ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, aim: aimItem.id })}
                >
                  <span className="clinical-radio-content">
                    <span className="clinical-radio-title">{t(aimItem.title)}</span>
                    <span className="clinical-radio-sub">{t(aimItem.subtitle)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Hình thức bữa ăn (Chế độ ăn) */}
          <div>
            <div className="clinical-form-section-title">
              {gameMode ? t("Chế độ ăn", "Diet") : t("3. Chế độ dinh dưỡng", "3. Dietary preferences")}
            </div>
            <div className="clinical-cards-selector">
              {[
                { id: 'Ăn chay', title: 'Ăn chay', subtitle: 'Thực vật chọn lọc' },
                { id: 'Không kiêng', title: 'Đa dạng', subtitle: 'Thực đơn đầy đủ nhóm chất' },
                { id: 'Eat clean', title: 'Eat Clean', subtitle: 'Hạn chế gia vị công nghiệp' },
              ].map((dietItem) => (
                <button
                  type="button"
                  aria-pressed={formData.diet_type === dietItem.id}
                  key={dietItem.id}
                  className={`clinical-radio-card ${formData.diet_type === dietItem.id ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, diet_type: dietItem.id })}
                >
                  <span className="clinical-radio-content">
                    <span className="clinical-radio-title">{t(dietItem.title)}</span>
                    <span className="clinical-radio-sub">{t(dietItem.subtitle)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Dị ứng y khoa */}
          <div>
            <div className="clinical-form-section-title">
              {gameMode ? t("Kiêng cữ & dị ứng", "Restrictions & allergies") : t("4. Thực phẩm kiêng cữ / Dị ứng y khoa", "4. Food restrictions and allergies")}
            </div>
            <div className="clinical-allergen-tags">
              {allergenOptions.map((opt) => {
                const isSelected = formData.allergen.split(';').includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    aria-pressed={isSelected}
                    type="button"
                    className={`clinical-allergen-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleAllergenToggle(opt.id)}
                  >
                    <span>{t(opt.label)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="clinical-diet-submit-row">
            <button type="submit" className="btn-generate-diet">
              {gameMode ? t("Tạo thực đơn", "Build meal plan") : t("Phân Tích & Thiết Lập Thực Đơn", "Analyze and Build Meal Plan")}
            </button>
          </div>
        </form>
      )}

      {/* 4. LOADING STATE */}
      {loading && (
        <div className="clinical-form-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>⏳</div>
          <h3 style={{ color: 'var(--med-navy)', margin: '0 0 8px 0' }}>{t("Hệ thống AI đang tổng hợp & cân đối vi chất...", "The AI is balancing nutrients...")}</h3>
          <p style={{ color: 'var(--med-muted)', margin: 0 }}>{t("Đang tính toán TDEE, lượng Protein và rà soát các thực phẩm kiêng cữ.", "Estimating energy and protein needs and checking food restrictions.")}</p>
        </div>
      )}

      {/* 5. RESULTS DISPLAY */}
      {!loading && resultData && (() => {
        // Trích xuất các lưu ý hạn chế thực phẩm (limitation_type)
        const rawLimits = [];
        if (Array.isArray(resultData.limitation_notes)) {
          rawLimits.push(...resultData.limitation_notes);
        }
        (resultData.meals || []).forEach(m => {
          if (m.limitation_type && typeof m.limitation_type === 'string') {
            const trimmed = m.limitation_type.trim();
            if (trimmed && !rawLimits.includes(trimmed)) {
              rawLimits.push(trimmed);
            }
          }
        });
        const uniqueDietLimitations = Array.from(new Set(rawLimits));

        return (
          <div className="clinical-diet-results">
            {/* Doctor Nutrition Rationale & Medical Limitations Aside */}
            <div className="clinical-rationale-card">
              <div className="clinical-rationale-main">
                <span className="clinical-rationale-icon">💡</span>
                <div className="clinical-rationale-body">
                  <h4>{t("Phân tích & Lý do gợi ý thực đơn:", "Meal Plan Analysis and Rationale:")}</h4>
                  <p>{lang === 'en'
                    ? resultData.nutrition_note_en || 'See the meal cards for portions, ingredients, and nutrition information.'
                    : resultData.nutrition_note || 'Thực đơn được thiết kế tối ưu hóa năng lượng và cân bằng lượng vi chất dinh dưỡng theo thể trạng.'}</p>
                  <AiTransparencyBadge />
                </div>
              </div>

              <div className="clinical-rationale-limitations-aside">
                <div className="rationale-limitations-header">
                  <span className="rationale-limitations-icon">⚠️</span>
                  <span className="rationale-limitations-title">{t("Lưu ý dị ứng & Hạn chế thực phẩm", "Allergies and Food Restrictions")}</span>
                </div>
                {uniqueDietLimitations.length > 0 ? (
                  <div className="rationale-limitations-list">
                    {uniqueDietLimitations.map((limitText, idx) => (
                      <div key={idx} className="rationale-limitation-item">
                        <span className="rationale-limitation-bullet">•</span>
                        <span className="rationale-limitation-text">{t(limitText)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rationale-limitation-empty">
                    {t("Định lượng chuẩn dựa trên nguyên liệu cơ bản. Điều chỉnh mức gia vị và dầu mỡ theo nhu cầu cá nhân hoặc hướng dẫn của chuyên gia.", "Portion sizes are based on basic ingredients. Adjust seasonings and fats to your needs or a professional's guidance.")}
                  </div>
                )}
              </div>
            </div>

            {/* Daily Macros Overview */}
            <div style={{ marginBottom: '8px' }}>
              <DeterministicBadge label={t("Tính toán theo công thức chuẩn / Bộ lọc dữ liệu (TDEE, 0/1 Knapsack, Bộ lọc dị ứng Pandas)", "Calculated using TDEE, 0/1 knapsack, and allergen filtering")} />
            </div>
          <div className="clinical-macro-overview">
            <div className="clinical-macro-box">
              <div className="macro-box-number">{(resultData.total_calories || 0).toLocaleString(lang)}</div>
              <div className="macro-box-label">{t("Tổng Calo (Kcal/Ngày)", "Total Calories (kcal/day)")}</div>
            </div>
            <div className="clinical-macro-box">
              <div className="macro-box-number" style={{ color: '#0284c7' }}>{resultData.total_protein || 0}g</div>
              <div className="macro-box-label">{t("Protein Cung Cấp", "Protein Provided")}</div>
            </div>
            <div className="clinical-macro-box">
              <div className="macro-box-number" style={{ color: '#10b981' }}>{(resultData.total_cost || 0).toLocaleString(lang)}{t("đ", " VND")}</div>
              <div className="macro-box-label">{t("Tổng Chi Phí Thực Tế", "Total Cost")}</div>
            </div>
          </div>

          {/* Three Meals Breakdown */}
          <div className="clinical-meals-grid">
            {(resultData.meals || []).map((meal, index) => (
              <div className="clinical-meal-card" key={meal.id || index}>
                <div className="clinical-meal-header">
                  <div className="meal-type-badge">
                    <span>{meal.type === 'Bữa sáng' ? '🌅' : meal.type === 'Bữa trưa' ? '🌞' : '🌙'}</span>
                    <span>{t(meal.type)}</span>
                  </div>
                  <span className="meal-time-tag">{meal.time}</span>
                </div>

                <div className="clinical-meal-body">
                  <div className="meal-dish-name">{formatMealName(meal.name, lang)}</div>
                  <AiTransparencyBadge />
                  {rewards && <MealReward {...rewards} name={meal.name} />}
                  {isAdaptiveHealthMode && (
                    <div
                      style={{
                        marginTop: '6px',
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--med-warning-bg, #fffbeb)',
                        border: '1px solid var(--med-warning-border, #fde68a)',
                        color: 'var(--med-warning, #b45309)',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                      }}
                    >
                      {t("Đang bật chế độ ưu tiên món thanh đạm / ít natri", "Light, low-sodium meal preferences are on")}
                    </div>
                  )}

                  <div className="meal-cost-calories-row">
                    <span className="meal-calories">{meal.kcal || 0} kcal</span>
                    <span className="meal-cost">💵 {(meal.cost || 0).toLocaleString(lang)}{t("đ", " VND")}</span>
                  </div>

                  {/* Nutrients Macro Bars */}
                  <div className="meal-nutrients-list">
                    <div className="nutrient-bar-row">
                      <span className="nutrient-name">{t("Đạm", "Protein")}</span>
                      <div className="nutrient-track">
                        <div className="nutrient-fill fill-protein" style={{ width: `${Math.min(100, ((meal.protein || 0) / 45) * 100)}%` }}></div>
                      </div>
                      <span className="nutrient-grams">{meal.protein || 0}g</span>
                    </div>

                    <div className="nutrient-bar-row">
                      <span className="nutrient-name">Carb</span>
                      <div className="nutrient-track">
                        <div className="nutrient-fill fill-carbs" style={{ width: `${Math.min(100, ((meal.carbs || 0) / 60) * 100)}%` }}></div>
                      </div>
                      <span className="nutrient-grams">{meal.carbs || 0}g</span>
                    </div>

                    <div className="nutrient-bar-row">
                      <span className="nutrient-name">{t("Béo", "Fat")}</span>
                      <div className="nutrient-track">
                        <div className="nutrient-fill fill-fat" style={{ width: `${Math.min(100, ((meal.fat || 0) / 30) * 100)}%` }}></div>
                      </div>
                      <span className="nutrient-grams">{meal.fat || 0}g</span>
                    </div>
                  </div>

                  {meal.ingredients && (
                    <div className="meal-ingredients-box">
                      <strong>{t("Thành phần:", "Ingredients:")}</strong> {formatIngredients(meal.ingredients, lang)}
                    </div>
                  )}

                  <div className="meal-source-citation">
                    <span className="citation-label">{t("Nguồn dữ liệu được ghi:", "Listed data source:")}</span>
                    <span className="citation-text">
                      {t(meal.source_citation) || t("Chưa ghi nguồn dữ liệu", "Data source unavailable")}
                      {meal.valid_period && t(` · Mốc dữ liệu: ${meal.valid_period}`, ` · Data version: ${meal.valid_period}`)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div className="clinical-diet-actions">
            <button className="btn-clinical-secondary" onClick={handleReset}>
              {t("↩️ Thiết lập lại mục tiêu", "↩️ Reset goals")}
            </button>
            <button className="btn-clinical-primary" onClick={(e) => handleSubmit(e, true)}>
              {t("🔄 Bác sĩ đề xuất thực đơn khác", "🔄 Generate another meal plan")}
            </button>
          </div>
        </div>
        );
      })()}
    </div>
  );
};

export default ClinicalNutritionModule;
