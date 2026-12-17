---
title: "Vela Maps: bản đồ và dẫn đường cho Android không cần Google Play"
description: "Vela Maps là app bản đồ mã nguồn mở cho Android, chạy được trên máy không có Google Play Services như GrapheneOS. Bản đồ lấy từ dữ liệu mở, còn tìm kiếm, giờ mở cửa và kẹt xe vẫn hỏi Google nhưng ẩn danh, không cần tài khoản."
pubDate: 2026-12-17
category: 'Open Source'
cover: ./cover.jpg
---

[Vela Maps](https://github.com/PimpinPumpkin/Vela) là app bản đồ và dẫn đường từng chặng (turn-by-turn) cho Android, mã nguồn mở theo giấy phép GPL-3.0. Tác giả tóm tắt nó bằng một câu: *Vela với Google Maps giống như NewPipe với YouTube*. Nghĩa là bạn vẫn dùng được phần tốt nhất của Google Maps, như tìm kiếm, đánh giá, giờ mở cửa và tình trạng kẹt xe, mà không cần tài khoản Google, không cần Google Play Services và không có dòng code nào của Google trong máy.

Dự án ra đời giữa tháng 6/2026 và đến nay (17/12/2026) đã có hơn 3.000 sao trên GitHub. App viết bằng Kotlin, giao diện Jetpack Compose, vẽ bản đồ bằng MapLibre. Bản ổn định mới nhất là v0.5.3424, phát hành ngày 15/12/2026.

> **Lưu ý:** Vela vẫn đang ở giai đoạn beta, nên bạn có thể gặp lỗi. Gặp lỗi thì mở issue trên GitHub theo mẫu có sẵn.

## 1. Vela giải quyết vấn đề gì

Ai dùng điện thoại đã gỡ Google (degoogled), như GrapheneOS, đều gặp cùng một chuyện: Google Maps không chạy được vì thiếu Play Services. Các app bản đồ mở như OsmAnd hay Organic Maps thì chạy tốt, nhưng dữ liệu mở còn thua Google xa ở mấy thứ người ta cần hằng ngày: tìm quán, xem giờ mở cửa, đọc đánh giá và tránh kẹt xe.

Vela chọn cách lai:

- **Phần bản đồ dùng dữ liệu mở.** Đường phố, nhãn và số nhà lấy từ OpenStreetMap. Các địa điểm vẽ trên bản đồ (quán ăn, cửa hàng…) lấy từ Overture Maps và AllThePlaces. Tác giả gọi chung là **Vela data**: dữ liệu được đóng sẵn thành tile trong repo và tải về từ trang release.
- **Chỉ hỏi Google những gì Google làm tốt nhất.** Khi bạn tìm kiếm, bấm vào một địa điểm hoặc hỏi đường, chính điện thoại của bạn gọi các endpoint web công khai của Google, giống một trình duyệt chưa đăng nhập. Không có tài khoản, không có API key, và không có máy chủ trung gian nào của Vela.

Giao diện được làm giống Google Maps có chủ đích, kể cả bảng màu và font Google Sans Flex, để người chuyển sang không phải học lại. Tuy vậy, Vela không phải một lớp vỏ bọc Google Maps: nó là app Android gốc tự vẽ bản đồ.

## 2. Tính năng chính

![Năm màn hình của Vela Maps: dẫn đường, bản đồ, thông tin địa điểm, chọn tuyến và tìm kiếm](./screens-navigation.jpg)

1. **Tuyến đường và tình trạng giao thông từ Google.** Tuyến lái xe chính là tuyến Google sẽ chỉ cho bạn, có tính cả kẹt xe và đường bị chặn. Mỗi phương án hiện thời gian bằng màu xanh, vàng hoặc đỏ. Khi dẫn đường có sơ đồ làn, biển số đường cao tốc, đồng hồ tốc độ kèm tốc độ giới hạn, và gợi ý tuyến nhanh hơn khi phía trước bắt đầu kẹt.
2. **Thông tin địa điểm.** Bấm vào một địa điểm, Vela hỏi Google những thứ dữ liệu mở còn thiếu: giờ mở cửa (kể cả ngày lễ), đánh giá có ô tìm kiếm, ảnh, số điện thoại, website, và cảnh báo nếu nơi đó sẽ đóng cửa lúc bạn tới.
3. **Bản đồ và dẫn đường offline.** Tải về một bang, một quốc gia hoặc chỉ vùng đang xem. Bản đồ, địa điểm, địa chỉ và dẫn đường đều chạy được khi không có sóng; lúc đó tuyến đường được tính ngay trên điện thoại.
4. **Vela Voice.** Giọng đọc chỉ đường là một mô hình neural chạy trên máy. Micro tìm kiếm cũng chuyển giọng nói thành chữ ngay trên máy, nên không có gì bạn nói bị gửi tới dịch vụ nhận dạng giọng nói.
5. **Ra lệnh bằng câu tự nhiên.** Gõ hoặc nói "take me home", "nearest pharmacy", "what's my ETA"… ô tìm kiếm hiểu đó là hành động chứ không chỉ là từ khóa.
6. **Street View và ảnh vệ tinh.** Xem Street View trong app, đi dọc con phố và xem lại các lần chụp cũ. Ảnh vệ tinh lấy từ Esri, và từ Google ở mức zoom gần khi Esri không có.
7. **Danh sách và tuyến đã lưu.** Lưu địa điểm vào danh sách kèm ghi chú, lưu tuyến, ghim chuyến đi ra màn hình chính và sao lưu tất cả ra file. Dán link danh sách Google Maps hoặc My Maps vào ô tìm kiếm để nhập vào.
8. **Bãi đỗ xe.** Bấm **P** khi đỗ xe, lúc quay lại bấm vào ghim để được chỉ đường đi bộ về xe.
9. **Giá xăng.** Tìm "gas" là giá của từng cây xăng hiện ngay trên marker, trong danh sách và trên trang chi tiết.
10. **Hiện và né camera đọc biển số.** Camera Flock (camera nhận diện biển số xe ở Mỹ) được vẽ sẵn trên bản đồ, dữ liệu từ dự án cộng đồng DeFlock. Bật **Avoid surveillance cameras** thì Vela đếm số camera trên mỗi tuyến và chọn tuyến ít camera hơn nếu đường vòng không quá xa. Đây là tính năng khá đặc thù cho người dùng ở Mỹ.
11. **Tự sửa khi Google đổi API.** Cách gọi các endpoint của Google nằm trong một file có chữ ký số, app kiểm tra mỗi lần mở. Khi Google đổi một trường dữ liệu, bản sửa tới mọi máy trong vài phút mà không cần cập nhật app.
12. **Những thứ khác.** 22 ngôn ngữ, giao diện sáng và tối, bố cục phải sang trái cho tiếng Do Thái và Ba Tư, điều khiển hoàn toàn bằng phím D-pad trên điện thoại phím bấm, trình cập nhật tích hợp với ba kênh stable, nightly và canary, và màn hình Android Auto (xe chỉ chấp nhận app cài ngoài trong một số cấu hình).

### Phương tiện công cộng

![Năm màn hình của Vela Maps: chỉ đường phương tiện công cộng, bảng giờ xe, các trạm trên tuyến, bản đồ và trang địa điểm ở giao diện sáng](./screens-transit.jpg)

Bảng giờ xe tại trạm và danh sách trạm của mỗi chuyến lấy từ lịch trình mở mà các hãng vận tải công bố (định dạng GTFS), qua dự án cộng đồng [Transitous](https://transitous.org). Chỉ đường bằng phương tiện công cộng thì lấy từ Google, nếu không được thì dùng trình lập kế hoạch mở. Tuyến đường sắt được vẽ đúng màu của tuyến và chuyến đi chạy theo đúng đường ray thật.

## 3. Google biết được gì khi bạn dùng Vela

Đây là phần đáng đọc nhất trong README của dự án. Mỗi thao tác đều được ghi rõ thứ gì gửi tới Google:

| Bạn làm gì | Google nhận được gì |
| --- | --- |
| Kéo, phóng to, xem bản đồ | **Không gì cả.** Tile từ OpenFreeMap, đường và nhãn từ OpenStreetMap |
| Các địa điểm vẽ trên bản đồ | **Không gì cả**, ở nơi Vela có dữ liệu. Nơi Vela chưa có dữ liệu thì vẽ địa điểm của Google và gửi vùng đó cho Google |
| Thả ghim, bấm vào số nhà | **Đúng điểm đó, ẩn danh.** Nếu tắt Google thì dùng Nominatim của OpenStreetMap |
| Xem bảng giờ xe | **Không gì cả** với các trạm có trong dữ liệu Transitous |
| Hỏi đường | **Điểm đầu và điểm cuối, ẩn danh.** Khi đang lái, Google được hỏi lại lúc bạn đi lệch tuyến và vài phút một lần để cập nhật kẹt xe (tắt được) |
| Gõ tìm kiếm | **Nội dung bạn gõ, ẩn danh**, như trình duyệt chưa đăng nhập |
| Bấm vào một địa điểm | **Một lượt tra cứu ẩn danh** để lấy giờ mở cửa, đánh giá và ảnh |
| Những gì bạn lưu | **Không bao giờ.** Không tài khoản, không backend, không telemetry; mọi thứ nằm trên máy |

So với Google Maps, khác biệt lớn nhất là Google không gắn được dữ liệu vào tài khoản của bạn, không nhận vị trí GPS liên tục và không thấy bạn kéo bản đồ đi đâu. Google vẫn thấy địa chỉ IP, nội dung tìm kiếm và vùng bản đồ, giống như khi bạn mở `google.com/maps` trong cửa sổ ẩn danh. Cookie phiên của Google được Vela tạo mới mỗi tuần theo mặc định; bạn có thể đổi thành mỗi ngày hoặc mỗi lần mở app trong **Settings → Privacy → Google session**.

Muốn cắt hẳn Google thì bật **Settings → Privacy → Use Vela without Google**. Khi đó, cộng với vùng bản đồ đã tải về, bạn vẫn xem bản đồ, tìm kiếm, tính tuyến và dẫn đường được mà không có yêu cầu nào tới Google. Ngay lần mở đầu tiên, app đã hỏi bạn muốn chế độ nào trước khi tải bản đồ.

Chi tiết từng yêu cầu gửi tới từng dịch vụ nằm trong [PRIVACY.md](https://github.com/PimpinPumpkin/Vela/blob/main/PRIVACY.md).

## 4. Cài đặt

Vela chưa có trên Google Play và chưa vào kho chính thức của F-Droid. Có ba cách cài:

1. **Obtainium** (khuyên dùng): thêm `https://github.com/PimpinPumpkin/Vela` để theo dõi bản ổn định ra hằng tuần. Muốn dùng bản nightly thì thêm `https://github.com/PimpinPumpkin/vela-nightly`.
2. **Kho F-Droid riêng của Vela:** thêm `https://pimpinpumpkin.github.io/Vela/repo` vào bất kỳ app F-Droid nào. Đây là kho của dự án, không phải kho chính thức f-droid.org.
3. **Tải APK trực tiếp** từ [trang Releases](https://github.com/PimpinPumpkin/Vela/releases). Hầu hết điện thoại hiện nay dùng `vela-maps-arm64.apk`; nếu không chắc thì chọn `vela-maps-all.apk`, chạy được trên mọi máy.

Obtainium, kho F-Droid và trình cập nhật trong app đều tự chọn đúng bản APK cho máy bạn.

### Kiểm tra APK là bản thật

Mọi APK của Vela, ở mọi kênh, đều được ký bằng cùng một khóa. Trước khi cài, bạn có thể đối chiếu chứng chỉ:

```bash
apksigner verify --print-certs vela-maps-*.apk
```

Dấu vân tay SHA-256 phải khớp với:

```
29:93:8B:48:58:06:3E:42:E6:77:FF:95:C9:01:CD:48:24:8A:7F:03:2A:3A:E8:5F:9B:9E:56:17:56:8B:0D:36
```

Trên điện thoại, app [AppVerifier](https://github.com/soupslurpr/AppVerifier) kiểm tra được điều tương tự. Sau lần cài đầu, Android tự từ chối bản cập nhật ký bằng khóa khác, nên bản nào cài đè lên được Vela hiện có thì chắc chắn cùng nguồn.

### Mẹo cho GrapheneOS

Vela dùng `LocationManager` của Android chứ không dùng dịch vụ định vị của Google. Trên GrapheneOS, bật **PSDS** trong **Settings → Location** giúp lần bắt GPS đầu tiên giảm từ khoảng 30 giây xuống vài giây. Ở trong nhà, nếu GPS không bắt được thì bật thêm **Network location**.

## 5. Cần lưu ý

- **Vẫn là beta.** Sẽ có lỗi, và bản nightly, canary còn ít được kiểm thử hơn bản stable.
- **Dữ liệu tốt nhất ở Mỹ.** Số nhà ở nhiều nơi tại Mỹ lấy từ OpenAddresses, còn camera Flock và phí cầu đường chủ yếu có ở Mỹ và Canada. Ở Việt Nam, độ đầy đủ của bản đồ offline phụ thuộc vào việc OpenStreetMap phủ khu vực của bạn tốt đến đâu, và tên đường, số nhà có thể khác với Google Maps.
- **Vẫn gọi Google theo mặc định.** Vela giảm rất nhiều những gì Google biết về bạn, nhưng không phải là không gửi gì. Nếu bạn muốn không dính tới Google, hãy bật chế độ không dùng Google.
- **Từ năm 2027**, Android trên máy có Google Play sẽ chặn cài và cập nhật app của nhà phát triển chưa đăng ký với Google, và Vela hiện chưa đăng ký. Dự án có [hướng dẫn bật một tùy chọn](https://github.com/PimpinPumpkin/Vela/blob/main/docs/keep-updating.md) để vẫn cập nhật được.
- **Những thứ sẽ không bao giờ có:** mọi tính năng cần đăng nhập Google hoặc gửi dữ liệu lên máy chủ, như viết đánh giá, đăng ảnh, chia sẻ vị trí trực tiếp hay lịch sử vị trí (timeline).
- **Đang lên kế hoạch:** Android Auto không cần Google Play, vào kho chính thức của F-Droid, và một bản iOS. Hai việc sau mới "trong tầm ngắm", chưa bắt đầu.

## Tóm lại

Vela Maps hợp với người đã rời bỏ Google, đặc biệt là người dùng GrapheneOS, nhưng vẫn cần tìm quán, xem giờ mở cửa và tránh kẹt xe như trên Google Maps. Bản đồ là dữ liệu mở, dữ liệu cá nhân nằm trên máy, và Google chỉ nhận những câu hỏi ẩn danh. Nếu bạn dùng Android bình thường và chỉ muốn Google biết ít hơn về mình, Vela cũng đáng thử.

Tài liệu tham khảo:

- Repo: [github.com/PimpinPumpkin/Vela](https://github.com/PimpinPumpkin/Vela)
- Website: [velamaps.org](https://velamaps.org)
- Tài liệu: [pimpinpumpkin.github.io/Vela/docs](https://pimpinpumpkin.github.io/Vela/docs/)
- Câu hỏi thường gặp: [FAQ.md](https://github.com/PimpinPumpkin/Vela/blob/main/docs/FAQ.md)
- Danh sách đầy đủ tính năng: [FEATURES.md](https://github.com/PimpinPumpkin/Vela/blob/main/FEATURES.md)
