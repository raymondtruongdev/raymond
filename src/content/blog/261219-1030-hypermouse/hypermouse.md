---
title: "Hypermouse: gán lại từng nút chuột theo từng game, từng phần mềm, chạy trên Linux, Windows và macOS"
description: "Hypermouse là phần mềm mã nguồn mở miễn phí để gán chức năng khác cho từng nút chuột, riêng cho mỗi chương trình. Bài này giới thiệu tính năng, cách cài trên ba hệ điều hành, nơi lưu cấu hình và những điều cần lưu ý."
pubDate: 2026-12-19
category: 'Open Source'
cover: ./3-programs.png
---

[Hypermouse](https://github.com/Dazfasta/hypermouse) là ứng dụng desktop cho phép **gán một việc khác cho từng nút chuột, riêng cho từng game hoặc từng chương trình**. README giới thiệu nó là lựa chọn miễn phí thay cho Razer Synapse, Logitech G Hub và X-Mouse Button Control, dùng được với mọi loại chuột, từ chuột văn phòng 5 nút đến chuột MMO 12 nút. Điểm khác biệt là cùng một codebase chạy trên cả Linux, Windows và macOS.

Tính đến ngày 19/12/2026, repo có khoảng 93 sao, 41 commit trên nhánh `main`, giấy phép GPL-3.0-or-later. Bản mới nhất là v1.2.0 (19/12/2026).

> **Lưu ý:** Tôi tổng hợp bài này từ README, CHANGELOG và trang Releases của dự án, chưa tự thử trên đủ cả ba hệ điều hành. Chỗ nào README không nói rõ, tôi ghi chú là chưa xác nhận.

![Trang Programs của Hypermouse: mỗi chương trình có một profile riêng, kèm hypershift và DPI](./3-programs.png)

## 1. Hypermouse làm được gì

### 1.1. Tính năng cơ bản

- **Profile theo chương trình.** Các nút gán theo cửa sổ đang được focus, hoặc dùng một profile chung cho mọi chương trình. Có nút "Pick window…" để chọn chương trình.
- **Tự nhận chuột.** Bấm một nút trên chuột là dòng tương ứng sáng lên trong app, và chỉ chuột thật mới được liệt kê.
- **Các hành động thông dụng:** copy, paste, back/forward, chuyển tab, play/pause, âm lượng, chụp màn hình. Hoặc gán một phím, một tổ hợp phím, một cú click (kể cả double click), hay tắt hẳn nút đó.
- **Dừng khẩn cấp.** Trên GNOME là `Ctrl+Alt+End`, để tắt mọi phím gán khi cấu hình làm chuột khó dùng.
- Biểu tượng ở khay hệ thống, thông báo khi đổi profile, 8 ngôn ngữ, giao diện sáng và tối.

![Demo: bấm một nút chuột thì dòng của nút đó sáng lên trong app](./demo.gif)

### 1.2. Tính năng nâng cao

Các tính năng này nằm sau *Settings → Advanced features*, mặc định bị ẩn cho gọn:

| Tính năng | Mô tả |
| :--- | :--- |
| Tap/hold | Một nút làm hai việc: bấm nhanh một việc, giữ một việc khác |
| Hold down | Giữ phím thay bạn, ví dụ tự đi bộ trong game |
| Macro | Chuỗi thao tác với khoảng nghỉ cố định hoặc ghi lại đúng nhịp bạn bấm |
| Turbo | Lặp lại 1 đến 30 lần mỗi giây |
| Hypershift | Một lớp gán thứ hai cho mọi nút |
| Đổi profile bằng nút chuột | Chuyển profile mà không cần mở app |
| DPI theo profile | Qua OpenRazer hoặc libratbag, chỉ trên Linux |
| Đèn LED | Chỉ trên Linux, mặc định tắt: tĩnh, thở, cầu vồng, sóng, đổi màu |
| Pin | Mức pin và trạng thái cắm sạc, chỉ trên Linux |
| Gõ văn bản, chạy lệnh hoặc script | Gán vào một nút |
| Export/import profile | Kèm sao lưu tự động |

![Hộp thoại tap/hold: một nút có thể làm hai việc tuỳ bấm nhanh hay giữ](./2-tap-hold-dialog.png)

## 2. Cài đặt

### 2.1. Windows 10/11

1. Tải [Hypermouse-Windows.zip](https://github.com/Dazfasta/hypermouse/releases/latest/download/Hypermouse-Windows.zip), giải nén và chạy `Hypermouse.exe`.
2. Không cần bộ cài và không cần quyền admin, app nằm ở khay hệ thống.
3. Bản này chưa được ký số, nên SmartScreen có thể cảnh báo. Chọn *More info → Run anyway*.

Một số chuột (nhiều chuột MMO và chuột rẻ tiền) gửi phím bàn phím chứ không phải nút chuột cho các nút bên hông. Khi đó cần driver miễn phí Interception, app có đề nghị cài trong *Settings → Mice*.

Cơ chế bên dưới là low-level mouse hook kết hợp `SendInput`.

### 2.2. macOS 13 trở lên

1. Tải `Hypermouse-macOS.zip` (Apple silicon và Intel), kéo Hypermouse vào Applications.
2. Bản này chưa được notarize. Lần đầu mở bằng chuột phải → *Open* → *Open*, hoặc vào *System Settings → Privacy & Security → Open Anyway*.
3. Cấp quyền **Accessibility**, và **Input Monitoring** nếu chuột gửi phím thay vì nút chuột.

Muốn tự build thì chạy `mac/build.sh` (cần `xcode-select --install`). Bên dưới app dùng Quartz event tap.

### 2.3. Linux

**Gói cài sẵn**, tải ở trang releases/latest rồi bấm đúp và chọn Install:

- `hypermouse_amd64.deb` cho Ubuntu 24.04+, Linux Mint 22+, Pop!_OS, Debian 13+.
- `hypermouse.x86_64.rpm` cho Fedora 40+, openSUSE Tumbleweed.

**Bản phân phối khác** (Arch, Manjaro, EndeavourOS, CachyOS…), dùng trình cài một dòng:

```sh frame="none"
curl -fsSL https://raw.githubusercontent.com/Dazfasta/hypermouse/main/install.sh | bash
```

Script hỏi mật khẩu, dùng apt/dnf/zypper/pacman tuỳ máy, cài xremap nếu thiếu, và trên GNOME thì cài thêm extension xremap cho Shell. Xong thì đăng xuất rồi đăng nhập lại.

**Build từ mã nguồn:**

```sh frame="none"
git clone https://github.com/Dazfasta/hypermouse
cd hypermouse
./install.sh
```

> **Cẩn thận:** lệnh một dòng ở trên tải script từ mạng rồi chạy thẳng bằng `bash` với quyền sudo. README không mô tả kỹ script làm gì, nên nếu muốn chắc ăn, hãy tải `install.sh` về đọc trước rồi mới chạy.

Giao diện Linux dùng GTK 4 và libadwaita nên cần libadwaita 1.5 trở lên. Hypermouse chuyển profile thành cấu hình xremap, rồi chạy xremap như một service của người dùng, chỉ áp dụng lên những con chuột bạn chọn. Trình cài cũng thêm bạn vào nhóm `input` để các nút bên hông chuột MMO hoạt động.

Mức hỗ trợ desktop theo README:

| Môi trường | Tình trạng |
| :--- | :--- |
| GNOME (Wayland) | Đã test |
| KDE Plasma, Hyprland, Sway/wlroots, niri | "Should work – please report" |
| X11 (Xfce, Cinnamon, MATE…) | "Should work – please report" |

### 2.4. Cập nhật và gỡ cài đặt

App hiện thanh **Update** khi có phiên bản mới (README nói chạy được với gói cài và trình cài một dòng). Gỡ bằng software center, hoặc nếu đã cài bằng script một dòng:

```sh frame="none"
curl -fsSL https://raw.githubusercontent.com/Dazfasta/hypermouse/main/install.sh | bash -s -- --uninstall
```

## 3. Dùng hằng ngày

### 3.1. Dòng lệnh trên Linux

```sh frame="none"
hypermouse --toggle
hypermouse --next-profile
```

`--toggle` là dừng khẩn cấp (bật/tắt mọi phím gán), `--next-profile` chuyển sang profile kế tiếp của chương trình hiện tại. Hai lệnh này hợp để gán vào một phím tắt của hệ thống.

### 3.2. Nơi lưu cấu hình

Mọi thứ nằm trong một file `profiles.json`, định dạng giống nhau trên cả ba hệ điều hành:

| Hệ điều hành | Đường dẫn |
| :--- | :--- |
| Windows | `%APPDATA%\Hypermouse\profiles.json` |
| macOS | `~/Library/Application Support/Hypermouse/profiles.json` |
| Linux | `~/.config/hypermouse/profiles.json` |

Vì cùng định dạng nên bạn có thể export profile ở máy này rồi import sang máy chạy hệ điều hành khác. Ngoài giao diện app và file này, README không nhắc tới file cấu hình nào khác.

![Trang Settings của Hypermouse](./4-settings.png)

## 4. Những điều cần biết

- **Game online:** macro, turbo và hold-down có thể vi phạm luật của một số game. README yêu cầu kiểm tra luật game trước khi dùng.
- **Chưa ký số / chưa notarize:** bản Windows và macOS sẽ bị hệ điều hành cảnh báo ở lần chạy đầu.
- **Bản beta:** từ v1.2.0 trên Linux có tuỳ chọn lưu các nút vào bộ nhớ của chính con chuột (*In the app* hoặc *In the mouse*) cho chuột Razer có bộ nhớ onboard và chuột được libratbag hỗ trợ, cùng tính năng giữ màu LED trên thiết bị cho chuột và lót chuột Razer. Tác giả ghi rõ mới xác nhận trên Razer Naga V2 Pro. Hypershift, macro, gõ văn bản và chạy chương trình vẫn nằm trong app dù bạn chọn lưu vào chuột.
- **DPI và đèn trên Linux** phụ thuộc OpenRazer hoặc libratbag, nên chuột nào được hỗ trợ là do hai thư viện đó quyết định.
- **Dự án còn trẻ**, chưa có nhiều người dùng, các desktop ngoài GNOME chưa được test kỹ. Nếu gặp lỗi, app có mục *Report a problem* để gửi chẩn đoán, hoặc báo trực tiếp ở [trang Issues](https://github.com/Dazfasta/hypermouse/issues).

Tác giả nhận ủng hộ qua [Ko-fi](https://ko-fi.com/dazfasta) và hoan nghênh đóng góp về bản dịch, hỗ trợ desktop mới và báo lỗi (xem `CONTRIBUTING.md` trong repo).

## 5. Kết luận

Hypermouse đáng thử nếu bạn có một con chuột nhiều nút nhưng không muốn cài phần mềm riêng của từng hãng, hoặc dùng Linux nơi các công cụ như G Hub không có sẵn. Ưu điểm là miễn phí, mã nguồn mở, profile theo chương trình và cùng một định dạng cấu hình cho cả ba hệ điều hành. Nhược điểm là dự án còn mới, bản Windows và macOS chưa ký, và nhiều tính năng nâng cao (DPI, đèn, pin) mới chỉ đầy đủ trên Linux.

Repo: [github.com/Dazfasta/hypermouse](https://github.com/Dazfasta/hypermouse)
