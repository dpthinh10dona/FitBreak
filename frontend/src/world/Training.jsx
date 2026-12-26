import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../useLanguage';
import { apiFetch } from '../apiFetch';
import { API_BASE_URL } from '../config';
import { PixelIcon } from './PixelIcons';

const motions = {
  'walking': 'walk', 'đi bộ': 'walk',
  'bodyweight squat': 'squat', 'chair squat': 'chair',
  'dumbbell overhead press': 'press', 'dumbbell lateral raise': 'raise',
};
function Coach({ moving, motion }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!moving || motion !== 'press' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setFrame(f => (f+1)%16),180);
    return () => clearInterval(timer);
  },[moving,motion]);
  const lift = Math.min(frame,16-frame);
  const elbow = [29+Math.round(lift/2),26-lift];
  const hand = [31+Math.round(lift/2),18-lift];
  return <svg className={'well-coach '+(moving?'moving ':'')+(motion || 'cheer')} viewBox="0 0 96 52" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#143142" d="M0 0h96v52H0z"/>
    {[5,80].map(x=><g key={x} transform={'translate('+x+' 0)'}>
      <path fill="#352434" d="M0 0h11v42H0z"/><path fill="#99502b" d="M2 0h7v42H2z"/>
      <path fill="#542438" d="M-1 7h13v20H-1z"/><path fill="#ffc85e" d="M0 8h11v2H0zM3 13h5v7H3z"/>
    </g>)}
    <path fill="#774431" d="M0 40h96v12H0z"/><path fill="#ba7446" d="M0 41h96v1H0zM0 48h96v1H0z"/>
    <path fill="#422834" d="M31 44h34v3H31z"/>
    {motion==='chair' && <path fill="#bf8642" d="M31 33h34v3H31zM32 36h3v9h-3zM61 36h3v9h-3z"/>}
    <g fill="#251e30">
      <g className="coach-torso">
      <path fill="#9b373c" d="M39 20h18v16H39z"/>
      <path fill="#ffc452" d="M39 31h18v2H39zM46 23h4v4h-4z"/>
      <g className="coach-body">
        <path d="M37 8h22v12H37zM40 4h16v5H40z"/>
        <path fill="#ffc388" d="M40 11h16v10H40zM43 21h10v2H43z"/>
        <path d="M43 13h2v4h-2zM51 13h2v4h-2z"/>
        <path fill="#66c9bd" d="M36 8h24v3H36zM33 11h5v3h-5z"/>
        <path fill="#fff4b8" d="M46 8h4v3h-4z"/>
      </g>
      {['press','raise'].includes(motion) ? [0,1].map(side=>
        <g key={side} transform={side ? 'translate(96 0) scale(-1 1)' : undefined}>
          <g className="coach-weight">
            {motion==='press' ? <polyline points={'39,25 '+elbow.join(',')+' '+hand.join(',')} fill="none" stroke="#f5ad70" strokeWidth="4" strokeLinejoin="round"/>
              : <path fill="#f5ad70" d="M35 23h5v14h-5z"/>}
            <g transform={motion==='press'?'translate('+hand.join(' ')+')':'translate(37 36)'}>
              <path fill="#99adc0" d="M-5 -1h10v2H-5zM-6 -3h3v6h-3zM3 -3h3v6H3z"/>
            </g>
          </g>
        </g>) : <g fill="#f5ad70"><path className="coach-arm" d="M34 23h5v12h-5z"/><path className="coach-arm" d="M57 23h5v12h-5z"/></g>}
      </g>
      <path className="coach-left" d="M40 33h7v12h-9v-4h2z"/>
      <path className="coach-right" d="M49 33h7v12h-7z"/>

    </g>
  </svg>;
}

export default function Training({ exercises, complete, pending, close, guest, notice }) {
  const { t } = useLanguage();
  const [index, step] = useState(0);
  const [running, start] = useState(false);
  const [elapsed, tick] = useState(0);
  const [rest, recover] = useState(false);
  const [done, count] = useState(0);
  const item = exercises[index];
  const name = item?.exercise || item?.name;
  const [clock, setClock] = useState(null);
  const [failure, setFailure] = useState('');
  const [reps, setReps] = useState(0);
  const goal = Number(item?.reps) || 0;
  const limit = rest ? 30 : clock?.duration ?? Math.round(Number(item?.time_need || 0)*60);
  const left = Math.max(0, limit-elapsed);
  const ready = limit > 0 && !left && (guest || clock?.seconds >= limit);
  const needsSync = !guest && !rest && name && !failure && (
    (running && !clock) || (clock && (elapsed - clock.seconds >= 10 || (!left && !ready)))
  );
  const motion = !rest && motions[name?.trim().toLowerCase()];
  const ceiling = useRef(0);
  const ticking = running && left > 0 && (rest || guest || !!clock);
  useEffect(()=>{
    ceiling.current = rest || guest ? limit : Math.min(limit, (clock?.seconds ?? 0) + 14);
  },[rest, guest, limit, clock]);
  useEffect(()=>{
    if (!ticking) return;
    const pause = () => { if(document.hidden) start(false); };
    const timer = setInterval(()=>{
      if (document.hidden) return;
      const maximum = ceiling.current;
      tick(n=>Math.min(maximum,n+1));
    },1000);
    document.addEventListener('visibilitychange',pause);
    return ()=>{clearInterval(timer); document.removeEventListener('visibilitychange',pause);};
  },[ticking]);
  useEffect(()=>{
    if (!needsSync) return;
    const controller = new AbortController();
    const seconds = !clock ? 0 : Math.min(limit, clock.seconds + 10);
    async function sync() {
      try {
        const response = await apiFetch(API_BASE_URL + '/exercises-log/training', {
          method:'POST', signal:controller.signal, headers:{'Content-Type':'application/json'},
          body:JSON.stringify({exercise_id:name, session_id:clock?.session_id, elapsed:seconds}),
        });
        if (!response.ok) throw response;
        const result = await response.json();
        if (!result.session_id || !(result.duration > 0)) throw new Error();
        if (controller.signal.aborted) return;
        setClock(result);
        if (result.seconds < seconds) tick(result.seconds);
      } catch (error) {
        if (controller.signal.aborted) return;
        start(false);
        setFailure(error.status === 409 ? 'expired' : 'offline');
        tick(error.status === 409 ? 0 : clock?.seconds || 0);
        if (error.status === 409) setClock(null);
      }
    }
    sync();
    return ()=>controller.abort();
  },[needsSync, clock, name, limit]);
  function advance(pause) {
    start(false); tick(0); setClock(null); setFailure(''); setReps(0);
    recover(pause && index+1 < exercises.length);
    step(index+1);
  }
  return <section className="well-training">
    <header className="well-train-head"><PixelIcon name="sword" size={16} /> Kael · {guest ? t('Buổi tập mẫu','Demo session') : t('Sân tập','Training yard')} · {Math.min(index+1,exercises.length)}/{exercises.length}</header>
    <Coach moving={running && !!left && !rest} motion={motion}/>
    {!item ? <>
      <h3 className="well-train-done">{t('Kết thúc buổi tập','Session ended')} · {done}/{exercises.length} <PixelIcon name="check" size={16} /></h3>
      <p>{t('Bài bỏ qua vẫn còn trong lịch.','Skipped exercises stay on your plan.')}</p>
    </> : <>
      <h3>{rest ? t('Nghỉ giữa hai bài','Rest between exercises') : name}</h3>
      {!rest && <>
        <small>{motion ? t('Minh họa nhịp động tác · Theo hướng dẫn trong lịch','Movement preview · Follow your plan') : t('Kael cổ vũ · Không minh họa kỹ thuật','Kael is cheering · Not a technique demo')}</small>
        <p>{item.instructions || item.instruction || item.description || t('Dùng hướng dẫn của bài tập trong kế hoạch. Có thể dừng hoặc bỏ qua bất cứ lúc nào.', 'Use the guidance for your scheduled exercise. Stop or skip at any time.')}</p>
        {item.limitation_type && <p className="well-caution">{t(item.limitation_type)}</p>}
        {item.source_citation && <small>{t('Nguồn','Source')} · {item.source_citation}</small>}
      </>}
      {failure && <p role="alert">{failure==='expired'
        ? t('Phiên đã hết hạn. Hãy bắt đầu lại.', 'Session expired. Start again.')
        : t('Mất kết nối. Bấm tiếp tục để thử lại từ mốc đã lưu.', 'Connection interrupted. Resume from your last checkpoint.')}</p>}
      <strong aria-live="off">{
        String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')}</strong>
      <progress value={elapsed} max={limit||1}/>
      {!rest && <p>{ready ? t('Đã đủ thời gian tập.', 'Workout time complete.')
        : needsSync && (!clock || !left) ? t('Đang xác nhận thời gian…','Verifying time…')
        : t('Tạm dừng và chuyển tab sẽ dừng đồng hồ.', 'Pausing or switching tabs stops the timer.')}</p>}
      <div>
        {left>0 && <button onClick={()=>{setFailure('');start(!running)}}>
          {running?t('Tạm dừng','Pause'):elapsed || failure ? t('Tiếp tục','Resume'):t('Bắt đầu','Start')}</button>}
        {!rest && goal>0 && <button disabled={reps>=goal || !running} onClick={()=>setReps(n=>n+1)}>+1 · {reps}/{goal}</button>}
        {rest ? <button onClick={()=>{recover(false);tick(0);start(false)}}>{t('Tiếp theo','Next')} · {name}</button> : <>
          {ready && <button disabled={!!pending || reps<goal} onClick={async()=>{
            start(false);
            if(await complete(name, clock?.session_id)) { count(n=>n+1); advance(true); }
          }}>{t('Xác nhận hoàn thành','Confirm completion')}</button>}
          <button disabled={!!pending} onClick={()=>advance(false)}>{t('Bỏ qua','Skip')}</button>
        </>}
      </div>
    </>}
    {notice && <p role="status">{t(notice)}</p>}
    <button disabled={!!pending} onClick={close}>{t('Trở về lịch','Return to plan')}</button>
  </section>;
}
