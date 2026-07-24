import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./appointment.controller.js";
import {
    AppointmentIdParams, AvailableSlotsQuery, CancelBody, CreateAppointmentBody, ListAppointmentsQuery, RescheduleBody,
} from "./appointment.schema.js";

const router = Router();
router.use(verifyUser);

const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);
const frontDesk = requireRole(Role.ADMIN, Role.RECEPTIONIST);

router.get("/", anyStaff, validate({ query: ListAppointmentsQuery }), ctrl.listAppointments);
// /available-slots phải TRƯỚC /:appointmentId, nếu không "available-slots" bị khớp như id.
router.get("/available-slots", anyStaff, validate({ query: AvailableSlotsQuery }), ctrl.availableSlots);
router.get("/:appointmentId", anyStaff, validate({ params: AppointmentIdParams }), ctrl.getAppointment);

router.post("/", frontDesk, validate({ body: CreateAppointmentBody }), ctrl.createAppointment);

const idOnly = validate({ params: AppointmentIdParams });
router.post("/:appointmentId/confirm", frontDesk, idOnly, ctrl.confirmAppointment);
router.post("/:appointmentId/check-in", frontDesk, idOnly, ctrl.checkInAppointment);
router.post("/:appointmentId/complete", frontDesk, idOnly, ctrl.completeAppointment);
router.post("/:appointmentId/no-show", frontDesk, idOnly, ctrl.noShowAppointment);
router.post("/:appointmentId/cancel", frontDesk,
    validate({ params: AppointmentIdParams, body: CancelBody }), ctrl.cancelAppointment);
router.patch("/:appointmentId/reschedule", frontDesk,
    validate({ params: AppointmentIdParams, body: RescheduleBody }), ctrl.rescheduleAppointment);

export default router;