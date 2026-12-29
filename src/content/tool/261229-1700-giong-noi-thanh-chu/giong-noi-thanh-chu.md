---
title: "Chuyển giọng nói tiếng Việt thành chữ ngay trên trình duyệt"
description: "Công cụ ghi âm hoặc chọn file để chuyển tiếng Việt thành văn bản, có xuất phụ đề. Âm thanh được xử lý trên máy bạn, không gửi lên máy chủ."
pubDate: 2026-12-29
category: 'Giọng nói'
cover: ./giao-dien.png
---

<iframe src="/apps/speech-to-text/index.html" title="Giọng nói thành chữ" allow="microphone; clipboard-write" style="width:100%;height:420px;border:0"></iframe>

[Mở riêng công cụ](/apps/speech-to-text/index.html)

Công cụ chuyển giọng nói tiếng Việt thành văn bản bằng thư viện [tinyasr](/blog/tinyasr/). Mọi việc nhận giọng nói diễn ra trong trình duyệt, nên file ghi âm không rời khỏi máy bạn.

## 1. Cách dùng

- **Ghi âm:** bấm **● Ghi âm**, cho phép dùng micro, nói, rồi bấm **■ Dừng**. Chữ hiện dần trong lúc nói.
- **Chuyển file thành chữ:** bấm **Chọn file…** và chọn file âm thanh hoặc video.
- **Lấy kết quả:** chép vào clipboard, tải file `.txt` hoặc phụ đề `.srt`.

Lần đầu dùng, trình duyệt tải model khoảng 40 MB rồi lưu lại cho các lần sau.

## 2. Giới hạn

- Chỉ nhận tiếng Việt. Câu xen nhiều tiếng Anh có thể bị sai.
- Chạy một luồng nên file dài sẽ phải chờ. Giữ tab mở trong lúc đang xử lý.
- Tôi mới thử bằng giọng máy đọc, chưa thử với giọng người thật hay nơi ồn.

## 3. Dùng từ Terminal

Cần Node.js, và `ffmpeg` hoặc `afconvert` có sẵn trên macOS. Chạy trong thư mục của công cụ:

```sh frame="none"
node cli.mjs hop.m4a
node cli.mjs hop.m4a --srt
```

## 4. Mã nguồn và giấy phép

Công cụ dùng WebAssembly và model của [tinyasr](https://github.com/dkaraush/tinyasr), phát hành theo [GPL-3.0](/apps/speech-to-text/LICENSE). Mã của công cụ cũng theo giấy phép này. Mã nguồn nằm trong [repo của web này](https://github.com/raymondtruongdev/raymond/tree/main/public/apps/giong-noi).
