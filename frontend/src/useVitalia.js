import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from './apiFetch';
import { API_BASE_URL } from './config';
import { readSnapshot } from './world/snapshot';

export function useVitalia(id, tab) {
  const [game, setGame] = useState(null);
  const [error, setError] = useState(0);
  const [busy, setBusy] = useState(false);
  const latest = useRef(null);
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
          const request = (payload) => apiFetch(API_BASE_URL + '/vitalia', {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const supported = !latest.current?.unavailable.includes(action);
          let response = await request(supported ? { action, value, revision } : { action: 'sync' });
          // Refresh authoritative state without repeating a rejected purchase or quest.
          const rejected = response.status;
          if (supported && action !== 'sync' && [409, 422].includes(rejected)) {
            response = await request({ action: 'sync' });
          }
          if (!response.ok) throw response;
          const data = await response.json();
          if (!controller.signal.aborted) {
            latest.current = readSnapshot(data, latest.current, id);
            setGame(latest.current);
            setError([409, 422].includes(rejected) ? rejected : 0);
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
    latest.current = null;
    session.current = controller;
    const sync = () => run();
    window.addEventListener('focus', sync);
    return () => {
      controller.abort();
      window.removeEventListener('focus', sync);
    };
  }, [id, run]);
  const partial = !!game && game.owner === id && game.unavailable.length > 0;
  useEffect(() => {
    if (!id || !partial) return;
    const timer = setInterval(() => {
      if (!document.hidden && !latest.current?.player.battle) run();
    }, 30000);
    return () => clearInterval(timer);
  }, [id, partial, run]);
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
