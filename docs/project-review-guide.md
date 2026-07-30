# DentalCare - Tài Liệu Tổng Quan Dành Cho Người Review

> Tài liệu này là điểm bắt đầu để đọc và hiểu dự án mà không cần chạy ứng dụng.
> Nội dung được đối chiếu với mã nguồn hiện có tại ngày 30/07/2026. Các trạng thái
> “đã có” bên dưới có nghĩa là đã hiện diện trong mã nguồn, không đồng nghĩa với việc
> mọi tích hợp bên ngoài đã được kiểm thử trên môi trường production.

## 1. Tổng Quan

DentalCare là hệ thống quản lý một phòng khám nha khoa, bao phủ chuỗi nghiệp vụ từ
tiếp nhận khách hàng đến thu tiền:

```txt
Đặt lịch
  -> tiếp nhận bệnh nhân
  -> xếp lịch và xác nhận lịch hẹn
  -> khám, ghi hồ sơ điều trị và kê thuốc
  -> trừ kho
  -> lập hóa đơn
  -> thanh toán
  -> lưu vết thao tác
```

Dự án không chỉ là một website đặt lịch. Nó gồm hai khu vực:

- Khu vực công khai: giới thiệu phòng khám, đăng ký, đăng nhập và đặt lịch.
- Khu vực nội bộ: quản lý nhân viên, bệnh nhân, lịch làm, lịch hẹn, điều trị,
  kho thuốc, hóa đơn, thanh toán, chấm công và audit log.

Hệ thống hiện được thiết kế cho **một phòng khám**. Dữ liệu được giới hạn theo vai
trò và người dùng, nhưng chưa có `tenantId` để nhiều phòng khám dùng chung một hệ
thống.

### 1.1. Bài toán dự án giải quyết

Nếu quản lý thủ công, thông tin bệnh nhân, lịch khám, hồ sơ điều trị, tồn kho và
hóa đơn thường nằm ở nhiều nơi. DentalCare nối các dữ liệu này thành một luồng:

- Lễ tân biết nha sĩ nào đang có ca và slot nào còn trống.
- Nha sĩ xem lịch hẹn và ghi lại kết quả điều trị.
- Đơn thuốc được liên kết với tồn kho theo lô và hạn dùng.
- Hồ sơ đã chốt trở thành căn cứ lập hóa đơn.
- Thu ngân theo dõi phần đã thanh toán và còn nợ.
- Admin có audit log để truy vết thao tác quan trọng.

### 1.2. Các vai trò chính

| Vai trò | Trách nhiệm trong hệ thống |
| --- | --- |
| `ADMIN` | Quản trị tài khoản, nhân viên, danh mục, kho, hóa đơn, audit và cấu hình vận hành |
| `DENTIST` | Xem lịch làm/lịch hẹn, khám, ghi hồ sơ điều trị và kê thuốc |
| `RECEPTIONIST` | Quản lý bệnh nhân, lịch hẹn, tiếp nhận, lập hóa đơn và ghi nhận thanh toán |
| `ASSISTANT` | Hỗ trợ nghiệp vụ điều trị, tệp y tế, kho và chấm công |
| `PATIENT` | Đăng ký tài khoản, đặt lịch và sử dụng API portal cá nhân |
| Khách chưa đăng nhập | Xem nha sĩ/slot và gửi yêu cầu đặt lịch công khai |

## 2. Kiến Trúc

DentalCare là ứng dụng web full-stack theo mô hình client-server. Frontend và
backend được tách thành hai workspace, cùng dùng TypeScript.

### 2.1. Sơ đồ kiến trúc tổng thể

```mermaid
flowchart LR
    U[Người dùng]

    subgraph FE[Frontend - React/Vite]
        R[React Router]
        F[Feature pages và forms]
        Q[TanStack Query]
        A[Axios client]
        ZF[Zod + React Hook Form]
        S[Zustand auth state]
        R --> F
        F --> Q
        F --> ZF
        F --> S
        Q --> A
    end

    subgraph BE[Backend - Express/TypeScript]
        API["/api/v1 routes"]
        SEC[Auth, role, rate limit]
        VAL[Zod validation]
        CTL[Controller]
        SVC[Service nghiệp vụ]
        ORM[Prisma ORM]
        AUDIT[Audit service]
        JOB[Background jobs]
        API --> SEC --> VAL --> CTL --> SVC --> ORM
        SVC --> AUDIT
        JOB --> SVC
    end

    DB[(PostgreSQL)]
    MINIO[(MinIO)]
    MAIL[SMTP/Email]
    GOOGLE[Google OAuth]
    PAYOS[PayOS]

    U --> R
    A -->|"HTTP /api/v1 + cookie"| API
    ORM --> DB
    SVC --> MINIO
    SVC --> MAIL
    SVC --> GOOGLE
    SVC --> PAYOS
```

### 2.2. Luồng một request

Một request nghiệp vụ đi theo chuỗi:

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant UI as React page
    participant Client as React Query + Axios
    participant Route as Express route
    participant Guard as Auth/Role/Validate
    participant Controller
    participant Service
    participant Prisma
    participant DB as PostgreSQL

    User->>UI: Thực hiện thao tác
    UI->>Client: Gọi query/mutation
    Client->>Route: Request tới /api/v1
    Route->>Guard: Xác thực, phân quyền, validate
    Guard->>Controller: Request hợp lệ
    Controller->>Service: Truyền actor + input
    Service->>Prisma: Thực thi nghiệp vụ
    Prisma->>DB: Query/transaction
    DB-->>Prisma: Dữ liệu
    Prisma-->>Service: Kết quả
    Service-->>Controller: Dữ liệu nghiệp vụ
    Controller-->>Client: { message, data }
    Client-->>UI: Cập nhật giao diện/cache
```

Ý nghĩa từng lớp:

| Lớp | Vai trò |
| --- | --- |
| Route | Khai báo method, URL và chuỗi middleware |
| Auth/role middleware | Xác định người gọi và kiểm tra quyền |
| Validation | Kiểm tra body, query và params bằng Zod |
| Controller | Chuyển request HTTP thành lời gọi service |
| Service | Chứa quy tắc nghiệp vụ và transaction |
| Prisma | Truy cập PostgreSQL theo schema thống nhất |
| Shared service | Email, MinIO, PayOS, PDF và audit dùng chung |

### 2.3. Cấu trúc backend theo module

Mỗi module backend thường có cấu trúc:

```txt
server/src/modules/<module>/
  <module>.route.ts       # Endpoint và middleware
  <module>.controller.ts  # Nhận request, trả response
  <module>.service.ts     # Quy tắc nghiệp vụ
  <module>.schema.ts      # Zod request/response schema
  <module>.docs.ts        # Đăng ký OpenAPI nếu đã có
```

Các module đang được mount dưới `/api/v1`:

- Nền tảng: `auth`, `users`, `staff`, `audit-logs`.
- Danh mục: `specialties`, `service-categories`, `services`,
  `manufacturers`, `medicines`.
- Phòng khám: `patients`, `schedules`, `appointments`, `me`, `public`.
- Lâm sàng: `treatments`.
- Kinh doanh: `inventories`, `invoices`.
- Nhân sự: `attendance`.

### 2.4. Cấu trúc frontend theo feature

Frontend tổ chức theo nghiệp vụ thay vì theo loại component toàn cục:

```txt
client/src/features/<feature>/
  api/          # Hàm gọi backend
  hooks/        # React Query query/mutation
  pages/        # Màn hình
  components/   # Form, dialog, bảng
  schemas/      # Validate form
  types.ts      # Kiểu dữ liệu
```

`AppRouter.tsx` chia route thành:

- Public: `/`, `/login`, `/register`.
- Protected: toàn bộ nhánh `/admin`.
- Admin-only: thuốc, nhà sản xuất, dịch vụ, nhân viên, báo cáo, audit và
  cài đặt.

### 2.5. Kiến trúc xác thực

Backend phát cả access token và refresh token, đồng thời đặt hai token vào cookie
`httpOnly`. Access token cũng được trả trong response, nhưng frontend hiện dựa vào
cookie khi gọi API và chỉ lưu thông tin user trong Zustand.

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as Auth API
    participant DB as RefreshToken table

    User->>FE: Nhập email/mật khẩu
    FE->>API: POST /auth/login
    API->>DB: Tạo session, lưu hash refresh token
    API-->>FE: Set accessToken + refreshToken cookies
    FE->>API: GET /auth/me
    API-->>FE: User + profile
    FE->>FE: Lưu user trong Zustand

    Note over FE,API: Khi request nghiệp vụ trả 401
    FE->>API: POST /auth/refresh-token
    API->>DB: Revoke token cũ, tạo session/token mới
    API-->>FE: Set cookies mới
    FE->>API: Gửi lại request cũ
```

Nếu refresh thất bại, frontend xóa auth state và chuyển về `/login`.

### 2.6. Mô hình dữ liệu rút gọn

Schema thật có nhiều model hơn, nhưng các quan hệ dưới đây đủ để hiểu lõi hệ
thống:

```mermaid
erDiagram
    USER ||--o| STAFF : "có hồ sơ nhân viên"
    USER ||--o{ REFRESH_TOKEN : "có phiên đăng nhập"
    STAFF ||--o{ STAFF_SCHEDULE : "được xếp ca"
    STAFF_SCHEDULE ||--o| ATTENDANCE : "có chấm công"

    PATIENT ||--o{ APPOINTMENT : "đặt lịch"
    STAFF ||--o{ APPOINTMENT : "nha sĩ phụ trách"
    STAFF_SCHEDULE ||--o{ APPOINTMENT : "chứa slot"

    PATIENT ||--o{ TREATMENT_RECORD : "có hồ sơ"
    APPOINTMENT ||--o| TREATMENT_RECORD : "có thể sinh"
    TREATMENT_RECORD ||--o{ TREATMENT_ITEM : "gồm dịch vụ"
    TREATMENT_RECORD ||--o{ PRESCRIPTION : "gồm thuốc"
    TREATMENT_RECORD ||--o{ MEDICAL_ATTACHMENT : "gồm tệp"

    MEDICINE ||--o{ MEDICINE_BATCH : "có lô"
    MEDICINE_BATCH ||--o{ STOCK_TRANSACTION : "phát sinh biến động"

    TREATMENT_RECORD ||--o| INVOICE : "lập hóa đơn"
    INVOICE ||--|{ INVOICE_ITEM : "gồm dòng tiền"
    INVOICE ||--o{ PAYMENT : "nhận thanh toán"
    INVOICE ||--o{ PAYMENT_LINK : "có link PayOS"
```

Ba ý thiết kế quan trọng:

- Hồ sơ y tế dùng soft delete hoặc trạng thái để tránh mất lịch sử.
- Dòng điều trị/hóa đơn lưu snapshot tên và giá để dữ liệu cũ không đổi khi
  danh mục thay đổi.
- Kho quản lý theo lô để xuất thuốc theo hạn dùng, không chỉ giữ một số tổng.

## 3. Công Nghệ

### 3.1. Frontend

| Công nghệ | Vai trò |
| --- | --- |
| React 19 + TypeScript | Xây dựng UI có type |
| Vite 8 | Dev server và build frontend |
| React Router 7 | Public route, protected route và role route |
| TanStack Query 5 | Cache, query và mutation dữ liệu server |
| Axios | HTTP client, cookie và refresh interceptor |
| Zustand | Lưu thông tin user đăng nhập |
| React Hook Form + Zod | Quản lý và validate form |
| Tailwind CSS 4 + Radix UI | Styling và UI primitives |
| FullCalendar + Luxon | Giao diện lịch và xử lý ngày giờ |
| html5-qrcode + qrcode | Quét và hiển thị QR chấm công |
| Recharts | Nền tảng biểu đồ; dashboard thật chưa được nối dữ liệu |

### 3.2. Backend

| Công nghệ | Vai trò |
| --- | --- |
| Node.js + Express 5 + TypeScript | REST API |
| Prisma 7 + PostgreSQL | ORM, migration và cơ sở dữ liệu |
| Zod 4 | Validate request/response |
| JWT + bcrypt | Xác thực và băm mật khẩu |
| Pino + pino-http | Log ứng dụng và request ID |
| Helmet + CORS + rate limit | Bảo vệ HTTP cơ bản |
| zod-to-openapi + Swagger UI | Sinh tài liệu API |
| node-cron | Token cleanup, reminder và no-show job |
| Nodemailer | Xác thực email, cảnh báo đăng nhập, thông báo lịch |
| PDFKit | Tạo hóa đơn PDF |

### 3.3. Tích hợp ngoài

| Tích hợp | Mục đích | Điều kiện để chạy thật |
| --- | --- | --- |
| Google OAuth | Đăng nhập Google | `GOOGLE_CLIENT_ID`, `GOOGLE_SECRET` |
| SMTP | Email xác thực/nhắc lịch/cảnh báo | SMTP credentials hợp lệ |
| MinIO | Lưu tệp y tế và PDF | MinIO server, bucket và access key |
| PayOS | Link/QR thanh toán và đối soát | `PAYOS_*`, return/cancel URL |

`docker-compose.yml` hiện chỉ khởi động MinIO. PostgreSQL không nằm trong compose,
vì vậy database phải được cung cấp riêng qua `DATABASE_URL`.

## 4. Các Luồng Nghiệp Vụ Chính

### 4.1. Luồng xuyên suốt từ đặt lịch đến thanh toán

```mermaid
flowchart TD
    A[Khách hoặc bệnh nhân chọn nha sĩ/ngày] --> B[Xem slot trống]
    B --> C[Tạo appointment PENDING]
    C --> D[Lễ tân CONFIRMED]
    D --> E[Bệnh nhân CHECKED_IN]
    E --> F[Nha sĩ tạo TreatmentRecord DRAFT]
    F --> G[Thêm dịch vụ, đơn thuốc, tệp]
    G --> H{Finalize}
    H -->|Không đủ thuốc| H1[Từ chối và rollback]
    H -->|Đủ thuốc| I[Trừ kho FEFO]
    I --> J[Khóa hồ sơ FINALIZED]
    J --> K[Lập invoice UNPAID]
    K --> L{Thanh toán}
    L -->|Một phần| M[PARTIALLY_PAID]
    L -->|Đủ| N[PAID]
    M --> L
    N --> O[Xuất/lưu PDF]
    C -. thao tác quan trọng .-> P[AuditLog]
    H -. thao tác quan trọng .-> P
    K -. thao tác quan trọng .-> P
    L -. thao tác quan trọng .-> P
```

### 4.2. Luồng lịch làm và lịch hẹn

1. Admin tạo tài khoản/hồ sơ staff và gán role.
2. Admin hoặc lễ tân tạo ca làm cho staff; có tạo đơn, tạo hàng loạt và copy
   tuần.
3. Hệ thống tính slot trống dựa trên ca làm, thời lượng dịch vụ và lịch active
   đã tồn tại.
4. Lễ tân, patient portal hoặc khách public tạo appointment.
5. Appointment đi qua các trạng thái:

```txt
PENDING -> CONFIRMED -> CHECKED_IN -> COMPLETED
    |          |              |
    +----------+--------------+-> CANCELLED
    +----------+--------------+-> NO_SHOW
```

Ràng buộc chống trùng lịch có ở service và migration database để giảm nguy cơ hai
người đặt cùng một slot.

### 4.3. Luồng điều trị và kho

Treatment record mới ở `DRAFT`, nên nha sĩ còn có thể cập nhật chẩn đoán, kế
hoạch, dịch vụ, đơn thuốc và tệp.

Khi finalize:

1. Backend kiểm tra hồ sơ còn `DRAFT`.
2. Đọc toàn bộ prescription.
3. Với từng thuốc, khóa các lô liên quan bằng transaction.
4. Chọn lô còn hạn theo ngày hết hạn tăng dần (**FEFO**).
5. Trừ số lượng và ghi `StockTransaction EXPORT`.
6. Chỉ khi tất cả thuốc đủ tồn, đổi hồ sơ sang `FINALIZED`.
7. Ghi audit `TREATMENT_FINALIZED`.

Nếu bất kỳ thuốc nào không đủ, transaction rollback: hồ sơ không bị chốt và kho
không bị trừ dở dang.

### 4.4. Luồng hóa đơn và thanh toán

Có hai loại nguồn hóa đơn:

- Từ treatment: chỉ cho hồ sơ `FINALIZED`, lấy snapshot dịch vụ và thuốc.
- Bán lẻ: chọn bệnh nhân và thuốc; kho bị trừ ngay trong transaction tạo hóa đơn.

Trạng thái hóa đơn được tính từ tổng payment:

```txt
UNPAID -> PARTIALLY_PAID -> PAID
UNPAID/PARTIALLY_PAID chưa có khoản thu -> CANCELLED
```

Thanh toán có thể là tiền mặt, chuyển khoản, thẻ hoặc PayOS. PayOS tạo
`PaymentLink`, có thể reuse link còn hạn, nhận trạng thái thanh toán và hỗ trợ đối
soát thủ công. PDF được render bằng PDFKit và có thể lưu qua storage service.

### 4.5. Luồng chấm công

```mermaid
flowchart TD
    A[Admin tạo QR có hạn] --> B[Nhân viên quét QR]
    B --> C[Xác thực token và tìm ca phù hợp]
    C --> D{Đã có attendance?}
    D -->|Chưa| E[Tạo check-in]
    E --> F[Tính PRESENT hoặc LATE]
    D -->|Có, chưa checkout| G{Đã vào cửa sổ checkout?}
    G -->|Chưa| H[Từ chối]
    G -->|Rồi| I[Ghi check-out]
    D -->|Đã checkout| J[Thông báo ca đã đủ]
    E --> K[Audit log]
    I --> K
```

Ngưỡng đi trễ, cửa sổ check-out và chống quét trùng được đọc từ biến môi trường,
không nên mô tả như số cố định nếu cấu hình có thể thay đổi.

## 5. Cách Dự Án Được Tiến Hành

### 5.1. Lộ trình phát triển

Tài liệu chia dự án thành bốn phase và bảy sprint:

```mermaid
flowchart LR
    P1["Phase 1: Foundation<br/>Sprint 1-2<br/>Auth, user, staff, catalog"]
    P2["Phase 2: Clinic Operations<br/>Sprint 3-4<br/>Patient, schedule, appointment, treatment"]
    P3["Phase 3: Business Operations<br/>Sprint 5-6<br/>Inventory, invoice, payment"]
    P4["Phase 4: Hardening<br/>Sprint 7<br/>Attendance, audit, docs, testing, deploy"]
    P1 --> P2 --> P3 --> P4
```

| Sprint | Phạm vi | Đầu ra chính |
| --- | --- | --- |
| 1 | Auth và access | Login, Google, email verification, refresh/session |
| 2 | User, staff và catalog | Nhân sự, chuyên khoa, dịch vụ, thuốc |
| 3 | Clinic booking | Bệnh nhân, lịch làm, lịch hẹn, public/portal booking |
| 4 | Treatment | Hồ sơ, dịch vụ điều trị, kê thuốc, tệp, finalize |
| 5 | Inventory | Lô thuốc, nhập/xuất/điều chỉnh, FEFO, cảnh báo |
| 6 | Invoice/payment | Hóa đơn, payment, PayOS, PDF |
| 7 | Attendance/hardening | QR chấm công, audit, OpenAPI và rà soát hệ thống |

### 5.2. Quy trình thêm một chức năng

Một chức năng mới nên đi theo thứ tự:

1. Xác định actor, input, output và business rule.
2. Cập nhật Prisma schema/migration nếu thay đổi dữ liệu.
3. Tạo Zod schema.
4. Viết service và transaction.
5. Tạo controller, route, auth/role guard.
6. Đăng ký OpenAPI.
7. Tạo frontend API, React Query hook và UI.
8. Cập nhật tài liệu luồng, tiến độ và test.

Thứ tự này giúp backend rule trở thành nguồn sự thật; frontend không tự quyết
định những rule nhạy cảm như quyền, tiền, tồn kho hoặc trạng thái.

### 5.3. Cách dựng môi trường nếu cần

Người review không cần chạy dự án để đọc tài liệu này. Nếu cần dựng môi trường,
quy trình cấp cao là:

```txt
Chuẩn bị PostgreSQL và DATABASE_URL
  -> cấu hình server/.env
  -> chạy MinIO bằng docker compose
  -> pnpm install trong server và client
  -> Prisma generate + migrate/deploy
  -> seed admin
  -> chạy server
  -> chạy client
```

Các biến môi trường bắt buộc/tuỳ tích hợp được liệt kê trong:

- `server/.env.example`
- `client/.env.example`

Không dùng `.env` thật làm tài liệu và không commit secret.

## 6. Tiến Độ Hiện Tại

### 6.1. Cách hiểu bảng tiến độ

- **Đã có trong source**: backend/frontend hoặc schema đã hiện diện.
- **Một phần**: mới có một phía, còn placeholder hoặc thiếu tài liệu/kiểm thử.
- **Chưa có bằng chứng hoàn thiện**: không nên tuyên bố đã xong chỉ dựa vào kế
  hoạch.

### 6.2. Tiến độ theo nhóm chức năng

| Nhóm | Trạng thái theo source | Ghi chú |
| --- | --- | --- |
| Auth/session | Đã có trong source | Local login, Google, verify email, reset/change password, refresh rotation, session revoke, client auto-refresh |
| User/staff | Một phần | Backend user/staff và UI staff đã có; chưa có màn hình quản trị user riêng |
| Catalog | Gần đầy đủ | Có UI cho category, service, manufacturer, medicine; specialty chủ yếu được dùng qua backend/form staff, chưa có trang riêng |
| Public website/booking | Đã có trong source | Landing page và form đặt lịch public đã gọi API |
| Patient portal | Một phần | Backend `/api/v1/me` đã có; frontend chưa có khu vực portal riêng |
| Patient | Đã có trong source | List, tạo, detail, sửa, soft delete; backend có kiểm tra trùng/restore |
| Schedule | Đã có trong source | Calendar, tạo/sửa/xóa, bulk và copy lịch |
| Appointment | Đã có trong source | List, slot, tạo, xác nhận, check-in, complete, no-show, cancel, reschedule |
| Treatment | Đã có trong source | DRAFT/finalize/void, item, prescription, attachment và FEFO khi finalize |
| Inventory | Đã có trong source | Lô, nhập/xuất/điều chỉnh, giao dịch, low-stock và near-expiry |
| Invoice/payment | Đã có trong source | Treatment/retail invoice, payment, PayOS, reconcile, cancel và PDF |
| Attendance | Đã có trong source | Admin QR, scan check-in/out, today/history/admin list |
| Audit | Đã có trong source | Backend ghi log và frontend có trang lọc/xem |
| Dashboard | Một phần | Mới là khung; số liệu đang hiển thị dấu `—`, chưa có API thống kê |
| Reports/settings | Chưa triển khai | Hai route frontend đang dùng `PlaceholderPage` |
| Payroll/salary | Mới ở schema | Có model dữ liệu nhưng chưa có module route/service/UI tương ứng |
| OpenAPI | Một phần | Nhiều module đã đăng ký; invoice chưa có docs được import |
| Automated tests | Chưa có | Không tìm thấy file `*.test.*`/`*.spec.*`; script test backend vẫn là placeholder |
| Deployment | Một phần | Có env example và compose MinIO; chưa có compose toàn hệ thống hoặc CI/CD trong phạm vi đã đọc |

### 6.3. Kiểm tra tĩnh tại thời điểm viết

- Backend `pnpm run typecheck`: pass.
- Frontend `pnpm run lint`: pass, còn cảnh báo `react(only-export-components)`
  ở một số UI component.
- Không khởi động ứng dụng và không gọi PostgreSQL, MinIO, SMTP, Google hoặc
  PayOS trong quá trình đối chiếu tài liệu.

Vì vậy, bảng trên xác nhận **độ phủ mã nguồn**, không phải chứng nhận runtime hay
production readiness.

### 6.4. Việc nên ưu tiên tiếp theo

1. Bổ sung test cho auth refresh/logout, appointment overlap, treatment finalize
   + rollback, FEFO, invoice/payment và attendance time rules.
2. Hoàn thiện invoice OpenAPI để API docs khớp toàn bộ route.
3. Nối dashboard với API thống kê; quyết định rõ phạm vi reports/settings.
4. Hoàn thiện patient portal frontend hoặc ghi rõ đây là backend-only scope.
5. Bổ sung PostgreSQL/luồng deploy vào tài liệu vận hành nếu muốn người khác tự
   dựng toàn hệ thống.
6. Thay số liệu, địa chỉ, testimonial và nội dung marketing mẫu trên landing page
   trước khi dùng ngoài demo.

## 7. Những Điều Người Review Cần Phân Biệt

### Đã có mã nguồn khác với đã kiểm thử

Route, service và UI tồn tại cho thấy chức năng đã được triển khai ở mức code.
Không có test tự động và chưa chạy tích hợp ngoài nghĩa là không nên ghi “hoàn
thiện 100%”.

### Tài liệu sprint là kế hoạch, không phải biên bản nghiệm thu

Các file `sprint-*-plan.md` và `sprint-0x-*.md` mô tả phạm vi, input, output và
rule. Trạng thái thực tế phải đối chiếu thêm route backend, frontend feature,
migration và test.

### Landing page có dữ liệu minh họa

Các thống kê, testimonial, địa chỉ/hotline và một số nội dung marketing hiện là
giá trị viết trực tiếp trong frontend. Chúng không phải báo cáo lấy từ database.
Phần nhắc lịch thực tế trong backend đang dùng email; nội dung “SMS/Zalo” trên
landing page chưa phải bằng chứng của một tích hợp SMS/Zalo.

### Đây là hệ thống một phòng khám

Role scope không thay thế multi-tenancy. Nếu phát triển SaaS cho nhiều phòng khám,
schema và mọi query cần bổ sung tenant scope.

## 8. Đường Dẫn Đọc Tiếp

Nếu chỉ có 15-20 phút:

1. Đọc tài liệu này.
2. Đọc [Architecture Overview](architecture/overview.md).
3. Đọc [Workflow Summary](features/workflow-summary.md).
4. Đọc [Database Schema Summary](database/schema-summary.md).
5. Đọc [Security And Permissions](architecture/security-and-permissions.md).

Nếu cần review kỹ:

| Câu hỏi | Tài liệu nên đọc |
| --- | --- |
| Hệ thống chia module thế nào? | [Repository Structure](architecture/repository-structure.md) |
| Ai được làm gì? | [Security And Permissions](architecture/security-and-permissions.md) |
| Rule nghiệp vụ quan trọng là gì? | [Business Rules](architecture/business-rules.md) |
| Bảng nào liên kết với bảng nào? | [Database Relationships](database/relationships.md) |
| API chia thành nhóm nào? | [Endpoint Groups](api/endpoint-groups.md) |
| Vì sao chọn Prisma/Zod/MinIO/PayOS? | Thư mục [decisions](decisions/) |
| Từng sprint dự kiến làm gì? | Thư mục [sprints](sprints/) |
| Từng phase hướng tới điều gì? | Thư mục [phases](phases/) |

