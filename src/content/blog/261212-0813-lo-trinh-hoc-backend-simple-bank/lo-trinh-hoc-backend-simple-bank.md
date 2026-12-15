---
title: "Lộ trình học Backend qua dự án Simple Bank, và các khóa thay thế trên Coursera"
description: "Simple Bank của Tech School dạy backend bằng cách xây một hệ thống ngân hàng từ đầu: PostgreSQL, transaction, REST API, JWT/PASETO, Docker, CI/CD, AWS và Kubernetes. Bài này tóm tắt lộ trình, cách học hiệu quả và các khóa tương đương trên Coursera."
pubDate: 2026-12-12
category: 'Backend'
cover: ./cover.svg
---

Học backend qua các bài CRUD rời rạc thì dễ, nhưng khi phải ghép database, API, xác thực, test và triển khai thành một hệ thống thật thì thường bị hổng. **Simple Bank** là một dự án mã nguồn mở giải quyết đúng chỗ đó: bạn xây một backend mô phỏng ngân hàng từ con số 0, đi qua toàn bộ quy trình thiết kế, phát triển và đưa lên production.

Dự án thuộc khóa **Backend Master Class** của **Tech School**, viết bằng Go. Ngay cả khi bạn không dùng Go, cách các thành phần phối hợp với nhau vẫn áp dụng được cho stack khác.

**Tóm tắt nhanh:**

- Repo [techschool/simplebank](https://github.com/techschool/simplebank) **có lộ trình học bài bản**, nhưng lộ trình nằm ở chuỗi video, repo chỉ chứa code và README.
- Học miễn phí trên [YouTube](https://www.youtube.com/playlist?list=PLy_6D98if3ULEtXtNSY_2qN21VCKgoQAE), hoặc trả phí trên [Udemy](https://www.udemy.com/course/backend-master-class-golang-postgresql-kubernetes/) để có Q&A và chứng chỉ. **Không có trên Coursera**.
- Nếu bắt buộc học trên Coursera, ghép **một chứng chỉ Backend** với **một khóa chuyên sâu Database** (SQL + NoSQL).

## 01. Simple Bank dạy những gì

- Thiết kế database với **PostgreSQL**.
- Quản lý tài khoản, số dư và giao dịch chuyển tiền.
- Xử lý **database transaction**, **isolation level** và deadlock.
- Xây **RESTful API** với Go và Gin.
- Xác thực và bảo mật API với **JWT** và **PASETO**.
- Viết unit test và **mock database**.
- Đóng gói ứng dụng bằng **Docker**.
- Tự động hóa **CI/CD** với GitHub Actions.
- Triển khai lên **AWS** và **Kubernetes**.
- Quản lý thông tin nhạy cảm (secret) trong môi trường production.

Điểm đáng giá nhất là bài toán ngân hàng buộc bạn phải nghĩ đến tính đúng đắn của dữ liệu: hai giao dịch chuyển tiền chạy cùng lúc thì số dư có bị sai không, deadlock xảy ra khi nào. Đây là thứ các bài CRUD thông thường không chạm tới.

## 02. Lộ trình bốn chặng

Khóa học đi từ nền tảng dữ liệu đến triển khai và mở rộng:

| Chặng | Nội dung chính |
| --- | --- |
| 1. Database & Transaction | Thiết kế schema bằng [dbdiagram.io](https://dbdiagram.io) (DBML), chạy PostgreSQL bằng Docker, viết migration, sinh code CRUD bằng [sqlc](https://github.com/sqlc-dev/sqlc) (có so sánh các cách làm việc với DB trong Go), unit test, xử lý transaction và deadlock |
| 2. REST API, Config & Auth | REST API với [Gin](https://github.com/gin-gonic/gin), đọc cấu hình bằng [Viper](https://github.com/spf13/viper), đăng ký/đăng nhập người dùng, băm mật khẩu, phát hành và xác thực token JWT hoặc PASETO, test API với mock DB |
| 3. Docker, CI/CD & Cloud | Đóng gói container, ghép dịch vụ bằng `docker-compose`, chạy test tự động bằng GitHub Actions, đẩy image lên ECR, dựng DB trên AWS RDS, quản lý secret với AWS Secrets Manager, triển khai lên EKS và cấu hình tên miền |
| 4. Nâng cao | gRPC, background worker với Redis, tối ưu và tăng cường bảo mật hệ thống, các bài bổ sung |

## 03. Học ở đâu

- **YouTube (miễn phí):** kênh TECH SCHOOL có [playlist *Backend Master Class*](https://www.youtube.com/playlist?list=PLy_6D98if3ULEtXtNSY_2qN21VCKgoQAE) bám sát từng phần trong repo.
- **Udemy (trả phí):** khóa [*Backend Master Class [Golang + Postgres + Kubernetes + gRPC]*](https://www.udemy.com/course/backend-master-class-golang-postgresql-kubernetes/), nội dung tương tự YouTube nhưng sắp xếp gọn theo section, có Q&A và chứng chỉ hoàn thành.
- **DEV.to:** [Tech School](https://dev.to/techschoolguru) đăng bài viết tóm tắt cho từng bài giảng (schema, sqlc, Docker, GitHub Actions, AWS/EKS...), tiện tra cứu mà không cần tua video.

## 04. Cách học hiệu quả

1. **Đừng đọc code thành phẩm ngay từ đầu.** Auth, gRPC, worker, deploy được ghép vào dần dần; nhảy thẳng vào code cuối sẽ rất dễ ngợp.
2. **Xem video theo thứ tự và tự gõ lại.** Chạy thử `Makefile`, migration và test trên máy mình, chỉ đối chiếu với repo khi gặp lỗi.
3. **Dùng lịch sử commit làm mốc.** Commit đi theo từng bước xây tính năng, nên có thể checkout về đúng thời điểm của bài đang học.
4. **Cẩn thận phần Cloud/Infra.** Một số bài và cấu hình đã có từ vài năm trước. Khi làm phần AWS, Kubernetes hoặc dùng phiên bản Go và thư viện mới, có thể bạn phải sửa cú pháp hoặc tham số cho hợp với hiện tại.

## 05. Nếu muốn học trên Coursera

Simple Bank không có trên Coursera, và Coursera cũng không có một chứng chỉ đơn lẻ nào dạy sâu cả backend lẫn SQL và NoSQL ở mức hệ thống như vậy. Cách hợp lý là **ghép một chương trình Backend chính với một khóa chuyên sâu Database**, đều nằm trong gói Coursera Plus.

### Chọn một chương trình Backend chính

| Tiêu chí | [IBM Back-End Development](https://www.coursera.org/professional-certificates/ibm-backend-development) | [Meta Back-End Developer](https://www.coursera.org/professional-certificates/meta-back-end-developer) |
| --- | --- | --- |
| Stack chính | Python, Flask, Django, SQL | Python, Django, MySQL, Django REST Framework |
| Thế mạnh | Kiến trúc và vận hành: Docker, Kubernetes, OpenShift, microservices, serverless, bảo mật và giám sát | Nền tảng web và API chuẩn chỉnh: thiết kế CSDL quan hệ, REST API, cấu trúc dự án monolith gọn gàng |
| SQL / NoSQL | SQL và ORM qua Django, NoSQL chỉ ở mức giới thiệu | Tập trung SQL (MySQL) và Django ORM |
| Độ gần với Simple Bank | Cao hơn (container, orchestration, microservices) | Thấp hơn (thiên về web app và API) |

Nếu muốn tư duy hệ thống và triển khai gần tinh thần Simple Bank, chọn **IBM Back-End Development**. Đã vững Git, Linux và Python thì có thể bỏ qua vài khóa nhập môn đầu, bắt đầu từ khóa về Django với SQL.

### Bổ sung chuyên sâu Database

Các chứng chỉ backend tổng hợp thường chỉ dạy SQL cơ bản và lướt qua NoSQL, nên học kèm:

- [**PostgreSQL for Everybody**](https://www.coursera.org/specializations/postgresql-for-everybody) (University of Michigan): thiết kế schema, index, tối ưu truy vấn, transaction và JSONB ngay trong PostgreSQL. Rất sát với cách Simple Bank dùng Postgres.
- [**Introduction to NoSQL Databases**](https://www.coursera.org/learn/introduction-to-nosql-databases) (IBM): phân biệt khi nào dùng Document (MongoDB), Key-Value (Redis), Column-family (Cassandra) và Graph, có lab thực hành.
- Muốn học Go trước rồi quay lại Simple Bank: [**Programming with Google Go**](https://www.coursera.org/specializations/google-golang) (UC Irvine).

### Thứ tự gợi ý

1. Học **IBM Back-End Development** làm trục chính.
2. Song song, học **PostgreSQL for Everybody** để chắc index, transaction, lock.
3. Học **Introduction to NoSQL Databases** để nắm mô hình Document và Key-Value.
4. Sau cùng, làm lại Simple Bank (bằng Go hoặc chuyển sang stack của bạn) như một dự án tổng hợp.

## Tóm lại

Simple Bank là một trong những tài nguyên tốt nhất để thấy một backend hoàn chỉnh trông như thế nào, từ bảng `accounts` đến cluster Kubernetes, và học miễn phí được trên YouTube. Coursera phù hợp khi bạn cần chứng chỉ hoặc muốn có lộ trình có cấu trúc hơn, nhưng nên ghép thêm khóa Database chuyên sâu để bù chỗ thiếu.

Mã nguồn: [github.com/techschool/simplebank](https://github.com/techschool/simplebank) · Video: [YouTube](https://www.youtube.com/playlist?list=PLy_6D98if3ULEtXtNSY_2qN21VCKgoQAE) · [Udemy](https://www.udemy.com/course/backend-master-class-golang-postgresql-kubernetes/) · Bài viết: [DEV.to](https://dev.to/techschoolguru)

*Nội dung khóa học trên Coursera và Udemy có thể thay đổi theo thời gian, hãy kiểm tra trang khóa học trước khi đăng ký. Ảnh bìa được vẽ riêng cho bài này.*
