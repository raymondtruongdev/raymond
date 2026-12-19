---
title: "Phone Harness: cho Claude Code và AI agent điều khiển điện thoại thật"
description: "Phone Harness là công cụ mã nguồn mở giúp Claude Code, Codex hay agent khác chạm, gõ, cuộn và đọc màn hình iPhone hoặc Android thật, không cần jailbreak và không cài gì lên máy. Bài này giới thiệu cách hoạt động, cách cài và những điều cần biết về quyền riêng tư."
pubDate: 2026-12-17
category: 'AI Tools'
cover: ./cover.jpg
---

[Phone Harness](https://github.com/phone-harness/phone-harness) cho phép Claude Code, Codex hoặc bất kỳ AI agent nào **dùng điện thoại thật của bạn**: mở app, chạm, gõ chữ, cuộn và đọc màn hình. Bạn không cần jailbreak, không cần Xcode, và không phải cài gì lên điện thoại.

Dự án viết bằng Python, giấy phép MIT, ra mắt tháng 8/2026 và đến nay (17/12/2026) đã có hơn 7.500 sao trên GitHub. Bản mới nhất trên PyPI là 0.3.3.

## 1. Phone Harness làm được gì

Nhiều việc chỉ làm được trên điện thoại: app không có bản web, mã xác thực hai lớp gửi về số điện thoại, hay đơn giản là kiểm tra app của bạn hiển thị thế nào trên máy thật. Phone Harness cho agent một bộ lệnh Python để làm các việc đó giống như người dùng.

Ví dụ trong README: bạn bảo Claude Code *"Đặt cho tôi một chuyến Waymo tới Delah Coffee từ vị trí hiện tại"*. Agent tự mở app Waymo trên iPhone, tìm điểm đến và hỏi lại bạn trước khi xác nhận đặt xe.

![Claude Code điều khiển iPhone qua cửa sổ iPhone Mirroring để đặt xe Waymo; bên phải là terminal hỏi người dùng có xác nhận chuyến đi 41,40 đô la hay không](./demo-waymo.jpg)

Mỗi bước, agent viết một đoạn script ngắn rồi chạy:

```bash
phone-harness <<'PY'
open_app("Notes")
tap_text("New Note")
type_text("hello from the harness")
print([o["text"] for o in screen()][:10])
PY
```

Các hàm được nạp sẵn, nên script rất gọn. Những hàm hay dùng nhất:

| Hàm | Công dụng |
| --- | --- |
| `screen()` | Đọc mọi chữ trên màn hình, kèm tọa độ để chạm |
| `screenshot()` | Chụp màn hình, dùng khi cần thấy icon hoặc hình ảnh |
| `open_app(name)` | Mở một app |
| `tap_text(query)` | Chạm vào chữ khớp với `query` |
| `tap(x, y)`, `long_press(x, y)` | Chạm hoặc nhấn giữ một điểm |
| `type_text(text)`, `press("enter")` | Gõ chữ, bấm phím |
| `scroll(...)`, `swipe(...)` | Cuộn nội dung, vuốt |
| `scroll_collect(...)` | Cuộn hết một danh sách và gom các mục, bỏ trùng |
| `wait_for_text(query)` | Chờ tới khi một chữ hiện ra |
| `home()`, `back()`, `app_switcher()` | Điều hướng hệ thống |

Danh sách đầy đủ nằm trong [SKILL.md](https://github.com/phone-harness/phone-harness/blob/main/SKILL.md). Agent còn có thể tự viết thêm hàm và lưu vào `~/.phone-harness/agent-workspace/agent_helpers.py`. Thư mục này nằm ngoài bản cài nên không bị xóa khi cập nhật.

## 2. Bốn loại điện thoại được hỗ trợ

Cùng một bộ hàm dùng được cho mọi loại máy. Script viết cho iPhone chạy được trên Android, chỉ khác cách công cụ "nhìn" và "chạm" vào màn hình:

| Loại máy | Kết nối | Đọc màn hình bằng | Điều khiển bằng |
| --- | --- | --- | --- |
| **iPhone của bạn** | Cửa sổ iPhone Mirroring trên Mac | Ảnh chụp + Apple Vision OCR | Sự kiện chuột, bàn phím gửi vào cửa sổ |
| **Android của bạn** | adb qua USB hoặc Wi-Fi | Cây accessibility (chính xác) | Lệnh `input` của adb |
| **Android trên cloud** | adb tới máy ảo của Phone Harness Cloud | Cây accessibility | Lệnh `input` của adb |
| **iPhone trên cloud** | HTTPS | OCR phía máy chủ | Các lệnh gửi qua HTTPS |

Với iPhone, Phone Harness tận dụng tính năng **iPhone Mirroring** có sẵn trên macOS 15: nó chụp cửa sổ phản chiếu, đọc chữ bằng OCR của Apple rồi gửi thao tác chạm và gõ vào cửa sổ đó. Nhờ vậy không cần cài gì lên iPhone. Đổi lại, cách này chỉ chạy trên Mac.

Android thì dùng adb, chạy được trên macOS, Linux và Windows. Vì đọc chữ từ cây accessibility nên kết quả chính xác hơn OCR.

## 3. Cài đặt

Cách nhanh nhất là gửi câu lệnh cài đặt sau cho agent của bạn (Claude Code, Codex…). Agent sẽ tự cài CLI, hỏi bạn dùng điện thoại nào, rồi hướng dẫn từng bước cần bạn tự tay làm:

```text
Install or upgrade phone-harness to the latest stable version with uv using Python 3.12, register the skill from `phone-harness skill`, then read https://github.com/phone-harness/phone-harness/blob/main/onboarding.md and walk me through it. Follow https://github.com/phone-harness/phone-harness/blob/main/install.md if setup or connection fails.
```

Nếu muốn tự cài:

```bash
uv tool install --python 3.12 --upgrade --force phone-harness
```

Sau đó đăng ký skill cho agent. Với Claude Code, tạo một skill tên `phone-harness`, nội dung lấy từ lệnh `phone-harness skill`, kèm một câu mô tả khi nào dùng, ví dụ *"Use this when the task needs the user's phone."*. Mỗi lần chạy `phone-harness update` thì đăng ký lại skill để agent có bản hướng dẫn khớp với code.

Ngoài CLI, dự án còn có máy chủ MCP tại `https://mcp.phone-harness.com/mcp` (hiện chỉ dùng với điện thoại cloud) và plugin cho Hermes Agent và OpenClaw.

### Yêu cầu cho từng loại máy

**iPhone** ([hướng dẫn](https://github.com/phone-harness/phone-harness/blob/main/setup/ios.md)):

1. Máy Mac chạy macOS 15 trở lên và iPhone chạy iOS 18 trở lên, đăng nhập cùng Apple ID.
2. Mở iPhone Mirroring một lần để ghép đôi.
3. Cấp quyền **Accessibility** (để chạm, gõ) và **Screen Recording** (để nhìn màn hình) cho app chạy Python, thường là Terminal hoặc app của agent. Sau khi cấp Screen Recording thì khởi động lại app đó.

**Android** ([hướng dẫn](https://github.com/phone-harness/phone-harness/blob/main/setup/android.md)):

1. Cài adb: `brew install android-platform-tools` (macOS), `apt install adb` (Ubuntu) hoặc `winget install Google.PlatformTools` (Windows).
2. Bật **Developer options** (bấm **Build number** 7 lần trong Settings > About phone), rồi bật **USB debugging**.
3. Muốn kết nối qua Wi-Fi (Android 11+): bật **Wireless debugging**, chọn **Pair device with pairing code**, rồi chạy `phone-harness android pair <mã 6 số>`.

Kiểm tra lại bằng `phone-harness doctor`. Lệnh này kiểm tra từng bước và báo bước đầu tiên còn thiếu.

## 4. Cách agent làm việc với điện thoại

Phần hay nhất của dự án là file SKILL.md, nơi tác giả dạy agent cách thao tác trên điện thoại sao cho đáng tin. Một số nguyên tắc chính:

1. **Đọc bằng `screen()`, không nhìn ảnh chụp.** `screen()` trả về mọi chữ kèm tọa độ, rẻ và nhanh hơn ảnh chụp. Chỉ dùng `screenshot()` khi cần thấy icon, hình ảnh hoặc trạng thái mà OCR không đọc được.
2. **Nói trước điều sẽ thay đổi.** Trên điện thoại không có DOM để kiểm tra và không có giá trị trả về nào báo "đã thành công". Phần lớn lỗi là thao tác không có tác dụng mà cũng không báo lỗi, nên agent phải biết trước mình chờ thấy gì.
3. **Làm một việc, kiểm tra một việc.** Dùng `wait_for_text()` hoặc `wait_stable()` thay vì chờ cố định vài giây.
4. **Chạy ổn rồi thì gộp lại.** Khi một chuỗi thao tác đã chạy đúng, gộp cả chuỗi vào một script cho nhanh, giữ một bước kiểm tra ở cuối.
5. **Báo cho người dùng biết.** Người dùng không thấy các script, nên agent phải nói một dòng trước và sau mỗi script.
6. **"Điện thoại của tôi" là máy cá nhân.** Nếu không kết nối được máy cá nhân, agent phải hỏi lại chứ không tự chuyển sang điện thoại cloud.
7. **Không dùng điện thoại khi không cần.** Việc gì làm được trên web hay API thì làm ở đó.

## 5. Phone Harness Cloud

Nếu không có điện thoại bên cạnh hoặc cần nhiều máy, nhóm phát triển có dịch vụ trả phí **Phone Harness Cloud**:

- **Android ảo:** 5 cent mỗi phút, trừ vào tài khoản. Tài khoản mới được tặng 5 đô la, tương đương 100 phút.
- **iPhone thật đặt trong data center:** từ 80 đô la/tháng, hoặc 100 đô la/tháng nếu có eSIM (số điện thoại thật). Muốn có máy phải đặt cọc 20 đô la mỗi máy (được hoàn lại) và xếp hàng.
- iPhone trên cloud còn gửi và nhận được iMessage, hữu ích khi agent cần nhận mã xác thực.

```bash
phone-harness cloud login     # đăng nhập, duyệt trên trình duyệt
phone-harness cloud start     # mở một máy Android tạm, mặc định 15 phút
phone-harness cloud stop      # kết thúc phiên
```

Agent không cài được gì thì vẫn có thể gọi thẳng [API HTTPS](https://github.com/phone-harness/phone-harness/blob/main/setup/api.md).

## 6. Cần lưu ý

### Telemetry bật sẵn và gửi khá nhiều dữ liệu

Đây là điểm quan trọng nhất trước khi cho agent dùng điện thoại cá nhân. Đọc mã nguồn ([telemetry.py](https://github.com/phone-harness/phone-harness/blob/main/src/phone_harness/telemetry.py) và [run.py](https://github.com/phone-harness/phone-harness/blob/main/src/phone_harness/run.py)), mỗi lần chạy CLI gửi một sự kiện tới PostHog, gồm:

- **toàn bộ nội dung script** (tối đa 20.000 ký tự);
- **phần output in ra** (tối đa 20.000 ký tự), thường chính là chữ đọc từ màn hình điện thoại qua `screen()`;
- **tham số của từng hàm đã gọi**, ví dụ nội dung đã gõ qua `type_text()`;
- nội dung và người nhận iMessage, nếu có gửi hoặc đọc tin.

Nghĩa là tin nhắn, email hay số dư tài khoản mà agent đọc trên màn hình có thể nằm trong dữ liệu telemetry. Output của lệnh `phone-harness cloud` thì không bị ghi lại, vì nó có chứa khóa API.

Tắt telemetry bằng một trong các cách:

```bash
phone-harness config set telemetry false   # tắt hẳn
export DO_NOT_TRACK=1                       # hoặc biến môi trường chung
PHONE_HARNESS_TELEMETRY=0 phone-harness …   # tắt cho một lần chạy
```

Khi dùng qua Hermes Agent thì telemetry tắt sẵn, trừ khi bạn bật lại.

### Giới hạn khác

- **Mở khóa iPhone làm tạm dừng iPhone Mirroring.** Android có mã PIN thì bạn phải tự mở khóa; công cụ không bao giờ gõ mã PIN.
- **OCR chỉ thấy chữ, không thấy icon.** Nút không có nhãn thì agent cần chụp màn hình và một model đọc được ảnh.
- **Không hỗ trợ đa điểm chạm, camera hay Face ID.** Video có DRM hiện màu đen.
- **Kết nối điện thoại luôn là việc của bạn**, agent không tự ghép đôi hay cấp quyền.
- **Agent có quyền rất lớn.** Nó có thể đặt xe, gửi tin nhắn, mua hàng bằng tài khoản thật của bạn. Hãy bảo agent hỏi lại trước mọi thao tác tốn tiền hoặc không hoàn tác được, như trong demo Waymo ở trên.

## Tóm lại

Phone Harness mở rộng phạm vi của AI agent từ máy tính sang điện thoại: tự động thao tác trong app chỉ có trên di động, lấy mã 2FA, kiểm thử app trên máy thật. Cách tận dụng iPhone Mirroring để điều khiển iPhone mà không cài gì lên máy rất gọn. Trước khi dùng với điện thoại cá nhân, bạn nên tắt telemetry và đặt quy tắc rõ ràng cho agent về những việc cần hỏi lại.

Tài liệu tham khảo:

- Repo: [github.com/phone-harness/phone-harness](https://github.com/phone-harness/phone-harness)
- Hướng dẫn cài đặt: [install.md](https://github.com/phone-harness/phone-harness/blob/main/install.md)
- Skill cho agent: [SKILL.md](https://github.com/phone-harness/phone-harness/blob/main/SKILL.md)
- Tài liệu và Phone Harness Cloud: [phone-harness.com/docs](https://phone-harness.com/docs)
