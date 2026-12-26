import { useEffect, useRef, useState } from 'react';
import { audio } from './audio';

const scanner = import.meta.env.VITE_FOOD_SCANNER_URL;
const notes = {
  apple: ['Vỏ căng, không thấy vùng lõm lớn.', 'Smooth skin without large depressions.',
    'Quan sát mảng nâu lõm và phần vỏ bị tổn thương.', 'Look at the sunken brown patch and damaged skin.'],
  banana: ['Vỏ vàng đều, không có mảng đen lớn.', 'Yellow peel without large dark patches.',
    'Bộ ảnh xếp quả có mảng sẫm rộng này vào nhóm hỏng. Màu vỏ chưa đủ để kết luận về ruột quả.',
    'This dark peel is labelled spoiled in the dataset. Peel colour alone cannot tell us the condition inside.'],
  orange: ['Vỏ đều màu, không thấy mốc.', 'Even colour with no visible mould.',
    'Nhìn kỹ vùng mốc tương phản với vỏ cam.', 'Notice the mould contrasting with the orange peel.'],
};

export default function FruitMarket({ p, kitchen, cmd, route, t }) {
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState('');
  const { basket, stall } = p;
  const feedback = stall?.feedback;
  const prevFeedbackRef = useRef(feedback);
  useEffect(() => {
    if (!kitchen && feedback && feedback !== prevFeedbackRef.current) {
      audio.playSfx(feedback.correct ? 'fruitOk' : 'fruitBad');
    }
    prevFeedbackRef.current = feedback;
  }, [feedback, kitchen]);
  if (!stall || !basket) return <p>{t('Chợ chưa sẵn sàng.', 'Market unavailable.')}</p>;
  const names = { apple:t('Táo','Apple'), banana:t('Chuối','Banana'), orange:t('Cam','Orange') };
  const id = stall.card || feedback?.card;
  const fresh = t('Tươi','Fresh'), rotten = t('Có dấu hiệu hỏng','Signs of spoilage');
  const done = stall.used.length >= stall.limit;
  const offset = feedback?.status === 'rotten' ? 2 : 0;
  return <>
    <p>🍎 {names.apple} × {basket.apple} · 🍌 {names.banana} × {basket.banana} · 🍊 {names.orange} × {basket.orange}</p>
    {p.compote && <p>{t('Đã gói táo nấu cam · +15 HP trận tới','Apple compote packed · +15 HP next battle')}</p>}
    {p.battle ? <p>{t('Hãy hoàn thành trận đang chơi trước.', 'Finish the current battle first.')}</p> : kitchen ? <>
      <p>⚡ {p.energy}/5</p>
      {cmd(t('Sinh tố · 1 chuối + 1 cam → +1 ⚡','Smoothie · 1 banana + 1 orange → +1 ⚡'),
        'craft','smoothie',!basket.banana || !basket.orange || p.energy >= 5)}
      {cmd(t('Táo nấu cam · 1 táo + 1 cam → +15 HP trận tới','Compote · 1 apple + 1 orange → +15 HP next battle'),
        'craft','compote',!basket.apple || !basket.orange || p.compote)}
    </> : <>
      <p>{t('Phân loại đúng để nhận một quả tươi từ chủ quầy.', 'Sort correctly to earn a fresh fruit from the vendor.')} · {stall.used.length}/{stall.limit}</p>
      {id && (failed === id ? <button onClick={()=>setFailed('')}>{t('Thử tải lại ảnh','Retry image')}</button> :
        <img key={id} className="fruit-photo" src={`/vitalia/fruit/${id}.png`}
          alt={t('Trái cây cần phân loại','Fruit to inspect')} onLoad={()=>setLoaded(id)} onError={()=>setFailed(id)}/>)}
      {stall.card && [fresh,rotten].map((label,i)=>cmd(label,'sortFruit',id+(i?':rotten':':fresh'), loaded !== id || failed === id))}
      {feedback && <p role="status">{feedback.correct ? '✓ +1 ' : t('Chưa đúng · ','Incorrect · ')}
        {names[feedback.fruit]} · {offset ? rotten : fresh}<br/>
        {t(...notes[feedback.fruit].slice(offset,offset+2))}</p>}
      {done ? <p>{t('Hết lượt hôm nay. Mai ghé lại nhé!', 'Come back tomorrow for more!')}</p>
        : !stall.card && cmd(feedback ? t('Quả tiếp theo','Next fruit') : t('Bắt đầu','Start'),'drawFruit','')}
      <small><a href="https://doi.org/10.5281/zenodo.4788775" target="_blank" rel="noreferrer">Sriram Reddy Kalluri</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></small>
    </>}
    <div>{kitchen ? route('market') : route('kitchen')}</div>
    {scanner?.startsWith('https://') && <a href={scanner} target="_blank" rel="noreferrer">{t('Quét thực tế ↗','Live scanner ↗')}</a>}
  </>;
}
