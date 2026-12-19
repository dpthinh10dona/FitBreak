import { Portrait } from '../world/HealthHeader';
import { useLanguage } from '../useLanguage.js';
import { formatBrandText } from '../brand.js';
import { apiFetch, getToken } from '../apiFetch';
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';
import MedicalDisclaimerModal, { AI_HEALTH_CONSENT_KEY } from './MedicalDisclaimerModal';
import DisclaimerBanner from './DisclaimerBanner';
import AiTransparencyBadge from './AiTransparencyBadge';
import RagProvenanceDrawer from './RagProvenanceDrawer';
import '../style/telehealthChatbot.css';

/**
 * TelehealthDoctorChatbot Component (MedTech Standard)
 * Cửa sổ Bác sĩ Trực tuyến phong cách Telemedicine:
 * - Giao diện nền trắng lâm sàng, tông Medical Blue tạo sự tin cậy và thư thái.
 * - Hạn chế tối đa 99 ký tự / câu và tối đa 3 câu hỏi / ngày.
 * - Hiển thị Card xác nhận đề xuất y khoa (Verification Proposal) trước khi lưu vào Supabase.
 * - Tự động reload lại Header khi người dùng xác nhận cập nhật thông tin sức khỏe.
 */
const TelehealthDoctorChatbot = ({ user, onProfileUpdated, open, onOpen, gameMode = false }) => {
  const { lang, t } = useLanguage();
  const [localOpen, setLocalOpen] = useState(false);
  const isOpen=open??localOpen;
  const setIsOpen=onOpen??setLocalOpen;
  const [hasConsent, setHasConsent] = useState(() => {
    try {
      return localStorage.getItem(AI_HEALTH_CONSENT_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      isGreeting: true,
      content: 'Kính chào bạn! Tôi là Bác sĩ Trợ lý Y khoa VitaLab. Bạn đang gặp phải triệu chứng, vấn đề tiêu hóa, xương khớp hay cần tư vấn điều chỉnh chế độ sinh hoạt như thế nào?',
    }
  ]);
  const getTodayDateStr = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getQuotaStorageKey = (currentUser) => {
    const u = currentUser || user;
    let accountId = u?.id;
    if (!accountId) {
      try {
        const cachedUser = JSON.parse(localStorage.getItem('user') || '{}');
        accountId = cachedUser?.id;
      } catch (e) {}
    }
    return `fitbreak_telehealth_quota_${accountId || 'guest'}_${getTodayDateStr()}`;
  };

  const [loading, setLoading] = useState(false);
  const [remainingQuestions, setRemainingQuestions] = useState(() => {
    try {
      let accountId = user?.id;
      if (!accountId) {
        const cachedUser = JSON.parse(localStorage.getItem('user') || '{}');
        accountId = cachedUser?.id;
      }
      const key = `fitbreak_telehealth_quota_${accountId || 'guest'}_${new Date().toISOString().split('T')[0]}`;
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        return parseInt(saved, 10);
      }
    } catch (e) {}
    return 3;
  });
  const [activeProposal, setActiveProposal] = useState(null);

  useEffect(() => {
    const fetchQuota = async () => {
      const token = getAuthToken();
      if (!token) return;

      try {
        const res = await apiFetch(`${API_BASE_URL}/chatbot/quota`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        if (res.ok) {
          const data = await res.json();
          if (typeof data.remaining_questions_today === 'number') {
            setRemainingQuestions(data.remaining_questions_today);
            localStorage.setItem(getQuotaStorageKey(), String(data.remaining_questions_today));
          }
        }
      } catch (err) {
        console.warn('Lỗi đồng bộ hạn mức bác sĩ từ máy chủ:', err);
      }
    };

    fetchQuota();
  // The token/key helpers intentionally read the latest localStorage snapshot;
  // quota synchronization should rerun only when the authenticated user changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const formatClinicalMessage = (content) => {
    if (!content) return null;
    const lines = content.split('\n');
    return lines.map((line, lIdx) => {
      const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
      return (
        <span key={lIdx} style={{ display: 'block', minHeight: line.trim() ? undefined : '0.5em' }}>
          {parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={pIdx}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('*') && part.endsWith('*')) {
              return <em key={pIdx}>{part.slice(1, -1)}</em>;
            }
            return part;
          })}
        </span>
      );
    });
  };

  const getAuthToken = () => {
    return getToken();
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed || loading) return;

    const characterCount = trimmed.length;
    if (characterCount > 99) {
      alert(t(`Câu hỏi của bạn hiện có ${characterCount} ký tự. Giới hạn tối đa là 99 ký tự.`, `Your question is ${characterCount} characters long. The limit is 99 characters.`));
      return;
    }


    const token = getAuthToken();
    if (!token) {
      alert(t('Vui lòng đăng nhập để kết nối với Bác sĩ Trợ lý.'));
      return;
    }

    const newMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(newMessages);
    setInputMessage('');
    setLoading(true);

    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await apiFetch(`${API_BASE_URL}/chatbot/ask?language=${lang}`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          message: trimmed,
        })
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục tư vấn với Bác sĩ.');
        }
        if (response.status === 429) {
          setRemainingQuestions(0);
          localStorage.setItem(getQuotaStorageKey(), '0');
          throw new Error(data.detail || 'Bạn đã sử dụng hết 3 lượt tư vấn miễn phí hôm nay. Vui lòng quay lại vào ngày mai!');
        }
        throw new Error(data.detail || 'Không thể kết nối đến Trợ lý tra cứu thông tin sức khỏe.');
      }

      setRemainingQuestions(data.remaining_questions_today);
      localStorage.setItem(getQuotaStorageKey(), String(data.remaining_questions_today));

      const botMsg = {
        role: 'assistant',
        language: lang,
        content: formatBrandText(data.reply),
        proposal: data.proposal,
        retrieved_chunks: data.retrieved_chunks || [],
        status: data.status,
        reasonCode: data.reason_code
      };

      setMessages((prev) => [...prev, botMsg]);
      if (data.proposal && data.proposal.has_update) {
        setActiveProposal(data.proposal);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err.message,
          isNotice: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmProposal = async (proposal) => {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await apiFetch(`${API_BASE_URL}/chatbot/confirm-update`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          status_flag: proposal.level_of_physical_activity === 'light'
            ? 'restrict_heavy_exercise'
            : proposal.level_of_physical_activity
              ? 'maintain_activity'
              : 'nutrition_review',
          food_recommendation: proposal.food_recommendation || null,
          level_of_physical_activity: proposal.level_of_physical_activity || null
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(t(data.message || 'Đã cập nhật hồ sơ sức khỏe.'));
        setActiveProposal(null);
        if (onProfileUpdated) {
          onProfileUpdated();
        }
      } else {
        alert(t(data.detail || data.message || 'Cập nhật thất bại.'));
      }
    } catch (e) {
      alert(`${t('Lỗi cập nhật:')} ${t(e.message)}`);
    }
  };

  const handleDismissProposal = () => {
    setActiveProposal(null);
  };

  const currentCharacters = inputMessage.length;

  return (
    <div className={gameMode ? 'telehealth-widget vh-chat' : 'telehealth-widget'} role="complementary" aria-label={t("Trợ lý tra cứu thông tin sức khỏe VitaLab", "VitaLab health information assistant")}>
      {!isOpen && (
        <button 
          className="telehealth-launcher-btn" 
          onClick={() => setIsOpen(true)}
          aria-label={t("Mở cửa sổ tư vấn bác sĩ trực tuyến", "Open the health information assistant")}
        >
          <span>{t("Tư Vấn Y Khoa", "Health Assistant")}</span>
          <span className="telehealth-badge-counter">{remainingQuestions}{t("/3 lượt", "/3 left")}</span>
        </button>
      )}

      {isOpen && (
        <div className="telehealth-window" role="dialog" aria-modal="true">
          <MedicalDisclaimerModal
            isOpen={!hasConsent}
            onAccept={() => setHasConsent(true)}
            onCancel={() => setIsOpen(false)}
          />
          {/* Header */}
          <div className="telehealth-header">
            <div className="doctor-identity-meta">
              <div className="doctor-avatar-circle" aria-hidden="true">
                {gameMode ? <Portrait /> : 'AI'}
              </div>
              <div className="doctor-text-info">
                <h4>{gameMode && 'Lyra · '}{t("Trợ Lý Tra Cứu Thông Tin Sức Khỏe", "Health Information Assistant")}</h4>
                <span className="doctor-availability">{t("Hỗ trợ tra cứu vận động & sức khỏe", "Helps you look up exercise and health information")}</span>
              </div>
            </div>
            <button 
              className="telehealth-close-btn" 
              onClick={() => setIsOpen(false)}
              aria-label={t("Đóng cửa sổ bác sĩ", "Close the health information assistant")}
            >
              ✕
            </button>
          </div>

          {/* Message Thread */}
          <div className="telehealth-thread">
            <DisclaimerBanner sticky={true} />
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble-clinical ${m.role}`}>
                <div lang={m.language}>
                  {m.isNotice && t('⚠️ Thông báo y tế: ', '⚠️ Health notice: ')}
                  {formatClinicalMessage(m.isGreeting && gameMode
                    ? t('Chào bạn, mình là Lyra ở Trạm chăm sóc Làng Ánh Đèn! Hôm nay bạn thấy thế nào? Bạn có thể hỏi mình về ăn uống, vận động hay giấc ngủ nhé.',
                        'Hi, I’m Lyra from the Lantern Village clinic! How are you feeling today? You can ask me about food, exercise or sleep.')
                    : m.role === 'user' ? m.content : t(m.content))}
                </div>
                {m.role !== 'user' && <AiTransparencyBadge />}
                {m.role !== 'user' && <RagProvenanceDrawer chunks={m.retrieved_chunks} />}

                {/* Proposal Verification Card */}
                {m.proposal && (m.proposal.has_update || m.proposal.has_proposed_changes) && (
                  <div className={`clinical-proposal-card ${m.proposal.conflict_detected ? 'has-conflict' : ''}`}>
                    <span className="proposal-heading">
                      {m.proposal.conflict_detected ? t('⚠️ Cảnh Báo Xung Đột Dữ Liệu Y Tế', "⚠️ Health Data Conflict") : t('📋 Đề Xuất Cập Nhật Hồ Sơ Sức Khỏe', "📋 Proposed Health Profile Update")}
                    </span>
                    {m.proposal.summary_for_ui_card && (
                      <p className="proposal-summary" style={{ fontWeight: 600, color: 'var(--med-navy)', margin: '6px 0 10px 0', fontSize: '0.85rem' }}>
                        {formatBrandText(m.proposal.summary_for_ui_card)}
                      </p>
                    )}
                    {(m.proposal.conflict_explanation || m.proposal.conflict_message) && (
                      <p className="proposal-item" style={{ color: 'var(--med-danger)', fontWeight: 600, backgroundColor: '#fef2f2', padding: '6px 10px', borderRadius: '6px' }}>
                        ⚠️ {formatBrandText(m.proposal.conflict_explanation || m.proposal.conflict_message)}
                      </p>
                    )}
                    {m.proposal.food_recommendation && (
                      <p className="proposal-item">
                        🥗 <strong>{t("Chế độ ăn đề xuất:", "Suggested diet:")}</strong> {formatBrandText(m.proposal.food_recommendation)}
                      </p>
                    )}
                    {m.proposal.level_of_physical_activity && (
                      <p className="proposal-item">
                        🏋️ <strong>{t("Cường độ vận động:", "Activity intensity:")}</strong> {t(m.proposal.level_of_physical_activity)}
                      </p>
                    )}
                    <p className="proposal-verification-question">
                      ❓ {formatBrandText(m.proposal.verification_question) || t('Bạn có đồng ý áp dụng cập nhật này vào hồ sơ cá nhân không?', "Do you want to apply this update to your profile?")}
                    </p>

                    {activeProposal === m.proposal && (
                      <div className="proposal-action-buttons">
                        <button 
                          className="btn-accept-proposal"
                          onClick={() => handleConfirmProposal(m.proposal)}
                        >
                          {t("✓ Đồng ý cập nhật", "✓ Apply update")}
                        </button>
                        <button 
                          className="btn-decline-proposal"
                          onClick={handleDismissProposal}
                        >
                          {t("✕ Bỏ qua", "✕ Dismiss")}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="doctor-thinking-indicator">
                <span>{t("⚕️ Trợ lý AI đang tổng hợp thông tin...", "⚕️ The AI assistant is gathering information...")}</span>
              </div>
            )}
          </div>

          {/* Footer Input */}
          <form className="telehealth-footer" onSubmit={handleSendMessage}>
            <div className="telehealth-quota-bar">
              <span>{t("Hạn mức: ", "Allowance: ")}<strong>{remainingQuestions}/3</strong>{t(" câu hỏi hôm nay", " questions today")}</span>
              <span className={currentCharacters > 99 ? 'limit-warning' : ''}>
                {currentCharacters}{t("/99 ký tự", "/99 characters")}
              </span>
            </div>
            <div className="telehealth-input-group">
              <input
                type="text"
                className="telehealth-input-field"
                placeholder={t("Nhập triệu chứng, thuốc, thắc mắc y khoa...", "Enter symptoms, medication, or a health question...")}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                maxLength={99}
                disabled={loading}
              />
              <button 
                type="submit" 
                className="telehealth-send-btn"
                disabled={loading || !inputMessage.trim() || currentCharacters > 99}
              >
                {t("Gửi", "Send")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TelehealthDoctorChatbot;
