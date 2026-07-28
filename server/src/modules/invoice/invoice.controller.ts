import type { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { requestContext } from "../../shared/utils/request-context.js";
import { created, ok } from "../../shared/utils/response.js";
import type {
    CancelInvoiceBody, CreateFromTreatmentBody, CreatePaymentLinkBody,
    CreateRetailBody, InvoiceIdParams, ListInvoicesQuery, RecordPaymentBody,
} from "./invoice.schema.js";
import * as svc from "./invoice.service.js";

export const createFromTreatment = handleAsync(async (req: Request<unknown, unknown, CreateFromTreatmentBody>, res: Response) => {
    const { message, invoice } = await svc.createFromTreatment(req.user!.id, req.body, requestContext(req));
    created(res, invoice, message);
});
export const createRetail = handleAsync(async (req: Request<unknown, unknown, CreateRetailBody>, res: Response) => {
    const { message, invoice } = await svc.createRetail(req.user!.id, req.body, requestContext(req));
    created(res, invoice, message);
});
export const recordPayment = handleAsync(async (req: Request<InvoiceIdParams, unknown, RecordPaymentBody>, res: Response) => {
    const { message, invoice } = await svc.recordPayment(req.user!.id, req.params, req.body, requestContext(req));
    ok(res, invoice, message);
});
export const createPaymentLink = handleAsync(async (req: Request<InvoiceIdParams, unknown, CreatePaymentLinkBody>, res: Response) => {
    const { message, link } = await svc.createPaymentLink(req.user!.id, req.params, req.body, requestContext(req));
    created(res, link, message);
});
export const cancelInvoice = handleAsync(async (req: Request<InvoiceIdParams, unknown, CancelInvoiceBody>, res: Response) => {
    const { message, invoice } = await svc.cancelInvoice(req.user!.id, req.params, req.body, requestContext(req));
    ok(res, invoice, message);
});
export const getInvoice = handleAsync(async (req: Request<InvoiceIdParams>, res: Response) => {
    ok(res, await svc.getInvoice(req.params));
});
export const listInvoices = handleAsync(async (req: Request<unknown, unknown, unknown, ListInvoicesQuery>, res: Response) => {
    ok(res, await svc.listInvoices(req.query));
});
export const getInvoicePdf = handleAsync(async (req: Request<InvoiceIdParams>, res: Response) => {
    const { buffer, invoiceNo } = await svc.getInvoicePdf(req.params);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${invoiceNo}.pdf"`);
    res.send(buffer);
});
export const reconcilePayos = handleAsync(async (req: Request<InvoiceIdParams>, res: Response) => {
    const { message, invoice } = await svc.reconcilePayosPayment(req.params);
    ok(res, invoice, message);
});