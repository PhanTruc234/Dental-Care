import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import { AuditLogsResponse, ListAuditLogsQuery } from "./audit.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };

registry.registerPath({
    method: "get", path: "/api/v1/audit-logs", tags: ["AuditLogs"],
    summary: "Nhật ký truy vết (ADMIN)",
    description:
        "Xem toàn bộ hành động đã ghi trong hệ thống. Lọc theo `userId` (ai làm), " +
        "`entity`+`entityId` (lịch sử một bản ghi), `action` (loại hành động), " +
        "`from`/`to` (khoảng ngày). Sắp xếp mới nhất trước. Chỉ ghi thêm — không sửa/xoá.",
    ...secured,
    request: { query: ListAuditLogsQuery },
    responses: {
        200: res("OK", AuditLogsResponse),
        400: err("Tham số không hợp lệ"),
        401: err("Chưa đăng nhập"),
        403: err("Chỉ ADMIN được xem"),
    },
});
