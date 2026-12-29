# CodeSkill – Project Proposal

**Môn học:** Phát triển ứng dụng Web cơ bản (CSE122) · **Nhóm:** 3 sinh viên · **Loại:** Frontend Web nhiều trang, nhiều vai trò.

## 1. Mục tiêu
Xây dựng nền tảng web hỗ trợ dạy & học **Lập trình cơ bản**, trong đó:
1. Giảng viên tạo bài tập, bộ test, đáp án mẫu.
2. Sinh viên xem bài, viết code, nộp bài, chạy test từng ca.
3. Sinh viên học qua giải thích từng dòng code và mô phỏng luồng thực thi.
4. Giảng viên chấm bài và theo dõi năng lực lớp theo chủ đề.
5. Quản trị viên quản lý tài khoản và cấu hình hệ thống.

## 2. Phạm vi & ràng buộc
- **Trong phạm vi:** giao diện + nghiệp vụ frontend, dữ liệu mô phỏng (`db.json` + LocalStorage), 4 vai trò, 4 phương pháp trực quan.
- **Ngoài phạm vi (không bắt buộc):** backend thật, LLM/AI thật, biên dịch ngôn ngữ ngoài JavaScript, PWA, cá nhân hóa lộ trình.
- **Công nghệ:** HTML5, CSS3, JavaScript ES6 thuần. Bootstrap chỉ dùng nếu thật sự cần (hiện KHÔNG dùng). Biểu đồ tự dựng bằng DOM/CSS.

## 3. Bốn vai trò & quyền hạn
| Vai trò | Quyền chính |
|---|---|
| Khách | Xem tổng quan, đề bài mẫu, gửi đề xuất chủ đề |
| Sinh viên | Dashboard, danh sách + lọc bài, viết/nộp code, chạy test, xem kết quả, giải thích, trace, trắc nghiệm, tiến độ |
| Giảng viên | Dashboard, CRUD bài tập, CRUD bộ test, xem/chấm/điều chỉnh/từ chối bài, phân tích năng lực |
| Quản trị viên | Quản lý tài khoản, phân quyền, vô hiệu hóa, cấu hình ngôn ngữ/chủ đề/độ khó, quản trị hệ thống |

## 4. Bốn phương pháp truyền đạt trực quan (điểm nhấn)
| PP | Giao diện | Cách triển khai | Mục tiêu sư phạm | Vì sao giúp người học hiểu hơn |
|---|---|---|---|---|
| 1. Syntax highlighting | `student-code-editor.html` | Tokenizer regex trong `editor.js` tô màu từ khóa/chuỗi/số/chú thích; overlay textarea + số dòng; tự chèn ngoặc | Giúp đọc code đúng cấu trúc, giảm lỗi cú pháp | Màu sắc phân tách thành phần ngôn ngữ, mắt dễ nhận diện khối lệnh |
| 2. Chạy test từng ca | `student-test-result.html` | `testrunner.js` so sánh Input/Expected/Actual, hiển thị xanh–đỏ + thông báo lỗi | Rèn tư duy kiểm thử, chỉ rõ sai ở ca nào | Phản hồi tức thời theo từng ca giúp khoanh vùng lỗi cụ thể |
| 3. Giải thích từng dòng | `student-code-explain.html` | `explain.js` sinh chú thích tiếng Việt theo mẫu câu lệnh, kèm độ phức tạp & mẹo | Hiểu ý nghĩa từng dòng, liên hệ thuật toán | Dịch code "máy móc" sang ngôn ngữ tự nhiên, giảm tải nhận thức |
| 4. Tracing | `student-code-explain.html` | `explain.js` "gài" lệnh ghi trạng thái biến sau mỗi dòng rồi thực thi thật JS; điều khiển Tiếp/Quay lại/Chạy lại | Nắm luồng thực thi, biến đổi biến, vòng lặp/rẽ nhánh | Thấy trực quan chương trình "chạy" từng bước thay vì hộp đen |

## 5. Danh sách chức năng nghiệp vụ
- **CRUD có ý nghĩa:** bài tập (giảng viên), bộ test (giảng viên), tài khoản + phân quyền (admin), chủ đề/ngôn ngữ/độ khó (admin), đề xuất chủ đề (khách – LocalStorage).
- **Tìm kiếm & lọc:** theo tên, chủ đề, độ khó, trạng thái (nhiều trang).
- **Kiểm tra biểu mẫu:** email, độ dài, trùng email, điểm trong khoảng, bắt buộc nhập.
- **Trạng thái nghiệp vụ:** loading, rỗng, lỗi, thành công, vô hiệu hóa, chờ, từ chối, hoàn thành, lưu trữ. Ưu tiên **lưu trữ/vô hiệu hóa** thay vì xóa cứng.
- **Chấm bài:** xem bài nộp + kết quả test, nhập/điều chỉnh điểm, từ chối kèm lý do.

## 6. Tiêu chí đánh giá (theo đặc tả)
| Hạng mục | Trọng số |
|---|---|
| Đầy đủ nghiệp vụ + chất lượng frontend | 30% |
| Truyền đạt kiến thức trực quan | 25% |
| Video OBS + khả năng làm lại | 30% |
| Git/GitHub + Trello + AI Usage Disclosure | 15% |

## 7. Rủi ro & hướng xử lý
- **Không có máy thực thi đa ngôn ngữ** → chỉ chạy thật JavaScript; ngôn ngữ khác mô phỏng và ghi nhãn rõ ràng.
- **Dữ liệu mở bằng file:// bị chặn** → fallback `js/db-seed.js`.
- **Trang `student-program-quiz.html`** xuất hiện ở bảng nghiệp vụ nhưng thiếu ở danh sách giao diện → đã bổ sung và ghi chú **cần xác nhận với giảng viên**.
- **Khối lượng lớn** → chia theo vai trò cho 3 thành viên, dùng chung Design System & app shell để nhất quán.

## 8. Trạng thái hoàn thiện (ghi trung thực)
- ✅ **Mockup Figma:** Đã dựng đủ 3 trang (Design System & Sitemap, 20 khung Desktop cho 4 vai trò + Dùng chung, Mobile 390px + Dark Mode + 9 trạng thái §7) tại [CodeSkill - CSE122 UI Mockups](https://www.figma.com/design/wJomItsWVcxIt6nB0kcOnS/CodeSkill---CSE122-UI-Mockups) (đã bật xem công khai, lưu thêm chi tiết tại `design/figma-link.txt`).
- ✅ **Repo GitHub:** Đã triển khai quy trình `feature/* → PR → review → dev → main` (PR #1–#20).
- ✅ **Bảng Trello 5 cột công khai (§17):** https://trello.com/b/qSFoBq6W/cse122btl-codeskill-hoangtuech (đủ 5 cột, 23 thẻ gắn mã task, người phụ trách, nhánh, link PR/commit, Figma và ô link OBS).
- ⏳ **Cần hoàn thiện tiếp:** Xuất ảnh PNG mockup vào `design/mockups/`, điền họ tên/MSSV thật và quay Video OBS cho từng màn hình đã duyệt.
