import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Adventure from '../src/components/Adventure';
import { LanguageProvider } from '../src/language';
import { useLanguage } from '../src/useLanguage';

export default function Preview() {
  const { t, toggleLang } = useLanguage();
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
    if (link === 'tasks') run('simulate');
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
      <div className="tools">
        <strong>{t('Chơi thử • Tiến trình tạm', 'Preview • Temporary progress')}</strong>
        <button onClick={toggleLang}>VI / EN</button>
        <button disabled={busy} onClick={() => run('tomorrow')}>
          {t('Qua ngày (+100 EXP)', 'Next day (+100 EXP)')}
        </button>
        <button disabled={busy} onClick={() => run('simulate')}>
          {t('Mô phỏng Pomodoro', 'Simulate Pomodoro')}
        </button>
      </div>
      {hint && <p>{hint}</p>}
      <Adventure game={game} run={run} error={error} busy={busy} navigate={navigate} onCoins={() => {}} />
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <LanguageProvider>
    <Preview />
  </LanguageProvider>,
);
