import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { created, ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import type {
    AppointmentIdParams, AvailableSlotsQuery, CancelBody, CreateAppointmentBody,
    ListAppointmentsQuery, RescheduleBody,
} from "./appointment.schema.js";
import * as svc from "./appointment.service.js";

export const listAppointments = handleAsync(
    async (req: Request<unknown, unknown, unknown, ListAppointmentsQuery>, res: Response) => {
        ok(res, await svc.listAppointments(req.user!.id, req.user!.role, req.query));
    },
);

export const availableSlots = handleAsync(
    async (req: Request<unknown, unknown, unknown, AvailableSlotsQuery>, res: Response) => {
        ok(res, await svc.getAvailableSlots(req.user!.id, req.user!.role, req.query));
    },
);
export const getAppointment = handleAsync(
    async (req: Request<AppointmentIdParams>, res: Response) => {
        ok(res, await svc.getAppointment(req.user!.id, req.user!.role, req.params));
    },
);
export const createAppointment = handleAsync(
    async (req: Request<unknown, unknown, CreateAppointmentBody>, res: Response) => {
        const { message, appointment } = await svc.createAppointment(req.user!.id, req.body, requestContext(req));
        created(res, appointment, message);
    },
);
export const confirmAppointment = handleAsync(
    async (req: Request<AppointmentIdParams>, res: Response) => {
        const { message, appointment } = await svc.confirmAppointment(req.user!.id, req.params, requestContext(req));
        ok(res, appointment, message);
    },
);
export const checkInAppointment = handleAsync(
    async (req: Request<AppointmentIdParams>, res: Response) => {
        const { message, appointment } = await svc.checkInAppointment(req.user!.id, req.params, requestContext(req));
        ok(res, appointment, message);
    },
);
export const completeAppointment = handleAsync(
    async (req: Request<AppointmentIdParams>, res: Response) => {
        const { message, appointment } = await svc.completeAppointment(req.user!.id, req.params, requestContext(req));
        ok(res, appointment, message);
    },
);
export const noShowAppointment = handleAsync(
    async (req: Request<AppointmentIdParams>, res: Response) => {
        const { message, appointment } = await svc.noShowAppointment(req.user!.id, req.params, requestContext(req));
        ok(res, appointment, message);
    },
);
export const cancelAppointment = handleAsync(
    async (req: Request<AppointmentIdParams, unknown, CancelBody>, res: Response) => {
        const { message, appointment } = await svc.cancelAppointment(req.user!.id, req.params, req.body, requestContext(req));
        ok(res, appointment, message);
    },
);
export const rescheduleAppointment = handleAsync(
    async (req: Request<AppointmentIdParams, unknown, RescheduleBody>, res: Response) => {
        const { message, appointment } = await svc.rescheduleAppointment(req.user!.id, req.params, req.body, requestContext(req));
        ok(res, appointment, message);
    },
);
