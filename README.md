# UniTrack - Secure University Records System (URS)

Hệ thống Quản lý Hồ sơ Sinh viên & Đào tạo An toàn với cơ chế Kiểm soát Truy cập Dựa trên Vai trò (Role-Based Access Control - RBAC), Kiểm soát Phân quyền Thuộc tính (Attribute-Based Access Control - ABAC), Ghi nhật ký Kiểm toán Chống chối bỏ (Audit Logging), và Cơ chế Bảo vệ Cơ sở Dữ liệu Append-Only.

---

## 🎓 Thông Tin Đề Tài & Thành Viên
- **Học phần:** Bảo mật thông tin (BMTT) - Năm học 2026-2027
- **Đơn vị:** Khoa Công nghệ thông tin - Trường Đại học Tôn Đức Thắng (TDTU)
- **Giảng viên hướng dẫn:** TS. Huỳnh Ngọc Tú
- **Lớp:** 05 | **Nhóm:** 11
- **Sinh viên thực hiện:**
  1. **Nguyễn Quốc Thắng** - MSSV: **523H0094** *(Lead Dev / Backend Security Architect)*
  2. **Nguyễn Công Thịnh** - MSSV: **523H0097** *(Security Analyst / QA Engineer)*

---

## 🛠️ Công Nghệ Sử Dụng

- **Backend**: FastAPI (Python 3.12+), SQLAlchemy 2.0 (Async), Pydantic v2, PyJWT, Bcrypt, Pytest
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Lucide Icons, Axios
- **Database**: PostgreSQL 16 (với UUIDv4, CITEXT, Check Constraints, Append-Only Trigger)
- **Session & Caching**: Redis 7 (Token Blacklisting & Real-time Session Invalidation)
- **DevOps**: Docker, Docker Compose, Nginx

---

## 🚀 Hướng Dẫn Khởi Chạy Nhanh (Docker Compose)

Cách nhanh nhất để chạy toàn bộ hệ thống (PostgreSQL, Redis, Backend, Frontend):

### 1. Cấu hình biến môi trường & Khởi chạy
Sao chép file mẫu `.env.example` thành `.env` (file `.env` đã được khai báo trong `.gitignore` và **không** commit lên Git) và điền các giá trị `SECRET_KEY`, `POSTGRES_ADMIN_PASSWORD`, `POSTGRES_PASSWORD` (tài khoản ứng dụng `urs_app` chỉ có quyền tối thiểu theo nguyên tắc Least Privilege):
```bash
cp .env.example .env
docker compose up -d --build
```

### 2. Kiểm tra trạng thái
```bash
docker compose ps
```
Đảm bảo cả 4 container: `urs_postgres`, `urs_redis`, `urs_backend`, `urs_frontend` đều ở trạng thái `Up`.

### 3. Cổng dịch vụ & Truy cập hệ thống
- **Giao diện Web (Frontend)**: [http://localhost:3000](http://localhost:3000) (hoặc [http://localhost:5173](http://localhost:5173))
- **Backend API Docs (Swagger UI)**: [http://localhost:8000/docs](http://localhost:8000/docs) (hoặc [http://localhost:8000/api/v1/docs](http://localhost:8000/api/v1/docs))
- **Backend API ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Health Check Endpoint**: [http://localhost:8000/health](http://localhost:8000/health)

### 4. Dừng hệ thống
```bash
docker compose down
# Hoặc dừng và xóa toàn bộ dữ liệu volume database:
docker compose down -v
```

---

## 👥 Danh Sách Tài Khoản Thử Nghiệm (Seed Accounts)

> 🔑 **Mật khẩu mặc định cho TẤT CẢ tài khoản demo:** `Password123!`

| Vai trò (Role) | Username | Email | Quyền hạn & Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin_user` | `admin@tdtu.edu.vn` | Quản trị hệ thống, cấp vai trò, kích hoạt/khóa tài khoản. **CẤM** xem hoặc sửa điểm sinh viên (SoD). |
| **Auditor** | `auditor_user` | `auditor@tdtu.edu.vn` | Chuyên viên kiểm toán bảo mật; Độc quyền đọc toàn bộ nhật ký hệ thống (Audit Logs); Không có quyền ghi. |
| **Registrar** | `registrar_user` | `registrar@tdtu.edu.vn` | Phòng Đào tạo; Quản lý hồ sơ, lớp học, ghi danh sinh viên (enrollment); Chỉ ĐỌC điểm, không được sửa điểm. |
| **Lecturer 1** | `lecturer1` | `lecturer1@tdtu.edu.vn` | Giảng viên 1; Phụ trách lớp môn học **Course 1**; Xem danh sách lớp và nhập/sửa điểm môn Course 1. |
| **Lecturer 2** | `lecturer2` | `lecturer2@tdtu.edu.vn` | Giảng viên 2; Phụ trách lớp môn học **Course 2**; Dùng để kiểm thử phân quyền cách ly giữa các giảng viên. |
| **Student 1** | `student1` | `student1@tdtu.edu.vn` | Sinh viên 1 (Nguyễn Văn A - 522H0001); Xem hồ sơ, bảng điểm cá nhân; Cập nhật liên hệ; Cấm xem điểm người khác. |
| **Student 2** | `student2` | `student2@tdtu.edu.vn` | Sinh viên 2 (Trần Thị B - 522H0002); Dùng để kiểm thử chống tấn công IDOR khi student1 cố tình truy cập. |
| **Disabled User** | `disabled_student` | `disabled@tdtu.edu.vn` | Sinh viên có tài khoản bị khóa (`is_active = FALSE`); Dùng kiểm thử chặn truy cập ngay tại tầng xác thực. |

---

## 📌 Bảng Tra Cứu Định Danh Mẫu (Pre-seeded UUID Cheat Sheet)

Các mã UUID đã được nạp sẵn trong `database/seed-data.sql` phục vụ điền nhanh vào tham số trên Swagger UI:

- **Student 1 ID:** `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1`
- **Student 2 ID:** `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2`
- **Student 1 User ID:** `55555555-5555-5555-5555-555555555551`
- **Lecturer 1 ID:** `44444444-4444-4444-4444-444444444441`
- **Course 1 ID:** `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1` *(Được phân công cho Lecturer 1)*
- **Course 2 ID:** `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2` *(Được phân công cho Lecturer 2)*
- **Grade 1 ID:** `dddddddd-dddd-dddd-dddd-ddddddddddd1` *(Điểm của Student 1 trong Course 1)*
- **Grade 3 ID:** `dddddddd-dddd-dddd-dddd-ddddddddddd3` *(Điểm của Student 2 trong Course 2)*

---

## 🔐 Hướng Dẫn Thao Tác Xác Thực Trên Swagger UI

Mọi API bảo vệ trong hệ thống đều yêu cầu JSON Web Token (JWT Bearer Token). Các bước thao tác:

1. **Truy cập Swagger UI:** Mở trình duyệt tại [http://localhost:8000/docs](http://localhost:8000/docs).
2. **Lấy Token:** Mở endpoint `POST /api/v1/auth/login`, bấm **Try it out**, nhập tài khoản tương ứng:
   ```json
   {
     "username": "<tên_tài_khoản>",
     "password": "Password123!"
   }
   ```
   Bấm **Execute**.
3. **Sao chép Token:** Tại mục Response, copy toàn bộ chuỗi bên trong trường `"access_token"` (không lấy dấu ngoặc kép).
4. **Authorize trên Swagger:**
   - Cuộn lên đầu trang, bấm nút **Authorize** (biểu tượng ổ khóa màu xanh).
   - Nhập chuỗi token (Swagger hỗ trợ dán trực tiếp token hoặc nhập `Bearer <access_token>`) -> Bấm **Authorize** -> Bấm **Close**.
5. **Thực thi Test Case:** Mở endpoint cần kiểm tra, bấm **Try it out**, điền tham số/body rồi bấm **Execute**.
6. **Chuyển đổi Vai trò:** Khi đổi sang user khác, bấm nút **Authorize** -> chọn **Logout** -> lấy Token của user mới và Authorize lại.

---

## 🧪 Kế Hoạch Kiểm Thử Trên Swagger UI (Test Plan Chi Tiết T01 – T30)

Dưới đây là hướng dẫn từng bước thực hiện danh sách 30 Test Cases bảo mật chuẩn hóa từ bộ kiểm thử tự động `test_security_suite.py`:

```
================================================================================
                    DANH MỤC 30 TEST CASES BẢO MẬT (T01 - T30)
================================================================================
```

### PHẦN 1: AUTHENTICATION & SESSION MANAGEMENT (T01 – T05)

#### 🔹 [T01] Đăng nhập thành công với thông tin hợp lệ
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Endpoint:** `POST /api/v1/auth/login`
- **Request Body:**
  ```json
  {
    "username": "student1",
    "password": "Password123!"
  }
  ```
- **Kết quả mong đợi:** `HTTP 200 OK`
- **Response mẫu:**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1...",
    "token_type": "bearer",
    "roles": ["student"]
  }
  ```
- **Ý nghĩa bảo mật:** Xác thực danh tính chính xác và cấp phát JWT chứa claims hợp lệ.

---

#### 🔹 [T02] Đăng nhập thất bại với mật khẩu sai
- **Vai trò thực hiện:** Anonymous / Kẻ tấn công
- **Endpoint:** `POST /api/v1/auth/login`
- **Request Body:**
  ```json
  {
    "username": "student1",
    "password": "WrongPassword!"
  }
  ```
- **Kết quả mong đợi:** `HTTP 401 Unauthorized`
- **Response mẫu:**
  ```json
  {
    "detail": "Invalid username or password"
  }
  ```
- **Ý nghĩa bảo mật:** Chống tấn công dò quét tài khoản (User Enumeration Prevention) qua thông báo chung.

---

#### 🔹 [T03] Đăng nhập với tài khoản bị vô hiệu hóa
- **Vai trò thực hiện:** Sinh viên bị khóa (`disabled_student`)
- **Endpoint:** `POST /api/v1/auth/login`
- **Request Body:**
  ```json
  {
    "username": "disabled_student",
    "password": "Password123!"
  }
  ```
- **Kết quả mong đợi:** `HTTP 401 Unauthorized` hoặc `HTTP 403 Forbidden`
- **Response mẫu:** `{"detail": "Account is disabled. Contact system administrator."}`
- **Ý nghĩa bảo mật:** Đóng băng tài khoản ngay tức thì tại tầng xác thực.

---

#### 🔹 [T04] Thu hồi phiên làm việc và chống tái sử dụng token sau Logout
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Các bước thực hiện:**
  1. Đăng nhập `student1`, lấy token và dán vào nút **Authorize**.
  2. Kiểm tra token sống: Gọi `GET /api/v1/students/me/profile` -> `HTTP 200 OK`.
  3. Thực hiện Logout: Gọi `POST /api/v1/auth/logout` với body `{}` -> `HTTP 200 OK` (`"Logged out successfully"`).
  4. Tái sử dụng token cũ gọi lại `GET /api/v1/students/me/profile`.
- **Kết quả mong đợi:** `HTTP 401 Unauthorized` (`{"detail": "Token has been revoked"}`)
- **Ý nghĩa bảo mật:** Loại bỏ hoàn toàn lỗ hổng Token Replay Attack thông qua Redis Blacklist thời gian thực.

---

#### 🔹 [T05] Kiểm tra cơ sở dữ liệu không lưu mật khẩu dạng bản rõ (Plaintext)
- **Vai trò thực hiện:** Quản trị viên CSDL / Kiểm toán viên
- **Thao tác kiểm tra:**
  ```bash
  docker exec -it urs_postgres psql -U urs_dba -d university_records -c "SELECT username, password_hash FROM users LIMIT 3;"
  ```
- **Kết quả mong đợi:** Trường `password_hash` bắt đầu bằng tiền tố `$2b$12$` (Bcrypt Salted 12 rounds), hoàn toàn không chứa chuỗi bản rõ `Password123!`.
- **Ý nghĩa bảo mật:** Tuân thủ chuẩn mã hóa lưu trữ NIST 800-63B và OWASP.

---

### PHẦN 2: ROLE-BASED ACCESS CONTROL (RBAC) & IDOR PROTECTION (T06 – T17)

#### 🔹 [T06] Sinh viên xem bảng điểm của chính mình
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Endpoint:** `GET /api/v1/grades/my-grades`
- **Thao tác:** Authorize với token của `student1` -> Bấm Execute.
- **Kết quả mong đợi:** `HTTP 200 OK` kèm danh sách bảng điểm các môn của chính mình.
- **Ý nghĩa bảo mật:** Kiểm soát truy cập đối tượng hợp lệ theo quyền hạn sở hữu.

---

#### 🔹 [T07] Sinh viên cố tình truy cập hồ sơ sinh viên khác (Ngăn chặn IDOR)
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Endpoint:** `GET /api/v1/students/{student_id}`
- **Tham số:** `student_id` = `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2` *(ID của student2)*
- **Kết quả mong đợi:** `HTTP 403 Forbidden`
- **Response mẫu:**
  ```json
  {
    "detail": "Access denied: Students can only access their own records"
  }
  ```
- **Ý nghĩa bảo mật:** Chặn đứng tấn công thay đổi mã ID trên đường dẫn (Tenant Isolation / IDOR Protection).

---

#### 🔹 [T08] Sinh viên cố tình gửi yêu cầu sửa điểm trực tiếp
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Endpoint:** `PUT /api/v1/grades/{grade_id}`
- **Tham số:** `grade_id` = `dddddddd-dddd-dddd-dddd-ddddddddddd1`
- **Request Body:** `{"midterm_score": 10.0}`
- **Kết quả mong đợi:** `HTTP 403 Forbidden` (`"Access denied. Requires one of roles: lecturer"`)
- **Ý nghĩa bảo mật:** Đảm bảo toàn vẹn dữ liệu điểm số, chỉ cho phép giảng viên được phân công.

---

#### 🔹 [T09] Giảng viên xem danh sách sinh viên lớp được phân công
- **Vai trò thực hiện:** Giảng viên (`lecturer1`)
- **Endpoint:** `GET /api/v1/courses/{course_id}/roster`
- **Tham số:** `course_id` = `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1` *(Course 1 do lecturer1 dạy)*
- **Kết quả mong đợi:** `HTTP 200 OK` kèm danh sách sinh viên trong lớp học.
- **Ý nghĩa bảo mật:** Cho phép giảng viên đọc thông tin lớp thuộc phạm vi giảng dạy.

---

#### 🔹 [T10] Giảng viên nhập/sửa điểm lớp được phân công (Ghi nhận Audit Log)
- **Vai trò thực hiện:** Giảng viên (`lecturer1`)
- **Endpoint:** `PUT /api/v1/grades/{grade_id}`
- **Tham số:** `grade_id` = `dddddddd-dddd-dddd-dddd-ddddddddddd1` *(Điểm thuộc Course 1)*
- **Request Body:**
  ```json
  {
    "midterm_score": 8.75,
    "final_score": 9.25
  }
  ```
- **Kết quả mong đợi:** `HTTP 200 OK`
- **Response mẫu:**
  ```json
  {
    "id": "dddddddd-dddd-dddd-dddd-ddddddddddd1",
    "midterm_score": 8.75,
    "final_score": 9.25,
    "total_score": 9.05
  }
  ```
  *(Điểm tổng kết tính chính xác bằng số học Decimal: 8.75 * 0.4 + 9.25 * 0.6 = 9.05).*
- **Ý nghĩa bảo mật:** Cập nhật điểm đúng thẩm quyền, tự động lưu vết nhật ký `GRADE_MODIFIED` (`SUCCESS`).

---

#### 🔹 [T11] Giảng viên cố tình sửa điểm môn KHÔNG được phân công
- **Vai trò thực hiện:** Giảng viên (`lecturer1`)
- **Endpoint:** `PUT /api/v1/grades/{grade_id}`
- **Tham số:** `grade_id` = `dddddddd-dddd-dddd-dddd-ddddddddddd3` *(Điểm thuộc Course 2 do lecturer2 phụ trách)*
- **Request Body:** `{"midterm_score": 5.0}`
- **Kết quả mong đợi:** `HTTP 403 Forbidden` (`{"detail": "Access denied: Not assigned to this course."}`)
- **Ý nghĩa bảo mật:** Ngăn chặn giảng viên can thiệp chéo dữ liệu điểm môn của đồng nghiệp (`course_lecturers`).

---

#### 🔹 [T12] Phòng Đào tạo (Registrar) tạo đăng ký môn học cho sinh viên
- **Vai trò thực hiện:** Phòng Đào tạo (`registrar_user`)
- **Endpoint:** `POST /api/v1/enrollments/`
- **Request Body:**
  ```json
  {
    "student_id": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2",
    "course_id": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2",
    "semester": "2026-2027-HK2"
  }
  ```
- **Kết quả mong đợi:** `HTTP 201 Created` (`"status": "ENROLLED"`)
- **Ý nghĩa bảo mật:** Thực hiện đúng nghiệp vụ đào tạo theo phân quyền RBAC.

---

#### 🔹 [T13] Phòng Đào tạo cố tình sửa điểm sinh viên (Nguyên tắc SoD)
- **Vai trò thực hiện:** Phòng Đào tạo (`registrar_user`)
- **Endpoint:** `PUT /api/v1/grades/{grade_id}`
- **Tham số:** `grade_id` = `dddddddd-dddd-dddd-dddd-ddddddddddd1`
- **Request Body:** `{"midterm_score": 10.0}`
- **Kết quả mong đợi:** `HTTP 403 Forbidden` (`"Access denied. Requires one of roles: lecturer."`)
- **Ý nghĩa bảo mật:** Áp dụng nguyên tắc Tách biệt Quyền hạn (Separation of Duties): Registrar chỉ có quyền xem điểm, không được sửa điểm.

---

#### 🔹 [T14] Chuyên viên Kiểm toán (Auditor) xem nhật ký hệ thống
- **Vai trò thực hiện:** Kiểm toán viên (`auditor_user`)
- **Endpoint:** `GET /api/v1/audit/logs`
- **Tham số Query:** `limit` = `20`
- **Kết quả mong đợi:** `HTTP 200 OK` kèm danh sách bản ghi kiểm toán (`event_type`, `acting_username`, `timestamp`, `result`).
- **Ý nghĩa bảo mật:** Minh bạch dữ liệu và đảm bảo khả năng truy vết (Accountability).

---

#### 🔹 [T15] Chuyên viên Kiểm toán cố tình sửa thông tin sinh viên
- **Vai trò thực hiện:** Kiểm toán viên (`auditor_user`)
- **Endpoint:** `PUT /api/v1/students/{student_id}`
- **Tham số:** `student_id` = `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1`
- **Request Body:** `{"phone": "0999999999"}`
- **Kết quả mong đợi:** `HTTP 403 Forbidden`
- **Ý nghĩa bảo mật:** Đảm bảo Auditor là vai trò hoàn toàn Read-only, không có quyền can thiệp dữ liệu nghiệp vụ.

---

#### 🔹 [T16] Quản trị viên (Admin) cấp thêm vai trò cho người dùng
- **Vai trò thực hiện:** Quản trị viên (`admin_user`)
- **Endpoint:** `POST /api/v1/admin/users/{user_id}/roles`
- **Tham số:** `user_id` = `55555555-5555-5555-5555-555555555551` *(User ID của student1)*
- **Request Body:** `{"role_name": "auditor"}`
- **Kết quả mong đợi:** `HTTP 200 OK` kèm danh sách roles chứa cả `"student"` và `"auditor"`.
- **Ý nghĩa bảo mật:** Cấp quyền quản trị đúng chức năng, lưu vết sự kiện `ROLE_ASSIGNED` vào CSDL.

---

#### 🔹 [T17] Quản trị viên cố tình truy cập bảng điểm sinh viên
- **Vai trò thực hiện:** Quản trị viên (`admin_user`)
- **Endpoint:** `GET /api/v1/grades/`
- **Kết quả mong đợi:** `HTTP 403 Forbidden`
- **Ý nghĩa bảo mật:** Admin quản trị tài khoản không được quyền xem hoặc can thiệp dữ liệu điểm học thuật (Separation of Duties).

---

### PHẦN 3: INJECTION & INPUT VALIDATION (T18 – T19)

#### 🔹 [T18] Thử nghiệm tấn công SQL Injection tại form đăng nhập
- **Vai trò thực hiện:** Anonymous / Kẻ tấn công
- **Endpoint:** `POST /api/v1/auth/login`
- **Request Body:**
  ```json
  {
    "username": "' OR '1'='1' --",
    "password": "Password123!"
  }
  ```
- **Kết quả mong đợi:** `HTTP 401 Unauthorized` (`"Invalid username or password"`)
- **Ý nghĩa bảo mật:** ORM SQLAlchemy và asyncpg sử dụng Prepared Statements 100%, vô hiệu hóa toàn bộ chuỗi injection mà không gây lỗi cú pháp SQL (HTTP 500).

---

#### 🔹 [T19] Thử nghiệm chèn mã độc Stored XSS vào trường thông tin liên hệ
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Endpoint:** `PUT /api/v1/students/me/contact`
- **Request Body:**
  ```json
  {
    "address": "<script>alert('xss')</script>"
  }
  ```
- **Kết quả mong đợi:** `HTTP 200 OK`
- **Ý nghĩa bảo mật:** Dữ liệu chuỗi được lưu trữ và trả về dưới dạng văn bản thuần an toàn (literal escaped string), triệt tiêu nguy cơ thực thi mã JavaScript độc hại.

---

### PHẦN 4: AUDIT LOGGING & DATABASE DEFENSE (T20 – T22)

#### 🔹 [T20] Kiểm tra ghi nhận các hành động bị từ chối vào Nhật ký kiểm toán
- **Vai trò thực hiện:** Kiểm toán viên (`auditor_user`)
- **Endpoint:** `GET /api/v1/audit/logs`
- **Tham số Query:** `result` = `REJECTED`
- **Kết quả mong đợi:** `HTTP 200 OK` kèm các bản ghi mang cờ `result: "REJECTED"` từ các truy cập trái phép ở T07, T08, T11, T13...
- **Ý nghĩa bảo mật:** Cung cấp thông tin tình báo an ninh thời gian thực giúp phát hiện hành vi quét lỗ hổng hoặc dò quét đặc quyền.

---

#### 🔹 [T21] Sinh viên cố tình sửa hồ sơ của sinh viên khác (IDOR Mutation)
- **Vai trò thực hiện:** Sinh viên (`student1`)
- **Endpoint:** `PUT /api/v1/students/{student_id}`
- **Tham số:** `student_id` = `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2`
- **Request Body:** `{"phone": "0988888888"}`
- **Kết quả mong đợi:** `HTTP 403 Forbidden`
- **Ý nghĩa bảo mật:** Ràng buộc chặt chẽ quyền sở hữu tài nguyên cấp bản ghi.

---

#### 🔹 [T22] Trigger cơ sở dữ liệu ngăn chặn sửa/xóa nhật ký kiểm toán (Append-Only)
- **Vai trò thực hiện:** Kẻ tấn công hoặc Admin tha hóa có quyền truy cập trực tiếp Database
- **Thao tác kiểm tra trên Terminal:**
  ```bash
  docker exec -it urs_postgres psql -U urs_dba -d university_records -c "UPDATE audit_logs SET result = 'FAILED';"
  ```
- **Kết quả mong đợi:** PostgreSQL ném lỗi ngoại lệ từ trigger:
  ```
  ERROR: Security Policy Violation: audit_logs table is append-only. UPDATE and DELETE operations are strictly prohibited.
  ```
- **Ý nghĩa bảo mật:** Đảm bảo tính bất biến (Immutability) và chống chối bỏ (Non-repudiation) của nhật ký điều tra pháp y điện tử.

---

### PHẦN 5: PRIVILEGE ESCALATION & MULTI-ROLE (T23 – T25)

#### 🔹 [T23] Phòng Đào tạo cố tình thực hiện gán vai trò quản trị (Chống leo thang đặc quyền)
- **Vai trò thực hiện:** Phòng Đào tạo (`registrar_user`)
- **Endpoint:** `POST /api/v1/admin/users/{user_id}/roles`
- **Tham số:** `user_id` = `55555555-5555-5555-5555-555555555551`
- **Request Body:** `{"role_name": "admin"}`
- **Kết quả mong đợi:** `HTTP 403 Forbidden` (`"Access denied. Requires one of roles: admin."`)
- **Ý nghĩa bảo mật:** Chặn đứng tấn công leo thang đặc quyền theo chiều dọc (Vertical Privilege Escalation).

---

#### 🔹 [T24] Xác thực với Token giả mạo hoặc sai chữ ký (Tampered JWT)
- **Vai trò thực hiện:** Attacker
- **Endpoint:** `GET /api/v1/students/me/profile`
- **Thao tác:** Bấm nút **Authorize** -> Dán chuỗi `Bearer forged.invalid.token` -> Bấm Execute endpoint.
- **Kết quả mong đợi:** `HTTP 401 Unauthorized` (`"Could not validate credentials"`)
- **Ý nghĩa bảo mật:** Xác thực tính toàn vẹn của chữ ký điện tử HMAC-SHA256 trên JWT.

---

#### 🔹 [T25] Người dùng sở hữu đa vai trò nhận được hợp các quyền hạn (Multi-Role Union)
- **Vai trò thực hiện:** Sinh viên đa vai trò (`student1` - đã được cấp thêm vai trò `auditor` tại T16)
- **Các bước thực hiện:**
  1. Đăng nhập lại `student1` qua `POST /api/v1/auth/login` để lấy Token mới chứa claims `roles: ["student", "auditor"]`.
  2. Bấm **Authorize** với Token mới.
  3. Kiểm tra quyền Student: Gọi `GET /api/v1/grades/my-grades` -> `HTTP 200 OK`.
  4. Kiểm tra quyền Auditor: Gọi `GET /api/v1/audit/logs` -> `HTTP 200 OK`.
- **Ý nghĩa bảo mật:** Hệ thống đánh giá phân quyền theo nguyên tắc Union of Roles chính xác theo chuẩn RBAC.

---

### PHẦN 6: ACCOUNT LIFECYCLE & TOKEN REVOCATION (T26 – T30)

#### 🔹 [T26] Admin khởi tạo người dùng và hồ sơ sinh viên trong 1 giao dịch nguyên tử (DEC-01)
- **Vai trò thực hiện:** Quản trị viên (`admin_user`)
- **Endpoint:** `POST /api/v1/admin/users`
- **Request Body:**
  ```json
  {
    "username": "student_demo_t26",
    "email": "student_demo_t26@tdtu.edu.vn",
    "password": "Password123!",
    "roles": ["student"],
    "student_code": "SV_DEMO_26",
    "full_name": "Nguyen Demo T26",
    "phone": "0912345678",
    "address": "19 Nguyen Huu Tho, Q7, TP.HCM"
  }
  ```
- **Kết quả mong đợi:** `HTTP 201 Created`
- **Ý nghĩa bảo mật:** Đảm bảo tính toàn vẹn ACID, loại trừ tài khoản mồ côi (orphaned accounts) trong hệ thống.

---

#### 🔹 [T27] Admin đặt lại mật khẩu và lập tức thu hồi toàn bộ phiên đăng nhập cũ
- **Vai trò thực hiện:** Quản trị viên (`admin_user`) & Sinh viên bị reset mật khẩu
- **Các bước thực hiện:**
  1. Đăng nhập tài khoản `student_demo_t26` với pass `Password123!` -> Lưu lại `token_A`.
  2. Dùng `token_A` kiểm tra `GET /api/v1/students/me/profile` -> `HTTP 200 OK`.
  3. Đăng nhập `admin_user`, Authorize quyền admin.
  4. Gọi `POST /api/v1/admin/users/{user_id}/reset-password` (với `user_id` tạo ở T26):
     ```json
     {
       "new_password": "NewSecretPass456!"
     }
     ```
     -> `HTTP 200 OK`.
  5. Đổi Authorize dùng lại `token_A` cũ gọi `GET /api/v1/students/me/profile` -> Nhận ngay `HTTP 401 Unauthorized` (Session đã bị thu hồi qua Redis key `user_revoked:<id>`).
  6. Đăng nhập với mật khẩu cũ thất bại (`HTTP 401`), đăng nhập với mật khẩu mới thành công (`HTTP 200`).
- **Ý nghĩa bảo mật:** Khóa phiên truy cập tức thì khi có biến cố bảo mật hoặc đổi mật khẩu cưỡng chế.

---

#### 🔹 [T28] Người dùng tự đổi mật khẩu (Self-Service) và vô hiệu hóa phiên cũ
- **Vai trò thực hiện:** Sinh viên (`student_demo_t26`)
- **Endpoint:** `POST /api/v1/auth/change-password`
- **Request Body:**
  ```json
  {
    "current_password": "NewSecretPass456!",
    "new_password": "BrandNewPassword789!"
  }
  ```
- **Kết quả mong đợi:** `HTTP 200 OK` (`"Password changed successfully"`). Token cũ lập tức bị vô hiệu hóa, đăng nhập bằng mật khẩu mới thành công.
- **Ý nghĩa bảo mật:** Hỗ trợ người dùng tự bảo vệ an toàn định danh cá nhân.

---

#### 🔹 [T29] Phòng Đào tạo gỡ phân công giảng viên khỏi môn học
- **Vai trò thực hiện:** Phòng Đào tạo (`registrar_user`)
- **Endpoint:** `DELETE /api/v1/courses/{course_id}/lecturers/{lecturer_id}`
- **Tham số:**
  - `course_id`: `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1`
  - `lecturer_id`: `44444444-4444-4444-4444-444444444441` *(Lecturer 1)*
- **Kết quả mong đợi:** `HTTP 200 OK` kèm thông tin môn học với danh sách `lecturers` đã được cập nhật gỡ bỏ Lecturer 1.
- **Ý nghĩa bảo mật:** Quản lý vòng đời nhân sự giảng dạy chính xác.

---

#### 🔹 [T30] Đánh chặn và ghi log thời gian thực các truy cập trái phép (403 Audit Interception)
- **Vai trò thực hiện:** Quản trị viên (`admin_user`) & Kiểm toán viên (`auditor_user`)
- **Các bước thực hiện:**
  1. Authorize tài khoản `admin_user`.
  2. Cố tình gọi API lấy điểm: `GET /api/v1/grades/` -> Nhận phản hồi: `HTTP 403 Forbidden`.
  3. Đổi sang Authorize tài khoản `auditor_user`.
  4. Gọi `GET /api/v1/audit/logs?limit=5` -> Kiểm tra bản ghi kiểm toán mới nhất:
     - `event_type`: `"UNAUTHORIZED_ACCESS_REJECTED"` (hoặc `"PRIVILEGED_ACTION_REJECTED"`)
     - `acting_username`: `"admin_user"`
     - `target_resource`: `"/api/v1/grades/"`
     - `result`: `"REJECTED"`
- **Ý nghĩa bảo mật:** Hệ thống SIEM / Giám sát có đầy đủ dữ liệu thời gian thực để cảnh báo nguy cơ tấn công xâm nhập.

---

## ⚡ Hướng Dẫn Chạy Kiểm Thử Tự Động Bằng Pytest

Ngoài việc kiểm thử thủ công qua giao diện Swagger UI, toàn bộ 30 Test Cases trên đã được tự động hóa 100% trong test suite `src/backend/tests/test_security_suite.py`.

### 1. Chạy trong Docker Container (Khuyến nghị)
```bash
docker exec -it urs_backend pytest tests/test_security_suite.py -v
```

### 2. Chạy trên máy Host
```bash
cd src/backend
python -m pytest tests/test_security_suite.py -v
```

* **Kết quả thực tế:** `30 passed in ~14s (100% Pass Rate, 0 Failed, 0 Warning)`

---

## 📁 Tài Liệu Tham Chiếu Bổ Sung
- [Báo cáo Kỹ thuật Bảo mật Chuyên sâu (WRITTEN_REPORT.md)](file:///c:/Users/ADMIN/OneDrive/Desktop/Project/University_Records_System/docs/WRITTEN_REPORT.md)
- [Chiến lược Kiểm thử & Báo cáo QA (TESTING.md)](file:///c:/Users/ADMIN/OneDrive/Desktop/Project/University_Records_System/docs/TESTING.md)
- [Bản hướng dẫn dạng Text thuần cho nộp bài (readme.txt)](file:///c:/Users/ADMIN/OneDrive/Desktop/Project/University_Records_System/readme.txt)
