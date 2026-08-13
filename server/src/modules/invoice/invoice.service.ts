import { Prisma } from "@/generated/prisma/client.js";
import {
    InvoiceItemType, InvoiceStatus, PaymentLinkStatus, PaymentMethod,
    StockTransactionType, TreatmentStatus,
} from "@/generated/prisma/enums.js";
import { env } from "@/shared/configs/dotenv.js";
import { logger } from "@/shared/configs/logger.js";
import { prisma } from "@/shared/configs/prisma.js";
import { AuditAction, writeAudit } from "@/shared/services/audit.service.js";
import { buildInvoicePdf, type InvoicePdfItem } from "@/shared/services/invoice-pdf.service.js";
import { createPayosLink, payos, verifyPayosWebhook } from "@/shared/services/payos.service.js";
import { downloadFile, uploadFile } from "@/shared/services/storage.service.js";
import { BadRequestError, ConflictError, NotFoundError } from "@/shared/utils/AppError.js";
import { paginate, skipTake } from "@/shared/utils/paginate.js";
import type { RequestContext } from "@/shared/utils/request-context.js";
import { deductStockFEFO } from "../inventory/inventory.service.js";
import type {
    CancelInvoiceBody, CreateFromTreatmentBody, CreatePaymentLinkBody,
    CreateRetailBody, InvoiceIdParams, ListInvoicesQuery, RecordPaymentBody,
} from "./invoice.schema.js";
type SettleOutcome = "PAID" | "FAILED" | "PENDING";
const LINK_TTL_MIN = 15;

const resolveStaffId = async (userId: string) => {
    const s = await prisma.staff.findUnique({ where: { userId }, select: { staffId: true } });
    return s?.staffId ?? null;
};

const allocateInvoiceNo = async (tx: Prisma.TransactionClient) => {
    const y = new Date().getFullYear();
    const rows = await tx.$queryRaw<{ last_no: number }[]>
        `
        INSERT INTO invoice_counters (year, last_no) VALUES (${y}, 1)
        ON CONFLICT (year) DO UPDATE SET last_no = invoice_counters.last_no + 1
        RETURNING last_no
    `;
    return `HD-${y}-${String(rows[0].last_no).padStart(5, "0")}`;
};

const recomputeStatus = async (tx: Prisma.TransactionClient, invoiceId: string) => {
    const rows = await tx.$queryRaw<{ final_amount: string; status: string; pdf_url: string | null }[]>
        `
        SELECT final_amount, status, pdf_url FROM invoices WHERE invoice_id = ${invoiceId}::uuid FOR UPDATE
        `;
    if (!rows.length) {
        throw new NotFoundError("Không tìm thấy hoá đơn");
    }
    const final = Number(rows[0].final_amount);
    const agg = await tx.payment.aggregate({
        where: {
            invoiceId
        },
        _sum: {
            amount: true
        },
        _max: {
            paidAt: true
        }
    });
    const paid = Number(agg._sum.amount ?? 0);
    const status = paid <= 0 ? InvoiceStatus.UNPAID : paid >= final ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;
    await tx.invoice.update({
        where: {
            invoiceId
        },
        data: {
            status,
            paidAt: status === InvoiceStatus.PAID ? (agg._max.paidAt ?? new Date()) : null
        }
    });
    return { status, paid, final, wasPaid: rows[0].status === "PAID" };
};
const settlePaymentLink = async (orderCode: bigint, outcome: SettleOutcome, amountOverride?: number) => {
    const result = await prisma.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ payment_link_id: string; invoice_id: string; status: string; amount: string }[]>
            `
            SELECT payment_link_id, invoice_id, status, amount 
            FROM payment_links 
            WHERE order_code = ${orderCode} 
            FOR UPDATE
        `;
        if (!rows.length) return { ignored: true as const };
        const link = rows[0];
        if (link.status === "PAID") return { alreadyPaid: true as const, invoiceId: link.invoice_id };
        if (outcome === "PENDING") return { pending: true as const, invoiceId: link.invoice_id };
        if (outcome === "FAILED") {
            await tx.paymentLink.update({
                where: {
                    paymentLinkId: link.payment_link_id
                },
                data: {
                    status: PaymentLinkStatus.CANCELLED
                }
            });
            return { failed: true as const, invoiceId: link.invoice_id };
        }
        const amount = amountOverride ?? Number(link.amount);
        const payment = await tx.payment.create({
            data: {
                invoiceId: link.invoice_id,
                amount,
                method: PaymentMethod.PAYOS,
                note: `PayOS #${orderCode}`
            }
        });
        await tx.paymentLink.update({
            where: {
                paymentLinkId: link.payment_link_id
            },
            data: {
                status: PaymentLinkStatus.PAID,
                paymentId: payment.paymentId
            }
        });
        const rc = await recomputeStatus(tx, link.invoice_id);
        return { paid: true as const, invoiceId: link.invoice_id, becamePaid: rc.status === InvoiceStatus.PAID && !rc.wasPaid };
    });

    if ("becamePaid" in result && result.becamePaid) await safePdf(result.invoiceId);
    if ("paid" in result && result.paid) {
        await writeAudit({
            action: AuditAction.PAYMENT_RECORDED,
            entity: "Invoice",
            entityId: result.invoiceId,
            userId: null,
            newValue: {
                via: "PAYOS",
                orderCode: String(orderCode)
            }
        });
    }
    return result;
};
const detailSelect = {
    invoiceId: true,
    invoiceNo: true,
    status: true,
    treatmentRecordId: true,
    totalAmount: true,
    discount: true,
    finalAmount: true,
    issuedAt: true,
    pdfUrl: true,
    cancelReason: true,
    patient: {
        select: {
            patientId: true,
            patientCode: true,
            fullName: true,
            phone: true
        }
    },
    invoiceItems: {
        select: {
            invoiceItemId: true,
            itemType: true, serviceName: true,
            serviceCode: true,
            medicineName: true,
            medicineCode: true,
            quantity: true,
            unitPrice: true,
            subtotal: true
        }
    },
    payments: {
        select: {
            paymentId: true,
            amount: true,
            method: true,
            paidAt: true,
            note: true
        },
        orderBy: { paidAt: "asc" }
    },
} satisfies Prisma.InvoiceSelect;

type InvoiceRow = Prisma.InvoiceGetPayload<{ select: typeof detailSelect }>;

const shapeInvoice = (r: InvoiceRow) => {
    const paid = r.payments.reduce((s, p) => s + Number(p.amount), 0);
    const finalAmount = Number(r.finalAmount);
    return {
        invoiceId: r.invoiceId, invoiceNo: r.invoiceNo, status: r.status,
        treatmentRecordId: r.treatmentRecordId,
        patient: r.patient,
        totalAmount: Number(r.totalAmount),
        discount: Number(r.discount),
        finalAmount,
        paid,
        remaining: Math.max(0, finalAmount - paid),
        hasPdf: r.pdfUrl !== null,
        cancelReason: r.cancelReason,
        issuedAt: r.issuedAt,
        items: r.invoiceItems.map((i) => ({
            invoiceItemId: i.invoiceItemId, itemType: i.itemType,
            name: i.itemType === InvoiceItemType.SERVICE ? (i.serviceName ?? "") : (i.medicineName ?? ""),
            code: i.itemType === InvoiceItemType.SERVICE ? i.serviceCode : i.medicineCode,
            quantity: i.quantity, unitPrice: Number(i.unitPrice), subtotal: Number(i.subtotal),
        })),
        payments: r.payments.map((p) => ({ ...p, amount: Number(p.amount) })),
    };
};

const loadDetail = async (invoiceId: string) => {
    const r = await prisma.invoice.findUnique({
        where: {
            invoiceId
        },
        select: detailSelect
    });
    if (!r) {
        throw new NotFoundError("Không tìm thấy hoá đơn");
    }
    return shapeInvoice(r);
};

const renderBuffer = async (invoiceId: string) => {
    const d = await loadDetail(invoiceId);
    let qrText: string | null = null;
    if (d.status !== InvoiceStatus.PAID) {
        const link = await prisma.paymentLink.findFirst({
            where: {
                invoiceId,
                status: PaymentLinkStatus.PENDING,
                expiresAt: { gt: new Date() }
            },
            orderBy: { createdAt: "desc" },
            select: { qrCode: true },
        });
        qrText = link?.qrCode ?? null;
    }
    const items: InvoicePdfItem[] = d.items.map((i) => ({
        name: i.name,
        code: i.code,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        subtotal: i.subtotal
    }));
    return {
        buffer: await buildInvoicePdf({
            invoiceNo: d.invoiceNo,
            issuedAt: d.issuedAt,
            status: d.status,
            clinicName: env.CLINIC_NAME,
            clinicAddress: env.CLINIC_ADDRESS,
            clinicPhone: env.CLINIC_PHONE,
            patientName: d.patient.fullName,
            patientCode: d.patient.patientCode,
            patientPhone: d.patient.phone,
            items,
            totalAmount: d.totalAmount,
            discount: d.discount,
            finalAmount: d.finalAmount,
            paid: d.paid,
            remaining: d.remaining,
            qrText,
        }), invoiceNo: d.invoiceNo
    };
};

const generateAndStorePdf = async (invoiceId: string) => {
    const { buffer, invoiceNo } = await renderBuffer(invoiceId);
    const key = `invoices/${invoiceNo}.pdf`;
    await uploadFile(key, buffer, "application/pdf");
    await prisma.invoice.update({
        where: {
            invoiceId
        },
        data: {
            pdfUrl: key
        }
    });
    await writeAudit({
        action: AuditAction.INVOICE_PAID,
        entity: "Invoice",
        entityId: invoiceId,
        userId: null,
        newValue: { pdf: key }
    });
};
const safePdf = (invoiceId: string) => {
    return generateAndStorePdf(invoiceId).catch((e) => logger.error({ e, invoiceId }, "Sinh PDF hoá đơn lỗi"))
}
export const createFromTreatment = async (actorId: string, data: CreateFromTreatmentBody, context: RequestContext = {}) => {
    const rec = await prisma.treatmentRecord.findUnique({
        where: { treatmentRecordId: data.treatmentRecordId },
        select: {
            status: true, patientId: true,
            invoice: { select: { invoiceId: true } },
            treatmentItems: {
                select: {
                    serviceId: true,
                    serviceName: true,
                    serviceCode: true,
                    quantity: true,
                    unitPrice: true
                }
            },
            prescriptions: {
                select: {
                    medicineId: true,
                    medicineName: true,
                    medicineCode: true,
                    quantity: true,
                    unitPrice: true
                }
            },
        },
    });
    if (!rec) {
        throw new NotFoundError("Không tìm thấy hồ sơ điều trị");
    }
    if (rec.status !== TreatmentStatus.FINALIZED) {
        throw new BadRequestError("Chỉ xuất hoá đơn từ hồ sơ đã chốt (FINALIZED)");
    }
    if (rec.invoice) {
        throw new ConflictError("Hồ sơ này đã có hoá đơn");
    }

    const items: Prisma.InvoiceItemCreateManyInvoiceInput[] = [
        ...rec.treatmentItems.map((i) => ({
            itemType: InvoiceItemType.SERVICE,
            serviceId: i.serviceId,
            serviceName: i.serviceName,
            serviceCode: i.serviceCode,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            subtotal: new Prisma.Decimal(i.unitPrice).mul(i.quantity),
        })),
        ...rec.prescriptions.map((p) => ({
            itemType: InvoiceItemType.MEDICINE,
            medicineId: p.medicineId,
            medicineName: p.medicineName,
            medicineCode: p.medicineCode,
            quantity: p.quantity,
            unitPrice: p.unitPrice,
            subtotal: new Prisma.Decimal(p.unitPrice).mul(p.quantity),
        })),
    ];
    if (items.length === 0) {
        throw new BadRequestError("Hồ sơ chưa có dịch vụ/thuốc để lập hoá đơn");
    }

    const total = items.reduce((s, i) => s + Number(i.subtotal), 0);
    if (data.discount > total) {
        throw new BadRequestError("Giảm giá vượt tổng tiền");
    }

    const createdById = await resolveStaffId(actorId);
    const invoice = await prisma.$transaction(async (tx) => {
        const invoiceNo = await allocateInvoiceNo(tx);
        return tx.invoice.create({
            data: {
                invoiceNo,
                patientId: rec.patientId,
                treatmentRecordId: data.treatmentRecordId,
                totalAmount: total,
                discount: data.discount,
                finalAmount: total - data.discount,
                status: InvoiceStatus.UNPAID,
                createdById,
                invoiceItems: { createMany: { data: items } },
            },
            select: { invoiceId: true, invoiceNo: true },
        });
    });
    await writeAudit({
        action: AuditAction.INVOICE_CREATED,
        entity: "Invoice",
        entityId: invoice.invoiceId,
        userId: actorId,
        newValue: {
            invoiceNo: invoice.invoiceNo,
            source: "treatment", total
        },
        context
    });
    return { message: "Đã lập hoá đơn", invoice: await loadDetail(invoice.invoiceId) };
};

export const createRetail = async (actorId: string, data: CreateRetailBody, context: RequestContext = {}) => {
    const patient = await prisma.patient.findFirst({
        where: {
            patientId: data.patientId,
            deletedAt: null
        },
        select: { patientId: true }
    });
    if (!patient) {
        throw new BadRequestError("Bệnh nhân không tồn tại");
    }
    const meds = await prisma.medicine.findMany({
        where: {
            medicineId: {
                in: data.items.map((i) => i.medicineId)
            }
        },
        select: {
            medicineId: true,
            name: true,
            code: true,
            sellingPrice: true,
            isActive: true
        },
    });
    const medMap = new Map(meds.map((m) => [m.medicineId, m]));
    for (const it of data.items) {
        const m = medMap.get(it.medicineId);
        if (!m) {
            throw new BadRequestError("Thuốc không tồn tại");
        }
        if (!m.isActive) {
            throw new BadRequestError(`Thuốc ${m.name} đã ngừng bán`);
        }
    }

    const createdById = await resolveStaffId(actorId);
    const invoice = await prisma.$transaction(async (tx) => {
        const invoiceNo = await allocateInvoiceNo(tx);
        const items: Prisma.InvoiceItemCreateManyInvoiceInput[] = [];
        for (const it of data.items) {
            const m = medMap.get(it.medicineId)!;
            await deductStockFEFO(tx, {
                medicineId: it.medicineId,
                quantity: it.quantity,
                createdById,
                reason: `Bán lẻ ${invoiceNo}`
            });
            items.push({
                itemType: InvoiceItemType.MEDICINE,
                medicineId: it.medicineId,
                medicineName: m.name,
                medicineCode: m.code,
                quantity: it.quantity,
                unitPrice: m.sellingPrice,
                subtotal: new Prisma.Decimal(m.sellingPrice).mul(it.quantity),
            });
        }
        const total = items.reduce((s, i) => s + Number(i.subtotal), 0);
        if (data.discount > total) {
            throw new BadRequestError("Giảm giá vượt tổng tiền");
        }
        return tx.invoice.create({
            data: {
                invoiceNo,
                patientId: data.patientId,
                treatmentRecordId: null,
                totalAmount: total,
                discount: data.discount,
                finalAmount: total - data.discount,
                status: InvoiceStatus.UNPAID,
                createdById,
                invoiceItems: {
                    createMany: {
                        data: items
                    }
                },
            },
            select: { invoiceId: true, invoiceNo: true },
        });
    });
    await writeAudit({
        action: AuditAction.INVOICE_CREATED,
        entity: "Invoice", entityId: invoice.invoiceId,
        userId: actorId,
        newValue: {
            invoiceNo: invoice.invoiceNo,
            source: "retail"
        },
        context
    });
    return { message: "Đã lập hoá đơn bán lẻ", invoice: await loadDetail(invoice.invoiceId) };
};

export const recordPayment = async (actorId: string, { invoiceId }: InvoiceIdParams, data: RecordPaymentBody, context: RequestContext = {}) => {
    const receivedById = await resolveStaffId(actorId);
    const result = await prisma.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ status: string; final_amount: string }[]>
            `
                SELECT status, final_amount 
                FROM invoices 
                WHERE invoice_id = ${invoiceId}::uuid 
                FOR UPDATE
            `;
        if (!rows.length) {
            throw new NotFoundError("Không tìm thấy hoá đơn");
        }
        if (rows[0].status === "CANCELLED") {
            throw new BadRequestError("Hoá đơn đã huỷ");
        }
        const agg = await tx.payment.aggregate({
            where: {
                invoiceId
            },
            _sum: {
                amount: true
            }
        });
        const remaining = Number(rows[0].final_amount) - Number(agg._sum.amount ?? 0);
        if (remaining <= 0) {
            throw new BadRequestError("Hoá đơn đã thanh toán đủ");
        }
        if (data.amount > remaining) {
            throw new BadRequestError(`Vượt số còn nợ (còn ${remaining})`);
        }

        await tx.payment.create({
            data: {
                invoiceId,
                amount: data.amount,
                method: data.method,
                note: data.note,
                receivedById
            }
        });
        const rc = await recomputeStatus(tx, invoiceId);
        return { becamePaid: rc.status === InvoiceStatus.PAID && !rc.wasPaid, status: rc.status };
    });
    if (result.becamePaid) await safePdf(invoiceId);
    await writeAudit({
        action: AuditAction.PAYMENT_RECORDED,
        entity: "Invoice",
        entityId: invoiceId,
        userId: actorId,
        newValue: {
            amount: data.amount,
            method: data.method
        },
        context
    });
    return { message: "Đã ghi nhận thanh toán", invoice: await loadDetail(invoiceId) };
};
export const createPaymentLink = async (actorId: string, { invoiceId }: InvoiceIdParams, data: CreatePaymentLinkBody, context: RequestContext = {}) => {
    const inv = await prisma.invoice.findUnique({
        where: {
            invoiceId
        },
        select: {
            invoiceNo: true,
            status: true,
            finalAmount: true,
            payments: {
                select: {
                    amount: true
                }
            }
        }
    });
    if (!inv) {
        throw new NotFoundError("Không tìm thấy hoá đơn");
    }
    if (inv.status === InvoiceStatus.CANCELLED) {
        throw new BadRequestError("Hoá đơn đã huỷ");
    }
    if (inv.status === InvoiceStatus.PAID) {
        throw new BadRequestError("Hoá đơn đã thanh toán đủ");
    }

    const paid = inv.payments.reduce((s, p) => s + Number(p.amount), 0);
    const remaining = Number(inv.finalAmount) - paid;
    const amount = Math.round(data.amount ?? remaining);
    if (amount <= 0 || amount > remaining) {
        throw new BadRequestError(`Số tiền không hợp lệ (còn nợ ${remaining})`);
    }
    const existing = await prisma.paymentLink.findFirst({
        where: {
            invoiceId,
            status: PaymentLinkStatus.PENDING,
            expiresAt: { gt: new Date() },
            amount
        },
        orderBy: { createdAt: "desc" },
    });
    if (existing) {
        return { message: "QR còn hạn, dùng lại", link: shapeLink(existing, true) };
    }

    const orderCode = Date.now();
    const expiresAt = new Date(Date.now() + LINK_TTL_MIN * 60_000);
    const payos = await createPayosLink({
        orderCode,
        amount,
        description: inv.invoiceNo,
        expiredAt: Math.floor(expiresAt.getTime() / 1000)
    });

    const link = await prisma.paymentLink.create({
        data: {
            invoiceId,
            orderCode: BigInt(orderCode),
            amount,
            status: PaymentLinkStatus.PENDING,
            gatewayId: payos.paymentLinkId,
            checkoutUrl: payos.checkoutUrl,
            qrCode: payos.qrCode,
            expiresAt,
        },
    });
    await writeAudit({
        action: AuditAction.PAYMENT_LINK_CREATED,
        entity: "Invoice",
        entityId: invoiceId,
        userId: actorId,
        newValue: {
            orderCode: String(orderCode),
            amount
        },
        context
    });
    return { message: "Đã tạo mã QR thanh toán", link: shapeLink(link, false) };
};

const shapeLink = (l: { orderCode: bigint; amount: Prisma.Decimal; checkoutUrl: string | null; qrCode: string | null; expiresAt: Date }, reused: boolean) => ({
    reused,
    orderCode: String(l.orderCode),
    amount: Number(l.amount),
    checkoutUrl: l.checkoutUrl,
    qrCode: l.qrCode,
    expiresAt: l.expiresAt,
});
export const confirmPayosPayment = async (body: unknown) => {
    const data = verifyPayosWebhook(body);
    const orderCode = (data as { orderCode?: number })?.orderCode;
    if (orderCode == null) {
        return { ignored: true as const };
    }
    const outcome: SettleOutcome = (data as { code?: string }).code === "00" ? "PAID" : "FAILED";
    const amount = (data as { amount?: number }).amount;
    return settlePaymentLink(BigInt(orderCode), outcome, amount != null ? Number(amount) : undefined);
};

export const cancelInvoice = async (actorId: string, { invoiceId }: InvoiceIdParams, data: CancelInvoiceBody, context: RequestContext = {}) => {
    const createdById = await resolveStaffId(actorId);
    await prisma.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ status: string; invoice_no: string; treatment_record_id: string | null }[]>
            `
            SELECT status, invoice_no, treatment_record_id FROM invoices WHERE invoice_id = ${invoiceId}::uuid FOR UPDATE
            `;
        if (!rows.length) {
            throw new NotFoundError("Không tìm thấy hoá đơn");
        }
        if (rows[0].status === "CANCELLED") return;
        const agg = await tx.payment.aggregate({ where: { invoiceId }, _sum: { amount: true } });
        if (Number(agg._sum.amount ?? 0) > 0) {
            throw new BadRequestError("Hoá đơn đã có thanh toán - phải lập hoá đơn điều chỉnh, không huỷ");
        }
        if (rows[0].treatment_record_id === null) {
            const exports = await tx.stockTransaction.findMany({
                where: { type: StockTransactionType.EXPORT, reason: `Bán lẻ ${rows[0].invoice_no}` },
                select: { batchId: true, medicineId: true, quantity: true },
            });
            for (const e of exports) {
                if (!e.batchId) continue;
                await tx.medicineBatch.update({
                    where: {
                        batchId: e.batchId
                    },
                    data: {
                        quantityRemaining: {
                            increment:
                                e.quantity
                        }
                    }
                });
                await tx.stockTransaction.create({
                    data: {
                        type: StockTransactionType.ADJUSTMENT,
                        medicineId: e.medicineId,
                        batchId: e.batchId,
                        quantity: e.quantity,
                        reason: `Hoàn kho huỷ ${rows[0].invoice_no}`, createdById
                    }
                });
            }
        }
        await tx.paymentLink.updateMany({
            where: {
                invoiceId,
                status: PaymentLinkStatus.PENDING
            },
            data: {
                status: PaymentLinkStatus.CANCELLED
            }
        });
        await tx.invoice.update({
            where: {
                invoiceId
            },
            data: {
                status: InvoiceStatus.CANCELLED,
                cancelReason: data.reason
            }
        });
    });
    await writeAudit({
        action: AuditAction.INVOICE_CANCELLED,
        entity: "Invoice",
        entityId: invoiceId,
        userId: actorId,
        newValue: {
            reason: data.reason
        },
        context
    });
    return { message: "Đã huỷ hoá đơn", invoice: await loadDetail(invoiceId) };
};

export const getInvoice = ({ invoiceId }: InvoiceIdParams) => loadDetail(invoiceId);

export const listInvoices = async ({ page, limit, patientId, status, from, to }: ListInvoicesQuery) => {
    const issuedAt: Prisma.DateTimeFilter = {};
    if (from) {
        issuedAt.gte = new Date(`${from}T00:00:00Z`);
    }
    if (to) {
        issuedAt.lt = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000);
    }
    const where: Prisma.InvoiceWhereInput = {
        ...(patientId ? { patientId } : {}), ...(status ? { status } : {}), ...(from || to ? { issuedAt } : {}),
    };
    const [rows, total] = await Promise.all([
        prisma.invoice.findMany({
            where,
            ...skipTake(page, limit),
            orderBy: { issuedAt: "desc" },
            select: {
                invoiceId: true,
                invoiceNo: true,
                status: true,
                finalAmount: true,
                issuedAt: true,
                patient: {
                    select: {
                        fullName: true
                    }
                },
                payments: {
                    select: {
                        amount: true
                    }
                }
            },
        }),
        prisma.invoice.count({ where }),
    ]);
    const items = rows.map((r) => ({
        invoiceId: r.invoiceId, invoiceNo: r.invoiceNo, patientName: r.patient.fullName,
        status: r.status, finalAmount: Number(r.finalAmount),
        paid: r.payments.reduce((s, p) => s + Number(p.amount), 0), issuedAt: r.issuedAt,
    }));
    return paginate(items, total, page, limit);
};
export const getInvoicePdf = async ({ invoiceId }: InvoiceIdParams) => {
    const inv = await prisma.invoice.findUnique({ where: { invoiceId }, select: { invoiceNo: true, pdfUrl: true } });
    if (!inv) {
        throw new NotFoundError("Không tìm thấy hoá đơn");
    }
    if (inv.pdfUrl) {
        return { buffer: await downloadFile(inv.pdfUrl), invoiceNo: inv.invoiceNo };
    }
    const { buffer } = await renderBuffer(invoiceId);
    return { buffer, invoiceNo: inv.invoiceNo };
};
export const reconcilePayosPayment = async ({ invoiceId }: InvoiceIdParams) => {
    const link = await prisma.paymentLink.findFirst({
        where: { invoiceId, status: PaymentLinkStatus.PENDING },
        orderBy: { createdAt: "desc" }, select: { orderCode: true },
    });
    if (!link) throw new BadRequestError("Không có link PayOS đang chờ để đối soát");

    const info = await payos.paymentRequests.get(Number(link.orderCode));
    const outcome: SettleOutcome =
        info.status === "PAID" ? "PAID"
            : (info.status === "CANCELLED" || info.status === "EXPIRED" || info.status === "FAILED") ? "FAILED"
                : "PENDING";

    const result = await settlePaymentLink(link.orderCode, outcome, outcome === "PAID" ? info.amountPaid : undefined);
    return {
        message: outcome === "PAID" ? "PayOS xác nhận đã thanh toán"
            : outcome === "FAILED" ? `Link đã ${info.status}`
                : `Chưa thanh toán (PayOS: ${info.status})`,
        payosStatus: info.status,
        invoice: await loadDetail(invoiceId),
        result,
    };
};