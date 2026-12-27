import { useState } from 'react';
import { account, clearSession } from '../apiFetch';
import { useLanguage } from '../useLanguage';
import { PixelIcon } from '../world/PixelIcons';

export default function AccountSecurity({ onLogout }) {
  const { t } = useLanguage();
  const [info, update] = useState(null);
  const [enrol, setup] = useState(null);
  const [busy, wait] = useState(false);
  const [message, show] = useState('');
  async function run(action) {
    wait(true); show('');
    try {
      await action();
    } catch (e) {
      show(e.message === 'recent_login_required'
        ? t('Hãy đăng xuất và đăng nhập lại trong 5 phút trước khi thực hiện.', 'Sign out and sign in again within five minutes of this action.')
        : t('Không thể thực hiện. Kiểm tra mã và kết nối rồi thử lại.', 'Check your code and connection and try again.'));
    } finally { wait(false); }
  }
  async function load() { update(await account('/session/devices')); }
  return <section className="account-guard">
    <h3>{t('Bảo mật tài khoản','Account security')}</h3>
    <button disabled={busy} onClick={()=>run(load)}>{t('Xem phiên đăng nhập & xác thực hai bước','Sessions & two-step verification')}</button>
    {info && <>
      {info.devices.map((device,i)=><small key={i}>
        {device.current ? t('Phiên này','Current session') : t('Phiên khác','Other session')} · {new Date(device.last_seen).toLocaleString()}
      </small>)}
      {info.devices.length>1 && <button disabled={busy} onClick={()=>run(async()=>{
        await account('/session/others',{}); await load();
      })}>{t('Đăng xuất mọi phiên khác','Sign out other sessions')}</button>}
      {info.mfa ? <p><PixelIcon name="check" size={15} /> {t('Đã bật xác thực hai bước','Two-step verification enabled')}</p>
        : !enrol && <button disabled={busy} onClick={()=>run(async()=>setup(await account('/session/mfa/enroll',{})))}>
          {t('Bật xác thực hai bước','Enable two-step verification')}</button>}
      {enrol && <form onSubmit={e=>{
        e.preventDefault();
        const code = new FormData(e.currentTarget).get('code');
        run(async()=>{
          await account('/session/mfa/verify',{factor_id:enrol.factor_id,code});
          setup(null); await load();
        });
      }}>
        <small>{t('Thêm khóa bí mật sau vào ứng dụng Authenticator theo thời gian. Không chia sẻ khóa này. Hãy sao lưu quyền truy cập trước khi bật.', 'Add this private time-based setup key to your authenticator. Never share it. Back up access before enabling.')}</small>
        <code>{enrol.secret}</code>
        <label>{t('Mã 6 số đang hiện trong ứng dụng','Current 6-digit app code')}
          <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" /></label>
        <button disabled={busy}>{t('Xác nhận','Verify')}</button>
        <button type="button" disabled={busy} onClick={()=>setup(null)}>{t('Hủy','Cancel')}</button>
      </form>}
    </>}
    <button disabled={busy} onClick={()=>run(async()=>{
      await account('/session/logout',{});
      clearSession(); onLogout();
      location.replace('/?change-password=1');
    })}>{t('Đăng xuất và đổi mật khẩu qua email','Sign out and change password by email')}</button>
    {message && <p role="alert">{message}</p>}
  </section>;
}
