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
