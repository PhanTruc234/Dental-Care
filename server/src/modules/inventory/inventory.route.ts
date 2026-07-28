import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./inventory.controller.js";
import {
    AdjustStockBody, ExportStockBody, ImportBatchBody, MedicineIdParams,
    NearExpiryQuery, StockTransactionsQuery,
} from "./inventory.schema.js";

const router = Router();
router.use(verifyUser);

const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);
const stockManager = requireRole(Role.ADMIN, Role.ASSISTANT);
router.get("/low-stock", anyStaff, ctrl.listLowStock);
router.get("/near-expiry", anyStaff, validate({ query: NearExpiryQuery }), ctrl.listNearExpiry);
router.get("/transactions", anyStaff, validate({ query: StockTransactionsQuery }), ctrl.listStockTransactions);
router.get("/medicines/:medicineId", anyStaff, validate({ params: MedicineIdParams }), ctrl.getMedicineStock);
router.post("/import", stockManager, validate({ body: ImportBatchBody }), ctrl.importBatch);
router.post("/export", stockManager, validate({ body: ExportStockBody }), ctrl.exportStock);
router.post("/adjust", stockManager, validate({ body: AdjustStockBody }), ctrl.adjustStock);

export default router;