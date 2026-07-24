import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import { createLimiter } from "../../shared/configs/rate-limit.js";
import * as ctrl from "./portal.controller.js";
import {
    BookAppointmentBody, CancelMyBody, DentistIdParams,
    MyAppointmentIdParams, MyAppointmentsQuery, SlotsQuery,
} from "./portal.schema.js";

const router = Router();

// Cổng bệnh nhân: chỉ role PATIENT. Mọi thao tác đều ràng buộc hồ sơ của chính họ
// (resolvePatientId trong service), không đụng được lịch/hồ sơ người khác.
router.use(verifyUser, requireRole(Role.PATIENT));

// Chọn bác sĩ + xem giờ trống
router.get("/dentists", ctrl.listDentists);
router.get("/dentists/:dentistId/slots",
    validate({ params: DentistIdParams, query: SlotsQuery }), ctrl.dentistSlots);

// Lịch của tôi
router.get("/appointments", validate({ query: MyAppointmentsQuery }), ctrl.myAppointments);
router.get("/appointments/:appointmentId", validate({ params: MyAppointmentIdParams }), ctrl.myAppointment);
// Đặt lịch: giới hạn tần suất chống spam ở tầng HTTP (ngoài giới hạn 3 lịch active).
router.post("/appointments", createLimiter, validate({ body: BookAppointmentBody }), ctrl.book);
router.post("/appointments/:appointmentId/cancel",
    validate({ params: MyAppointmentIdParams, body: CancelMyBody }), ctrl.cancelMine);

export default router;
