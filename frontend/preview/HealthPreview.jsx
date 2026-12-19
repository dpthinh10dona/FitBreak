import { MealReward } from '../src/world/Wellness';
import { useLanguage } from '../src/useLanguage';
import ClinicalNutritionModule from '../src/components/clinicalNutritionModule';
import ClinicalRehabSchedule from '../src/components/clinicalRehabSchedule';
import TaskBoard from '../src/components/taskBoard';
import { getToken } from '../src/apiFetch';

export default function HealthPreview({ focus, area, navigate, game, busy, error, run, plan, setPlan }) {
  const { t } = useLanguage();
  const guest = !getToken();
  const rewards = {game, run, busy};
  return (
    <>
      {guest && <p className="vh-guest">{t(
        'Chơi thử · Đăng nhập ứng dụng chính để dùng AI và lưu dữ liệu cá nhân.',
        'Preview · Sign in to the main app for AI features and personal saves.',
      )}</p>}
      {area === 'food' && (
        <>
          <ClinicalNutritionModule gameMode rewards={rewards} />
          <MealReward {...rewards} />
          {!!error && <p role="alert">{t('Chưa lưu được nhiệm vụ.', 'Could not save quest.')}</p>}
        </>
      )}
      {area === 'schedule' && (
        <ClinicalRehabSchedule gameMode
          scheduleData={plan.schedule}
          initialSelectedTimeSlots={plan.slots}
          onScheduleGenerated={(schedule, slots) => setPlan({ schedule, slots })}
        />
      )}
      {['tasks','training','focus'].includes(area) && (
        <TaskBoard mode={area} preview focus={focus} player={game?.player} openSchedule={() => navigate('schedule')} scheduleData={plan.schedule} selectedTimeSlots={plan.slots} gameAction={run} guest={guest} />
      )}
    </>
  );
}
