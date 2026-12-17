import { useEffect, useState } from 'react';
import { apiFetch } from './apiFetch';
import { API_BASE_URL } from './config';

export function useEquippedAvatar(userId, version) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await apiFetch(
          API_BASE_URL + '/user/equipped-avatar/' + encodeURIComponent(userId),
          { cache: 'no-store', signal: controller.signal },
        );
        if (!response.ok) return;
        const items = await response.json();
        if (!controller.signal.aborted) setData({ userId, items });
      } catch {
        // Keep the last outfit for this account if the network is unavailable.
      }
    }
    load();
    return () => controller.abort();
  }, [userId, version]);
  return userId && data?.userId === userId ? data.items : undefined;
}
