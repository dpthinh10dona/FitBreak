# Vitalia — Người giữ đèn

## Chơi thử trên máy

Từ thư mục gốc đã có môi trường Python của API và node_modules của frontend, chạy `python scripts/vitalia_preview.py` rồi mở [bản chơi thử](http://127.0.0.1:8765/). Dừng bằng Ctrl+C. Server chỉ lắng nghe trên máy này. Mọi tab chơi thử dùng chung một nhân vật tạm. Tắt server sẽ mất tiến trình thử.

Bản thử dùng cùng giao diện và luật chơi với ứng dụng. Qua ngày cộng thêm 100 EXP và mô phỏng Pomodoro tự đánh dấu cả phiên tập trung và nghỉ ngắn. Hai thao tác mô phỏng chỉ có trong bản thử. Không cần tài khoản, Supabase hoặc AI. Việc mời thành viên và mua đồ cho Boss vận động cần ứng dụng đầy đủ.

## Trong VitaLab

- Áp dụng các migration hiện có đến `20261204_production_transactions.sql` trước khi chạy `api/migrations/20261217_vitalia.sql` trên dự án Supabase đích. Triển khai API trước frontend. Giữ service role ở máy chủ.
### Khám phá và điều khiển

- Nhân vật mới bắt đầu trong nhà. Đi về phía nam để ra làng, đi lên theo đường bên trái thư viện gặp Auren. Nhận nhiệm vụ, đến Tiệm Milo bên trái nói chuyện với Milo rồi đi qua cổng đá phía bắc. Sau trận đầu, nhặt tinh thể và về trả cho Auren. Nếu đã vượt màn đầu ở phiên bản trước, có thể nhặt tinh thể ngay sau khi nhận kiếm.
- WASD hoặc mũi tên di chuyển, Shift chạy nhanh. Nhấn E hoặc nút tương tác khi đến gần. Trên điện thoại kéo cần tròn. B và C mở trang bị, J mở nhiệm vụ, M xem bản đồ, Esc đóng hộp thoại hoặc mở menu. Nhà riêng có giường đổi trang trí và tủ đồ. Gặp Lyra để vào lịch tập, hồ sơ và trợ lý. Cài đặt cho phép ẩn trò chơi.
- Space hoặc 1 tấn công, Q né, 2 đỡ, 3 dùng kỹ năng, 4 hồi máu kèm tấn công. Tránh vòng đỏ khi Boss chuẩn bị đánh. Máy chủ phát lại thao tác 100 ms mỗi bước, tối đa 120 giây. Chỉ kết quả cuối được ghi vào trận. Tải lại giữa trận sẽ trở về làng và có thể vào lại từ đầu trận qua cổng, không mất thêm năng lượng. Chế độ theo lượt vẫn có trong nhật ký.
- Đi về phía trái vùng chiến đấu để chọn đường mòn, phía phải để tìm ký ức. Gặp Hana để nấu súp bằng gỗ, Bram để rèn và phân rã, Milo để mua bán bảo vật. Lợi ích của kiếm mở đầu áp dụng trong chiến đấu trực tiếp. Nhiệm vụ phụ theo từng NPC chỉ thưởng một lần.
- Bật chia sẻ vị trí trong menu để thấy đồng đội cùng phòng và vẫy tay. Mỗi máy chủ lưu tạm vị trí với mã ngẫu nhiên, ẩn sau 4 giây nếu không cập nhật. Thông tin đội được kiểm tra lại sau tối đa 12 giây. Chế độ này cần cùng một tiến trình API, không đồng bộ trận đánh cá nhân. Boss hội dùng dữ liệu chung như trước.
- Bản đồ làng nằm ở `frontend/src/world/village.tmj.json`. Giữ tên lớp World trong Tiled. Các vùng floor cho phép đi lại, door và npc là điểm tương tác. Các trường mới trong JSON nhân vật được khởi tạo khi đồng bộ. Không cần thêm bảng cho bản cập nhật này.

- Hoàn thành lịch cá nhân hoặc xác nhận nghỉ nếu không có bài hôm nay. Bữa ăn và điểm danh do người chơi tự xác nhận. Phiên tập trung do trình duyệt báo khi hết giờ. Đây là các tín hiệu trò chơi, không phải thông tin sức khỏe đã xác minh.
- Mỗi ngày bắt đầu với ba năng lượng theo giờ Việt Nam. Nhiệm vụ đầu và thứ ba cộng một năng lượng. Ngày có ít nhất bốn nhiệm vụ được tính vào mục tiêu tuần và tháng. Tuần bắt đầu thứ Hai.
- Trong hành trình, mở rương ở màn 4, chọn cách xử lý và giải cứu bạn đồng hành ở màn 8. Các chương mở ở cấp 1, 6, 11, 16 và 21 sau khi vượt chương trước. Bấm vùng đã hoàn thành để đọc nhật ký. Lựa chọn chiếm đa số quyết định kết thúc.
- Boss tuần tính độ khó khi thành viên đầu tiên tham gia dựa trên các hồ sơ trong đội đã đồng bộ Vitalia trong bảy ngày. Hội nhìn thấy biệt danh ngẫu nhiên và điểm theo nghề. Đóng góp được giữ trong bảng tuần đến khi đồng bộ tuần kế tiếp. Xóa hồ sơ sẽ xóa nhân vật qua khóa ngoại. Công trình chung và đóng góp theo mã ngẫu nhiên không gắn khóa ngoại với hồ sơ.
- Bảo vật và hào quang dùng trong chiến dịch. Cửa hàng avatar cũ dùng cho Boss vận động. Cả hai dùng chung ví xu. Máy chủ tính thưởng và kiểm tra phiên bản nhân vật trước khi ghi.

## Chợ ven sông

Nhấn M để chọn dẫn đường. Đi qua cầu bên phải từ ngày đầu, tới quầy giữa và nhấn E. Quay về qua lối bên trái. Tiệm Milo vẫn bán trang bị trong làng. Cổng bắc dẫn tới hành trình.

Mỗi ngày có 12 ảnh, mỗi câu đúng nhận một quả tươi cùng loại. Tại nhà bếp, gặp Hana và chọn Bếp trái cây. Sinh tố dùng một chuối và một cam, hồi 1 năng lượng (tối đa 5). Táo nấu cam dùng một táo và một cam, cộng 15 HP cho trận thật tiếp theo. Nguyên liệu và món đã gói được giữ qua ngày trong JSON nhân vật. Triển khai API trước giao diện. Đặt VITE_FOOD_SCANNER_URL thành địa chỉ HTTPS của Scanner khi build để bật liên kết quét riêng.

Ảnh PNG trích nguyên bản và đổi tên từ [Fruits fresh and rotten for classification](https://doi.org/10.5281/zenodo.4788775), Sriram Reddy Kalluri, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sáu nhãn khớp Scanner. Chưa xác minh nguồn huấn luyện của mô hình. Đáp án ở api/app/services/vitalia_market.py. Ảnh trong frontend/public/vitalia/fruit.

## Kiểm tra sau triển khai

Đăng nhập hai tài khoản thử nghiệm, gia nhập cùng đội, đóng góp một lượt mỗi người rồi tải lại. Kiểm tra bảng điểm chung và xác nhận không có thông tin sức khỏe trong bảng. Thử hai tab cùng mua một món để xác minh không trừ xu hai lần. Tải lại giữa trận để kiểm tra lưu lượt. Kiểm tra ngày nghỉ, lịch có bài và chuyển ngôn ngữ. Trong trường hợp lỗi đồng bộ, kiểm tra quyền RPC của service role và migration, không cấp quyền ghi trực tiếp cho trình duyệt.
