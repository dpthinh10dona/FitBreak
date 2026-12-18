import { useLanguage } from '../useLanguage.js';
import { apiFetch, getToken } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useState, useEffect } from 'react';
import "../style/joinTeam.css";

const JoinTeam = ({onJoined}) => {
  const { t } = useLanguage();
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamInput, setTeamInput] = useState('');
  const [myTeamCode, setMyTeamCode] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const token = getToken();

      const response = await apiFetch(`${API_BASE_URL}/get-team`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        let errorMessage = `Lỗi ${response.status}: Không thể lấy dữ liệu`;
        if (typeof errorData.detail === 'string') {
          errorMessage = errorData.detail;
        } else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
          errorMessage = errorData.detail[0].msg || JSON.stringify(errorData.detail);
        } else if (typeof errorData.detail === 'object' && errorData.detail !== null) {
          errorMessage = errorData.detail.message || JSON.stringify(errorData.detail);
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setTeamMembers(Array.isArray(data) ? data : [data]);
      const codeResponse = await apiFetch(`${API_BASE_URL}/my-team-code`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (codeResponse.ok) setMyTeamCode((await codeResponse.json()).invite_code);
      setError(null);
    } catch (err) {
      setError(err.message || "Đã xảy ra lỗi khi lấy dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    if (!teamInput.trim()) {
      alert(t("Vui lòng nhập mã đội!"));
      return;
    }

    try {
      setJoining(true);
      const token = getToken();

      const response = await apiFetch(`${API_BASE_URL}/join-team`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ invite_code: teamInput.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Không thể gia nhập team!");
      }

      alert(t("Tham gia team thành công!"));
      setTeamInput('');
      await onJoined?.();
      fetchTeamMembers();
    } catch (err) {
      alert(t(`Lỗi: ${err.message}`, `Error: ${t(err.message)}`));
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="join-team-wrapper">
      <div className="join-team-header-section">
        <div className="join-title-group">
          <h2>{t("Đội Ngũ Luyện Tập (Team Roster)", "Workout Team Roster")}</h2>
          <p>{t("Mời đồng đội cùng tham gia Guild để cùng hợp sức đánh Boss và tăng sức mạnh!", "Invite teammates to take on raid bosses together and grow stronger.")}</p>
          {myTeamCode != null && <p>{t("Mã mời đội của bạn: ", "Your team invitation code: ")}<strong>{myTeamCode}</strong></p>}
        </div>

        <form className="join-form" onSubmit={handleJoinTeam}>
          <div className="join-input-box">
            <span className="join-input-icon">#</span>
            <input
              type="text"
              className="join-input"
              placeholder={t("Nhập mã mời đội để gia nhập...", "Enter a team invitation code...")}
              value={teamInput}
              onChange={(e) => setTeamInput(e.target.value)}
            />
          </div>
          <button type="submit" className="join-btn" disabled={joining}>
            {joining ? t("Đang xử lý...", "Joining...") : t("Gia nhập Team", "Join Team")}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="team-loading-state">
          <div className="team-spinner"></div>
          <span>{t("Đang tải thông tin đội ngũ...", "Loading team roster...")}</span>
        </div>
      ) : error ? (
        <div className="team-error-state">
          <span>⚠️ {t(error)}</span>
        </div>
      ) : teamMembers.length === 0 ? (
        <div className="team-empty-state">
          <div className="team-empty-icon">👥</div>
          <h3>{t("Chưa có thành viên nào trong team", "No team members yet")}</h3>
          <p>{t("Nhập mã đội ở trên để xây dựng Guild ngay!", "Enter a team code above to get started.")}</p>
        </div>
      ) : (
        <div className="team-container">
          {teamMembers.map((member, index) => (
            <div key={member.id || index} className="profile-card">
              <div className="profile-index-badge">
                #{String(index + 1).padStart(2, '0')}
              </div>
              
              <div className="profile-info">
                <div className="profile-header-meta">
                  <h4 className="member-name">{member.nickname || t('Chiến Binh', "Warrior")}</h4>
                  <span className="member-goal-tag">🎯 {t(member.goal) || t('Tập luyện', "Training")}</span>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JoinTeam;
