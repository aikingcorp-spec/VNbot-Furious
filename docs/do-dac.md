# Số đo

Đo ngày 28/12/2026 trên Linux x86-64 không có card đồ họa (vẽ bằng phần mềm), màn hình ảo, máy chủ giả trên cùng máy, 200 tin mẫu.

| | Trước khi rút gọn | Sau |
| --- | ---: | ---: |
| Dòng mã Blood | 12.444 | 1.049 |
| Tệp chạy | 5,7 MB | 1,9 MB |
| Hiện khung hình đầu | 263 ms | 183 ms |
| Mở đoạn chat 200 tin | 101 ms | 101 ms |
| Cuộn (mức giữa, 10 lần) | 47 ms | 43 ms |
| Bộ nhớ lúc nghỉ | 147 MB | 138 MB |

Bộ nhớ gần như không đổi: phần lớn là của bộ vẽ hình, không phải của app. Chưa đo trên máy có card đồ họa.

## VNBot Furious trên trình duyệt

Một lượt chạy Chromium 149 không giao diện trên Linux, Canvas 2D, 1280 × 800,
máy chủ HTTP cục bộ dùng gzip, không giới hạn tốc độ. Chạy lại bằng
`bash scripts/build-web.sh`, `npm ci --ignore-scripts`, `node scripts/browser.mjs`.

| Phép đo | Kết quả |
| --- | ---: |
| Tổng chuyển qua HTTP khi mở trang, gồm phông và tiêu đề ước tính của Chromium | 530.467 byte |
| Từ lúc điều hướng với bộ nhớ đệm trống đến khi vẽ xong khung đầu trên canvas | 230 ms |
| Từ lúc chọn Kế toán đến khung kế tiếp sau khi vẽ nội dung trong 200 tin | 28,9 ms |
| Khoảng cách giữa các khung khi cuộn, trung vị / phân vị 95 | 16,7 / 16,7 ms |

Bài đo dùng `?bench=200` để lặp tin mẫu, phát một sự kiện cuộn mỗi khung
trong 60 khung và so sánh ảnh trước, sau. Khoảng cách giữa hai lần gọi
`requestAnimationFrame` bao gồm thời gian chờ màn hình. Khung đầu chưa
nhất thiết có đủ tin nhắn. Chưa đo trên mạng di động hay thiết bị cầm tay.

## Chuyển động linh vật trong VNBot Furious

Đo trên trang mẫu có ba bot ở 1280 × 800, Chromium dùng Canvas 2D, tắt GPU. Bản trước là `1d54659`. Mỗi ô là một lần đo 3,5 giây, bắt đầu 400 ms sau khi ô nhập hiện ra hoặc sau khi nhấn Enter. Mẫu nghỉ có cả cuối lời chào và các lần chớp mắt.

| Trạng thái | Lần vẽ/giây trước | Lần vẽ/giây sau | CPU ước tính trước | CPU ước tính sau |
| --- | ---: | ---: | ---: | ---: |
| Nghỉ | 0 | 4,9 | 0,04% | 8,94% |
| Đang trả lời | 26,3 | 17,4 | 23,48% | 15,31% |

Đếm số lần gọi `paint(frame)` trên toàn trang. CPU ước tính bằng độ tăng `TaskDuration` của Chromium qua DevTools chia cho thời gian đo. Đây là tỷ lệ thời gian luồng chính bận, không đo tổng CPU của mọi tiến trình. Máy dùng chung nên số đo ngắn có thể dao động.

Bản cũ đứng yên khi nghỉ. Bản mới lấy tám mẫu cho mỗi nhịp thở 4,8 giây và hẹn giờ riêng cho chớp mắt. Sau 45 giây không tương tác, linh vật ngủ và không hẹn vẽ tiếp. Khi bật giảm chuyển động hoặc mô phỏng trang ẩn, mỗi lần quan sát 1,1 giây đều ghi nhận 0 lần vẽ.

Lời chào 720 ms và thời gian chờ ngủ 45 giây là lựa chọn cho bản thử. Khi người dùng đang soạn tin, linh vật hạ mí chờ. Trước khi có chữ trả về, linh vật nhìn lên suy nghĩ. Khi có chữ, mắt chuyển xuống theo nhịp viết. Sau khi xong, mắt trở về tư thế nghỉ trong 1,4 giây.
