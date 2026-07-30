# DentalCare

DentalCare là hệ thống quản lý phòng khám nha khoa full-stack, gồm website đặt
lịch công khai và khu vực nội bộ để quản lý bệnh nhân, nhân viên, lịch làm, lịch
hẹn, điều trị, kho thuốc, hóa đơn, thanh toán, chấm công và audit.

## Tài Liệu Dự Án

- [Tài liệu tổng quan dành cho người review](docs/project-review-guide.md)
- [Mục lục toàn bộ tài liệu](docs/README.md)

Nếu chỉ muốn tìm hiểu kiến trúc và nghiệp vụ mà không chạy ứng dụng, hãy đọc tài
liệu tổng quan trước.

## Cấu Trúc Repository

```txt
client/   React/Vite frontend
server/   Express/TypeScript API, Prisma schema và migrations
docs/     Kiến trúc, nghiệp vụ, database, phase và sprint
```

## 1. Yêu Cầu Môi Trường

Trước khi chạy dự án, cần chuẩn bị:

- Node.js tương thích với các dependency hiện tại.
- `pnpm` 11.
- PostgreSQL.
- Docker/Docker Compose để chạy MinIO.

Google OAuth, SMTP và PayOS không bắt buộc để mở giao diện quản trị cơ bản, nhưng
cần cấu hình nếu muốn kiểm tra đúng các luồng đăng nhập Google, email và thanh
toán online.

## 2. Chuẩn Bị PostgreSQL

Tạo một database trống, ví dụ:

```txt
dentalcare
```

Chuỗi kết nối dùng trong `server/.env` có dạng:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/dentalcare?schema=public"
```

Repository hiện không khởi động PostgreSQL bằng `docker-compose.yml`. Có thể dùng
PostgreSQL đã cài trên máy hoặc một PostgreSQL server bên ngoài.

## 3. Chạy MinIO

Tại thư mục gốc của dự án:

```powershell
Copy-Item .env.example .env
docker compose up -d minio
docker compose ps
```

File `.env` gốc cung cấp tài khoản cho container MinIO:

```env
MINIO_ROOT_USER=dentalcare
MINIO_ROOT_PASSWORD=change-this-local-password
```

Sau khi container chạy:

- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`

Giá trị `MINIO_ACCESS_KEY` và `MINIO_SECRET_KEY` của backend phải giống
`MINIO_ROOT_USER` và `MINIO_ROOT_PASSWORD` ở file `.env` gốc.

## 4. Cấu Hình Backend

Mở terminal tại thư mục `server`:

```powershell
cd server
Copy-Item .env.example .env
```

Điền tối thiểu các biến sau trong `server/.env`:

```env
NODE_ENV="development"
PORT=3000
LOG_LEVEL="info"

DATABASE_URL="postgresql://postgres:your_password@localhost:5432/dentalcare?schema=public"

JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="replace-with-another-long-random-secret"
REFRESH_TOKEN_EXPIRES_IN="7d"

CLIENT_URL="http://localhost:5173"
APP_URL="http://localhost:5173"

MINIO_ENDPOINT="localhost"
MINIO_PORT="9000"
MINIO_USE_SSL="false"
MINIO_ACCESS_KEY="dentalcare"
MINIO_SECRET_KEY="change-this-local-password"
MINIO_BUCKET="dental-attachments"

SEED_ADMIN_EMAIL="admin@dentalcare.local"
SEED_ADMIN_PASSWORD="Admin@123456"
SEED_ADMIN_NAME="Quản trị viên"
```

Không dùng các secret mẫu này ở production.

### Biến môi trường cho chức năng mở rộng

Các nhóm sau chỉ cần điền khi kiểm tra chức năng tương ứng:

| Nhóm | Biến chính |
| --- | --- |
| Google login | `GOOGLE_CLIENT_ID`, `GOOGLE_SECRET` |
| Email | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` |
| PayOS | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL` |
| Thông tin phòng khám | `CLINIC_NAME`, `CLINIC_ADDRESS`, `CLINIC_PHONE` |
| Chấm công | `ATTENDANCE_QR_SECRET` và các biến `ATTENDANCE_*` |

Danh sách biến hiện có nằm trong [server/.env.example](server/.env.example).

## 5. Cài Đặt Database Và Seed Admin

Trong terminal `server`:

```powershell
pnpm install
pnpm db:generate
pnpm db:deploy
pnpm db:seed
```

Ý nghĩa:

| Lệnh | Mục đích |
| --- | --- |
| `pnpm db:generate` | Sinh Prisma client vào `server/src/generated/prisma` |
| `pnpm db:deploy` | Áp dụng các migration đã có vào database |
| `pnpm db:seed` | Tạo tài khoản admin đầu tiên từ các biến `SEED_ADMIN_*` |

Khi đang phát triển và chủ động thay đổi Prisma schema, dùng:

```powershell
pnpm db:migrate
```

Không cần chạy `db:migrate` để chỉ áp dụng các migration đã có trên một database
mới.

## 6. Chạy Backend

Trong terminal `server`:

```powershell
pnpm dev
```

Backend mặc định chạy tại:

```txt
http://localhost:3000
```

Kiểm tra nhanh:

- Health check: `http://localhost:3000/api/v1/health`
- Swagger UI: `http://localhost:3000/api-docs`
- OpenAPI JSON: `http://localhost:3000/openapi.json`

Swagger và OpenAPI chỉ được bật khi `NODE_ENV` không phải `production`.

Khi backend khởi động, hệ thống cũng:

- Kiểm tra/tạo bucket MinIO.
- Khởi động job dọn refresh token.
- Khởi động job đánh dấu lịch hẹn vắng.
- Khởi động job nhắc lịch hẹn.

## 7. Cấu Hình Và Chạy Frontend

Mở terminal thứ hai tại thư mục `client`:

```powershell
cd client
Copy-Item .env.example .env
pnpm install
pnpm dev
```

`client/.env` mặc định:

```env
VITE_API_URL=/api/v1
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

Trong môi trường development, Vite proxy `/api` sang
`http://127.0.0.1:3000`, vì vậy có thể giữ `VITE_API_URL=/api/v1`.

Frontend chạy tại:

```txt
http://localhost:5173
```

Các địa chỉ chính:

| Địa chỉ | Nội dung |
| --- | --- |
| `http://localhost:5173` | Landing page và form đặt lịch |
| `http://localhost:5173/login` | Đăng nhập |
| `http://localhost:5173/register` | Đăng ký |
| `http://localhost:5173/admin` | Khu vực quản trị sau khi đăng nhập |

Đăng nhập admin bằng `SEED_ADMIN_EMAIL` và `SEED_ADMIN_PASSWORD` đã cấu hình
trước khi chạy `pnpm db:seed`.

## 8. Thứ Tự Chạy Nhanh

Sau lần cài đặt đầu tiên, thứ tự chạy hằng ngày:

```txt
1. Khởi động PostgreSQL
2. docker compose up -d minio
3. Trong server: pnpm dev
4. Trong client: pnpm dev
5. Mở http://localhost:5173
```

## 9. Các Lệnh Hữu Ích

### Backend

| Lệnh | Công dụng |
| --- | --- |
| `pnpm dev` | Chạy API với chế độ watch |
| `pnpm build` | Build TypeScript vào `dist` |
| `pnpm start` | Chạy backend đã build |
| `pnpm typecheck` | Kiểm tra TypeScript không sinh file |
| `pnpm lint:check` | Kiểm tra ESLint |
| `pnpm format:check` | Kiểm tra Prettier |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:deploy` | Áp dụng migration có sẵn |
| `pnpm db:migrate` | Tạo/áp dụng migration trong development |
| `pnpm db:seed` | Seed admin |
| `pnpm db:studio` | Mở Prisma Studio |

### Frontend

| Lệnh | Công dụng |
| --- | --- |
| `pnpm dev` | Chạy Vite dev server |
| `pnpm build` | Typecheck và build frontend |
| `pnpm lint` | Kiểm tra mã nguồn bằng Oxlint |
| `pnpm preview` | Xem bản frontend đã build |

### MinIO

```powershell
docker compose ps
docker compose logs minio
docker compose stop minio
```

`docker compose stop minio` chỉ dừng container; dữ liệu vẫn nằm trong
`minio-data`.

## 10. Lỗi Thường Gặp

### Backend không kết nối được database

Kiểm tra:

- PostgreSQL đang chạy.
- Database `dentalcare` đã được tạo.
- User/password/port trong `DATABASE_URL` đúng.
- Đã chạy `pnpm db:deploy`.

### Backend báo lỗi MinIO

Kiểm tra:

- Container `dental-minio` đang chạy.
- Port `9000` chưa bị ứng dụng khác sử dụng.
- Credential trong root `.env` và `server/.env` giống nhau.
- `MINIO_PORT` đã được đặt thành `9000`.

### Frontend gọi API bị lỗi

Kiểm tra:

- Backend đang chạy ở port `3000`.
- `VITE_API_URL=/api/v1`.
- Frontend đang chạy ở port `5173`.
- `CLIENT_URL=http://localhost:5173`.

Nếu frontend và backend được deploy ở hai domain khác nhau, cần cấu hình lại
`VITE_API_URL`, CORS, HTTPS và cookie.

### Không đăng nhập được bằng admin seed

Kiểm tra:

- Đã điền `SEED_ADMIN_EMAIL` và `SEED_ADMIN_PASSWORD`.
- Đã chạy `pnpm db:seed`.
- Log seed không báo “thiếu” biến môi trường.
- Nếu email đã tồn tại, seed sẽ bỏ qua và không đổi mật khẩu cũ.

### Email, Google hoặc PayOS không hoạt động

Các chức năng này cần credential thật. Không nên dùng giá trị placeholder trong
production hoặc khi kiểm thử tích hợp.

## 11. Ghi Chú Hiện Trạng

- `docker-compose.yml` hiện chỉ chứa MinIO.
- PostgreSQL cần được chuẩn bị riêng.
- Repository chưa có test tự động.
- Các dịch vụ Google, SMTP, MinIO và PayOS cần được kiểm tra bằng credential/môi
  trường phù hợp trước khi đánh giá production.

