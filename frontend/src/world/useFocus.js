import { useEffect, useSyncExternalStore, useRef, useReducer } from 'react';
import { useLanguage } from '../useLanguage';

const duration = 25 * 60 * 1000;
const initial = { remaining: duration };
function subscribe(notify) {
  window.addEventListener('storage', notify);
  window.addEventListener('vitalia-clock', notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener('vitalia-clock', notify);
  };
}

// Persist a deadline rather than counting timer ticks. The game owns the clock,
// so closing the exercise panel or sleeping a tab does not restart the session.
export function useFocus(owner, run, game, busy) {
  const { t } = useLanguage();
  const key = owner && 'vitalia-focus-' + owner;
  const receipt = key + '-pending';
  const pending = useSyncExternalStore(subscribe, () => key ? localStorage.getItem(receipt) : null);
  const attempted = useRef(null);
  const [retry, retryNow] = useReducer(n => n+1,0);
  const day = game?.day;
  const credited = game?.player.quests.includes('focus');
  const ready = !!day && !busy && !game.player.battle;
  const raw = useSyncExternalStore(subscribe, () => key ? localStorage.getItem(key) : null);
  let clock;
  try { clock = JSON.parse(raw) || initial; } catch { clock = initial; }
  function save(next) {
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event('vitalia-clock'));
  }
  const { end, remaining, rest, snooze } = clock;
  useEffect(() => {
    if (!end || !key) return;
    const check = () => {
      if (Date.now() < end || localStorage.getItem(key) !== raw) return;
      const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
      const ended = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh'}).format(end);
      if (run && !snooze && today === ended) {
        localStorage.setItem(receipt, owner === 'preview' ? day || 'preview' : ended);
      }
      localStorage.setItem(key, JSON.stringify({rest:true}));
      window.dispatchEvent(new Event('vitalia-clock'));
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(t('Lyra · Đến giờ nghỉ rồi!', 'Lyra · Time for a break!')); }
        catch { /* The in-game indicator remains available. */ }
      }
    };
    const id = setTimeout(check, Math.max(0, end - Date.now()));
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(id);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [end, key, raw, t, run, snooze, receipt, day, owner]);
  useEffect(() => {
    window.addEventListener('online', retryNow);
    return () => window.removeEventListener('online', retryNow);
  }, []);
  useEffect(() => {
    if (!pending || !day || !run) return;
    if (credited || (pending !== day && pending !== 'preview')) {
      localStorage.removeItem(receipt);
      window.dispatchEvent(new Event('vitalia-clock'));
      attempted.current = null;
      return;
    }
    const attempt = [receipt,pending,retry].join();
    if (!ready || attempted.current === attempt) return;
    attempted.current = attempt;
    run('quest', 'focus');
  }, [pending, day, run, receipt, retry, ready, credited]);
  return {
    pending: !!pending && !credited, retryNow,
    end, rest, snooze, remaining: remaining ?? duration,
    toggle: () => save(end ? { snooze, remaining: Math.max(0, end - Date.now()) } : { snooze, end: Date.now() + (remaining ?? duration) }),
    reset: () => save(initial),
    later: () => save({end: Date.now() + 5 * 60000, snooze:true}),
  };
}
