# CodeSkill – AI Usage Report (AI Usage Disclosure)

Tài liệu này công bố việc sử dụng AI trong quá trình thực hiện bài tập lớn, theo mục 14 của đặc tả.

## 1. Công cụ AI đã dùng
- Trợ lý AI lập trình (chat/code assistant) hỗ trợ: phân tích đặc tả, thiết kế cấu trúc, sinh khung HTML/CSS/JS, và rà soát logic.
- Toàn bộ mã nguồn do nhóm **đọc hiểu, chỉnh sửa và kiểm chứng** lại; không sao chép mù quáng.

## 2. Prompt chính
- Master prompt đặc tả sản phẩm CodeSkill (vai trò, 26 màn hình, 8 entity, 4 phương pháp trực quan, phân công 3 SV, quy trình Git/Trello, tiêu chí đánh giá).
- Các prompt con theo giai đoạn: (1) phân tích & lập bảng màn hình/ma trận quyền; (2) thiết kế Design System; (3) kiến trúc dữ liệu `db.json`; (4) xây dựng từng trang theo vai trò; (5) kiểm thử chức năng.

## 3. Phần AI sinh ra
- Khung Design System (`css/style.css`, `css/responsive.css`).
- Tầng dữ liệu mô phỏng (`js/api.js`, `js/db-seed.js`) và dữ liệu mẫu `db.json` (8 entity liên kết logic).
- App shell + điều hướng (`js/main.js`), module xác thực (`auth.js`).
- Các module chức năng: `editor.js` (highlight), `testrunner.js`, `explain.js` (giải thích + trace), `quiz.js`, `charts.js`.
- Khung 26 trang HTML và tài liệu `docs/`.

## 4. Phần nhóm tự chỉnh sửa
- Chốt danh sách 26 màn hình, bổ sung `student-program-quiz.html` (thiếu trong mục 8 đặc tả) và ghi chú cần xác nhận với giảng viên.
- Chuẩn hóa tên entity/field, liên kết khóa ngoại (problemId, studentId, testCaseId, submissionId) cho khớp nghiệp vụ.
- Rà soát validation biểu mẫu, trạng thái loading/empty/error, và hành vi phân quyền (403).
- Điều chỉnh giao diện tiếng Việt, demo accounts, và logic chấm điểm.

## 5. Lỗi gặp phải & cách kiểm chứng
| Lỗi | Nguyên nhân | Cách xử lý / kiểm chứng |
|---|---|---|
| Mở bằng `file://` không load được `db.json` | Trình duyệt chặn `fetch` tệp cục bộ (CORS) | Thêm fallback `js/db-seed.js`; kiểm chứng bằng cách mở trực tiếp file và qua `http.server` |
| Tracing báo lỗi đọc biến trước khai báo (TDZ) | `let/const` chưa khởi tạo | `explain.js` đổi `let/const`→`var` trong bản instrument + bọc `try/catch` khi ghi snapshot |
| Chạy code ngôn ngữ ngoài JS "ra kết quả" gây hiểu nhầm | Không có bộ biên dịch trong trình duyệt | Gắn nhãn rõ `mode='simulated'`/"mô phỏng"; chỉ JS là thực thi thật |
| Nút bấm không có hành động | Thiếu gắn sự kiện | Rà soát: mọi nút đều gắn `onclick`/submit thật (CRUD/search/filter/nav) |

**Cách kiểm chứng chung:** mở từng trang qua HTTP server, đăng nhập đúng/sai vai trò (kiểm tra 403), thử CRUD + search + filter + validation, chạy test với code đúng/sai, chạy trace và đối chiếu biến, thử responsive (Desktop/Tablet/Mobile) và dark/light mode.

## 6. Kiến thức học được
- Tổ chức Design System bằng CSS variables; bố cục sidebar/header/breadcrumb tái sử dụng.
- Mô hình Mock API trên LocalStorage + giả lập độ trễ để có trạng thái loading.
- Tokenizer syntax highlighting bằng regex; kỹ thuật overlay textarea + lớp highlight.
- Instrument code để tracing biến; sandbox `new Function` để thực thi JS an toàn mức demo.
- Phân quyền theo vai trò ở frontend và điều hướng 403.

## 7. Bảng phân biệt tính năng THẬT vs MÔ PHỎNG
| Tính năng | Thật / Mô phỏng | Ghi chú |
|---|---|---|
| Chạy code **JavaScript** + test từng ca | ✅ THẬT | Thực thi trong trình duyệt (`new Function`, gọi `solve(input)`) |
| Tracing biến (JavaScript) | ✅ THẬT | Instrument + ghi snapshot biến theo bước |
| Syntax highlighting, số dòng, tự chèn ngoặc | ✅ THẬT | `editor.js` |
| CRUD bài tập/test-case/tài khoản/cấu hình | ✅ THẬT (lưu LocalStorage) | Không có backend thật |
| Đăng nhập/đăng ký/phiên/phân quyền | ✅ THẬT (mức frontend) | Không có bảo mật server |
| Chạy code **C/C++/Python/Java** | ⚠️ MÔ PHỎNG | Gắn nhãn "mô phỏng"; không biên dịch |
| Quên mật khẩu (gửi email) | ⚠️ MÔ PHỎNG | Không có mail server |
| Đề xuất chủ đề của Khách | ⚠️ MÔ PHỎNG (LocalStorage) | Không có backend lưu trữ |
| Biểu đồ | ✅ THẬT | Tự dựng bằng DOM/CSS, không thư viện |
| AI Error Explainer / Advisor / Auto Grader | ❌ KHÔNG triển khai | Là phần tùy chọn, không bắt buộc |

## 8. Việc cần hoàn thiện tiếp (CHƯA làm – không tuyên bố sai)
- Chưa tạo repo GitHub / nhánh / PR / commit lịch sử thật.
- Chưa dựng bảng Trello/Jira/Notion thật.
- Chưa quay video OBS cho từng màn hình.
- Chưa có mockup Figma/Canva (mới mô tả Design System trong `design/figma-link.txt`).

> Nhóm cam kết chỉ báo cáo "đã chạy thử / đã tạo PR / đã quay OBS" khi thực sự hoàn thành.
