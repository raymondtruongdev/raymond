---
title: "Rusty Teams: client Microsoft Teams native viết bằng Rust"
description: "Rusty Teams là ứng dụng Microsoft Teams không chính thức, viết bằng Rust với giao diện GPUI, chạy trên Windows, Linux và macOS. Bài này giới thiệu cách nó hoạt động, tính năng, cách cài và những điều cần biết trước khi dùng."
pubDate: 2026-12-18
category: 'Open Source'
cover: ./cover.jpg
---

[Rusty Teams](https://github.com/danieldaeschle/rusty-teams) là một client Microsoft Teams viết bằng Rust, chạy native trên Windows, Linux và macOS. Dự án tự mô tả ngắn gọn: *a native Microsoft Teams client, written in Rust. Just sign in.* Nghĩa là bạn đăng nhập bằng tài khoản Teams sẵn có, không cần đăng ký ứng dụng nào trong tenant của công ty.

Repo do Daniel Däschle tạo ra, cùng Joe Mild bảo trì, theo giấy phép MIT. Đến ngày 18/12/2026, repo có khoảng 3.100 sao, hơn 1.500 commit trên nhánh main. Bản phát hành ổn định mới nhất là v0.10.1 (16/12/2026), ngoài ra còn các bản nightly của v0.11.0.

> **Lưu ý:** Đây là dự án không chính thức, không liên quan đến Microsoft. Nó dùng cùng các API web với bản Teams trên trình duyệt, và Microsoft có thể đổi chúng bất cứ lúc nào. Phần gọi thoại và họp video còn **chưa ổn định**.

## 1. Rusty Teams giải quyết vấn đề gì

Ứng dụng Teams chính thức dựa trên nền web nên thường bị chê là nặng. Rusty Teams viết lại phần giao diện bằng Rust, vẽ bằng GPUI (bộ UI của trình soạn thảo Zed), với mục tiêu là một client nhanh, native và dùng chung một codebase cho cả ba hệ điều hành. Repo tự mô tả mình là "a fast, native Microsoft Teams chat client".

## 2. Nó hoạt động thế nào

Rusty Teams không đòi quyền đặc biệt nào từ quản trị viên. Cách làm theo README:

1. Mở một **trang Teams web ẩn** và đăng nhập qua đó. Trên Windows dùng WebView2 nhúng sẵn, còn Linux và macOS dùng trình duyệt của bạn ở chế độ headless với profile riêng.
2. **Mượn token của trang đó** để gọi API: Microsoft Graph và dịch vụ chat của Teams.
3. Khởi động từ **bộ nhớ đệm SQLite** cục bộ, sau đó đồng bộ trực tiếp qua socket thời gian thực của Teams. Mỗi sự kiện chỉ báo "có gì đó đã đổi", còn nội dung thì được tải lại mới.

Theo README, app không bao giờ thấy mật khẩu của bạn: phiên đăng nhập Microsoft nằm trong profile của trình duyệt. Access token chỉ giữ trong bộ nhớ, riêng refresh token của Google Calendar được lưu vào keyring của hệ điều hành.

Về mặt kỹ thuật, dự án là một Cargo workspace gồm nhiều crate: `app` (ứng dụng GPUI, binary tên `teams`), `store` (cache SQLite và tìm kiếm toàn văn FTS5), `core` (engine đồng bộ, bản nháp), `graph` và `chatsvc` (gọi API), `session` (phiên đăng nhập qua Chrome DevTools Protocol), `calling` (tín hiệu và libwebrtc cho cuộc gọi), `mcp` và `agents` (phần tích hợp AI agent).

## 3. Tính năng chính

![Giao diện kênh của Rusty Teams ở chế độ demo: danh sách team bên trái, bài đăng trong kênh General bên phải](./screen-channels.jpg)

1. **Chat và kênh.** Ghim, thư mục chat, ẩn team, các mục Muted và Meeting, bài đăng và tab của kênh, báo đã đọc, trạng thái đang gõ, presence, activity feed, tìm kiếm toàn văn ngay cả khi offline, và chuyển nhanh bằng Ctrl+K.
![Bộ chuyển nhanh Ctrl+K đang tìm "pla", trả về chat, kênh và tin nhắn khớp](./screen-switcher.jpg)

2. **Soạn tin nhắn.** Gửi, sửa, xóa, thả cảm xúc, trả lời trích dẫn, chuyển tiếp, lưu, ghim; ảnh, tệp, xem trước liên kết, GIF, sticker, Adaptive Card, phím tắt Markdown, emoji dạng `:shortcode:`. Có hẹn giờ gửi (Ctrl+Shift+Enter) và bản nháp vẫn còn sau khi khởi động lại.
3. **Cuộc gọi và họp.** Gọi 1:1 và nhóm, vào họp, video, chia sẻ màn hình, làm mờ nền, phụ đề trực tiếp, quyền của người tổ chức. README nói rõ phần này còn chưa ổn định: có thể rớt tiếng hoặc hình, vào họp lỗi hoặc crash, nên cuộc họp quan trọng hãy giữ sẵn Teams web hoặc app chính thức.
4. **Lịch.** Lịch Outlook, có thể gộp thêm tài khoản Google Calendar.

![Màn hình lịch tuần với các cuộc họp và nút Join](./screen-calendar.jpg)

5. **Agent qua MCP.** Có một MCP server cục bộ, **tắt mặc định** (bật trong Settings → MCP). Agent chỉ đề xuất câu trả lời, còn bạn là người bấm gửi, agent không bao giờ tự gửi. Dự án có hướng dẫn cho Claude Code, Codex CLI, Copilot CLI, VS Code và Cursor.
6. **Những thứ khác.** Tự cập nhật trên Windows (tùy chọn trên Linux), tổ chức khách (guest org), chỉ một cửa sổ chạy, biểu tượng khay hệ thống. Sau mỗi cuộc gọi, app lưu một báo cáo đã ẩn danh hóa trong thư mục dữ liệu (30 báo cáo mới nhất); tắt được trong Settings → Devices.

## 4. Nền tảng được hỗ trợ

| Hệ điều hành | Định dạng | Đăng nhập |
| --- | --- | --- |
| Windows | `.exe` (x64, ARM64) | WebView2 nhúng sẵn |
| Linux | `.tar.gz`, AppImage, deb, rpm, gói Arch, Flatpak | Trình duyệt của bạn, chạy headless |
| macOS | `.app` cho Apple Silicon, macOS 14 trở lên | Trình duyệt của bạn, chạy headless |

Bản Intel trên macOS có thể tự build bằng script. App macOS hiện **chưa được notarize**, nên lần mở đầu tiên hệ thống sẽ chặn; vào System Settings → Privacy & Security → Open Anyway để cho phép. Trên Linux, SSO cần một identity broker trên session bus (Intune broker hoặc Himmelblau).

## 5. Cài đặt

Cách nhanh trên Linux và macOS:

```bash
curl -fsSL https://rusty-teams.app/install.sh | sh
```

Muốn dùng bản nightly thì thêm `-s -- --nightly` sau `sh`. Trên macOS còn có Homebrew:

```bash
brew tap danieldaeschle/rusty-teams https://github.com/danieldaeschle/rusty-teams
brew install --cask danieldaeschle/rusty-teams/rusty-teams
```

Trên Windows, chạy trình cài đặt từ [trang Releases](https://github.com/danieldaeschle/rusty-teams/releases). Cũng như mọi script dạng `curl | sh`, bạn nên mở file `install.sh` ra đọc trước khi chạy.

### Tự build và chạy thử

```bash
cargo run --release -p app          # chạy app
cargo run -p app -- --demo          # dữ liệu mẫu, không cần tài khoản
cargo test                          # chạy test
```

Muốn xem thử mà chưa đăng nhập thì dùng `--demo`. Build trên Linux cần clang 21 trở lên, mold và một số gói apt (danh sách đầy đủ trong README); trên macOS cần Xcode Command Line Tools và rustup.

Biến `TEAMS_DEBUG_PORT=1` dùng để gỡ lỗi, nhưng README cảnh báo khi bật nó thì bất kỳ chương trình nào trên máy cũng điều khiển được phiên đăng nhập của bạn. Đừng bật nó khi dùng thường ngày.

## 6. Cần lưu ý

- **Không chính thức.** Vì dựa vào API web của Teams, một thay đổi phía Microsoft có thể làm app hỏng tạm thời. Chính sách công ty về phần mềm bên thứ ba và việc dùng token của phiên web cũng nên được cân nhắc trước khi dùng trong tenant công việc.
- **Cuộc gọi chưa ổn định.** Họp quan trọng thì nên giữ sẵn app chính thức.
- **Dự án đang phát triển rất nhanh.** Vài ngày có một bản phát hành, chưa có bản 1.0, và có hơn 200 issue đang mở. Nightly thêm tính năng nhanh nhưng ít được kiểm thử hơn.
- **Phần AI agent là tùy chọn.** Nó tắt sẵn và không tự gửi tin nhắn, nhưng nếu bật, hãy nhớ nội dung chat của bạn sẽ đi qua agent mà bạn kết nối.

## Tóm lại

Rusty Teams hợp với người phải dùng Teams hằng ngày nhưng ngán sự nặng nề của app chính thức, nhất là người dùng Linux. Nó là app native, có tìm kiếm offline và có sẵn đường nối với các AI agent (mình chưa tự chạy thử nên chưa đo được độ nhẹ so với app chính thức). Đổi lại, bạn chấp nhận rủi ro của một dự án không chính thức và phần gọi họp chưa vững. Nên thử bằng `--demo` hoặc dùng song song với Teams hiện tại trước khi chuyển hẳn.

Tài liệu tham khảo:

- Repo: [github.com/danieldaeschle/rusty-teams](https://github.com/danieldaeschle/rusty-teams)
- Website: [rusty-teams.app](https://rusty-teams.app)
- Các bản phát hành: [Releases](https://github.com/danieldaeschle/rusty-teams/releases)
- GPUI: [gpui.rs](https://gpui.rs)
