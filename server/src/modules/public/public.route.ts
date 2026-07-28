import { Router } from "express";
import { validate } from "../../shared/middlewares/validate.js";
import { guestBookingLimiter } from "../../shared/configs/rate-limit.js";
import * as ctrl from "./public.controller.js";
import { GuestBookingBody } from "./public.schema.js";
import { DentistIdParams, SlotsQuery } from "../portal/portal.schema.js";

const router = Router();
router.get("/dentists", ctrl.dentists);
router.get("/dentists/:dentistId/slots",
    validate({ params: DentistIdParams, query: SlotsQuery }), ctrl.slots);
router.post("/appointments", guestBookingLimiter, validate({ body: GuestBookingBody }), ctrl.book);
router.post("/payos/webhook", ctrl.payosWebhook);
export default router;
