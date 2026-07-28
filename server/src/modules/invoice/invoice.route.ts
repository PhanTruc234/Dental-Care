import { Router } from "express";
import { Role } from "../../generated/prisma/enums.js";
import { verifyUser } from "../../shared/middlewares/auth.middleware.js";
import { requireRole } from "../../shared/middlewares/permission.middleware.js";
import { validate } from "../../shared/middlewares/validate.js";
import * as ctrl from "./invoice.controller.js";
import {
    CancelInvoiceBody, CreateFromTreatmentBody, CreatePaymentLinkBody,
    CreateRetailBody, InvoiceIdParams, ListInvoicesQuery, RecordPaymentBody,
} from "./invoice.schema.js";

const router = Router();
router.use(verifyUser);
const anyStaff = requireRole(Role.ADMIN, Role.DENTIST, Role.RECEPTIONIST, Role.ASSISTANT);
const cashier = requireRole(Role.ADMIN, Role.RECEPTIONIST);

router.get("/", anyStaff, validate({ query: ListInvoicesQuery }), ctrl.listInvoices);
router.post("/from-treatment", cashier, validate({ body: CreateFromTreatmentBody }), ctrl.createFromTreatment);
router.post("/retail", cashier, validate({ body: CreateRetailBody }), ctrl.createRetail);
router.get("/:invoiceId", anyStaff, validate({ params: InvoiceIdParams }), ctrl.getInvoice);
router.get("/:invoiceId/pdf", anyStaff, validate({ params: InvoiceIdParams }), ctrl.getInvoicePdf);
router.post("/:invoiceId/payments", cashier, validate({ params: InvoiceIdParams, body: RecordPaymentBody }), ctrl.recordPayment);
router.post("/:invoiceId/payment-link", cashier, validate({ params: InvoiceIdParams, body: CreatePaymentLinkBody }), ctrl.createPaymentLink);
router.post("/:invoiceId/cancel", requireRole(Role.ADMIN), validate({ params: InvoiceIdParams, body: CancelInvoiceBody }), ctrl.cancelInvoice);
router.post("/:invoiceId/reconcile-payment", cashier, validate({ params: InvoiceIdParams }), ctrl.reconcilePayos);
export default router;