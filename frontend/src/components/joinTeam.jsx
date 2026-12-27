import { useLanguage } from '../useLanguage.js';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { useState, useEffect } from 'react';
import { PixelIcon } from '../world/PixelIcons.jsx';
import '../style/joinTeam.css';

const JoinTeam = ({ onJoined }) => {
  const { t } = useLanguage();
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamInput, setTeamInput] = useState('');
  const [myTeamCode, setMyTeamCode] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [notice, setNotice] = useState(null);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);

      const response = await apiFetch(`${API_BASE_URL}/get-team`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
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
      const codeResponse = await apiFetch(`${API_BASE_URL}/my-team-code`);
      if (codeResponse.ok) setMyTeamCode((await codeResponse.json()).invite_code);
      setError(null);
    } catch (err) {
      setError(err.message || 'Đã xảy ra lỗi khi lấy dữ liệu.');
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
      setNotice({
        type: 'error',
        text: t('Vui lòng nhập mã đội!', 'Please enter a team code!'),
      });
      return;
    }

    try {
      setJoining(true);
      setNotice(null);

      const response = await apiFetch(`${API_BASE_URL}/join-team`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ invite_code: teamInput.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Không thể gia nhập team!');
      }

      setNotice({
        type: 'success',
        text: t('Tham gia team thành công!', 'Joined team successfully!'),
      });
      setTeamInput('');
      await onJoined?.();
      fetchTeamMembers();
    } catch (err) {
      setNotice({
        type: 'error',
        text: t(`Lỗi: ${err.message}`, `Error: ${t(err.message)}`),
      });
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="join-team-wrapper">
      <div className="join-team-header-section">
        <div className="join-title-group">
          <div className="join-title-heading">
            <PixelIcon name="shield" size={24} />
            <h2>{t('Đội Ngũ Luyện Tập (Team Roster)', 'Workout Team Roster')}</h2>
          </div>
          <p>{t('Mời đồng đội cùng tham gia Guild để cùng hợp sức đánh Boss và tăng sức mạnh!', 'Invite teammates to take on raid bosses together and grow stronger.')}</p>
          {myTeamCode != null && (
            <div className="join-code-pill">
              <PixelIcon name="key" size={14} />
              <span>{t('Mã mời đội của bạn:', 'Your team invitation code:')}</span>
              <strong>{myTeamCode}</strong>
            </div>
          )}
        </div>

        {notice && (
          <div
            className={`join-notice-banner is-${notice.type}`}
            role={notice.type === 'error' ? 'alert' : 'status'}
          >
            <span className="join-notice-content">
              <PixelIcon name={notice.type === 'success' ? 'check' : 'flame'} size={15} />
              <span>{notice.text}</span>
            </span>
            <button
              type="button"
              className="join-notice-close"
              onClick={() => setNotice(null)}
              aria-label={t('Đóng thông báo', 'Dismiss notice')}
            >
              <PixelIcon name="cross" size={12} />
            </button>
          </div>
        )}

        <form className="join-form" onSubmit={handleJoinTeam}>
          <div className="join-input-box">
            <span className="join-input-icon">
              <PixelIcon name="key" size={15} />
            </span>
            <input
              type="text"
              className="join-input"
              placeholder={t('Nhập mã mời đội để gia nhập...', 'Enter a team invitation code...')}
              value={teamInput}
              onChange={(e) => {
                setTeamInput(e.target.value);
                if (notice) setNotice(null);
              }}
            />
          </div>
          <button type="submit" className="join-btn" disabled={joining}>
            {joining ? (
              <>
                <span className="team-spinner-sm" aria-hidden="true"></span>
                <span>{t('Đang xử lý...', 'Joining...')}</span>
              </>
            ) : (
              <>
                <PixelIcon name="users" size={15} />
                <span>{t('Gia nhập Team', 'Join Team')}</span>
              </>
            )}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="team-loading-state" role="status">
          <div className="team-spinner" aria-hidden="true"></div>
          <span>{t('Đang tải thông tin đội ngũ...', 'Loading team roster...')}</span>
        </div>
      ) : error ? (
        <div className="team-error-state" role="alert">
          <PixelIcon name="flame" size={16} />
          <span>{t(error)}</span>
        </div>
      ) : teamMembers.length === 0 ? (
        <div className="team-empty-state">
          <div className="team-empty-icon" aria-hidden="true">
            <PixelIcon name="users" size={28} />
          </div>
          <h3>{t('Chưa có thành viên nào trong team', 'No team members yet')}</h3>
          <p>{t('Nhập mã đội ở trên để xây dựng Guild ngay!', 'Enter a team code above to get started.')}</p>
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
                  <h4 className="member-name">{member.nickname || t('Chiến Binh', 'Warrior')}</h4>
                  <span className="member-goal-tag">
                    <PixelIcon name="star" size={12} />
                    <span>{t(member.goal) || t('Tập luyện', 'Training')}</span>
                  </span>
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
