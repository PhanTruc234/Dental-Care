import { Prisma } from "@/generated/prisma/client.js";
import {
    AttendanceStatus, InvoiceStatus, PayrollItemType, PayrollStatus, StaffStatus, TreatmentStatus,
} from "@/generated/prisma/enums.js";
import { prisma } from "@/shared/configs/prisma.js";
import { AuditAction, writeAudit } from "@/shared/services/audit.service.js";
import { BadRequestError, NotFoundError } from "@/shared/utils/AppError.js";
import { paginate, skipTake } from "@/shared/utils/paginate.js";
import type { RequestContext } from "@/shared/utils/request-context.js";
import { PENALTY } from "./payroll.config.js";
import type { AddPayrollItemBody, GeneratePayrollBody, ListPayrollsQuery, SetSalaryBody } from "./payroll.schema.js";

type LineDraft = {
    type: PayrollItemType;
    amount: number;
    note?: string;
    sourceInvoiceId?: string;
    sourceTreatmentRecordId?: string;
};
const num = (d: Prisma.Decimal | null | undefined) => Number(d ?? 0);

const getBaseSalaryAt = async (staffId: string, at: Date): Promise<number> => {
    const s = await prisma.salary.findFirst({
        where: {
            staffId,
            effectiveFrom: {
                lte: at
            }
        },
        orderBy: {
            effectiveFrom: "desc"
        },
        select: {
            baseSalary: true
        },
    });
    return num(s?.baseSalary);
};

export const setBaseSalary = async (actorId: string, body: SetSalaryBody, context: RequestContext = {}) => {
    const { staffId, baseSalary, effectiveFrom } = body;
    const staff = await prisma.staff.findUnique(
        {
            where: {
                staffId
            },
            select: {
                staffId: true
            }
        });
    if (!staff) {
        throw new NotFoundError("Không tìm thấy nhân viên");
    }

    const salary = await prisma.salary.upsert({
        where: {
            staffId_effectiveFrom: {
                staffId,
                effectiveFrom: new Date(effectiveFrom)
            }
        },
        update: { baseSalary },
        create: {
            staffId,
            baseSalary,
            effectiveFrom: new Date(effectiveFrom)
        },
    });
    await writeAudit({
        action: AuditAction.SALARY_SET,
        entity: "Salary",
        entityId: salary.salaryId,
        userId: actorId,
        newValue: {
            staffId,
            baseSalary,
            effectiveFrom
        },
        context
    });
    return { message: "Đã cập nhật lương cơ bản", salary: { salaryId: salary.salaryId, baseSalary: num(salary.baseSalary), effectiveFrom: salary.effectiveFrom } };
};

export const listSalaries = async (staffId: string) => {
    const rows = await prisma.salary.findMany({
        where: {
            staffId
        },
        orderBy: {
            effectiveFrom: "desc"
        },
        select: {
            salaryId: true,
            baseSalary: true,
            effectiveFrom: true
        },
    });
    return rows.map((s) => ({
        salaryId: s.salaryId,
        baseSalary: num(s.baseSalary),
        effectiveFrom: s.effectiveFrom
    }));
};


const monthBounds = async (month: number, year: number) => {
    const rows = await prisma.$queryRaw<{ start: Date; end: Date }[]>
        `
        SELECT (make_date(${year}, ${month}, 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AS "start",
        ((make_date(${year}, ${month}, 1) + interval '1 month')::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AS "end"
    `;
    return rows[0];
};

const computeCommission = async (staffId: string, start: Date, end: Date): Promise<{ total: number; items: LineDraft[] }> => {
    const invoices = await prisma.invoice.findMany({
        where: {
            status: InvoiceStatus.PAID,
            paidAt: { gte: start, lt: end },
            treatmentRecord: {
                dentistId: staffId,
                status: TreatmentStatus.FINALIZED
            },
        },
        select: {
            invoiceId: true,
            invoiceNo: true,
            treatmentRecordId: true,
            treatmentRecord: {
                select: {
                    treatmentItems: {
                        select: {
                            unitPrice: true,
                            quantity: true,
                            commissionRate: true
                        }
                    }
                }
            },
        },
    });
    const items: LineDraft[] = invoices.map((inv) => {
        const amount = Math.round(inv.treatmentRecord!.treatmentItems.reduce((s, it) => s + Number(it.unitPrice) * it.quantity * Number(it.commissionRate), 0));
        return {
            type: PayrollItemType.COMMISSION, amount, note: `Hoa hồng HĐ ${inv.invoiceNo}`,
            sourceInvoiceId: inv.invoiceId, sourceTreatmentRecordId: inv.treatmentRecordId ?? undefined,
        };
    }).filter((x) => x.amount > 0);
    return { total: items.reduce((s, x) => s + x.amount, 0), items };
};

const computeAttendancePenalty = async (
    staffId: string, base: number, dateFrom: Date, dateTo: Date,
): Promise<{ total: number; items: LineDraft[] }> => {
    const now = new Date();
    const schedules = await prisma.staffSchedule.findMany({
        where: {
            staffId,
            isWorking: true,
            workDate: { gte: dateFrom, lt: dateTo },
            startTime: { lte: now }
        },
        select: {
            attendance: {
                select: {
                    status: true,
                    lateMinutes: true
                }
            }
        },
    });

    const scheduledShifts = schedules.length;
    let lateMin = 0;
    let absent = 0;
    for (const s of schedules) {
        const a = s.attendance;
        if (!a || a.status === AttendanceStatus.ABSENT) {
            absent++;
        }
        else if (a.status === AttendanceStatus.LATE) {
            lateMin += a.lateMinutes;
        }
    }

    const items: LineDraft[] = [];
    if (lateMin > 0) {
        items.push({
            type: PayrollItemType.PENALTY,
            amount: lateMin * PENALTY.latePerMinute,
            note: `Phạt đi trễ ${lateMin} phút`
        });
    }
    if (absent > 0 && scheduledShifts > 0) {
        items.push({
            type: PayrollItemType.PENALTY,
            amount: Math.round((base * absent) / scheduledShifts),
            note: `Trừ vắng ${absent}/${scheduledShifts} ca`
        });
    }
    return { total: items.reduce((s, x) => s + x.amount, 0), items };
};

const recomputeTotals = async (tx: Prisma.TransactionClient, payrollId: string) => {
    const g = await tx.payrollItem.groupBy({
        by: ["type"],
        where: { payrollId },
        _sum: { amount: true }
    });
    const sum = (t: PayrollItemType) => num(g.find((x) => x.type === t)?._sum.amount);
    const baseSalary = sum(PayrollItemType.BASE);
    const commission = sum(PayrollItemType.COMMISSION);
    const bonus = sum(PayrollItemType.BONUS) + sum(PayrollItemType.ALLOWANCE);
    const penalty = sum(PayrollItemType.PENALTY);
    await tx.payroll.update({
        where: { payrollId },
        data: {
            baseSalary,
            commission,
            bonus,
            penalty,
            totalSalary: baseSalary + commission + bonus - penalty
        },
    });
};


export const generatePayroll = async (actorId: string, body: GeneratePayrollBody, context: RequestContext = {}) => {
    const { month, year, staffIds } = body;
    const bounds = await monthBounds(month, year);
    const dateFrom = new Date(Date.UTC(year, month - 1, 1));
    const dateTo = new Date(Date.UTC(year, month, 1));
    const asOf = new Date(bounds.end.getTime() - 1);

    const targets = staffIds?.length
        ? await prisma.staff.findMany({
            where: {
                staffId: {
                    in: staffIds
                }
            },
            select: { staffId: true }
        })
        : await prisma.staff.findMany({
            where: {
                status: StaffStatus.ACTIVE
            },
            select: {
                staffId: true
            }
        });
    const created: string[] = [];
    const regenerated: string[] = [];
    const skipped: string[] = [];

    for (const { staffId } of targets) {
        const dup = await prisma.payroll.findUnique({
            where: {
                staffId_month_year: {
                    staffId,
                    month,
                    year
                }
            },
            select: { payrollId: true, status: true }
        });
        if (dup && dup.status !== PayrollStatus.DRAFT) {
            skipped.push(staffId);
            continue;
        }

        const base = await getBaseSalaryAt(staffId, asOf);
        const commission = await computeCommission(staffId, bounds.start, bounds.end);
        const penalty = await computeAttendancePenalty(staffId, base, dateFrom, dateTo);

        const p = await prisma.$transaction(async (tx) => {
            let payrollId: string;
            if (dup) {
                payrollId = dup.payrollId;
                await tx.payrollItem.deleteMany({ where: { payrollId } });
                await tx.payroll.update({
                    where: { payrollId },
                    data: { baseSalary: base, createdById: actorId },
                });
            }
            else {
                const payroll = await tx.payroll.create({
                    data: {
                        staffId,
                        month,
                        year,
                        baseSalary: base,
                        commission: 0,
                        bonus: 0,
                        penalty: 0,
                        totalSalary: 0,
                        status: PayrollStatus.DRAFT,
                        createdById: actorId
                    },
                    select: { payrollId: true },
                });
                payrollId = payroll.payrollId;
            }
            await tx.payrollItem.createMany({
                data: [
                    {
                        payrollId,
                        type: PayrollItemType.BASE,
                        amount: base,
                        note: "Lương cơ bản"
                    },
                    ...commission.items.map((i) => ({
                        payrollId,
                        type: i.type,
                        amount: i.amount,
                        note: i.note,
                        sourceInvoiceId: i.sourceInvoiceId,
                        sourceTreatmentRecordId: i.sourceTreatmentRecordId
                    })),
                    ...penalty.items.map((i) => ({
                        payrollId,
                        type: i.type,
                        amount: i.amount,
                        note: i.note
                    })),
                ],
            });
            await recomputeTotals(tx, payrollId);
            return { payrollId, isRegen: Boolean(dup) };
        });
        if (p.isRegen) {
            regenerated.push(p.payrollId);
        }
        else {
            created.push(p.payrollId);
        }
    }

    await writeAudit({
        action: AuditAction.PAYROLL_GENERATED,
        entity: "Payroll",
        userId: actorId,
        newValue: {
            month, year,
            created: created.length,
            regenerated: regenerated.length,
            skipped: skipped.length
        },
        context
    });
    return {
        message: `Đã tạo ${created.length} bảng lương, tính lại ${regenerated.length}, bỏ qua ${skipped.length} (đã chốt)`,
        created, regenerated, skipped
    };
};

export const addAdjustment = async (actorId: string, payrollId: string, body: AddPayrollItemBody, context: RequestContext = {}) => {
    const p = await prisma.payroll.findUnique({
        where: {
            payrollId
        },
        select: {
            status: true
        }
    });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bảng lương");
    }
    if (p.status !== PayrollStatus.DRAFT) {
        throw new BadRequestError("Bảng lương đã chốt, không sửa được");
    }

    await prisma.$transaction(async (tx) => {
        await tx.payrollItem.create({
            data: {
                payrollId,
                type: body.type,
                amount: body.amount,
                note: body.note
            }
        });
        await recomputeTotals(tx, payrollId);
    });
    await writeAudit({
        action: AuditAction.PAYROLL_UPDATED,
        entity: "Payroll",
        entityId: payrollId,
        userId: actorId,
        newValue: {
            added: body
        }, context
    });
    return getPayroll(payrollId);
};

export const removeItem = async (actorId: string, payrollId: string, itemId: string, context: RequestContext = {}) => {
    const p = await prisma.payroll.findUnique({
        where: { payrollId },
        select: {
            status: true

        }
    });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bảng lương");
    }
    if (p.status !== PayrollStatus.DRAFT) {
        throw new BadRequestError("Bảng lương đã chốt, không sửa được");
    }
    const item = await prisma.payrollItem.findFirst({
        where: {
            payrollItemId: itemId,
            payrollId
        },
        select: { type: true }
    });
    if (!item) {
        throw new NotFoundError("Không tìm thấy dòng lương");
    }
    if (item.type === PayrollItemType.BASE || item.type === PayrollItemType.COMMISSION) {
        throw new BadRequestError("Không thể xoá dòng hệ thống (lương cơ bản / hoa hồng)");
    }

    await prisma.$transaction(async (tx) => {
        await tx.payrollItem.delete({
            where: {
                payrollItemId: itemId
            }
        });
        await recomputeTotals(tx, payrollId);
    });
    await writeAudit({
        action: AuditAction.PAYROLL_UPDATED,
        entity: "Payroll", entityId: payrollId,
        userId: actorId,
        newValue: {
            removedItemId: itemId
        }, context
    });
    return getPayroll(payrollId);
};

export const confirmPayroll = async (actorId: string, payrollId: string, context: RequestContext = {}) => {
    const p = await prisma.payroll.findUnique({ where: { payrollId }, select: { status: true } });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bảng lương");
    }
    if (p.status !== PayrollStatus.DRAFT) {
        throw new BadRequestError("Chỉ chốt được bảng lương ở trạng thái nháp");
    }
    await prisma.payroll.update({
        where: { payrollId },
        data: {
            status: PayrollStatus.CONFIRMED,
            approvedById: actorId
        }
    });
    await writeAudit({
        action: AuditAction.PAYROLL_CONFIRMED,
        entity: "Payroll",
        entityId: payrollId,
        userId: actorId,
        context
    });
    return getPayroll(payrollId);
};

export const payPayroll = async (actorId: string, payrollId: string, context: RequestContext = {}) => {
    const p = await prisma.payroll.findUnique({
        where: {
            payrollId
        },
        select: {
            status: true
        }
    });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bảng lương");
    }
    if (p.status !== PayrollStatus.CONFIRMED) {
        throw new BadRequestError("Chỉ chi lương cho bảng đã chốt");
    }
    await prisma.payroll.update({
        where: {
            payrollId
        },
        data: {
            status: PayrollStatus.PAID,
            paidAt: new Date()
        }
    });
    await writeAudit({
        action: AuditAction.PAYROLL_PAID,
        entity: "Payroll",
        entityId: payrollId,
        userId: actorId,
        context
    });
    return getPayroll(payrollId);
};

export const cancelPayroll = async (actorId: string, payrollId: string, reason: string | undefined, context: RequestContext = {}) => {
    const p = await prisma.payroll.findUnique({
        where: {
            payrollId
        },
        select: {
            status: true
        }
    });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bảng lương");
    }
    if (p.status === PayrollStatus.PAID) {
        throw new BadRequestError("Bảng lương đã chi, không thể huỷ");
    }
    if (p.status === PayrollStatus.CANCELLED) {
        throw new BadRequestError("Bảng lương đã huỷ")
    };
    await prisma.payroll.update({
        where: {
            payrollId
        },
        data: { status: PayrollStatus.CANCELLED }
    });
    await writeAudit({
        action: AuditAction.PAYROLL_CANCELLED,
        entity: "Payroll",
        entityId: payrollId,
        userId: actorId,
        newValue: { reason },
        context
    });
    return getPayroll(payrollId);
};

export const listPayrolls = async (q: ListPayrollsQuery) => {
    const where: Prisma.PayrollWhereInput = {};
    if (q.month) where.month = q.month;
    if (q.year) where.year = q.year;
    if (q.staffId) where.staffId = q.staffId;
    if (q.status) where.status = q.status;

    const [rows, total] = await Promise.all([
        prisma.payroll.findMany({
            where,
            ...skipTake(q.page, q.limit),
            orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
            select: {
                payrollId: true,
                staffId: true,
                month: true,
                year: true,
                baseSalary: true,
                commission: true,
                bonus: true,
                penalty: true,
                totalSalary: true,
                status: true,
                paidAt: true,
                staff: {
                    select: {
                        fullName: true
                    }
                },
            },
        }),
        prisma.payroll.count({ where }),
    ]);

    const items = rows.map((r) => ({
        payrollId: r.payrollId,
        staffId: r.staffId,
        staffName: r.staff.fullName,
        month: r.month,
        year: r.year,
        baseSalary: num(r.baseSalary),
        commission: num(r.commission),
        bonus: num(r.bonus),
        penalty: num(r.penalty),
        totalSalary: num(r.totalSalary),
        status: r.status,
        paidAt: r.paidAt,
    }));
    return paginate(items, total, q.page, q.limit);
};

export const getPayroll = async (payrollId: string) => {
    const p = await prisma.payroll.findUnique({
        where: { payrollId },
        include: {
            staff: {
                select: {
                    fullName: true,
                    employeeCode: true
                }
            },
            payrollItems: {
                orderBy: {
                    createdAt: "asc"
                }
            },
        },
    });
    if (!p) {
        throw new NotFoundError("Không tìm thấy bảng lương");
    }
    return {
        payrollId: p.payrollId,
        staffId: p.staffId,
        staffName: p.staff.fullName,
        employeeCode: p.staff.employeeCode,
        month: p.month,
        year: p.year,
        baseSalary: num(p.baseSalary),
        commission: num(p.commission),
        bonus: num(p.bonus),
        penalty: num(p.penalty),
        totalSalary: num(p.totalSalary),
        status: p.status,
        paidAt: p.paidAt,
        items: p.payrollItems.map((it) => ({
            payrollItemId: it.payrollItemId, type: it.type, amount: num(it.amount),
            note: it.note, sourceInvoiceId: it.sourceInvoiceId,
        })),
    };
};