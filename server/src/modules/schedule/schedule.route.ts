import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./schedule.controller.js";
import {
    BulkCreateScheduleBody, CopySchedulesBody, CreateScheduleBody, ListSchedulesQuery,
    ScheduleIdParams, UpdateScheduleBody,
} from "./schedule.schema.js";

const router = Router();
router.use(verifyUser);

const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);
const manager = requireRole(Role.ADMIN, Role.RECEPTIONIST);

router.get("/", anyStaff, validate({ query: ListSchedulesQuery }), ctrl.listSchedules);
router.post("/bulk", manager, validate({ body: BulkCreateScheduleBody }), ctrl.bulkCreateSchedules);
router.post("/", manager, validate({ body: CreateScheduleBody }), ctrl.createSchedule);

router.get("/:scheduleId", anyStaff, validate({ params: ScheduleIdParams }), ctrl.getSchedule);
router.patch("/:scheduleId", manager,
    validate({ params: ScheduleIdParams, body: UpdateScheduleBody }), ctrl.updateSchedule);
router.delete("/:scheduleId", manager,
    validate({ params: ScheduleIdParams }), ctrl.deleteSchedule);
router.post("/copy", manager, validate({ body: CopySchedulesBody }), ctrl.copySchedules);
export default router;