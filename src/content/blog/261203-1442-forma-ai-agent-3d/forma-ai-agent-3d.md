---
title: "Forma: dựng mô hình 3D cho AI Agent, thay Blender chạy ngầm, nặng chưa tới 2 MB"
description: "Forma là công cụ mã nguồn mở viết bằng Rust giúp AI Agent dựng mô hình 3D bằng vài dòng lệnh. Bản cài 1,7 MB, tỷ lệ làm đạt 95,5% so với 79,1% khi dùng Blender."
pubDate: 2026-12-03
category: 'AI Tools'
cover: ./cover.svg
---

Muốn một AI Agent dựng vật thể 3D, cách phổ biến hiện nay là cho nó điều khiển **Blender chạy ngầm** (headless) bằng script Python `bpy`. Cách này chạy được, nhưng nặng: bản cài gần 1 GB, khởi động chậm, và model phải viết rất nhiều code Python dài dòng, dễ sai.

**Forma** là một công cụ mã nguồn mở viết bằng Rust, làm đúng phần việc đó gọn hơn nhiều. Nó là một "engine" dựng mô hình 3D không giao diện, dành riêng cho agent, có ba dạng: dòng lệnh (CLI), thư viện WASM và MCP server.

![Ảnh tổng quan của Forma: so với Blender và 6 mô hình do Forma tự vẽ](./repo-tong-quan.png)

*Nguồn: [README của Forma](https://github.com/wrong-nebula/forma). Ảnh ghi bản cài 1,2 MB, còn phần chữ của README ghi khoảng 1,7 MB.*

**Tóm tắt nhanh:**

- **1,7 MB**: bản cài, so với 953 MB của Blender.
- **95,5%**: tỷ lệ làm đạt sau 3 lần thử, so với 79,1% khi dùng Blender.
- **~3,5×**: số token model phải viết ra ít hơn.
- **0 GPU**: tự vẽ ảnh xem trước 4 góc, không cần card đồ họa.

## 01. Agent viết "công thức", Forma dựng vật thể

Thay vì gọi hàng chục hàm Python, agent viết bằng một ngôn ngữ dạng ống nối tên **Forma-Pipe**. Mỗi bước nối với bước sau bằng dấu `|`, đọc gần như câu mô tả: tạo khối hộp, gán vật liệu, khoét lỗ giữa, khoét thêm 4 lỗ ở góc.

```text
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)
```

*Ví dụ lấy từ README của dự án: một tấm mặt bích (flange) bằng thép chải xước.*

![Sơ đồ: AI Agent viết pipe, Forma dựng mô hình kín, xuất ra glb, step, stl, 3mf, obj, svg, png, blend](./quy-trinh.svg)

Agent gửi script, Forma dựng mô hình và xuất ra định dạng cần dùng: glTF cho web/game, STEP cho CAD, STL/3MF cho in 3D.

Ngoài các khối cơ bản, Forma có sẵn những thao tác hay gặp khi dựng chi tiết cơ khí hoặc đồ vật: `bevel`, `shell`, `cut`, `pipe`, `loft`, `sweep`, `thread`, `text3d`, `pattern_radial`, `pattern_linear`, `decimate`, `subdivide`.

Agent cũng có thể chọn cạnh theo tên như `top_rim`, `outer_rim`, `vertical` để bo đúng chỗ, đặt vật này lên vật kia bằng `on(base)`, và kiểm tra khoảng hở giữa hai chi tiết bằng `clearance(a, b)`.

## 02. Nhẹ hơn khoảng 530 lần

Bản cài Forma khoảng **1,7 MB** (bản WASM khoảng 0,8 MB). Blender cần **953 MB**. Ở biểu đồ dưới, thanh của Forma gần như không nhìn thấy, và đó chính là điểm đáng nói.

![Biểu đồ dung lượng cài đặt: Blender 953 MB, Forma 1,7 MB](./dung-luong.svg)

*Số liệu theo README của dự án.*

## 03. Agent làm đúng nhiều hơn, viết ít hơn

Nhóm phát triển thử với **12 model AI từ 10 hãng** trên 6 bài dựng hình (tấm mặt bích, ống chữ T, hộp bo cạnh, đai ốc lục giác, cốc, bát có chân). Mỗi model được thử tối đa 3 lần cho mỗi bài.

![Biểu đồ: tỷ lệ làm đạt 79,1% với Blender và 95,5% với Forma; token 294.661 so với 84.551](./ty-le-va-token.svg)

![Kết quả của 12 model: độ khớp hình khối (IoU) và mức tiết kiệm token](./repo-benchmark.png)

*Nguồn: [README của Forma](https://github.com/wrong-nebula/forma). Hai cột là độ khớp hình khối trung bình (IoU), càng gần 1 càng đúng.*

Với riêng một model, mức tiết kiệm token lên tới 15,5 lần. Lý do khá dễ hiểu: script Forma ngắn. Trung vị độ dài code là **115 token**, trong khi script Blender tương đương cần **644 token**. Code ngắn thì ít chỗ để sai, và mỗi lần sửa lỗi cũng rẻ hơn.

| Tiêu chí | Blender (bpy) | Forma |
| --- | --- | --- |
| Bản cài | 953 MB | **~1,7 MB** |
| Làm đạt sau 3 lần thử | 79,1% | **95,5%** |
| Làm đạt ngay lần đầu | 55,2% | **67,2%** |
| Token model viết ra (tổng) | 294.661 | **84.551** |
| Khởi động + xuất GLB | 1.306,8 ms | **16,9 ms** |
| Bộ nhớ khi chạy | 223 MB | **6–14 MB** |

## 04. Có sẵn MCP server, chạy thử bằng một lệnh

MCP là cổng chuẩn để agent như Claude gọi thẳng một công cụ bên ngoài. Forma có sẵn MCP server với 4 công cụ: `eval`, `inspect`, `tx`, `export`. Không cần cài gì, chỉ cần Node.js:

```bash
# chạy MCP server, không cần cài đặt
npx -y -p forma-3d forma-3d-mcp
```

Khai báo trong cấu hình MCP của client:

```json
{
  "mcpServers": {
    "forma": {
      "command": "npx",
      "args": ["-y", "-p", "forma-3d", "forma-3d-mcp"]
    }
  }
}
```

Muốn chạy thẳng từ dòng lệnh và xuất luôn file 3D, ảnh xem trước và bản vẽ kỹ thuật:

```bash
npx -y forma-3d eval --strict --out flange.glb --render flange.png --draw flange.svg script.forma
```

Dự án còn kèm sẵn `SKILL.md`, `AGENTS.md`, `llms.txt` và một ngữ pháp GBNF, giúp model học cú pháp nhanh hoặc bị ràng buộc chỉ sinh ra code hợp lệ.

## 05. Tự vẽ ảnh xem trước 4 góc, không cần card đồ họa

Agent không có mắt, nhưng có thể "nhìn" mô hình qua ảnh. Forma tự vẽ một ảnh PNG gồm 4 góc nhìn: **chính diện, bên phải, từ trên, góc nghiêng**, chỉ bằng CPU, mất khoảng 4 ms, mỗi ảnh khoảng 20 đến 75 KB. Model đa phương thức xem ảnh đó để tự kiểm tra và sửa.

![Ảnh xem trước 4 góc do Forma xuất: chính diện, bên phải, từ trên, góc nghiêng](./repo-4-goc.png)

*Nguồn: [README của Forma](https://github.com/wrong-nebula/forma).*

Ngoài ảnh PNG, lệnh `forma draw` xuất một bản vẽ kỹ thuật dạng SVG có ghi kích thước, hợp để người kiểm tra lại nhanh.

## 06. Nên hiểu đúng trước khi dùng

> **Số liệu do chính nhóm làm Forma tự đo.** README có kèm báo cáo phương pháp và kiểm chứng, nhưng chưa có bên thứ ba đánh giá độc lập. Nên tự thử với bài toán của mình trước khi thay hẳn Blender.

- **Không phải bản thay toàn bộ Blender.** Forma nhắm vào phần dựng lưới, phép cắt ghép (boolean) và xem trước khi chạy ngầm. Diễn hoạt, điêu khắc, kết xuất ảnh đẹp vẫn là việc của Blender.
- **File STEP ở dạng mặt phẳng ghép.** Hình trụ được xấp xỉ bằng nhiều mặt phẳng, không phải mặt cong giải tích hay NURBS. Nếu cần CAD chính xác cho gia công, hãy lưu ý.
- **Giấy phép GPL-3.0.** Dùng nội bộ thoải mái, nhưng nếu nhúng vào sản phẩm phân phối ra ngoài thì phải tuân theo điều khoản mở mã nguồn của GPL.

## Tóm lại

Nếu bạn đang cho agent điều khiển Blender chỉ để dựng vài chi tiết đơn giản, Forma đáng thử: nhẹ hơn hàng trăm lần, khởi động gần như tức thì, và theo số liệu của nhóm phát triển thì agent làm đúng nhiều hơn với ít token hơn. Cách thử nhanh nhất là một dòng `npx` rồi nối vào Claude qua MCP.

Mã nguồn: [github.com/wrong-nebula/forma](https://github.com/wrong-nebula/forma)

*Bài viết tổng hợp từ README của dự án [Forma](https://github.com/wrong-nebula/forma) (GPL-3.0). Ảnh chụp màn hình trong bài lấy từ repo của dự án; các sơ đồ và biểu đồ còn lại được vẽ lại để giải thích.*
