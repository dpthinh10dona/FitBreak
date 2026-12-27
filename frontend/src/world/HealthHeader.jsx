import { useLayoutEffect, useRef } from 'react';
import { useLanguage } from '../useLanguage';
import { actor } from './paint';
import { PixelIcon } from './PixelIcons';
import './health.css';

export function Portrait({ kitchen = false, coach = false }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = ref.current.getContext('2d');
    ctx.clearRect(0, 0, 32, 42);
    actor(
      ctx,
      16,
      41,
      coach ? '#4e726a' : kitchen ? '#eb796a' : '#41b49d',
      'down',
      0,
      false,
      1,
      coach ? 'Kael' : kitchen ? 'Hana' : 'Lyra',
    );
  }, [kitchen, coach]);
  return <canvas aria-hidden="true" ref={ref} width="32" height="42" className="vh-portrait" />;
}

export default function HealthHeader({ area, close }) {
  const { t } = useLanguage();
  const kitchen = area === 'food', coach = area === 'tasks' || area === 'training';
  const ref = useRef(null);
  useLayoutEffect(() => {
    const room = coach ? 'guild' : kitchen ? 'food' : 'care';
    const ctx = ref.current.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#120b07';
    ctx.fillRect(0, 0, 480, 300);
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || !ref.current || !img.naturalWidth) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, 480, 300);
    };
    img.src = `/vitalia/rooms/${room}.webp?v=9`;
    return () => {
      cancelled = true;
    };
  }, [kitchen, coach]);
  const titles = {
    food: t('Gợi ý thực đơn', 'Meal planner'),
    schedule: t('Lịch tập của bạn', 'Workout planner'),
    training: t('Buổi tập hôm nay', 'Today’s training'),
    focus: t('Cây Sinh Mệnh · Pomodoro', 'Life Tree · Pomodoro'),
    tasks: t('Vận động & Pomodoro', 'Workout & Pomodoro'),
  };
  return (
    <header className="vh-banner tools">
      <canvas ref={ref} width="480" height="300" aria-hidden="true" className="vh-room" />
      <Portrait kitchen={kitchen} coach={coach} />
      <div>
        <small>{coach ? t('Kael · Sân tập','Kael · Training yard') : kitchen ? t('Hana · Nhà bếp', 'Hana · Kitchen') : t('Lyra · Trạm chăm sóc', 'Lyra · Clinic')}</small>
        <h2>{titles[area]}</h2>
      </div>
      <button type="button" className="lan-close" onClick={close} aria-label={t('Trở lại game', 'Back to game')}>
        <PixelIcon name="arrowLeft" size={16} /><span>{t('Trở lại game', 'Back to game')}</span>
      </button>
    </header>
  );
}
