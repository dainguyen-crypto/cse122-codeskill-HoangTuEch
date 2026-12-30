# CSE122_BTL-HoangTuEch

# CodeSkill – Hệ thống hỗ trợ giảng dạy và học tập Lập trình cơ bản

> Bài tập lớn môn **Phát triển ứng dụng Web cơ bản (CSE122)** · Nhóm 3 sinh viên
> Xây dựng bằng **HTML5 + CSS3 + JavaScript thuần** (không framework, không build step).

CodeSkill kết nối 4 vai trò: **Khách · Sinh viên · Giảng viên · Quản trị viên**, giúp giảng viên tạo bài tập/bộ test/chấm bài, còn sinh viên viết code, chạy test từng ca, đọc giải thích từng dòng và mô phỏng luồng thực thi thuật toán.

### Liên kết demo, thiết kế & tài liệu
- **Demo trực tuyến (GitHub Pages):** https://dainguyen-crypto.github.io/cse122-codeskill-HoangTuEch/
- **Figma UI Mockups (Anyone with the link can view):** [CodeSkill - CSE122 UI Mockups](https://www.figma.com/design/wJomItsWVcxIt6nB0kcOnS/CodeSkill---CSE122-UI-Mockups)
  - Trang 1: Design System (Variables, Typography, Component Library) & Sitemap 26 màn hình
  - Trang 2: Desktop Mockups (1440px) cho đủ 4 vai trò + Dùng chung
  - Trang 3: Responsive Mobile (390px), Dark Mode & 9 trạng thái bắt buộc (§7)
- **Bảng Trello quản lý công việc (§17, Công khai):** https://trello.com/b/qSFoBq6W/cse122btl-codeskill-hoangtuech
  - Đủ 5 cột: `TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`, gắn nhãn theo thành viên/hạng mục, link PR/commit, link Figma và checklist nghiệm thu
- **Chi tiết thiết kế:** [`design/figma-link.txt`](design/figma-link.txt)

---

## 1. Cách chạy project

### Cách A – Chạy qua HTTP server (khuyến nghị)
```bash
# Python
python -m http.server 5500
# hoặc Node
npx serve .
```
Mở trình duyệt tại: `http://localhost:5500/pages/index.html`

Khi chạy qua server, `js/api.js` sẽ `fetch('db.json')` để lấy dữ liệu thật.

### Cách B – Mở trực tiếp bằng file://
Chỉ cần mở `pages/index.html` bằng trình duyệt. Khi `fetch` bị chặn (CORS cục bộ), hệ thống tự nạp dữ liệu dự phòng từ `js/db-seed.js` (bản sao của `db.json`).

> Nếu bạn sửa `db.json`, hãy cập nhật lại `js/db-seed.js` cho khớp.

### Khôi phục dữ liệu demo
Mọi thao tác CRUD được lưu vào **LocalStorage**. Để đưa dữ liệu về ban đầu: vào trang **Cài đặt → Khôi phục dữ liệu demo**, hoặc xóa khóa `codeskill_db_v1` trong LocalStorage.

---

## 2. Tài khoản demo (mật khẩu: `123456`)

| Vai trò | Email | Trang mặc định sau đăng nhập |
|---|---|---|
| 🛡️ Quản trị viên | `admin@codeskill.edu.vn` | `admin-dashboard.html` |
| 🧑‍🏫 Giảng viên | `teacher@codeskill.edu.vn` | `teacher-dashboard.html` |
| 🎓 Sinh viên | `student@codeskill.edu.vn` | `student-dashboard.html` |

Trang `login.html` có nút điền nhanh tài khoản demo.

---

## 3. Cấu trúc thư mục

```
project-root/
├── README.md
├── db.json                    # 8 entity dữ liệu mẫu (+ settings.difficulties)
├── docs/                      # proposal, screen-list, team-assignment, ai-usage-report
├── design/                    # figma-link.txt, mockups/
├── pages/                     # TOÀN BỘ 26 màn hình HTML
├── assets/                    # images/ icons/ data/ code-snippets/
├── css/
│   ├── style.css              # Design System (token + component)
│   └── responsive.css         # Tablet/Mobile
└── js/
    ├── api.js                 # Mock API trên LocalStorage (fetch db.json, fallback seed)
    ├── db-seed.js             # Dữ liệu dự phòng cho chế độ file://
    ├── main.js                # App shell: sidebar/header/breadcrumb/toast/modal/theme + CSUI helpers
    └── modules/
        ├── auth.js            # Đăng nhập/đăng ký/phiên/phân quyền
        ├── editor.js          # PP1: syntax highlighting + code editor
        ├── testrunner.js      # PP2: chạy test (JS thật / ngôn ngữ khác mô phỏng)
        ├── explain.js         # PP3 + PP4: giải thích từng dòng & tracing
        ├── quiz.js            # Trắc nghiệm theo chủ đề
        └── charts.js          # Biểu đồ thuần DOM (không thư viện)
```

---

## 4. Tính năng theo vai trò

- **Khách:** xem tổng quan thư viện, xem đề bài mẫu, gửi đề xuất chủ đề (lưu LocalStorage).
- **Sinh viên:** dashboard tiến độ, danh sách + lọc bài, viết/nộp code, kết quả test từng ca, giải thích & trace, trắc nghiệm.
- **Giảng viên:** dashboard lớp, CRUD bài tập, CRUD bộ test, chấm/điều chỉnh/từ chối bài, phân tích năng lực theo chủ đề.
- **Quản trị viên:** dashboard hệ thống, CRUD + phân quyền + vô hiệu hóa tài khoản, cấu hình chủ đề/ngôn ngữ/độ khó.
- **Dùng chung:** hồ sơ, cài đặt (theme/cỡ chữ/reset dữ liệu), thông báo, 403, 404.

---

## 5. Bốn phương pháp truyền đạt trực quan

| # | Phương pháp | Trang | Ghi chú kỹ thuật |
|---|---|---|---|
| 1 | Code Editor + syntax highlighting | `student-code-editor.html` | Tô màu từ khóa/chuỗi/số/chú thích, số dòng, tự chèn ngoặc, Tab thụt lề |
| 2 | Chạy test từng ca | `student-test-result.html` | Input/Expected/Actual, xanh–đỏ, thông báo lỗi |
| 3 | Giải thích từng dòng | `student-code-explain.html` | Chú thích tiếng Việt, độ phức tạp, mẹo cải thiện |
| 4 | Mô phỏng luồng thực thi (Tracing) | `student-code-explain.html` | Tiếp theo/Quay lại/Chạy lại, quan sát biến theo từng bước |

---

## 6. Trung thực về "chạy code"

- **JavaScript:** được **thực thi THẬT** trong trình duyệt (sandbox `new Function`, gọi `solve(input)`), kể cả ở chế độ tracing.
- **C/C++/Python/Java:** trình duyệt **không có bộ biên dịch**, nên kết quả là **MÔ PHỎNG** và luôn được gắn nhãn "mô phỏng" trên giao diện. Website không giả vờ biên dịch được mọi ngôn ngữ.
- **Quên mật khẩu, đề xuất chủ đề, AI nâng cao:** là chức năng mô phỏng/tùy chọn, không có backend thật.

---

## 7. Công nghệ & dữ liệu

- Frontend: HTML5, CSS3 (Design System bằng CSS variables, có dark/light mode), JavaScript ES6 thuần.
- Dữ liệu: `db.json` (8 entity) + LocalStorage làm lớp lưu trữ mô phỏng; `js/api.js` giả lập độ trễ mạng để thể hiện trạng thái loading.
- Không dùng thư viện ngoài (kể cả biểu đồ — tự dựng bằng DOM/CSS).

Xem thêm: `docs/project-proposal.md`, `docs/screen-list.md`, `docs/team-assignment.md`, `docs/ai-usage-report.md`.
