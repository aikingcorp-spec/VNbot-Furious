# VNBot Furious

**VNBot Furious** là app VNBot siêu nhẹ, viết bằng [Blood](https://blood-lang.org/). **Bản thử nghiệm:** Blood còn rất mới, đừng dùng cho việc quan trọng. Hãy đăng nhập bằng tài khoản thử.

[English](README.en.md)

App này chỉ là phần giao diện. Bot, dữ liệu và AI vẫn nằm trên máy chủ [VNBot](https://github.com/aikingcorp-spec/VNBot) mà bạn đăng nhập vào.

## Đang có gì

- Chọn máy chủ VNBot, đăng nhập bằng mật khẩu hoặc mã qua email nếu máy chủ hỗ trợ.
- Chọn bot, đọc và gửi tin nhắn, xem câu trả lời khi bot đang viết và dừng khi cần.
- Dùng tiếng Việt hoặc tiếng Anh theo máy của bạn, chọn màu sáng hoặc tối.
- Dựng và chạy được trên Linux x86-64.

## Sẽ làm

1. Tiếng Việt, logo và linh vật VNBot, đủ biểu tượng.
2. Rút gọn còn đăng nhập, danh sách bot và khung chat.
3. Gắn **cổng kiểm bằng [Rattle](https://github.com/anthropics/rattle)** trước máy chủ thử. Bản đầu đã chạy, xem [docs/gate.md](docs/gate.md): dữ liệu gì vào cũng không làm nó sập, và điều đó có chứng minh.
4. Bản cho Windows và Mac.

## Tự dựng trên Linux

Cần Debian 13 hoặc tương đương, `clang-19`, [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25) và [wgpu-native v29](https://github.com/gfx-rs/wgpu-native/releases/tag/v29.0.1.1). Xem [scripts/build-linux.sh](scripts/build-linux.sh).

## Giấy phép

[Apache 2.0](LICENSE). Phần khởi đầu lấy từ Rakazo, xem [NOTICE](NOTICE).

## Dùng trên trình duyệt

Chạy `bash scripts/build-web.sh`, rồi phục vụ nội dung `dist-web/` ở cùng địa chỉ với máy chủ VNBot, chẳng hạn dưới `/furious/`. Giữ nguyên các đường dẫn `/api/` và `/rpc/` ở gốc. Tắt bộ đệm của proxy cho luồng sự kiện. Đăng nhập bằng tài khoản trên máy chủ đó. Chỉ thêm `?demo` khi muốn thử bằng dữ liệu mẫu.

## Kiểm tra với máy chủ thật

Trong máy thử nghiệm Linux cô lập, đặt bản sao VNBot Furious trong thư mục con của mã nguồn VNBot đã cài các gói phụ thuộc. Dựng bản web rồi chép `dist-web/surface.wasm` vào thư mục gốc của VNBot Furious. Từ đó chạy `bash scripts/box-real.sh`. Cần Chromium, Blood và trình hỗ trợ PostgreSQL tạm thời `/data/pgt` của máy thử nghiệm. Kịch bản `scripts/real.mjs` dùng máy chủ VNBot với mô hình theo kịch bản, tạo tài khoản tạm và phục vụ giao diện tại `/furious/`. Các dòng `SHOT` chứa ảnh PNG dạng base64. Không dùng cơ sở dữ liệu đang hoạt động.
