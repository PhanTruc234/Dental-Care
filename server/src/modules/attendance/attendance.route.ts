import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as controller from "./attendance.controller.js";
import {
    CheckAttendanceBody,
    ListAttendanceQuery,
    MyAttendanceQuery,
} from "./attendance.schema.js";

const router = Router();
router.use(verifyUser);

const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);

router.post(
    "/qr-token",
    requireRole(Role.ADMIN),
    controller.createQrToken,
);
router.post(
    "/check",
    anyStaff,
    validate({ body: CheckAttendanceBody }),
    controller.checkAttendance,
);
router.get("/me/today", anyStaff, controller.getMyToday);
router.get(
    "/me",
    anyStaff,
    validate({ query: MyAttendanceQuery }),
    controller.listMine,
);
router.get(
    "/",
    requireRole(Role.ADMIN),
    validate({ query: ListAttendanceQuery }),
    controller.listAttendance,
);

export default router;
