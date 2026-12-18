import { Village } from '../src/components/Village';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Adventure from '../src/components/Adventure';
import { LanguageProvider } from '../src/language';
import { useLanguage } from '../src/useLanguage';
import { CalendarDays, Clock3, Sparkles } from 'lucide-react';
import './vitalia.css';

export default function Preview() {
  const { t, lang, setLang } = useLanguage();
  const [area, setArea] = useState(null);
  const [game, setGame] = useState(null);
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
      setGame(await res.json());
      setError(0);
    } catch (err) {
      setError(err.status || 503);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    run();
  }, []);
  function navigate(link) {
    note('');
    const n = ['adventure', 'quests', 'keeper', 'pets', 'guild', 'trials'].indexOf(link);
    if (n >= 0) setArea(n);
    else if (link === 'shop') setArea(2);
    else if (link === 'food') setArea(1);
    else if (['care', 'schedule', 'privacy', 'team'].includes(link)) setArea('care');
    else if (link === 'tasks') {
      run('simulate');
      setArea(1);
    } else
      note(
        t(
          'Tính năng này dùng tài khoản trong ứng dụng đầy đủ.',
          'Account features are available in the full app.',
        ),
      );
  }
  return (
    <>
      <section className="preview-toolbar" aria-label={t('Công cụ chơi thử', 'Preview controls')}>
        <div className="preview-heading">
          <span className="preview-mark" aria-hidden="true"><Sparkles size={20} /></span>
          <span>
            <strong>VITALIA <em>{t('CHƠI THỬ', 'PREVIEW')}</em></strong>
            <small>{t('Tiến trình tạm trên máy này', 'Temporary progress on this device')}</small>
          </span>
        </div>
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
      {hint && <p>{hint}</p>}
      <div className="v-preview">
        <Village
          game={game}
          go={navigate}
          error={error}
          run={run}
          busy={busy}
          paused={area !== null}
          preview
        />
      </div>
      {area !== null && (
        <section className="lan-panel">
          <div className="tools">
            <button
              onClick={() => {
                note('');
                setArea(null);
              }}
            >
              × {t('Trở lại game', 'Back to game')}
            </button>
          </div>
          {area === 'care' ? (
            <div className="v-preview">
              <section className="v-care">
                <h2>{t('Trạm chăm sóc', 'Care station')}</h2>
                <p>
                  {t(
                    'Đăng nhập VitaLab để dùng hồ sơ, lịch tập và trợ lý sức khỏe.',
                    'Sign in to VitaLab for your profile, schedule and health assistant.',
                  )}
                </p>
                <button onClick={() => navigate('tasks')}>
                  {t('Mô phỏng Pomodoro', 'Simulate Pomodoro')}
                </button>
                <button onClick={() => navigate('food')}>{t('Nhiệm vụ bữa ăn', 'Meal quest')}</button>
              </section>
            </div>
          ) : (
            <Adventure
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
