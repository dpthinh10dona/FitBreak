import { useEffect, useRef, useState } from 'react';
import { audio } from './audio';
import { PixelIcon } from './PixelIcons';

const scanner = import.meta.env.VITE_FOOD_SCANNER_URL;
function FruitGlyph({ id }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" className="px-icon">
      {id === 'apple' && (
        <>
          <rect x="7" y="1" width="2" height="3" fill="#593a1f" />
          <rect x="9" y="1" width="3" height="2" fill="#59b85c" />
          <rect x="4" y="4" width="8" height="2" fill="#120b07" />
          <rect x="2" y="6" width="12" height="6" fill="#120b07" />
          <rect x="4" y="12" width="8" height="2" fill="#120b07" />
          <rect x="4" y="5" width="8" height="8" fill="#d9423a" />
          <rect x="3" y="6" width="10" height="6" fill="#e8564c" />
          <rect x="4" y="6" width="2" height="3" fill="#ffa899" />
          <rect x="9" y="9" width="3" height="3" fill="#9c2420" />
        </>
      )}
      {id === 'banana' && (
        <>
          <rect x="10" y="2" width="2" height="2" fill="#593a1f" />
          <rect x="9" y="4" width="3" height="4" fill="#120b07" />
          <rect x="7" y="7" width="5" height="4" fill="#120b07" />
          <rect x="3" y="10" width="8" height="4" fill="#120b07" />
          <rect x="10" y="4" width="2" height="4" fill="#f7cf48" />
          <rect x="8" y="7" width="3" height="4" fill="#ffe169" />
          <rect x="4" y="10" width="6" height="3" fill="#f7cf48" />
          <rect x="4" y="11" width="5" height="1" fill="#fff5b8" />
          <rect x="2" y="11" width="2" height="2" fill="#593a1f" />
        </>
      )}
      {id === 'orange' && (
        <>
          <rect x="7" y="2" width="2" height="2" fill="#4f9e4c" />
          <rect x="4" y="4" width="8" height="2" fill="#120b07" />
          <rect x="2" y="6" width="12" height="5" fill="#120b07" />
          <rect x="4" y="11" width="8" height="3" fill="#120b07" />
          <rect x="4" y="5" width="8" height="8" fill="#eb8226" />
          <rect x="3" y="6" width="10" height="5" fill="#fa9e37" />
          <rect x="4" y="6" width="2" height="2" fill="#ffd98a" />
          <rect x="9" y="9" width="3" height="3" fill="#b85614" />
        </>
      )}
    </svg>
  );
}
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
    <div className="lan-fruit-basket">
      {['apple', 'banana', 'orange'].map((fruit) => (
        <span key={fruit} className="lan-fruit-chip">
          <FruitGlyph id={fruit} /> {names[fruit]} × {basket[fruit]}
        </span>
      ))}
    </div>
    {p.compote && <p>{t('Đã gói táo nấu cam · +15 HP trận tới','Apple compote packed · +15 HP next battle')}</p>}
    {p.battle ? <p>{t('Hãy hoàn thành trận đang chơi trước.', 'Finish the current battle first.')}</p> : kitchen ? <>
      <p className="lan-inline-stat"><PixelIcon name="energy" size={15} /> {p.energy}/5</p>
      {cmd(t('Sinh tố · 1 chuối + 1 cam → +1 năng lượng','Smoothie · 1 banana + 1 orange → +1 energy'),
        'craft','smoothie',!basket.banana || !basket.orange || p.energy >= 5)}
      {cmd(t('Táo nấu cam · 1 táo + 1 cam → +15 HP trận tới','Compote · 1 apple + 1 orange → +15 HP next battle'),
        'craft','compote',!basket.apple || !basket.orange || p.compote)}
    </> : <>
      <p>{t('Phân loại đúng để nhận một quả tươi từ chủ quầy.', 'Sort correctly to earn a fresh fruit from the vendor.')} · {stall.used.length}/{stall.limit}</p>
      {id && (failed === id ? <button onClick={()=>setFailed('')}>{t('Thử tải lại ảnh','Retry image')}</button> :
        <img key={id} className="fruit-photo" src={`/vitalia/fruit/${id}.png`}
          alt={t('Trái cây cần phân loại','Fruit to inspect')} onLoad={()=>setLoaded(id)} onError={()=>setFailed(id)}/>)}
      {stall.card && [fresh,rotten].map((label,i)=>cmd(label,'sortFruit',id+(i?':rotten':':fresh'), loaded !== id || failed === id))}
      {feedback && <p role="status" className="lan-fruit-feedback">{feedback.correct ? <><PixelIcon name="check" size={14} /> +1 </> : t('Chưa đúng · ','Incorrect · ')}
        {names[feedback.fruit]} · {offset ? rotten : fresh}<br/>
        {t(...notes[feedback.fruit].slice(offset,offset+2))}</p>}
      {done ? <p>{t('Hết lượt hôm nay. Mai ghé lại nhé!', 'Come back tomorrow for more!')}</p>
        : !stall.card && cmd(feedback ? t('Quả tiếp theo','Next fruit') : t('Bắt đầu','Start'),'drawFruit','')}
      <small><a href="https://doi.org/10.5281/zenodo.4788775" target="_blank" rel="noreferrer">Sriram Reddy Kalluri</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></small>
    </>}
    <div>{kitchen ? route('market') : route('kitchen')}</div>
    {scanner?.startsWith('https://') && <a className="lan-ext-link" href={scanner} target="_blank" rel="noreferrer">{t('Quét thực tế','Live scanner')} <PixelIcon name="arrowRight" size={13} /></a>}
  </>;
}
