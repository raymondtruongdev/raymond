---
title: "Modern Web Guidance: dạy AI Agent viết web hiện đại thay vì code cũ"
description: "Modern Web Guidance là skill mã nguồn mở của đội Chrome, đưa hướng dẫn và dữ liệu tương thích trình duyệt vào ngữ cảnh của AI Agent để nó dùng API web mới thay vì mẫu code lỗi thời."
pubDate: 2026-12-10
category: 'AI Tools'
cover: ./cover.svg
---

Nhờ AI viết một cái modal, nó thường cho bạn `div` phủ nền đen, vài chục dòng JavaScript quản lý focus và z-index, trong khi trình duyệt đã có sẵn `<dialog>` và Popover API từ lâu. Lý do khá đơn giản: dữ liệu huấn luyện chứa rất nhiều code cũ, nên model quen tay với cách làm cũ.

**Modern Web Guidance** là bộ skill mã nguồn mở do nhóm Google Chrome cùng các nhóm Microsoft Edge, Mozilla Firefox, MDN và cộng đồng đứng sau. Nó đưa hướng dẫn cô đọng, kèm dữ liệu tương thích trình duyệt, thẳng vào ngữ cảnh của agent đúng lúc agent chuẩn bị viết code web.

**Tóm tắt nhanh:**

- **280 tính năng web** và **210 tình huống thực tế** (modal, bảng dữ liệu, form, dark mode, hiệu năng, trợ năng...).
- Agent gọi một CLI để **tìm và nạp đúng guide**, chạy cục bộ, không cần API key.
- Hoạt động với Claude Code, Codex, Gemini/Antigravity, GitHub Copilot, Cursor và các agent khác.
- Giấy phép **Apache-2.0**, repo có gần 30 nghìn sao.

## 01. Cách hoạt động

![Sơ đồ ba bước: kích hoạt skill, tìm kiếm cục bộ, nạp hướng dẫn vào ngữ cảnh](./quy-trinh.svg)

1. **Kích hoạt**: skill tự bật khi tác vụ liên quan đến HTML, CSS hoặc JavaScript phía trình duyệt. Backend, Docker, CI/CD, công cụ build thì được loại trừ ngay trong mô tả skill.
2. **Tìm kiếm cục bộ**: agent chạy `search` với một câu truy vấn ngắn 2 đến 5 từ, ví dụ "light dismiss dialog". Công cụ khớp truy vấn bằng mô hình embedding chạy offline kết hợp BM25.
3. **Nạp guide**: agent gọi `retrieve` theo ID và nhận về mẫu code, các điểm cần lưu ý và phương án dự phòng cho trình duyệt cũ.

Cuối cùng agent đối chiếu code vừa viết với guide, và nhắc ngắn gọn rằng nó đã dùng Modern Web Guidance.

Bạn có thể tự thử mà không cần cài:

```bash
npx modern-web-guidance@latest search "animate a dialog modal backdrop"
npx modern-web-guidance@latest retrieve "animate-to-from-top-layer"
```

## 02. Guide trông như thế nào

Mỗi guide là một file Markdown viết cho agent đọc. Lấy guide **navigation-drawer** (ngăn kéo điều hướng) làm ví dụ, nó hướng dẫn:

- Dùng `<dialog>` mở bằng `showModal()`, để trình duyệt lo việc làm mờ phần còn lại của trang, phím Escape và trả focus.
- Dùng **CSS scroll-snap** với hai điểm dừng "mở" và "đóng", nên thao tác vuốt do trình duyệt xử lý, không cần code theo dõi con trỏ.
- Gắn độ mờ của lớp nền vào vị trí cuộn bằng **scroll-driven animation**.
- Dùng `IntersectionObserver` để biết khi nào ngăn kéo đã ra hẳn hoặc vào hẳn.

Guide cũng nói rõ khi nào đổi cách làm: nếu cùng phần tử đó còn đóng vai thanh bên cố định trên màn hình rộng, hãy chuyển sang `popover="manual"` và tự xử lý chế độ modal. Phần "đánh đổi" như vậy là thứ model hay bỏ sót nếu chỉ dựa vào trí nhớ.

## 03. Phạm vi nội dung

Các nhóm chính:

| Nhóm | Ví dụ |
| --- | --- |
| Trải nghiệm | View Transitions, animation vào/ra, parallax khi cuộn |
| Bố cục CSS | container queries, `subgrid`, `oklch`, `text-wrap` |
| Hiệu năng | preload tức thì, chẩn đoán INP, `scheduler.yield` |
| Form và UI | Anchor Positioning, Popover, `:user-invalid`, `field-sizing` |
| Trợ năng | dùng được với trình đọc màn hình và bàn phím |
| AI tích hợp sẵn | API dịch, tóm tắt, nhận diện ngôn ngữ chạy ngay trên máy |

Ngoài ra còn gói **chrome-extensions** cho Manifest V3, service worker và việc đăng lên Chrome Web Store.

## 04. Dùng tính năng mới một cách an toàn

Dự án không chỉ bảo "cứ dùng cái mới":

- **Fallback nhẹ**: ưu tiên phương án dự phòng dưới 50 dòng hoặc polyfill tải có điều kiện, thay vì kéo cả thư viện nặng.
- **Phân biệt loại tính năng**: thứ chỉ để tăng cường (như preload) thì trình duyệt cũ bỏ qua cũng không sao, còn hành vi quan trọng (như điều khiển dialog) thì có fallback kỹ.
- **Ghi chú điểm gai góc**, ví dụ giới hạn 64KB của `fetchLater()`.
- **Theo dữ liệu Baseline** để biết trình duyệt nào đã hỗ trợ.
- **Cổng chặn tính năng thử nghiệm**: guide về Origin Trial hoặc tính năng chỉ một engine hỗ trợ và còn mới thì vẫn tìm thấy được, nhưng `retrieve` sẽ chặn cho đến khi bạn đồng ý.

Muốn mở khoá, tạo file `.mwgrc` ở gốc dự án (commit được để cả nhóm dùng chung):

```bash
npx modern-web-guidance@latest set-allow-origin-trials
npx modern-web-guidance@latest set-allow-volatile-features
```

## 05. Hiệu quả: dựa trên số liệu eval

Nhóm tác giả chạy eval bằng cách giao agent các tác vụ thực trên ứng dụng mẫu, ví dụ "làm ảnh tải nhanh hơn", với câu lệnh không nhắc tên API nào. Playwright chấm điểm từng yêu cầu. Mỗi tác vụ chạy hai lần, có và không có guide.

Bảng kết quả gần nhất trong README (229 tác vụ):

| Ngày | Agent + model | Không guide → có guide |
| --- | --- | --- |
| 6/12 | Claude Code (opus-5-5) | 54% → 93% (+39 điểm %) |
| 6/12 | Antigravity CLI | 55% → 98% (+43 điểm %) |
| 20/11 | Codex CLI | 49% → 85% (+36 điểm %) |

Chỗ đáng chú ý là họ còn **cắt bớt** những lời khuyên mà model vốn đã làm đúng, nên guide gọn và đỡ tốn token. Cần nhớ đây là số liệu do chính tác giả công bố, trên bộ tác vụ của họ. Xem chi tiết từng agent, từng guide ở [bảng eval](https://googlechrome.github.io/modern-web-guidance-src/).

## 06. Cài đặt

Cần Node.js 22 trở lên:

```bash
npx modern-web-guidance@latest install
```

Lệnh này mở trình hướng dẫn cài đặt tương tác. Nếu thích, có thể dùng các cách khác:

```bash
npx skills add GoogleChrome/modern-web-guidance      # Vercel Skills CLI
gh skill install GoogleChrome/modern-web-guidance    # GitHub CLI
```

Với Claude Code:

```text
/plugin marketplace add GoogleChrome/modern-web-guidance
/plugin install modern-web-guidance@googlechrome
```

Nếu trước đó bạn cài qua marketplace `claude-plugins-official`, bản đó đã dừng cập nhật ở v0.0.194, README khuyên gỡ ra rồi chuyển sang marketplace `googlechrome`. Cập nhật về sau bằng `npx modern-web-guidance@latest update`.

Có thêm lệnh `legacy-scan` để quét codebase tìm mẫu code cũ cần hiện đại hoá:

```bash
npx modern-web-guidance@latest legacy-scan .
```

Theo skill, lệnh này chỉ phủ khoảng 20% nội dung guide và chỉ nên dùng khi bạn muốn hiện đại hoá cả dự án, không phải khi sửa một component cụ thể.

## 07. Cần lưu ý

- **Có thu thập dữ liệu ẩn danh.** Google ghi số lượt cài, tên agent, ID guide được nạp và các truy vấn tìm kiếm do agent sinh ra (không thu prompt gốc của bạn). Tắt bằng `--telemetry=false`, `"telemetry": false` trong `.mwgrc`, hoặc biến môi trường `DISABLE_TELEMETRY=1`.
- **Cần mạng khi cập nhật.** CLI dùng `npx` để guide luôn mới; sau khi đã cache, chạy offline được bằng `npx --offline`.
- **Không thay thế việc kiểm tra.** Guide giảm khả năng agent viết code cũ, nhưng vẫn cần bạn thử trên các trình duyệt mà người dùng của bạn dùng.
- **Chỉ cho web phía trình duyệt.** Backend, hạ tầng, công cụ build nằm ngoài phạm vi.

## Tóm lại

Nếu bạn hay nhờ agent viết giao diện, Modern Web Guidance là cách rẻ để nó bớt "code theo thói quen cũ": một lệnh cài, không cần API key, và có số liệu eval đi kèm. Mình sẽ bắt đầu bằng việc cài nó rồi nhờ agent làm một modal hoặc tooltip, so sánh với kết quả trước đó.

Mã nguồn: [github.com/GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) · Tài liệu: [developer.chrome.com/docs/modern-web-guidance](https://developer.chrome.com/docs/modern-web-guidance)

*Bài viết tổng hợp từ README và SKILL.md của dự án [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (Apache-2.0), số liệu theo README tại ngày 10/12/2026. Ảnh bìa và sơ đồ quy trình được vẽ riêng cho bài này.*
