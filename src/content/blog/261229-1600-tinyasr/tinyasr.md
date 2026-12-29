---
title: "tinyasr: nhận giọng nói 75 ngôn ngữ với model chỉ khoảng 35 MB"
description: "tinyasr là thư viện nhận giọng nói viết bằng Rust, chạy ngay trên điện thoại, máy tính và trình duyệt. Tôi thử tiếng Việt trên bản demo web, đọc số liệu benchmark và những điều cần biết trước khi đưa vào ứng dụng."
pubDate: 2026-12-29
category: 'Open Source'
cover: ./tinyasr-demo-tieng-viet.png
---

[tinyasr](https://github.com/dkaraush/tinyasr) là **thư viện nhận giọng nói chạy ngay trên thiết bị**, tức là âm thanh được xử lý trên máy của người dùng, không phải gửi lên máy chủ. Mỗi gói model (file AI đã huấn luyện sẵn để nhận giọng nói) chỉ nặng khoảng 30–38 MiB khi tải về. Theo README, tinyasr hỗ trợ 75 ngôn ngữ (tính cả các kiểu chữ khác nhau của cùng một ngôn ngữ), trong đó có tiếng Việt. Thư viện viết bằng Rust, không cần cài kèm thư viện nào khác, chạy được trên điện thoại, máy tính và trình duyệt qua WebAssembly.

Để dễ hình dung độ nhỏ gọn: [Vibe](/blog/vibe/), ứng dụng chuyển ghi âm thành văn bản tôi từng giới thiệu, mặc định dùng model Whisper Large v3 Turbo nặng khoảng 1,6 GB. Gói tiếng Việt của tinyasr chỉ khoảng 35 MiB.

## 1. Thử ngay trên trình duyệt

Bản [demo web](https://dkaraush.github.io/tinyasr/web/) không cần cài gì. Chọn ngôn ngữ, bấm **Record** hoặc **Transcribe a file…**. Model được tải ở lần dùng đầu tiên, còn âm thanh được xử lý ngay trong trang, không gửi đi đâu.

Tôi thử một file tiếng Việt dài khoảng 10 giây, tạo bằng giọng đọc **Linh** của macOS:

![Demo tinyasr nhận đúng một đoạn tiếng Việt](./tinyasr-demo-tieng-viet.png)

Kết quả đúng từng chữ, có dấu câu, viết hoa và đổi "chín giờ" thành "9 giờ". Trang báo tốc độ **45,4 lần thời gian thực** (1 phút âm thanh xử lý hết hơn 1 giây). Tôi đo trên Mac chip M1 Pro, bằng Chrome chạy ngầm (headless), dùng 4 luồng CPU.

Đây **không phải bài đánh giá độ chính xác**: file thử là giọng máy đọc rõ ràng, không có tiếng ồn và không có giọng địa phương. Muốn biết nó dùng được cho việc của bạn không, hãy thử bằng file ghi âm thật.

## 2. Có gì trong thư viện

- **Hai chế độ:** nhận trực tiếp (chữ hiện dần trong lúc bạn nói) và chuyển file đã ghi âm thành văn bản. Chế độ xử lý file chính xác hơn.
- **File dài:** âm thanh được xử lý lần lượt từng đoạn, nên dù bản ghi dài hàng giờ, phần RAM dành cho âm thanh cũng chỉ khoảng 2–3 MiB.
- **Kết quả dùng được ngay:** văn bản có sẵn dấu câu, viết hoa và mốc thời gian của từng từ. Muốn tự chia đoạn văn thì nạp thêm model `tinypar`, khoảng 700 KB.
- **Biết lúc nào có người nói:** model Silero VAD phân biệt tiếng nói với khoảng lặng, và một bộ phận khác đoán xem người nói đã dứt câu hay chỉ tạm ngừng.
- **Đoán ngôn ngữ:** model `tinylid`, khoảng 4 MiB, cho biết đoạn ghi âm đang nói tiếng gì trong số 78 ngôn ngữ.
- **Gợi ý ngữ cảnh:** bạn có thể cung cấp trước tên cuộc trò chuyện, phần mô tả hoặc chú thích. Khi nghe không chắc, model sẽ ưu tiên các từ xuất hiện trong đó, ví dụ tên riêng.

Theo README, model chiếm khoảng 40–46 MB RAM khi chạy. Bảng dưới là tốc độ xử lý file do dự án công bố, đo với thiết lập mặc định (`beam=4`). "48 lần" nghĩa là 48 phút âm thanh xử lý xong trong khoảng 1 phút:

| Thiết bị | Nhanh hơn thời gian thực |
| :--- | :--- |
| Samsung Galaxy Z Fold7 | khoảng 48 lần |
| Apple M5 Pro, 4 luồng | khoảng 155 lần |
| WebAssembly trên M5 Pro, 1 luồng | khoảng 65 lần |

## 3. Độ chính xác

Độ chính xác được đo bằng **WER** (tỉ lệ từ bị nhận sai) và **CER** (tỉ lệ ký tự bị nhận sai), cả hai càng thấp càng tốt. FLEURS và Common Voice 17 là hai bộ ghi âm mẫu dùng để chấm điểm. Đây là kết quả tiếng Việt trong README, số in đậm là tốt nhất:

| Bộ dữ liệu (WER / CER, %) | tinyasr | Google ML Kit | Apple Dictation |
| :--- | :--- | :--- | :--- |
| FLEURS | **6,8 / 4,0** | 9,9 / 6,2 | 10,8 / 6,3 |
| Common Voice 17 | **6,2 / 2,9** | 13,2 / 7,7 | 7,7 / 4,5 |

README còn so với Apple Speech, một bộ nhận giọng nói khác của Apple, nhưng không có số liệu tiếng Việt cho bộ này.

Với tiếng Việt, tinyasr ít lỗi nhất trong ba bên, nhưng không phải ngôn ngữ nào cũng vậy. Với tiếng Anh trên FLEURS, Apple Speech sai ít hơn một chút: WER 7,4% so với 7,8% của tinyasr. Một số ngôn ngữ còn sai nhiều, cũng trên FLEURS: tiếng Tamil có WER 25,0%, tiếng Kurd (phương ngữ Kurmanji) 34,8%.

Biểu đồ dưới đây của dự án so sánh tinyasr với các model chạy trên thiết bị, các model mở cỡ lớn và các dịch vụ đám mây. Trục ngang là dung lượng tải về, trục dọc là độ chính xác: điểm nằm càng cao thì càng ít lỗi.

![Biểu đồ so sánh tinyasr với các model nhận giọng nói khác](./tinyasr-benchmark.svg)

Lưu ý đây là **số do chính dự án đo**, không phải bên thứ ba kiểm chứng. Kết quả chi tiết theo từng bộ dữ liệu nằm ở [trang benchmark](https://dkaraush.github.io/tinyasr/benchmark.html).

## 4. Đưa vào ứng dụng của bạn

Phần này dành cho lập trình viên.

> Lệnh build lấy từ README. Đoạn code C ở mục 4.3 do tôi viết dựa theo file header `tinyasr.h`, **tôi chưa biên dịch và chạy thử**.

### 4.1. Build thư viện

Cần có sẵn [Rust](https://rustup.rs). Repo chứa cả các file model nên khá nặng, hơn 500 MB.

```sh frame="none"
git clone https://github.com/dkaraush/tinyasr.git
cd tinyasr
cargo build --release --features c-api
```

Build xong, bạn có file thư viện `target/release/libtinyasr.a`. Các file header nằm ở `include/tinyasr.h` và `include/tinylid.h`.

### 4.2. Tải model tiếng Việt

Repo vừa clone đã có sẵn model trong thư mục `models/`. Nếu muốn tải riêng gói tiếng Việt, bạn lấy từ [Hugging Face](https://huggingface.co/TelegramMessenger/TinyASR). Cần hai file: model nhận giọng nói tiếng Việt (`vi.tzf`) và model phát hiện tiếng nói (`silero_vad.onnx`).

```sh frame="none"
BASE=https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models
curl -LO $BASE/vi.tzf.gz
curl -LO $BASE/silero_vad.onnx.gz
gunzip vi.tzf.gz silero_vad.onnx.gz
```

Đừng bỏ qua lệnh `gunzip` ở cuối, vì thư viện chỉ đọc được file `.tzf` đã giải nén.

### 4.3. Chuyển một đoạn âm thanh thành chữ

Đầu vào là âm thanh **mono, 16 kHz, kiểu float** trong khoảng [-1, 1]. Thư viện không tự đọc file mp3, m4a…, nên bạn phải tự giải mã và chuyển âm thanh về định dạng này trước.

```c
#include <stdio.h>
#include "tinyasr.h"

void transcribe(const float *pcm, size_t n) {
    char err[512];
    tinyasr_models *m = tinyasr_load_file("vi.tzf", "silero_vad.onnx", err, sizeof err);
    if (!m) { fprintf(stderr, "%s\n", err); return; }

    tinyasr_file *f = tinyasr_file_new(m, "vi", 0, err, sizeof err); // 0: beam mặc định (4)
    if (!f) { fprintf(stderr, "%s\n", err); tinyasr_free(m); return; }

    tinyasr_file_push(f, pcm, n);
    tinyasr_file_finish(f);

    const char *json;
    while ((json = tinyasr_file_next(f)) != NULL)
        puts(json); // mảng {"text","start","end"}

    tinyasr_file_free(f);
    tinyasr_free(m);
}
```

Với file dài, đừng truyền cả file một lần như ví dụ trên. Hãy chia nhỏ: mỗi lần gọi `tinyasr_file_push` với một đoạn, rồi gọi `tinyasr_file_next` để lấy phần văn bản đã xong. Nếu muốn nhận giọng nói trực tiếp từ micro, dùng nhóm hàm `tinyasr_session_*`.

## 5. Những điều cần biết trước khi dùng

**Mỗi lần chạy chỉ nhận được một ngôn ngữ.** Bạn phải chỉ định trước ngôn ngữ bằng mã, ví dụ `vi` cho tiếng Việt. Nếu không biết trước đoạn ghi âm nói tiếng gì, hãy dùng `tinylid` để đoán rồi mới chạy tinyasr. Cũng vì giới hạn này, câu nói xen lẫn tiếng Việt và tiếng Anh có thể bị nhận sai nhiều.

**Giấy phép GPL-3.0 trở lên,** áp dụng cho cả thư viện lẫn model, kèm một điều khoản bổ sung cho phép phát hành qua các kho ứng dụng. Nếu bạn phát hành ứng dụng có dùng tinyasr, dù miễn phí hay thu phí, README yêu cầu công bố mã nguồn của ứng dụng đó. Nếu không muốn công khai mã nguồn, bạn khó dùng được tinyasr.

**tinyasr là thư viện dành cho lập trình viên, không phải ứng dụng cài vào là dùng được.** Nếu bạn chỉ cần chuyển file ghi âm thành văn bản mà không muốn viết code, hãy dùng [Vibe](/blog/vibe/), một ứng dụng có sẵn giao diện.

**Dữ liệu huấn luyện lấy từ YouTube.** Dự án cho biết model chủ yếu được huấn luyện bằng [YODAS v3](https://huggingface.co/datasets/espnet/yodas3), tập hợp âm thanh từ các video YouTube có giấy phép Creative Commons.

## 6. Kết luận

tinyasr đáng thử khi bạn cần đưa nhận giọng nói vào ứng dụng di động, web hoặc thiết bị yếu mà không muốn gửi âm thanh lên máy chủ. Cách kiểm tra nhanh nhất là mở bản demo, thu vài câu bằng chính giọng của bạn rồi xem kết quả có đủ dùng không. Nếu bạn định phát hành sản phẩm không công khai mã nguồn, hãy đọc kỹ giấy phép GPL trước khi bắt đầu.

Repo: [github.com/dkaraush/tinyasr](https://github.com/dkaraush/tinyasr) · Biểu đồ lấy từ repo của dự án (GPL-3.0).
