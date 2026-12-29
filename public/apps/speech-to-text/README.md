# Giọng nói thành chữ

Chuyển giọng nói tiếng Việt thành chữ bằng [tinyasr](https://github.com/dkaraush/tinyasr). Thư mục này tự chạy được: không cần bước build, chép đi đâu cũng dùng được.

## Web

```sh
npm start        # http://127.0.0.1:8790
```

Đưa lên bất kỳ dịch vụ web tĩnh nào có HTTPS (micro cần HTTPS). Nhúng vào trang khác:

```html
<iframe src="/apps/speech-to-text/index.html" allow="microphone; clipboard-write" width="100%" height="420"></iframe>
```

## Dòng lệnh

```sh
node cli.mjs hop.m4a          # thêm --srt hoặc --json
```

Cần Node.js, và `ffmpeg` hoặc `afconvert` có sẵn trên macOS.

## API

`lib/tinyasr.js`: `createRecognizer()` trả về `transcribe(pcm)` cho cả đoạn âm thanh và `createSession()` cho nhận trực tiếp. Âm thanh là `Float32Array` mono 16 kHz.

## Cập nhật

`npm run setup` tải lại WebAssembly và model, sau đó đổi tên cache trong `worker.js`.

## Giấy phép

GPL-3.0-or-later. WebAssembly, model và phần đổi tần số âm thanh lấy từ dự án tinyasr.
