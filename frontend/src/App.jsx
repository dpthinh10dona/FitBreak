import { displayName } from './world/identity';
import { useFocus } from './world/useFocus';
import { MealReward } from './world/Wellness';
import HealthHeader from './world/HealthHeader';
import { useLanguage } from './useLanguage.js';
import { useState, useEffect, Suspense, lazy } from 'react';
import { apiFetch, clearSession, getToken, saveToken } from './apiFetch';
import { API_BASE_URL } from './config';
import PatientHeader from './components/patientHeader';
import ProfileBanner from './components/profileBanner';
import LogIn from "./components/logIn";
import SignUp from "./components/signUp";
import UpdateProfile from './components/updateProfile';
import CreateProfile from "./components/createProfile";
import TaskBoard from "./components/taskBoard";
import { Village, GameBar, Care, WindowLinks } from './components/Village';
import './App.css';

const ClinicalNutritionModule = lazy(() => import('./components/clinicalNutritionModule'));

const ClinicalRehabSchedule = lazy(() => import('./components/clinicalRehabSchedule'));

const JoinTeam = lazy(() => import('./components/joinTeam'));

const Shop = lazy(() => import('./components/shop'));

const PrivacyCenter = lazy(() => import('./components/PrivacyCenter'));

const TelehealthDoctorChatbot = lazy(() => import('./components/telehealthDoctorChatbot'));

const getScheduleKey = (u) => (u?.id ? `workoutSchedule_${u.id}` : null);

import { useVitalia } from './useVitalia';
const Adventure = lazy(() => import('./components/Adventure'));
const AREAS=['adventure','quests','keeper','pets','guild','trials'];
const HEALTH=['tasks','profile','schedule','food','privacy'];
const TABS = new Set(['training','focus',...AREAS, ...HEALTH, 'village','care','team','shop']);
const readTab = () => {
  const value = new URLSearchParams(window.location.search).get('tab');
  return TABS.has(value) ? value : 'village';
};

const cacheUser = (value) => {
  if (value?.id) localStorage.setItem('user', JSON.stringify({ id: value.id }));
};

const loadScheduleForUser = (u) => {
  const key = getScheduleKey(u);
  if (!key) return null;
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    console.error("Lỗi parse lịch tập:", e);
    return null;
  }
};

const loadLegacySelectedSlots = () => {
  try {
    const slots = JSON.parse(localStorage.getItem('selectedTimeSlots') || '[]');
    return Array.isArray(slots) ? slots : [];
  } catch {
    return [];
  }
};

function App() {
  const { t } = useLanguage();
  const [currentScreen, setCurrentScreen] = useState('login');
  const [route, setActiveTab] = useState(readTab);
  const [user, setUser] = useState(null);
  const playerName = displayName(user);
  const [hidden, setHidden] = useState(() => localStorage.getItem('hideVitalia') === '1');
  const activeTab=hidden&&!HEALTH.includes(route)?'tasks':route;
  const gameHealth = !hidden && ['food', 'schedule', 'tasks', 'training', 'focus'].includes(activeTab);
  const [chatOpen,setChatOpen]=useState(false);
  const enabled = !hidden && currentScreen === 'main';
  const vitalia = useVitalia(enabled && user?.hasProfile ? user.id : null, activeTab);
  const focus = useFocus(currentScreen === 'main' && user?.id, enabled ? vitalia.run : null, vitalia.game, vitalia.busy);
  const [showCreateProfileModal, setShowCreateProfileModal] = useState(false);
  const [showOnboardingTour, setShowOnboardingTour] = useState(false);
  const [workoutSchedule, setWorkoutSchedule] = useState(null);
  const [selectedTimeSlots, setSelectedTimeSlots] = useState([]);
  const [authNotice, setAuthNotice] = useState('');
  const [avatarVersion, setAvatarVersion] = useState(0);
  const [syncVersion, setSyncVersion] = useState(0);
  const [appNotice, setAppNotice] = useState('');

  useEffect(() => {
    const onNavigate = () => setActiveTab(readTab());
    window.addEventListener('popstate', onNavigate);
    return () => window.removeEventListener('popstate', onNavigate);
  }, []);

  const selectTab = (tab) => {
    if (!TABS.has(tab) || tab === activeTab) return;
    if (!hidden && (tab !== 'village' || !window.location.search.includes('tab='))) { setActiveTab(tab); return; }
    const url = new URL(window.location.href);
    if (tab === 'village') url.searchParams.delete('tab');
    else url.searchParams.set('tab', tab);
    window.history.pushState(null, '', url);
    setActiveTab(tab);
    window.scrollTo(0,0);
  };

  const handleAvatarUpdated = () => {
    setAvatarVersion((prev) => prev + 1);
  };

  const refreshClosedLoopState = async () => {
    const token = getToken();
    if (token) {
      const updatedProfile = await fetchUserProfile(token);
      if (updatedProfile) {
        const newFull = { ...user, ...updatedProfile };
        setUser(newFull);
        cacheUser(newFull);
      }
    }
    setSyncVersion((prev) => prev + 1);
  };
  const fetchUserProfile = async (token, signal) => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/profiles/me`, {
        method: 'GET',
        signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (response.status === 401) {
        clearSession();
        setUser(null);
        setCurrentScreen('login');
        return undefined;
      }

      if (response.ok) {
        return await response.json();
      }
      const failure = await response.json().catch(() => ({}));
      setAuthNotice(failure.detail || 'Không thể kiểm tra hồ sơ hiện có. Vui lòng thử lại sau.');
      return undefined;
    } catch (error) {
      console.error("Lá»—i khi láº¥y thÃ´ng tin profile:", error);
      return undefined;
    }
  };

  const fetchUserStats = async (token) => {
    if (!token) return null;
    try {
      const response = await apiFetch(`${API_BASE_URL}/get-stats`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error("Lá»—i khi láº¥y thÃ´ng tin stats:", error);
      return null;
    }
  };

  const saveScheduleToServer = async (schedule, slots, tokenOverride) => {
    const token = tokenOverride || getToken();
    if (!token) return false;
    const response = await apiFetch(`${API_BASE_URL}/user-schedules/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        workout_schedule: schedule || {},
        selected_time_slots: Array.isArray(slots) ? slots : [],
      }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.detail || 'Không thể lưu lịch tập');
    }
    return true;
  };

  const loadScheduleFromServer = async (token, userObj) => {
    if (!token) return { schedule: null, slots: [] };
    try {
      const response = await apiFetch(`${API_BASE_URL}/user-schedules/me`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Không thể tải lịch tập');
      const data = await response.json();
      let schedule = data.workout_schedule;
      let slots = data.selected_time_slots || [];

      if (!schedule || Object.keys(schedule).length === 0) {
        const legacySchedule = loadScheduleForUser(userObj);
        const legacySlots = loadLegacySelectedSlots();
        if (legacySchedule) {
          schedule = legacySchedule;
          slots = legacySlots;
          await saveScheduleToServer(schedule, slots, token);
          const legacyKey = getScheduleKey(userObj);
          if (legacyKey) localStorage.removeItem(legacyKey);
          localStorage.removeItem('workoutSchedule');
          localStorage.removeItem('selectedTimeSlots');
        }
      }
      return {
        schedule: schedule && Object.keys(schedule).length > 0 ? schedule : null,
        slots,
      };
    } catch (error) {
      console.error('Lỗi đồng bộ lịch tập:', error);
      const schedule = loadScheduleForUser(userObj);
      return { schedule, slots: schedule ? loadLegacySelectedSlots() : [] };
    }
  };

  const openSession = async (identity, token, signal) => {
    const profile = await fetchUserProfile(token, signal);
    if (profile === undefined || signal?.aborted) return;
    let stats = null;
    let savedSchedule = { schedule: null, slots: [] };
    if (profile) {
      try {
        const repair = await apiFetch(`${API_BASE_URL}/profiles/repair-onboarding`, {
          method: 'POST', signal,
        });
        if (!repair.ok) setAppNotice('Hồ sơ đã tải. Chưa thể kiểm tra cấu hình đội và vật phẩm.');
      } catch {
        if (!signal?.aborted) setAppNotice('Chưa thể kiểm tra cấu hình đội và vật phẩm.');
      }
      const currentToken = getToken();
      [stats, savedSchedule] = await Promise.all([
        fetchUserStats(currentToken), loadScheduleFromServer(currentToken, identity),
      ]);
    }
    if (signal?.aborted) return;
    const fullUserData = { ...identity, ...profile, ...stats, hasProfile: Boolean(profile) };
    setUser(fullUserData);
    cacheUser(fullUserData);
    setWorkoutSchedule(savedSchedule.schedule);
    setSelectedTimeSlots(savedSchedule.slots);
    setCurrentScreen('main');
    setShowCreateProfileModal(!profile);
    setShowOnboardingTour(Boolean(profile) && !localStorage.getItem('villageIntro'));
  };

  useEffect(() => {
    const controller = new AbortController();
    const checkUserStatus = async () => {
      const identity = JSON.parse(localStorage.getItem('user') || 'null');
      if (!identity?.id) return;
      const token = getToken() || identity.token || identity.access_token;
      if (token) saveToken(token);
      cacheUser(identity);
      await openSession({ id: identity.id }, token, controller.signal);
    };
    checkUserStatus().catch(() => {
      if (!controller.signal.aborted) setAuthNotice('Không thể khôi phục phiên. Vui lòng thử đăng nhập lại.');
    });
    return () => controller.abort();
    // The session is loaded once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAuthSuccess = async (data, isSignUp = false) => {
    const token = data?.access_token;
    if (!token && isSignUp) {
      setAuthNotice(data?.message || 'Đăng ký thành công. Vui lòng xác nhận email rồi đăng nhập.');
      setCurrentScreen('login');
      return;
    }
    if (!token || !data?.user?.id) return;
    clearSession();
    saveToken(token);
    cacheUser(data.user);
    setAuthNotice('');
    setAppNotice('');
    await openSession(data.user, token);
  };

  const handleUpdateProfileSuccess = async (updatedData) => {
    const token = getToken();
    const refreshedProfile = await fetchUserProfile(token);
    const newProfileInfo = refreshedProfile || updatedData?.profile || updatedData?.user || updatedData || {};

    setUser((prevUser) => {
      const newUserState = { ...prevUser, ...newProfileInfo };
      cacheUser(newUserState);
      return newUserState;
    });
  };

  const handleCreateProfileSuccess = async (data) => {
    const token = getToken();
    const [profile, stats] = await Promise.all([
      fetchUserProfile(token),
      fetchUserStats(token),
    ]);
    if (!profile) return false;
    const updatedUser = { ...user, ...(data?.user || {}), ...profile, ...stats, hasProfile: true };
    setUser(updatedUser);
    cacheUser(updatedUser);
    setShowCreateProfileModal(false);
    if (!localStorage.getItem('villageIntro')) setShowOnboardingTour(true);
    return true;
  };

  const handleUpdateCoins = (newCoins) => {
    setUser((prevUser) => {
      const updatedUser = { ...prevUser, coins: newCoins };
      cacheUser(updatedUser);
      return updatedUser;
    });
  };

  useEffect(()=>{
    if (vitalia.game) {
      const {owner,coins}=vitalia.game;
      setUser(prev=>prev?.id===owner && prev.coins!==coins ? {...prev,coins} : prev);
    }
  },[vitalia.game]);

  const handleRefreshStats = async () => {
    const token = getToken();
    const stats = await fetchUserStats(token);
    if (!stats) return;

    setUser((prevUser) => {
      const updatedUser = { ...prevUser, ...stats };
      cacheUser(updatedUser);
      return updatedUser;
    });
  };

  const handleScheduleGenerated = async (newSchedule, slots = selectedTimeSlots) => {
    if (!await saveScheduleToServer(newSchedule, slots)) throw new Error('Phiên đăng nhập đã hết hạn.');
    setWorkoutSchedule(newSchedule);
    if (enabled) vitalia.run();
    setSelectedTimeSlots(slots);
    selectTab('schedule');
  };

  const handleLogout = (notice = '') => {
    clearSession();
    setAuthNotice(notice);
    setAppNotice('');
    setWorkoutSchedule(null);
    setSelectedTimeSlots([]);
    setUser(null);
    setCurrentScreen('login');

    setChatOpen(false);
    setShowOnboardingTour(false);
    selectTab('village');
  };

  if (currentScreen === 'main') {
    return (
      <div className={hidden?'app-container':'app-container v-shell'}>
        {!hidden ? <GameBar go={selectTab} user={user} game={vitalia.game} guide={showOnboardingTour&&!showCreateProfileModal} setGuide={setShowOnboardingTour}/> : <PatientHeader
          user={user} 
          onLogout={handleLogout} 
          activeTab={activeTab} 
          onSelectTab={selectTab}
          hideGame={hidden}
        />}
        {appNotice && <p role="status" className="main-content">{t(appNotice)}</p>}
        <div className="main-content">
          {!hidden && <Village playerName={playerName} focus={focus} key={user?.id} {...vitalia} paused={activeTab!=='village'||chatOpen||showCreateProfileModal||showOnboardingTour} go={tab=>tab==='assistant'?setChatOpen(true):selectTab(tab)} userId={user?.id} avatarVersion={avatarVersion}/>}
          <section className={gameHealth ? 'lan-panel v-health' : !hidden && activeTab!=='village'?'lan-panel main-content':'lan-inline'}>
          {gameHealth && <HealthHeader area={activeTab} close={() => selectTab('village')} />}
          {!gameHealth && !hidden && activeTab!=='village' && <button className="lan-close" onClick={()=>selectTab('village')}>× {t('Trở lại game','Back to game')}</button>}
          {!hidden && activeTab!=='village' && <WindowLinks tab={activeTab} go={selectTab} logout={handleLogout}/>}
          <Suspense fallback={<p role="status">{t("Đang tải…", "Loading…")}</p>}>
          {activeTab==='privacy' && <label style={{display:'block',margin:'8px 0'}}>
            <input type="checkbox" checked={!hidden} onChange={() => {
              localStorage.setItem('hideVitalia', hidden ? '0' : '1');
              setHidden(!hidden);
              selectTab(hidden?'village':'tasks');
            }} /> {t('Hiển thị trò chơi Vitalia trên thiết bị này', 'Show Vitalia on this device')}
          </label>}
          {!hidden && activeTab==='care' && <Care go={selectTab} chat={()=>{selectTab('village'); setChatOpen(true)}}/>}
          {!hidden && activeTab==='guild' && <section className="v-boss">
            <h2>{t('Boss vận động','Workout boss')}</h2>
            <p>{t('Bài tập có thưởng tự động gây sát thương theo trang bị Chợ làng. Hạ Boss để cả đội nhận xu.','Rewarded exercises deal damage based on market gear. Defeat the boss for team coins.')}</p>
            <ProfileBanner key={user?.team} level={vitalia.game?.level} user={user} teamName={user?.team||1} token={getToken()} avatarVersion={avatarVersion}/>
            <h2>{t('Boss tuần','Weekly boss')}</h2>
          </section>}
          {!hidden && AREAS.includes(activeTab) && <Adventure playerName={playerName} key={activeTab} area={AREAS.indexOf(activeTab)} setArea={n=>selectTab(AREAS[n])} userId={user?.id || user?.user_id} avatarVersion={avatarVersion} {...vitalia} navigate={selectTab} />}
          {!hidden && ['food','tasks','shop','schedule','team'].includes(activeTab) && <div className="v-link">
           {activeTab==='shop'?t('Trang phục dùng chung toàn thế giới. Sức mạnh của đồ chợ áp dụng cho Boss vận động. Rèn bảo vật trong Túi đồ để tăng sức mạnh hành trình.','Outfits appear everywhere. Market gear powers workout raids. Forge journey relics in Inventory.'):
            activeTab==='team'?t('Tham gia đội để cùng đánh cả hai Boss.','Join a team for both bosses.'):
            vitalia.error?t('Chưa đồng bộ được nhiệm vụ.','Quest sync unavailable.'):t('Nhiệm vụ hôm nay','Daily quests')+' · '+(vitalia.game?.player.quests.length??'–')+'/6'}
            <button onClick={()=>selectTab(activeTab==='shop'?'keeper':activeTab==='team'?'guild':'quests')}>{activeTab==='shop'?t('Túi đồ & Lò rèn','Inventory & forge'):activeTab==='team'?t('Hội quán','Guild'):t('Xem nhiệm vụ','View quests')}</button>
          </div>}
          {['tasks','training','focus'].includes(activeTab) && (
            <TaskBoard mode={activeTab} focus={focus} player={vitalia.game?.player}
              user={user} 
              scheduleData={workoutSchedule}
              openSchedule={gameHealth ? () => selectTab('schedule') : undefined}
              gameAction={enabled ? vitalia.run : null}
              onUpdateCoins={handleUpdateCoins}
              selectedTimeSlots={selectedTimeSlots}
            />
          )}
          {enabled && activeTab==='profile' && <PatientHeader user={user} activeTab={activeTab} summaryOnly/>}
          {activeTab === 'profile' && (
            <UpdateProfile user={user} onUpdateProfileSuccess={handleUpdateProfileSuccess} />
          )}
          {activeTab === 'food' && (
            <ClinicalNutritionModule gameMode={gameHealth} rewards={gameHealth ? vitalia : null}
              user={user}
              syncVersion={syncVersion}
              onHealthModeCleared={refreshClosedLoopState}
            />
          )}
          {activeTab === 'food' && gameHealth && <MealReward {...vitalia} />}
          {activeTab === 'schedule' && (
            <ClinicalRehabSchedule gameMode={gameHealth}
              key={`schedule-${syncVersion}`}
              scheduleData={workoutSchedule}
              onScheduleGenerated={handleScheduleGenerated}
              initialSelectedTimeSlots={selectedTimeSlots}
            />
          )}
          {!hidden && activeTab === 'team' && <JoinTeam onJoined={async()=>{await handleRefreshStats();vitalia.run()}} />}
          {!hidden && activeTab === 'shop' && (
            <Shop 
              user={user} 
              onUpdateCoins={handleUpdateCoins} 
              onAvatarUpdated={handleAvatarUpdated}
              onStatsUpdated={handleRefreshStats}
            />
          )}
          {activeTab === 'privacy' && (
            <PrivacyCenter
              onHealthDataCleared={refreshClosedLoopState}
              onAccountDeleted={() => {
                handleLogout();

              }}
            />
          )}
          </Suspense>
          </section>
        </div>

        {showCreateProfileModal && (
          <CreateProfile 
            user={user}
            onCreateProfileSuccess={handleCreateProfileSuccess}
          />
        )}



        <Suspense fallback={null}>
          <TelehealthDoctorChatbot gameMode={!hidden} open={chatOpen} onOpen={setChatOpen} user={user} onProfileUpdated={refreshClosedLoopState} />
        </Suspense>
      </div>
    );
  }

  if (currentScreen === 'signup') {
    return (
      <SignUp 
        onSignUpSuccess={(data) => handleAuthSuccess(data, true)}
        onGoToLogIn={() => setCurrentScreen('login')} 
      />
    );
  }

  return (
    <LogIn 
      onLoginSuccess={handleAuthSuccess} 
      onGoToSignUp={() => setCurrentScreen('signup')} 
      notice={authNotice}
    />
  );
}

export default App;
