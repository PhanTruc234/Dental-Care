import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import {
    AdjustStockBody, BatchResponse, ExportResultResponse, ExportStockBody,
    ImportBatchBody, LowStockResponse, MedicineIdParams, MedicineStockResponse,
    NearExpiryQuery, NearExpiryResponse, StockTransactionsQuery, StockTransactionsResponse,
} from "./inventory.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Không đủ quyền") };

registry.registerPath({
    method: "post", path: "/api/v1/inventories/import", tags: ["Inventory"],
    summary: "Nhập lô thuốc (ADMIN, ASSISTANT)",
    description: "Tạo lô mới + giao dịch IMPORT. Số lô trùng (cùng thuốc) → 409. Hạn dùng phải ở tương lai.",
    ...secured, request: { body: json(ImportBatchBody) },
    responses: { 201: res("Đã nhập", BatchResponse), 400: err("Thuốc không hợp lệ"), 409: err("Lô đã tồn tại"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/inventories/export", tags: ["Inventory"],
    summary: "Xuất kho theo FEFO (ADMIN, ASSISTANT)",
    description: "Trừ từ lô gần hết hạn trước, khoá dòng chống bán âm. Không đủ tồn → 400.",
    ...secured, request: { body: json(ExportStockBody) },
    responses: { 200: res("Đã xuất", ExportResultResponse), 400: err("Không đủ tồn / thuốc không hợp lệ"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/inventories/adjust", tags: ["Inventory"],
    summary: "Điều chỉnh / kiểm kê / hủy lô (ADMIN, ASSISTANT)",
    description: "Đặt lại số lượng lô về số đếm được. `newQuantity=0` để hủy lô hết hạn. Bắt buộc lý do.",
    ...secured, request: { body: json(AdjustStockBody) },
    responses: { 200: res("Đã điều chỉnh", BatchResponse), 404: err("Không tìm thấy lô"), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/inventories/low-stock", tags: ["Inventory"],
    summary: "Cảnh báo sắp hết hàng",
    description: "Thuốc có tổng tồn (lô chưa hết hạn) < minStock. Sắp theo thiếu nhiều nhất.",
    ...secured, responses: { 200: res("OK", LowStockResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/inventories/near-expiry", tags: ["Inventory"],
    summary: "Cảnh báo cận hạn",
    description: "Lô còn hàng, hết hạn trong `days` ngày tới (gồm cả đã hết hạn). Mặc định 30 ngày.",
    ...secured, request: { query: NearExpiryQuery },
    responses: { 200: res("OK", NearExpiryResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/inventories/medicines/{medicineId}", tags: ["Inventory"],
    summary: "Tồn kho chi tiết một thuốc",
    description: "Tổng tồn (lô còn hạn) + danh sách tất cả lô (kể cả hết hạn).",
    ...secured, request: { params: MedicineIdParams },
    responses: { 200: res("OK", MedicineStockResponse), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "get", path: "/api/v1/inventories/transactions", tags: ["Inventory"],
    summary: "Lịch sử nhập/xuất/điều chỉnh",
    description: "Lọc `medicineId`, `batchId`, `type`, `from`/`to`. Phân trang, mới nhất trước.",
    ...secured, request: { query: StockTransactionsQuery },
    responses: { 200: res("OK", StockTransactionsResponse), ...guarded },
});