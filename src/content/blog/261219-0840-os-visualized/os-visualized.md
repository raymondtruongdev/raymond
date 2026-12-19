---
title: "OS Visualized: học hệ điều hành qua hoạt ảnh isometric tương tác"
description: "OS Visualized là trang web miễn phí dạy khái niệm hệ điều hành bằng 55 bài học có hoạt ảnh isometric (giả 3D) chạy từng bước. Bài này giới thiệu cấu trúc khóa học, cách một bài học vận hành và ai nên dùng."
pubDate: 2026-12-19
category: 'Education'
cover: ./cover.jpg
---

[OS Visualized](https://os-visualized.vercel.app/) là trang web dạy các khái niệm hệ điều hành (Operating System) bằng hình ảnh động thay vì chỉ có chữ và sơ đồ tĩnh. Mỗi bài học là một cảnh được dựng theo phong cách isometric: CPU, RAM, ổ đĩa, tiến trình hiện ra như những khối đồ vật trên các tấm đế, và bạn bấm từng bước để xem chúng tương tác với nhau. Trang do **Dilum Sanjaya** thiết kế (tài khoản X: @DilumSanjaya), giao diện bằng tiếng Anh, có sẵn chế độ sáng/tối.

> **Lưu ý:** Trang không công bố mã nguồn hay thông tin kỹ thuật. Những gì bài viết này nói đều lấy từ việc mở và dùng thử trang ngày 19/12/2026, không phải từ tài liệu của tác giả.

## 1. Vấn đề nó giải quyết

Hệ điều hành là môn nổi tiếng khó hình dung. Context switch, paging, deadlock đều là những thứ xảy ra bên trong máy, không nhìn thấy được. Sách giáo khoa thường vẽ vài hình hộp và mũi tên, còn bạn phải tự tưởng tượng ra chuyển động.

OS Visualized đi theo hướng ngược lại: biến cái vô hình thành vật thể có thể nhìn thấy và bấm từng bước.

![Bài đầu tiên "What Is an Operating System?": khối OS ở giữa nối với CPU, bộ nhớ, thiết bị I/O, bộ lập lịch và các tiến trình P1, P2, P3](./cover.jpg)

Trong bài mở đầu, khối OS nằm giữa, nối bằng các đường cam tới CPU, Memory, I/O Devices, Scheduling và Processes. Chỉ nhìn bức tranh này là đã hiểu OS là "người điều phối" chia tài nguyên cho các chương trình, rồi mới đọc phần giải thích.

## 2. Khóa học gồm những gì

Khóa học có **55 bài**, chia thành 10 phần:

| Phần | Số bài | Nội dung |
| --- | --- | --- |
| 01. Foundations | 8 | Khái niệm OS, interrupt, khởi động máy, user/kernel mode, system call |
| 02. Processes & Threads | 8 | Tiến trình, trạng thái và PCB, context switching, IPC, luồng |
| 03. CPU Scheduling | 5 | FCFS, SJF, Round Robin, hàng đợi đa mức, lập lịch đa nhân |
| 04. Concurrency | 8 | Race condition, lock, semaphore, monitor, deadlock |
| 05. Memory | 9 | Address space, paging, TLB, page fault, thrashing, copy-on-write |
| 06. I/O & Storage | 6 | Driver, vòng đời một yêu cầu I/O, HDD/SSD, lập lịch đĩa, RAID |
| 07. File Systems | 4 | Tệp và thư mục, cấp phát khối, journaling |
| 08. Protection & Security | 3 | Kiểm soát truy cập, tấn công, phòng thủ |
| 09. Virtualization | 2 | Máy ảo, hypervisor, container |
| 10. Putting It All Together | 2 | Vòng đời một chương trình, chuyện gì xảy ra khi bấm một phím |

Thứ tự đi từ nền tảng lên các chủ đề khó dần, khá sát với giáo trình hệ điều hành ở đại học. Ngoài mục Tutorials còn có **Playground**, **Exercises** và **Reference**, tôi chưa dùng sâu ba mục này nên không đánh giá ở đây. Thanh bên có tiến độ (0/55) và ô tìm kiếm nhanh bằng phím ⌘K.

## 3. Một bài học vận hành ra sao

Mỗi bài chia thành vài bước (bài đầu có 7 bước, bài Paging có 8), thời lượng khoảng 8 phút. Bố cục ba phần:

1. **Ở giữa là cảnh hoạt ảnh.** Mỗi bước đổi cảnh hoặc chạy một chuyển động.
2. **Bên phải là lời giải thích** của bước đó, kèm khung *Insight* hoặc công thức, và danh sách "You'll learn" được tích dần khi bạn đi qua.
3. **Ở dưới là thanh điều hướng**: nút Previous/Next và các ô số để nhảy tới bước bất kỳ.

Ví dụ bước 4 của bài Paging (bài 32/55) minh họa cách dịch địa chỉ:

![Bài Paging, bước 4: địa chỉ logic 0x2064 tách thành trang 2 và offset 064, tra bảng trang ra frame 7, địa chỉ vật lý có offset 064](./paging.jpg)

Với trang 4 KB, địa chỉ tách làm hai: 12 bit thấp là offset trong trang, phần còn lại là số trang. Địa chỉ `0x2064` là trang 2, offset `0x064`. CPU tra số trang trong bảng trang (page table) để ra số frame, còn offset giữ nguyên:

```
physical = frame × 4096 + offset
```

Trong ảnh có thể thấy cả chuỗi đó: ô địa chỉ logic `2 | 064` đi vào bảng trang, dòng `2 → 7` sáng lên, rồi ô địa chỉ vật lý `7 | 064` hiện ra, trong khi các khối trang nằm trên dải Physical memory. Một đoạn giải thích dài ở sách có thể không rõ bằng nhìn một lần.

## 4. "3D" ở đây là gì

Trang có phong cách 3D, nhưng theo những gì tôi kiểm tra trong DOM thì **không có phần tử canvas nào**; cảnh được dựng bằng hơn 100 phần tử SVG theo góc nhìn isometric (giả 3D, không xoay tự do như WebGL). Cách này có lợi: hình sắc nét ở mọi kích cỡ màn hình, nhẹ, và chạy mượt mà không cần card đồ họa. Bạn không xoay được camera, nhưng với mục đích dạy học thì góc nhìn cố định lại giúp tập trung hơn.

## 5. Ai nên dùng

- **Sinh viên học môn Hệ điều hành** cần hình dung paging, scheduling, deadlock trước khi đọc giáo trình.
- **Lập trình viên backend/DevOps** muốn hiểu nền tảng bên dưới: context switch, page fault, container khác máy ảo ở đâu.
- **Người chuẩn bị phỏng vấn**: các câu hỏi như "chuyện gì xảy ra khi bạn bấm một phím" đều có sẵn một bài ở phần cuối.

Hạn chế cần biết: nội dung hoàn toàn bằng tiếng Anh (trang có chọn ngôn ngữ nhưng tôi chỉ dùng bản EN), và đây là khóa học khái niệm, không thay thế việc đọc mã nguồn kernel hay làm bài tập lập trình.

## 6. Cách bắt đầu

Mở [bài đầu tiên](https://os-visualized.vercel.app/#/what-is-an-os/1), bấm Next qua 7 bước, rồi đi theo thứ tự các phần. Nếu đã biết cơ bản, nhảy thẳng tới bài bạn còn mơ hồ nhờ thanh bên hoặc ⌘K. Thử bài [Paging](https://os-visualized.vercel.app/#/paging/1) trước nếu muốn thấy trang mạnh nhất ở chỗ nào.
