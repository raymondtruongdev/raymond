---
title: "TailRemote: remote desktop native chỉ 0.5 MB, xem màn hình qua trình duyệt"
description: "TailRemote là phần mềm điều khiển máy tính từ xa mã nguồn mở, host native nặng khoảng 0.5 MB cho macOS, Windows và Arch Linux (Omarchy), truyền hình HEVC tới 120fps qua WebRTC trên Tailscale hoặc mạng LAN. Bài này giới thiệu cách hoạt động, cách cài, so sánh và những giới hạn cần biết."
pubDate: 2026-12-19
category: 'Open Source'
cover: ./benchmark.svg
---

[TailRemote](https://github.com/LewisOrton/tailremote) là phần mềm remote desktop mã nguồn mở của Lewis Orton. Repo tự giới thiệu: *the fastest remote desktop. 0.5 MB native host*. Bạn cài một "host" rất nhỏ lên máy cần điều khiển, rồi mở một đường link (hoặc quét mã QR) bằng trình duyệt trên máy tính, iPad hay điện thoại là thấy màn hình của máy đó, tối đa 120fps, kết nối trực tiếp giữa hai thiết bị.

Tính đến ngày 19/12/2026, repo có khoảng 11.100 sao, tạo ngày 02/12/2026, viết chủ yếu bằng C, giấy phép AGPL-3.0. Bản phát hành mới nhất là v2.2.0 (16/12/2026).

> **Lưu ý:** Các số liệu benchmark trong bài đều do chính tác giả đo và công bố trong README. Tôi chưa tự chạy kiểm chứng, và chưa cài thử phần mềm này.

## 1. Ý tưởng chính

Tác giả đặt vấn đề: trình duyệt hiện đại vốn đã giải mã được video HEVC phần cứng qua WebRTC, các thiết bị của bạn vốn đã có sẵn đường hầm WireGuard mã hóa (nếu dùng Tailscale). Vậy mà phần mềm remote desktop vẫn bắt cài client Electron cả trăm MB, tạo tài khoản đám mây, đi qua relay của bên thứ ba.

TailRemote giải quyết bằng cách chỉ làm đúng phần còn thiếu: một host native nhỏ gọn để chụp màn hình, mã hóa video bằng phần cứng và phát đi. Phía xem không cần cài gì, chỉ cần trình duyệt.

## 2. Cài đặt và dùng

Trước khi cài, hãy xem tổng quan hệ thống để biết mỗi phần mềm nằm ở đâu và làm gì:

![Sơ đồ hệ thống: máy host cài TailRemote và Tailscale, máy xem chỉ cần Tailscale và trình duyệt, hai máy nối qua mạng riêng ảo Tailscale; không có máy chủ trung gian hay đám mây](./so-do.svg)

| Cài | Trên máy nào | Để làm gì |
| :--- | :--- | :--- |
| **TailRemote** | Chỉ máy host (máy cần điều khiển) | Chụp màn hình, mã hóa video HEVC bằng phần cứng, mở một trang web tại cổng 7443 để trình duyệt xem |
| **Tailscale** (cùng tài khoản) | Cả máy host và máy xem | Nối hai máy vào một mạng riêng ảo, mã hóa, không cần mở port hay chỉnh router |
| **Trình duyệt** | Máy xem | Mở địa chỉ của máy host để xem và điều khiển, không cần cài viewer riêng |

Có hai cách cài. Cách nhanh theo README là nhờ AI agent cài: đưa cho agent câu "Read https://tailremote.com/SKILL.md and install TailRemote on this machine". Cách truyền thống:

| Nền tảng | Yêu cầu | Dung lượng |
| :--- | :--- | :--- |
| macOS | macOS 13.0+, Apple Silicon | 0.52 MB (`.dmg`) |
| Windows | Windows 10/11, x64 | 0.49 MB (trình cài `.exe`, có cả bản zip portable) |
| Omarchy | Arch Linux + Hyprland, x86_64 | 262 KB (`.pkg.tar.zst`) |

Phần còn lại là cấu hình Tailscale và tìm đúng địa chỉ để kết nối. Phần này viết lại từ kinh nghiệm cài thử trên một máy Mac và một máy Windows trong cùng tailnet.

### 2.1. Chuẩn bị Tailscale (làm một lần)

1. Cài Tailscale và đăng nhập **cùng một tài khoản** (cùng tailnet) trên cả máy host lẫn máy dùng để xem. Điện thoại cũng phải bật Tailscale.
2. Mở [trang DNS của Tailscale](https://login.tailscale.com/admin/dns), bật **MagicDNS**, sau đó cuộn xuống cuối trang (qua phần Search Domains) và bấm **Enable HTTPS** ở mục HTTPS Certificates. Nếu nút đang ghi *Disable HTTPS* thì đã bật sẵn.

Khi bật HTTPS, tên máy và tên tailnet (dạng `ten-may.tail-xxxxxx.ts.net`) sẽ được ghi vào nhật ký chứng chỉ công khai (Certificate Transparency), ai cũng tra cứu được. Đây chỉ là **lộ tên, không phải lộ quyền truy cập**: địa chỉ Tailscale là địa chỉ riêng, người ngoài vẫn không vào được máy bạn nếu chưa đăng nhập vào tailnet. Rủi ro còn lại nhỏ và gián tiếp: nếu tên máy chứa tên thật hay tên công ty (ví dụ `macbook-nguyen-van-a`), người khác biết được thông tin đó và có thể dùng để soạn lừa đảo nhắm đúng người. Vì vậy hãy đặt tên máy trung tính như `mac` hay `win`.

Nếu bỏ qua bước HTTPS, TailRemote sẽ báo trạng thái *Action required* và dòng URL là `(unavailable)`. Bật HTTPS rồi `stop` và `start` lại host là xong.

### 2.2. Bật host và lấy địa chỉ

- **Mac** (Apple Silicon, macOS 13 trở lên): mở TailRemote, bấm **Grant** để cấp quyền Screen Recording và Accessibility. App hiện URL và mã QR.
- **Windows** (10/11 x64): mở TailRemote sau khi đã đăng nhập Windows, cho phép qua Firewall nếu được hỏi, rồi lấy URL hoặc mã QR trong app.
- **Omarchy** (Arch Linux + Hyprland): cài gói rồi bật service:

  ```sh frame="none"
  sudo pacman -U tailremote-*.pkg.tar.zst
  systemctl --user enable --now tailremote-host.service
  ```

Có thể xem URL, quyền và trạng thái bằng CLI:

```sh frame="none"
tailremote status
```

Nếu Mac báo `command not found`, nghĩa là lệnh chưa nằm trong PATH, còn app vẫn cài bình thường. Dùng đường dẫn đầy đủ `/Applications/TailRemote.app/Contents/MacOS/TailRemote status`, hoặc thêm alias cho gọn:

```sh frame="none"
echo 'alias tailremote="/Applications/TailRemote.app/Contents/MacOS/TailRemote"' >> ~/.zshrc && source ~/.zshrc
```

Khi sẵn sàng, `status` in ra kết quả dạng này (tên máy và tailnet ở đây là ví dụ):

```text
Device:   mac-cua-toi
Version:  2.2.0
Status:   Ready
URL:      https://mac-cua-toi.tail-xxxxxx.ts.net:7443
Direct:   disabled
Sessions: none
Peers:    none
```

`Status: Ready` và có dòng `URL` là đã chạy. Máy kia cũng đang bật TailRemote thì sẽ hiện ở mục `Peers`, kèm kiểu kết nối (ví dụ `direct 60ms` nghĩa là đi thẳng, không qua relay).

Ngoài `status`, CLI còn có `start`, `stop`, `wake` (đánh thức máy qua LAN) và `display add` (tạo màn hình ảo HiDPI trên macOS). Repo có tệp `SKILL.md` để AI agent đọc và tự điều khiển CLI này.

### 2.3. Địa chỉ gồm những gì, và đổi thế nào

Địa chỉ có dạng `https://<ten-may>.<ten-tailnet>.ts.net:7443`:

| Phần | Lấy từ đâu | Đổi được không |
| :--- | :--- | :--- |
| `<ten-may>` | Tên máy trong Tailscale | Có, đặt tùy ý |
| `<ten-tailnet>.ts.net` | Tên tailnet | Có, nhưng chỉ chọn trong các tên Tailscale gợi ý |
| `7443` | Cổng của TailRemote | Tôi không thấy tài liệu nào nói cách đổi, nên cứ giữ nguyên |

Đổi tên máy (chỉ đổi trong Tailscale, không đổi tên hệ điều hành):

1. Mở [Machines](https://login.tailscale.com/admin/machines), ở dòng máy bấm **⋯ → Edit machine name**.
2. Tắt *Auto-generate from OS hostname*, nhập tên mới (ví dụ `win`) rồi lưu.
3. **Tắt rồi bật lại TailRemote** trên máy vừa đổi tên (trên Windows chạy trong PowerShell):

   ```sh frame="none"
   tailremote stop; tailremote start
   ```

4. Lấy lại URL mới. Địa chỉ mới sẽ là `https://win.<ten-tailnet>.ts.net:7443`:

   ```sh frame="none"
   tailremote status
   ```

> **Chú ý:** Đổi tên máy trong Tailscale chưa đủ, phải tắt và bật lại TailRemote thì URL mới được cập nhật. Nếu quên, Tailscale đã hiện tên mới (ví dụ `win (ten-cu-tu-dong)`) nhưng địa chỉ TailRemote vẫn là địa chỉ cũ.

Đổi tên tailnet (**Rename tailnet…** ở trang DNS) sẽ đổi địa chỉ của mọi máy, nên chỉ làm khi thật cần. Sau khi đổi tên, bookmark cũ không dùng được nữa. Nếu máy do công ty cấp hoặc tailnet do người khác quản lý, hãy hỏi họ trước.

### 2.4. Kết nối

Quy tắc dễ nhớ: **muốn điều khiển máy nào thì mở địa chỉ mang tên máy đó, trên một máy khác.** Mở địa chỉ của chính máy mình trên máy mình, TailRemote chỉ báo đó là màn hình của bạn.

| Muốn | Ngồi ở máy | Mở trên trình duyệt |
| :--- | :--- | :--- |
| Điều khiển Mac | Windows hoặc điện thoại | Địa chỉ của Mac |
| Điều khiển Windows | Mac | Địa chỉ của Windows |

Mở bằng Chrome, Edge hoặc Safari, hoặc quét mã QR bằng điện thoại. Lần đầu có thể mất vài giây vì Tailscale đang cấp chứng chỉ. Nếu máy host có nhiều màn hình, chọn màn hình trong menu của trang. Nên lưu địa chỉ thành bookmark.

### 2.5. Phím thao tác khi Mac điều khiển Windows

Trên bàn phím Mac, hãy dùng phím **Ctrl (⌃)** thay cho Cmd (⌘). TailRemote gửi phím Cmd sang Windows thành phím Windows, nên ⌘C trở thành Win+C chứ không phải copy.

| Muốn làm | Bấm trên bàn phím Mac |
| :--- | :--- |
| Copy | ⌃ control + C |
| Paste | ⌃ control + V |
| Cut | ⌃ control + X |
| Chọn tất cả | ⌃ control + A |
| Hoàn tác | ⌃ control + Z |
| Xóa lùi (Backspace) | delete |
| Xóa tới (phím Delete của Windows) | fn + delete |
| Xóa file trong Explorer | Chọn file, bấm fn + delete |
| Ctrl+Alt+Del | ⌃ + ⌥ + fn + delete |

Dán chữ từ Mac sang Windows: copy trên Mac bằng ⌘C, bấm vào cửa sổ điều khiển, rồi bấm ⌃V. Nếu Chrome hỏi quyền đọc clipboard, chọn Allow. Nếu đã lỡ chặn, bấm biểu tượng bên trái thanh địa chỉ và cho phép lại.

Cần chú ý:

- Tránh bấm ⌘V trong cửa sổ điều khiển. Theo ghi chú tôi nhận được, dự án có một lỗi chưa đóng (issue #116) khiến ⌘V làm đơ toàn bộ bàn phím và chuột. Nếu bị đơ, tải lại trang.
- ⌘W, ⌘Q, ⌘Tab vẫn tác động lên Mac, không gửi sang Windows.
- Tôi không thấy tùy chọn đổi ⌘ thành Ctrl trong mã nguồn đã đọc.
- Nếu ⌃C hoặc fn + delete không ăn, bấm một lần vào màn hình Windows trong trang rồi thử lại.

> **Lưu ý:** Bảng phím này được suy ra từ mã nguồn của dự án, chưa được chạy thử đầy đủ, và tôi chưa tự kiểm tra issue #116 trên GitHub.

### 2.6. Chuyển file giữa Mac và Windows

- **Từ Mac sang Windows:** kéo thả file vào cửa sổ trình duyệt đang điều khiển. File được lưu vào thư mục **Downloads** của máy Windows (README cũng nhắc tới các đích Desktop và Clipboard cho tính năng kéo thả).
- **Từ Windows sang Mac:** kéo thả chỉ đi một chiều, nên chiều ngược lại dùng **Taildrop**, tính năng gửi file có sẵn trong Tailscale. Khi đang điều khiển Windows từ Mac:
  1. Trong cửa sổ điều khiển, bấm chuột phải vào file trên Windows.
  2. Chọn **Show more options → Send with Tailscale**.
  3. Chọn tên máy Mac của bạn trong danh sách.
  4. Trên Mac, file thường nằm trong thư mục **Downloads**.

Taildrop là tính năng của Tailscale chứ không phải của TailRemote, và chỉ gửi được giữa các máy cùng tài khoản trong tailnet.

### 2.7. Để dùng khi không ngồi cạnh máy host

- Máy host phải đang bật và không ngủ. Mac: *System Settings → Battery → Options* (hoặc *Energy* trên máy để bàn), bật *Prevent automatic sleeping on power adapter when the display is off* và cắm sạc. Windows: *Settings → System → Power → Sleep → Never* khi cắm sạc.
- Muốn mở khóa từ xa, bật **Remote Unlock** trong app.
- Trên Windows, để Tailscale vẫn kết nối khi chưa đăng nhập Windows (ví dụ sau khi máy khởi động lại), bật chế độ chạy không cần người dùng (unattended). Đăng nhập Windows bằng tài khoản mà bạn dùng với Tailscale, rồi chọn một trong hai cách:
  - **Không cần gõ lệnh:** bấm chuột phải vào biểu tượng Tailscale ở khay hệ thống (góc dưới bên phải), vào **Preferences** và bật **Run unattended**.
  - **Dùng lệnh:** mở PowerShell bình thường (không chọn *Run as administrator*) bằng chính tài khoản đó, rồi chạy lệnh sau. Lệnh chạy xong mà không in gì là thành công.

    ```powershell frame="none"
    tailscale set --unattended
    ```
- Windows báo `vdd=none` nghĩa là chưa cài màn hình ảo. Chỉ cần khi máy không gắn màn hình nào.

### 2.8. Khi gặp lỗi

| Hiện tượng | Cách xử lý |
| :--- | :--- |
| Không mở được URL | Chạy `tailscale status` trên cả hai máy, kiểm tra đã bật HTTPS Certificates chưa |
| Trang mở được nhưng kẹt ở "checking" | Giao diện web dùng `tcp:7443`, luồng WebRTC dùng UDP ngang hàng (`udp:*`). Cho phép cả hai từ máy xem tới host trong firewall và luật (grants/ACL) của Tailscale |
| Màn hình Mac đen hoặc không bấm được | Cấp lại hai quyền Screen Recording và Accessibility trong *System Settings → Privacy & Security*, rồi mở lại app |
| Giật, lag | Chạy `tailscale netcheck`. Nếu kết nối đi qua DERP (relay) thì sẽ chậm hơn kết nối trực tiếp |

### 2.9. An toàn

- Đừng chia sẻ URL có `?token=`, và đừng mở cổng 7443 ra internet.
- Theo `SKILL.md` của dự án, bản cài Windows được ký bằng tên một công ty khác với tên tác giả. Hãy chắc chắn bạn tải từ đúng trang Releases của repo trên GitHub.

### 2.10. Gỡ cài đặt khi không dùng nữa

Khi không dùng TailRemote nữa, bạn **không bắt buộc** phải xóa gì ở Tailscale. MagicDNS và HTTPS Certificates là thiết lập chung của cả tailnet, để nguyên thì không gây hại, nhất là khi bạn vẫn dùng Tailscale cho việc khác.

**Gỡ TailRemote:**

1. Tắt host trước khi gỡ:

   ```sh frame="none"
   tailremote stop
   ```

2. Gỡ ứng dụng. Trên Mac, kéo `TailRemote.app` ra khỏi Applications. Trên Windows, gỡ trong *Settings → Apps*; vì có dịch vụ (`service=installed`) nên hãy gỡ bằng trình gỡ cài đặt, không chỉ xóa thư mục.
3. Trên Mac, vào *System Settings → Privacy & Security* và xóa TailRemote khỏi **Screen Recording** và **Accessibility**.
4. Trên Windows, nếu lúc cài bạn đã cho phép qua Firewall thì kiểm tra và xóa luật đó. Nếu từng cài màn hình ảo (`vdd`) hoặc bật Remote Unlock, kiểm tra xem còn sót thành phần nào không.

**Thiết lập Tailscale có thể dọn (không bắt buộc):**

- **HTTPS Certificates:** vào lại [trang DNS](https://login.tailscale.com/admin/dns) và bấm **Disable HTTPS** để ngăn cấp chứng chỉ mới. Các tên đã ghi vào nhật ký chứng chỉ công khai thì **không xóa được**, kể cả khi tắt HTTPS. Điều này chỉ nghĩa là tên đó vẫn tra cứu được, không ảnh hưởng đến quyền truy cập vào máy bạn.
- **Run unattended trên Windows:** nếu không cần Tailscale kết nối trước khi đăng nhập nữa thì tắt trong *Preferences*.
- **Bỏ hẳn Tailscale:** gỡ app trên từng máy, rồi vào trang [Machines](https://login.tailscale.com/admin/machines) để xóa các máy khỏi tailnet.

> **Lưu ý:** README của dự án không có hướng dẫn gỡ cài đặt. Các bước trên là cách gỡ thông thường của macOS và Windows, tôi chưa chạy thử. Tôi cũng chưa biết trình gỡ có xóa hết dữ liệu cấu hình của TailRemote hay không, bạn có thể tự kiểm tra thư mục cấu hình sau khi gỡ.

## 3. Bên trong hoạt động thế nào

![Kiến trúc zero-relay: trình duyệt kết nối trực tiếp tới host macOS, Windows hoặc Omarchy bằng WebRTC trên đường hầm Tailscale hoặc LAN, không qua máy chủ đám mây](./architecture.svg)

Không có máy chủ trung gian: trình duyệt nối thẳng tới host bằng WebRTC (DTLS/SRTP), chạy trên đường hầm Tailscale hoặc mạng LAN. Để host nhỏ như vậy, tác giả tự viết lại nhiều thành phần thay vì dùng thư viện có sẵn:

- **TailRTC**: bộ WebRTC viết bằng C11, thay cho `libwebrtc` của Google (vài chục MB). Hỗ trợ mã hóa HEVC/H.264 bằng phần cứng (VideoToolbox, NVENC, AMF, QuickSync, VA-API), âm thanh Opus, kiểm soát tắc nghẽn và data channel.
- **Host không framework**: viết trực tiếp trên API của hệ điều hành (AppKit trên macOS, Win32/Direct2D trên Windows, Wayland và PipeWire trên Linux). Không WebView, không FFmpeg, không DLL đi kèm.
- **TailHTTP**: máy chủ HTTP/1.1 tự viết, thay cho FlyingFox, cpp-httplib và libmicrohttpd.
- **Dành cho cả chuột và cảm ứng**: trên điện thoại có con trỏ cục bộ mượt, nút điều khiển nổi, phím bổ trợ theo hệ điều hành, chế độ `Maxxing` và `Data Saver`, kéo thả tệp.
- **Màn hình ảo và mở khóa từ xa**: tạo màn hình HiDPI ảo trên Mac không màn hình, và có helper tùy chọn để mở khóa màn hình Lock hoặc trả lời hộp thoại UAC từ xa.

## 4. Benchmark của tác giả

![Biểu đồ benchmark 9 ứng dụng ở độ trễ mạng 240 ms: TailRemote đạt 53.2 fps, Moonlight 49.3, Parsec 45.8, RustDesk 33.4, Windows RDP 21.4, TeamViewer 13.5, Chrome Remote Desktop 12.6, AnyDesk 11.9, TightVNC 2.4](./benchmark.svg)

Bài thử chạy 9 ứng dụng qua đường truyền 9.500 km, độ trễ 240 ms (mục tiêu 60 fps). Theo biểu đồ, TailRemote đạt 53.2 fps và không bị đứng hình lần nào, Moonlight 49.3 fps, Parsec 45.8 fps; AnyDesk chỉ 11.9 fps với 69 lần đứng hình. README còn có các so sánh TailRTC với `libwebrtc` của Google, ví dụ độ trễ p99 ở 1440p120 HEVC là 11.7 ms so với 87.3 ms, và nhiều mục khác của TailHTTP.

Hãy đọc đây là số liệu do chính tác giả công bố, trên một cấu hình thử cụ thể (kết quả TailRTC đo trên Apple M3 Pro). Tác giả có đăng báo cáo đầy đủ và repo benchmark riêng để người khác tự chạy lại.

## 5. So với các lựa chọn khác

Theo bảng so sánh trong README (do tác giả tự viết), điểm khác biệt chính của TailRemote là xem được bằng trình duyệt mà không cần ứng dụng viewer, không phụ thuộc đám mây hay gói trả phí, host nhỏ hơn TeamViewer, AnyDesk, RustDesk, Parsec và Moonlight/Sunshine hàng chục lần, và có sẵn CLI cho AI agent.

## 6. Giới hạn cần biết

Chính README cũng thừa nhận một số điểm yếu:

- **Không hỗ trợ ngẫu nhiên người lạ:** cần Tailscale hoặc LAN/VPN, nên không hợp để hỗ trợ từ xa nhanh cho người không rành kỹ thuật như TeamViewer hay AnyDesk.
- **Chỉ tập trung màn hình desktop:** video 4:2:0 SDR, không có HDR, 4:4:4 hay truyền tay cầm game như Parsec và Moonlight.
- **Linux mới có Omarchy:** chỉ Arch Linux với Hyprland, hỗ trợ rộng hơn mới là kế hoạch tiếp theo. Host macOS yêu cầu Apple Silicon.
- **Ứng dụng iPad, Android và Steam** hiện đang ở giai đoạn thử nghiệm (TestFlight), còn trình duyệt thì dùng được ngay.
- **Giấy phép AGPL-3.0:** nếu bạn sửa mã và cung cấp dịch vụ qua mạng thì phải mở mã nguồn phần sửa đổi.
- **Không nhận pull request:** dự án là mã nguồn mở nhưng không mở đóng góp mã, PR bị đóng tự động. Bạn chỉ có thể báo lỗi, đề xuất qua Issues.

## 7. Ai nên thử

- Người đã dùng Tailscale và cần xem hay điều khiển máy ở nhà, máy văn phòng từ iPad, điện thoại hoặc máy khác.
- Người dùng Mac mini hoặc máy chủ không màn hình cần màn hình ảo HiDPI.
- Người muốn một giải pháp tự chủ: không tài khoản đám mây, mã nguồn công khai, tự kiểm tra được.

Thử bằng cách tải host cho hệ điều hành của bạn từ [trang release](https://github.com/LewisOrton/tailremote/releases/latest), xem thêm tại [tailremote.com](https://tailremote.com) và [tài liệu](https://tailremote.com/docs).
