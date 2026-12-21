---
title: "RustDesk: remote desktop mã nguồn mở, chép file qua lại giữa Mac và Windows rất tiện"
description: "RustDesk là phần mềm điều khiển máy tính từ xa mã nguồn mở viết bằng Rust, có thể tự dựng máy chủ riêng. Bài này giới thiệu cách cài trên Mac và Windows, chuyển file hai chiều, kết nối khi dùng chung Tailscale và những điều cần biết."
pubDate: 2026-12-19
category: 'Open Source'
cover: ./cover.jpg
---

[RustDesk](https://github.com/rustdesk/rustdesk) là phần mềm remote desktop mã nguồn mở viết bằng Rust, thường được nhắc đến như lựa chọn thay thế cho TeamViewer và AnyDesk. Trang chủ [rustdesk.com](https://rustdesk.com/) giới thiệu nó là *The Fast Open-Source Remote Access and Support Software*. Điểm tôi thấy đáng dùng nhất là **chép file qua lại giữa Mac và Windows rất thuận tiện**, nên bài này tập trung vào cách dùng giữa hai hệ điều hành đó, kèm phần kết nối qua Tailscale.

Tính đến ngày 19/12/2026, repo có khoảng 136.600 sao, giấy phép AGPL-3.0. Bản phát hành mới nhất là 1.5.5 (08/12/2026). Client chạy trên Windows, macOS, Linux, Android, iOS (iOS không thể bị điều khiển từ xa) và web.

> **Lưu ý:** Tôi tổng hợp bài này từ README, tài liệu chính thức và trải nghiệm dùng thực tế giữa Mac và Windows. Chỗ nào tài liệu không nói rõ, tôi ghi chú là chưa xác nhận.

![Ảnh giới thiệu của RustDesk: điều khiển một máy tính từ cửa sổ app trên Mac, từ trình duyệt web và từ điện thoại](./cover.jpg)

## 1. Vì sao chọn RustDesk

- **Dùng được ngay, không cần cấu hình.** README mô tả "works out of the box with no configuration required". Cài client lên hai máy là kết nối được, không phải dựng máy chủ nào. RustDesk dùng sẵn máy chủ trung gian (rendezvous/relay) của họ để hai máy tìm thấy nhau.
- **Có thể tự dựng máy chủ riêng, nhưng không bắt buộc.** Việc này chỉ dành cho ai muốn thay máy chủ trung gian của RustDesk bằng máy chủ của mình, gồm `hbbs` (máy chủ ID/rendezvous) và `hbbr` (máy chủ relay), để dữ liệu kết nối không đi qua bên thứ ba. Tài liệu khuyên dùng Docker để cài bản OSS miễn phí. Nếu bạn chỉ điều khiển máy của mình, nhất là khi đã nối hai máy bằng Tailscale (xem bảng so sánh bên dưới), thì không cần làm gì với phần này.
- **Nhiều nền tảng**, gồm cả di động và web, nên hợp với người dùng lẫn Mac và Windows.
- **Có chuyển file tích hợp sẵn** giữa hai máy trong cùng một phiên điều khiển.

### Ba cách kết nối: máy chủ mặc định, Tailscale hay tự host

RustDesk cần một nơi để hai máy "tìm thấy nhau" khi bạn nhập ID. Có ba cách, và **bạn không cần làm cả ba**:

![So sánh ba cách kết nối RustDesk: A là máy chủ mặc định của RustDesk, B thêm Tailscale, C tự dựng máy chủ riêng hbbs và hbbr](./so-do-ket-noi.svg)

| | A. Máy chủ mặc định | B. Thêm Tailscale | C. Tự host |
| :--- | :--- | :--- | :--- |
| Cần cài thêm | Không | Tailscale trên cả hai máy | Máy chủ chạy `hbbs` và `hbbr` (Docker hoặc script), rồi nhập địa chỉ và Key vào client |
| Ai chạy "người dẫn đường" | RustDesk (máy chủ công cộng miễn phí) | Tailscale (kể cả khi hai máy khác mạng). Khi tôi kiểm tra, RustDesk nối tới địa chỉ Tailscale của máy kia chứ không qua máy chủ RustDesk (xem mục 4.3) | Bạn |
| Phù hợp | Dùng nhanh, cá nhân | Muốn hai máy của mình nằm chung một mạng riêng, không mở port | Công ty hoặc người cần kiểm soát dữ liệu, thêm quản lý nhiều người |
| Chi phí | Miễn phí | Tailscale có gói miễn phí cho cá nhân (tôi chưa kiểm tra lại giới hạn) | Bản OSS miễn phí, bản Server Pro tính phí (xem mục Giá bên dưới) |

Cách hoạt động ở cả A và C, theo tài liệu tự host của RustDesk: máy chủ ID (`hbbs`) giúp hai máy cố gắng **nối thẳng với nhau** (hole punching). Tài liệu viết rằng "trong đa số trường hợp, hole punching thành công và máy chủ relay không bao giờ được dùng". Chỉ khi nối thẳng thất bại thì lưu lượng mới đi vòng qua máy chủ relay (`hbbr`).

Để dùng máy chủ tự host, mỗi client cần điền **ID Server** (địa chỉ `hbbs`) và **Key** (khoá công khai để mã hoá kết nối) trong *Settings → Network*. Ô Relay Server thường là tuỳ chọn. Các cổng cần mở tối thiểu là TCP 21115, TCP/UDP 21116 và TCP 21117.

Vì vậy, nếu chỉ điều khiển máy của mình, cách A là đủ. Tài liệu còn có cách dùng **địa chỉ IP trực tiếp** không qua máy chủ nào (mặc định tắt, phải bật trên máy được điều khiển), nhưng FAQ ghi rõ cách này kết nối **không mã hoá**, nên bài không khuyên dùng.

> **Lưu ý:** RustDesk không có tài liệu chính thức nói về Tailscale. Tôi dùng cách B bằng cách nhập ID như bình thường, và đã kiểm tra đường đi của một phiên thực tế ở mục 4.3. Trang tài liệu chính ghi kết nối P2P có mã hoá đầu cuối dựa trên NaCl ("P2P connection with end-to-end encryption based on NaCl"), còn kết nối bằng IP trực tiếp thì FAQ ghi là không mã hoá. Tài liệu cũng không nói rõ máy chủ relay có đọc được nội dung các phiên đi vòng qua nó hay không, nên tôi không khẳng định gì về chuyện đó.

Cách B được trình bày chi tiết ở mục 4.

### Giá

**Dùng client để điều khiển máy của mình là miễn phí.** Bảng giá dưới đây không áp dụng cho việc đó. Theo trang giá, nó chỉ dành cho ai tự dựng máy chủ riêng (RustDesk Server Pro) và cần thêm tính năng quản lý như nhiều người dùng, quản lý thiết bị tập trung, SSO. Nếu bạn không tự dựng máy chủ thì có thể bỏ qua cả mục này:

| Gói | Giá (thanh toán theo năm) | Ghi chú |
| :--- | :--- | :--- |
| Free | 0 USD | Máy chủ tự dựng, hiển thị trạng thái online, hỗ trợ cộng đồng |
| Individual | 11,88 USD/tháng | 1 người dùng đăng nhập, 20 thiết bị quản lý, không giới hạn kết nối đồng thời |
| Basic | 23,88 USD/tháng | 10 người dùng đăng nhập, 100 thiết bị quản lý, thêm SSO (OIDC), LDAP, tạo client tùy chỉnh |

Ngoài ra còn hai gói Customized: bản đầu tính thêm 1,20 USD mỗi người dùng và 0,12 USD mỗi thiết bị, bản Customized V2 giới hạn số kết nối đồng thời và tính thêm 24 USD mỗi kết nối. Giá trên trang giá đều thanh toán theo năm. Trang giá không nói rõ điều khoản dùng client cho mục đích cá nhân hay thương mại, nên nếu dùng trong công ty hãy tự đọc kỹ giấy phép AGPL-3.0.

## 2. Cài đặt

### 2.1. Tải về

Tải bản cài từ [trang Releases trên GitHub](https://github.com/rustdesk/rustdesk/releases) (hoặc từ rustdesk.com): file `.dmg` cho Mac, file `.exe` cho Windows. Chỉ tải từ nguồn chính thức vì đây là phần mềm có quyền điều khiển máy.

Trên Windows có thể cài im lặng bằng cách chạy file cài đặt kèm tham số `--silent-install`:

```powershell frame="none"
<file-cài-đặt>.exe --silent-install
```

### 2.2. Mac: cấp quyền

Cài RustDesk từ file `.dmg` vào Applications. Nếu cài đặt bị chặn, chọn cho phép ứng dụng từ "App Store and identified developers". Sau đó cấp 3 quyền trong *System Settings → Privacy & Security*:

| Quyền | Để làm gì |
| :--- | :--- |
| Accessibility | Cho RustDesk điều khiển bàn phím và chuột |
| Screen Recording | Cho RustDesk chụp màn hình |
| Input Monitoring | Cần trên các bản macOS mới nếu việc bắt phím cục bộ vẫn lỗi |

Nếu quyền không có tác dụng, khởi động lại máy. Tài liệu còn liệt kê cách đặt lại quyền bằng dòng lệnh, trong nhóm các cách thử thêm khi những cách khác không được:

```sh frame="none"
tccutil reset ScreenCapture com.carriez.RustDesk
tccutil reset Accessibility com.carriez.RustDesk
```

### 2.3. Lấy ID và mật khẩu

Mở RustDesk trên máy cần điều khiển, bạn sẽ thấy một ID và mật khẩu tạm. Trên máy kia, nhập ID đó vào ô kết nối. Muốn truy cập thường xuyên mà không phải hỏi mật khẩu mỗi lần, đặt mật khẩu cố định trong mục *Security* (tài liệu ghi mục này gồm các tuỳ chọn về mật khẩu). Với dòng lệnh, tham số `--password` dùng để đặt mật khẩu cố định. Nhãn chính xác của từng nút trong giao diện tôi chưa xác nhận.

## 3. Chuyển file giữa Mac và Windows

Đây là phần tôi thích nhất. Khi đang điều khiển máy kia, bạn **copy và paste file trực tiếp giữa cửa sổ Mac và cửa sổ Windows**: chọn file ở máy này, bấm copy (`Cmd+C` trên Mac, `Ctrl+C` trên Windows), rồi sang máy kia bấm paste vào thư mục muốn lưu. Chiều nào cũng làm được, không cần mở cửa sổ hay công cụ riêng.

Việc kéo thả file giữa hai máy thì tôi chưa thử nên chưa xác nhận được.

### Phím tắt khi Mac điều khiển Windows

Phần này tôi thử trực tiếp, vì tài liệu của RustDesk không nói gì về chuyện này:

| Việc cần làm | Phím trên Mac | Kết quả |
| :--- | :--- | :--- |
| Xoá file trong Explorer của Windows | `fn` + `delete` | Xoá được |
| Copy, paste | `Cmd+C`, `Cmd+V` | Dùng bình thường, không cần đổi sang `Ctrl` |

Lý do cần `fn`: phím "delete" trên bàn phím Mac thực ra là Backspace, còn Explorer trên Windows xoá file bằng phím Delete. Trên Mac, `fn` + `delete` mới ra phím Delete (xoá tới), và RustDesk chuyển phím này sang Windows đúng. Nếu bấm `delete` đơn lẻ thì file không bị xoá.

Cũng nên biết, nếu bàn phím gõ không ăn: trong tài liệu và các issue trên GitHub, cách khắc phục được nhắc tới là đổi *Keyboard mode* (Map, Translate, Legacy) hoặc chọn `Input source 2` ở biểu tượng bàn phím trên thanh công cụ, và kiểm tra lại quyền Accessibility và Input Monitoring ở mục 2.2. Tôi chưa phải đổi các tuỳ chọn này nên không rõ tác dụng cụ thể.

## 4. Kết nối qua Tailscale

### 4.1. Tailscale để làm gì

Tailscale tạo một **mạng riêng ảo** (dựa trên WireGuard) nối hai máy của bạn, như thể chúng đang cắm chung một mạng LAN. Mỗi máy có một địa chỉ riêng dạng `100.x`, và không cần mở port hay chỉnh router. Nhờ vậy, khi bạn ngồi ở nhà vẫn vào được máy ở công ty bằng RustDesk: Tailscale lo phần đường truyền riêng giữa hai máy, RustDesk chạy bên trên để hiển thị màn hình và điều khiển.

![Sơ đồ hệ thống: máy ở nhà và máy công ty đều cài Tailscale cùng tài khoản để nối vào mạng riêng ảo, RustDesk chạy bên trên để điều khiển; nếu không có Tailscale thì RustDesk vẫn kết nối được qua máy chủ mặc định](./so-do.svg)

Cần cài gì, và để làm gì:

| Cài | Trên máy nào | Để làm gì |
| :--- | :--- | :--- |
| **Tailscale** (cùng tài khoản) | Cả máy ở nhà và máy công ty | Nối hai máy vào một mạng riêng ảo, mã hóa, không cần mở port hay chỉnh router |
| **RustDesk** | Cả hai máy | Hiển thị màn hình, điều khiển chuột phím và chuyển file giữa hai máy |

Bản thân RustDesk vẫn tự kết nối được qua máy chủ trung gian mà không cần Tailscale. Theo tài liệu tự host của RustDesk, kể cả khi không có Tailscale, hai máy thường vẫn nối thẳng với nhau và relay hiếm khi được dùng. Tailscale là lớp thêm để hai máy nằm chung một mạng riêng, nên có thể kết nối cả khi hai máy khác mạng mà không phải mở port. Ý này cũng khớp với phần mô tả video hướng dẫn RustDesk và Tailscale của kênh [ReviewOS](https://www.youtube.com/watch?v=1aTOPqAPCOo), mô tả Tailscale là mạng riêng ảo bảo mật không cần mở port. Tôi mới đọc phần mô tả, chưa xem được nội dung video.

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

> **Lưu ý:** Đây là cách tôi đã dùng thực tế giữa một máy Mac và một máy Windows. RustDesk không có tài liệu chính thức nói về Tailscale, nên đừng coi đây là cách đảm bảo mã hóa thêm.

### 4.3. Kiểm tra RustDesk đang đi đường nào

Để biết lưu lượng có thật sự đi qua Tailscale hay không, tôi chạy lệnh sau trên Mac trong lúc đang điều khiển máy Windows:

```sh frame="none"
lsof -i -n -P | grep -i rustdesk
```

Kết quả (địa chỉ là địa chỉ Tailscale của hai máy):

```text frame="none"
RustDesk  63674 raymond  20u  IPv4 ...  TCP 100.66.178.73:53458->100.97.151.14:21118 (ESTABLISHED)
```

Cách đọc: `100.66.178.73` là địa chỉ Tailscale của Mac, `100.97.151.14` là địa chỉ Tailscale của máy Windows. Nghĩa là trong phiên này, RustDesk trên Mac mở một kết nối TCP **thẳng tới địa chỉ Tailscale của máy Windows, cổng 21118**, và dòng kết nối này không đi qua IP công cộng nào. Nói cách khác, lưu lượng chạy trong đường hầm Tailscale.

Đoạn trên chỉ cho biết RustDesk nối tới địa chỉ Tailscale của máy kia. Còn đường đi bên dưới của Tailscale thì xem bằng lệnh:

```sh frame="none"
tailscale status
```

Kết quả dòng của máy Windows (đã bỏ tên tài khoản):

```text frame="none"
100.97.151.14  dqm-win  windows  active; direct 172.29.18.96:41641, tx 4211568 rx 36760364
```

Chữ **`direct`** nghĩa là hai máy nối trực tiếp với nhau qua đường hầm WireGuard của Tailscale. Nếu phải đi vòng qua máy chủ relay của Tailscale thì dòng này sẽ ghi `relay "tên-vùng"`. Địa chỉ `172.29.x.x` là một địa chỉ mạng riêng, tức là Mac đang tìm thấy máy Windows qua một đường riêng chứ không phải qua Internet công cộng. Hai con số `tx` và `rx` là số byte đã gửi và nhận từ lúc nối, và `rx` lớn hơn `tx` nhiều lần, phù hợp với việc Mac nhận hình ảnh màn hình từ Windows.

Cần phân biệt hai loại máy chủ của Tailscale: máy chủ điều phối chỉ lo đăng nhập và trao đổi khoá, không nhận lưu lượng của bạn; máy chủ relay (DERP) chỉ được dùng khi hai máy không nối thẳng được. Phần mô tả này là hiểu biết chung của tôi về Tailscale, tôi chưa đối chiếu lại với tài liệu chính thức.

Cần hiểu đúng giới hạn của phép đo này:

- Đây là một lần đo, trên một cặp máy, nên nó cho biết điều gì xảy ra trong phiên đó chứ chưa phải quy tắc chung của RustDesk.
- Lệnh chỉ cho thấy kết nối đang mở tại thời điểm chạy. Việc RustDesk có liên hệ máy chủ ID của RustDesk trước đó để tìm máy hay không thì kết quả này không cho biết.
- Tài liệu RustDesk mô tả cổng `21118` là cổng WebSocket của `hbbs` khi tự host. Vì sao phiên này dùng cổng đó thì tôi chưa xác nhận được.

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

- **Một số chi tiết chưa xác nhận.** Gồm việc kéo thả file và việc chạy trước khi đăng nhập Windows, như đã ghi ở trên.
- **Giấy phép AGPL-3.0.** Nếu bạn sửa mã và cung cấp dịch vụ qua mạng thì phải công khai phần sửa đổi.
- **Bản Pro tính phí.** Các tính năng quản trị như SSO, LDAP, quản lý thiết bị nằm ở gói Server Pro trả theo năm.
- **Lạm dụng.** README có cảnh báo nhà phát triển không ủng hộ việc dùng phần mềm để truy cập trái phép. Chỉ dùng với máy bạn có quyền điều khiển.

## 7. Ai nên dùng

- Người cần chép file qua lại giữa Mac và Windows trong lúc điều khiển từ xa, không muốn dùng thêm công cụ phụ.
- Người đã dùng Tailscale và muốn kết nối thẳng giữa hai máy, không qua máy chủ của bên thứ ba.
- Người muốn tự dựng máy chủ riêng (không bắt buộc) để toàn quyền kiểm soát dữ liệu.

Thử bằng cách tải bản cài tại [trang Releases](https://github.com/rustdesk/rustdesk/releases). Xem thêm tài liệu tại [rustdesk.com/docs](https://rustdesk.com/docs/en/).
