import { useFocus } from '../src/world/useFocus';
import HealthHeader from '../src/world/HealthHeader';
import '../src/index.css';
import '../src/style/medtech-theme.css';
import { Village } from '../src/components/Village';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import HealthPreview from './HealthPreview';
import TelehealthDoctorChatbot from '../src/components/telehealthDoctorChatbot';
import Adventure from '../src/components/Adventure';
import { LanguageProvider } from '../src/language';
import { useLanguage } from '../src/useLanguage';
import { CalendarDays, Clock3, Sparkles } from 'lucide-react';
import './vitalia.css';

export default function Preview() {
  const { t, lang, setLang } = useLanguage();
  const [hasUpdate, setHasUpdate] = useState(false);
  useEffect(() => {
    const version = document.querySelector('meta[name="preview-version"]')?.content;
    if (!version) return;
    async function checkBuild() {
      if (document.hidden) return;
      try {
        const res = await fetch('/assets/version.txt', { cache: 'no-store' });
        if (res.ok && (await res.text()).trim() !== version) setHasUpdate(true);
      } catch {
        // Keep the current game available while the preview is offline.
      }
    }
    const timer = window.setInterval(checkBuild, 30000);
    window.addEventListener('focus', checkBuild);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', checkBuild);
    };
  }, []);
  const [area, setArea] = useState(() => {
    const screen = new URLSearchParams(window.location.search).get('open');
    if (screen === 'health') return 'food';
    return ['food', 'schedule', 'assistant', 'tasks', 'training', 'focus'].includes(screen) ? screen : null;
  });
  const [plan, setPlan] = useState({ schedule: null, slots: [] });
  const [game, setGame] = useState(null);
  const [alias, setAlias] = useState(() => localStorage.getItem('vitalia-preview-name') || '');
  const playerName = alias.trim();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(0);
  const [hint, note] = useState('');
  async function run(action = 'sync', value = '') {
    setBusy(true);
    note('');
    try {
      const res = await fetch('/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, value }),
      });
      if (!res.ok) throw res;
      const saved = await res.json();
      setGame(saved);
      setError(0);
      return saved;
    } catch (err) {
      setError(err.status || 503);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    run();
  }, []);
  const focus = useFocus('preview', run, game, busy);
  function navigate(link) {
    note('');
    const n = ['adventure', 'quests', 'keeper', 'pets', 'guild', 'trials'].indexOf(link);
    if (n >= 0) setArea(n);
    else if (link === 'shop') setArea(2);
    else if (link === 'care') setArea('assistant');
    else if (['food', 'schedule', 'assistant', 'tasks', 'training', 'focus'].includes(link)) setArea(link);
    else
      note(
        t(
          'Tính năng này dùng tài khoản trong ứng dụng đầy đủ.',
          'Account features are available in the full app.',
        ),
      );
  }
  return (
    <>
      {hasUpdate && (
        <button className="preview-update" onClick={() => window.location.reload()}>
          {t('Có bản mới · Tải lại', 'Update available · Reload')}
        </button>
      )}
      <details className="preview-menu">
        <summary>{t('Chơi thử', 'Preview')}</summary>
        <section className="preview-toolbar" aria-label={t('Công cụ chơi thử', 'Preview controls')}>
          <div className="preview-heading">
            <span className="preview-mark" aria-hidden="true"><Sparkles size={20} /></span>
            <span>
              <strong>VITALIA <em>{t('CHƠI THỬ', 'PREVIEW')}</em></strong>
              <small>{t('Tiến trình tạm trên máy này', 'Temporary progress on this device')}</small>
            </span>
          </div>
          <label className="preview-name">{t('Tên trong game', 'Player name')}
            <input maxLength={32} value={alias} placeholder={t('Nhập tên của bạn', 'Enter your name')}
              onChange={event => {
                setAlias(event.target.value);
                localStorage.setItem('vitalia-preview-name', event.target.value);
              }} />
          </label>
          <div className="preview-actions">
            <div className="preview-languages" role="group" aria-label={t('Ngôn ngữ', 'Language')}>
              {['vi', 'en'].map((code) => (
                <button key={code} className={lang === code ? 'is-active' : ''} aria-pressed={lang === code}
                  onClick={() => setLang(code)}>{code.toUpperCase()}</button>
              ))}
            </div>
            <button className="preview-simulate" disabled={busy} onClick={() => run('tomorrow')}>
              <CalendarDays size={19} />
              <span>{t('Qua ngày', 'Next day')}<small>+100 EXP</small></span>
            </button>
            <button className="preview-simulate" disabled={busy} onClick={() => run('simulate')}>
              <Clock3 size={19} />
              <span>{t('Pomodoro', 'Pomodoro')}<small>{t('Mô phỏng', 'Simulate')}</small></span>
            </button>
          </div>
        </section>
      </details>
      {hint && <p className="preview-hint">{hint}</p>}
      <div className="v-preview">
        <Village focus={focus} playerName={playerName}
          game={game}
          go={navigate}
          error={error}
          run={run}
          busy={busy}
          paused={area !== null}
          preview
        />
      </div>
      {area === 'assistant' && (
        <TelehealthDoctorChatbot gameMode open onOpen={(open) => { if (!open) setArea(null); }} />
      )}
      {area !== null && area !== 'assistant' && (
        <section className={typeof area === "string" ? "lan-panel v-health" : "lan-panel"}>
          {typeof area === 'string' ? (
            <HealthHeader area={area} close={() => setArea(null)} />
          ) : <div className="tools">
            <button
              onClick={() => {
                note('');
                setArea(null);
              }}
            >
              × {t('Trở lại game', 'Back to game')}
            </button>
          </div>}
          {typeof area === 'string' ? (
            <HealthPreview {...{ focus, area, navigate, game, busy, error, run, plan, setPlan }} />
          ) : (
            <Adventure playerName={playerName}
              key={area}
              area={area}
              setArea={setArea}
              game={game}
              run={run}
              error={error}
              busy={busy}
              navigate={navigate}
            />
          )}
        </section>
      )}
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <LanguageProvider>
    <Preview />
  </LanguageProvider>,
);
