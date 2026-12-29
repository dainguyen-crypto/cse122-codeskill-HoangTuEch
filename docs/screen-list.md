# CodeSkill – Screen List (Bảng kiểm kê màn hình)

Tổng: **26 trang HTML** trong `pages/`. Thành phần dùng chung: sidebar + header + breadcrumb (do `js/main.js` dựng theo vai trò), card, table, form, modal, toast, badge, trạng thái loading/empty/error.

## A. Khách (3) – role `visitor`, không cần đăng nhập
| # | File | Mục đích | Nghiệp vụ chính | Trạng thái | Thành phần dùng chung |
|---|---|---|---|---|---|
| 1 | `visitor-problem-overview.html` | Tổng quan thư viện | Đọc problems/topics, thống kê, biểu đồ độ khó | loading, empty | shell, card, charts |
| 2 | `visitor-problem-statements.html` | Xem đề bài mẫu | Chọn + tìm bài, hiện đề (KHÔNG lộ lời giải/test ẩn) | loading, empty | shell, list-detail |
| 3 | `visitor-topic-feedback.html` | Gửi đề xuất chủ đề | Form validation, lưu LocalStorage, liệt kê/xóa đề xuất | success, empty | shell, form |

## B. Sinh viên (5 + 1 bổ sung) – role `student`
| # | File | Mục đích | Nghiệp vụ chính | Trạng thái |
|---|---|---|---|---|
| 4 | `student-dashboard.html` | Dashboard tiến độ | Thống kê, tiến độ theo chủ đề, bài nộp gần đây | loading, empty |
| 5 | `student-problem-list.html` | Danh sách + lọc bài | Search, lọc chủ đề/độ khó, link làm bài/giải thích | loading, empty |
| 6 | `student-code-editor.html` | Viết & nộp code (PP1) | Editor highlight, chạy test, nộp bài (create submission + results) | loading, empty, success, error |
| 7 | `student-test-result.html` | Kết quả test từng ca (PP2) | Đọc submission + results, chạy lại, hiển thị xanh/đỏ | loading, empty |
| 8 | `student-code-explain.html` | Giải thích (PP3) + Trace (PP4) | Giải thích từng dòng, tracing biến, điều khiển bước | loading, error |
| 9* | `student-program-quiz.html` | Trắc nghiệm theo chủ đề | Chọn chủ đề, làm quiz, chấm + giải thích | loading, empty |

> \* **Ghi chú:** `student-program-quiz.html` có trong bảng kiểm kê nghiệp vụ của tài liệu nhưng **thiếu trong danh sách giao diện ở mục 8**. Nhóm đã **bổ sung** và sẽ **xác nhận lại với giảng viên**.

## C. Giảng viên (5) – role `teacher`
| # | File | Mục đích | Nghiệp vụ chính |
|---|---|---|---|
| 10 | `teacher-dashboard.html` | Dashboard lớp | Thống kê, biểu đồ trạng thái bài nộp, danh sách chờ chấm |
| 11 | `teacher-problem-manage.html` | Quản lý bài tập | CRUD + search + lọc, modal form validation, lưu trữ/phát hành, xem chi tiết |
| 12 | `teacher-test-case-build.html` | Quản lý bộ test | CRUD test-case theo bài (input/expected/ẩn/thứ tự) |
| 13 | `teacher-grading.html` | Chấm bài | Lọc theo trạng thái, xem code + kết quả test, nhập/điều chỉnh điểm, từ chối |
| 14 | `teacher-analysis.html` | Phân tích năng lực | Điểm TB & số bài nộp theo chủ đề (biểu đồ), bảng năng lực sinh viên |

## D. Quản trị viên (3) – role `admin`
| # | File | Mục đích | Nghiệp vụ chính |
|---|---|---|---|
| 15 | `admin-dashboard.html` | Dashboard quản trị | Thống kê hệ thống, biểu đồ vai trò/trạng thái bài, người dùng mới |
| 16 | `admin-user-management.html` | Quản lý tài khoản | CRUD + search + lọc, phân quyền, vô hiệu hóa/kích hoạt, chống tự xóa/vô hiệu mình |
| 17 | `admin-problem-config.html` | Cấu hình hệ thống | CRUD chủ đề, ngôn ngữ, độ khó (settings.difficulties) |

## E. Dùng chung (9)
| # | File | Truy cập | Nghiệp vụ chính |
|---|---|---|---|
| – | `index.html` | Mọi người | Landing giới thiệu, điều hướng, CTA |
| – | `login.html` | Mọi người | Đăng nhập + validation + demo accounts |
| – | `register.html` | Mọi người | Đăng ký (tạo student) + validation |
| – | `forgot-password.html` | Mọi người | Quên mật khẩu (**mô phỏng**) |
| – | `profile.html` | SV/GV/Admin | Xem/sửa hồ sơ, đổi mật khẩu |
| – | `settings.html` | SV/GV/Admin | Theme, cỡ chữ, tùy chọn thông báo, reset dữ liệu demo |
| – | `notifications.html` | SV/GV/Admin | Feed sinh từ dữ liệu thật, đánh dấu đã đọc, lọc |
| – | `403.html` | Mọi người | Không có quyền truy cập |
| – | `404.html` | Mọi người | Không tìm thấy trang |

## Triển khai độc lập vs dùng chung
- **Dùng chung (render động bởi `main.js`):** sidebar, header, breadcrumb, user chip, theme toggle, toast, modal — KHÔNG lặp HTML ở từng trang.
- **Dùng chung (CSS/JS):** toàn bộ class trong `css/style.css`, `CSApi`, `CSUI`, `CSAuth`, các module chức năng.
- **Độc lập (logic riêng mỗi trang):** dashboard, danh sách/lọc, editor, kết quả test, giải thích/trace, quiz, quản lý bài tập, bộ test, chấm bài, phân tích, quản lý tài khoản, cấu hình.

## Trạng thái triển khai
- ✅ **Đã hoàn thành:**
  - 26/26 trang HTML + `db.json` + CSS + JS modules, có CRUD/search/filter/validation/loading-empty-error, responsive, dark/light mode (gồm nút chuyển Sáng/Tối ở menu trang chủ & sidebar).
  - Repo GitHub với đầy đủ nhánh `main` / `dev` / `feature/*`, Pull Request và review chéo (PR #1–#20).
  - **Mockup Figma công khai (3 trang):** [CodeSkill - CSE122 UI Mockups](https://www.figma.com/design/wJomItsWVcxIt6nB0kcOnS/CodeSkill---CSE122-UI-Mockups) (xem thêm `design/figma-link.txt`).
  - **Bảng Trello 5 cột công khai (§17):** https://trello.com/b/qSFoBq6W/cse122btl-codeskill-hoangtuech
- ⏳ **Cần hoàn thiện:** xuất ảnh PNG vào `design/mockups/` và quay Video OBS cho từng màn hình.
