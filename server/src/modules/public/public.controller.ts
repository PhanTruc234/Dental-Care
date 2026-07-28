import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { created, ok } from "../../shared/utils/response.js";
import { requestContext } from "../../shared/utils/request-context.js";
import type { GuestBookingBody } from "./public.schema.js";
import type { DentistIdParams, SlotsQuery } from "../portal/portal.schema.js";
import * as svc from "./public.service.js";
import * as invoiceSvc from "../invoice/invoice.service.js";
export const dentists = handleAsync(async (_req: Request, res: Response) => {
    ok(res, await svc.publicDentists());
});

export const slots = handleAsync(
    async (req: Request<DentistIdParams, unknown, unknown, SlotsQuery>, res: Response) => {
        ok(res, await svc.publicSlots(req.params, req.query));
    },
);

export const book = handleAsync(
    async (req: Request<unknown, unknown, GuestBookingBody>, res: Response) => {
        const { message, appointment } = await svc.createGuestBooking(req.body, requestContext(req));
        created(res, appointment, message);
    },
);

export const payosWebhook = handleAsync(async (req: Request, res: Response) => {
    const result = await invoiceSvc.confirmPayosPayment(req.body);
    res.status(200).json({ success: true, ...result });
});
