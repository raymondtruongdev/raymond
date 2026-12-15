## 1. Phát triển

Khi chạy dev server, dùng chế độ chạy nền:

```
astro dev --background
```

Quản lý server chạy nền bằng `astro dev stop` (tắt), `astro dev status` (xem trạng thái) và `astro dev logs` (xem log).

## 2. Bài blog: chọn `.md` hay `.mdx`

Mỗi bài nằm trong một thư mục riêng, `src/content/blog/YYMMDD-HHMM-ten-bai/ten-bai.md` (hoặc `.mdx`), ảnh để cùng thư mục. Blog đọc được cả hai định dạng, địa chỉ bài lấy theo tên thư mục, nên đổi đuôi file không ảnh hưởng gì đến người đọc.

### 2.1. Mặc định dùng `.md`

Dùng cho bài chỉ có chữ, tiêu đề, danh sách, bảng, ảnh và khối code. Markdown thuần cho file nhỏ nhất, không vướng quy tắc cú pháp JSX, và Astro vẫn tối ưu ảnh `![](./anh.jpg)` như ở `.mdx`.

### 2.2. Chỉ dùng `.mdx` khi bài cần component hoặc dữ liệu

1. Một khối lặp lại nhiều lần (thẻ, khung ghi chú, hàng so sánh) và viết thành component thì mỗi mục chỉ còn một dòng dữ liệu, như `src/components/blog/AppGrid.astro`.
2. Bài cần logic, ví dụ `import.meta.glob('./*.{jpg,png}', { eager: true, import: 'default' })` để đưa cả thư mục ảnh vào component.
3. Cần nhúng thứ Markdown không làm được (widget tương tác, trình phát video).

### 2.3. Không viết HTML lặp lại trong `.md`

Không viết HTML lặp đi lặp lại trong bài `.md` để giả làm component: trong `.md`, Astro không xử lý `<img src="./x.jpg">` nên ảnh trong HTML bị vỡ, và file phình to. Hãy tạo component trong `src/components/blog/`, để CSS trong thẻ `<style>` của component (không để trong `src/styles/global.css`), rồi chuyển bài đó sang `.mdx`.

### 2.4. Khi chuyển một bài sang `.mdx`

1. `{` và `<` trong văn bản bị hiểu là JSX: escape (`\{`, `&lt;`) hoặc đặt trong inline code.
2. Không dùng được comment HTML `<!-- -->`, thay bằng `{/* */}`.
3. Đặt các dòng `import` và `export` ngay sau frontmatter.
4. Chạy `astro build` và mở trang kiểm tra, vì một lỗi cú pháp MDX làm hỏng cả bước build.

### 2.5. Không chuyển bài cũ

Không chuyển các bài `.md` cũ không cần component.

## 3. Tài liệu

Tài liệu đầy đủ: https://docs.astro.build

Đọc các hướng dẫn sau trước khi làm việc liên quan:

1. [Thêm trang, route động hoặc middleware](https://docs.astro.build/en/guides/routing/)
2. [Làm việc với component Astro](https://docs.astro.build/en/basics/astro-components/)
3. [Dùng component React, Vue, Svelte hoặc framework khác](https://docs.astro.build/en/guides/framework-components/)
4. [Thêm hoặc quản lý nội dung](https://docs.astro.build/en/guides/content-collections/)
5. [Thêm style hoặc dùng Tailwind](https://docs.astro.build/en/guides/styling/)
6. [Hỗ trợ nhiều ngôn ngữ](https://docs.astro.build/en/guides/internationalization/)
