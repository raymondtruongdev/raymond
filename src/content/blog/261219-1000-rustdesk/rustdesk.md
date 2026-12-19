---
title: "RustDesk: remote desktop mã nguồn mở, chép file qua lại giữa Mac và Windows rất tiện"
description: "RustDesk là phần mềm điều khiển máy tính từ xa mã nguồn mở viết bằng Rust, có thể tự dựng máy chủ riêng. Bài này giới thiệu cách cài trên Mac và Windows, chuyển file hai chiều, kết nối khi dùng chung Tailscale và những điều cần biết."
pubDate: 2026-12-19
category: 'Open Source'
cover: ./cover.jpg
---

[RustDesk](https://github.com/rustdesk/rustdesk) là phần mềm remote desktop mã nguồn mở viết bằng Rust, thường được nhắc đến như lựa chọn thay thế cho TeamViewer và AnyDesk. Trang chủ [rustdesk.com](https://rustdesk.com/) giới thiệu nó là *the fast open-source remote access and support software*. Điểm tôi thấy đáng dùng nhất là **chép file qua lại giữa Mac và Windows rất thuận tiện**, nên bài này tập trung vào cách dùng giữa hai hệ điều hành đó, kèm phần kết nối qua Tailscale.

Tính đến ngày 19/12/2026, repo có khoảng 136.000 sao, tạo từ tháng 9/2020, giấy phép AGPL-3.0. Bản phát hành mới nhất là 1.5.5 (08/12/2026). Client chạy trên Windows, macOS, Linux, Android, iOS (iOS chỉ để điều khiển máy khác, không bị điều khiển từ xa) và web.

> **Lưu ý:** Tôi tổng hợp bài này từ README, tài liệu chính thức và trải nghiệm dùng thực tế giữa Mac và Windows. Chỗ nào tài liệu không nói rõ, tôi ghi chú là chưa xác nhận.

![Ảnh giới thiệu của RustDesk: điều khiển một máy tính từ cửa sổ app trên Mac, từ trình duyệt web và từ điện thoại](./cover.jpg)

## 1. Vì sao chọn RustDesk

- **Dùng được ngay, không cần cấu hình.** README mô tả "works out of the box with no configuration required". Bạn có thể dùng máy chủ trung gian (rendezvous/relay) có sẵn của RustDesk.
- **Tự chủ dữ liệu.** Nếu muốn, bạn tự dựng máy chủ riêng gồm hai thành phần `hbbs` (máy chủ ID/rendezvous) và `hbbr` (máy chủ relay). Tài liệu khuyên dùng Docker để cài bản OSS miễn phí.
- **Nhiều nền tảng**, gồm cả di động và web, nên hợp với người dùng lẫn Mac và Windows.
- **Có chuyển file tích hợp sẵn** giữa hai máy trong cùng một phiên điều khiển.

### Giá

Bản client là mã nguồn mở. Trang giá nói rõ giá chỉ áp dụng cho **máy chủ tự host (RustDesk Server Pro)**, không phải thuê bao SaaS:

| Gói | Giá (thanh toán theo năm) | Ghi chú |
| :--- | :--- | :--- |
| Free | 0 USD | Tự host, mã nguồn mở, hỗ trợ cộng đồng |
| Individual | 11,88 USD/tháng | 1 người dùng đăng nhập, 20 thiết bị quản lý |
| Basic | 23,88 USD/tháng | 10 người dùng, 100 thiết bị, thêm SSO (OIDC), LDAP, tạo client tùy chỉnh |

Ngoài ra còn hai gói Customized tính thêm theo người dùng, thiết bị hoặc kết nối đồng thời. Trang giá không nói rõ điều khoản dùng client cho mục đích cá nhân hay thương mại, nên nếu dùng trong công ty hãy tự đọc kỹ giấy phép AGPL-3.0.

## 2. Cài đặt

### 2.1. Tải về

Tải bản cài từ [trang Releases trên GitHub](https://github.com/rustdesk/rustdesk/releases) (hoặc từ rustdesk.com): file `.dmg` cho Mac, file `.exe` cho Windows. Chỉ tải từ nguồn chính thức vì đây là phần mềm có quyền điều khiển máy.

Trên Windows có thể cài im lặng:

```powershell frame="none"
rustdesk.exe --silent-install
```

### 2.2. Mac: cấp quyền

Cài RustDesk từ file `.dmg` vào Applications. Nếu cài đặt bị chặn, chọn cho phép ứng dụng từ "App Store and identified developers". Sau đó cấp 3 quyền trong *System Settings → Privacy & Security*:

| Quyền | Để làm gì |
| :--- | :--- |
| Accessibility | Cho RustDesk điều khiển bàn phím và chuột |
| Screen Recording | Cho RustDesk chụp màn hình |
| Input Monitoring | Cần trên các bản macOS mới nếu việc bắt phím cục bộ vẫn lỗi |

Nếu quyền không có tác dụng, khởi động lại máy. Có thể đặt lại quyền bằng:

```sh frame="none"
tccutil reset ScreenCapture com.carriez.RustDesk
tccutil reset Accessibility com.carriez.RustDesk
```

### 2.3. Lấy ID và mật khẩu

Mở RustDesk trên máy cần điều khiển, bạn sẽ thấy một ID và mật khẩu tạm. Trên máy kia, nhập ID đó vào ô kết nối. Muốn truy cập thường xuyên mà không phải hỏi mật khẩu mỗi lần, đặt mật khẩu cố định trong mục *Security → Password*. Tài liệu có nhắc tới tuỳ chọn `use-permanent-password`, còn nhãn chính xác trong giao diện tôi chưa xác nhận.

## 3. Chuyển file giữa Mac và Windows

Đây là phần tôi thích nhất. Trong một phiên kết nối, RustDesk mở được một cửa sổ chuyển file hai ngăn: bên trái là máy của bạn (Local Computer), bên phải là máy được điều khiển (Remote Computer).

![Cửa sổ File Transfer của RustDesk: bên trái là máy Mac (Local Computer), bên phải là máy Windows (Remote Computer), có nút Send và Receive, bên phải là danh sách file đang chuyển](./file-transfer.jpg)

Cách dùng như trong ảnh:

1. Kết nối từ Mac sang Windows (hoặc ngược lại), rồi mở **File Transfer** của phiên đó.
2. Ở ngăn bên trái duyệt tới file trên máy của bạn, ở ngăn bên phải duyệt tới thư mục đích trên máy kia.
3. Chọn file rồi bấm **Send** để gửi sang máy kia, hoặc chọn file ở ngăn bên phải rồi bấm **Receive** để lấy về máy mình.
4. Theo dõi tiến độ ở cột bên phải.

Vì có Send và Receive ở cùng một cửa sổ nên chiều nào cũng làm được, không cần thêm công cụ như Taildrop. Muốn mở thẳng cửa sổ này từ dòng lệnh thì dùng `--file-transfer <ID hoặc IP>` (tôi chỉ thấy tham số này trong tóm tắt FAQ của dự án).

Có hai chi tiết tôi chưa xác nhận được trong tài liệu: nhãn chính xác của nút File Transfer trên thanh công cụ phiên bản desktop mới nhất, và việc kéo thả hay copy-paste file trực tiếp giữa hai máy. Ảnh trên là ảnh minh họa của repo, giao diện bản mới có thể khác đôi chút. Máy được điều khiển cũng cần bật quyền nhận file: cài đặt `enable-file-transfer` nằm trong *Security → Permissions*, mặc định là bật.

## 4. Kết nối qua Tailscale

### 4.1. Tailscale để làm gì

Tailscale tạo một **mạng riêng ảo** (dựa trên WireGuard) nối hai máy của bạn, như thể chúng đang cắm chung một mạng LAN. Mỗi máy có một địa chỉ riêng dạng `100.x`, và không cần mở port hay chỉnh router. Nhờ vậy, khi bạn ngồi ở nhà vẫn vào được máy ở công ty bằng RustDesk: Tailscale lo phần đường truyền riêng giữa hai máy, RustDesk chạy bên trên để hiển thị màn hình và điều khiển.

![Sơ đồ hệ thống: máy ở nhà và máy công ty đều cài Tailscale cùng tài khoản để nối vào mạng riêng ảo, RustDesk chạy bên trên để điều khiển; nếu không có Tailscale thì RustDesk đi qua máy chủ trung gian](./so-do.svg)

Cần cài gì, và để làm gì:

| Cài | Trên máy nào | Để làm gì |
| :--- | :--- | :--- |
| **Tailscale** (cùng tài khoản) | Cả máy ở nhà và máy công ty | Nối hai máy vào một mạng riêng ảo, mã hóa, không cần mở port hay chỉnh router |
| **RustDesk** | Cả hai máy | Hiển thị màn hình, điều khiển chuột phím và chuyển file giữa hai máy |

Bản thân RustDesk vẫn tự kết nối được qua máy chủ trung gian mà không cần Tailscale. Tailscale là lớp thêm để đường truyền riêng tư và trực tiếp hơn, và để không phụ thuộc vào máy chủ công cộng. Ý này cũng khớp với phần mô tả video hướng dẫn RustDesk và Tailscale của kênh [ReviewOS](https://www.youtube.com/watch?v=1aTOPqAPCOo), mô tả Tailscale là mạng riêng ảo bảo mật không cần mở port. Tôi mới đọc phần mô tả, chưa xem được nội dung video.

Nếu định dùng cho **máy công ty**, hãy nhớ:

- Máy công ty phải đang bật, không ngủ, và Tailscale đang ở trạng thái Connected (xem mục 5).
- Hai máy phải đăng nhập Tailscale cùng một tài khoản.
- Máy công ty thường có chính sách IT. Hãy xin phép IT trước khi cài Tailscale và RustDesk, vì có thể vi phạm quy định bảo mật của công ty.

### 4.2. Các bước kết nối

Dùng chung với Tailscale không cần cấu hình cổng hay bật thêm tuỳ chọn nào trong RustDesk:

1. Cài Tailscale và đăng nhập **cùng một tài khoản** (cùng tailnet) trên cả hai máy.
2. Kiểm tra cả hai máy đều ở trạng thái **Connected**.
3. Mở RustDesk và kết nối như bình thường: nhập ID của máy kia, rồi nhập mật khẩu.

Chỉ vậy là kết nối được, kể cả chuyển file ở mục 3.

> **Lưu ý:** Đây là cách tôi đã dùng thực tế giữa một máy Mac và một máy Windows. RustDesk không có tài liệu chính thức nói về Tailscale. Tôi cũng chưa kiểm tra xem lưu lượng của RustDesk có thật sự đi qua đường hầm Tailscale hay không, nên đừng coi đây là cách đảm bảo mã hóa thêm.

## 5. Để dùng khi không ngồi cạnh máy

Các bước sau áp dụng cho máy được điều khiển, dù bạn dùng RustDesk hay công cụ nào:

- Máy phải đang bật và không ngủ. Mac: *System Settings → Battery → Options* (hoặc *Energy* trên máy để bàn), bật *Prevent automatic sleeping on power adapter when the display is off* và cắm sạc. Windows: *Settings → System → Power → Sleep → Never* khi cắm sạc.
- Trên Windows, để **Tailscale** vẫn kết nối khi chưa đăng nhập Windows (ví dụ sau khi máy khởi động lại), bật chế độ chạy không cần người dùng (unattended). Đăng nhập Windows bằng tài khoản mà bạn dùng với Tailscale, rồi chọn một trong hai cách:
  - **Không cần gõ lệnh:** bấm chuột phải vào biểu tượng Tailscale ở khay hệ thống (góc dưới bên phải), vào **Preferences** và bật **Run unattended**.
  - **Dùng lệnh:** mở PowerShell bình thường (không chọn *Run as administrator*) bằng chính tài khoản đó, rồi chạy lệnh sau. Lệnh chạy xong mà không in gì là thành công.

    ```powershell frame="none"
    tailscale set --unattended
    ```

Phần này chỉ giữ cho **Tailscale** kết nối trước khi đăng nhập. Việc bản thân RustDesk có chạy ở màn hình khóa hoặc trước khi đăng nhập hay không, tôi chưa xác nhận được trong tài liệu. Hãy tự thử bằng cách khởi động lại máy host và kiểm tra từ máy kia.

## 6. Giới hạn cần biết

- **Một số chi tiết chưa xác nhận.** Gồm nhãn nút File Transfer trên bản mới, kéo thả file, và việc chạy trước khi đăng nhập Windows, như đã ghi ở trên.
- **Giấy phép AGPL-3.0.** Nếu bạn sửa mã và cung cấp dịch vụ qua mạng thì phải công khai phần sửa đổi.
- **Bản Pro tính phí.** Các tính năng quản trị như SSO, LDAP, quản lý thiết bị nằm ở gói Server Pro trả theo năm.
- **Lạm dụng.** README có cảnh báo nhà phát triển không ủng hộ việc dùng phần mềm để truy cập trái phép. Chỉ dùng với máy bạn có quyền điều khiển.

## 7. Ai nên dùng

- Người cần chép file qua lại giữa Mac và Windows trong lúc điều khiển từ xa, không muốn dùng thêm công cụ phụ.
- Người đã dùng Tailscale và muốn kết nối thẳng giữa hai máy, không qua máy chủ của bên thứ ba.
- Người muốn tự dựng máy chủ riêng để toàn quyền kiểm soát dữ liệu.

Thử bằng cách tải bản cài tại [trang Releases](https://github.com/rustdesk/rustdesk/releases). Xem thêm tài liệu tại [rustdesk.com/docs](https://rustdesk.com/docs/en/).
