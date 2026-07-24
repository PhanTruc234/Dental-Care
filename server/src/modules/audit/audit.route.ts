import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./audit.controller.js";
import { ListAuditLogsQuery } from "./audit.schema.js";

const router = Router();

// Nhật ký truy vết chỉ ADMIN được xem - đây là lớp giám sát toàn hệ thống.
router.use(verifyUser, requireRole(Role.ADMIN));

router.get("/", validate({ query: ListAuditLogsQuery }), ctrl.listAuditLogs);

export default router;
