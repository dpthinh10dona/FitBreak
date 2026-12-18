import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from './apiFetch';
import { API_BASE_URL } from './config';

export function useVitalia(id, tab) {
  const [game, setGame] = useState(null);
  const [error, setError] = useState(0);
  const [busy, setBusy] = useState(false);
  const queue = useRef(Promise.resolve());
  const session = useRef(null);
  const run = useCallback(
    (action = 'sync', value = '', revision) => {
      const controller = session.current;
      if (!controller || controller.signal.aborted) return;
      setBusy(true);
      const pending = queue.current.then(async () => {
        if (controller.signal.aborted) return;
        try {
          const response = await apiFetch(API_BASE_URL + '/vitalia', {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, value, revision }),
          });
          if (!response.ok) throw response;
          const data = await response.json();
          if (!controller.signal.aborted) {
            setGame((previous) => {
              const xpGain = previous?.owner === id ? Math.max(0, data.player.xp - previous.player.xp) : 0;
              return { ...data, owner: id, xpGain };
            });
            setError(0);
          }
        } catch (err) {
          if (!controller.signal.aborted) setError(err.status || 503);
        } finally {
          if (!controller.signal.aborted && queue.current === pending) setBusy(false);
        }
      });
      queue.current = pending;
    },
    [id],
  );

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    session.current = controller;
    const sync = () => run();
    window.addEventListener('focus', sync);
    return () => {
      controller.abort();
      window.removeEventListener('focus', sync);
    };
  }, [id, run]);
  useEffect(() => {
    if (id) run();
  }, [id, tab, run]);
  useEffect(() => {
    if (!id) return;
    const midnight = new Date();
    midnight.setUTCHours(17, 0, 1, 0);
    if (midnight <= Date.now()) midnight.setUTCDate(midnight.getUTCDate() + 1);
    const timer = setTimeout(() => run(), midnight - Date.now());
    return () => clearTimeout(timer);
  }, [id, tab, run, game?.day]);

  return { game: id && game?.owner === id ? game : null, error, busy, run };
}
