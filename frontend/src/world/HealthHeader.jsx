import { useLayoutEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../useLanguage';
import { actor, interior } from './paint';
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

const ATLAS_CELLS = { guild: [0, 1], food: [3, 0], care: [2, 0] };

export default function HealthHeader({ area, close }) {
  const { t } = useLanguage();
  const kitchen = area === 'food', coach = area === 'tasks' || area === 'training';
  const ref = useRef(null);
  useLayoutEffect(() => {
    const room = coach ? 'guild' : kitchen ? 'food' : 'care';
    const ctx = ref.current.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    interior(ctx, room);
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || !ref.current || !img.naturalWidth) return;
      const cell = ATLAS_CELLS[room];
      const cw = img.naturalWidth / 4;
      const ch = img.naturalHeight / 2;
      const pad = 4;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 480, 300);
      ctx.drawImage(img, cell[0] * cw + pad, cell[1] * ch + pad, cw - pad * 2, ch - pad * 2, 0, 0, 480, 300);
    };
    img.src = '/vitalia/interiors-atlas.png?v=3';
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
        <ArrowLeft size={18} /><span>{t('Trở lại game', 'Back to game')}</span>
      </button>
    </header>
  );
}
