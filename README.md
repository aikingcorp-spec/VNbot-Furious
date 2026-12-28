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
3. **Cổng kiểm bằng [Rattle](https://github.com/anthropics/rattle)** (chỉ Linux x86-64): một chương trình nhỏ đứng giữa app và máy chủ, kiểm dữ liệu nhận về trước khi app đọc. Mục tiêu là chứng minh được rằng dữ liệu hỏng không làm nó sập.
4. Bản cho Windows và Mac.

## Tự dựng trên Linux

Cần Debian 13 hoặc tương đương, `clang-19`, [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25) và [wgpu-native v29](https://github.com/gfx-rs/wgpu-native/releases/tag/v29.0.1.1). Xem [scripts/build-linux.sh](scripts/build-linux.sh).

## Giấy phép

[Apache 2.0](LICENSE). Phần khởi đầu lấy từ Rakazo, xem [NOTICE](NOTICE).
