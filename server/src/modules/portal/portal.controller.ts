import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { created, ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import type {
    BookAppointmentBody, CancelMyBody, DentistIdParams,
    MyAppointmentIdParams, MyAppointmentsQuery, SlotsQuery,
} from "./portal.schema.js";
import * as svc from "./portal.service.js";

export const listDentists = handleAsync(async (_req: Request, res: Response) => {
    ok(res, await svc.listBookableDentists());
});

export const dentistSlots = handleAsync(
    async (req: Request<DentistIdParams, unknown, unknown, SlotsQuery>, res: Response) => {
        ok(res, await svc.getDentistSlots(req.params, req.query));
    },
);

export const myAppointments = handleAsync(
    async (req: Request<unknown, unknown, unknown, MyAppointmentsQuery>, res: Response) => {
        ok(res, await svc.listMyAppointments(req.user!.id, req.query));
    },
);

export const myAppointment = handleAsync(
    async (req: Request<MyAppointmentIdParams>, res: Response) => {
        ok(res, await svc.getMyAppointment(req.user!.id, req.params));
    },
);

export const book = handleAsync(
    async (req: Request<unknown, unknown, BookAppointmentBody>, res: Response) => {
        const { message, appointment } = await svc.bookAppointment(req.user!.id, req.body, requestContext(req));
        created(res, appointment, message);
    },
);

export const cancelMine = handleAsync(
    async (req: Request<MyAppointmentIdParams, unknown, CancelMyBody>, res: Response) => {
        const { message, appointment } = await svc.cancelMyAppointment(req.user!.id, req.params, req.body, requestContext(req));
        ok(res, appointment, message);
    },
);
