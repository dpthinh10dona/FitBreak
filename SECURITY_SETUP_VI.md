# Triển khai bảo mật VitaLab

Frontend hiện tại là https://vitalab-vitalia.vercel.app và API là https://fitbreak.onrender.com. Xác nhận đúng project, branch main và dịch vụ trước khi thay đổi. Các thiết lập Auth áp dụng cho mọi ứng dụng dùng chung project Supabase. Dùng staging riêng để thử trước, giữ bản cấu hình cũ trong kho bí mật. Không đưa khóa hay kết quả chứa thông tin cá nhân vào Git, ảnh chụp hoặc ticket.

## 1. Supabase

1. **Database → Backups**. Kiểm tra ngày backup thành công gần nhất và số ngày giữ. Chọn gói có lịch sao lưu phù hợp hoặc lập lịch backup ngoài có mã hóa. Bật PITR nếu cần khôi phục tới thời điểm cụ thể. Sao lưu riêng file Storage vào kho mã hóa, kiểm tra quyền truy cập và vòng đời. Mỗi quý phục hồi vào môi trường cách ly, đối chiếu số bản ghi, quyền, một file mẫu và thời gian phục hồi. Không restore đè production để thử.
2. **SQL Editor → New query**. Dán toàn bộ [security_review.sql](api/checks/security_review.sql) và Run. Truy vấn này chỉ đọc. Không chạy supabase_rls_audit.sql để kiểm tra vì file đó thay đổi policy. So sánh với migration 20261204, 20261217, 20261221 và team roster. Kiểm tra cả đối tượng thiếu. Nếu lệch, chuẩn bị migration riêng trên staging trước khi áp dụng. Không chạy hàng loạt các migration cũ vì có bước xóa dữ liệu.
   - Bảng cá nhân như profiles, user_schedules, exercise_logs, health_states, vitals và user phải có RLS. Kiểm tra anon không có quyền trên dữ liệu riêng. Quyền authenticated phải có policy ràng buộc đúng chủ sở hữu, dùng id cho profiles và user_id cho các bảng tương ứng. Không để policy rộng cấp thêm quyền. Kiểm tra cả quyền cột và view trong Security Advisor nếu có.
   - Với vitalia_players và vitalia_guilds, anon và authenticated không được đọc hoặc ghi trực tiếp. Với RPC fitbreak_* dành cho backend, kỳ vọng anon=false, authenticated=false, service=true. get_my_team_roster cho authenticated và phải giới hạn theo thành viên. Không expose fitbreak_private trong Data API. Kiểm tra policies storage.objects riêng kể cả khi bucket private.
3. **Project Settings → API Keys** và **Connect**. Lấy Project URL, publishable key và secret key cho Render. Khóa anon cũ từng nằm trong lịch sử. Xác định project gốc, kiểm kê ứng dụng phụ thuộc, chuyển từng ứng dụng sang khóa mới rồi mới cân nhắc tắt legacy keys. Không tự xoay JWT secret hoặc vô hiệu hóa khóa dùng chung. Kiểm tra JWT Signing Keys và thời hạn token trong cấu hình Auth, giữ thời hạn không quá 3600 giây. Giữ refresh token rotation và kiểm tra đăng xuất trên nhiều thiết bị.
4. **Authentication → Sign In / Providers → Email**. Bật Confirm email, Secure email change và chính sách mật khẩu tối thiểu 12 ký tự gồm chữ hoa, chữ thường, số, ký tự đặc biệt. Bật leaked password protection nếu gói hỗ trợ. Rà soát quyền đăng ký, anonymous sign-ins và các provider đang bật. Cấu hình SMTP và hai mẫu OTP có {{ .Token }} theo [AUTH_SETUP.md](AUTH_SETUP.md). Thử đăng ký và đặt lại mật khẩu bằng hộp thư thử.
5. **Authentication → URL Configuration**. Site URL là https://vitalab-vitalia.vercel.app và Redirect URLs có https://vitalab-vitalia.vercel.app/ cho Google PKCE. Không dùng wildcard cho production. Giữ callback Google trỏ đến URL do Supabase cung cấp.
6. **Authentication → Multi-Factor Authentication**. Bật TOTP enrollment và verification. Trong VitaLab vào phần bảo mật tài khoản, thêm ứng dụng Authenticator, xác minh mã hiện tại và thử đăng nhập lại. Đối với quản trị, chỉ chủ dự án gán app_metadata.role=admin qua Admin API tin cậy cho đúng UID đã xác minh. Không dùng user_metadata. API quản trị luôn cần AAL2. Tài khoản dashboard của nhóm cũng cần bật MFA riêng.
7. **Storage → New bucket**. Tạo fitbreak-medical-private, để Public bucket ở OFF và đặt giới hạn 8 MB phù hợp MAX_UPLOAD_BYTES. Cho phép application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, text/markdown, text/plain. Không tạo policy đọc công khai. Nếu dùng bucket private hiện hữu, dùng đúng ID của nó. Với bucket public cũ, rà soát file và liên kết đã công bố, di chuyển có kiểm soát, kiểm tra quyền rồi mới ngừng truy cập cũ. Thay đổi code không tự thu hồi liên kết cũ. Chỉ nạp tài liệu được duyệt, không nạp hồ sơ bệnh nhân vào kho tri thức chung. Bố trí quét mã độc trước khi nạp. Object Storage không tự đồng bộ chỉ mục tìm kiếm giữa các instance.
8. **CAPTCHA**. Trong Cloudflare Turnstile tạo widget cho vitalab-vitalia.vercel.app. Đặt site key trên Vercel trước, triển khai và xác nhận widget hoạt động. Sau đó trong Supabase Authentication → Bot and Abuse Protection bật CAPTCHA, chọn Turnstile, lưu secret key. Kiểm tra đăng nhập, đăng ký, gửi lại OTP và quên mật khẩu. Nếu cần rollback, tắt bắt buộc CAPTCHA phía Supabase trước khi gỡ widget. Kiểm tra ảnh hưởng lên ứng dụng khác cùng project.

## 2. Render

Mở Dashboard → Web Service fitbreak → Environment. Đối chiếu các biến sau với dịch vụ thật. Giữ nguyên giá trị bí mật đang hoạt động nếu không có kế hoạch chuyển khóa.

| Key | Giá trị |
|---|---|
| APP_ENV | production |
| FORCE_HTTPS và COOKIE_SECURE | true cho từng biến |
| COOKIE_SAMESITE | none khi dùng hai domain hiện tại |
| FRONTEND_URL | https://vitalab-vitalia.vercel.app |
| ALLOWED_ORIGINS | Bỏ trống nếu chỉ có FRONTEND_URL. Nếu cần, liệt kê origin HTTPS chính xác cách nhau bằng dấu phẩy |
| ALLOWED_HOSTS | fitbreak.onrender.com và hostname khác đã xác minh nếu có, không kèm giao thức |
| SUPABASE_URL | Project URL dạng https://PROJECT_REF.supabase.co |
| SUPABASE_KEY | Publishable key hoặc anon đang dùng |
| SUPABASE_SERVICE_ROLE_KEY | Secret key hoặc service_role, chỉ lưu phía backend |
| SUPABASE_MEDICAL_BUCKET | fitbreak-medical-private hoặc ID private đã kiểm tra |
| REDIS_URL | Internal URL của Render Key Value cùng vùng, không phải tên instance |
| GEMINI_API_KEY hoặc GROQ_API_KEY | Ít nhất một khóa nhà cung cấp đang dùng |
| AUDIT_HMAC_KEY | Chuỗi ngẫu nhiên riêng tạo bằng trình quản lý mật khẩu, tối thiểu 32 byte ngẫu nhiên. Nếu bỏ trống mã tham chiếu thay đổi khi tiến trình khởi động lại |
| ADMIN_EMAILS | Tùy chọn giới hạn thêm admin, phân cách bằng dấu phẩy. Không cấp quyền bằng email |
| FORWARDED_ALLOW_IPS | Chỉ IP hoặc CIDR proxy tin cậy được xác nhận với hạ tầng. Không dùng dấu sao hoặc dải IP outbound thay proxy |

- Nếu chưa có Redis, chọn New → Key Value, chọn cùng region và workspace, ưu tiên noeviction, sao chép Internal URL từ Connect. Không mở truy cập ngoài khi không cần.
- Không đặt FITBREAK_LIVE_EVAL_ENABLED hay secret đánh giá trên production. REQUIRE_ADMIN_MFA không còn là công tắc tắt MFA.
- Chọn Save, rebuild, and deploy để dùng Dockerfile mới. Trong Settings → Health Check Path dùng /ready. GET /health và /ready cần HTTP 200. /api/health là kiểm tra AI dành cho admin MFA. Nếu bị lặp chuyển hướng, đối chiếu proxy tin cậy và scheme trước khi thay đổi cấu hình. Kiểm tra IP audit từ hai mạng thật để tránh giới hạn nhầm mọi người dùng theo cùng IP.
- Trong Logs tìm auth.login, auth.logout và http.* với request_id. Phân quyền đọc và đặt hạn lưu ngắn vì log có IP. Workspace → Integrations → Observability → Log Streams nếu gói hỗ trợ. Thiết lập đích nhận log đã bảo vệ, tạo cảnh báo mẫu khi có 5 lỗi 5xx hoặc 20 lỗi 401/403/429 trong 5 phút, hoặc auth.logout có outcome local_only. Điều chỉnh theo lưu lượng, thử bằng sự kiện mô phỏng và xác nhận người trực nhận được. Theo dõi /ready bằng dịch vụ uptime.

## 3. Vercel

1. Project → Settings → Build and Deployment. Root Directory là frontend, framework Vite, Node 24.x. Dùng lệnh cài đặt và build trong vercel.json. Kiểm tra nhánh Production là main.
2. Settings → Environment Variables → Production. Đặt VITE_API_URL=https://fitbreak.onrender.com và VITE_TURNSTILE_SITE_KEY là site key công khai nếu bật CAPTCHA. Không đưa service role, secret Turnstile, URL Redis hay khóa AI vào biến VITE_. Dùng backend và dữ liệu riêng cho Preview.
3. Deployments → chọn commit mới → Redeploy nếu vừa đổi biến. Mở domain chính, kiểm tra DevTools → Console và Network. Xác minh đăng nhập, làm mới phiên, Google, ảnh cửa hàng, CAPTCHA và đăng xuất. Nếu có ảnh từ CDN khác, chỉ thêm hostname đã xác minh vào img-src của frontend/vercel.json. Khi đổi API phải cập nhật cả connect-src và VITE_API_URL. Cloudflare cập nhật script Turnstile tại cùng URL, không đóng băng mã băm SRI. CSP giới hạn script và iframe tới Cloudflare. Đây là ngoại lệ cần ghi nhận nếu checklist bắt buộc SRI.
4. Muốn SameSite=Lax, trước hết cấu hình app và api dưới cùng miền gốc HTTPS, cập nhật DNS, TLS, CSP, VITE_API_URL, FRONTEND_URL, ALLOWED_HOSTS, CORS, OAuth và Turnstile. Chỉ đổi cookie sau khi xác nhận hai domain cùng site. Test lại trên trình duyệt hạn chế cookie bên thứ ba.

## 4. Nghiệm thu

- GitHub → Actions → Security. Xác nhận hai job xanh. Đặt làm required checks cho pull request nếu quy trình nhóm dùng PR. Push trực tiếp có thể khởi động deploy trước khi Actions xong.
- Dùng hai tài khoản staging ở hai nhóm khác nhau. Đối chiếu giao diện hồ sơ, lịch, đội, xuất dữ liệu và hoạt động sau đăng xuất. Chỉ dùng tài khoản thử cho xóa tài khoản. Xác nhận admin thiếu MFA không thể nạp file. Kiểm tra thử bằng tài liệu sạch, xác minh object nằm trong bucket private.
- Đối chiếu commit ở Vercel và Render, lưu bằng chứng đã che thông tin nhạy cảm về RLS, backup, diễn tập phục hồi, cảnh báo và kiểm thử. Nếu lỗi, quay về bản phát hành đã xác nhận cùng bộ biến tương ứng. Không tự chạy SQL đảo ngược.

Tài liệu chính thức gồm [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Backups](https://supabase.com/docs/guides/platform/backups), [MFA](https://supabase.com/docs/guides/auth/auth-mfa), [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha), [Storage](https://supabase.com/docs/guides/storage/buckets/fundamentals), [Render Environment](https://render.com/docs/configure-environment-variables), [Key Value](https://render.com/docs/key-value), [Log Streams](https://render.com/docs/log-streams), [Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables) và [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/).
