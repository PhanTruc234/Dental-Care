import { Router } from "express";
import { Role } from "@/generated/prisma/enums.js";
import { verifyUser } from "@/shared/middlewares/auth.middleware.js";
import { requireRole } from "@/shared/middlewares/permission.middleware.js";
import * as ctrl from "./dashboard.controller.js";

const router = Router();
router.use(verifyUser);
router.get("/summary", requireRole(Role.ADMIN), ctrl.getSummary);
export default router;