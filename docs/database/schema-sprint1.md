# Schema Sprint 1 - Auth And Access

Sprint này cần các bảng phục vụ đăng nhập, phiên làm việc và profile cơ bản.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `users` | Lưu tài khoản đăng nhập | email, passwordHash, authProvider, role, isActive, emailVerified |
| `refresh_tokens` | Lưu phiên đăng nhập | tokenHash, userAgent, ip, expiresAt, revokedAt |
| `staff` | Profile nhân viên nếu user là nhân sự | userId, employeeCode, fullName, status |
| `patients` | Profile bệnh nhân nếu user là patient | userId, patientCode, fullName, phone |

## Quan Hệ

```txt
User 1--n RefreshToken
User 1--0..1 Staff
User 1--0..1 Patient
```

## Kết Quả Sprint

- User đăng ký/login được.
- Refresh token lưu theo session.
- `/auth/me` có thể trả profile staff hoặc patient.
- Admin seed có user + staff profile.
