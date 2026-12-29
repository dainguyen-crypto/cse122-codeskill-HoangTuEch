# CodeSkill – Team Assignment (Phân công 3 thành viên)

## 1. Phân công theo đặc tả
### SV1 – Khách & Sinh viên (trải nghiệm học tập)
- Vai trò **Khách** + **Sinh viên**; danh sách bài tập; code editor; nộp bài; kết quả.
- Một phần giao diện dùng chung; **syntax highlighting**; **responsive**.
- **File phụ trách:** `visitor-problem-overview.html`, `visitor-problem-statements.html`, `visitor-topic-feedback.html`, `student-problem-list.html`, `student-code-editor.html`, `student-test-result.html`, `css/responsive.css`, `js/modules/editor.js`, `js/modules/testrunner.js`.
- **Luồng end-to-end:** Khách xem đề → đăng ký/đăng nhập → Sinh viên chọn bài → viết code (highlight) → chạy test → nộp → xem kết quả từng ca.

### SV2 – Quản trị viên & dữ liệu/giải thích
- Vai trò **Quản trị viên**; quản lý tài khoản; cấu hình ngôn ngữ/chủ đề; một phần giao diện sinh viên; **giải thích code**; tiến độ; **JavaScript/Dữ liệu/Mock API**; **Review PR** (§15).
- **5 màn hình BẮT BUỘC theo bảng kiểm kê §7** — mỗi màn kèm đúng trạng thái §7 yêu cầu:

| # | Màn hình | Nghiệp vụ | CRUD | Trạng thái §7 bắt buộc |
|---|---|---|---|---|
| 1 | `student-code-explain.html` | Giải thích từng dòng + trace | R | **Đang tải / Rỗng** |
| 2 | `student-program-quiz.html` | Ôn lý thuyết thuật toán | **C/R** | **Hoàn thành** |
| 3 | `student-dashboard.html` | Tiến độ học tập | R | — |
| 4 | `admin-user-management.html` | Quản lý tài khoản | C/R/U/**D** (vô hiệu hóa) | — |
| 5 | `admin-problem-config.html` | Cấu hình ngôn ngữ/chủ đề/độ khó | C/R/U | **Đã hủy / Lưu trữ** |

- **Ngoài §7, nhóm giao thêm cho SV2:** `admin-dashboard.html` (không có trong bảng §7 → video OBS cho màn này là **phụ chọn**) và tầng dữ liệu: `db.json`, `js/api.js`, `js/db-seed.js`, `js/modules/explain.js`, `js/modules/quiz.js`, `js/modules/charts.js`.
- **Luồng end-to-end:** Admin đăng nhập → quản lý tài khoản (thêm/phân quyền/vô hiệu hóa) → cấu hình chủ đề/ngôn ngữ/độ khó → dữ liệu phản ánh sang trang sinh viên.

> ⚠️ `js/main.js` và `js/modules/auth.js` thuộc **SV3** (`TranNghia2k7`), `css/responsive.css` và `js/modules/editor.js`/`testrunner.js` thuộc **SV1**. SV2 chỉ sửa các file này qua nhánh riêng và **yêu cầu chính chủ review PR**, không sửa thẳng.

### SV3 – Giảng viên, tích hợp bố cục & phát hành
- Vai trò **Giảng viên**; quản lý bài tập; bộ test; chấm bài; phân tích lớp; **tích hợp bố cục**; **điều hướng**; dashboard; **đảm bảo nhất quán và phát hành**.
- **4 màn hình BẮT BUỘC theo bảng kiểm kê §7** — mỗi màn kèm đúng trạng thái §7 yêu cầu:

| # | Màn hình | Nghiệp vụ | CRUD | Trạng thái §7 bắt buộc |
|---|---|---|---|---|
| 1 | `teacher-problem-manage.html` | Thêm/sửa bài tập, đáp án, độ khó | C/R/U/**D (Lưu trữ)** | Lưu trữ / Rỗng / Lỗi |
| 2 | `teacher-test-case-build.html` | So khớp đầu vào/đầu ra test | C/R/U | **Đang chờ** |
| 3 | `teacher-grading.html` | Xem bài nộp, chấm/điều chỉnh điểm | C/R/U | **Bị từ chối** |
| 4 | `teacher-analysis.html` | Báo cáo năng lực theo chủ đề | R | Đang tải / Rỗng / Lỗi |

- **Ngoài §7, nhóm giao thêm cho SV3:** `teacher-dashboard.html` (màn §8 tổng quan lớp học), `js/main.js` (app shell/điều hướng), `js/modules/auth.js` (phiên đăng nhập & phân quyền 403), các trang dùng chung `index/login/register/forgot-password/profile/settings/notifications/403/404`, `css/style.css`.
- **Luồng end-to-end:** Giảng viên đăng nhập → tạo bài tập + đáp án mẫu → thêm bộ test + chạy thử đối chiếu → xem bài nộp → chấm/điều chỉnh/từ chối → phân tích năng lực lớp.

> Mỗi thành viên đều có **ít nhất một luồng end-to-end** tự làm và giải thích được.

> 🔎 **Cần SV1 tự đối chiếu:** SV2 và SV3 đã bổ sung bảng kiểm kê kèm trạng thái §7 ở trên; phần SV1 còn cần tự dò lại cột "trạng thái bắt buộc" từ §7 và xác nhận tại đây.

## 2. Quy trình Git
- **Nhánh:** `main` (ổn định, đã test) · `dev` (tích hợp) · `feature/<màn-hình>` (mỗi người tự đặt tên theo màn mình làm).
- **TUYỆT ĐỐI không commit thẳng lên `main`** — mọi thay đổi đi qua `feature/*` → PR → review → merge `dev` → merge `main`.
- **Workflow:** Task → Branch → Code → Commit → Push → PR → Review → Merge `dev` → Test → Merge `main`.
- **Conventional Commit:** `feat:` `fix:` `style:` `refactor:` `docs:` `chore:` `test:` (KHÔNG dùng commit chung chung như *update/done/final/fix code*).
  - Ví dụ: `feat(teacher): add problem CRUD with validation`, `fix(api): revalidate cached db against db.json on load`.
- **Một commit = một bước logic.** Đừng dồn nhiều màn vào một commit.

## 3. Bảng Trello/Jira/Notion
- **Bảng Trello công khai (§17):** https://trello.com/b/qSFoBq6W/cse122btl-codeskill-hoangtuech
- **5 cột:** `TỒN ĐỌNG` · `CẦN LÀM` · `ĐANG LÀM` · `CHỜ DUYỆT` · `HOÀN THÀNH`.

**Mỗi task gồm:** Mã task · File · Người phụ trách · Deadline · Branch · Link PR/commit · Link OBS.

| Mã | Task | File | SV | Branch | PR | Trạng thái |
|---|---|---|---|---|---|---|
| CS-01 | Design System + app shell + auth | `css/style.css`, `js/main.js`, `js/modules/auth.js`, `pages/login.html`, `pages/profile.html` | SV3 | `feature/auth-improvements` | Chờ duyệt | 🔄 Đã chốt SV3 phụ trách `auth.js`; bổ sung Ghi nhớ đăng nhập (`localStorage`/`sessionStorage`), đồng bộ `#userChip` không cần F5 và chặn trùng email khi sửa hồ sơ |
| CS-02 | Mock API + db.json + đồng bộ seed | `js/api.js`, `db.json`, `js/db-seed.js` | SV2 | `feature/du-lieu-mock-api` | [#2](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/2) | ✅ Đã merge `dev` |
| CS-03 | Code editor + highlight | `student-code-editor.html`, `editor.js` | SV1 | `feature/code-editor` | — | Cần làm |
| CS-04 | Kết quả test từng ca | `student-test-result.html`, `testrunner.js` | SV1 | `feature/test-result` | — | Cần làm |
| CS-05 | Giải thích + trace | `student-code-explain.html`, `explain.js` | SV2 | `feature/giai-thich-trace` | [#9](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/9) | ✅ Đã merge `dev` (`795083e`) rồi `main` (`dd8ba75`) 26/12 — 6 commit: chống treo tab khi trace (trần 400 bước + ngân sách 400 ms) · sửa giải thích dòng `}`/`});` · chỉ hiện bài `published` · state Đang tải/Rỗng/Lỗi · a11y tablist |
| CS-06 | Quản lý bài tập | `teacher-problem-manage.html` | SV3 | `feature/teacher-problem-manage` | [#15](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/15) | ✅ Đã merge `dev` (`2909637`) & `main` (`bbd8982`) — 4 commit: giữ đáp án mẫu · modal xóa/lưu trữ kiểm tra tham chiếu · state lỗi/lọc · a11y |
| CS-07 | Bộ test | `teacher-test-case-build.html` | SV3 | `feature/teacher-test-case-build` | [#16](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/16) | ✅ Đã merge `dev` (`87788cb`) & `main` (`bbd8982`) — 4 commit: trạng thái Đang chờ + chạy thử đối chiếu đáp án mẫu · modal xóa kiểm tra tham chiếu · validate/deep-link/state lỗi · a11y |
| CS-08 | Chấm bài | `teacher-grading.html` | SV3 | `feature/teacher-grading` | [#17](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/17) | ✅ Đã merge `dev` (`fcd2d5d`) & `main` (`bbd8982`) — 4 commit: đồng bộ chọn bài + highlight · modal từ chối & banner Bị từ chối · tìm kiếm/state lỗi · a11y |
| CS-12 | Phân tích năng lực lớp | `teacher-analysis.html` | SV3 | `feature/teacher-analysis` | [#18](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/18) | ✅ Đã merge `dev` (`0184b6f`) & `main` (`bbd8982`) — 3 commit: chuẩn hóa tiến độ/điểm TB · lọc lớp + tìm SV + KPI · state lỗi/a11y |
| CS-13 | Dashboard giảng viên | `teacher-dashboard.html` | SV3 | `feature/teacher-dashboard` | [#14](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/14) | ✅ Đã merge `dev` (`7bf85fd`) & `main` (`bbd8982`) — 4 commit: rõ phạm vi bộ đếm + ngôn ngữ hàng chờ · cảnh báo bài thiếu bộ test · state lỗi/a11y · docs §7 SV3 |
| CS-14 | Nút chuyển Sáng/Tối ở menu & Mockup Figma | `js/main.js`, `pages/index.html`, `design/figma-link.txt` | SV3 | `feature/menu-theme-toggle`, `docs/figma-link` | [#19](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/19) | ✅ PR #19 đã merge `dev` (`9627707`) & `main` (`35a673b`); đã dựng file Figma 3 trang & gắn link công khai |
| CS-09 | Quản lý tài khoản | `admin-user-management.html` | SV2 | `feature/quan-ly-tai-khoan` | [#4](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/4) | ✅ Đã merge `dev` — 10 commit, đủ C/R/U/D + 2 trạng thái §7 |
| CS-10 | Cấu hình hệ thống | `admin-problem-config.html` | SV2 | `feature/cau-hinh-he-thong` | [#5](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/5) · [#6](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/6) | ✅ Đã merge `dev` (`d011d13`) rồi `main` (`6241d07`) ngày 25/12 — 7 commit: chặn xóa đang tham chiếu · modal xác nhận (kèm *Vô hiệu hóa*) thay `confirm()` · state lỗi nạp/ghi · a11y · sửa hiển thị cảnh báo · docs |
| CS-11 | Quiz lưu kết quả + tiến độ | `quiz.js`, `student-program-quiz.html`, `student-dashboard.html` | SV2 | `feature/quiz-tien-do` | — | ✅ Hoàn thành 27/12 — 7 commit (A7 ×2 · A9 · A10 · A12 · A15 + A1 bổ sung) |

> Tên nhánh dùng theo **màn hình/vai trò** (học cách đặt tên từ repo nhóm bạn, nhưng mỗi nhánh mang nhiều commit thật thay vì một cục upload).
> PR nền: [#1 `dev` → `main`](https://github.com/dainguyen-crypto/cse122-codeskill-HoangTuEch/pull/1) đã merge 13 commit nhập dự án theo tầng.

## 4. Việc cần hoàn thiện tiếp (ghi trung thực)
- ✅ **ĐÃ xong:** repo GitHub, nhánh `dev`, nhập toàn bộ 26 màn theo 13 commit có tầng lớp, PR #1 merge `main`, PR #2 merge `dev`, cấu trúc thư mục theo §20 (`db.json` ở root, `assets/`, `design/mockups/`).
- ✅ **24/12 — CS-09 (`feature/quan-ly-tai-khoan`):** chặn tự hạ quyền ở cả 2 đường (nút *Phân quyền* + form *Sửa*), bỏ `prompt()`/`confirm()` chuyển sang modal (chọn vai trò · xác nhận xóa), escape + Việt hoá badge vai trò ở 2 bảng admin, thêm lọc "Khách", ẩn mật khẩu demo bằng `type="password"` + nút 👁, a11y cho màn (`label for`, `scope`, `aria-live`, `aria-invalid`, `role="dialog"`).
- ✅ **25/12 — CS-10 (`feature/cau-hinh-he-thong`):** chặn xóa bản ghi đang bị tham chiếu (đếm và nêu tên bảng: chủ đề · ngôn ngữ · độ khó), modal xác nhận xóa thay `confirm()` kèm lựa chọn *Vô hiệu hóa thay vì xóa* dùng cờ `enabled` có sẵn, state lỗi + nút *Thử lại* khi nạp bảng thất bại (trước đó spinner treo vĩnh viễn), báo lỗi khi lưu/xóa không thành công, a11y cho màn (`label for`, `th scope`, `aria-label` theo từng dòng, `aria-live`, `aria-invalid`, `role="dialog"`).
- 🔎 **Cần đối chiếu lại đề cho CS-10:** bảng §7 ghi màn `admin-problem-config.html` phải có trạng thái **"Đã hủy / Lưu trữ"**, nhưng 3 bảng trên màn (chủ đề · ngôn ngữ · độ khó) chỉ có cờ `enabled` (Bật/Tắt) và `db.json` không có trường nào mang giá trị *đã hủy / lưu trữ* cho 3 entity này. Chưa tự suy diễn thêm trạng thái mới — **đã nêu câu hỏi này trong comment PR #5**, đang chờ trả lời.
- ✅ **26/12 — CS-05 (`feature/giai-thich-trace`):** `trace()` trước đây chỉ giới hạn số bước *được ghi lại* chứ không giới hạn thời gian chạy, nên vòng lặp dài treo cả tab (đo thực tế: 20 triệu vòng = 173 ms dù `limit = 5`, còn `while (true)` không bao giờ trả điều khiển) — nay có trần 400 bước + ngân sách 400 ms và màn hình báo rõ bị cắt ở đâu; dòng `}`/`});` được giải thích đúng thay vì "câu lệnh được thực thi"; danh sách chọn bài chỉ còn bài `published` (8 → 6, trước đó lộ 1 bản nháp + 1 bài đã lưu trữ); thêm state Đang tải/Rỗng/Lỗi mà §7–§9 yêu cầu cho đúng màn này; tab chuyển chế độ thành `tablist` thật (phím mũi tên + `aria-selected`).
- ✅ **27/12 — CS-11 (`feature/quiz-tien-do`):** quiz lưu mỗi lần làm vào `localStorage` (khóa `codeskill_quiz_attempts_v1`) thay vì mở entity thứ 9 vì §13 chỉ liệt kê 8 entity; dashboard sinh viên thêm thẻ "Tiến độ ôn trắc nghiệm" (state rỗng + bảng 5 lần gần nhất + deep link `?topic=`); thanh tiến độ quiz đếm **số câu đã trả lời** thay vì vị trí đang đứng (trước: câu 1/N luôn 0%, câu cuối luôn thiếu 1 câu); nộp khi còn trống nay hiện cảnh báo "Còn x/N câu chưa chọn đáp án" kèm nút về đúng câu trống, không còn chấm thinh lị (đo: 2 câu bỏ trống vẫn cho ra "Kết quả 0/2" ngay); thẻ "Bài tập khả dụng" chỉ đếm bài ở chủ đề **còn bật** — tắt chủ đề "Mảng & Chuỗi" trong `admin-problem-config` thì số liệu tụt 6 → 4 và biểu đồ không còn hiển thị chủ đề đã tắt; nhãn hai bộ đếm nói rõ phạm vi ("· đã phát hành" / "· mọi trạng thái") vì màn sinh viên và màn admin từng ra 6 vs 8 cho cùng một icon 📚; bỏ lời gọi API trong vòng lặp bảng "Bài nộp gần đây" (số lời gọi cố định 5 thay vì 4 + số dòng).
- ⚠️ **Phát hiện khi làm CS-11:** lỗi "topic không lọc `enabled`" (A1) tưởng đã xử lý ở đợt 24/12 nhưng thực tế `git log -S"enabled" -- pages/student-dashboard.html` chỉ trỏ về commit nhập màn `81cb78c` — nghĩa là màn dashboard **chưa từng** được lọc. Đã sửa trong commit `3aa4b14`.
- ✅ **28/12 — SV3 hoàn thiện 5 nhánh Giảng viên (PR #14–#18) & nút chuyển Sáng/Tối menu (PR #19):** toàn bộ đã được review, merge vào `dev`, kiểm thử trực tiếp trên trình duyệt (0 lỗi console) và gộp lên `main` qua PR #12 (`bbd8982`) và PR #20 (`35a673b`).
- ✅ **29/12 — Mockup Figma công khai:** Đã dựng file [CodeSkill - CSE122 UI Mockups](https://www.figma.com/design/wJomItsWVcxIt6nB0kcOnS/CodeSkill---CSE122-UI-Mockups) gồm 3 trang (Design System & Sitemap, 20 khung Desktop đủ 4 vai trò + Dùng chung, 5 màn Mobile 390px + Dark Mode + 9 trạng thái §7), đã xác nhận quyền xem công khai (`Anyone with the link can view`) và cập nhật vào `design/figma-link.txt`, `README.md`, `docs/`.
- ✅ **29/12 — Bảng Trello 5 cột công khai (§17):** Đã hoàn thiện bảng [CSE122_BTL – CodeSkill (HoangTuEch)](https://trello.com/b/qSFoBq6W/cse122btl-codeskill-hoangtuech) ở chế độ công khai với đủ 5 cột (`TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`), 7 nhãn thành viên/hạng mục, 23 thẻ bám sát tiến độ GitHub/Figma (gắn link PR/commit, checklist nghiệm thu & ô gắn link Video OBS).
- ⏳ **Cả nhóm còn lại:** xuất ảnh PNG từ Figma bỏ vào `design/mockups/`, cập nhật họ tên/MSSV thật của 3 thành viên, điền 4 ô nộp bài trên LMS, quay video OBS theo mẫu tên §18 (`assets/videos/` hoặc gắn link Drive/YouTube lên Trello & `README.md`).
