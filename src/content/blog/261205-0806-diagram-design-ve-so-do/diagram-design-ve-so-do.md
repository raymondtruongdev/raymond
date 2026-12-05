---
title: "Diagram Design: bảo AI Agent vẽ sơ đồ đẹp, đúng màu thương hiệu của bạn"
description: "Diagram Design là skill mã nguồn mở giúp AI Agent vẽ 54 loại sơ đồ thành một file HTML + SVG tự chứa, theo màu và font của website bạn, nhập lại được từ draw.io và Mermaid."
pubDate: 2026-12-05
category: 'AI Tools'
cover: ./cover.svg
---

Nhờ AI vẽ sơ đồ kiến trúc, kết quả thường là mấy ô bo tròn na ná nhau, chẳng ăn nhập gì với trang web hay slide của bạn. Còn tự kéo thả trong Figma thì mất cả nửa tiếng cho một hình.

**Diagram Design** là một "agent skill" mã nguồn mở của Cathryn Lavery giải quyết đúng chỗ đó. Bạn mô tả bằng lời, agent trả về **một file `.html` chứa sơ đồ SVG**, mở bằng cách nhấp đúp là xem được. Theo tác giả, model vốn đã hiểu nội dung, thứ nó thiếu là gu thẩm mỹ, nên họ viết cái gu đó ra thành luật cho agent làm theo.

![Ảnh bìa của dự án Diagram Design với các sơ đồ vòng lặp, Sankey và radar](./repo-tong-quan.webp)

*Nguồn: [README của Diagram Design](https://github.com/cathrynlavery/diagram-design).*

**Tóm tắt nhanh:**

- **54 loại sơ đồ**, mỗi loại có ba kiểu: nền sáng, nền tối và bản trình bày đầy đủ.
- **Một file HTML + SVG**, không cần build, không cần JavaScript, không cần ảnh ngoài.
- **Theo thương hiệu của bạn**: lấy màu và font từ website.
- **Vẽ lại** sơ đồ có sẵn từ draw.io, Mermaid, Excalidraw, PlantUML.
- Giấy phép **MIT**.

## 01. Gõ một câu, nhận một sơ đồ

Bạn không cần học cú pháp. Chỉ cần nói với agent, ví dụ:

```text
Make me an architecture diagram of my app: frontend, backend, database, Redis cache.
I need a quadrant showing Q2 projects by impact vs effort.
Give me a sequence of a bearer call with token refresh on 401.
```

![Ảnh động: gõ yêu cầu vào phiên làm việc với agent và nhận về sơ đồ kiến trúc hoàn chỉnh](./repo-demo.gif)

*Ảnh động minh họa lấy từ README của dự án.*

Agent chọn loại sơ đồ phù hợp, nói trước kế hoạch (loại, kích thước, những gì sẽ lược bỏ) rồi mới vẽ.

![Sơ đồ quy trình năm bước: bạn mô tả, agent chọn loại, đọc hướng dẫn, viết một file HTML, xuất SVG hoặc PNG](./quy-trinh.svg)

Điểm hay là agent **chỉ đọc hướng dẫn của đúng loại đang vẽ**. Hỏi flowchart thì nó nạp `SKILL.md` và `type-flowchart.md`, không nạp 53 loại còn lại. Nhờ vậy ngữ cảnh gọn, đỡ tốn token.

## 02. 54 loại sơ đồ

Từ những loại quen thuộc (kiến trúc, flowchart, sequence, ER, timeline, swimlane) đến biểu đồ (cột, đường, scatter, Sankey, treemap, heatmap) và các loại chuyên hơn như Wardley map, fishbone, service blueprint hay sơ đồ triển khai. Dưới đây là ba ví dụ trong repo.

![Sơ đồ kiến trúc: trình duyệt, Cloudflare, Astro, MDX và CMS](./repo-architecture.png)

*Kiến trúc: thành phần và đường nối. Màu cam chỉ dành cho phần cần nhìn đầu tiên.*

![Sơ đồ sequence: yêu cầu bài viết đi qua Cloudflare tới máy chủ gốc rồi trả về](./repo-sequence.png)

*Sequence: các thông điệp theo thứ tự thời gian.*

![Ma trận bốn góc phần tư xếp các việc theo tác động và công sức](./repo-quadrant.png)

*Quadrant: xếp việc theo tác động và công sức. Nguồn ba ảnh: [thư mục screenshots của repo](https://github.com/cathrynlavery/diagram-design/tree/main/docs/screenshots).*

Muốn xem hết, mở [gallery trực tuyến](https://cathrynlavery.github.io/diagram-design/).

## 03. Luật thiết kế khiến nó không giống "đồ AI"

| Quy tắc | Nội dung |
| --- | --- |
| Màu nhấn | Một màu duy nhất, cho 1 đến 2 phần tử quan trọng |
| Đường viền | Mảnh 1px, không đổ bóng, bo góc tối đa 10px |
| Lưới | Mọi tọa độ, chiều rộng, khoảng cách đều chia hết cho 4 |
| Font | Instrument Serif cho tiêu đề, Geist cho tên ô, Geist Mono cho chi tiết kỹ thuật |
| Mật độ | Mục tiêu 4/10, ưu tiên lược bớt |

> Tác giả tóm lại: thao tác chất lượng nhất thường là **xóa bớt**. Mỗi ô phải xứng đáng với chỗ của nó.

Sơ đồ cũng có tiêu đề và mô tả cho trình đọc màn hình, và màu chữ được kiểm tra độ tương phản.

## 04. Đổi sang màu của chính bạn

Mặc định sơ đồ dùng bảng màu đen và cam quýt. Muốn khớp với trang của mình, chỉ cần nói:

```text
onboard diagram-design to https://yoursite.com
```

Agent tải trang chủ, lấy màu và font chính, gán vào các vai trò (nền, chữ, màu nhấn, liên kết), **cho bạn xem thay đổi trước** rồi mới ghi lại. Từ đó mọi sơ đồ mới đều theo bộ màu này. Màu nào không đủ tương phản ở cỡ chữ nhỏ, skill sẽ đề xuất giá trị thay thế và giải thích lý do.

Nếu làm cho nhiều khách hàng, bạn lưu mỗi bộ màu thành một hồ sơ riêng và đánh dấu trong từng dự án.

## 05. Vẽ lại sơ đồ cũ

Đã có sẵn file draw.io hay đoạn Mermaid? Skill đọc nội dung rồi **vẽ lại** theo phong cách của nó, thay vì chỉ chuyển định dạng.

![Sơ đồ được vẽ lại từ file draw.io: ứng dụng web và di động, API Gateway, các dịch vụ và kho dữ liệu](./repo-import-drawio.png)

*Một file draw.io 12 ô được vẽ lại cho bài blog: sáu màu pastel gom về một màu nhấn. Nguồn: [README của Diagram Design](https://github.com/cathrynlavery/diagram-design).*

```text
/diagram-design:import-drawio platform.drawio
/diagram-design:import-mermaid architecture.mmd --size=slide-16x9 --detail=simplified
```

Bạn chỉnh được bốn thứ: **định dạng** (HTML, SVG, PNG), **kích thước** (ảnh trong bài, slide, ảnh mạng xã hội, khổ in), **mức chi tiết** (giữ gần đủ, vừa phải, hoặc tối đa 7 ô) và **người đọc** (kỹ sư, hỗn hợp, lãnh đạo). Sau mỗi lần nhập, agent liệt kê những gì đã gộp hoặc bỏ để bạn kiểm tra.

## 06. Cài đặt

Dùng được với các công cụ đọc được Agent Skills như Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI:

```bash
npx skills add cathrynlavery/diagram-design
```

Riêng Claude Code, nên cài qua plugin marketplace để có cập nhật và các lệnh gạch chéo:

```text
/plugin marketplace add cathrynlavery/diagram-design
/plugin install diagram-design@diagram-design
```

Muốn xuất PNG thì cài thêm Playwright một lần:

```bash
pip install playwright && playwright install chromium
```

Ngoài ra repo còn có MCP server (kiểm tra, xem trước, xuất file) và một GitHub Action để tự kiểm tra các sơ đồ đã commit, ví dụ chữ tràn khỏi ô sau khi ai đó sửa nhãn.

## 07. Khi nào không nên dùng

Chính tác giả cũng nói rõ giới hạn:

- **Sơ đồ nằm trong Git và đổi liên tục** thì Mermaid hợp hơn: so sánh được thay đổi và GitHub hiển thị sẵn.
- **Kết quả phụ thuộc model.** Cùng một yêu cầu có thể ra bố cục khác nhau ở hai lần chạy.
- **Không phải định dạng để sửa tay.** Không có canvas để kéo ô; muốn đổi thì nhờ agent hoặc sửa trực tiếp SVG.
- **Danh sách, so sánh trước sau** thì dùng bảng hoặc gạch đầu dòng.

Về riêng tư: dự án cho biết không có máy chủ và không thu thập dữ liệu. Tuy vậy, nội dung bạn đưa vào vẫn được nhà cung cấp agent xử lý, và file xuất ra mặc định tải font từ Google Fonts. Cần chạy hoàn toàn ngoại tuyến thì yêu cầu dùng font hệ thống.

## Tóm lại

Nếu bạn hay viết blog, tài liệu hay làm slide và cần hình minh họa gọn, đồng bộ với thương hiệu, Diagram Design đáng thử. Cách bắt đầu: cài skill, chạy onboarding với website của mình, rồi nhờ agent vẽ một sơ đồ bạn đang cần. Trước đó hãy tự hỏi: người đọc có hiểu nhanh hơn nhờ hình này không? Nếu không, một đoạn văn là đủ.

Mã nguồn: [github.com/cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)

*Bài viết tổng hợp từ README của dự án [Diagram Design](https://github.com/cathrynlavery/diagram-design) (MIT, © 2025 Cathryn Lavery), bản 2.6.192. Ảnh bìa bài viết và sơ đồ quy trình được vẽ riêng cho bài này; các ảnh còn lại lấy từ repo của dự án.*
