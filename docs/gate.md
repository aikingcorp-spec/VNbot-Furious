# Bộ lọc thử nghiệm của VNBot Furious

`vnbot-furious-gate` đọc từng bản tin từ máy chủ. Bản tin đạt yêu cầu
được chuyển nguyên vẹn. Nếu gặp bản tin lỗi, chương trình trả một mã lý do
rồi đọc tiếp. Máy nhận phải hiểu mã này. Chưa dùng để bảo vệ dữ liệu thật.

Chương trình chạy trên Linux x86-64. Có thể đặt nó trên máy chủ để phục vụ
máy khách dùng hệ điều hành khác. Bộ lọc không xác thực người gửi, không
kiểm tra quyền truy cập hay ý nghĩa các trường.

## Cách truyền

Trên stdin, mỗi bản tin gồm 4 byte độ dài không dấu (u32, byte thấp trước)
và đúng số byte đó chứa một giá trị JSON mã hóa UTF-8. Không thêm dấu phân cách.
Trên stdout, bản tin hợp lệ giữ cả 4 byte đầu và nội dung. Khi từ chối,
đầu ra gồm bốn byte 0 rồi một byte lý do. Không có JSON hợp lệ dài 0 byte.

| Mã | Lý do |
| --- | --- |
| 1 | Nội dung vượt 4 MiB (4.194.304 byte) |
| 2 | UTF-8 sai |
| 3 | JSON sai, kể cả ký tự điều khiển viết trực tiếp dưới U+0020 hoặc cặp thay thế Unicode bị thiếu |
| 4 | Mở mảng hoặc đối tượng thứ 65 cùng lúc |
| 5 | Chuỗi hoặc tên trường chứa ký tự bị cấm sau khi giải mã |

Tên trường không được chứa U+0000–001F, U+007F–009F, U+061C, U+200E–200F,
U+202A–202E và U+2066–2069, kể cả khi viết bằng mã Unicode.
Giá trị chuỗi có cùng quy tắc với hai ngoại lệ. Để gửi tin nhắn nhiều dòng,
có thể dùng `\t`, `\n`, `\r` hoặc `\u0009`, `\u000a`, `\u000d`. Ba dấu chỉ hướng
U+061C, U+200E và U+200F cũng được phép. Ký tự nối U+200D trong emoji
được giữ nguyên. Tab và xuống dòng viết trực tiếp trong chuỗi vẫn sai JSON.
Kiểm tra kích thước trước, rồi UTF-8, rồi báo lỗi đầu tiên khi đọc JSON.
Không giới hạn độ lớn số và không loại tên trường trùng nhau.

Phải đọc hết nội dung đã khai báo trước khi trả lời, kể cả khi quá lớn.
Nếu thiếu byte ở cuối luồng thì bỏ bản tin dở và thoát. Lỗi đọc cũng
làm dừng luồng. Bên gửi có thể giữ kết nối mở nên cần đặt thời hạn ở ngoài.

## Phạm vi kiểm chứng

Rattle kiểm tra giới hạn truy cập bộ nhớ và yêu cầu không gây panic
(`#![never_panics]`). Hợp đồng của `inspect` yêu cầu cả bốn byte độ dài
và nội dung trả về bằng từng byte đầu vào, bất kể kết quả phân loại.
Phạm vi này kết thúc tại dữ liệu chuyển cho hàm ghi. Các lệnh đọc và ghi
hệ thống không có hợp đồng mô tả toàn bộ luồng.

Bộ thử `python3 test.py /đường/dẫn/vnbot-furious-gate` trong thư mục
`gate` so sánh từng byte của stdout, kiểm tra mã lỗi, việc đọc tiếp và
luồng bị cắt. Quy tắc JSON, giới hạn độ sâu, xử lý Unicode và việc truyền
nguyên vẹn từ stdin tới stdout chỉ được kiểm tra bằng ví dụ khi bộ thử chạy.
Không có chứng minh về thời gian chạy hay khả năng chống làm cạn tài nguyên.

Kết quả phụ thuộc vào bộ kiểm chứng AnTT, trình biên dịch,
thư viện, hành vi đọc ghi của Linux và đủ bộ nhớ, kể cả ngăn xếp.
GitHub Actions dùng bản dựng cộng đồng của Rattle qua rack, giữ nguyên
cơ chế cô lập. Không dùng thư viện JSON bên ngoài.
