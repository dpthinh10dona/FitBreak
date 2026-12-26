import { Hero, Pet } from './Sprites';
import { useEquippedAvatar } from '../useEquippedAvatar';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../useLanguage';
import { drawAct2Boss } from '../world/paint';
import { audio } from '../world/audio';
import {
  chronicle,
  motherNotes,
  petStories,
  tripPostcards,
  trialLore,
  guildBossLore,
  epilogueData,
  familyDialog,
} from '../vitaliaStory';
import '../style/vitalia.css';

const pets = ['ember', 'moss', 'lumi', 'astra', 'clover'];
const jobs = ['warrior', 'guardian', 'healer', 'mage', 'ranger'];
function readStill() {
  try { return localStorage.getItem('vtStill') === '1'; } catch { return false; }
}
function writeStill(val) {
  try { localStorage.setItem('vtStill', val ? '1' : '0'); } catch { /* ignore storage errors */ }
}
function World({ index, epilogue = false }) {
  return <div className={epilogue ? 'vt-world zone-epilogue' : 'vt-world zone' + index} aria-hidden="true" />;
}
function Act2BossCanvas({ region, quiet }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const draw = (clock) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawAct2Boss(ctx, 64, 112, region, 72, clock);
    };
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (quiet || prefersReduced) {
      draw(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const loop = (now) => {
      draw(now - start);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [region, quiet]);
  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      className="vt-enemy vt-enemy-canvas"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    />
  );
}

export default function Adventure({
  game,
  run,
  busy,
  error,
  navigate,
  playerName,
  userId,
  avatarVersion,
  area,
  setArea,
}) {
  const items = useEquippedAvatar(userId, avatarVersion);
  const { t } = useLanguage();
  const tab = area;
  const [page, read] = useState(null);
  const [confirmPrestige, setConfirmPrestige] = useState(false);
  const [quiet, mute] = useState(readStill);
  const prevRevRef = useRef(game?.revision ?? null);
  const pAudio = game?.player;
  const bAudio = pAudio?.battle;
  const act1EndAudio = !!pAudio && pAudio.stage === 50 && !pAudio.act2;
  const act2EndAudio = !!pAudio && pAudio.stage >= 80;
  const maxChapterAudio = pAudio?.act2 || (pAudio?.stage || 0) > 50 ? 7 : 4;
  const currentAudio = Math.min(maxChapterAudio, Math.floor((pAudio?.stage || 0) / 10));
  const moodScene = bAudio
    ? bAudio.region
    : tab === 4
      ? game?.guild?.boss ?? 0
      : (act1EndAudio || act2EndAudio) && page === null
        ? (act2EndAudio ? 7 : 5)
        : (page ?? currentAudio);
  useEffect(() => {
    if (!game) return;
    if (bAudio) {
      const rage = bAudio.enemy * 2 <= (bAudio.maximum || 1) && (bAudio.region === 4 || bAudio.region === 7);
      audio.setMood(rage ? 'battleRage' : 'battle');
    } else if ((act1EndAudio || act2EndAudio) && page === null && tab === 0) {
      audio.setMood('garden');
    } else {
      audio.setMood('field' + Math.min(7, Math.max(0, moodScene)));
    }
  }, [game, bAudio, act1EndAudio, act2EndAudio, page, tab, moodScene]);
  useEffect(() => {
    if (!game) return;
    const rev = game.revision;
    if (prevRevRef.current === null) {
      prevRevRef.current = rev;
      return;
    }
    if (rev === prevRevRef.current) return;
    prevRevRef.current = rev;
    const res = game.result;
    if (res === 'win') audio.playSfx('victory');
    else if (res === 'loss') audio.playSfx('defeat');
    else if (res === 'choice') {
      const lastChoice = game.player.choices?.[Math.min(maxChapterAudio, Math.floor(game.player.stage / 10))];
      audio.playSfx(lastChoice === 'light' ? 'choiceLight' : 'choiceListen');
    } else if (['treasure', 'chest', 'weekly', 'claim'].includes(res)) audio.playSfx('chest');
    else if (['act2', 'prestige', 'season'].includes(res)) audio.playSfx('unlock');
    else if (['build', 'upgrade', 'buy'].includes(res)) audio.playSfx('pickup');
    else if (game.player.battle?.log?.length) {
      const lastMove = game.player.battle.log.at(-1)?.[1];
      audio.playSfx(lastMove === 'shield' ? 'guard' : 'hit');
    }
  }, [game, maxChapterAudio]);
  const warning = error && (
    <div role="alert">
      {error === 409
        ? t('Trạng thái đã thay đổi.', 'State changed.')
        : error === 422
          ? t('Hành động chưa khả dụng.', 'Action unavailable.')
          : t('Chưa kết nối được máy chủ Vitalia.', 'Cannot reach Vitalia.')}{' '}
      <button onClick={() => run()}>{t('Đồng bộ lại', 'Sync again')}</button>
    </div>
  );
  if (!game) return <div className="vt">{warning || t('Đang mở hành trình…', 'Opening journey…')}</div>;
  const { player: p, guild: g, level: lv, stats, result, delta } = game;
  const b = p.battle;
  const name = playerName || t('Bạn', 'You');
  const chapters = chronicle(t, playerName);
  const notes = motherNotes(t, playerName);
  const pLore = petStories(t, playerName);
  const postcards = tripPostcards(t, playerName);
  const tLore = trialLore(t);
  const bossLore = guildBossLore(t);
  const maxChapter = p.act2 || p.stage > 50 ? 7 : 4;
  const current = Math.min(maxChapter, Math.floor(p.stage / 10));
  const i = page ?? current;
  const c = chapters[i];
  const step = p.stage % 10;
  const act1End = p.stage === 50 && !p.act2;
  const act2End = p.stage >= 80;
  const end = act1End || act2End;
  const choice = step === 4 && p.choices.length === current && !end;
  const epilogue = epilogueData(t, playerName, p);
  const fam = familyDialog(t, playerName, p.stage, p.choices || [], p.prestige || 0, !!p.act2, 'home');
  const done = p.quests;
  const act = (action, value = '') => run(action, String(value), game.revision);
  const button = (label, action, value = '', locked = false, selected = false) => (
    <button
      key={action + value}
      disabled={busy || !!locked}
      className={selected ? 'chosen' : ''}
      onClick={() => act(action, value)}
    >
      {label}
    </button>
  );
  const go = (n) => {
    setArea(n);
    read(null);
  };
  const areas = [
    t('Hành trình', 'Journey'),
    t('Nhiệm vụ', 'Quests'),
    t('Người giữ đèn', 'Keeper'),
    t('Đồng hành', 'Companions'),
    t('Hội quán', 'Guild'),
    t('Thử thách', 'Trials'),
  ];
  const moves = {
    attack: t('Tấn công', 'Attack'),
    shield: t('Đỡ đòn', 'Guard'),
    skill: t('Kỹ năng', 'Skill'),
  };
  const classes = [
    t('Chiến binh', 'Warrior'),
    t('Hộ vệ', 'Guardian'),
    t('Trị liệu', 'Healer'),
    t('Pháp sư', 'Mage'),
    t('Xạ thủ', 'Ranger'),
  ];
  const jobName = (key) => classes[jobs.indexOf(key)] || '';
  const petBonus = [
    t('+5 công', '+5 attack'),
    t('+4 thủ', '+4 defense'),
    t('Tăng phẩm chất mỗi 5 trận thắng', 'Better loot every 5 wins'),
    '+10% XP',
    t('+4 HP mỗi lượt', '+4 HP per turn'),
  ];
  const title = (key) => chapters[Number(key) - 1]?.[0] || key;
  const log = b?.log || (['win', 'loss'].includes(result) && p.last);
  const isAct1Epilogue = !b && tab !== 4 && act1End && page === null;
  const scene = b ? b.region : tab === 4 ? g.boss : end && page === null ? (act2End ? 7 : 5) : i;
  const message = {
    win: t('Đã hóa giải bóng tối', 'Darkness lifted'),
    loss: t('Đã hoàn năng lượng. Hãy đỡ đòn khi có cảnh báo.', 'Energy returned. Guard when warned.'),
    treasure: t('Đã tìm thấy bảo vật', 'Relic found'),
    raid: t('Đã tiếp sức cho hội', 'Guild supported'),
    choice: t('Đã ghi vào nhật ký', 'Journal updated'),
    build: t('Đã xây dựng', 'Building upgraded'),
    act2: t('Đã mở khóa Phần II · Thánh Địa Tử Đằng', 'Act II unlocked · Wisteria Moonrise'),
    prestige: t('Đã bắt đầu vòng đèn mới', 'New lantern cycle begun'),
    trip: p.trip ? t('Bạn đồng hành đã lên đường', 'Companion sent exploring') : t('Bạn đồng hành đã trở về mang quà', 'Companion returned with gifts'),
    chest: t('Đã mở rương ngày', 'Daily chest opened'),
    weekly: t('Đã mở rương tuần', 'Weekly chest opened'),
    season: t('Đã nhận danh hiệu mùa', 'Season title claimed'),
    claim: t('Đã nhận thưởng mốc hội quán', 'Guild milestone claimed'),
    upgrade: t('Đã rèn nâng cấp trang bị', 'Gear upgraded'),
    buy: t('Đã mua bảo vật mới', 'New relic purchased'),
  }[result];
  const next =
    step === 3
      ? t('Mở rương', 'Open chest')
      : step === 7
        ? (i >= 5 ? t('Tiếp sức đồng hành', 'Rally companion') : t('Giải cứu', 'Rescue'))
        : step === 9
          ? t('Đối mặt linh thú', 'Face the warden')
          : t('Tiến bước', 'Continue');
  const story = page !== null || (end && !b);
  const rewardReady =
    g.board[p.alias] && [75, 50, 25, 0].some((x) => g.hp * 100 <= g.maximum * x && !p.claimed.includes(x));
  return (
    <section className={'vt ' + (quiet ? 'vt-still' : '')} aria-busy={busy}>
      {!userId && (
        <>
          {' '}
          <header>
            <strong>✧ VITALIA</strong>
            <span>
              {name}{p.job && ' · ' + jobName(p.job)} {title(p.title)} · Lv {lv}
            </span>
            <span>
              <progress aria-label="XP" max={100} value={lv === 50 ? 100 : p.xp % 100} /> {p.xp} {t('EXP', 'XP')}
            </span>
            <span>
              ⚡ {p.energy}/5 ◉ {game.coins}
            </span>
            <button
              onClick={() => {
                writeStill(!quiet);
                mute(!quiet);
              }}
              aria-pressed={quiet}
            >
              {quiet ? t('Bật hiệu ứng', 'Motion on') : t('Tắt hiệu ứng', 'Motion off')}
            </button>
          </header>
          <nav>
            {areas.map((name, n) => (
              <button key={name} className={n === tab ? 'chosen' : ''} onClick={() => go(n)}>
                {name}
              </button>
            ))}
          </nav>
        </>
      )}
      {warning || null}
      <div role="status" className="vt-notice" key={game.revision}>
        {message}
        {delta !== 0 && (delta > 0 ? ' +' : ' ')}
        {delta !== 0 && delta + ' ◉'}
      </div>
      {userId && tab === 0 && (
        <button
          onClick={() => {
            writeStill(!quiet);
            mute(!quiet);
          }}
          aria-pressed={quiet}
        >
          {quiet ? t('Bật hiệu ứng', 'Enable motion') : t('Tắt hiệu ứng', 'Reduce motion')}
        </button>
      )}
      {tab === 0 && (
        <>
          <div className={'vt-scene ' + (b ? 'duel' : '')} data-zone={isAct1Epilogue ? 'epilogue' : scene}>
            <World index={scene} epilogue={isAct1Epilogue} />
            <div className="vt-motes" />
            <div
              className="vt-lan"
              style={{
                filter:
                  'drop-shadow(0 0 18px ' +
                  ['#ffc46155', '#56ffc7', '#73aeff', '#c091ff', '#ffbd42'][p.skin] +
                  ')',
              }}
            >
              <Hero playerName={name} items={items} />
            </div>
            {p.pet && (
              <div className={'vt-friend age' + (lv >= 30 ? 3 : lv >= 15 ? 2 : 1)}>
                <Pet name={p.pet} />
              </div>
            )}
            {b ? (
              <>
                {scene >= 5 ? <Act2BossCanvas region={scene} quiet={quiet} /> : <div className={'vt-enemy sprite-' + scene} />}
                {b.log.length > 0 && (
                  <strong className="vt-hit" key={b.turn}>
                    −{b.log.at(-1)[2]}
                  </strong>
                )}
                <div className="vt-bars">
                  <div>
                    {name} · {b.hp}/{b.stats.hp}
                    <progress value={b.hp} max={b.stats.hp} />
                  </div>
                  <div>
                    {chapters[scene][1]} · {b.enemy}/{b.maximum}
                    <progress value={b.enemy} max={b.maximum} />
                  </div>
                </div>
                <div className="vt-controls">
                  <div>
                    {
                      t(
                        [
                          'Đỡ đòn mạnh để phản sát thương',
                          'Sóng lớn mỗi hai lượt',
                          'Đòn thường yếu đi ở lượt chẵn',
                          'Đỡ đòn hồi 10% máu',
                          'Dưới nửa máu rồng, cả hai tăng sát thương',
                          'Đỡ đòn giảm thêm 1 lượt hồi kỹ năng',
                          'Kỹ năng gây thêm sát thương xuyên sương',
                          'Dưới nửa máu boss, đỡ đòn vừa hồi vừa phản công',
                        ],
                        [
                          'Guard heavy hits to reflect thorns',
                          'High tide every other turn',
                          'Basic attacks weaken on even turns',
                          'Guard restores 10% HP',
                          'Both strike harder below half dragon HP',
                          'Guard cuts skill cooldown by 1 extra turn',
                          'Skills deal bonus damage through the mist',
                          'Below half boss HP, guard heals and counters',
                        ],
                      )[scene]
                    }
                  </div>
                  <b>
                    {t('Lượt', 'Turn')} {b.turn} ·{' '}
                    {b.turn % (scene === 1 ? 2 : 3) === 0
                      ? t('Đòn mạnh sắp tới!', 'Heavy strike incoming!')
                      : t('Đòn thường', 'Normal strike')}
                  </b>
                  <div>
                    {b.mode === 'practice' ? <p>{t('Trở lại sân đấu để luyện tập hoặc rút lui.','Return to the arena to practice or retreat.')}</p> : <>
                    {button(moves.attack, 'turn', 'attack')}
                    {button(moves.shield, 'turn', 'shield')}
                    {button(
                      moves.skill +
                        (lv < 8
                          ? ' · Lv 8'
                          : !p.job
                            ? ' · ' + t('Chọn nghề', 'Choose class')
                            : b.cooldown
                              ? ' · ' + b.cooldown
                              : ''),
                      'turn',
                      'skill',
                      lv < 8 || !p.job || b.cooldown,
                    )}
                    {button(t('Tự động', 'Auto'), 'turn', 'auto')}
                    </>}
                    {button(t('Rút lui', 'Retreat'), 'retreat')}
                  </div>
                </div>
              </>
            ) : (
              <div className="vt-caption">
                <small>
                  {end && page === null
                    ? act2End ? t('HỒI KẾT PHẦN II', 'ACT II FINALE') : t('HỒI KẾT', 'EPILOGUE')
                    : t('CHƯƠNG', 'CHAPTER') +
                      ' 0' +
                      (i + 1) +
                      '  ✦  ' +
                      (page !== null ? '10' : step) +
                      '/10'}
                </small>
                <h2>{end && page === null ? epilogue.title : c[0]}</h2>
                {story ? (
                  page !== null ? (
                    <>
                      <p>
                        {c[2]} {c[3]}
                      </p>
                      <p>
                        {c[4]} {c[p.choices[i] === 'light' ? 5 : 6]}
                      </p>
                      {p.memories?.includes(i) && notes[i] && <p className="vt-note">{notes[i]}</p>}
                      <p>{c[7]}</p>
                      <button onClick={() => read(null)}>{t('Trở về', 'Back')}</button>
                    </>
                  ) : (
                    <>
                      <p>{chapters[act2End ? 7 : 4][7]}</p>
                      <p>{epilogue.body}</p>
                      <p>{epilogue.closing}</p>
                      {act1End && button(
                        t('Mở Phần II · Thánh Địa Tử Đằng (Lv 26)', 'Start Act II · Wisteria Moonrise (Lv 26)'),
                        'act2',
                        '',
                        lv < 26,
                        true,
                      )}
                      {confirmPrestige ? (
                        <div className="vt-note">
                          <p>{t('Bạn chắc chắn muốn tái sinh? Cấp, nghề và tiến trình truyện sẽ đặt lại; bộ sưu tập được giữ và +1 công.', 'Reset level, class and story for +1 attack? Collections are kept.')}</p>
                          {button(t('Xác nhận tái sinh', 'Confirm prestige'), 'prestige', '', lv < 50, true)}
                          <button onClick={() => setConfirmPrestige(false)}>{t('Hủy', 'Cancel')}</button>
                        </div>
                      ) : (
                        <button disabled={busy || lv < 50} onClick={() => setConfirmPrestige(true)}>
                          {t('Tái sinh · Lv 50', 'Prestige · Lv 50')}
                        </button>
                      )}
                      <p>
                        {t(
                          'Tái sinh đặt lại cấp, nghề và truyện, giữ bộ sưu tập và thêm 1 công.',
                          'Prestige resets level, class and story, keeps collections and adds 1 attack.',
                        )}
                      </p>
                    </>
                  )
                ) : (
                  <>
                    {fam.prestigeNote && step === 0 && i === 0 && <p className="vt-note">Auren · {fam.prestigeNote.Auren}</p>}
                    {fam.prestigeNote && i === 4 && step >= 8 && <p className="vt-note">{fam.prestigeNote.dragon}</p>}
                    <p>
                      {step === 0 && i > 0 && chapters[i - 1][7] + ' '}
                      {step === 0 &&
                        i > 0 &&
                        i <= 7 &&
                        (p.choices[i - 1] === 'light'
                          ? t(
                              [
                                '',
                                `Bọn trẻ mang theo đèn ra bến tiễn ${name}. `,
                                `Người lái đò vẽ cho ${name} đường qua cát. `,
                                `Những người đổi ca gửi ${name} một áo ấm. `,
                                `Đoàn người từ hang đá cùng ${name} xuống núi. `,
                                `Mẹ và cả làng đứng ở cổng bắc vẫy đèn tiễn ${name} ra ngoài thung lũng. `,
                                `Ánh tử đằng hòa cùng ánh trăng tím soi rõ đường ra Bến Sương Mù cho ${name}. `,
                                `Những con thuyền về bến cùng treo đèn hướng lên đỉnh Sao Ngủ dõi theo ${name}. `,
                              ],
                              [
                                '',
                                `The children bring lights to the pier to see ${name} off. `,
                                'The ferryman sketches a route across the dunes. ',
                                `The new watch brings ${name} a warm coat. `,
                                `The people from the cave join ${name} on the descent. `,
                                `Mother and the village raise lamps at the north gate to see ${name} beyond the valley. `,
                                `Violet wisteria light blends with moonbeams, guiding ${name} toward Mist Harbor. `,
                                `Moored boats raise their lanterns toward Starrest Ridge, watching over ${name}. `,
                              ],
                            )[i]
                          : t(
                              [
                                '',
                                `Sói con chạy theo ${name} đến tận mép nước. `,
                                `Tiếng chốt đập vẫn ngân trong chiếc chìa khóa ${name} nhặt được. `,
                                `Dòng nước từ ống cũ dẫn ${name} đến chân đèo. `,
                                `${name} chờ gió lặng như lúc cứu gấu, rồi bước qua khe lửa. `,
                                `Nhịp rễ Cây Mẹ vẫn ấm dưới chân khi ${name} rời khỏi thung lũng yên bình. `,
                                `Gió tử đằng ru nhẹ nhịp thở, dẫn ${name} lắng nghe hướng thủy triều tới bến sương. `,
                                `Nhịp sóng êm từ Bến Sương Mù vẫn vang lên khi ${name} chậm rãi leo lên Đỉnh Sao Ngủ. `,
                              ],
                              [
                                '',
                                `The cub follows ${name} to the water. `,
                                `The latch still rings in a key ${name} found. `,
                                `Water from the old pipe leads ${name} to the pass. `,
                                `${name} wait${playerName ? "s" : ""} for the lull as before, when rescuing the bear, then ${playerName ? "crosses" : "cross"} the fire. `,
                                `The Life Tree’s roots pulse warmly underfoot as ${name} leave${playerName ? 's' : ''} the quiet valley. `,
                                `A wisteria breeze steadies ${playerName ? name + '’s' : 'your'} breath, leading toward the tide of Mist Harbor. `,
                                `The calm harbor tide still echoes softly as ${name} climb${playerName ? 's' : ''} Starrest Ridge. `,
                              ],
                            )[i])}
                      {c[step < 2 ? 2 : step < 4 ? 3 : choice ? 4 : p.choices[i] === 'light' ? 5 : 6]}
                    </p>
                    {step === 7 && (
                      <p className="vt-note">
                        {i >= 5
                          ? t('Một người bạn đồng hành đang chờ tiếp sức phía trước (+3 gỗ · +10 ◉ khi hoàn thành).', 'A companion awaits your rally ahead (+3 wood · +10 ◉ on completion).')
                          : t('Thắng màn này để giải cứu một người bạn đồng hành mới!', 'Win this stage to rescue a new companion!')}
                      </p>
                    )}
                    {step >= 8 && (
                      <p className="vt-note">
                        {i >= 5
                          ? t('Các bạn đồng hành đã tiếp sức cho ngọn đèn của bạn. Phá lời nguyền để khép lại chương này.', 'Your companions have rallied around your lantern. Break the curse to finish this chapter.')
                          : (pLore[pets[(i + 1) % 5]]?.rescue || t(
                              'Bạn đồng hành đã an toàn. Phá lời nguyền để linh thú được tự do.',
                              'Your companion is safe. Break the curse to free the warden.',
                            ))}
                      </p>
                    )}
                    {choice ? (
                      <>
                        {button(t('Giơ đèn · +3 gỗ', 'Raise the lamp · +3 wood'), 'choice', 'light')}
                        {button(t('Lắng nghe · +20 EXP', 'Listen · +20 XP'), 'choice', 'listen')}
                      </>
                    ) : lv < i * 5 + 1 || !p.energy ? (
                      <button onClick={() => go(1)}>
                        {lv < i * 5 + 1
                          ? 'Lv ' + (i * 5 + 1)
                          : t('Hồi 3 năng lượng vào ngày mai', '3 energy tomorrow')}{' '}
                        · {areas[1]}
                      </button>
                    ) : (
                      button(next + (step === 3 ? '' : '  ⚡ 1'), 'fight', 'story', false, true)
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {log && log.length > 0 && (
            <div className="vt-row">
              {log.map(([n, move, hit, taken]) => (
                <span key={n}>
                  #{n} {moves[move]} · ⚔ {hit} · −{taken} HP
                </span>
              ))}
            </div>
          )}
          <div className="vt-map">
            {chapters.slice(0, maxChapter + 1).map(([name], n) => (
              <button
                key={name}
                disabled={!!b || n > current}
                onClick={() => read(n < current || end ? n : null)}
                className={i === n ? 'chosen' : ''}
              >
                <World index={n} />
                <span>
                  {p.stage >= (n + 1) * 10 ? '✓ ' : n > current ? '◇ ' : '✦ '}
                  {name}
                </span>
                <progress max={10} value={Math.min(10, Math.max(0, p.stage - n * 10))} />
              </button>
            ))}
            {p.stage >= 50 && !p.act2 && (
              <button disabled>
                <span>◇ {t('Phần II · Lv 26', 'Act II · Lv 26')}</span>
              </button>
            )}
          </div>
        </>
      )}
      {tab === 1 && (
        <div className="vt-grid">
          <article>
            <h3>
              {game.day} · {done.length}/6
            </h3>
            {[
              [
                'plan',
                game.rest
                  ? t('Tôi đã dành thời gian nghỉ', 'I took time to rest')
                  : t('Hoàn thành lịch hôm nay', 'Finish today’s schedule'),
                50,
                game.rest ? null : 'tasks',
              ],
              ['break', t('Nghỉ giải lao', 'Mini break'), 10, 'tasks'],
              ['focus', 'Pomodoro', 10, 'tasks'],
              ['meal', t('Bữa ăn với Hana', 'Meals with Hana'), 20, 'food'],
              ['check', t('Điểm danh', 'Check in'), 10],
              ['guild', t('Tiếp sức cho hội', 'Support the guild'), 10, 'guild'],
            ].map(([key, name, xp, link]) => (
              <div className="vt-row" key={key}>
                <span>
                  {name} · +{xp} {t('EXP', 'XP')}{' '}
                  <small className="quest-origin">
                    {link ? t('Tự cập nhật', 'Automatic') : t('Tự xác nhận', 'Self-reported')}
                  </small>
                </span>
                <button
                  disabled={busy || done.includes(key)}
                  onClick={() => (link ? (link === 'guild' ? go(4) : navigate(link)) : act('quest', key))}
                >
                  {done.includes(key) ? '✓' : link ? t('Đi tới', 'Open') : t('Xác nhận', 'Confirm')}
                </button>
              </div>
            ))}
          </article>
          <article>
            <h3>{t('Nhịp sống', 'Daily rhythm')}</h3>
            <p>
              {t(
                '3 năng lượng mỗi ngày. Hoàn thành lịch tập hoặc ngày nghỉ thêm 2, nghỉ vận động thêm 1. Tối đa 5. Hoàn thành 4 nhiệm vụ bất kỳ để ghi nhận một ngày.',
                'Start with 3 energy. Plans or scheduled rest add 2, movement breaks add 1. Cap 5. Any four quests count as a day.',
              )}
            </p>
            {button(
              t('Rương ngày · 15 xu + 3 gỗ', 'Daily chest · 15 coins + 3 wood'),
              'chest',
              '',
              done.length < 4 || p.chest,
            )}
            <h3>
              {t('Tuần này', 'This week')} · {p.days.length}/4
            </h3>
            <p>
              {t(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])
                .map((d, n) => (p.days.includes(n) ? '✓' : d))
                .join('  ')}
            </p>
            {button(t('Rương tuần', 'Weekly chest') + ' · 50 ◉', 'weekly', '', p.days.length < 4 || p.weekly)}
            <p>
              {t('Mùa', 'Season')} {p.season} · {p.seasonDays}/12
            </p>
            {button(
              t('Danh hiệu mùa', 'Season title') + ' · 100 ◉',
              'season',
              '',
              p.seasonDays < 12 || p.seasonClaim,
            )}
          </article>
        </div>
      )}
      {tab === 2 && (
        <div className="vt-grid">
          <article>
            <h3>
              {name}{p.job && ' · ' + jobName(p.job)} · ✧ {p.prestige}
            </h3>
            <div className="vt-wardrobe">
              <Hero playerName={name} items={items} portrait />
              {userId && (
                <button onClick={() => navigate('shop')}>{t('Đổi trang phục', 'Change outfit')}</button>
              )}
            </div>
            <p>
              ♥ {stats.hp} HP ⚔ {stats.attack} 🛡 {stats.defense} ✦ {stats.skill}
            </p>
            <p>
              {t(
                'Chọn nghề ở cấp 5, mở kỹ năng ở cấp 8. Chỉ đổi trang bị và nghề ngoài trận.',
                'Choose a class at 5, unlock skills at 8. Change gear and class outside battles.',
              )}
            </p>
            {jobs.map((j, n) =>
              button(
                classes[n] +
                  ' · ' +
                  t(
                    ['Cường công', 'Tạo khiên', 'Hồi máu', 'Phá giáp', 'Chí mạng lượt lẻ'],
                    ['Power strike', 'Shield', 'Heal', 'Pierce', 'Odd-turn crit'],
                  )[n],
                'job',
                j,
                lv < 5 || b,
                p.job === j,
              ),
            )}
            <h3>{t('Chuyên môn', 'Specialty')} · Lv 20</h3>
            {button('+6 ⚔', 'path', 'power', lv < 20 || b, p.path === 'power')}
            {button('+20 HP', 'path', 'ward', lv < 20 || b, p.path === 'ward')}
            <h3>{t('Thành tựu', 'Achievements')}</h3>
            {Object.entries({
              first: t('Thắng trận đầu', 'First win'),
              steady: t('Rương tuần', 'Weekly chest'),
              collector: t('Đủ năm bạn đồng hành', 'All five companions'),
              hero: t('Phá đảo Phần I', 'Act I complete'),
              dawn: t('Bình minh cả thung lũng (Phần II)', 'Valley dawn (Act II)'),
              chronicler: t('Lưu giữ 5 ký ức mẹ', 'Keeper of 5 memories'),
              legend: t('Huyền thoại', 'Legend'),
              builder: t('Xây làng', 'Builder'),
            }).map(([k, name]) => (
              <p key={k}>
                {p.trophies.includes(k) ? '✓' : '◇'} {name}
              </p>
            ))}
            {p.titles.map((k) => button(title(k), 'title', k, b, p.title === k))}
          </article>
          <article>
            <h3>{t('Bảo vật · Tiệm Milo', 'Relics · Milo’s shop')}</h3>
            <p>
              {t(
                'Mỗi bậc +2 công và kỹ năng. Từ bậc 2 tăng thủ, bậc 3 nhân đôi đòn thứ tư, bậc 4 thêm sức mạnh kỹ năng. Hào quang chỉ đổi ngoại hình.',
                'Each tier adds 2 attack and skill. Tier 2 adds defense, 3 doubles every fourth hit, 4 boosts skills. Aura is cosmetic.',
              )}
            </p>
            {t(
              ['Đồng', 'Ngọc', 'Lam', 'Tử tinh', 'Hoàng kim'],
              ['Bronze', 'Jade', 'Azure', 'Amethyst', 'Gold'],
            ).map((name, n) => (
              <div key={name} className="vt-row">
                <b>{name}</b>
                {p.loot.includes(n) ? (
                  <div>
                    {button(t('Đeo', 'Equip'), 'gear', n, b, p.gear === n)}
                    {button(t('Hào quang', 'Aura'), 'skin', n, b, p.skin === n)}
                  </div>
                ) : (
                  button(
                    (80 - 5 * g.village.market) * n + ' ◉',
                    'buy',
                    n,
                    game.coins < (80 - 5 * g.village.market) * n,
                  )
                )}
              </div>
            ))}
            {button(
              t('Rèn', 'Forge') +
                ' +' +
                p.rank +
                '/10 · Lv 15 · ' +
                (50 + p.rank * 10 - g.village.forge * 5) +
                ' ◉',
              'upgrade',
              '',
              lv < 15 || p.rank >= 10 || b || game.coins < 50 + p.rank * 10 - g.village.forge * 5,
            )}
          </article>
        </div>
      )}
      {tab === 3 && (
        <article>
          <h3>
            {lv < 3
              ? t('Trứng nở ở cấp 3', 'Egg hatches at level 3')
              : lv < 15
                ? t('Ấu thú', 'Hatchling')
                : lv < 30
                  ? t('Trưởng thành', 'Adult')
                  : t('Thần thú', 'Guardian')}
          </h3>
          <div className="vt-map">
            {pets.map((name, n) => (
              <button
                key={name}
                disabled={!p.pets.includes(name) || !!p.trip || !!b || busy}
                className={p.pet === name ? 'chosen' : ''}
                onClick={() => act('pet', name)}
              >
                <Pet name={name} />
                <b>{pLore[name]?.name || name.toUpperCase()}</b>
                <p>{petBonus[n]}</p>
                {p.pets.includes(name) && pLore[name]?.note && <small>{pLore[name].note}</small>}
              </button>
            ))}
          </div>
          {result === 'trip' && !p.trip && (
            <p className="vt-note">{postcards[(p.wins || 0) % postcards.length]}</p>
          )}
          <p>
            {t(
              'Giải cứu ở màn 8 mỗi chương Phần I (Phần II tặng +3 gỗ và +10 ◉). Đi thám hiểm sẽ tạm ngừng hiệu ứng đến khi đón về từ ngày mai.',
              'Rescue at stage 8 of each Act I chapter (Act II awards +3 wood and +10 ◉). Expeditions pause bonuses until collection from tomorrow.',
            )}
          </p>
          {button(
            p.trip ? t('Đón về', 'Collect') + ' · 20 ◉ + 4 🪵' : t('Đi thám hiểm', 'Send exploring'),
            'trip',
            '',
            b || (!p.pet && !p.trip) || p.trip === game.day,
          )}
        </article>
      )}
      {tab === 4 && (
        <div className="vt-grid">
          <article>
            <h3>
              {chapters[g.boss][1]} · {t('Tuần từ', 'Week of')} {g.week}
            </h3>
            <h4>{t('Bóng Tối Trì Trệ', 'Shadow of Stillness')}</h4>
            <p className="vt-note">{bossLore[g.boss]}</p>
            <p>{t('Cả hội cùng góp sức. Hoàn thành kế hoạch hoặc ngày nghỉ gây 32 sát thương. Tập trung và nghỉ vận động mỗi việc góp 12. Chỉ cộng một lần mỗi ngày.',
              'A completed plan or scheduled rest deals 32 damage. Focus and movement breaks contribute 12 each. Each counts once per day.')}</p>
            <progress max={100} value={g.spirit||0}/>
            <p>{t('Tinh thần đồng đội', 'Team spirit')} · {g.spirit||0}/100 · +{Math.floor((g.spirit||0)/10)} ATK · +{Math.floor((g.spirit||0)/25)} DEF</p>
            <button onClick={()=>go(5)}>{t('Tham gia sự kiện tuần','Join weekly event')}</button>
            <div className={'vt-raid sprite-' + g.boss} />
            <progress max={g.maximum || 1} value={g.maximum ? g.hp : 1} />
            <p>
              {g.maximum
                ? g.hp + ' / ' + g.maximum + ' HP'
                : t(
                    'Độ khó theo số người hoạt động khi mở trận',
                    'Scales to active members at first strike',
                  )}{' '}
              · {t('Đã thắng', 'Wins')} {g.victories}
            </p>
            <p>
              {t(
                'Mỗi người một lượt mỗi ngày. Tấn công, tạo khiên và hồi phục đều làm suy yếu lời nguyền. Nghề được tăng điểm',
                'One turn per day. Damage, shields and healing all weaken the curse. Bonus classes',
              )}{' '}
              ·{' '}
              {(!g.maximum || g.hp * 3 > g.maximum * 2 ? [0, 4] : g.hp * 3 > g.maximum ? [3] : [1, 2])
                .map((n) => classes[n])
                .join(' / ')}
            </p>
            {button(t('Tiếp sức', 'Support'), 'raid', '', done.includes('guild') || (g.maximum > 0 && !g.hp))}
            {button(t('Nhận mốc', 'Claim milestones') + ' 75/50/25/0%', 'claim', '', !rewardReady)}
            <button onClick={() => navigate('team')}>{t('Mời bạn', 'Invite friends')}</button>
            {Object.entries(g.board).map(([alias, row]) => (
              <p key={alias}>
                {alias === p.alias ? t('Bạn', 'You') : '#' + alias} ·{' '}
                {Object.entries(row)
                  .map(([k, v]) => jobName(k) + ' +' + v)
                  .join(' · ')}
              </p>
            ))}
          </article>
          <article>
            <h3>
              {t('Làng Ánh Đèn', 'Lantern Village')} · {p.wood} 🪵
            </h3>
            <p>
              {t(
                'Góp 3 gỗ mỗi ngày một lần. Thắng trận nhận 1 gỗ, hỗ trợ hội nhận 2 gỗ.',
                'Donate 3 wood once daily. Win for 1 wood, support for 2.',
              )}
            </p>
            {Object.entries({
              hall: t('Hội quán · +5 điểm', 'Hall · +5 points'),
              forge: t('Lò rèn · giảm 5 xu', 'Forge · 5 off'),
              tree: t('Cây Mẹ · +5 HP', 'Mother Tree · +5 HP'),
              market: t('Tiệm Milo · giảm 5 xu mỗi bậc', 'Milo’s shop · 5 off per tier'),
              monument: t('Tượng đài · +2 xu mỗi mốc', 'Monument · +2 per milestone'),
            }).map(([k, name]) => (
              <div className="vt-row" key={k}>
                {name}
                {button('+ ' + g.village[k] + '/5', 'build', k, p.donated || p.wood < 3 || g.village[k] >= 5)}
              </div>
            ))}
          </article>
        </div>
      )}
      {tab === 5 && (
        <article>
          <p>{t('Sức mạnh hội trong sự kiện tuần', 'Weekly event guild bonus')} · +{Math.floor((g.spirit||0)/10)} ATK · +{Math.floor((g.spirit||0)/25)} DEF</p>
          <h3>{t('Ngoại truyện · 1 năng lượng', 'Side stories · 1 energy')}</h3>
          {[
            [tLore.event.title, 'event', p.event, tLore.event.desc],
            [tLore.dungeon.title, 'dungeon', p.dungeon || lv < 10, tLore.dungeon.desc],
            [tLore.legend.title, 'legend', p.legendary || lv < 30, tLore.legend.desc],
          ].map(([label, key, locked, desc]) => (
            <div key={key} className="vt-trial-card">
              <p>{desc}</p>
              <button
                disabled={busy || !!b || !p.energy || locked}
                onClick={() => {
                  act('fight', key);
                  go(0);
                }}
              >
                {label}
              </button>
            </div>
          ))}
          <p>
            {t(
              'Thắng nhận 45 EXP và bảo vật. Thua hoặc rút lui được hoàn năng lượng.',
              'Win 45 XP and a relic. Defeat or retreat refunds energy.',
            )}
          </p>
        </article>
      )}
    </section>
  );
}
