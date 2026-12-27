import { useEffect, useState } from 'react';
import { account, clearSession } from '../apiFetch';
import { useLanguage } from '../useLanguage';
import { PixelIcon } from '../world/PixelIcons';
import Turnstile from './Turnstile';
import LanguageSelect from './LanguageSelect';
import '../style/auth.css';

let restore;
const captchaEnabled = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

function startup() {
  const query = new URLSearchParams(location.search);
  if (query.has('change-password')) {
    history.replaceState(null, '', location.pathname);
    return Promise.resolve({ changePassword: true });
  }
  const code = query.get('code');
  if (code || query.has('error') || /access_token=|error_description=/.test(location.hash)) {
    history.replaceState(null, '', location.pathname);
    if (!code) return Promise.reject(new Error('callback_expired'));
    return account('/auth/exchange', { code }).then(() => account('/session/me'));
  }
  if (localStorage.getItem('user')) return account('/session/me');
  clearSession();
  return Promise.resolve(null);
}

function startupOnce() {
  restore ??= startup().finally(() => { restore = null; });
  return restore;
}

function LanternCrest() {
  return (
    <svg
      className="gate-crest"
      width="168"
      height="44"
      viewBox="0 0 84 22"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Left & right antique brass filigree wings */}
      <rect x="6" y="10" width="24" height="2" fill="#120b07" />
      <rect x="7" y="10" width="22" height="1" fill="#c99750" />
      <rect x="10" y="8" width="14" height="1" fill="#ffe08a" />
      <rect x="14" y="13" width="12" height="1" fill="#8f521c" />
      <rect x="4" y="10" width="2" height="2" fill="#ffe08a" />
      <rect x="2" y="10" width="1" height="2" fill="#120b07" />
      <rect x="18" y="6" width="2" height="2" fill="#ffe08a" />
      <rect x="17" y="7" width="4" height="1" fill="#f0b650" />

      <rect x="54" y="10" width="24" height="2" fill="#120b07" />
      <rect x="55" y="10" width="22" height="1" fill="#c99750" />
      <rect x="60" y="8" width="14" height="1" fill="#ffe08a" />
      <rect x="58" y="13" width="12" height="1" fill="#8f521c" />
      <rect x="78" y="10" width="2" height="2" fill="#ffe08a" />
      <rect x="81" y="10" width="1" height="2" fill="#120b07" />
      <rect x="64" y="6" width="2" height="2" fill="#ffe08a" />
      <rect x="63" y="7" width="4" height="1" fill="#f0b650" />

      {/* Hanging lantern ring & cap */}
      <rect x="39" y="1" width="6" height="2" fill="#120b07" />
      <rect x="40" y="1" width="4" height="1" fill="#ffe08a" />
      <rect x="41" y="2" width="2" height="2" fill="#c99750" />
      <rect x="36" y="4" width="12" height="2" fill="#120b07" />
      <rect x="37" y="4" width="10" height="1" fill="#ffe08a" />
      <rect x="35" y="5" width="14" height="2" fill="#120b07" />
      <rect x="36" y="5" width="12" height="1" fill="#c99750" />

      {/* Lantern body & warm glowing flame */}
      <rect x="34" y="7" width="16" height="9" fill="#120b07" />
      <rect x="35" y="7" width="14" height="9" fill="#8f521c" />
      <rect x="36" y="7" width="12" height="9" fill="#d97228" />
      <rect x="37" y="8" width="10" height="7" fill="#ffbe4f" />
      <rect x="38" y="8" width="8" height="7" fill="#ffe08a" />
      <rect x="40" y="9" width="4" height="5" fill="#fff8d6" />
      <rect x="41" y="10" width="2" height="3" fill="#ffffff" />
      {/* Vertical cage bars */}
      <rect x="39" y="7" width="1" height="9" fill="#5e3214" />
      <rect x="44" y="7" width="1" height="9" fill="#5e3214" />

      {/* Lantern base & tassel */}
      <rect x="35" y="16" width="14" height="2" fill="#120b07" />
      <rect x="36" y="16" width="12" height="1" fill="#c99750" />
      <rect x="38" y="18" width="8" height="2" fill="#120b07" />
      <rect x="39" y="18" width="6" height="1" fill="#8f521c" />
      <rect x="41" y="20" width="2" height="1" fill="#f0b650" />

      {/* Side sparkle pixels */}
      <rect x="31" y="4" width="1" height="1" fill="#fff6d1" />
      <rect x="30" y="5" width="3" height="1" fill="#ffe08a" />
      <rect x="31" y="6" width="1" height="1" fill="#fff6d1" />

      <rect x="52" y="14" width="1" height="1" fill="#fff6d1" />
      <rect x="51" y="15" width="3" height="1" fill="#ffe08a" />
      <rect x="52" y="16" width="1" height="1" fill="#fff6d1" />
    </svg>
  );
}

export default function AuthGate({ onReady, notice }) {
  const { t } = useLanguage();
  const [page, change] = useState('loading');
  const [email, setEmail] = useState('');
  const [handle, setHandle] = useState('');
  const [factors, setFactors] = useState([]);
  const [message, show] = useState('');
  const [busy, wait] = useState(false);
  const [visible, reveal] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [widget, resetWidget] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const login = page === 'login', signup = page === 'signup', reset = page === 'reset';
  const confirm = page === 'confirm', claim = page === 'claim', mfa = page === 'mfa';
  const titles = {
    login: t('Tiếp tục hành trình','Continue your journey'),
    signup: t('Tạo tài khoản','Create an account'),
    confirm: t('Xác minh email','Verify your email'),
    claim: t('Chọn tên đăng nhập','Choose a username'),
    mfa: t('Xác thực hai bước','Two-step verification'),
    forgot: t('Quên mật khẩu','Forgot password'),
    reset: t('Đặt lại mật khẩu','Reset password'),
    loading: t('Đang mở cổng làng…','Opening the village gate…'),
  };
  const messages = {
    captcha: t('Vui lòng hoàn thành kiểm tra bảo mật.', 'Complete the security check first.'),
    invalid_credentials: t('Sai thông tin đăng nhập hoặc email chưa xác minh.', 'Incorrect credentials or unverified email.'),
    username_taken: t('Tên này đã có người dùng. Hãy chọn tên khác.', 'Username taken. Choose another.'),
    sent: t('Nếu email hợp lệ, mã sẽ đến hộp thư của bạn. Kiểm tra cả thư rác.', 'If eligible, a code will arrive by email. Check your spam folder.'),
    changed: t('Đã đổi mật khẩu. Hãy đăng nhập lại.', 'Password updated. Sign in again.'),
    mismatch: t('Mật khẩu nhập lại chưa khớp.', 'Passwords do not match.'),
    password_policy: t('Hãy chọn mật khẩu mới, đủ mạnh và khác mật khẩu cũ.', 'Choose a stronger password different from your old one.'),
    rate_limit: t('Quá nhiều lần thử. Vui lòng đợi vài phút.', 'Too many attempts. Wait a few minutes.'),
    invalid_request: t('Kiểm tra lại thông tin hoặc yêu cầu mã mới.', 'Check your details or request a fresh code.'),
    callback_expired: t('Google chưa hoàn tất đăng nhập. Hãy thử lại.', 'Google sign-in did not finish. Try again.'),
    totp_required: t('Yêu cầu mã email mới rồi nhập thêm mã xác thực hai bước.', 'Request a new email code and include your authenticator code.'),
    confirmation_disabled: t('Cần bật xác nhận email trên máy chủ.', 'Email confirmation must be enabled on the server.'),
    csrf: t('Kiểm tra cài đặt cookie rồi thử lại.', 'Check your cookie settings and try again.'),
    profile: t('Không tải được hồ sơ. Hãy thử lại.', 'Unable to load profile. Try again.'),
    expired: t('Phiên đã hết hạn. Hãy đăng nhập lại.', 'Session expired. Please sign in again.'),
  };
  function go(next, status = '') {
    setCaptcha(''); change(next); show(status); reveal(false);
  }
  async function proceed(data) {
    if (!data) return go('login');
    if (data.changePassword) return go('forgot');
    if (data.mfa_required) {
      setFactors(data.factors);
      return go('mfa');
    }
    if (!data.user.username) {
      setHandle(h => h || data.preferred || '');
      return go('claim');
    }
    await onReady(data.user);
  }
  useEffect(() => {
    let active = true;
    startupOnce().then(data => active && proceed(data)).catch(error => {
      if (active) { clearSession(); go('login', error.message); }
    });
    return () => { active = false; };
    // Share the single-use OAuth exchange during StrictMode remounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!cooldown) return;
    const id = setTimeout(() => setCooldown(n => n - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function act(action) {
    wait(true); show('');
    try { await action(); }
    catch (error) { show(error.message); }
    finally { wait(false); setCaptcha(''); resetWidget(v => v + 1); }
  }
  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    act(async () => {
      const { password, repeat, code, totp, identifier } = fields;
      if ((signup || reset) && password !== repeat) throw new Error('mismatch');
      if ((signup || reset) && (!/[A-Z]/.test(password) || !/[a-z]/.test(password) ||
          !/[0-9]/.test(password) || !/[^a-zA-Z0-9\s]/.test(password))) throw new Error('password_policy');
      if (captchaEnabled && !captcha && (signup || login || page === 'forgot')) throw new Error('captcha');
      if (signup || page === 'forgot') {
        await account(signup ? '/register' : '/auth/forgot', signup ? { username: handle, email, password, captcha } : { email, captcha });
        setCooldown(60);
        return go(signup ? 'confirm' : 'reset', 'sent');
      }
      if (reset) {
        await account('/auth/reset', { email, code, password, totp: totp || null });
        clearSession();
        return go('login', 'changed');
      }
      if (login) { setHandle(''); await account('/login', { identifier, password, captcha }); }
      if (confirm) await account('/auth/confirm', { email, code });
      if (mfa) await account('/session/mfa/verify', { factor_id: fields.factor || factors[0], code });
      if (claim) await account('/session/username', { username: handle });
      await proceed(await account('/session/me'));
    });
  }
  const back = () => act(async () => {
    if (claim || mfa) await account('/session/logout', {});
    clearSession(); setHandle(''); go('login');
  });
  const isPositiveNotice = message === 'sent' || message === 'changed';
  return (
    <main className="gate">
      <div className="gate-backdrop" aria-hidden="true">
        <img className="gate-bg-img" src="/vitalia/village.webp" alt="" />
        <div className="gate-twilight" />
        <div className="gate-stars" />
        <div className="gate-motes">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <LanguageSelect variant="floating" />

      <section className="gate-card">
        <div className="gate-banner">
          <LanternCrest />
          <div className="gate-brand">VITALIA</div>
          <div className="gate-subtitle">{t('Làng Ánh Đèn', 'Lantern Village')}</div>
        </div>

        <h1>{titles[page]}</h1>

        {page === 'loading' && (
          <div className="gate-loading" aria-live="polite">
            <PixelIcon name="lantern" size={28} />
            <span className="gate-loading-bar" aria-hidden="true" />
          </div>
        )}

        {page !== 'loading' && (
          <form key={page} onSubmit={submit}>
            <fieldset disabled={busy}>
              {(login || signup) && (
                <>
                  <button
                    type="button"
                    className="gate-google"
                    onClick={() => act(async () => {
                      const { url } = await account('/auth/google', {});
                      location.assign(url);
                    })}
                  >
                    <PixelIcon name="google" size={18} />
                    <span>{t('Tiếp tục với Google', 'Continue with Google')}</span>
                  </button>
                  <div className="gate-divider">{t('hoặc', 'or')}</div>
                </>
              )}

              {login && (
                <label>
                  {t('Tên đăng nhập hoặc email', 'Username or email')}
                  <input name="identifier" required minLength={3} maxLength={254} autoComplete="username" />
                </label>
              )}

              {(signup || claim) && (
                <label>
                  {t('Tên đăng nhập', 'Username')}
                  <input
                    required
                    pattern="[a-zA-Z0-9_]{3,24}"
                    maxLength={24}
                    autoComplete="username"
                    value={handle}
                    onChange={e => setHandle(e.target.value)}
                  />
                  <small>{t('3–24 ký tự gồm chữ không dấu, số hoặc _. Tên được chốt sau xác minh.', '3–24 letters (A–Z), digits or _. Reserved after verification.')}</small>
                </label>
              )}

              {(signup || confirm || reset || page === 'forgot') && (
                <label>
                  Email
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value.trim())}
                  />
                </label>
              )}

              {mfa && factors.length > 1 && (
                <label>
                  {t('Thiết bị', 'Authenticator')}
                  <select name="factor">
                    {factors.map((id, i) => <option key={id} value={id}>#{i + 1}</option>)}
                  </select>
                </label>
              )}

              {(mfa || confirm || reset) && (
                <label>
                  {mfa ? t('Mã từ ứng dụng xác thực', 'Authenticator code') : t('Mã trong email', 'Email code')}
                  <input
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern={mfa ? '[0-9]{6}' : '[0-9]{6,10}'}
                    required
                  />
                </label>
              )}

              {reset && (
                <label>
                  {t('Mã ứng dụng nếu đã bật 2FA', 'Authenticator code if 2FA is on')}
                  <input name="totp" inputMode="numeric" pattern="[0-9]{6}" />
                </label>
              )}

              {(login || signup || reset) && (
                <>
                  <label>
                    {reset ? t('Mật khẩu mới', 'New password') : t('Mật khẩu', 'Password')}
                    <span className="gate-pass">
                      <input
                        name="password"
                        type={visible ? 'text' : 'password'}
                        required
                        minLength={login ? 1 : 12}
                        maxLength={256}
                        autoComplete={login ? 'current-password' : 'new-password'}
                      />
                      <button
                        type="button"
                        aria-label={t('Hiện hoặc ẩn mật khẩu', 'Toggle password visibility')}
                        aria-pressed={visible}
                        onClick={() => reveal(!visible)}
                      >
                        <PixelIcon name={visible ? 'eyeOff' : 'eye'} size={18} />
                      </button>
                    </span>
                  </label>
                  {!login && (
                    <>
                      <small>{t('Tối thiểu 12 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.', '12+ characters including uppercase, lowercase, a number and a symbol.')}</small>
                      <label>
                        {t('Nhập lại mật khẩu', 'Confirm password')}
                        <input name="repeat" type="password" autoComplete="new-password" required />
                      </label>
                    </>
                  )}
                </>
              )}

              {login && (
                <div className="gate-links">
                  <button type="button" onClick={() => go('confirm')}>
                    <PixelIcon name="check" size={14} />
                    <span>{t('Xác minh email', 'Verify email')}</span>
                  </button>
                  <button type="button" onClick={() => go('forgot')}>
                    <PixelIcon name="help" size={14} />
                    <span>{t('Quên mật khẩu?', 'Forgot password?')}</span>
                  </button>
                </div>
              )}

              {captchaEnabled && !mfa && !claim && <Turnstile key={widget} onToken={setCaptcha} />}

              {(message || notice) && (
                <p role="status" className={isPositiveNotice ? 'is-ok' : 'is-warn'}>
                  <PixelIcon name={isPositiveNotice ? 'sparkles' : 'lantern'} size={16} />
                  <span>
                    {message
                      ? messages[message] || t('Không thể kết nối. Vui lòng thử lại.', 'Unable to connect. Please try again.')
                      : notice}
                  </span>
                </p>
              )}

              <button className="gate-primary" type="submit">
                <PixelIcon name={login ? 'key' : 'shield'} size={18} />
                <span>
                  {busy
                    ? '…'
                    : (confirm || mfa)
                      ? t('Xác nhận', 'Verify')
                      : page === 'forgot'
                        ? t('Gửi mã', 'Send code')
                        : titles[page]}
                </span>
              </button>

              {(confirm || reset) && (
                <button
                  type="button"
                  className="gate-secondary"
                  disabled={!email || cooldown > 0}
                  onClick={() => act(async () => {
                    if (captchaEnabled && !captcha) throw new Error('captcha');
                    await account(reset ? '/auth/forgot' : '/auth/resend', { email, captcha });
                    setCooldown(60);
                    show('sent');
                  })}
                >
                  <PixelIcon name="refresh" size={15} />
                  <span>{t('Gửi lại mã', 'Resend code')} {cooldown > 0 && `${cooldown}s`}</span>
                </button>
              )}

              {login ? (
                <button type="button" className="gate-ghost" onClick={() => go('signup')}>
                  <PixelIcon name="sparkles" size={15} />
                  <span>{t('Người chơi mới? Tạo tài khoản', 'New player? Create account')}</span>
                </button>
              ) : (
                <button type="button" className="gate-ghost" onClick={back}>
                  <PixelIcon name="arrowLeft" size={15} />
                  <span>{t('Quay lại đăng nhập', 'Back to sign in')}</span>
                </button>
              )}
            </fieldset>
          </form>
        )}
      </section>
    </main>
  );
}
