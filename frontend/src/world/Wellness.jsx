import { useState } from 'react';
import { useLanguage } from '../useLanguage';
import { PixelIcon } from './PixelIcons';
import './wellness.css';

const foods = {
  rice: ['Cơm gà','Chicken rice','+20 HP','+20 HP','#ffc25a'],
  soup: ['Phở','Pho','+5 phòng thủ','+5 DEF','#ff9870'],
  bread: ['Bánh mì','Banh mi','Không tốn năng lượng','No energy cost','#e49c48'],
  greens: ['Salad','Salad','+4 tấn công','+4 ATK','#8ce578'],
  fruit: ['Trái cây','Fruit','+10 EXP nếu thắng','+10 XP on victory','#ff7878'],
};
function rewardFor(name) {
  if (/phở|súp|bún|miến|soup|broth/i.test(name)) return 'soup';
  if (/salad|rau|gỏi|greens/i.test(name)) return 'greens';
  if (/bánh mì|bread/i.test(name)) return 'bread';
  if (/trái cây|hoa quả|fruit|chuối|táo/i.test(name)) return 'fruit';
  return 'rice';
}
function Dish({ id }) {
  const { t } = useLanguage();
  const [vi,en,bonus,english,color] = foods[id];
  return <span className="v-dish">
    <svg width="36" height="36" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#081928" d="M1 7h14v4h-2v2h-2v2H5v-2H3v-2H1z"/>
      <path fill="#90dcd5" d="M2 8h12v2h-2v2h-2v2H6v-2H4v-2H2z"/>
      <path fill={color} d="M2 8V6h2V4h2V3h4v1h2v2h2v2z"/>
      <path fill="#fff3b0" d="M4 6h2v1H4zM7 4h2v1H7zM9 6h2v1H9zM2 8h12v1H2z"/>
      <path fill="#3d987e" d="M9 5V3h2V2h3v2h-2v1z"/>
    </svg>
    <span>{t(vi,en)}<small>{t(bonus,english)}</small></span>
  </span>;
}
export function MealReward({ game, run, busy, name }) {
  const { t } = useLanguage();
  const [choice, choose] = useState('rice');
  if (!game) return null;
  const p = game.player, done = p.quests.includes('meal');
  if (name && done) return null;
  const id = name ? rewardFor(name) : choice;
  return <section className="v-meal">
    <small>{t('Hana · Quà trong game cho trận kế tiếp', 'Hana · In-game gift for the next battle')}</small>
    {!name && !done && <label>{t('Quà cho bữa tự chọn','Gift for another meal')}
      <select value={choice} onChange={e=>choose(e.target.value)}>
        {Object.entries(foods).map(([key,[vi,en]])=><option key={key} value={key}>{t(vi,en)}</option>)}
      </select>
    </label>}
    <Dish id={done ? p.dish || 'rice' : id}/>
    <button type="button" className="vh-meal" disabled={busy || done} onClick={() => run('meal', id, game.revision)}>
      {done ? <><PixelIcon name="check" size={14} /> {t('Đã nhận quà hôm nay', 'Claimed today')}</> : name
        ? t('Đã ăn món này · +20 EXP', 'I ate this · +20 XP')
        : t('Xác nhận đã ăn · +20 EXP', 'Confirm meal · +20 XP')}
    </button>
  </section>;
}

export function WellnessBook({ game, open, talk, track }) {
  const { t } = useLanguage();
  const [tab, set] = useState(0);
  const p = game.player;
  const flags = [
    ['check', 'Lyra', t('Điểm danh','Check in')],
    ['plan', 'Kael', game.rest ? t('Ngày nghỉ','Rest day') : t('Buổi tập','Workout')],
    ['meal', 'Hana', t('Bữa ăn','Meal')],
    ['focus', 'tree', t('Tập trung','Focus')],
    ['break', 'tasks', t('Nghỉ vận động','Movement break')],
  ];
  const days = p.activeDays || 0;
  const rows = [...(p.journey || []), [game.day,p.quests]].slice(-7).reverse();
  return <section className="well-book">
    <nav>{[t('Hôm nay','Today'), t('Hành trình','Journey'),t('Bếp Hana','Cookbook')].map((label,i)=>
      <button key={label} aria-pressed={tab===i} onClick={()=>set(i)}>{label}</button>)}</nav>
    {tab===0 && <>
      <p>{t('Mỗi hoạt động nhận thưởng một lần mỗi ngày. Bạn có thể nghỉ bất cứ lúc nào.',
        'Each activity rewards you once per day. Rest whenever you want.')}</p>
      {flags.map(([key,person,label])=><button key={key} onClick={()=>{
        if(person==='tasks') open('tasks');
        else talk(person);
      }}><span className={`well-mark${p.quests.includes(key) ? ' is-done' : ''}`} aria-hidden="true">{p.quests.includes(key) && <PixelIcon name="check" size={12} />}</span> {label} · {person==='tree'?t('Cây Sinh Mệnh','Life Tree'):person==='tasks'?'Pomodoro':person}</button>)}
      <button onClick={()=>{track('health');talk('journal')}}>{t('Dẫn đường hôm nay','Guide me today')}</button>
      <button onClick={()=>open('schedule')}>{t('Lịch tập của tôi','My schedule')}</button>
    </>}
    {tab===1 && <>
      {p.tonic && <p>{t('Bình Lyra · +10 HP ở trận tới', 'Lyra’s tonic · +10 HP next battle')}</p>}
      <p>{days} {t('ngày vận động hoặc nghỉ theo lịch','active or scheduled rest days')} · {p.blooms||0} {t('hoa tập trung','focus blooms')}</p>
      <p>{t('Kế hoạch tuần','Weekly plan')} · {p.planDays?.length||0}/4 · {t('Mốc 4 ngày tặng 4 gỗ','4 days earn 4 wood')}</p>
      {[[1,'Đèn hội quán','Guild lamp'],[3,'Hoa trước nhà','Home flowers'],[14,'Vườn ánh sáng','Light garden'],[30,'Lễ hội đèn','Lantern festival']].map(([n,vi,en])=>
        <div className="well-row" key={n}><span className={`well-mark${days>=n ? ' is-done' : ''}`} aria-hidden="true">{days>=n && <PixelIcon name="check" size={12} />}</span> {n} · {t(vi,en)}</div>)}
      {days>=14 && <button onClick={()=>{track('garden');talk('journal')}}>{t('Tìm Vườn ánh sáng','Find the Light garden')}</button>}
      <h4>{t('7 ngày ghi nhận gần nhất','Last 7 recorded days')}</h4>
      {rows.map(([date,done])=><div className="well-row" key={date}><b>{date.slice(5)}</b> {flags.filter(([k])=>done.includes(k)).map(([k,,label])=>k==='plan'?t('Kế hoạch','Plan'):label).join(' · ') || '—'}</div>)}
      <button onClick={()=>talk('daily')}>{t('Rương và nhiệm vụ ngày','Chest and daily quests')}</button>
    </>}
    {tab===2 && <>
      <p>{t('Bộ sưu tập vật phẩm pixel. Món mới thay món chưa dùng. Hiệu ứng chỉ áp dụng trong game.',
        'Pixel collectibles. A new gift replaces an unused one. Effects apply in game only.')}</p>
      {Object.keys(foods).map(id=><div key={id} className="well-row">
        <span className={`well-mark${p.recipes?.includes(id) ? ' is-done' : ''}`} aria-hidden="true">{p.recipes?.includes(id) && <PixelIcon name="check" size={12} />}</span> <Dish id={id}/> {p.packed===id && <span className="well-packed">{t('Đang mang','Packed')}</span>}
      </div>)}
      <button onClick={()=>open('food')}>{t('Vào bếp với Hana','Cook with Hana')}</button>
    </>}
  </section>;
}

export function RewardNotice({ player }) {
  const { t } = useLanguage();
  const [last, setLast] = useState(player.quests);
  const [reward, setReward] = useState('');
  if (last !== player.quests) {
    setLast(player.quests);
    const added = player.quests.filter(key=>!last.includes(key));
    if (added.length) setReward(added.join(','));
  }
  const labels = {
    plan: t('Kế hoạch · +50 EXP · +2 năng lượng', 'Plan · +50 XP · +2 energy'),
    break: t('Nghỉ vận động · +10 EXP · +1 năng lượng', 'Break · +10 XP · +1 energy'),
    check: t('Bình Lyra · +10 EXP', 'Lyra’s tonic · +10 XP'),
    focus: t('Cây nở hoa · +10 EXP · +1 gỗ', 'New bloom · +10 XP · +1 wood'),
    meal: t('Quà của Hana · +20 EXP', 'Hana’s gift · +20 XP'),
  };
  const text = reward.split(',').map(key=>labels[key]).filter(Boolean).join(' • ');
  return text ? <div key={reward} role="status" onAnimationEnd={()=>setReward('')} className="well-reward"><PixelIcon name="sparkles" size={15} /> {text}</div> : null;
}
