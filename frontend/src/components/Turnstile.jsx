import { useEffect, useRef } from 'react';

let loading;
function loadWidget() {
  if (!loading) loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    // Cloudflare updates this loader in place. Restrict its origin in vercel.json.
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => resolve(window.turnstile);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return loading;
}

export default function Turnstile({ onToken }) {
  const container = useRef(null);
  useEffect(() => {
    let active = true, id;
    loadWidget().then(widget => {
      if (active) id = widget.render(container.current, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
        size: 'flexible', callback: onToken, 'expired-callback': () => onToken(''),
      });
    }).catch(() => { if (active) onToken(''); });
    return () => {
      active = false;
      if (id !== undefined) window.turnstile.remove(id);
    };
  }, [onToken]);
  return <div ref={container} />;
}
