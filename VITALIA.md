# Vitalia — Người giữ đèn

## Chơi thử trên máy

Từ thư mục gốc đã có môi trường Python của API và node_modules của frontend, chạy `python scripts/vitalia_preview.py` rồi mở [bản chơi thử](http://127.0.0.1:8765/). Dừng bằng Ctrl+C. Server chỉ lắng nghe trên máy này. Mọi tab chơi thử dùng chung một nhân vật tạm. Tắt server sẽ mất tiến trình thử.

Bản thử dùng cùng giao diện và luật chơi với ứng dụng. Qua ngày cộng thêm 100 EXP và mô phỏng Pomodoro tự đánh dấu cả phiên tập trung và nghỉ ngắn. Hai thao tác mô phỏng chỉ có trong bản thử. Không cần tài khoản, Supabase hoặc AI. Việc mời thành viên và mua đồ cho Boss vận động cần ứng dụng đầy đủ.

## Trong VitaLab

- Áp dụng các migration hiện có đến `20261204_production_transactions.sql` trước khi chạy `api/migrations/20261217_vitalia.sql` trên dự án Supabase đích. Triển khai API trước frontend. Giữ service role ở máy chủ.
- Vào **Phiêu Lưu** với một hồ sơ đã khởi tạo. Ẩn hoặc bật phần game tại **Quyền Riêng Tư**. Tùy chọn này chỉ thay đổi hiển thị trên thiết bị. Luồng ghi bài tập, xu và Boss vận động cũ vẫn hoạt động.
- Hoàn thành lịch cá nhân hoặc xác nhận nghỉ nếu không có bài hôm nay. Bữa ăn và điểm danh do người chơi tự xác nhận. Phiên tập trung do trình duyệt báo khi hết giờ. Đây là các tín hiệu trò chơi, không phải thông tin sức khỏe đã xác minh.
- Mỗi ngày bắt đầu với ba năng lượng theo giờ Việt Nam. Nhiệm vụ đầu và thứ ba cộng một năng lượng. Ngày có ít nhất bốn nhiệm vụ được tính vào mục tiêu tuần và tháng. Tuần bắt đầu thứ Hai.
- Trong hành trình, mở rương ở màn 4, chọn cách xử lý và giải cứu bạn đồng hành ở màn 8. Các chương mở ở cấp 1, 6, 11, 16 và 21 sau khi vượt chương trước. Bấm vùng đã hoàn thành để đọc nhật ký. Lựa chọn chiếm đa số quyết định kết thúc.
- Boss tuần tính độ khó khi thành viên đầu tiên tham gia dựa trên các hồ sơ trong đội đã đồng bộ Vitalia trong bảy ngày. Hội nhìn thấy biệt danh ngẫu nhiên và điểm theo nghề. Đóng góp được giữ trong bảng tuần đến khi đồng bộ tuần kế tiếp. Xóa hồ sơ sẽ xóa nhân vật qua khóa ngoại. Công trình chung và đóng góp theo mã ngẫu nhiên không gắn khóa ngoại với hồ sơ.
- Bảo vật và hào quang dùng trong chiến dịch. Cửa hàng avatar cũ dùng cho Boss vận động. Cả hai dùng chung ví xu. Máy chủ tính thưởng và kiểm tra phiên bản nhân vật trước khi ghi.

## Kiểm tra sau triển khai

Đăng nhập hai tài khoản thử nghiệm, gia nhập cùng đội, đóng góp một lượt mỗi người rồi tải lại. Kiểm tra bảng điểm chung và xác nhận không có thông tin sức khỏe trong bảng. Thử hai tab cùng mua một món để xác minh không trừ xu hai lần. Tải lại giữa trận để kiểm tra lưu lượt. Kiểm tra ngày nghỉ, lịch có bài và chuyển ngôn ngữ. Trong trường hợp lỗi đồng bộ, kiểm tra quyền RPC của service role và migration, không cấp quyền ghi trực tiếp cho trình duyệt.
