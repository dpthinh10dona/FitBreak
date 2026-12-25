# VitaLab • Triển khai đăng nhập an toàn

## 1. Chuẩn bị

Dùng một project Supabase thử nghiệm trước. Xác nhận project ref trong Dashboard khớp SUPABASE_URL của backend. Lưu bản sao lưu, kiểm tra khả năng khôi phục và xem xét các ứng dụng dùng chung Auth trước khi bật đăng ký công khai. Các thiết lập provider, email, CAPTCHA và OTP có phạm vi toàn project.

Bản mới dùng cookie HttpOnly thay cho Bearer trong bộ nhớ trình duyệt. Cần triển khai đồng bộ. Nếu có auto-deploy, ưu tiên chạy SQL trước, sau đó triển khai lại Render và Vercel. Không đưa secret vào GitHub, Vercel VITE_* hoặc ảnh chụp màn hình.

## 2. Supabase SQL Editor

1. Dashboard → đúng project → SQL Editor → New query.
2. Mở [migration](api/migrations/20261221_auth.sql), sao chép toàn bộ tệp, chạy một lần bằng vai trò chủ database. Chờ Success. Migration tạo bảng private và bốn RPC. Không cập nhật UUID, nickname, nhân vật hay mật khẩu cũ.
3. Mở truy vấn mới và chạy đoạn chỉ đọc dưới đây. Kết quả phải có 4 dòng, mỗi dòng false, false, true cho 3 cột quyền.

```sql
select proname,
  has_function_privilege('anon',oid,'execute') as anon_ok,
  has_function_privilege('authenticated',oid,'execute') as user_ok,
  has_function_privilege('service_role',oid,'execute') as backend_ok
from pg_proc
where pronamespace='public'::regnamespace
and proname in ('fitbreak_login_email','fitbreak_claim_handle','fitbreak_session','fitbreak_devices');
```

Giữ fitbreak_private ngoài Exposed schemas. Nếu lỗi do auth.sessions hay auth.mfa_factors, dừng deploy và kiểm tra phiên bản schema của project. Không cấp quyền đọc auth.users cho trình duyệt. Đối chiếu riêng [RLS chỉ đọc](api/checks/security_review.sql) cho bảng sức khỏe và game.

## 3. Email và khôi phục mật khẩu

- Authentication → Sign In / Providers → bật Email, Confirm email và Secure email change. Bật Allow new users to sign up nếu chấp nhận đăng ký mới. Tắt anonymous sign-ins nếu không có ứng dụng khác cần. Đặt mật khẩu tối thiểu 12 ký tự gồm chữ hoa, chữ thường, số, ký tự đặc biệt. Bật leaked password protection nếu gói hỗ trợ. Chọn thời hạn JWT tối đa 3600 giây. Chọn OTP 6 số, hạn 600 giây và khoảng gửi lại 60 giây.
- Authentication → URL Configuration → Site URL là origin Vercel thật. Redirect URLs thêm đúng https://TEN-APP.vercel.app/ và http://localhost:5173/ nếu có môi trường phát triển. Không dùng wildcard production. Code mới quay về trang gốc, không cần /auth/callback trên Vercel.
- Authentication → Emails → SMTP Settings → Enable Custom SMTP. Ví dụ Resend → Domains → Add Domain → cập nhật DNS theo dashboard → Verified → API Keys → tạo key giới hạn gửi email. Dùng địa chỉ gửi trên domain đã xác minh, Sender name VitaLab, Host smtp.resend.com, Port 465, Username resend, Password là API key. Kiểm tra Rate Limits sau khi bật. SMTP mặc định chỉ gửi được tới nhóm dự án.
- Authentication → Emails → Templates. Đổi cả hai mẫu sau và lưu từng mẫu. Ứng dụng yêu cầu mã nhập tay, không dùng link ConfirmationURL.

**Confirm signup**

```html
<h2>Chào mừng đến Vitalia</h2>
<p>Mã xác minh email của bạn là <strong>{{ .Token }}</strong></p>
<p>Không chia sẻ mã. Hãy bỏ qua nếu bạn không đăng ký.</p>
```

**Reset password**

```html
<h2>Đặt lại mật khẩu VitaLab</h2>
<p>Mã đặt lại mật khẩu của bạn là <strong>{{ .Token }}</strong></p>
<p>Chỉ nhập mã trên VitaLab. Nếu bạn không yêu cầu, hãy bỏ qua thư này.</p>
```

Xác minh email mới không chứng minh quyền sở hữu của tài khoản từng được tự động xác nhận trước đây. Rà soát nhóm tài khoản cũ trước khi mở Google trên cùng dự án. Không tự gộp tài khoản theo nickname.

## 4. Google Cloud và Supabase

1. Supabase → Authentication → Sign In / Providers → Google. Sao chép Callback URL, thông thường là https://PROJECT_REF.supabase.co/auth/v1/callback.
2. Google Cloud Console → tạo hoặc chọn project → Google Auth Platform → Branding. Điền tên VitaLab, email hỗ trợ, email liên hệ, trang chủ, chính sách riêng tư và điều khoản thật khi xuất bản.
3. Audience → External cho người dùng ngoài tổ chức. Nếu Testing, thêm từng Gmail thử nghiệm trong Test users. Data Access → chỉ cần openid, email, profile.
4. Clients → Create Client → Web application. Authorized JavaScript origins là origin Vercel thực và http://localhost:5173 nếu cần, không thêm path. Authorized redirect URIs là Callback URL của Supabase đã sao chép ở bước 1. Giữ đúng chữ hoa, dấu slash và domain.
5. Copy Client ID và Client Secret sang Google provider của Supabase, bật provider, giữ Skip nonce checks ở OFF, Save. Không đưa secret vào frontend.
6. Thử đăng nhập trên cùng trình duyệt. Google trả về Supabase, Supabase trả mã PKCE về trang gốc, FastAPI đổi mã thành cookie. Khi sẵn sàng, vào Audience để xuất bản và hoàn tất xác minh Google nếu được yêu cầu.

## 5. MFA và CAPTCHA

- Supabase Authentication → Multi-Factor Authentication → bật enrollment và verification cho TOTP. Trong game mở Menu → Cài đặt → Bảo mật tài khoản → Xem phiên đăng nhập → Bật xác thực hai bước. Trong Authenticator, chọn nhập khóa thiết lập và loại theo thời gian. Nhập mã 6 số đang thay đổi trên điện thoại. Không gửi khóa thiết lập cho ai. Sao lưu quyền truy cập Authenticator trước khi bật. Nếu mất thiết bị cần quy trình xác minh danh tính của quản trị viên. Không có mã khôi phục do game tự cấp.
- Admin vẫn cần app_metadata.role=admin được cấp ở server và AAL2. Giữ REQUIRE_ADMIN_MFA=true. Phiên quá 5 phút phải đăng nhập lại để xóa tài khoản, bật MFA hoặc đăng xuất các phiên khác.
- Tùy chọn CAPTCHA. Cloudflare → Turnstile → Add widget → Managed → cho phép hostname frontend. Đặt site key công khai ở Vercel VITE_TURNSTILE_SITE_KEY, redeploy frontend trước. Supabase Authentication → Bot and Abuse Protection → bật Turnstile, dán secret key tại Supabase. Chỉ bật sau khi mọi ứng dụng dùng project đã hỗ trợ CAPTCHA.

## 6. Render và Vercel

Render → Web Service → Environment. Dùng giá trị thật, thay toàn bộ phần tên miền mẫu.

```text
APP_ENV=production
FRONTEND_URL=https://TEN-APP.vercel.app
ALLOWED_ORIGINS=https://TEN-APP.vercel.app
ALLOWED_HOSTS=TEN-API.onrender.com
FORCE_HTTPS=true
COOKIE_SECURE=true
COOKIE_SAMESITE=none
REQUIRE_ADMIN_MFA=true
```

Giữ SUPABASE_URL, SUPABASE_KEY (anon hoặc publishable), SUPABASE_SERVICE_ROLE_KEY (secret chỉ ở backend), REDIS_URL và cấu hình AI hiện có. Save và deploy commit mới. Mở /ready trên API, mong đợi {"status":"ready"}. Trạng thái này kiểm tra RPC game, RPC phiên và Redis, không kiểm tra Google hay SMTP.

Vercel → Project → Settings → Environment Variables → VITE_API_URL=https://TEN-API.onrender.com → redeploy cùng commit. Nếu trình duyệt chặn cookie khác site, dùng app và api thuộc cùng domain gốc HTTPS rồi đổi COOKIE_SAMESITE=lax và cập nhật whitelist. Local dùng localhost ở cả hai phía, COOKIE_SECURE=false, COOKIE_SAMESITE=lax, APP_ENV=development, FRONTEND_URL=http://localhost:5173.

## 7. Nghiệm thu và theo dõi

- Gmail mới → đăng ký → nhận mã → xác minh → chốt username → tạo hồ sơ. Kiểm tra gửi lại, mã hết hạn và mật khẩu không đạt.
- Tài khoản cũ → đăng nhập email → chọn username → xác nhận nhân vật, trang bị, lịch tập và tiến trình vẫn giữ nguyên. Đăng xuất, thử lại bằng username viết hoa.
- Google → kiểm tra đăng nhập lần đầu và lần sau. Khi liên kết cùng email đã xác minh, kiểm tra UUID tại Supabase trước khi xác nhận không trùng tài khoản.
- Thử OTP khôi phục, MFA, reload và đăng xuất phiên khác bằng hai trình duyệt. Kiểm tra phiên cũ không đọc được hồ sơ sau khi thu hồi. Chỉ thử xóa tài khoản trên dữ liệu thử.
- Kiểm tra cả desktop và mobile. Không lưu token vào localStorage hoặc sessionStorage. Không ghi URL chứa mã OAuth, Cookie, Set-Cookie, OTP hay nội dung form vào logs.
- Bật cảnh báo 401/403/429/5xx và lỗi /ready tại dịch vụ giám sát. Giới hạn người đọc audit log và thời gian lưu. Kiểm tra backup trong Supabase Database → Backups, diễn tập khôi phục trên project tách biệt.
- Nếu đăng nhập lỗi sau deploy, kiểm tra migration, URL, cookie và mail trước. Khi cần rollback, khôi phục đồng thời deployment backend và frontend cũ, rà lại email templates và CAPTCHA tương ứng. Không xóa bảng username để rollback.

Tài liệu [Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google), [mẫu OTP](https://supabase.com/docs/guides/auth/auth-email-templates), [SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Resend](https://resend.com/docs/send-with-supabase-smtp), [MFA](https://supabase.com/docs/guides/auth/auth-mfa/totp), [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha).
