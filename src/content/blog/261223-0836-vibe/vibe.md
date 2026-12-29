---
title: "Vibe: chuyển ghi âm, video thành chữ ngay trên máy Mac, không cần đẩy file lên mạng"
description: "Vibe là ứng dụng mã nguồn mở chuyển giọng nói thành văn bản bằng Whisper, chạy offline trên macOS, Windows và Linux. Hướng dẫn cài trên Mac, chọn model và cài thêm phần mềm phụ trợ như Ollama, yt-dlp."
pubDate: 2026-12-23
category: 'Open Source'
cover: ./vibe-giao-dien.png
---

[Vibe](https://github.com/thewh1teagle/vibe) là ứng dụng desktop **chuyển file ghi âm và video thành văn bản ngay trên máy của bạn**. Phần nhận giọng nói chạy offline bằng whisper.cpp và các model tương tự, nên file họp hay phỏng vấn không phải gửi lên dịch vụ nào. Dự án dùng giấy phép MIT, chạy trên macOS, Windows và Linux.

> **Lưu ý:** bài này tôi tổng hợp từ README và mã nguồn của bản v3.4.0 (phát hành ngày 01/12/2026), chưa tự chạy thử ứng dụng. Tên nút và menu được ghi theo giao diện tiếng Anh.

![Giao diện Vibe](./vibe-giao-dien.png)

## 1. Vibe làm được gì

- Chuyển thành chữ file âm thanh (mp3, wav, m4a, flac, ogg, opus, aac, wma…) và video (mp4, mov, mkv, webm, avi…).
- Xử lý nhiều file một lượt.
- Xuất ra SRT, VTT, TXT, HTML, PDF, JSON, DOCX.
- Ghi âm từ micro hoặc âm thanh hệ thống (ví dụ tiếng cuộc họp online).
- Dán link video để tải về và chuyển thành chữ.
- Nhận diện người nói (tối đa 8 người).
- Đọc chính tả toàn hệ thống: giữ phím tắt để nói, thả ra là có chữ.
- Tóm tắt nội dung bằng Claude, Ollama hoặc API kiểu OpenAI.
- Ghi âm bằng điện thoại rồi chuyển thành chữ trên máy tính.
- Có dòng lệnh và HTTP API cho script, AI agent.

## 2. Cài đặt trên macOS

### 2.1. Chọn đúng file

Xem máy bạn dùng chip gì ở menu Apple → *About This Mac*, rồi tải từ trang [Releases](https://github.com/thewh1teagle/vibe/releases/latest):

| Máy | File |
| :--- | :--- |
| Apple silicon (M1 trở lên) | `vibe_3.4.0_aarch64.dmg` (khoảng 39 MB) |
| Intel | `vibe_3.4.0_x64.dmg` (khoảng 45 MB) |

Máy Intel chỉ chạy model bằng CPU (không dùng Metal), nên sẽ chậm hơn đáng kể so với Apple silicon.

Về phiên bản macOS, dự án không công bố mức tối thiểu trong README. Mã cấu hình build cho thấy phần lõi nhận giọng nói được giữ tương thích từ macOS 12. Riêng ghi âm thanh hệ thống cần quyền *System Audio Recording* của các bản macOS mới (từ 14.2 trở đi).

### 2.2. Cài

1. Mở file `.dmg`.
2. Kéo **vibe** vào thư mục **Applications**.
3. Mở vibe từ Applications.

Theo ghi chú phát hành, bản macOS đã được ký và notarize, nên bạn không cần chạy lệnh `xattr` hay lách Gatekeeper. Nếu macOS vẫn chặn, hãy kiểm tra lại xem file có đúng là tải từ GitHub của dự án không.

Hiện Homebrew chưa có cask tên `vibe`, nên cài bằng file DMG. Đừng nhầm với **Viber**, ứng dụng nhắn tin.

### 2.3. Tải model ở lần chạy đầu

Lần mở đầu tiên, Vibe tự tải model mặc định (cần mạng, chỉ một lần). Mặc định là **Whisper Large v3 Turbo**, khoảng 1,6 GB, hỗ trợ khoảng 100 ngôn ngữ, gồm cả tiếng Việt.

Bạn đổi hoặc thêm model trong *Settings → Models*. Một số lựa chọn:

| Model | Dung lượng | Ghi chú |
| :--- | :--- | :--- |
| Whisper Large v3 Turbo | ~1,6 GB | Mặc định, nên dùng cho tiếng Việt |
| Whisper Tiny | ~78 MB | Rất nhanh, kém chính xác hơn |
| Parakeet TDT 0.6B v3 | ~485 MB | Nhanh, hợp đọc chính tả, chủ yếu cho ngôn ngữ châu Âu |
| Nemotron 3.5 ASR Streaming | ~496 MB | Nhanh, đa ngôn ngữ; hãy thử trước nếu cần tiếng Việt |

Với tiếng Việt, nên chọn ngôn ngữ **Vietnamese** thay vì *Auto Detect*, tránh trường hợp đoạn đầu file bị nhận nhầm thành ngôn ngữ khác.

### 2.4. Cấp quyền

Vibe chỉ cần quyền khi bạn dùng đến tính năng tương ứng. Cấp trong *System Settings → Privacy & Security*:

| Quyền | Dùng cho |
| :--- | :--- |
| Microphone | Ghi âm từ micro |
| System Audio Recording | Ghi tiếng máy đang phát (Zoom, Teams, video) |
| Accessibility | Đọc chính tả với chế độ *Type at cursor* (gõ chữ vào ứng dụng khác) |
| Screen Recording | Chỉ để tự nhận biết cuộc họp Google Meet |

Nếu thiếu quyền âm thanh hệ thống, macOS vẫn cho ghi nhưng **file chỉ có im lặng**. Gặp bản ghi không có tiếng thì kiểm tra quyền này đầu tiên.

## 3. Phần mềm phụ trợ

Để chuyển giọng nói thành chữ ở mức cơ bản, **bạn không phải cài thêm gì**. Bảng dưới đây cho biết cái nào đã có sẵn, cái nào tuỳ chọn:

| Thành phần | Cần khi nào | Bạn phải làm gì |
| :--- | :--- | :--- |
| ffmpeg | Đọc và chuyển đổi âm thanh, video | Không, đã đóng gói sẵn trong app |
| BlackHole, Loopback… | Ghi âm thanh hệ thống | Không, Vibe ghi trực tiếp qua quyền của macOS |
| yt-dlp | Chuyển video từ link YouTube, Vimeo… thành chữ | Bấm đồng ý khi Vibe hỏi cài |
| Model nhận diện người nói | Bật *Recognize speakers* | Vibe tự tải (~108 MB) |
| Ollama | Tóm tắt bằng AI chạy trên máy | Tự cài (mục 3.3) |
| API key Claude hoặc OpenAI | Tóm tắt bằng AI đám mây | Tự tạo key (mục 3.4) |

### 3.1. yt-dlp: lấy chữ từ link video

Chọn *From link*, dán link video. Lần đầu Vibe hỏi có cài [yt-dlp](https://github.com/yt-dlp/yt-dlp) không, đồng ý là app tự tải bản chính thức từ GitHub, có kiểm tra mã SHA-256. Bạn **không cần** `brew install yt-dlp`.

Link bỗng dưng tải lỗi thường là do các trang video đổi cách hoạt động. Khi Vibe báo có bản yt-dlp mới thì cập nhật.

### 3.2. Nhận diện người nói

Bật *Recognize speakers* trong phần tuỳ chọn chuyển thành chữ, Vibe sẽ tải model Nemotron 3 Diarization. Tính năng này phân biệt được tối đa 8 người, gắn nhãn *Speaker* cho từng câu và bạn có thể đổi tên sau.

### 3.3. Ollama: tóm tắt ngay trên máy

Nếu muốn giữ toàn bộ nội dung trên máy, dùng [Ollama](https://ollama.com). Cài bằng Homebrew:

```sh frame="none"
brew install --cask ollama-app
```

Hoặc tải trực tiếp từ [ollama.com/download](https://ollama.com/download). Mở Ollama, rồi tải model mà Vibe chọn mặc định:

```sh frame="none"
ollama pull gemma4:e2b
```

Sau đó trong Vibe:

1. Vào *Settings → AI Assistant*.
2. Chọn nền tảng **Ollama**, giữ URL `http://localhost:11434`, chọn model vừa tải.
3. Bấm *Test connection*.
4. Bật **Summaries**. Có sẵn các mẫu như tóm tắt, biên bản họp, TL;DR, dịch, viết thành bài.

Model nhỏ trên máy tóm tắt tiếng Việt có thể chưa mượt. Nếu chưa ưng, thử model lớn hơn (nếu RAM cho phép) hoặc dùng API đám mây.

### 3.4. Claude hoặc API kiểu OpenAI

Cũng trong *Settings → AI Assistant*, chọn **Claude** rồi dán key tạo ở [console.anthropic.com](https://console.anthropic.com/settings/keys), hoặc chọn kiểu OpenAI rồi điền *Base URL* và *API Key*.

**Khác biệt cần nhớ:** khi dùng API đám mây, văn bản nhận được sẽ được gửi đến nhà cung cấp đó, và bạn trả phí theo lượng dùng.

## 4. Ghi âm và đọc chính tả

- **Ghi cuộc họp:** ở tab *Record*, chọn micro, âm thanh hệ thống hoặc cả hai. Phím tắt toàn cục mặc định là `Cmd+Shift+R`.
- **Đọc chính tả:** trong *Settings → Dictation*, bật tính năng. Phím mặc định trên Mac là `Option+Space`: giữ để nói, thả ra để Vibe chuyển thành chữ. Kết quả được chép vào clipboard hoặc gõ thẳng tại con trỏ.
- **Ghi bằng điện thoại:** trong *Settings → Phone*, quét mã QR, không cần cài app trên điện thoại. Âm thanh đi qua máy chủ trung chuyển có mã hoá đầu cuối, và Vibe trên máy tính phải đang mở. Đây là lúc dữ liệu **có** rời khỏi máy.

## 5. Dòng lệnh và HTTP API

### 5.1. Dòng lệnh

File chạy nằm trong gói app. Khi có tham số, nó chuyển sang chế độ dòng lệnh:

```sh frame="none"
/Applications/vibe.app/Contents/MacOS/vibe --help
```

Chuyển một file thành chữ, truyền đường dẫn model rồi đến file âm thanh:

```sh frame="none"
/Applications/vibe.app/Contents/MacOS/vibe transcribe \
  "$HOME/Library/Application Support/github.com.thewh1teagle.vibe/ggml-large-v3-turbo.bin" \
  ~/Downloads/hop.m4a \
  --language vi
```

Đường dẫn model ở trên là thư mục mặc định. Nếu bạn đã đổi *Models Folder* thì sửa lại cho đúng.

### 5.2. HTTP API

Vào *Settings → Agents*, bật API server. Địa chỉ hiện ngay dưới công tắc, và mục *Swagger docs* mở tài liệu API. API tương thích kiểu OpenAI. Cùng trang này có nút cài skill cho Claude Code và Codex, để bạn yêu cầu agent chuyển ghi âm thành chữ hoặc tóm tắt cuộc họp.

## 6. Quyền riêng tư

README ghi "no data ever leaves your device". Điều này đúng với phần chuyển giọng nói thành chữ, nhưng cần biết thêm:

- Vibe **bật thống kê sử dụng ẩn danh theo mặc định**. Tắt trong *Settings → Privacy → Anonymous analytics*.
- App vẫn dùng mạng để tải model, tải yt-dlp và kiểm tra bản cập nhật.
- Tóm tắt bằng API đám mây và ghi âm bằng điện thoại đều gửi dữ liệu ra ngoài.

## 7. Gỡ lỗi trên Mac

Chạy app từ Terminal để xem log chi tiết:

```sh frame="none"
RUST_LOG=vibe=debug,whisper_rs=debug RUST_BACKTRACE=1 /Applications/vibe.app/Contents/MacOS/vibe
```

Một số bước nên thử:

- Thử một file âm thanh khác.
- Quay về model mặc định.
- Tải lại model nếu app báo file hỏng (*Re-download*).
- Vẫn lỗi thì dùng nút báo lỗi trong app hoặc mở [Issue](https://github.com/thewh1teagle/vibe/issues).

Dữ liệu và model nằm ở `~/Library/Application Support/github.com.thewh1teagle.vibe`. Muốn gỡ sạch thì xoá app trong Applications và thư mục này. Lưu ý thư mục này có thể chứa cả văn bản đã chuyển từ ghi âm của bạn, hãy xuất những gì cần giữ trước khi xoá.

## 8. Kết luận

Vibe hợp với người cần chuyển ghi âm họp, phỏng vấn, bài giảng thành chữ mà không muốn đưa file lên mạng. Trên Mac Apple silicon, chỉ cần kéo file DMG vào Applications là dùng được. Ollama chỉ cần khi bạn muốn có thêm bản tóm tắt chạy hoàn toàn trên máy.

Repo: [github.com/thewh1teagle/vibe](https://github.com/thewh1teagle/vibe) · Ảnh giao diện lấy từ repo của dự án (giấy phép MIT).
