import { useLanguage } from '../useLanguage.js';
import { API_BASE_URL } from '../config';
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../apiFetch';
import '../style/taskBoard.css';
import Training from '../world/Training';

const vietnamWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
const vietnamDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Ho_Chi_Minh',
});
const exerciseId = (exercise) => exercise.exercise || exercise.name || '';

const formatDayTimeRanges = (day, selectedTimeSlots = []) => {
  try {
    const slotsArray = selectedTimeSlots;
    const dayPrefix = `${day}-`;
    const daySlots = slotsArray.filter(s => s.startsWith(dayPrefix));
    if (daySlots.length === 0) return '';

    const minutesList = daySlots.map(s => {
      const parts = s.split('-');
      const h = parseInt(parts[1], 10);
      const m = parseInt(parts[2], 10);
      return h * 60 + m;
    });

    const sortedMinutes = Array.from(new Set(minutesList)).sort((a, b) => a - b);
    if (sortedMinutes.length === 0) return '';

    const intervals = [];
    let start = sortedMinutes[0];
    let prev = start;

    for (let i = 1; i < sortedMinutes.length; i++) {
      const current = sortedMinutes[i];
      if (current === prev + 30) {
        prev = current;
      } else {
        intervals.push([start, prev + 30]);
        start = current;
        prev = current;
      }
    }
    intervals.push([start, prev + 30]);

    const fmt = (min) => {
      const h = Math.floor(min / 60);
      const m = min % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    return intervals.map(([s, e]) => `${fmt(s)} - ${fmt(e)}`).join(', ');
  } catch (e) {
    return '';
  }
};

const TaskBoard = ({ mode = 'tasks', focus, preview, player, scheduleData, onUpdateCoins, selectedTimeSlots = [], gameAction, openSchedule, guest = false }) => {
  const { lang, t } = useLanguage();
  const [today, setToday] = useState(() => new Date());
  const [log, setLog] = useState(null);
  const [pendingId, setPendingId] = useState(null);
  const [notice, setNotice] = useState('');
  const busy = useRef(false);
  const request = useRef(null);
  const todayName = vietnamWeekday.format(today);
  const todayDate = vietnamDate.format(today);
  const completed = log?.date === todayDate ? log.exercise_ids : [];
  const miniRewardClaimed = completed.includes('mini_break_task');
  const currentSlots = scheduleData?.[todayName];
  const todaySchedule = Array.isArray(currentSlots) ? currentSlots.filter(Boolean) : [];

  const [session, setSession] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const isRunning = !!focus.end;
  const isBreak = focus.rest;
  const timeLeft = Math.max(0, Math.ceil((isRunning ? focus.end-now : focus.remaining)/1000));
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(()=>setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    const updateClock = () => setToday(new Date());
    const interval = setInterval(updateClock, 30000);
    window.addEventListener('focus', updateClock);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', updateClock);
      request.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (guest) return;
    const controller = new AbortController();
    const loadLog = async () => {
      try {
        const response = await apiFetch(`${API_BASE_URL}/exercises-log/today`, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const saved = await response.json();
        if (!saved?.date || !Array.isArray(saved.exercise_ids)) throw new Error('Invalid workout log');
        if (!controller.signal.aborted) {
          setLog((previous) => previous?.date === saved.date
            ? { ...saved, exercise_ids: [...new Set([...previous.exercise_ids, ...saved.exercise_ids])] }
            : saved);
        }
      } catch {
        if (!controller.signal.aborted) setNotice('Chưa tải được danh sách bài tập đã hoàn thành.');
      }
    };
    loadLog();
    window.addEventListener('focus', loadLog);
    return () => {
      controller.abort();
      window.removeEventListener('focus', loadLog);
    };
  }, [todayDate, guest]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const finishBreak = focus.reset;
  const available = todaySchedule.flatMap(slot => slot.day_type === 'Rest' ? [] : slot.exercises || [])
    .filter(item => item && exerciseId(item) && !completed.includes(exerciseId(item)));
  const demo = guest && preview && !available.length && !player?.quests.includes('plan');
  const exercises = demo ? [{exercise:t('Đi bộ','Walking'), time_need:1}] : available;
  const completeExercise = async (id) => {
    if (!id || busy.current) return false;
    if (id === 'mini_break_task' && (miniRewardClaimed || player?.quests.includes('break'))) {
      if (isBreak) finishBreak();
      return true;
    }
    if (guest && preview) {
      busy.current = true;
      setPendingId(id);
      try {
        const result = await gameAction(id === 'mini_break_task' ? 'demoBreak' : 'demoTrain');
        if (!result) { setNotice(t('Chưa lưu được. Hãy thử lại.', 'Could not save. Try again.')); return false; }
        if (id === 'mini_break_task' && isBreak) finishBreak();
        return true;
      } finally { busy.current = false; setPendingId(null); }
    }
    busy.current = true;
    const controller = new AbortController();
    request.current = controller;
    setPendingId(id);
    setNotice('');
    try {
      const response = await apiFetch(`${API_BASE_URL}/exercises-log`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exercise_id: id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = typeof data.detail === 'string' ? data.detail : 'Chưa thể ghi nhận bài tập.';
        throw new Error(detail);
      }
      if (controller.signal.aborted) return;
      const date = data.date || todayDate;
      setLog((previous) => ({
        date,
        exercise_ids: [...new Set([...(previous?.date === date ? previous.exercise_ids : []), id])],
      }));
      if (typeof data.new_coins === 'number') onUpdateCoins?.(data.new_coins);
      gameAction?.();
      if (data.boss) window.dispatchEvent(new CustomEvent('raid:boss-updated', { detail: data.boss }));
      if (id === 'mini_break_task' && isBreak) finishBreak();
      setNotice(data.message || 'Đã ghi nhận bài tập.');
      return true;
    } catch (error) {
      if (!controller.signal.aborted) setNotice(error.message);
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) setPendingId(null);
    }
  };

  if (session && session.date === todayDate) {
    return <Training exercises={session.items} complete={completeExercise} pending={pendingId} guest={guest}
      notice={notice} close={()=>setSession(null)} />;
  }
  return (
    <div className="taskboard-page-wrapper" data-mode={mode}>
      {mode !== 'training' && <div className="pomodoro-sidebar">
        <div className="pomodoro-header-row">
          <span className="pomodoro-badge">{t("NHỊP ĐỘ LÀM VIỆC", "WORK RHYTHM")}</span>
          <h3>{t("Pomodoro Phục Hồi", "Recovery Pomodoro")}</h3>
        </div>

        {focus.pending && <button className="btn-timer btn-reset" onClick={focus.retryNow}>
          {t('Chờ đồng bộ · Thử lại','Pending sync · Retry')}
        </button>}
        {!isBreak ? (
          <div className="timer-section">
            <div className="timer-display-wrapper">
              <div className={`timer-display ${isRunning ? 'timer-running' : ''}`}>
                {formatTime(timeLeft)}
              </div>
              <div className="timer-mode-tag">
                {isRunning ? t('Đang chạy', "Running") : t('Tạm dừng', "Paused")}
              </div>
            </div>

            {focus.snooze && <b>{t("Nhắc nghỉ sau 5 phút","Break reminder in 5 minutes")}</b>}
            <p className="timer-desc">{t("Tập trung làm việc. Nghỉ ngơi giải lao và vận động sau mỗi 25 phút.", "Focus for 25 minutes, then take a short movement break.")}</p>

            <div className="timer-controls">
              <button 
                className={`btn-timer ${isRunning ? 'btn-pause' : 'btn-start'}`}
                onClick={() => {
                  if (!isRunning && 'Notification' in window && Notification.permission === 'default') {
                    Promise.resolve().then(() => Notification.requestPermission()).catch(() => {});
                  }
                  setNow(Date.now()); focus.toggle();
                }}
              >
                {isRunning ? t('Tạm dừng', "Paused") : t('Bắt đầu', "Start")}
              </button>
              <button 
                className="btn-timer btn-reset"
                onClick={() => {
                  focus.reset();
                }}
              >
                {t("Đặt lại", "Reset")}
              </button>
            </div>
          </div>
        ) : (
          <div className="break-section fade-in">
            <div className="break-badge-alert">{t("THỜI GIAN NGHỈ", "BREAK TIME")}</div>
            <h4 className="break-title">{t("Hết 25 phút làm việc", "Your 25-minute focus session is over")}</h4>
            <p className="break-task-text">{t("Lyra · Bạn muốn nghỉ ngơi hay vận động nhẹ theo khả năng hôm nay?", "Lyra · Would you like to rest or take a movement break?")}</p>
            <button className="btn-skip-mini" onClick={focus.later}>{t("Nhắc lại sau 5 phút", "Remind me in 5 minutes")}</button>
            <button 
              className="btn-complete-mini"
              disabled={pendingId !== null}
              onClick={() => completeExercise('mini_break_task')}
            >
              {pendingId === 'mini_break_task' ? t('Đang ghi nhận...', "Recording...") : miniRewardClaimed ? t('Kết thúc nghỉ', 'End break') : t('Đã vận động', 'Movement break complete')}
            </button>
            <button 
              className="btn-skip-mini"
              onClick={finishBreak}
            >
              {t("Bỏ qua lần này", "Skip this break")}
            </button>
          </div>
        )}
      </div>}

      {mode !== 'focus' && <div className="taskboard-container">
        <div className="taskboard-header">
          <div className="taskboard-header-content">
            <h2>{t("Kế hoạch vận động trong ngày", "Today's Workout Plan")}</h2>
            <span className="taskboard-day-chip">{new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(today)}</span>
          </div>
        </div>

        {openSchedule && <>
          {exercises.length > 0 && <button className="vh-schedule-link" disabled={!!pendingId} onClick={()=>{
            setNotice('');
            setSession({date:todayDate, items:exercises});
          }}>{demo ? t('Thử sân tập của Kael · 1 phút', 'Try Kael’s training yard · 1 minute') : t('Luyện tập cùng Kael', 'Train with Kael')} →</button>}
          {!player?.quests.includes('break') && !isBreak && <button className="vh-schedule-link" disabled={!!pendingId} onClick={()=>completeExercise('mini_break_task')}>
            {t('Tôi vừa nghỉ vận động', 'I took a movement break')}</button>}
          {player?.quests.includes('plan') && <p>✓ {t('Đã ghi nhận kế hoạch hôm nay','Today’s plan recorded')}</p>}
        </>}
        {notice && <p role="status">{t(notice)}</p>}
        {todaySchedule.length === 0 ? (
          <div className="empty-schedule-card">
            <h3>{t("Chưa có lịch vận động hôm nay", "No workout scheduled today")}</h3>
            {openSchedule ? (
              <button type="button" className="vh-schedule-link" onClick={openSchedule}>
                {t('Chọn giờ rảnh cùng Lyra', 'Plan your week with Lyra')} →
              </button>
            ) : <p>{t("Vui lòng chuyển sang mục Lịch Trình Vận Động để đăng ký khung giờ rảnh và tạo lịch phục hồi.", "Go to Schedule to choose your available times and create a recovery plan.")}</p>}
          </div>
        ) : (
          todaySchedule.map((slot, slotIndex) => {
            const visibleExercises = Array.isArray(slot.exercises)
              ? slot.exercises.filter((exercise) => exercise && !completed.includes(exerciseId(exercise)))
              : [];
            const hasExercises = visibleExercises.length > 0;

            if (slot.day_type === 'Rest') {
              return (
                <div key={slotIndex} className="rest-day-card">
                  <h3>{t("Hôm nay là ngày nghỉ phục hồi", "Today is a recovery day")}</h3>
                  <p>{t("Dành thời gian nghỉ ngơi để cơ bắp tái tạo và thư giãn cột sống.", "Take time to rest, recover, and ease tension in your back.")}</p>
                </div>
              );
            }

            if (!hasExercises) {
              return (
                <div key={slotIndex} className="completed-block">
                  <h3>{t("Đã hoàn tất toàn bộ bài tập trong mục này", "All exercises in this block are complete")}</h3>
                  <p>{t("Bạn đã duy trì thói quen vận động rất tốt hôm nay.", "You've kept up your activity routine today.")}</p>
                </div>
              );
            }

            return (
              <div key={slotIndex} className="workout-block">
                <div className="block-title">
                  <div className="block-title-main">
                    <h3>{t("Phân nhóm: ", "Category: ")}<span className="highlight-type">{(slot.day_type || '').replace('_', ' ').toUpperCase()}</span></h3>
                  </div>
                  {(() => {
                    const timeRange = formatDayTimeRanges(todayName, selectedTimeSlots);
                    return timeRange ? (
                      <span className="block-time-badge">{timeRange}</span>
                    ) : (
                      <span className="block-time-badge">{slot.total_time} / {slot.slot_budget}{t(" phút", " min")}</span>
                    );
                  })()}
                </div>

                <div className="exercise-list">
                  {visibleExercises.map((item, exIndex) => {
                    const id = exerciseId(item);
                    const taskId = `${slotIndex}-${id}-${exIndex}`;

                    const exerciseTitle = item.exercise || item.name || item.exercise_name || t("Bài tập", "Exercise");
                    const bodyPart = item.body_part || t("Toàn thân", "Full body");
                    const duration = item.time_need || 0;
                    const level = item["level of physical activity"] || item.level || t("Vừa", "Moderate");

                    return (
                      <div key={taskId} className="exercise-card">
                        <div className="exercise-checkbox-wrapper">
                          <input
                            type="checkbox"
                            id={`chk-${taskId}`}
                            className="exercise-checkbox"
                            checked={pendingId === id}
                            aria-label={t(`Hoàn thành ${exerciseTitle}`, `Complete ${exerciseTitle}`)}
                            disabled={!id || pendingId !== null}
                            onChange={() => completeExercise(id)}
                          />
                        </div>
                        <div className="exercise-info">
                          <div className="exercise-header-row">
                            <h4>{exerciseTitle}</h4>
                            <span className="body-part-badge">{t(bodyPart)}</span>
                          </div>
                          <div className="exercise-meta-row">
                            <span className="exercise-duration">{t("Thời lượng: ", "Duration: ")}<b>{duration}{t(" phút", " min")}</b></span>
                            <span className="exercise-meta-separator">•</span>
                            <span className="exercise-level">{t("Cường độ: ", "Intensity: ")}<span className="level-text">{t(level)}</span></span>
                            <span className="exercise-meta-separator">•</span>
                            {pendingId === id && <span role="status">{t("Đang ghi nhận…", "Recording…")}</span>}
                          </div>
                          {item.source_citation && (
                            <div className="exercise-source-citation">
                              {t("Nguồn dữ liệu: ", "Data source: ")}{item.source_citation}.
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>}
    </div>
  );
};

export default TaskBoard;
