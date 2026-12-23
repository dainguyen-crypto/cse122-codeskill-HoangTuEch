# CodeSkill – Team Assignment (Phân công 3 thành viên)

## 1. Phân công theo đặc tả
### SV1 – Khách & Sinh viên (trải nghiệm học tập)
- Vai trò **Khách** + **Sinh viên**; danh sách bài tập; code editor; nộp bài; kết quả.
- Một phần giao diện dùng chung; **syntax highlighting**; **responsive**.
- **File phụ trách:** `visitor-problem-overview.html`, `visitor-problem-statements.html`, `visitor-topic-feedback.html`, `student-problem-list.html`, `student-code-editor.html`, `student-test-result.html`, `css/responsive.css`, `js/modules/editor.js`, `js/modules/testrunner.js`.
- **Luồng end-to-end:** Khách xem đề → đăng ký/đăng nhập → Sinh viên chọn bài → viết code (highlight) → chạy test → nộp → xem kết quả từng ca.

### SV2 – Quản trị viên & dữ liệu/giải thích
- Vai trò **Quản trị viên**; quản lý tài khoản; cấu hình ngôn ngữ/chủ đề; một phần giao diện sinh viên; **giải thích code**; tiến độ; **JavaScript/Dữ liệu/Mock API**; **Review PR**.
- **File phụ trách:** `admin-dashboard.html`, `admin-user-management.html`, `admin-problem-config.html`, `student-code-explain.html`, `student-program-quiz.html`, `student-dashboard.html`, `db.json`, `js/api.js`, `js/db-seed.js`, `js/modules/explain.js`, `js/modules/quiz.js`, `js/modules/charts.js`.
- **Luồng end-to-end:** Admin đăng nhập → quản lý tài khoản (thêm/phân quyền/vô hiệu hóa) → cấu hình chủ đề/ngôn ngữ/độ khó → dữ liệu phản ánh sang trang sinh viên.

### SV3 – Giảng viên, tích hợp bố cục & phát hành
- Vai trò **Giảng viên**; quản lý bài tập; bộ test; chấm bài; phân tích lớp; **tích hợp bố cục**; **điều hướng**; dashboard; **đảm bảo nhất quán và phát hành**.
- **File phụ trách:** `teacher-dashboard.html`, `teacher-problem-manage.html`, `teacher-test-case-build.html`, `teacher-grading.html`, `teacher-analysis.html`, `js/main.js` (app shell/điều hướng), các trang dùng chung `index/login/register/forgot-password/profile/settings/notifications/403/404`, `css/style.css`.
- **Luồng end-to-end:** Giảng viên đăng nhập → tạo bài tập → thêm bộ test → xem bài nộp → chấm/điều chỉnh/từ chối → phân tích năng lực lớp.

> Mỗi thành viên đều có **ít nhất một luồng end-to-end** tự làm và giải thích được.

## 2. Quy trình Git
- **Nhánh:** `main` (ổn định, đã test) · `dev` (tích hợp) · `feature/<task>` (tính năng).
- **Workflow:** Task → Branch → Code → Commit → Push → PR → Review → Merge `dev` → Test → Merge `main`.
- **Conventional Commit:** `feat:` `fix:` `style:` `refactor:` `docs:` (KHÔNG dùng commit chung chung như *update/done/final*).
  - Ví dụ: `feat(teacher): add problem CRUD with validation`, `fix(editor): sync gutter scroll`.

## 3. Bảng Trello/Jira/Notion
**Cột:** TỒN ĐỌNG · CẦN LÀM · ĐANG LÀM · CHỜ DUYỆT · HOÀN THÀNH.

**Mỗi task gồm:** Mã task · File · Người phụ trách · Deadline · Branch · Link PR/commit · Link OBS.

| Mã | Task | File | SV | Branch | Trạng thái |
|---|---|---|---|---|---|
| CS-01 | Design System + app shell | `css/style.css`, `js/main.js` | SV3 | `feature/design-system` | Cần làm |
| CS-02 | Mock API + db.json | `js/api.js`, `db.json` | SV2 | `feature/mock-api` | Cần làm |
| CS-03 | Code editor + highlight | `student-code-editor.html`, `editor.js` | SV1 | `feature/code-editor` | Cần làm |
| CS-04 | Kết quả test từng ca | `student-test-result.html`, `testrunner.js` | SV1 | `feature/test-result` | Cần làm |
| CS-05 | Giải thích + trace | `student-code-explain.html`, `explain.js` | SV2 | `feature/explain-trace` | Cần làm |
| CS-06 | Quản lý bài tập | `teacher-problem-manage.html` | SV3 | `feature/problem-manage` | Cần làm |
| CS-07 | Bộ test | `teacher-test-case-build.html` | SV3 | `feature/test-case` | Cần làm |
| CS-08 | Chấm bài | `teacher-grading.html` | SV3 | `feature/grading` | Cần làm |
| CS-09 | Quản lý tài khoản | `admin-user-management.html` | SV2 | `feature/user-mgmt` | Cần làm |
| CS-10 | Cấu hình hệ thống | `admin-problem-config.html` | SV2 | `feature/config` | Cần làm |

## 4. Việc cần hoàn thiện tiếp (ghi trung thực – CHƯA làm)
- Khởi tạo repo GitHub, tạo nhánh `dev`, mở các PR theo bảng task, merge theo workflow.
- Dựng bảng Trello/Jira/Notion thật với 5 cột.
- Quay video OBS cho từng màn hình đã duyệt.
- Hoàn thiện mockup Figma/Canva (xem `design/figma-link.txt`).
