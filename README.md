# DentalCare

Hệ thống quản lý phòng khám nha khoa sử dụng React, Express, PostgreSQL, Prisma
và MinIO. Tài liệu dự án nằm trong [docs/README.md](docs/README.md).

## Yêu Cầu

- Node.js và pnpm 11
- PostgreSQL
- Docker/Docker Compose

## Cài Đặt Và Chạy

### 1. Clone dự án

```powershell
git clone <repository-url>
cd DentailCare
```

### 2. Chuẩn bị database và MinIO

Tạo PostgreSQL database tên `dentalcare`, sau đó chạy:

```powershell
Copy-Item .env.example .env
docker compose up -d minio
```

### 3. Cấu hình và chạy backend

```powershell
cd server
Copy-Item .env.example .env
```

Điền các biến tối thiểu trong `server/.env`:

```env
NODE_ENV="development"
PORT=3000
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

Credential MinIO phải giống file `.env` ở thư mục gốc. Sau đó chạy:

```powershell
pnpm install
pnpm db:generate
pnpm db:deploy
pnpm db:seed
pnpm dev
```

- Backend: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`

### 4. Chạy frontend

Mở terminal mới:

```powershell
cd client
Copy-Item .env.example .env
pnpm install
pnpm dev
```

Frontend: `http://localhost:5173`

Đăng nhập bằng `SEED_ADMIN_EMAIL` và `SEED_ADMIN_PASSWORD` đã cấu hình trước khi
chạy seed.

## Những Lần Chạy Sau

1. Khởi động PostgreSQL.
2. Chạy `docker compose up -d minio` ở thư mục gốc.
3. Chạy `pnpm dev` trong `server`.
4. Chạy `pnpm dev` trong `client`.

Google OAuth, SMTP và PayOS cần cấu hình thêm trong `server/.env.example`.
